"use strict";
/**
 * licence-send (14. 12. 2026) – licence ze shop.tagra.app zákazníkovi v jeho jazyce.
 *
 * Libor: objednávky vyřizuje Lukáš (hardware), licenci vystavuje Tomáš (licence@tdt.cz).
 * Zákazníkům nikdo z nich sám nepíše – Tomáš vyplní formulář tagra.app/intern/licence/
 * a zákazník dostane hotový e-mail ve svém jazyce ze support@tagra.app (odpovědi jdou do Jarabotu,
 * kde odpovídá AI v jazyce zákazníka). Texty přeložila crew (GPT + Gemini): netlify/lib/licence/texty.json.
 *
 * Přístup: klíč k = HMAC(RESEND_API_KEY, "tagra-licence-form-v1") – žádná nová proměnná prostředí.
 *   GET  ?invite=1        pošle odkaz s klíčem JEN na licence@tdt.cz (pevně v kódu, nikam jinam)
 *   POST {k, order, email, lang, name, licences: [{num, auth}], hw, dry, force}
 *        Každá licence = číslo licence + autorizační klíč (17. 12. 2026, ověřil Tomáš v TAGRA III).
 *        dry=true  → náhled (komu, jazyk, předmět, text + český překlad pro Tomáše), nic neodejde
 *        dry=false → odešle; stejné číslo objednávky podruhé jen s force=true
 * Kopie každého odeslaného e-mailu jde skrytě na licence@tdt.cz (Tomáš má doklad).
 */

const crypto = require("crypto");
const T = require("../lib/licence/texty.json");

const FROM = "TAGRA <support@tagra.app>";
const REPLY_TO = "support@tagra.app";
const TOMAS = "licence@tdt.cz";
const LANGS = ["en", "de", "pl", "es", "fr", "it", "nl", "hu", "ro", "el"];
const STORE = "licence-sent";

function formKey() {
  const k = process.env.RESEND_API_KEY || "";
  return k ? crypto.createHmac("sha256", k).update("tagra-licence-form-v1").digest("hex").slice(0, 32) : "";
}
function keyOk(k) {
  const want = formKey();
  if (!want || typeof k !== "string" || k.length !== want.length) return false;
  return crypto.timingSafeEqual(Buffer.from(k), Buffer.from(want));
}

const json = (status, body) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  body: JSON.stringify(body),
});
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function getStore(event) {
  try {
    const blobs = require("@netlify/blobs");
    if (event && typeof blobs.connectLambda === "function") blobs.connectLambda(event);
    return blobs.getStore(STORE);
  } catch (e) { return null; }
}

async function resend(body) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

/** Sestaví e-mail. Vrací {subject, text, html}. */
function build(lang, { order, name, licences, hw }) {
  const t = T[lang] || T.en;
  const dl = `https://tagra.app/dl/?m=licence&l=${lang === "cs" ? "en" : lang}&a=fleet&p=iii`;
  const fill = (s) => s.replace("{ORDER}", () => order).replace("{NAME_GREETING}", () => name).replace("{DL_LINK}", () => dl);
  const many = licences.length > 1;
  const head = (i) => t.lic_n.replace("{N}", i + 1);
  const greet = name ? fill(t.greet_named) : t.greet_plain;
  const lines = [
    greet, "",
    fill(t.intro), "",
    ...licences.flatMap((x, i) => [...(many ? [head(i)] : []), `${t.num_label} ${x.num}`, `${t.auth_label} ${x.auth}`, ""]),
    t.steps_title,
    `1. ${fill(t.step1)}`,
    `2. ${t.step2}`,
    `3. ${t.step3}`,
    "",
    ...(hw ? [t.hw_note, ""] : []),
    t.help, "",
    t.sign_thanks,
    "TAGRA · Truck Data Technology s.r.o.",
    "support@tagra.app · https://tagra.app",
  ];
  const text = lines.join("\n");
  const link = (s) => esc(s).replace(esc(dl), `<a href="${esc(dl)}">${esc(dl)}</a>`);
  const row = (label, value) => `<div style="font-size:13px;color:#515154">${esc(label)}</div>` +
    `<div style="font:600 17px/1.5 ui-monospace,Consolas,monospace;color:#0b2c4a;letter-spacing:.5px;margin-bottom:8px">${esc(value)}</div>`;
  const html = `<div style="font:15px/1.6 -apple-system,Segoe UI,Arial,sans-serif;color:#1d1d1f;max-width:560px">` +
    `<p>${esc(greet)}</p><p>${esc(fill(t.intro))}</p>` +
    licences.map((x, i) => `<div style="background:#eaf3f8;border-radius:12px;padding:14px 18px;margin:8px 0 18px">` +
      (many ? `<div style="font-weight:700;color:#0b2c4a;margin-bottom:8px">${esc(head(i))}</div>` : "") +
      row(t.num_label, x.num) + row(t.auth_label, x.auth) + `</div>`).join("") +
    `<p style="margin-bottom:4px"><b>${esc(t.steps_title)}</b></p><ol style="margin-top:0"><li>${link(fill(t.step1))}</li><li>${esc(t.step2)}</li><li>${esc(t.step3)}</li></ol>` +
    (hw ? `<p>${esc(t.hw_note)}</p>` : "") +
    `<p>${esc(t.help)}</p><p>${esc(t.sign_thanks)}<br>TAGRA · Truck Data Technology s.r.o.<br><a href="mailto:support@tagra.app">support@tagra.app</a> · <a href="https://tagra.app">tagra.app</a></p></div>`;
  return { subject: fill(t.subject), text, html };
}

/** Čísla licencí na serveru mají tvar 1234-123-123-123. Jiný tvar jen hlásíme v náhledu, neblokujeme. */
const NUM_SHAPE = /^\d{4}-\d{3}-\d{3}-\d{3}$/;
function warnings(licences) {
  return licences.map((x, i) => {
    if (NUM_SHAPE.test(x.num)) return "";
    const at = licences.length > 1 ? `Licence ${i + 1}: ` : "";
    return at + (NUM_SHAPE.test(x.auth)
      ? "číslo licence a autorizační klíč jsou asi prohozené."
      : "číslo licence obvykle vypadá jako 1234-123-123-123, zkontrolujte ho.");
  }).filter(Boolean);
}

function validate(b) {
  const order = String(b.order || "").trim();
  const email = String(b.email || "").trim().toLowerCase();
  const lang = String(b.lang || "").trim().toLowerCase();
  const name = String(b.name || "").trim().slice(0, 80);
  const clean = (x) => String(x == null ? "" : x).replace(/\s+/g, "").slice(0, 120);
  const licences = (Array.isArray(b.licences) ? b.licences : []).slice(0, 50)
    .map((x) => ({ num: clean(x && x.num), auth: clean(x && x.auth) }));
  if (!/^\d{6,12}$/.test(order)) return { err: "Číslo objednávky má být jen číslice (např. 7726000003)." };
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return { err: "Chybí nebo nesedí e-mail zákazníka." };
  if (!LANGS.includes(lang)) return { err: "Vyberte jazyk zákazníka." };
  if (b.licences === undefined) return { err: "Formulář se změnil, načtěte prosím stránku znovu (Ctrl+F5)." };
  if (!licences.length) return { err: "Vyplňte číslo licence a autorizační klíč." };
  for (let i = 0; i < licences.length; i++) {
    const at = licences.length > 1 ? ` (licence ${i + 1})` : "";
    const { num, auth } = licences[i];
    if (!num) return { err: `Chybí číslo licence${at}.` };
    if (!auth) return { err: `Chybí autorizační klíč${at}.` };
    if (num === auth) return { err: `Číslo licence a autorizační klíč jsou stejné${at}. Zkontrolujte je.` };
    if (licences.findIndex((x) => x.num === num) !== i) return { err: `Číslo licence ${num} je zadané dvakrát.` };
  }
  return { v: { order, email, lang, name, licences, hw: !!b.hw }, warn: warnings(licences) };
}

exports.handler = async (event) => {
  const q = event.queryStringParameters || {};
  if (!process.env.RESEND_API_KEY) return json(500, { ok: false, err: "Chybí nastavení e-mailu." });

  if (event.httpMethod === "GET" && q.invite === "1") {
    const link = `https://tagra.app/intern/licence/#k=${formKey()}`;
    await resend({
      from: FROM, to: [TOMAS], subject: "TAGRA – formulář pro odeslání licence zákazníkovi",
      text: `Dobrý den,\n\ntady je odkaz na formulář, kterým se posílá licence zákazníkům z shop.tagra.app (v jejich jazyce):\n${link}\n\nOdkaz si uložte do záložek a nikomu ho neposílejte.\n`,
      tags: [{ name: "campaign", value: "licence-invite" }],
    });
    return json(200, { ok: true, sent_to: TOMAS });
  }

  if (event.httpMethod !== "POST") return json(405, { ok: false });
  let b = {};
  try { b = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { ok: false, err: "Chybný požadavek." }); }
  if (!keyOk(b.k)) return json(403, { ok: false, err: "Neplatný odkaz – otevřete formulář z e-mailu znovu." });

  const { err, v, warn } = validate(b);
  if (err) return json(400, { ok: false, err });

  const mail = build(v.lang, v);
  const cz = build("cs", v);
  if (b.dry) return json(200, { ok: true, dry: true, to: v.email, lang: v.lang, subject: mail.subject, text: mail.text, cs: cz.text, warn });

  const store = getStore(event);
  const prev = store ? await store.get(v.order, { type: "json" }).catch(() => null) : null;
  if (prev && !b.force) return json(409, { ok: false, err: `Licence k objednávce ${v.order} už byla odeslána ${prev.at} na ${prev.to}. Znovu jen se zaškrtnutím „Poslat znovu“.` });

  const sent = await resend({
    from: FROM, to: [v.email], bcc: [TOMAS], reply_to: REPLY_TO,
    subject: mail.subject, text: mail.text, html: mail.html,
    tags: [{ name: "campaign", value: "licence-send" }, { name: "lang", value: v.lang }],
  });
  if (store) await store.setJSON(v.order, { at: new Date().toISOString(), to: v.email, lang: v.lang, id: sent.id }).catch(() => {});
  return json(200, { ok: true, id: sent.id, to: v.email, lang: v.lang });
};

exports._internal = { build, validate, formKey };
