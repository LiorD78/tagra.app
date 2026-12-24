"use strict";
/**
 * dl-notify-cron (14. 12. 2026) – každých 15 minut (netlify.toml).
 *
 * Libor: „chci, aby mně chodilo to, že si to někdo stáhnul“ + „Ivanovi by taky mělo přijít“.
 * Běžné notifikace o každém zájemci jsou od PR #569 vypnuté; tohle je jediné průběžné upozornění.
 *
 * Co dělá: projde zájemce (store "trial-leads", posledních 45 dní), kteří mají měřený odkaz
 * (dl_key z e-mailu nebo lt z formuláře), a podívá se do store "trial-dl" (zapisuje dl.js),
 * jestli na stažení klikl člověk z počítače (Windows/Mac/jiné, ne telefon). Pro každého takového
 * zájemce pošle JEDEN e-mail Liborovi a Ivanovi a uloží značku n/<klíč>, aby se neopakoval.
 * Klik z telefonu se nehlásí – telefon program nestáhne (dl.js ho posílá na děkovací stránku).
 * Historická stažení před nasazením (SINCE) se nehlásí.
 */

const STORE = "trial-dl";
const LEAD_STORE = "trial-leads";
const SINCE = "2026-12-14T12:30:00Z";
const DAYS_BACK = 45;
const TO = ["libor.dospel@gmail.com", "ivan.szabo@tdt.cz"];
const FROM = "TAGRA stažení <sales@tagra.app>";

function getStore(event, name) {
  try {
    const blobs = require("@netlify/blobs");
    if (event && typeof blobs.connectLambda === "function") blobs.connectLambda(event);
    return blobs.getStore(name);
  } catch (e) {
    console.log(`[dl-notify] Blobs unavailable: ${e.message}`);
    return null;
  }
}

async function getJSON(store, key) {
  try { return (await store.get(key, { type: "json" })) || null; } catch (e) { return null; }
}

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const AUD = { fleet: "firma", driver: "řidič", enforcement: "kontrolní orgán", both: "řidič nebo firma" };

/** Klik člověka z počítače, poprvé po SINCE. Vrací čas prvního kliku nebo "". */
function desktopHumanClick(rec) {
  if (!rec || !(rec.h > 0)) return "";
  const dev = rec.dev || {};
  if (!((dev.win || 0) + (dev.mac || 0) + (dev.oth || 0))) return "";
  const at = rec.first_h || rec.first || "";
  return at && at >= SINCE ? at : "";
}

function fmt(iso) {
  try {
    return new Date(iso).toLocaleString("cs-CZ", { timeZone: "Europe/Prague", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch (e) { return iso; }
}

async function sendMail(apiKey, lead, clickAt, via) {
  const who = lead.name || lead.email || "(bez jména)";
  const parts = ["TAGRA stažení", AUD[lead.audience] || lead.audience || "?", lead.country || (lead.lang || "").toUpperCase()];
  if (lead.vehicles) parts.push(`${lead.vehicles} vozidel`);
  parts.push(who + (lead.company ? ` (${lead.company})` : ""));
  const subject = parts.filter(Boolean).join(" · ").replace(/[\r\n]+/g, " ").slice(0, 200);
  const rows = [
    ["Jméno", lead.name], ["Firma", lead.company], ["E-mail", lead.email], ["Typ", AUD[lead.audience] || lead.audience],
    ["Země", lead.country], ["Jazyk", lead.lang], ["Vozidel", lead.vehicles], ["Program", lead.product],
    ["Registrace", lead.first_at ? fmt(lead.first_at) : ""], ["Stažení", `${fmt(clickAt)} (${via})`],
  ].filter(([, v]) => v);
  const html = `<p>Zájemce si stáhl zkušební verzi programu TAGRA na počítači.</p>` +
    `<table style="font:14px sans-serif">${rows.map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0;color:#666">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>` +
    `<p style="color:#888;font-size:12px">Automatické upozornění z tagra.app – jedno na zájemce.</p>`;
  const text = `Zájemce si stáhl zkušební verzi programu TAGRA na počítači.\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `dl-notify-${lead.dl_key || lead.lt}` },
    body: JSON.stringify({ from: FROM, to: TO, subject, html, text, tags: [{ name: "campaign", value: "dl-notify" }] }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
}

async function run(event, dry) {
  const apiKey = process.env.RESEND_API_KEY;
  const leads = getStore(event, LEAD_STORE), dl = getStore(event, STORE);
  if (!leads || !dl) return { ok: false, why: "blobs unavailable" };
  const cutoff = Date.now() - DAYS_BACK * 86400000;
  let keys = [];
  try { keys = ((await leads.list()).blobs || []).map((b) => b.key); } catch (e) { return { ok: false, why: `list: ${e.message}` }; }
  const out = { ok: true, checked: 0, notified: [], skipped_old: 0 };
  for (let i = 0; i < keys.length; i += 25) {
    const batch = await Promise.all(keys.slice(i, i + 25).map((k) => getJSON(leads, k)));
    for (const lead of batch) {
      if (!lead || !lead.first_at || Date.parse(lead.first_at) < cutoff) continue;
      if (!lead.dl_key && !lead.lt) continue;
      out.checked += 1;
      const id = lead.dl_key || lead.lt;
      if (await getJSON(dl, `n/${id}`)) continue;
      const em = lead.dl_key ? await getJSON(dl, `k/${lead.dl_key}`) : null;
      const wb = lead.lt ? await getJSON(dl, `t/${lead.lt}`) : null;
      const atEm = desktopHumanClick(em), atWb = desktopHumanClick(wb);
      const clickAt = [atEm, atWb].filter(Boolean).sort()[0];
      if (!clickAt) continue;
      const via = clickAt === atEm ? "odkaz z e-mailu" : "tlačítko na webu";
      if (dry) { out.notified.push({ id: id.slice(0, 6), at: clickAt, via, dry: true }); continue; }
      if (!apiKey) return { ok: false, why: "RESEND_API_KEY chybí" };
      try {
        await sendMail(apiKey, lead, clickAt, via);
        await dl.setJSON(`n/${id}`, { at: new Date().toISOString(), click: clickAt });
        out.notified.push({ id: id.slice(0, 6), at: clickAt, via });
      } catch (e) {
        console.error(`[dl-notify] ${id.slice(0, 6)}: ${e.message}`);
      }
    }
  }
  return out;
}

exports.handler = async (event) => {
  // 15. 12. 2026: nejdřív doplnit publikum podle kliknutí v mailu, ať je v upozornění správný typ
  try {
    const { runTrialChoices } = require("./trial-email");
    const c = await runTrialChoices({ leads: getStore(event, LEAD_STORE), dl: getStore(event, STORE), apiKey: process.env.RESEND_API_KEY });
    console.log("[trial-choice]", JSON.stringify(c));
  } catch (e) { console.error(`[trial-choice] ${e.message}`); }
  const res = await run(event, false);
  console.log("[dl-notify-cron]", JSON.stringify(res).slice(0, 500));
  return { statusCode: 200, body: JSON.stringify(res) };
};
exports._internal = { desktopHumanClick, run, SINCE };
