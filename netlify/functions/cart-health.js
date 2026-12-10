"use strict";
/**
 * /cart-health/ — hlídání tlačítek „Do košíku“ na tagra.app (11. 12. 2026).
 *
 * Proč: 10.–11. 12. 2026 tlačítka do košíku den nefungovala (CSP form-action blokovala POST na shop.tagra.app)
 * a nikdo se to nedozvěděl, dokud na to nenarazil Libor z telefonu. Tohle hlídání to odhalí za minuty.
 *
 * Co dělá:
 *   POST /cart-health/?ev=start|timeout|csp&p=<priceId>&l=<jazyk>
 *        beacon z pomocné stránky košíku (tools/cart-helper.mjs): „start“ = formulář odeslán,
 *        „timeout“ = shop do 6 s neodpověděl, „csp“ = prohlížeč odeslání zablokoval (securitypolicyviolation).
 *        Počty po dnech (Netlify Blobs, store "cart-health", přibližné – bez zámku).
 *        E-mail: „csp“ hned; „timeout“ až od 2 případů za den a zároveň ≥ 25 % odeslání (jeden pomalý mobil
 *        nevyvolá planý poplach). Nejvýš 1 e-mail za 3 h.
 *   GET  /cart-health/?stats=1   počty po dnech (14 dní) + poslední plánovaná kontrola.
 *   GET  /cart-health/?check=1   kontrola hned, jen výsledek (bez e-mailu).
 *   Plánované spuštění (netlify.toml, každou hodinu): zkontroluje, že CSP na /cart/ a /pl/koszyk/ povoluje
 *        form-action https://shop.tagra.app a že košík shop.tagra.app odpovídá. Když ne → e-mail.
 *
 * Soukromí: žádné cookies, žádné e-maily ani IP – jen počty podle dne, produktu a jazyka.
 * Spolehlivost: fail-open, beacon vrací 204 vždy.
 * Bez nových proměnných prostředí (RESEND_API_KEY už existuje).
 */

const STORE = "cart-health";
const ALERT_TO = ["libor.dospel@gmail.com", "sales@tagra.app"];
const ALERT_EVERY_MS = 3 * 60 * 60 * 1000;
const OK_P = new Set(["48","51","54","57","60","75","78","81","84","87","63","69","100","103","106","109","94","97"]);
const OK_L = new Set(["en","de","el","es","fr","hu","it","nl","pl","ro"]);

function getStore(event) {
  try {
    const blobs = require("@netlify/blobs");
    if (event && typeof blobs.connectLambda === "function") blobs.connectLambda(event);
    return blobs.getStore(STORE);
  } catch (e) { return null; }
}

function day(d) { return (d || new Date()).toISOString().slice(0, 10); }

function json(status, body) {
  return { statusCode: status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, body: JSON.stringify(body) };
}

async function withTimeout(promise, ms) {
  let t; const timer = new Promise((_, rej) => { t = setTimeout(() => rej(new Error("timeout")), ms); });
  try { return await Promise.race([promise, timer]); } finally { clearTimeout(t); }
}

async function sendAlert(store, subject, text, lockKey) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error("[cart-health] RESEND_API_KEY chybí"); return false; }
  try {
    if (store) {
      const lk = lockKey || "last-alert";
      const last = +(await store.get(lk)) || 0;
      if (Date.now() - last < ALERT_EVERY_MS) return false;
      await store.set(lk, String(Date.now()));
    }
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "TAGRA hlídání <sales@tagra.app>", to: ALERT_TO, subject, text }),
    });
    return r.ok;
  } catch (e) { console.error("[cart-health] alert", e && e.message); return false; }
}

async function bump(store, ev, p, l) {
  const k = "d-" + day();
  let o = {};
  try { o = JSON.parse((await store.get(k)) || "{}"); } catch (e) { o = {}; }
  o[ev] = (o[ev] || 0) + 1;
  const pk = ev + ":" + (p || "-") + ":" + (l || "-");
  o.by = o.by || {}; o.by[pk] = (o.by[pk] || 0) + 1;
  await store.set(k, JSON.stringify(o));
  return o;
}

async function selfCheck(store, notify) {
  const problems = []; let shop = null;
  for (const path of ["/cart/", "/pl/koszyk/"]) {
    try {
      const r = await withTimeout(fetch("https://tagra.app" + path + "?hc=" + Date.now(), { method: "HEAD", redirect: "manual" }), 8000);
      if (r.status !== 200) { problems.push("tagra.app" + path + " vrací HTTP " + r.status); continue; }
      const csp = r.headers.get("content-security-policy") || "";
      const fa = (csp.match(/form-action[^;]*/) || [""])[0];
      if (csp && !/https:\/\/shop\.tagra\.app/.test(fa)) problems.push("CSP na tagra.app" + path + " nepovoluje odeslání do shopu: „" + (fa || "form-action chybí") + "“");
    } catch (e) { problems.push("tagra.app" + path + " neodpovídá: " + (e && e.message)); }
  }
  try {
    const r = await withTimeout(fetch("https://shop.tagra.app/cart/", { method: "GET", redirect: "manual", headers: { "User-Agent": "Mozilla/5.0 (TAGRA cart-health)" } }), 8000);
    if (r.status >= 500) problems.push("shop.tagra.app/cart/ vrací HTTP " + r.status);
    shop = r.status; // 403 = Shoptet blokuje cloudové IP → stav shopu z cloudu neověřen (ne chyba, ne zdraví)
  } catch (e) { problems.push("shop.tagra.app/cart/ neodpovídá: " + (e && e.message)); }
  if (store) { try { await store.set("last-check", JSON.stringify({ at: new Date().toISOString(), problems, shop_status: shop, shop_verified: shop !== null && shop < 400 })); } catch (e) {} }
  if (problems.length && notify) {
    await sendAlert(store, "⚠ TAGRA: tlačítka Do košíku nefungují",
      "Automatická kontrola košíku na tagra.app našla problém:\n\n- " + problems.join("\n- ") +
      "\n\nDokud to nebude opravené, tlačítka „Do košíku“ na tagra.app nemusí vkládat produkty do košíku shop.tagra.app.\nPřehled: https://tagra.app/cart-health/?stats=1", "last-alert-infra");
  }
  return problems;
}

exports.handler = async (event) => {
  const store = getStore(event);
  const q = (event && event.queryStringParameters) || {};
  const method = (event && event.httpMethod) || "";

  // plánované spuštění (Netlify posílá POST s next_run v těle, bez parametrů)
  let scheduled = false;
  try { scheduled = !q.ev && !q.stats && !!(event && event.body && JSON.parse(event.body).next_run); } catch (e) {}
  if (scheduled) { const problems = await selfCheck(store, true); return json(200, { ok: !problems.length, problems }); }

  if (q.stats) {
    if (!store) return json(200, { ok: false, why: "blobs unavailable" });
    const out = {};
    for (let i = 0; i < 14; i++) {
      const d = day(new Date(Date.now() - i * 864e5));
      try { const v = await store.get("d-" + d); if (v) { const o = JSON.parse(v); out[d] = { start: o.start || 0, timeout: o.timeout || 0, by: o.by || {} }; } } catch (e) {}
    }
    let last = null; try { last = JSON.parse((await store.get("last-check")) || "null"); } catch (e) {}
    return json(200, { ok: true, days: out, last_check: last });
  }

  if (q.check) { const problems = await selfCheck(null, false); return json(200, { ok: !problems.length, problems }); }

  if (method === "POST" && (q.ev === "start" || q.ev === "timeout" || q.ev === "csp")) {
    const p = OK_P.has(String(q.p || "")) ? String(q.p) : "";
    const l = OK_L.has(String(q.l || "")) ? String(q.l) : "";
    if (store) {
      try {
        const o = await withTimeout(bump(store, q.ev, p, l), 1500);
        if (q.ev === "csp") {
          await withTimeout(sendAlert(store, "⚠ TAGRA: prohlížeč blokuje Do košíku (CSP)",
            "Prohlížeč zákazníka zablokoval odeslání produktu do košíku shop.tagra.app kvůli pravidlu CSP (form-action) na tagra.app (produkt " + (p || "?") + ", jazyk " + (l || "?") + ").\n\nOprava: v souboru _headers na tagra.app musí form-action obsahovat https://shop.tagra.app.\n\nPřehled: https://tagra.app/cart-health/?stats=1"), 4000);
        } else if (q.ev === "timeout" && (o.timeout || 0) >= 2 && (o.timeout || 0) >= 0.25 * Math.max(1, o.start || 0)) {
          await withTimeout(sendAlert(store, "⚠ TAGRA: přidání do košíku trvá přes 6 s",
            "Zákazník na tagra.app klikl na „Do košíku“ a shop.tagra.app do 6 sekund neodpověděl (produkt " + (p || "?") + ", jazyk " + (l || "?") + ").\n\n" +
            "Dnes: odesláno " + (o.start || 0) + "×, bez odpovědi " + (o.timeout || 0) + "×.\n" +
            "Jeden případ může být jen pomalý mobilní internet; víc případů za sebou = chyba.\n\nPřehled: https://tagra.app/cart-health/?stats=1\nKontrola hned: https://tagra.app/cart-health/?check=1"), 4000);
        }
      } catch (e) { console.error("[cart-health]", e && e.message); }
    }
    return { statusCode: 204, headers: { "Cache-Control": "no-store" }, body: "" };
  }

  return json(400, { ok: false });
};
