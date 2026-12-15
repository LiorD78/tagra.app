"use strict";
/**
 * news-confirm – potvrzení odběru novinek (double opt-in, 15. 12. 2026). Volá ji stránka /news/ po kliknutí na tlačítko.
 * POST {"k":"…"} → zapíše confirmed_at k souhlasu (Blobs "news-consent") a přidá řádek do formuláře
 * Netlify „odber-novinek“ (seznam potvrzených odběratelů k exportu). GET nic nepotvrzuje – antivir v poště odkazy otevírá sám.
 */
const { KEY_RE, openStore } = require("../lib/news/consent.js");
const json = (statusCode, b) => ({ statusCode, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" }, body: JSON.stringify(b) });

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { ok: false });
  let k = "";
  try { k = String(JSON.parse(event.body || "{}").k || ""); } catch { return json(400, { ok: false, why: "json" }); }
  if (!KEY_RE.test(k)) return json(404, { ok: false, why: "link" });
  let store, rec;
  try { store = openStore(event); rec = await store.get(k, { type: "json" }); }
  catch (e) { console.error(`[news-confirm] ERROR: ${e.message}`); return json(503, { ok: false, why: "store" }); }
  if (!rec) return json(404, { ok: false, why: "link" });
  try {
    if (!rec.confirmed_at) { rec.confirmed_at = new Date().toISOString(); await store.setJSON(k, rec); }
    if (!rec.listed_at) {
      const body = new URLSearchParams({ "form-name": "odber-novinek", email: rec.email, language: rec.lang, site: rec.site,
        consent_text: rec.text, consent_version: rec.version, consent_at: rec.at, confirmed_at: rec.confirmed_at, page: rec.page || "" });
      const r = await fetch("https://tagra.app/news/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (r.ok) { rec.listed_at = new Date().toISOString(); await store.setJSON(k, rec); }
      else console.error(`[news-confirm] ERROR: form ${r.status}`);
    }
  } catch (e) {
    console.error(`[news-confirm] ERROR: ${e.message}`);
    if (!rec.confirmed_at) return json(503, { ok: false, why: "store" });
  }
  return json(200, { ok: true });
};
