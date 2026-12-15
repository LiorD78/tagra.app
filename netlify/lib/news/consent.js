"use strict";
/**
 * Nepovinný souhlas s novinkami a nabídkami (15. 12. 2026, Libor) – formuláře zkušební verze tagra.app, tdt.cz, tdt.sk.
 *
 * E-maily ke zkušební verzi (odkaz, návod, licence, konec zkušebky) na něm NEZÁVISÍ a chodí všem.
 * Políčko news_consent=yes jen: 1) uloží důkaz souhlasu (Blobs "news-consent"), 2) přidá do uvítacího
 * e-mailu blok „potvrďte odběr“ (double opt-in). Obchodní e-maily smí dostávat jen záznamy s confirmed_at.
 * Potvrzení: stránka /news/?k=…&l=… → funkce news-confirm → formulář Netlify „odber-novinek“ (seznam k exportu).
 * Texty (crew GPT + Gemini): texts.json. Při změně znění políčka zvednout VERSION.
 */
const crypto = require("crypto");
const TEXTS = require("./texts.json");

const STORE = "news-consent";
const VERSION = "2026-12-15";
const ALIAS = { cz: "cs", gr: "el" };
const KEY_RE = /^[a-f0-9]{32}$/;

const normLang = (l) => { const x = String(l || "en").toLowerCase(); const y = ALIAS[x] || x; return TEXTS[y] ? y : "en"; };

function openStore(event) {
  const blobs = require("@netlify/blobs");
  if (typeof blobs.connectLambda === "function") blobs.connectLambda(event);
  return blobs.getStore(STORE);
}

function keyFor(email) {
  const secret = process.env.TRIAL_MAKE_KEY || process.env.TDT_WEBHOOK_SECRET || "tagra-news";
  return crypto.createHmac("sha256", secret).update("news:" + String(email || "").trim().toLowerCase()).digest("hex").slice(0, 32);
}

const ticked = (data) => String((data && data.news_consent) || "").toLowerCase() === "yes";

/** Uloží souhlas. Vrací { key, lang, pending } nebo null (neodškrtnuto / chyba úložiště = bez potvrzovacího bloku). */
async function recordConsent(event, { data, email, lang, site }) {
  if (!ticked(data)) return null;
  const l = normLang(lang);
  const key = keyFor(email);
  try {
    const store = openStore(event);
    const prev = await store.get(key, { type: "json" }).catch(() => null);
    if (prev && prev.confirmed_at) return { key, lang: l, pending: false };
    await store.setJSON(key, {
      email: String(email).trim().toLowerCase(), lang: l, site, form: site === "tagra.app" ? "tagra-trial" : "zkusebni-verze",
      page: String(data.source_url || data.referrer || "").slice(0, 300),
      text: TEXTS[l].cb, version: VERSION, at: new Date().toISOString(),
    });
    return { key, lang: l, pending: true };
  } catch (e) {
    console.error(`[news-consent] ERROR: ${e.message}`);
    return null;
  }
}

/** Vnitřek bloku „potvrďte odběr“ do e-mailu. */
function confirmBox(c) {
  const t = TEXTS[c.lang], url = `https://tagra.app/news/?k=${c.key}&amp;l=${c.lang}`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" class="dm-compliance-bg b-box" style="background-color:#f4f8fc;border:1px solid #cfe0f1;border-radius:12px;">
              <tr><td style="padding:18px 22px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
                <p class="dm-text t-head" style="margin:0 0 6px;font-size:16px;font-weight:700;line-height:1.4;color:#0b2c4a;">${t.mh}</p>
                <p class="dm-muted t-muted" style="margin:0 0 12px;font-size:14.5px;line-height:1.55;color:#515154;">${t.mp}</p>
                <p style="margin:0;"><a href="${url}" target="_blank" rel="noopener" class="dm-link t-link" style="font-size:16px;font-weight:700;color:#134a8e;text-decoration:underline;">${t.mb}</a></p>
              </td></tr>
            </table>`;
}

/** Vloží blok do hotového HTML (šablony tagra.app: před „Help block“; tdt.cz/sk: místo značky <!--news-->). */
function insertConfirm(html, c) {
  if (!c || !c.pending) return html;
  const help = "<!-- ===== Help block ===== -->";
  if (html.includes("<!--news-->")) {
    return html.replace("<!--news-->", () => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" class="b-white" style="background-color:#ffffff;"><tr><td align="center" style="padding:0 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;margin:0 auto;"><tr><td class="px" style="padding:0 32px 32px;">${confirmBox(c)}</td></tr></table></td></tr></table>`);
  }
  if (html.includes(help)) {
    return html.replace(help, () => `<!-- ===== Potvrzení odběru novinek ===== -->
        <tr>
          <td class="dm-card px-mob" style="background:#ffffff;padding:0 40px 32px;">
            ${confirmBox(c)}
          </td>
        </tr>

        ${help}`);
  }
  return html;
}

module.exports = { TEXTS, VERSION, KEY_RE, normLang, openStore, keyFor, ticked, recordConsent, insertConfirm };
