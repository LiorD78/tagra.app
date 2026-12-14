/**
 * Netlify Function: trial-why – anketa „Proč jste nekoupili?“ (balíček 126, issue truckmall-ops#491, 30. 11. 2026)
 *
 * Komu a kdy: jen leady audience=fleet (tagra.app, jazyky en/de/pl/nl/fr/it/es/el/hu/ro – CZ/SK se netýká),
 * 2 dny po konci 30denní zkušebky (= den 32 od registrace fleet). Odesílatel jako ostatní onboarding
 * (TAGRA <sales@tagra.app>, reply-to sales@tagra.app). Resend plánuje max. 30 dní dopředu, proto e-mail
 * posílá denní úklid (?sweep=1, volá ho naplánovaná funkce trial-why-cron) nad stavem leadů v Blobs
 * (store "trial-leads" z trial-email.js). Systém nákup v shop.tagra.app nezná → posílá se všem fleet;
 * pokud je nastavená kontrola licence (TDT_SUPABASE_URL / TDT_SUPABASE_ANON_KEY / TDT_LICENSE_TOKEN, stejná jako
 * v tdt-trial-email.js) a e-mail má placenou licenci, přeskočí se. Okno 32–35 dní = jeden pokus i při výpadku běhu.
 * Texty jsou 1:1 z crew (conversion-126.json), zakázaná témata viz _meta.zakazano tamtéž.
 *
 *   GET ?h=…&l=…&r=…&s=…           klik v e-mailu (HMAC podpis) → Blobs "trial-why" {h, lang, reason, ts}
 *                                   (klíč = hash e-mailu → opakovaný klik přepíše odpověď) → 302 na děkovací stránku jazyka
 *   GET ?summary=1[&days=7]         souhrn odpovědí (počty důvod × jazyk, bez osobních údajů) jako JSON – pro smyčku tagra-loop
 *   GET ?preview=list | ?preview=de náhled e-mailu (odkazy s h=preview se nezapisují); &format=text = textová verze
 *   GET ?sweep=1 [&dry=1]           + hlavička X-Sweep-Key: denní odeslání ankety (dry = jen výpis, nic neodešle)
 *   GET ?weekly=1 [&dry=1]          + hlavička X-Sweep-Key: týdenní souhrn e-mailem Liborovi (LEAD_NOTIFY_TO) + kopie Ivanovi
 *
 * Konfigurace: RESEND_API_KEY (povinné), TRIAL_WHY_SECRET (volitelné, jinak odvozeno z RESEND_API_KEY),
 * TRIAL_WHY_KEY (volitelné, klíč pro sweep/weekly, jinak odvozený), TRIAL_WHY_IVAN (výchozí ivan.szabo@tdt.cz – stejně
 * jako BCC osobního e-mailu #478), LEAD_NOTIFY_TO (výchozí libor.dospel@gmail.com).
 */
const crypto = require("crypto");
const cv = require("../lib/tagra-email/conversion.js");

const RESEND_API = "https://api.resend.com/emails";
const LEAD_STORE = "trial-leads";
const WHY_STORE = "trial-why";
const DAY_MS = 24 * 60 * 60 * 1000;
const SEND_FROM_DAY = 32, SEND_TO_DAY = 35;   // 30 dní zkušebka + 2 dny; okno 3 dny pro jistotu
const MAX_PER_RUN = 100;
const LANG_OF = { gr: "gr", el: "gr" };       // e-mailové kódy (trial-email.js používá gr pro řečtinu)
const NOTIFY_TO_DEFAULT = "libor.dospel@gmail.com";
const IVAN_DEFAULT = "ivan.szabo@tdt.cz";

const logInfo = (m, x) => console.log(`[trial-why] ${m}`, x || "");
const logError = (m, x) => console.error(`[trial-why] ERROR: ${m}`, x || "");

function sweepKey() {
  if (process.env.TRIAL_WHY_KEY) return process.env.TRIAL_WHY_KEY;
  const k = process.env.RESEND_API_KEY || "";
  return k ? crypto.createHmac("sha256", k).update("tagra-trial-why-sweep-v1").digest("hex") : "";
}
const keyOk = (event) => {
  const h = event.headers || {};
  const got = String(h["x-sweep-key"] || h["X-Sweep-Key"] || "");
  const want = sweepKey();
  return !!want && got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want));
};

function stores(event) {
  const blobs = require("@netlify/blobs");
  if (typeof blobs.connectLambda === "function") blobs.connectLambda(event);
  return { leads: blobs.getStore(LEAD_STORE), why: blobs.getStore(WHY_STORE) };
}

async function resend(path, method, body) {
  const r = await fetch(RESEND_API + path, {
    method,
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", ...(body && body._idem ? { "Idempotency-Key": body._idem } : {}) },
    body: body ? JSON.stringify({ ...body, _idem: undefined }) : undefined,
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

async function paidLicence(email) {
  const url = process.env.TDT_SUPABASE_URL, key = process.env.TDT_SUPABASE_ANON_KEY, token = process.env.TDT_LICENSE_TOKEN;
  if (!url || !key || !token) return false;
  try {
    const r = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/tdt_trial_license_status`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_email: email, p_token: token }),
    });
    if (!r.ok) return false;
    const j = await r.json();
    return !!(j && j.paid);
  } catch { return false; }   // fail-open = poslat
}

// ── KLIK ─────────────────────────────────────────────────────────────────────────────────
async function click(event, q) {
  const v = cv.verifyWhy(q);
  const lang = cv.langs().includes(String(q.l)) ? String(q.l) : "en";
  if (!v) {
    logInfo(`invalid/unsigned click (l=${String(q.l).slice(0, 4)}, r=${String(q.r).slice(0, 12)})`);
    return { statusCode: 302, headers: { Location: cv.thanksUrl(lang), "Cache-Control": "no-store" }, body: "" };
  }
  if (v.h !== "preview") {
    try {
      const { why } = stores(event);
      const prev = await why.get(v.h, { type: "json" }).catch(() => null);
      await why.setJSON(v.h, { h: v.h, lang: v.lang, reason: v.r, ts: new Date().toISOString(), first_ts: (prev && prev.first_ts) || (prev && prev.ts) || new Date().toISOString(), clicks: ((prev && prev.clicks) || 0) + 1 });
      logInfo(`answer ${v.r} (${v.lang})${prev ? " – přepis" : ""}`);
    } catch (e) {
      logError(`blobs write failed: ${e.message}`);
    }
  }
  return { statusCode: 302, headers: { Location: cv.thanksUrl(v.lang), "Cache-Control": "no-store", "X-Robots-Tag": "noindex" }, body: "" };
}

// ── SOUHRN ───────────────────────────────────────────────────────────────────────────────
async function summary(event, days) {
  const { why } = stores(event);
  const since = Date.now() - days * DAY_MS;
  const counts = {}, total = {};
  let n = 0;
  const list = await why.list();
  for (const { key } of list.blobs || []) {
    const a = await why.get(key, { type: "json" }).catch(() => null);
    if (!a || Date.parse(a.ts) < since) continue;
    n++;
    counts[a.reason] = counts[a.reason] || {};
    counts[a.reason][a.lang] = (counts[a.reason][a.lang] || 0) + 1;
    total[a.reason] = (total[a.reason] || 0) + 1;
  }
  return { days, since: new Date(since).toISOString(), answers: n, by_reason: total, by_reason_lang: counts };
}

function summaryHtml(s, sent) {
  const langs = cv.langs();
  const head = `<tr><th style="text-align:left;padding:4px 10px 4px 0">důvod</th>${langs.map((l) => `<th style="padding:4px 6px">${l}</th>`).join("")}<th style="padding:4px 6px">celkem</th></tr>`;
  const rows = cv.REASONS.map((r) => `<tr><td style="padding:4px 10px 4px 0">${r}</td>${langs.map((l) => `<td style="text-align:center;padding:4px 6px">${(s.by_reason_lang[r] || {})[l] || ""}</td>`).join("")}<td style="text-align:center;padding:4px 6px"><b>${s.by_reason[r] || 0}</b></td></tr>`).join("");
  return `<p style="font:14px sans-serif">Anketa „Proč jste nekoupili?“ (fleet, 2 dny po konci zkušebky) – odpovědi za posledních ${s.days} dní: <b>${s.answers}</b>${sent != null ? `, odesláno anket za stejné období: <b>${sent}</b>` : ""}.</p>
<table style="font:14px sans-serif;border-collapse:collapse">${head}${rows}</table>
<p style="font:12px sans-serif;color:#888">files = nemám soubory .DDD · import = nepovedl se import · price = cena · language = jazyk podpory · payment = způsob platby · elsewhere = koupili jinde. „Jiný důvod“ chodí jako odpověď na e-mail do sales@tagra.app. Zdroj: tagra.app/.netlify/functions/trial-why?summary=1 (gr = řečtina).</p>`;
}

// ── DENNÍ ODESLÁNÍ ───────────────────────────────────────────────────────────────────────
async function sweep(event, dry) {
  const { leads } = stores(event);
  const now = Date.now();
  const rep = { checked: 0, due: 0, sent: 0, skipped: {}, errors: 0, dry: !!dry, items: [] };
  const skip = (why) => { rep.skipped[why] = (rep.skipped[why] || 0) + 1; };
  const list = await leads.list();
  for (const { key } of list.blobs || []) {
    const lead = await leads.get(key, { type: "json" }).catch(() => null);
    if (!lead) continue;
    rep.checked++;
    const fleet = (lead.sequenced || []).includes("fleet") || (!lead.sequenced && lead.audience === "fleet");
    if (!fleet) continue;
    if (lead.why_sent) { skip("already"); continue; }
    const start = Date.parse(lead.fleet_at || lead.first_at || "");
    const age = (now - start) / DAY_MS;
    if (!(age >= SEND_FROM_DAY && age < SEND_TO_DAY)) continue;
    const lang = LANG_OF[lead.lang] || lead.lang;
    if (!cv.langs().includes(lang)) { skip(`lang-${lead.lang}`); continue; }
    if (lead.product === "trucker") { skip("trucker"); continue; }
    if (["CZ", "SK"].includes(String(lead.country || "").toUpperCase())) { skip("cz-sk"); continue; }
    rep.due++;
    if (rep.sent >= MAX_PER_RUN) { skip("limit"); continue; }
    let email = lead.email || "";
    if (!email && (lead.welcome_ids || []).length) {
      try { const e = await resend(`/${lead.welcome_ids[0]}`, "GET"); email = String((e.to || [])[0] || ""); } catch (e) { logError(`resend get failed: ${e.message}`); }
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { skip("no-email"); continue; }
    if (await paidLicence(email)) { skip("paid"); lead.why_sent = { skipped: "paid", at: new Date(now).toISOString() }; if (!dry) await leads.setJSON(key, lead); continue; }
    const m = cv.buildWhyEmail(lang, cv.emailHash(email));
    if (dry) { rep.items.push({ lang, age: Math.round(age * 10) / 10, domain: email.split("@")[1] }); continue; }
    try {
      const sent = await resend("", "POST", {
        _idem: `trial7-${key}`.slice(0, 256),
        from: process.env.RESEND_FROM || "TAGRA <sales@tagra.app>",
        to: [email], reply_to: "sales@tagra.app",
        subject: m.subject, html: m.html, text: m.text,
        tags: [{ name: "campaign", value: "trial-why-d32" }, { name: "audience", value: "fleet" }, { name: "language", value: lead.lang }],
      });
      lead.why_sent = { at: new Date(now).toISOString(), id: sent.id };
      await leads.setJSON(key, lead);
      rep.sent++;
      logInfo(`sent (${lang}, den ${Math.round(age)}) id=${sent.id}`);
    } catch (e) {
      rep.errors++;
      logError(`send failed: ${e.message}`);
    }
  }
  logInfo("sweep", JSON.stringify({ ...rep, items: rep.items.length }));
  return rep;
}

async function sentCount(event, days) {
  const { leads } = stores(event);
  const since = Date.now() - days * DAY_MS;
  let n = 0;
  const list = await leads.list();
  for (const { key } of list.blobs || []) {
    const l = await leads.get(key, { type: "json" }).catch(() => null);
    if (l && l.why_sent && l.why_sent.id && Date.parse(l.why_sent.at) >= since) n++;
  }
  return n;
}

const json = (code, o) => ({ statusCode: code, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" }, body: JSON.stringify(o) });
const html = (body) => ({ statusCode: 200, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" }, body });

exports.handler = async (event) => {
  const q = event.queryStringParameters || {};
  try {
    if (q.preview) {
      if (q.preview === "list") return html(`<!DOCTYPE html><meta charset="utf-8"><title>trial-why</title><ul>${cv.langs().map((l) => `<li><a href="?preview=${l}">${l}</a> · <a href="?preview=${l}&format=text">text</a></li>`).join("")}</ul>`);
      const m = cv.buildWhyEmail(String(q.preview), "preview");
      if (!m) return { statusCode: 404, body: "unknown language" };
      if (q.format === "text") return { statusCode: 200, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: `Subject: ${m.subject}\n\n${m.text}` };
      return html(m.html);
    }
    if (q.summary) return json(200, await summary(event, Math.min(366, Math.max(1, parseInt(q.days, 10) || 7))));
    if (q.sweep || q.weekly) {
      if (!keyOk(event)) return { statusCode: 403, body: "forbidden" };
      if (q.sweep) return json(200, await sweep(event, q.dry === "1"));
      const s = await summary(event, 7);
      const sent = await sentCount(event, 7);
      if (q.dry === "1") return html(summaryHtml(s, sent));
      const to = (process.env.LEAD_NOTIFY_TO || NOTIFY_TO_DEFAULT).split(",").map((x) => x.trim()).filter(Boolean);
      const r = await resend("", "POST", {
        from: "TAGRA leads <sales@tagra.app>", to: ["libor.dospel@gmail.com"],   // 14. 12. 2026: bez kopie Ivanovi; jen při ručním spuštění
        subject: `TAGRA – anketa „Proč jste nekoupili?“ – týden do ${new Date().toISOString().slice(0, 10)} (odpovědi: ${s.answers})`,
        html: summaryHtml(s, sent), tags: [{ name: "campaign", value: "trial-why-weekly" }],
      });
      return json(200, { ok: true, id: r.id, summary: s, sent });
    }
    if (q.h || q.r) return click(event, q);
  } catch (e) {
    logError(e.message);
    if (q.h || q.r) return { statusCode: 302, headers: { Location: cv.thanksUrl("en") }, body: "" };
    return json(500, { error: "internal" });
  }
  return { statusCode: 400, body: "use ?preview=list" };
};

exports._sweepKey = sweepKey;   // pro trial-why-cron
