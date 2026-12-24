/**
 * Netlify Function: trial-email
 *
 * Spouští ji webhook Netlify Forms (formulář "tagra-trial").
 * Přes Resend odešle uvítací e-mail a NAPLÁNUJE zbytek sekvence.
 *
 * ── SEKVENCE ──────────────────────────────────────────────────────────
 *   #1  hned      uvítací mail (odkaz ke stažení / potvrzení poptávky)
 *               Jméno je od 7. 11. 2026 nepovinné — viz fillName().
 *   #2  +3 dny    quick start — jak naimportovat data a spustit výkaz
 *   #3  +7 dní    (email4, od 22. 11. 2026) doporučení licence – ceny shopu, 1. rok v ceně
 *   #4  +21 dní   (email3) "zkušební verze končí za 9 dní"
 *   #5  +28 dní   (email5) "zbývají 2 dny"
 *   #1b +24 h     (od 30. 11. 2026, JEN audience=fleet) osobní plain-text e-mail od Ivana
 *               s nabídkou 20min online schůzky — viz personal-followup.js, issue #478.
 *               Všechny jazyky (sk → en); From Ivan Szabó, BCC ivan.szabo@tdt.cz.
 *               Plánuje se v bloku "scheduleSeq" jen jednou na lead+publikum.
 *   #7  +32 dní   (od 30. 11. 2026, JEN fleet, balíček 126 / issue truckmall-ops#491) „Proč jste nekoupili?“
 *               – plain-text anketa 2 dny po konci zkušebky. Resend plánuje max. 30 dní dopředu, proto ho
 *               neplánuje tahle funkce, ale denní trial-why-cron → trial-why?sweep=1 nad stavem leadů v Blobs
 *               (pole email, fleet_at, why_sent níže).
 *   Den 0 a den 21 pro fleet (od 30. 11. 2026, #491): šablona nese značky <!--c126:…--> a applyLead()
 *               dosadí doporučení licence podle pole vehicles (#485) a odkaz na podklady pro schválení nákupu.
 *   (číslování = názvy šablon: email2 D3, email4 D7, email3 D21, email5 D28)
 *   CZ/SK: beze změny jen email2 D3 + email3 D25 ("za 5 dní"); email4/email5
 *   se pro cz/sk neplánují (skipLangs, daysByLang) — rozhodnutí 22. 11. 2026.
 *   Už naplánované maily se nemění (Resend má HTML uložené při plánování).
 *
 * ENFORCEMENT je z #2 a #3 VYLOUČEN. Kontrolní orgány si Control verzi
 * nestahují samy — musí kontaktovat Ivana a ten jim pošle odkaz. Trial
 * jim tedy nezačíná odesláním formuláře, ale až Ivanovým mailem, a ten
 * okamžik tenhle systém nezná. Časovaný follow-up by dorazil někomu,
 * kdo program ještě nemá.
 *
 * ── PLÁNOVÁNÍ ─────────────────────────────────────────────────────────
 * Resend `scheduled_at` (ISO 8601, max 30 dní dopředu). Naplánované maily
 * jdou zrušit přes DELETE /emails/{id}/cancel — proto se jejich ID logují.
 *
 * Selhání naplánování NIKDY neshodí uvítací mail: #1 se odesílá první
 * a funkce vždy vrací 200, aby Netlify webhook neopakoval donekonečna.
 *
 * ── ŠABLONY ──────────────────────────────────────────────────────────
 *   /try/email-preview/{lang}-{audience}.html            → #1
 *   /try/email-preview/email2-{audience}-{lang}.html     → #2
 *   /try/email-preview/email3-{audience}-{lang}.html     → D21 (cz/sk D25)
 *   /try/email-preview/email4-{audience}-{lang}.html     → D7
 *   /try/email-preview/email5-{audience}-{lang}.html     → D28
 * Načítají se runtime přes HTTPS ze stejného deploye, {NAME} se dosadí.
 * Předmět #2/#3 se bere z <title> šablony — jediný zdroj pravdy, žádný drift.
 *
 * ── KONFIGURACE ──────────────────────────────────────────────────────
 *   RESEND_API_KEY   povinné
 *   RESEND_FROM      volitelné (výchozí "TAGRA <sales@tagra.app>")
 *   LEAD_NOTIFY_TO   volitelné, příjemce interní notifikace (výchozí libor.dospel@gmail.com)
 *   RUKON_NOTIFY_TO  volitelné, příjemce maďarských poptávek ajanlatkeres-hu (výchozí varga@rukon.hu)
 *   RUKON_LEADS_TO   volitelné, příjemce kopií maďarských trialů (výchozí varga@rukon.hu — Katy)
 *
 * ── MAĎARSKÉ TRIALY → Rukon (8. 11. 2026) ────────────────────────────
 * Lead tagra-trial s lang=hu NEBO country=HU (i mobilní method=mobile_send)
 * dostane navíc Katy z Rukon Kft. (RUKON_LEADS_TO) — česky psaná kopie
 * pro helpdesk a kontakt se zákazníkem (vč. nepovinného telefonu z HU formuláře).
 * Zákaznické maily ani notifikace se nemění; interní notifikace vypisuje všechna pole.
 * Testovací adresa test+…@tagra.app jde místo Rukonu na LEAD_NOTIFY_TO
 * s předmětem „[TEST → Rukon]". Viz notifyRukonTrial().
 *
 * ── OPAKOVANÉ REGISTRACE ─────────────────────────────────────────────
 * Stav leadu je v Netlify Blobs (store "trial-leads", klíč = normalizovaný
 * e-mail). Nový lead: #1 + #2/#3. Opakování ≥ 60 min: jen #1 znovu (nový
 * idempotency key -r{count}). Opakování < 60 min: nic. Jiné publikum: #1
 * pro něj, #2/#3 jen pokud pro ně ještě neběžely. Chyba Blobs = fail-open.
 *
 * ── INTERNÍ NOTIFIKACE ───────────────────────────────────────────────
 * Od 9. 11. 2026 posílá notifikaci o leadu Liborovi tahle funkce, ne
 * vestavěná e-mailová notifikace Netlify Forms ("TAGRA demo lead —
 * tagra.app"), která chodila za KAŽDÉ odeslání formuláře — lidé formulář
 * často odešlou 2× během pár minut (mobil → PC, druhá stránka, netrpělivost)
 * a Liborovi pak chodily dvě stejné zprávy. Proto:
 *   - nový lead / nové publikum / návrat ≥ 60 min → 1 notifikace
 *     (návrat označený „↻ N×" s časem první registrace),
 *   - opakování < 60 min (repeat-throttled) → žádná notifikace,
 *   - testovací (test=1) a disposable odeslání → žádná notifikace,
 *   - chyba (uvítací mail selhal / #2–#3 se nenaplánovaly) → notifikace
 *     s prefixem [chyba] místo běžné (nikdy obě).
 * Vestavěná notifikace Netlify Forms pro tagra-trial je vypnutá.
 * (Dřív, od 13. 10. 2026, tu chodily jen chyby.)
 */

const { buildPersonalFollowup } = require("../lib/tagra-email/personal-followup.js");
const { applyLead } = require("../lib/tagra-email/conversion.js");
const { addKey: addStepKey } = require("../lib/tagra-email/step.js");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { safeFirstName } = require("../lib/tagra-email/safe-name.js");

const RESEND_API    = "https://api.resend.com/emails";
const TEMPLATE_BASE = "https://tagra.app/try/email-preview";

const DAY_MS = 24 * 60 * 60 * 1000;

// Opakovaná registrace dřív než za tolik minut od poslední = zákazník nedostane nic.
const REPEAT_MIN = 60;

const LEAD_STORE         = "trial-leads";
const NOTIFY_FROM        = "TAGRA leads <sales@tagra.app>";
const NOTIFY_TO_DEFAULT  = "libor.dospel@gmail.com";

// Kdy odeslat navazující maily (dny od registrace)
const FOLLOWUP_SCHEDULE = [
  { mail: "email2", days: 3,  campaign: "trial-followup-2", idPrefix: "trial2" },
  { mail: "email4", days: 7,  campaign: "trial-followup-d7",  idPrefix: "trial4", skipLangs: ["cz", "sk"] },
  { mail: "email3", days: 21, campaign: "trial-followup-3",   idPrefix: "trial3", daysByLang: { cz: 25, sk: 25 } },
  { mail: "email5", days: 28, campaign: "trial-followup-d28", idPrefix: "trial5", skipLangs: ["cz", "sk"] },
];

// Osobní e-mail od Ivana (+24 h, fleet). BCC, ať Ivan vidí, komu odešel.
const PERSONAL_FROM     = "Ivan Szabó <sales@tagra.app>";
const PERSONAL_REPLY_TO = ["sales@tagra.app", "ivan.szabo@tdt.cz"];
// 14. 12. 2026: Ivan už nedostává skrytou kopii každého osobního e-mailu (Libor: „brutální spam“).
// Odpovědi zákazníků k němu dál chodí přes PERSONAL_REPLY_TO.
const PERSONAL_BCC      = [];

// Publika, kterým sekvence běží. Enforcement úmyslně chybí — viz hlavička.
const SEQUENCE_AUDIENCES = ["fleet", "driver"];

// "both" (15. 12. 2026, Libor): mobilní formulář má jen e-mail. Uvítací mail {lang}-both.html nese odkaz
// pro řidiče i pro firmy; sekvence se naplánuje až podle kliknutí – viz runTrialChoices().
const news = require("../lib/news/consent.js");   // nepovinný souhlas s novinkami; na sekvenci zkušebky nemá vliv
const VALID_AUDIENCES = ["fleet", "driver", "enforcement", "both"];
const VALID_LANGS     = ["en", "de", "pl", "cz", "sk", "gr", "hu", "it", "fr", "ro", "nl", "es"];

// Jednorázové / testovací e-mailové domény — odeslání se tiše ignoruje.
const DISPOSABLE_DOMAINS = [
  "example.com",
  "example.org",
  "laoia.com",
  "mailinator.com",
  "tempmail.com",
  "guerrillamail.com",
  "10minutemail.com",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

// Segment v source_url → jazyk šablony. Rozhoduje první výskyt zleva
// (source_url má tvar "referrer → cílová URL", jazyk stránky odkud
// návštěvník přišel je spolehlivější než jazyk cílové stránky).
const LANG_URL_SEGMENTS = { de: "de", pl: "pl", el: "gr", hu: "hu", cz: "cz", sk: "sk", it: "it", fr: "fr", ro: "ro", nl: "nl", es: "es" };

// Předměty uvítacího mailu (#1). U #2/#3 se čtou z <title> šablony.
const SUBJECTS = {
  en: {
    fleet:       "Your TAGRA trial is ready — Download inside",
    driver:      "Your TAGRA TRUCKER trial is ready — Download inside",
    enforcement: "Thank you for your interest in TAGRA Control",
  },
  de: {
    fleet:       "Ihre TAGRA-Testversion ist bereit — Download im Inneren",
    driver:      "Ihre TAGRA TRUCKER-Testversion ist bereit — Download im Inneren",
    enforcement: "Vielen Dank für Ihr Interesse an TAGRA Control",
  },
  pl: {
    fleet:       "TAGRA na Windows: otwórz ten e-mail na komputerze i pobierz wersję próbną",
    driver:      "Wersja próbna TAGRA TRUCKER jest gotowa — link w środku",
    enforcement: "Dziękujemy za zainteresowanie TAGRA Control",
  },
  cz: {
    fleet:       "Vaše zkušební verze TAGRA je připravena — odkaz ke stažení uvnitř",
    driver:      "Vaše zkušební verze TAGRA TRUCKER je připravena — odkaz uvnitř",
    enforcement: "Děkujeme za Váš zájem o TAGRA Control",
  },
  sk: {
    fleet:       "Vaša skúšobná verzia TAGRA je pripravená — odkaz na stiahnutie vo vnútri",
    driver:      "Vaša skúšobná verzia TAGRA TRUCKER je pripravená — odkaz vo vnútri",
    enforcement: "Ďakujeme za Váš záujem o TAGRA Control",
  },
  gr: {
    fleet:       "Η δοκιμαστική έκδοση TAGRA είναι έτοιμη — σύνδεσμος λήψης εντός",
    driver:      "Η δοκιμαστική έκδοση TAGRA TRUCKER είναι έτοιμη — σύνδεσμος εντός",
    enforcement: "Σας ευχαριστούμε για το ενδιαφέρον σας για το TAGRA Control",
  },
  hu: {
    fleet:       "A TAGRA próbaverziója készen áll — a letöltési linket alább találja",
    driver:      "A TAGRA TRUCKER próbaverziója készen áll — a letöltési linket alább találja",
    enforcement: "Köszönjük érdeklődését a TAGRA Control iránt",
  },
  it: {
    fleet:       "La tua prova TAGRA è pronta — download all'interno",
    driver:      "La tua prova TAGRA TRUCKER è pronta — download all'interno",
    enforcement: "Grazie per il tuo interesse verso TAGRA Control",
  },
  fr: {
    fleet:       "Votre essai TAGRA est prêt — téléchargement à l'intérieur",
    driver:      "Votre essai TAGRA TRUCKER est prêt — téléchargement à l'intérieur",
    enforcement: "Merci pour votre intérêt pour TAGRA Control",
  },
  ro: {
    fleet:       "Versiunea dumneavoastră de probă TAGRA este gata — linkul de descărcare este în interior",
    driver:      "Versiunea dumneavoastră de probă TAGRA TRUCKER este gata — linkul de descărcare este în interior",
    enforcement: "Vă mulțumim pentru interesul acordat TAGRA Control",
  },
  nl: {
    fleet:       "Uw TAGRA-proefversie is klaar — downloadlink in deze e-mail",
    driver:      "Uw TAGRA TRUCKER-proefversie is klaar — downloadlink in deze e-mail",
    enforcement: "Bedankt voor uw interesse in TAGRA Control",
  },
  es: {
    fleet:       "Su prueba de TAGRA está lista — Enlace de descarga incluido",
    driver:      "Su prueba de TAGRA TRUCKER está lista — Enlace de descarga incluido",
    enforcement: "Gracias por su interés en TAGRA Control",
  },
};

/**
 * Netlify uloží dvě stejně pojmenovaná pole jako JSON řetězec,
 * např. '["driver", "driver"]'. Vzniklo to tím, že formulář postoval na
 * action s ?audience= v query stringu (kolize s polem formuláře) — opraveno
 * v try.js přejmenováním na ?a=. Tohle je pojistka pro stará odeslání
 * a pro klienty se zakešovaným try.js: bez ní spadne audience na "fleet"
 * a řidič dostane fleetový mail i fleetovou sekvenci.
 */
function normalizeAudience(raw) {
  if (Array.isArray(raw)) raw = raw[0];
  let v = String(raw || "").trim().toLowerCase();
  if (v.startsWith("[")) {
    try {
      const parsed = JSON.parse(v);
      if (Array.isArray(parsed) && parsed.length) v = String(parsed[0]).trim().toLowerCase();
    } catch { /* necháme jak je, spadne na fallback */ }
  }
  return VALID_AUDIENCES.includes(v) ? v : "fleet";
}

const logInfo  = (msg, extra) => console.log(`[trial-email] ${msg}`, extra || "");
const logError = (msg, extra) => console.error(`[trial-email] ERROR: ${msg}`, extra || "");

/** "John Smith" → "John"; prázdné → "there" */
function firstName(fullName) {
  if (!fullName || typeof fullName !== "string") return "there";
  const trimmed = fullName.trim();
  return trimmed ? trimmed.split(/\s+/)[0] : "there";
}

/**
 * Dosadí křestní jméno za {NAME}. Bez jména (krátký formulář DE/PL a mobilní
 * „pošlete mi odkaz na PC", od 7. 11. 2026 jméno nevyžadují) oslovení
 * vypustí tak, aby věta dávala smysl ve všech 11 jazycích šablon:
 *   "Welcome to TAGRA, {NAME}"          → "Welcome to TAGRA"
 *   "Hallo {NAME}, wie läuft …"         → "Hallo, wie läuft …"
 *   "{NAME}, your trial ends in 5 days" → "Your trial ends in 5 days"
 *   "Kedves {NAME}, hogy halad …"       → "Tisztelt Ügyfelünk! Hogy halad …"
 */
function fillName(html, fullName) {
  // 132/E: jméno z veřejného formuláře – jen písmena, max. 30 znaků, HTML-escapované
  const first = safeFirstName(fullName);
  if (first) return html.replaceAll("{NAME}", escapeHtml(first));
  return html
    .replace(/Kedves \{NAME\},\s*(\S)/g, (m, c) => "Tisztelt Ügyfelünk! " + c.toUpperCase())
    .replace(/,\s*\{NAME\}/g, "")
    .replace(/([^\s>])\s+\{NAME\},/g, "$1,")
    .replace(/\{NAME\},\s*(\S)/g, (m, c) => c.toUpperCase())
    .replaceAll("{NAME}", "");
}

/** Dekóduje entity, které se reálně vyskytují v <title>. */
function decodeEntities(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&nbsp;/g, " ")
    .replace(/&euro;/g, "€");
}

/** Předmět = <title> šablony. Jediný zdroj pravdy. */
function subjectFromTemplate(html, fallback) {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  return m ? decodeEntities(m[1].trim()) : fallback;
}

async function fetchTemplate(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
}

/** E-mail → ASCII klíč pro Idempotency-Key (lowercase, non-alfanumerické → "-"). */
function normalizeEmailForKey(email) {
  return String(email || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "-");
}

// ── MĚŘENÝ ODKAZ KE STAŽENÍ (3. 12. 2026) ─────────────────────────────
// E-maily vedly rovnou na ZIP na tdt.cz, takže po formuláři nebylo vidět, kdo si program stáhl.
// Odkaz teď jde přes https://tagra.app/dl/ (netlify/functions/dl.js): zapíše klik a přesměruje
// (počítač → ZIP, telefon → děkovací stránka). V URL není e-mail, jen pseudonymní klíč (HMAC).
function dlKeyFor(email) {
  const secret = process.env.TRIAL_MAKE_KEY || process.env.TDT_WEBHOOK_SECRET || "tagra-dl";
  return crypto.createHmac("sha256", secret).update(String(email || "").trim().toLowerCase()).digest("hex").slice(0, 20);
}
const DL_LINK_RE = /https:\/\/www\.tdt\.cz\/download\/TAGRA_(III|eu)\.zip(?:#(driver|fleet))?/g;   // #driver/#fleet = volba v mailu {lang}-both
function trackDownloadLinks(html, { key, mail, lang, aud }) {
  const m = String(mail || "x").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 16) || "x";
  return addStepKey(html, key).replace(DL_LINK_RE, (all, which, choice) =>
    `https://tagra.app/dl/?k=${key}&amp;m=${m}&amp;l=${lang}&amp;a=${choice || aud}&amp;p=${which === "III" ? "iii" : "eu"}`);
}

/**
 * Rozhoduje první výskyt jazykového segmentu zleva v source_url.
 * Viz LANG_URL_SEGMENTS výše. Bez shody vrací null (fallback na "en").
 */
function deriveLangFromSourceUrl(sourceUrl) {
  const s = String(sourceUrl || "");
  let bestIndex = Infinity;
  let bestLang  = null;

  for (const [segment, lang] of Object.entries(LANG_URL_SEGMENTS)) {
    const idx = s.indexOf(`/${segment}/`);
    if (idx !== -1 && idx < bestIndex) {
      bestIndex = idx;
      bestLang  = lang;
    }
  }

  return bestLang;
}

/**
 * Odešle e-mail přes Resend. Když je zadáno `scheduledAt`, Resend ho
 * podrží a odešle až v daný čas. `idempotencyKey`, pokud je zadán, jde
 * do hlavičky Idempotency-Key — Resend ji respektuje 24 h a druhý
 * požadavek se stejným klíčem vrátí původní e-mail místo nového.
 */
async function sendViaResend(apiKey, payload, idempotencyKey) {
  const headers = {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey.slice(0, 256);
  }

  const resp = await fetch(RESEND_API, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Resend ${resp.status}: ${body}`);
  }
  return resp.json();
}

// ── STAV LEADU (Netlify Blobs) ────────────────────────────────────────
// Chyba Blobs je vždy fail-open: lead se bere jako nový a chyba se jen loguje.

async function getLeadStore(event) {
  try {
    const blobs = require("@netlify/blobs");
    // Funkce ve formátu exports.handler (Lambda režim) potřebují connectLambda.
    if (typeof blobs.connectLambda === "function") blobs.connectLambda(event);
    return blobs.getStore(LEAD_STORE);
  } catch (e) {
    logError(`Blobs unavailable: ${e.message}`);
    return null;
  }
}

// ── RATE LIMIT (132/E, 30. 11. 2026) ────────────────────────────────
const RL_STORE   = "trial-ratelimit";
const RL_PER_IP  = 20;   // různých e-mailů za hodinu z jedné IP (Netlify webhook / Make / prohlížeč)
const RL_GLOBAL  = 60;   // různých e-mailů za hodinu celkem (běžně jednotky za den)

/** @returns {string|null} důvod blokace, nebo null */
async function rateLimit(event, emailKey) {
  let store;
  try {
    const blobs = require("@netlify/blobs");
    if (typeof blobs.connectLambda === "function") blobs.connectLambda(event);
    store = blobs.getStore(RL_STORE);
  } catch (e) { logError(`RL Blobs unavailable: ${e.message}`); return null; }
  const h = event.headers || {};
  const ip = String(h["x-nf-client-connection-ip"] || (h["x-forwarded-for"] || "").split(",")[0] || "unknown").trim();
  const bucket = new Date().toISOString().slice(0, 13); // YYYY-MM-DDTHH
  const check = async (key, limit) => {
    try {
      const cur = (await store.get(key, { type: "json" })) || { emails: [] };
      if (cur.emails.includes(emailKey)) return false;
      if (cur.emails.length >= limit) return true;
      cur.emails.push(emailKey);
      await store.setJSON(key, cur);
      return false;
    } catch (e) { logError(`RL Blobs failed (${key}): ${e.message}`); return false; }
  };
  if (await check(`ip-${ip.replace(/[^0-9a-f.:]/gi, "_")}-${bucket}`, RL_PER_IP)) return `IP ${ip} > ${RL_PER_IP}/h`;
  if (await check(`all-${bucket}`, RL_GLOBAL)) return `celkem > ${RL_GLOBAL}/h`;
  return null;
}

/** Jedna notifikace Liborovi za hodinu, když se limit poprvé překročí. */
const rlNotified = new Set();
async function notifyRateLimit(apiKey, reason, email, data) {
  const bucket = new Date().toISOString().slice(0, 13);
  if (!apiKey || rlNotified.has(bucket)) return;
  rlNotified.add(bucket);
  try {
    await sendViaResend(apiKey, {
      from: NOTIFY_FROM,
      to: [NOTIFY_TO_DEFAULT],   // 14. 12. 2026: jen Liborovi
      subject: `[chyba] tagra.app trial-email: překročen limit (${reason})`,
      html: `<p>Funkce trial-email zablokovala odeslání zkušebních e-mailů – podezření na zneužití formuláře.</p>` +
            `<p>Důvod: <b>${escapeHtml(reason)}</b><br>Poslední zablokovaná adresa: ${escapeHtml(email)}<br>` +
            `source_url: ${escapeHtml(data.source_url || "")}</p><p>Další blokace v této hodině se už nehlásí.</p>`,
    }, `trial-rl-${bucket}`);
  } catch (e) { logError(`RL notify failed: ${e.message}`); }
}

async function readLead(store, key) {
  if (!store) return null;
  try {
    return (await store.get(key, { type: "json" })) || null;
  } catch (e) {
    logError(`Blobs read failed (${key}): ${e.message}`);
    return null;
  }
}

async function writeLead(store, key, value) {
  if (!store) return;
  try {
    await store.setJSON(key, value);
  } catch (e) {
    logError(`Blobs write failed (${key}): ${e.message}`);
  }
}

// ── INTERNÍ NOTIFIKACE (každý unikátní lead + chyby) ──────────────────

const escapeHtml = (s) => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Co se zákazníkovi odeslalo — krátký popis do těla notifikace. */
function describeSent(situation, aud, result) {
  if (!result) return "nic (viz důvod v předmětu)";
  const parts = [];
  if (result.welcome) parts.push(`#1 uvítací mail (${aud})`);
  for (const s of result.scheduled) parts.push(`${s.mail} naplánován na ${s.at}`);
  for (const f of result.failed) parts.push(`${f} se nepodařilo naplánovat`);
  return parts.length ? parts.join(", ") : "nic (opakování do 60 min od poslední registrace)";
}

/**
 * Předmět interní notifikace. Čistá funkce (testovatelná).
 *   ok=true  → "TAGRA lead · fleet · PL · Jméno (Firma)", návrat "↻ 2× TAGRA lead · …"
 *   ok=false → "[chyba] …" / "[chyba: důvod] …"
 */
function buildLeadSubject({ data, name, aud, lang, prev, count, ignored, ok }) {
  const company = String(data.company || "").trim();
  const email   = String(data.email || "").trim();
  let country = String(data.country || "").trim();
  if (!country) country = lang;
  if (country.length <= 3) country = country.toUpperCase();

  const isRepeat = !!prev;
  const prefix =
    (ok ? "" : (ignored ? `[chyba: ${ignored}] ` : "[chyba] ")) +
    (isRepeat && !ignored ? `↻ ${count}× ` : "");
  const vehicles = normalizeVehicles(data.vehicles, aud);
  return `${prefix}TAGRA lead · ${aud} · ${country}${vehicles ? ` · ${vehicles} vozidel` : ""} · ${name || email || "(bez jména)"}${company ? ` (${company})` : ""}`
    .replace(/[\r\n]+/g, " ");
}

/**
 * Pošle Liborovi notifikaci o leadu.
 *   ok=true  → běžná notifikace o novém / vráceném leadu (volá se jen
 *              mimo repeat-throttled, tj. max. 1× za 60 min na e-mail),
 *   ok=false → chyba (uvítací mail neodešel, nebo se nepodařilo
 *              naplánovat #2/#3).
 * Nikdy nevyhazuje chybu.
 */
async function notifyLead(apiKey, { data, name, aud, lang, prev, count, situation, result, ignored, ok = false }) {
  if (!apiKey) return;
  try {
    const isRepeat = !!prev;
    const subject = buildLeadSubject({ data, name, aud, lang, prev, count, ignored, ok });

    const rows = Object.entries(data)
      .filter(([k]) => k !== "bot-field" && k !== "form_name")
      .map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0;color:#666;vertical-align:top">${escapeHtml(k)}</td><td>${escapeHtml(typeof v === "string" ? v : JSON.stringify(v))}</td></tr>`)
      .join("");

    const extra = [];
    if (isRepeat) extra.push(`<p>Opakovaná registrace (${count}×). První registrace: <b>${escapeHtml(prev.first_at)}</b>, poslední předtím: ${escapeHtml(prev.last_at)}.</p>`);
    const vehicles = normalizeVehicles(data.vehicles, aud);
    if (vehicles) extra.push(`<p>Počet vozidel: <b>${escapeHtml(vehicles)}</b></p>`);
    if (!ignored) extra.push(`<p>Zákazník dostal: <b>${escapeHtml(describeSent(situation, aud, result))}</b></p>`);
    else extra.push(`<p>Zákazníkovi nebylo nic odesláno — ${escapeHtml(ignored)}.</p>`);

    // Záměrně bez reply_to na zákazníka: zákaznická komunikace nemá jít od Libora.
    await sendViaResend(apiKey, {
      from: NOTIFY_FROM,
      to: [NOTIFY_TO_DEFAULT],   // 14. 12. 2026: chyby jen Liborovi, ne na sales@tagra.app (Ivan)
      subject,
      html: `${extra.join("")}<table style="font:14px sans-serif">${rows}</table>`,
      tags: [{ name: "campaign", value: ok ? "lead-notify" : "lead-notify-error" }],
    });
  } catch (e) {
    logError(`Lead notification failed: ${e.message}`);
  }
}

// ── POPTÁVKY ajanlatkeres-hu → Rukon ──────────────────────────────────
// Netlify u notifikací povoluje jen e-maily členů týmu, proto přeposíláme
// přes webhook. Nic se nepřidává do trial sekvence ani do Resend audience.

const RUKON_TO_DEFAULT = "varga@rukon.hu"; // od 8. 11. 2026 vše pro Rukon osobně Katy (dřív rukon@rukon.hu)

function formatBudapest(iso) {
  const d = iso ? new Date(iso) : new Date();
  const date = isNaN(d.getTime()) ? new Date() : d;
  return new Intl.DateTimeFormat("hu-HU", {
    timeZone: "Europe/Budapest", dateStyle: "medium", timeStyle: "short",
  }).format(date);
}

/** Sestaví předmět, HTML a text e-mailu pro Rukon. Čistá funkce (testovatelná). */
function buildAjanlatEmail(data, createdAt) {
  const v = (k) => String(data[k] == null ? "" : data[k]).replace(/[\r\n]+/g, " ").trim();
  const name = v("name"), company = v("company"), termek = v("termek");
  const message = String(data.message || "").trim();

  const subject = ["Új ajánlatkérés", termek, company || name].filter(Boolean).join(" – ");

  const rows = [
    ["Név", name],
    ["Cégnév", company],
    ["E-mail", v("email")],
    ["Telefon", v("phone")],
    ["Járművek száma", v("vehicles")],
    ["Termék", termek],
    ["Üzenet", message],
    ["Oldal", v("source_url")],
    ["Időpont", formatBudapest(createdAt)],
  ].filter(([, val]) => val !== "");

  const footer = "Az ajánlatkérés a tagra.app oldalról érkezett. Válaszoljon közvetlenül erre az e-mailre.";
  const html =
    `<table style="font:14px sans-serif;border-collapse:collapse">` +
    rows.map(([k, val]) =>
      `<tr><td style="padding:4px 14px 4px 0;color:#666;vertical-align:top">${escapeHtml(k)}</td>` +
      `<td style="padding:4px 0;white-space:pre-wrap">${escapeHtml(val)}</td></tr>`).join("") +
    `</table><p style="font:12px sans-serif;color:#888">${escapeHtml(footer)}</p>`;
  const text = rows.map(([k, val]) => `${k}: ${val}`).join("\n") + `\n\n${footer}\n`;

  return { subject, html, text };
}

async function handleAjanlatkeres(payload, data) {
  const rawId = payload.id || data.id;
  const hasId = !!rawId;
  const id = rawId || "(no-id)";

  // Honeypot / spam
  if (String(data["bot-field"] || "").trim() || payload.spam === true || data.spam === true) {
    logInfo(`ajanlatkeres-hu ignored (spam/honeypot), submission ${id}`);
    return { statusCode: 200, body: "Ignored: spam" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    logError(`RESEND_API_KEY not configured — ajanlatkeres-hu ${id} not forwarded`);
    return { statusCode: 200, body: "Not configured: no API key" };
  }

  const { subject, html, text } = buildAjanlatEmail(data, payload.created_at);
  const email = String(data.email || "").trim();
  const msg = {
    from: process.env.RESEND_FROM || "TAGRA <sales@tagra.app>",
    to: [process.env.RUKON_NOTIFY_TO || RUKON_TO_DEFAULT],
    subject, html, text,
    tags: [{ name: "campaign", value: "ajanlatkeres-hu" }],
  };
  if (EMAIL_RE.test(email)) msg.reply_to = email;

  try {
    // Idempotency-Key podle submission id: opakovaný webhook neodešle druhý mail.
    // Bez id klíč nepoužijeme, jinak by Resend 24 h dedupoval všechny poptávky.
    const sent = await sendViaResend(apiKey, msg, hasId ? `ajanlat-${id}` : undefined);
    logInfo(`ajanlatkeres-hu forwarded, submission ${id}, resend ${sent.id}`);
    return { statusCode: 200, body: "Forwarded" };
  } catch (e) {
    // Chybu logujeme bez osobních údajů (zpráva Resendu je jen status + chyba API).
    logError(`ajanlatkeres-hu forward failed, submission ${id}: ${String(e.message).slice(0, 200)}`);
    return { statusCode: 200, body: "Forward failed" };
  }
}

exports.buildAjanlatEmail = buildAjanlatEmail;

// ── MAĎARSKÉ TRIALY tagra-trial → Rukon (8. 11. 2026) ─────────────────
// Kopie navíc, stejný styl jako ajanlatkeres-hu, ale osobně Katy (Katalin
// Varga, RUKON_LEADS_TO); poptávky ajanlatkeres-hu dál jdou na RUKON_NOTIFY_TO.
// Text je ČESKY — Katy mluví česky (rozhodnutí Libora 8. 11. 2026).
// Testovací adresy nesmí odejít partnerovi.

const RUKON_LEADS_TO_DEFAULT = "varga@rukon.hu";
const TEST_EMAIL_RE = /^test\+.*@tagra\.app$/i;

const RUKON_ROLE    = { fleet: "Dopravce / správce vozového parku", driver: "Profesionální řidič", both: "Řidič nebo firma – vybere si odkazem v e-mailu", enforcement: "Kontrolní orgán" };
const RUKON_PROGRAM = { fleet: "TAGRA (pro dopravce)", driver: "TAGRA TRUCKER (pro řidiče)", both: "TAGRA nebo TAGRA TRUCKER", enforcement: "TAGRA Control" };
const RUKON_LANG    = { hu: "maďarština", en: "angličtina", de: "němčina", pl: "polština", cz: "čeština", sk: "slovenština",
                        gr: "řečtina", it: "italština", fr: "francouzština", ro: "rumunština", nl: "nizozemština", es: "španělština" };

/** Čas v Budapešti česky (kopie pro Rukon je česky). */
function formatBudapestCs(iso) {
  const d = iso ? new Date(iso) : new Date();
  const date = isNaN(d.getTime()) ? new Date() : d;
  return new Intl.DateTimeFormat("cs-CZ", {
    timeZone: "Europe/Budapest", dateStyle: "medium", timeStyle: "short",
  }).format(date);
}

/** Český zákazník = jazyk cs/cz (formulář, URL stránky) NEBO country CZ. */
function isCzechLead(data, lang, language) {
  const l = String(language || "").toLowerCase();
  return lang === "cz" || l === "cs" || l === "cz" || String(data.country || "").trim().toUpperCase() === "CZ";
}

/** Slovenský zákazník = jazyk sk (formulář, URL stránky) NEBO country SK. */
function isSlovakLead(data, lang, language) {
  const l = String(language || "").toLowerCase();
  return lang === "sk" || l === "sk" || String(data.country || "").trim().toUpperCase() === "SK";
}

const VALID_PRODUCTS = ["trucker", "company", "control"];
const VALID_VEHICLES = ["1", "2", "3–4", "5–6", "7–20", "21+"];

/** Platné product z formuláře, jinak "" (pak se použije heuristika). */
function normalizeProduct(v) {
  const p = String(v == null ? "" : v).trim().toLowerCase();
  return VALID_PRODUCTS.includes(p) ? p : "";
}

/** Počet vozidel jen pro fleet a jen z povolených hodnot (jinak ""). */
function normalizeVehicles(v, aud) {
  if (aud !== "fleet") return "";
  const x = String(v == null ? "" : v).trim().replace(/[-\u2012\u2013\u2014]/g, "–");
  return VALID_VEHICLES.includes(x) ? x : "";
}

/**
 * TAGRA TRUCKER lead (jeden řidič / jedna karta). Formulář žádné pole "product" nenese, proto:
 * audience=driver, nebo zmínka "trucker" v product/plan/version/src/source_url/message.
 */
function isTruckerLead(data, aud) {
  // 30. 11. 2026 (#485): formulář nese skryté pole product (trucker/company/control) – má přednost.
  // Heuristika níže zůstává jako záložní (staré stránky v cache, mobilní box bez pole).
  const prod = normalizeProduct(data && data.product);
  if (prod) return prod === "trucker";
  if (aud === "driver") return true;
  return ["product", "plan", "version", "src", "source_url", "message"]
    .some((k) => /trucker/i.test(String(data[k] == null ? "" : data[k])));
}

/** Maďarský zákazník = lang hu NEBO country HU. */
function isHungarianLead(data, lang) {
  return lang === "hu" || String(data.country || "").trim().toUpperCase() === "HU";
}

/** Předmět, HTML a text kopie pro Rukon. Čistá funkce (testovatelná). */
function buildRukonTrialEmail(data, { aud, lang, createdAt, test }) {
  const v = (k) => String(data[k] == null ? "" : data[k]).replace(/[\r\n]+/g, " ").trim();
  const name = v("name"), company = v("company");
  const message = String(data.message || "").trim();
  const mobile = /method:\s*mobile_send/.test(v("source_url"));

  const subject = ((test ? "[TEST → Rukon] " : "") +
    "TAGRA – stažení zkušební verze (HU) · " + (company || name || v("email"))).replace(/[\r\n]+/g, " ");

  const rows = [
    ["Jméno", name || "(neuvedeno)"],
    ["Firma", company],
    ["E-mail", v("email")],
    ["Telefon", v("phone")],
    ["Role", RUKON_ROLE[aud] || aud],
    ["Verze programu", RUKON_PROGRAM[aud] || ""],
    ["Země", v("country").toUpperCase()],
    ["Jazyk stránky", RUKON_LANG[lang] || lang],
    ["Způsob registrace", mobile
      ? "Mobil – odkaz ke stažení poslán e-mailem (zákazník si program nainstaluje na PC)"
      : "Celý formulář zkušební verze na webu"],
    ["Zpráva", message],
    ["Stránka", v("source_url")],
    ["Čas (Budapešť)", formatBudapestCs(createdAt)],
  ].filter(([, val]) => val !== "");

  const intro  = "Maďarský zákazník si na tagra.app stáhl zkušební verzi programu TAGRA. Prosíme, spojte se s ním.";
  const footer = "Stažení přišlo z webu tagra.app. Odpovězte přímo na tento e-mail – odpověď půjde zákazníkovi.";
  const html =
    `<p style="font:14px sans-serif">${escapeHtml(intro)}</p>` +
    `<table style="font:14px sans-serif;border-collapse:collapse">` +
    rows.map(([k, val]) =>
      `<tr><td style="padding:4px 14px 4px 0;color:#666;vertical-align:top">${escapeHtml(k)}</td>` +
      `<td style="padding:4px 0;white-space:pre-wrap">${escapeHtml(val)}</td></tr>`).join("") +
    `</table><p style="font:12px sans-serif;color:#888">${escapeHtml(footer)}</p>`;
  const text = `${intro}\n\n` + rows.map(([k, val]) => `${k}: ${val}`).join("\n") + `\n\n${footer}\n`;

  return { subject, html, text };
}

/**
 * Pošle Rukonu kopii maďarského trialu. Nikdy nevyhazuje chybu a nikdy
 * neovlivní zákaznické maily. Test (test+…@tagra.app) jde na LEAD_NOTIFY_TO.
 */
async function notifyRukonTrial(apiKey, payload, data, { aud, lang, email }) {
  const rawId = payload.id || data.id;
  const id = rawId || "(no-id)";
  try {
    const test = TEST_EMAIL_RE.test(email);
    const to = test
      ? (process.env.LEAD_NOTIFY_TO || NOTIFY_TO_DEFAULT).split(",").map((s) => s.trim()).filter(Boolean)
      : (process.env.RUKON_LEADS_TO || RUKON_LEADS_TO_DEFAULT).split(",").map((s) => s.trim()).filter(Boolean);
    const { subject, html, text } = buildRukonTrialEmail(data, { aud, lang, createdAt: payload.created_at, test });
    const msg = {
      from: process.env.RESEND_FROM || "TAGRA <sales@tagra.app>",
      to, subject, html, text,
      reply_to: email,
      tags: [{ name: "campaign", value: "trial-hu" }],
    };
    // Idempotency-Key podle submission id: opakovaný webhook neodešle druhou kopii.
    const sent = await sendViaResend(apiKey, msg, rawId ? `trial-hu-${id}` : undefined);
    logInfo(`trial-hu copy sent${test ? " (TEST → LEAD_NOTIFY_TO)" : ""}, submission ${id}, resend ${sent.id}`);
    return sent.id;
  } catch (e) {
    logError(`trial-hu copy failed, submission ${id}: ${String(e.message).slice(0, 200)}`);
    return null;
  }
}


// ── OSOBNÍ E-MAIL RÁNO V PRACOVNÍ DEN (13. 12. 2026) ───────────────────
// Místo slepých +24 h: nejbližší pracovní den v 8:30 místního času zájemce, nejdřív 12 h po registraci
// (zájemci z mobilu mají větší šanci otevřít e-mail u počítače s Windows). Když to vychází na víc než 36 h
// (pátek večer, víkend), zůstává původních +24 h.
const LANG_TZ = { pl: "Europe/Warsaw", hu: "Europe/Budapest", ro: "Europe/Bucharest", gr: "Europe/Athens",
  de: "Europe/Berlin", it: "Europe/Rome", fr: "Europe/Paris", nl: "Europe/Amsterdam", es: "Europe/Madrid",
  en: "Europe/London", cz: "Europe/Prague", sk: "Europe/Bratislava" };
function tzOffsetMin(ms, tz) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit",
    day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(ms));
  const g = (t) => +parts.find((x) => x.type === t).value;
  return (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) - Math.floor(ms / 60000) * 60000) / 60000;
}
function nextBusinessMorning(nowMs, lang, minGapH = 12) {
  const tz = LANG_TZ[lang] || "Europe/Prague";
  for (let d = 0; d <= 5; d++) {
    const local = new Date(nowMs + tzOffsetMin(nowMs, tz) * 60000 + d * DAY_MS);
    const dow = local.getUTCDay();
    if (dow === 0 || dow === 6) continue;
    const wallUtc = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 8, 30);
    const at = wallUtc - tzOffsetMin(wallUtc, tz) * 60000;
    // text e-mailu říká „včera jste požádali“ → víc než 36 h po registraci raději původních +24 h
    if (at - nowMs >= minGapH * 3600000) return new Date(at - nowMs <= 36 * 3600000 ? at : nowMs + DAY_MS).toISOString();
  }
  return new Date(nowMs + DAY_MS).toISOString();
}
exports.nextBusinessMorning = nextBusinessMorning;

exports.buildRukonTrialEmail = buildRukonTrialEmail;
exports.buildLeadSubject = buildLeadSubject;
exports.isHungarianLead = isHungarianLead;

/**
 * Naplánuje navazující maily (FOLLOWUP_SCHEDULE) a pro firmy osobní e-mail od Ivana.
 * Volá ji handler (publikum známé z formuláře) a runTrialChoices (publikum podle kliknutí v mailu).
 */
async function scheduleSequence({ apiKey, email, emailKey, name, data, lang, language, aud, now, personalize, result }) {
  const fromAddr = process.env.RESEND_FROM || "TAGRA <sales@tagra.app>";
  const replyTo  = "sales@tagra.app";
  for (const step of FOLLOWUP_SCHEDULE) {
    if (step.skipLangs && step.skipLangs.includes(lang)) continue;
    const days        = (step.daysByLang && step.daysByLang[lang]) || step.days;
    const tplUrl      = `${TEMPLATE_BASE}/${step.mail}-${aud}-${lang}.html`;
    const scheduledAt = new Date(now + days * DAY_MS).toISOString();

    try {
      const html    = await fetchTemplate(tplUrl);
      const subject = subjectFromTemplate(html, SUBJECTS.en[aud]);

      const sent = await sendViaResend(apiKey, {
        from: fromAddr,
        to: [email],
        reply_to: replyTo,
        subject,
        html: personalize(html, step.mail),
        scheduled_at: scheduledAt,
        tags: [
          { name: "campaign", value: step.campaign },
          { name: "audience", value: aud },
          { name: "language", value: lang },
        ],
      }, `${step.idPrefix}-${emailKey}-${lang}-${aud}`);

      result.scheduled.push({ mail: step.mail, at: scheduledAt, id: sent.id });
      logInfo(`${step.mail} scheduled for ${email} at ${scheduledAt} (id=${sent.id})`);
    } catch (e) {
      // Jeden neúspěšný krok nesmí shodit další ani uvítací mail.
      result.failed.push(step.mail);
      logError(`${step.mail} scheduling failed for ${email}: ${e.message}`);
    }
  }
  // ── OSOBNÍ E-MAIL OD IVANA (+24 h, jen fleet, plain text) ──────────
  // Neposílá se: českým (cs/cz/CZ) a slovenským (sk/SK) leadům (rozhoduje původní jazyk/země) ani leadům na TAGRA TRUCKER.
  const skipPersonal = aud !== "fleet" ? null
    : isTruckerLead(data, aud) ? "TRUCKER"
    : isCzechLead(data, lang, language) ? "český lead"
    : isSlovakLead(data, lang, language) ? "slovenský lead" : null;
  if (aud === "fleet" && skipPersonal) {
    logInfo(`personal-d1 skipped for ${email} (${skipPersonal})`);
  } else if (aud === "fleet") {
    const scheduledAt = nextBusinessMorning(now, lang);
    try {
      const dlLink = `https://tagra.app/dl/?k=${dlKeyFor(email)}&m=personal&l=${lang}&a=${aud}&p=iii`;
      const p = buildPersonalFollowup(lang, name, dlLink);
      const sent = await sendViaResend(apiKey, {
        from: PERSONAL_FROM,
        to: [email],
        reply_to: PERSONAL_REPLY_TO,
        ...(PERSONAL_BCC.length ? { bcc: PERSONAL_BCC } : {}),
        subject: p.subject,
        text: p.text,
        scheduled_at: scheduledAt,
        tags: [
          { name: "campaign", value: "trial-personal-d1" },
          { name: "audience", value: aud },
          { name: "language", value: lang },
        ],
      }, `trial6-${emailKey}-${lang}-${aud}`);
      result.scheduled.push({ mail: "personal-d1", at: scheduledAt, id: sent.id });
      logInfo(`personal-d1 scheduled for ${email} at ${scheduledAt} (id=${sent.id}, text=${p.textLang})`);
    } catch (e) {
      result.failed.push("personal-d1");
      logError(`personal-d1 scheduling failed for ${email}: ${e.message}`);
    }
  }
}

// ── VOLBA ŘIDIČ / FIRMA KLIKNUTÍM V MAILU (15. 12. 2026) ──────────────
// Lead z mobilního formuláře (audience=both) má v záznamu choice="pending". dl.js zapíše první lidské
// kliknutí na odkaz pro řidiče / pro firmy (store "trial-dl", klíč c/<dl_key>). Tahle funkce běží
// v dl-notify-cron každých 15 minut: podle kliknutí doplní publikum a naplánuje jeho sekvenci.
// Kdo do 3 dnů neklikl, dostane uvítací mail s oběma odkazy ještě jednou (jen jednou).
const CHOICE_REMIND_MS = 3 * DAY_MS;
const CHOICE_MAX_MS    = 45 * DAY_MS;

async function runTrialChoices({ leads, dl, apiKey, now = Date.now() }) {
  const out = { pending: 0, chosen: 0, reminded: 0, errors: 0 };
  if (!leads || !dl || !apiKey) return out;
  let keys;
  try { keys = ((await leads.list()).blobs || []).map((b) => b.key); }
  catch (e) { logError(`choices list: ${e.message}`); return out; }
  const recs = [];
  for (let i = 0; i < keys.length; i += 25) {
    const part = await Promise.all(keys.slice(i, i + 25).map(async (k) => [k, await readLead(leads, k)]));
    recs.push(...part.filter(([, l]) => l && l.choice === "pending" && l.email && l.dl_key));
  }
  for (const [emailKey, lead] of recs) {
    const age = now - Date.parse(lead.choice_at || lead.last_at || 0);
    if (!(age < CHOICE_MAX_MS)) continue;
    out.pending += 1;
    const ctx = lead.choice_ctx || {};
    const email = lead.email, name = lead.name || "", lang = lead.lang || "en";
    const personalizeFor = (aud) => (html, mailTag) => trackDownloadLinks(
      fillName(applyLead(html, lang, ""), name), { key: lead.dl_key, mail: mailTag, lang, aud });
    const click = await readLead(dl, `c/${lead.dl_key}`);
    try {
      if (click && SEQUENCE_AUDIENCES.includes(click.a)) {
        const aud = click.a;
        const result = { scheduled: [], failed: [] };
        const data = { email, country: lead.country, src: ctx.src, source_url: ctx.source_url,
          product: aud === "driver" ? "trucker" : "company" };
        await scheduleSequence({ apiKey, email, emailKey, name, data, lang, language: ctx.language || lang, aud, now,
          personalize: personalizeFor(aud), result });
        if (!result.scheduled.length) throw new Error(`nenaplánováno nic (${result.failed.join(", ")})`);
        const nowIso = new Date(now).toISOString();
        await writeLead(leads, emailKey, { ...lead, choice: aud, audience: aud,
          product: aud === "driver" ? "trucker" : "company",
          audiences: [...new Set([...(lead.audiences || []), aud])],
          sequenced: [...new Set([...(lead.sequenced || []), aud])],
          fleet_at: lead.fleet_at || (aud === "fleet" ? nowIso : undefined) });
        out.chosen += 1;
        logInfo(`choice ${aud} for ${email}: ${result.scheduled.length} scheduled, failed: ${result.failed.join(",") || "-"}`);
      } else if (age > CHOICE_REMIND_MS && !lead.choice_reminded) {
        const html = await fetchTemplate(`${TEMPLATE_BASE}/${lang}-both.html`);
        const sent = await sendViaResend(apiKey, {
          from: process.env.RESEND_FROM || "TAGRA <sales@tagra.app>", to: [email], reply_to: "sales@tagra.app",
          subject: subjectFromTemplate(html, SUBJECTS.en.fleet), html: personalizeFor("both")(html, "remind"),
          tags: [{ name: "campaign", value: "trial-choice-reminder" }, { name: "audience", value: "both" }, { name: "language", value: lang }],
        }, `trial1b-${emailKey}-${lang}`);
        await writeLead(leads, emailKey, { ...lead, choice_reminded: new Date(now).toISOString() });
        out.reminded += 1;
        logInfo(`choice reminder sent to ${email} (id=${sent.id})`);
      }
    } catch (e) {
      out.errors += 1;
      logError(`choice for ${email} failed: ${e.message}`);
    }
  }
  return out;
}
exports.runTrialChoices = runTrialChoices;

// ── OVĚŘENÍ VOLAJÍCÍHO (132/E, 1. 12. 2026) ────────────────────────────
// Funkci smí spustit jen (a) webhook Netlify Forms podepsaný JWS (hlavička
// X-Webhook-Signature, HS256, secret TRIAL_WEBHOOK_SECRET = „JWS secret token“
// v nastavení outgoing webhooku), nebo (b) Make scénář 8898195 (FB Instant Form)
// s hlavičkou X-Tagra-Key = TRIAL_MAKE_KEY. Hodnoty jen v Netlify env, nikdy v repu.
// TRIAL_AUTH_MODE: "enforce" = neověřené volání → 401; cokoli jiného = jen log
// (bezpečné nasazení: nejdřív log, ověřit oba zdroje, pak enforce).
function verifyCaller(event) {
  // Netlify Lambda režim má limit 4 KB na všechny env proměnné → jeden klíč TRIAL_MAKE_KEY slouží
  // i jako JWS secret webhooku tagra-trial (zkouší se i TRIAL_WEBHOOK_SECRET a TDT_WEBHOOK_SECRET).
  const jwsSecrets = [process.env.TRIAL_WEBHOOK_SECRET, process.env.TRIAL_MAKE_KEY, process.env.TDT_WEBHOOK_SECRET].filter(Boolean);
  const jwsSecret = jwsSecrets[0];
  const makeKey   = process.env.TRIAL_MAKE_KEY;
  const h = {};
  for (const [k, v] of Object.entries(event.headers || {})) h[k.toLowerCase()] = v;
  if (!jwsSecret && !makeKey) return { ok: false, why: "ověření nenastaveno (chybí TRIAL_WEBHOOK_SECRET i TRIAL_MAKE_KEY)" };
  const key = h["x-tagra-key"];
  if (makeKey && key) {
    const a = Buffer.from(String(key)), b = Buffer.from(makeKey);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return { ok: true, via: "make" };
    return { ok: false, why: "neplatný X-Tagra-Key" };
  }
  const sig = h["x-webhook-signature"];
  if (jwsSecret && sig) {
    let lastErr = "";
    for (const secret of jwsSecrets) {
      try {
        const claims = jwt.verify(sig, secret, { issuer: "netlify", algorithms: ["HS256"] });
        const raw = event.isBase64Encoded ? Buffer.from(event.body || "", "base64") : Buffer.from(event.body || "", "utf8");
        const hash = crypto.createHash("sha256").update(raw).digest("hex");
        if (claims.sha256 !== hash) return { ok: false, why: "nesouhlasí sha256 těla" };
        return { ok: true, via: "netlify-forms" };
      } catch (e) { lastErr = e.message; }
    }
    return { ok: false, why: `neplatný podpis: ${lastErr}` };
  }
  return { ok: false, why: "chybí podpis i klíč" };
}

// Poslední výsledek ověření podle zdroje (Blobs "trial-auth"), bez tajných hodnot.
// GET ?auth=status ukáže časy posledního ok / odmítnutí – kontrola před TRIAL_AUTH_MODE=enforce.
async function recordAuth(event, auth) {
  try {
    const blobs = require("@netlify/blobs");
    if (typeof blobs.connectLambda === "function") blobs.connectLambda(event);
    const st = blobs.getStore("trial-auth");
    const key = auth.ok ? `ok-${auth.via}` : "reject";
    await st.setJSON(key, { at: new Date().toISOString(), why: auth.ok ? undefined : auth.why });
  } catch (e) { logError(`auth status not saved: ${e.message}`); }
}

exports.handler = async (event) => {
  if (event.httpMethod === "GET" && (event.queryStringParameters || {}).auth === "status") {
    const out = { mode: process.env.TRIAL_AUTH_MODE || "log",
      configured: { netlify_forms_jws: !!(process.env.TRIAL_WEBHOOK_SECRET || process.env.TRIAL_MAKE_KEY || process.env.TDT_WEBHOOK_SECRET), make_key: !!process.env.TRIAL_MAKE_KEY } };
    try {
      const blobs = require("@netlify/blobs");
      if (typeof blobs.connectLambda === "function") blobs.connectLambda(event);
      const st = blobs.getStore("trial-auth");
      for (const k of ["ok-netlify-forms", "ok-make", "reject"]) out[k] = await st.get(k, { type: "json" });
    } catch (e) { out.error = e.message; }
    return { statusCode: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(out) };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const auth = verifyCaller(event);
  await recordAuth(event, auth);
  if (auth.ok) {
    logInfo(`auth ok (${auth.via})`);
  } else if (process.env.TRIAL_AUTH_MODE === "enforce") {
    logError(`auth REJECTED: ${auth.why}`);
    return { statusCode: 401, body: "Unauthorized" };
  } else {
    logError(`auth WOULD REJECT (mode=${process.env.TRIAL_AUTH_MODE || "log"}): ${auth.why}`);
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    logError("Invalid JSON in webhook body");
    return { statusCode: 200, body: "Ignored: invalid JSON" };
  }

  const data     = payload.data || payload.payload || payload || {};
  const formName = payload.form_name || data.form_name || "(unknown)";

  if (formName === "ajanlatkeres-hu") {
    return handleAjanlatkeres(payload, data);
  }

  if (formName !== "tagra-trial") {
    logInfo(`Ignored form: ${formName}`);
    return { statusCode: 200, body: "Ignored: not tagra-trial" };
  }

  const email    = (data.email || "").trim();
  const name     = (data.name || "").trim();
  const audience = normalizeAudience(data.audience);
  let   language = (data.language || "en").toLowerCase();

  if (!language || language === "en") {
    const derived = deriveLangFromSourceUrl(data.source_url);
    if (derived) language = derived;
  }

  const aud      = VALID_AUDIENCES.includes(audience) ? audience : "fleet";
  const lang     = VALID_LANGS.includes(language) ? language : "en";
  const emailKey = normalizeEmailForKey(email);

  const apiKey = process.env.RESEND_API_KEY;
  const lead   = { data, name, aud, lang };

  if (String(data.source_url || "").includes("test=1") || data.test === "1") {
    logInfo("Ignored: test submission");
    return { statusCode: 200, body: "Ignored: test submission" };
  }

  if (!email) {
    logError("Missing email in submission");
    return { statusCode: 200, body: "Ignored: no email" };
  }

  if (!EMAIL_RE.test(email)) {
    logError(`Invalid email in submission: ${email}`);
    return { statusCode: 200, body: "Ignored: invalid email" };
  }

  // Jméno už není povinné (krátký formulář DE/PL, mobilní odeslání odkazu, 7. 11. 2026).
  // Oslovení bez jména řeší fillName().

  const emailDomain = email.split("@")[1]?.toLowerCase() || "";
  if (DISPOSABLE_DOMAINS.includes(emailDomain)) {
    logInfo(`Ignored: disposable domain (${emailDomain})`);
    return { statusCode: 200, body: "Ignored: disposable domain" };
  }

  // 132/E: ochrana proti zneužití (funkce je veřejná – volá ji webhook Netlify Forms
  // i Make scénář FB Instant Form). Max. RL_PER_IP různých e-mailů za hodinu z jedné IP
  // a RL_GLOBAL celkem; opakování stejného e-mailu se nepočítá. Chyba Blobs = fail-open.
  const rl = await rateLimit(event, emailKey);
  if (rl) {
    logError(`Ignored: rate limit (${rl})`);
    await notifyRateLimit(apiKey, rl, email, data);
    return { statusCode: 200, body: "Ignored: rate limit" };
  }

  if (!apiKey) {
    logError("RESEND_API_KEY not configured — skipping send");
    return { statusCode: 200, body: "Not configured: no API key" };
  }

  const fromAddr = process.env.RESEND_FROM || "TAGRA <sales@tagra.app>";
  const replyTo  = "sales@tagra.app";

  // ── STAV LEADU (Netlify Blobs, fail-open) ───────────────────────────
  const store = await getLeadStore(event);
  const prev  = await readLead(store, emailKey);
  const now   = Date.now();

  const prevAudiences = prev ? (prev.audiences || [prev.audience]) : [];
  const prevSequenced = prev ? (prev.sequenced || [prev.audience].filter((a) => SEQUENCE_AUDIENCES.includes(a))) : [];
  const sinceLastMin  = prev ? (now - Date.parse(prev.last_at)) / 60000 : Infinity;
  const count         = prev ? (Number(prev.count) || 1) + 1 : 1;

  let situation;
  if (!prev)                                  situation = "new";
  else if (!prevAudiences.includes(aud))      situation = "new-audience";
  else if (sinceLastMin >= REPEAT_MIN)        situation = "repeat";
  else                                        situation = "repeat-throttled";

  const sendWelcome = situation !== "repeat-throttled";
  // #2/#3 jen pro nový lead / nové publikum, kterému ještě neběžely.
  const scheduleSeq = SEQUENCE_AUDIENCES.includes(aud) && !prevSequenced.includes(aud)
                      && (situation === "new" || situation === "new-audience");

  const result = { welcome: null, scheduled: [], failed: [] };
  // #491: doporučení licence (den 0) a ?k= v odkazu na podklady (den 21) podle počtu vozidel
  const vehiclesNorm = normalizeVehicles(data.vehicles, aud) || (prev && prev.vehicles) || "";
  const dlKey = dlKeyFor(email);
  const personalize = (html, mailTag) => trackDownloadLinks(
    fillName(applyLead(html, lang, aud === "fleet" ? vehiclesNorm : ""), name),
    { key: dlKey, mail: mailTag, lang, aud });

  // ── KOPIE PRO RUKON (maďarský zákazník, 8. 11. 2026) ────────────────
  // Navíc k zákaznickým mailům; opakování do 60 min se partnerovi nehlásí.
  if (isHungarianLead(data, lang) && situation !== "repeat-throttled") {
    await notifyRukonTrial(apiKey, payload, data, { aud, lang, email });
  }

  // 15. 12. 2026: souhlas s novinkami (jen když je políčko zaškrtnuté) → blok „potvrďte odběr“ v uvítacím mailu
  const newsConsent = await news.recordConsent(event, { data, email, lang, site: "tagra.app" });

  // ── #1 UVÍTACÍ MAIL (hned) ──────────────────────────────────────────
  if (sendWelcome) {
    try {
      const subjAud = aud === "both" ? "fleet" : aud;   // obecný předmět „zkušební verze TAGRA je připravena“
      const html    = await fetchTemplate(`${TEMPLATE_BASE}/${lang}-${aud}.html`);
      const subject = (SUBJECTS[lang] && SUBJECTS[lang][subjAud]) || SUBJECTS.en[subjAud];
      // Opakování stejného publika dostane nový klíč, jinak by ho Resend
      // 24 h dedupoval a člověk by odkaz znovu nedostal.
      const keySuffix = situation === "repeat" ? `-r${count}` : "";

      const sent = await sendViaResend(apiKey, {
        from: fromAddr,
        to: [email],
        reply_to: replyTo,
        subject,
        html: news.insertConfirm(personalize(html, "1"), newsConsent),
        tags: [
          { name: "campaign", value: "trial-signup" },
          { name: "audience", value: aud },
          { name: "language", value: lang },
        ],
      }, `trial1-${emailKey}-${lang}-${aud}${keySuffix}`);

      result.welcome = sent.id;
      logInfo(`#1 sent to ${email} (lang=${lang}, audience=${aud}, ${situation}, id=${sent.id})`);
    } catch (e) {
      logError(`#1 failed for ${email}: ${e.message}`);
      await notifyLead(apiKey, { ...lead, prev, count, situation, ignored: `uvítací mail selhal: ${e.message}` });
      // Bez uvítacího mailu nemá smysl plánovat zbytek sekvence ani ukládat stav.
      return { statusCode: 200, body: "Welcome email failed" };
    }
  } else {
    logInfo(`#1 skipped for ${email}: repeat ${Math.round(sinceLastMin)} min after last (< ${REPEAT_MIN})`);
  }

  // ── #2 a #3 (naplánované) ───────────────────────────────────────────
  // Enforcement přeskakujeme: trial jim začíná až Ivanovým mailem s odkazem.
  if (scheduleSeq) {
    await scheduleSequence({ apiKey, email, emailKey, name, data, lang, language, aud, now, personalize, result });
  } else if (sendWelcome) {
    logInfo(`Sequence not scheduled for ${email} (audience=${aud}, ${situation})`);
  }

  // ── ULOŽENÍ STAVU ───────────────────────────────────────────────────
  const nowIso = new Date(now).toISOString();
  await writeLead(store, emailKey, {
    first_at: prev ? prev.first_at : nowIso,
    last_at: nowIso,
    count,
    // "both" nepřepíše publikum, které už u zájemce známe
    audience: aud === "both" && prevSequenced.length ? prev.audience : aud,
    lang,
    product: normalizeProduct(data.product) || (prev && prev.product) || "",
    vehicles: normalizeVehicles(data.vehicles, aud) || (prev && prev.vehicles) || "",
    welcome_ids: [...(prev ? prev.welcome_ids || [] : []), ...(result.welcome ? [result.welcome] : [])],
    audiences: [...new Set([...prevAudiences, ...(sendWelcome ? [aud] : [])])],
    sequenced: [...new Set([...prevSequenced, ...(scheduleSeq ? [aud] : [])])],
    // #491: pro anketu „Proč jste nekoupili?“ (trial-why) – adresa, země a začátek fleet zkušebky
    email: email.toLowerCase(),
    // 15. 12. 2026: čeká na volbu řidič/firma v mailu (runTrialChoices); kdo už sekvenci má, nečeká
    choice: aud === "both" ? (prevSequenced.length ? "" : "pending") : "",
    choice_at: aud === "both" ? nowIso : undefined,
    choice_reminded: prev ? prev.choice_reminded : undefined,
    choice_ctx: aud === "both" ? { src: String(data.src || "").slice(0, 200), source_url: String(data.source_url || "").slice(0, 400), language } : undefined,
    // 14. 12. 2026: pro upozornění „někdo si stáhl program“ (dl-notify-cron) – jméno a firma
    name: name || (prev && prev.name) || "",
    company: String(data.company || "").trim().slice(0, 120) || (prev && prev.company) || "",
    country: String(data.country || (prev && prev.country) || "").trim().toUpperCase().slice(0, 8),
    fleet_at: (prev && prev.fleet_at) || (scheduleSeq && aud === "fleet" ? nowIso : undefined),
    why_sent: prev ? prev.why_sent : undefined,
    dl_key: dlKey,   // 3. 12. 2026: spojení zájemce s kliky na /dl/ (jen pseudonymní klíč)
    // 4. 12. 2026: náhodný klíč z formuláře (try.js) – spojení se stažením na děkovací stránce
    lt: (/^[a-f0-9]{16}$/.test(String(data.lt || "")) ? String(data.lt) : "") || (prev && prev.lt) || undefined,
  });

  // ── INTERNÍ NOTIFIKACE — max. 1 na lead, nikdy obě varianty ──────────
  // Chyba #2/#3 → [chyba]; jinak běžná notifikace, ale ne pro opakování
  // do 60 min (repeat-throttled) — to byly ty zdvojené zprávy.
  if (result.failed.length) {
    await notifyLead(apiKey, { ...lead, prev, count, situation, result });
  } else if (situation !== "repeat-throttled") {
    // 14. 12. 2026 (Libor): běžná notifikace o každém zájemci se už neposílá – proces funguje,
    // chce vědět jen o objednávkách (ty hlásí Shoptet). Chybové notifikace výše zůstávají.
    logInfo(`Lead notify (ok) suppressed for ${email}: ${situation}`);
  } else {
    logInfo(`Lead notify skipped for ${email}: repeat ${Math.round(sinceLastMin)} min after last`);
  }

  return {
    statusCode: 200,
    body: JSON.stringify({
      sent: sendWelcome,
      id: result.welcome,
      situation,
      scheduled: result.scheduled,
      failed: result.failed,
    }),
  };
};
