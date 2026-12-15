"use strict";
/**
 * /dl/ — měřený odkaz ke stažení zkušební verze TAGRA (3. 12. 2026, diagnostika Evropa).
 *
 * Proč: e-maily zkušebky vedly rovnou na ZIP na tdt.cz. Po odeslání formuláře jsme tak neviděli,
 * kdo si program opravdu stáhl (říjnová kohorta: program spustilo jen 44 % zájemců, nekoupil nikdo).
 *
 * Co dělá:
 *   GET  /dl/?k=<klíč>&m=<mail>&l=<jazyk>&a=<publikum>&p=iii|eu
 *        zapíše klik (Netlify Blobs, store "trial-dl") a přesměruje:
 *          - počítač → rovnou ZIP (stejné chování jako dřív),
 *          - telefon/tablet → děkovací stránka v jazyce zájemce s ?again=1&from=email
 *            (TAGRA běží na Windows; stránka to řekne a stažení na mobilu nikomu nepomůže).
 *   POST /dl/?beacon=1&m=web&l=<jazyk>&p=iii|eu
 *        počítadlo kliknutí na tlačítko stažení na webu (bez klíče, bez cookies) → 204.
 *   GET  /dl/?stats=1    souhrn po dnech (jen počty).
 *   GET  /dl/?funnel=1   zájemci za posledních N dní (default 45) × kdo klikl na stažení (jen počty).
 *        Od 4. 12. 2026 i kliknutí na děkovací stránce: formulář nese náhodný klíč lt (try.js),
 *        beacon ho pošle jako t, zájemce ho má v záznamu (trial-email.js).
 *
 * Soukromí: klíč k = prvních 20 hex znaků HMAC-SHA256 e-mailu (počítá trial-email.js), e-mail se
 * do URL ani do tohoto úložiště nedostane. Souhrny vracejí jen počty.
 * Bezpečnost: cíl přesměrování je vždy z pevného seznamu (žádný open redirect).
 * Spolehlivost: zápis je fail-open a časově omezený – chyba úložiště nesmí rozbít stažení.
 * Bez nových proměnných prostředí (limit 4 KB na tagra.app).
 */

const STORE = "trial-dl";
const LEAD_STORE = "trial-leads";
const WRITE_BUDGET_MS = 1500;

const TARGETS = {
  iii: "https://www.tdt.cz/download/TAGRA_III.zip",
  eu: "https://www.tdt.cz/download/TAGRA_eu.zip",
};

const THANKS = {
  en: "/try/thanks/", de: "/de/danke/", pl: "/pl/dziekujemy/", nl: "/nl/bedankt/", fr: "/fr/merci/",
  it: "/it/grazie/", es: "/es/gracias/", el: "/el/efharisto/", gr: "/el/efharisto/",
  hu: "/hu/koszonjuk/", ro: "/ro/multumim/",
};

const pick = (v, re, max) => {
  const s = String(v == null ? "" : v).toLowerCase().slice(0, max);
  return re.test(s) ? s : "";
};

function device(ua) {
  ua = String(ua || "");
  if (/android/i.test(ua)) return "and";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  if (/windows/i.test(ua)) return "win";
  if (/macintosh|mac os x/i.test(ua)) return "mac";
  return "oth";
}

function header(event, name) {
  const h = event.headers || {};
  return h[name] || h[name.toLowerCase()] || "";
}

/** Skutečný klik člověka v prohlížeči (ne předběžné načtení bezpečnostní bránou pošty). */
function looksHuman(event) {
  if (header(event, "sec-fetch-user") === "?1") return true;
  const mode = header(event, "sec-fetch-mode");
  const dest = header(event, "sec-fetch-dest");
  return mode === "navigate" && (dest === "document" || dest === "");
}

function getStore(event, name) {
  try {
    const blobs = require("@netlify/blobs");
    if (typeof blobs.connectLambda === "function") blobs.connectLambda(event);
    return blobs.getStore(name);
  } catch (e) {
    console.log(`[dl] Blobs unavailable: ${e.message}`);
    return null;
  }
}

async function bump(store, key, fn) {
  let cur = null;
  try { cur = await store.get(key, { type: "json" }); } catch (e) { cur = null; }
  await store.setJSON(key, fn(cur || {}));
}

const inc = (o, k) => { o[k] = (o[k] || 0) + 1; return o; };

async function record(event, hit) {
  if (hit.m === "test") return;   // zkušební volání při ověřování nasazení se nepočítá
  const store = getStore(event, STORE);
  if (!store) return;
  const now = new Date().toISOString();
  const day = now.slice(0, 10);
  // Deník kliků: jeden záznam = jeden klíč, údaje jsou přímo v názvu klíče. Žádné čtení a přepis
  // počítadla, takže se nic neztratí ani při souběhu a zpožděné konzistenci Blobs (ověřeno 3. 12.).
  const logKey = `h/${day}/${now.slice(11, 19).replace(/:/g, "")}_${hit.dev}_${hit.human ? "h" : "b"}_${hit.m || "x"}_${hit.l || "x"}_${hit.a || "x"}_${(hit.k || hit.t || "none").slice(0, 8)}_${Math.random().toString(36).slice(2, 6)}`;
  const jobs = [store.setJSON(logKey, 1)];
  const ids = [hit.k ? `k/${hit.k}` : "", hit.t ? `t/${hit.t}` : ""].filter(Boolean);
  for (const id of ids) {
    jobs.push(bump(store, id, (r) => {
      r.first = r.first || now;
      r.last = now;
      r.n = (r.n || 0) + 1;
      if (hit.human) { r.h = (r.h || 0) + 1; r.first_h = r.first_h || now; }
      r.dev = inc(r.dev || {}, hit.dev);
      r.m = inc(r.m || {}, hit.m || "x");
      r.l = hit.l || r.l || "";
      r.a = hit.a || r.a || "";
      return r;
    }));
  }
  // 15. 12. 2026: první lidské kliknutí na odkaz pro řidiče / pro firmy v mailu = volba publika
  // (mobilní formulář se na ni už neptá; zpracuje runTrialChoices v trial-email.js)
  if (hit.k && hit.human && (hit.a === "driver" || hit.a === "fleet")) {
    jobs.push((async () => {
      let prev = null;
      try { prev = await store.get(`c/${hit.k}`, { type: "json" }); } catch (e) { prev = null; }
      if (!prev) await store.setJSON(`c/${hit.k}`, { a: hit.a, at: now });
    })());
  }
  const work = Promise.allSettled(jobs);
  await Promise.race([work, new Promise((res) => setTimeout(res, WRITE_BUDGET_MS))]);
}

const json = (status, body) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  body: JSON.stringify(body),
});

async function listKeys(store, prefix) {
  const out = [];
  try {
    const res = await store.list({ prefix });
    for (const b of res.blobs || []) out.push(b.key);
  } catch (e) {
    console.log(`[dl] list failed (${prefix}): ${e.message}`);
  }
  return out;
}

async function readMany(store, keys, size = 25) {
  const out = [];
  for (let i = 0; i < keys.length; i += size) {
    const part = await Promise.all(keys.slice(i, i + size).map(async (k) => {
      try { return [k, await store.get(k, { type: "json" })]; } catch (e) { return [k, null]; }
    }));
    out.push(...part);
  }
  return out;
}

async function stats(event) {
  const store = getStore(event, STORE);
  if (!store) return json(200, { ok: false, why: "blobs unavailable" });
  const cutoff = new Date(Date.now() - 120 * 86400000).toISOString().slice(0, 10);
  const days = {};
  const leadsAny = new Set(), leadsHuman = new Set();
  for (const key of await listKeys(store, "h/")) {
    const [, day, rest] = key.split("/");
    if (!day || !rest || day < cutoff) continue;
    const [, dev, hb, m, l, a, k8] = rest.split("_");
    const d = (days[day] = days[day] || { n: 0, h: 0, dev: {}, m: {}, l: {}, a: {} });
    d.n += 1;
    if (hb === "h") d.h += 1;
    inc(d.dev, dev); inc(d.m, m); inc(d.l, l); inc(d.a, a);
    if (k8 && k8 !== "none") { leadsAny.add(k8); if (hb === "h") leadsHuman.add(k8); }
  }
  const sorted = Object.fromEntries(Object.keys(days).sort().map((k) => [k, days[k]]));
  return json(200, { ok: true, at: new Date().toISOString(), leads_with_click: leadsAny.size, leads_with_human_click: leadsHuman.size, days: sorted });
}

async function funnel(event, daysBack) {
  const leads = getStore(event, LEAD_STORE);
  const dl = getStore(event, STORE);
  if (!leads || !dl) return json(200, { ok: false, why: "blobs unavailable" });
  const cutoff = Date.now() - daysBack * 86400000;
  const keys = await listKeys(leads, "");
  const out = { ok: true, at: new Date().toISOString(), days_back: daysBack, leads_total: 0, leads_tracked: 0,
    clicked: 0, clicked_human: 0, clicked_only_mobile: 0, by_audience: {}, by_lang: {}, by_week: {} };
  const recs = (await readMany(leads, keys)).map(([, v]) => v).filter((v) => v && v.first_at && Date.parse(v.first_at) >= cutoff);
  out.leads_total = recs.length;
  const tracked = recs.filter((r) => r.dl_key || r.lt);
  out.leads_tracked = tracked.length;
  out.leads_untracked = recs.length - tracked.length;   // zájemci před 3. 12. 2026 – stažení u nich vidět nejde
  out.clicked_email = 0; out.clicked_web = 0;
  const idsOf = (r) => [r.dl_key ? `k/${r.dl_key}` : "", r.lt ? `t/${r.lt}` : ""].filter(Boolean);
  const clicks = new Map(await readMany(dl, tracked.flatMap(idsOf)));
  const merge = (r) => {
    const em = r.dl_key ? clicks.get(`k/${r.dl_key}`) : null, wb = r.lt ? clicks.get(`t/${r.lt}`) : null;
    if (em) out.clicked_email += 1;
    if (wb) out.clicked_web += 1;
    if (!em && !wb) return null;
    const dev = {};
    for (const c of [em, wb]) for (const [d, n] of Object.entries((c && c.dev) || {})) dev[d] = (dev[d] || 0) + n;
    return { h: ((em && em.h) || 0) + ((wb && wb.h) || 0), dev };
  };
  const cell = (o, k) => (o[k] = o[k] || { leads: 0, clicked: 0, clicked_human: 0 });
  for (const r of tracked) {
    const c = merge(r);
    const week = new Date(Date.parse(r.first_at) - ((new Date(r.first_at).getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
    const cells = [cell(out.by_audience, r.audience || "x"), cell(out.by_lang, r.lang || "x"), cell(out.by_week, week)];
    for (const x of cells) x.leads += 1;
    if (!c) continue;
    out.clicked += 1;
    for (const x of cells) x.clicked += 1;
    if (c.h) { out.clicked_human += 1; for (const x of cells) x.clicked_human += 1; }
    const dev = c.dev || {};
    if (!(dev.win || dev.mac || dev.oth) && (dev.and || dev.ios)) out.clicked_only_mobile += 1;
  }
  return json(200, out);
}

exports.handler = async (event) => {
  const q = event.queryStringParameters || {};
  try {
    if (q.stats === "1") return await stats(event);
    if (q.funnel === "1") return await funnel(event, Math.min(Math.max(parseInt(q.days, 10) || 45, 1), 180));
  } catch (e) {
    console.log(`[dl] report failed: ${e.message}`);
    return json(200, { ok: false, why: "report failed" });
  }

  const p = TARGETS[q.p] ? q.p : "iii";
  const l = pick(q.l, /^[a-z]{2}$/, 2);
  const hit = {
    k: pick(q.k, /^[a-f0-9]{8,40}$/, 40),
    t: pick(q.t, /^[a-f0-9]{16}$/, 16),   // 4. 12. 2026: klíč zájemce z formuláře (děkovací stránka)
    m: pick(q.m, /^[a-z0-9-]{1,16}$/, 16),
    l,
    a: pick(q.a, /^(fleet|driver|enforcement|both)$/, 12),
    dev: device(header(event, "user-agent")),
    human: looksHuman(event),
  };

  if (q.beacon === "1") {
    hit.k = "";   // t (klíč zájemce z formuláře) zůstává
    hit.m = "web";
    hit.human = true;
    try { await record(event, hit); } catch (e) { console.log(`[dl] beacon failed: ${e.message}`); }
    return { statusCode: 204, headers: { "Cache-Control": "no-store" }, body: "" };
  }

  try { await record(event, hit); } catch (e) { console.log(`[dl] record failed: ${e.message}`); }

  const mobile = hit.dev === "and" || hit.dev === "ios";
  const location = mobile ? `${THANKS[l] || THANKS.en}?again=1&from=email` : TARGETS[p];
  return {
    statusCode: 302,
    headers: { Location: location, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" },
    body: "",
  };
};

// pro testy
exports._internal = { device, looksHuman, pick, TARGETS, THANKS };
