/**
 * email-check – existuje doména e-mailu a umí přijímat poštu? (15. 12. 2026)
 * GET ?d=firma.cz → {"ok":true|false}. Volají ji formuláře tagra.app a (přes proxy /api/email-check) tdt.cz / tdt.sk.
 * ok:false jen když doména jistě neexistuje, nemá MX ani A/AAAA záznam, nebo poštu výslovně odmítá (null MX).
 * Cokoli nejasného (výpadek DNS, timeout) = ok:true, aby kontrola nikdy nezastavila skutečného zájemce.
 * Dostává jen doménu, nic neukládá ani neloguje.
 */
const dns = require("dns").promises;
const DOMAIN_RE = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;
const GONE = new Set(["ENOTFOUND", "ENODATA"]);
const BUDGET_MS = 2500;

async function lookup(fn) {
  try { return { recs: await fn() }; } catch (e) { return { gone: GONE.has(e.code), recs: [] }; }
}

async function check(d, resolver = dns) {
  const mx = await lookup(() => resolver.resolveMx(d));
  if (mx.recs.length) return mx.recs.some((r) => r.exchange && r.exchange !== ".");
  if (!mx.gone) return true;
  const [a, aaaa] = await Promise.all([lookup(() => resolver.resolve4(d)), lookup(() => resolver.resolve6(d))]);
  if (a.recs.length || aaaa.recs.length) return true;
  return !(a.gone && aaaa.gone);
}

exports.handler = async (event) => {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  const d = String((event.queryStringParameters || {}).d || "").trim().toLowerCase();
  if (d.length > 253 || !DOMAIN_RE.test(d)) return { statusCode: 200, headers, body: JSON.stringify({ ok: false }) };
  const ok = await Promise.race([check(d).catch(() => true), new Promise((r) => setTimeout(() => r(true), BUDGET_MS))]);
  return { statusCode: 200, headers, body: JSON.stringify({ ok }) };
};
exports._internal = { check };
