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
 *   POST {k, order, email, lang, name, licence, hw, dry, force}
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
function build(lang, { order, name, licence, hw }) {
  const t = T[lang] || T.en;
  const dl = `https://tagra.app/dl/?m=licence&l=${lang === "cs" ? "en" : lang}&a=fleet&p=iii`;
  const fill = (s) => s.replace("{ORDER}", order).replace("{NAME_GREETING}", name).replace("{DL_LINK}", dl);
  const keys = licence.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const greet = name ? fill(t.greet_named) : t.greet_plain;
  const lines = [
    greet, "",
    fill(t.intro), "",
    t.key_label, ...keys.map((k) => `  ${k}`), "",
    t.steps_title,
    `1. ${fill(t.step1)}`,
    `2. ${t.step2}`,
    "",
    ...(hw ? [t.hw_note, ""] : []),
    t.help, "",
    t.sign_thanks,
    "TAGRA · Truck Data Technology s.r.o.",
    "support@tagra.app · https://tagra.app",
  ];
  const text = lines.join("\n");
  const link = (s) => esc(s).replace(esc(dl), `<a href="${esc(dl)}">${esc(dl)}</a>`);
  const html = `<div style="font:15px/1.6 -apple-system,Segoe UI,Arial,sans-serif;color:#1d1d1f;max-width:560px">` +
    `<p>${esc(greet)}</p><p>${esc(fill(t.intro))}</p>` +
    `<div style="background:#eaf3f8;border-radius:12px;padding:14px 18px;margin:8px 0 18px"><div style="font-size:13px;color:#515154">${esc(t.key_label)}</div>` +
    keys.map((k) => `<div style="font:600 17px/1.5 ui-monospace,Consolas,monospace;color:#0b2c4a;letter-spacing:.5px">${esc(k)}</div>`).join("") + `</div>` +
    `<p style="margin-bottom:4px"><b>${esc(t.steps_title)}</b></p><ol style="margin-top:0"><li>${link(fill(t.step1))}</li><li>${esc(t.step2)}</li></ol>` +
    (hw ? `<p>${esc(t.hw_note)}</p>` : "") +
    `<p>${esc(t.help)}</p><p>${esc(t.sign_thanks)}<br>TAGRA · Truck Data Technology s.r.o.<br><a href="mailto:support@tagra.app">support@tagra.app</a> · <a href="https://tagra.app">tagra.app</a></p></div>`;
  return { subject: fill(t.subject), text, html };
}

function validate(b) {
  const order = String(b.order || "").trim();
  const email = String(b.email || "").trim().toLowerCase();
  const lang = String(b.lang || "").trim().toLowerCase();
  const name = String(b.name || "").trim().slice(0, 80);
  const licence = String(b.licence || "").trim().slice(0, 2000);
  if (!/^\d{6,12}$/.test(order)) return { err: "Číslo objednávky má být jen číslice (např. 7726000003)." };
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return { err: "Chybí nebo nesedí e-mail zákazníka." };
  if (!LANGS.includes(lang)) return { err: "Vyberte jazyk zákazníka." };
  if (licence.length < 4) return { err: "Chybí licenční klíč." };
  return { v: { order, email, lang, name, licence, hw: !!b.hw } };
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

  const { err, v } = validate(b);
  if (err) return json(400, { ok: false, err });

  const mail = build(v.lang, v);
  const cz = build("cs", v);
  if (b.dry) return json(200, { ok: true, dry: true, to: v.email, lang: v.lang, subject: mail.subject, text: mail.text, cs: cz.text });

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
