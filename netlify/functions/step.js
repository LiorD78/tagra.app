/**
 * Netlify Function: step – otázka na jedno kliknutí v e-mailu den 3 (24. 12. 2026, první běh „TAGRA EVROPA“).
 *
 * E-mail den 3 (email2-fleet / email2-driver, 10 jazyků; CZ/SK beze změny) se ptá, jestli se zájemci povedlo
 * první vyhodnocení. Každá odpověď se zapíše a zájemce rovnou odvede na další krok. Důvod: po stažení programu
 * jsme o zájemcích nic nevěděli (program nic nehlásí, anketa „proč jste nekoupili“ chodí až den 32).
 *
 *   GET ?a=<odpověď>&t=fleet|driver&l=<jazyk>[&k=<klíč zájemce>]   → 302 na další krok
 *        yes       fleet: výběr licence podle počtu vozidel · driver: TRUCKER v shopu
 *        nodev     fleet: sady TAGRA + DOWNLOAD BOX II S · driver: TRUCKER v shopu (čtečka v ceně)
 *        notinst   odkaz ke stažení (přes /dl/, telefon dostane vysvětlující stránku)
 *        help      kontaktní stránka v jazyce zájemce
 *   GET ?summary=1[&days=28]   jen počty (odpověď × publikum × jazyk), žádné osobní údaje
 *
 * Klíč zájemce = stejný jako u /dl/ (dlKeyFor v trial-email.js), bez e-mailu. Počítají se jen kliky člověka
 * v prohlížeči (looksHuman z dl.js) – bezpečnostní brány pošty odkazy předem otevírají. Platí poslední odpověď.
 * Fail-open: přesměrování proběhne vždy, i když zápis selže.
 */
const { _internal: dl } = require("./dl.js");
const S = require("../lib/tagra-email/step.js");

const STORE = "trial-step";
const WRITE_BUDGET_MS = 1500;

function getStore(event) {
  const blobs = require("@netlify/blobs");
  if (typeof blobs.connectLambda === "function") blobs.connectLambda(event);
  return blobs.getStore(STORE);
}
const header = (event, n) => (event.headers || {})[n] || "";

async function record(event, hit) {
  const store = getStore(event);
  const now = new Date().toISOString();
  let prev = null;
  try { prev = await store.get(`k/${hit.k}`, { type: "json" }); } catch { prev = null; }
  const seq = [...((prev && prev.seq) || []), { a: hit.a, at: now }].slice(-10);
  await store.setJSON(`k/${hit.k}`, { a: hit.a, t: hit.t, l: hit.l, dev: hit.dev, first: (prev && prev.first) || now, last: now, seq });
}

async function summary(event, days) {
  const store = getStore(event);
  const since = Date.now() - days * 86400000;
  const out = { ok: true, days, answers: 0, by_answer: {}, by_audience: {}, by_lang: {} };
  const list = await store.list({ prefix: "k/" });
  for (const { key } of list.blobs || []) {
    if (/^k\/0{12}/.test(key)) continue;   // zkušební kliky při ověřování nasazení (klíč 000000000000…)
    const r = await store.get(key, { type: "json" }).catch(() => null);
    if (!r || !(Date.parse(r.last) >= since)) continue;
    out.answers += 1;
    out.by_answer[r.a] = (out.by_answer[r.a] || 0) + 1;
    const au = (out.by_audience[r.t] = out.by_audience[r.t] || {}); au[r.a] = (au[r.a] || 0) + 1;
    const la = (out.by_lang[r.l] = out.by_lang[r.l] || {}); la[r.a] = (la[r.a] || 0) + 1;
  }
  return out;
}

exports.handler = async (event) => {
  const q = event.queryStringParameters || {};
  if (q.summary) {
    const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
    try {
      return { statusCode: 200, headers, body: JSON.stringify(await summary(event, Math.min(366, Math.max(1, parseInt(q.days, 10) || 28)))) };
    } catch (e) {
      console.error(`[step] summary failed: ${e.message}`);
      return { statusCode: 500, headers, body: JSON.stringify({ ok: false }) };
    }
  }
  const hit = {
    a: S.ANSWERS.includes(q.a) ? q.a : "",
    t: q.t === "driver" ? "driver" : "fleet",
    l: S.LANGS.includes(q.l) ? q.l : "en",
    k: dl.pick(q.k, /^[a-f0-9]{8,40}$/, 40),
    dev: dl.device(header(event, "user-agent")),
  };
  if (hit.a && hit.k && event.httpMethod === "GET" && dl.looksHuman(event)) {
    const work = record(event, hit).catch((e) => console.error(`[step] record failed: ${e.message}`));
    await Promise.race([work, new Promise((r) => setTimeout(r, WRITE_BUDGET_MS))]);
  }
  return {
    statusCode: 302,
    headers: { Location: S.target(hit), "Cache-Control": "no-store", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Robots-Tag": "noindex" },
    body: "",
  };
};
