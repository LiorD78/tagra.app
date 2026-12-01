/**
 * Balíček 126 (truckmall-ops#491, 30. 11. 2026) – konverze po zkušebce, e-mailová část.
 * Data: conversion-126.json (generuje tools/conversion-126.mjs – texty crew 1:1, věty o formátech / datech v PC
 * doslova z homepage jazyka, URL stránek, snapshot cen z assets/js/tagra-prices.js).
 *
 *   – e-mail den 0 (fleet): karta „Doporučená licence“ (day0_reco podle pole vehicles z formuláře #485, jinak
 *     day0_reco_fallback s odkazem na #tagra-selector), karta „Co platíte“ (pay_*), věty o formátech + datech v PC
 *   – e-mail den 21 (fleet): odkaz „Poslat podklady kolegovi“ (mailto s předmětem colleague_h1, tělo = URL /approval/?k=…)
 *   – e-mail „Proč jste nekoupili?“ 2 dny po konci zkušebky (fleet) – plain-text vzhled, 6 odkazů na 1 klik + „jiný důvod“
 *   – podepsané odkazy ankety (HMAC-SHA256) pro funkci trial-why
 *
 * Šablony jsou pro všechny leady stejné (načítají se přes HTTPS z trial-templates), proto části závislé na leadu
 * nesou značky <!--c126:reco-->…<!--/c126:reco--> a <!--c126:col-->…<!--/c126:col--> a trial-email.js je
 * dosadí funkcí applyLead(). Bez dosazení (náhled) zůstane výchozí znění: fallback bez počtu vozidel / odkaz bez ?k=.
 * Jazyky: kódy e-mailů (en, de, pl, nl, fr, it, es, gr, hu, ro); cz/sk se netýká (vrací null / beze změny).
 */
const crypto = require("crypto");
const D = require("./conversion-126.json");

const L = (lang) => D.langs[lang] || null;

function money(c, n) {
  const s = Math.round(n * 100) % 100 === 0 ? String(Math.round(n)) : n.toFixed(2);
  return c.fmt.replace("{n}", s.replace(".", c.dec));
}
const fill = (tpl, kw) => String(tpl).replace(/\{(\w+)\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(kw, k) ? String(kw[k]) : m));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Pole vehicles z formuláře (1, 2, 3–4, 5–6, 7–20, 21+) → licence podle band v tagra-prices.js
 * (1 / 2 / 3–4 / 5–6 / 7+); 7–20 a 21+ = band 7+ = TAGRA MAX. Neznámá hodnota → null.
 */
function tierForVehicles(v) {
  const x = String(v == null ? "" : v).trim().replace(/[-‒–—]/g, "–");
  if (!x) return null;
  const direct = D.tiers.find((t) => t.band === x);
  if (direct) return direct;
  const n = parseInt(x, 10);
  if (n >= 7) return D.tiers.find((t) => t.band === "7+") || null;
  return null;
}

const A_STYLE = 'style="color:#134a8e;"';

/** Věta doporučení licence (HTML, bez značek). */
function recoHtml(lang, vehicles) {
  const c = L(lang);
  if (!c) return "";
  const t = tierForVehicles(vehicles);
  // 126a: 1 vozidlo → jednotné číslo (day0_reco_one), jinak day0_reco
  const one = String(vehicles == null ? "" : vehicles).trim() === "1";
  if (t) return esc(fill(one && c.t.day0_reco_one ? c.t.day0_reco_one : c.t.day0_reco, { vehicles: String(vehicles).replace(/[-‒—]/g, "–"), name: t.name, price: money(c, t.price) }));
  // věta je v tmavě modré kartě → světlý odkaz jako onNavy() v render.js
  const a = `<a href="${esc(c.selector_url)}" style="color:#8cc3ff;">${esc(c.selector_url.replace(/^https:\/\//, ""))}</a>`;
  return esc(c.t.day0_reco_fallback).replace("{link}", a);
}

/** URL podkladů pro schválení nákupu (s ?k= podle počtu vozidel, když je znám). */
function approvalUrl(lang, vehicles) {
  const c = L(lang);
  if (!c) return "";
  const t = tierForVehicles(vehicles);
  return c.approval_url + (t ? `?k=${t.k}` : "");
}

/** Odkaz „Poslat podklady kolegovi“ (HTML, bez značek): mailto s předmětem colleague_h1 a tělem = URL podkladů. */
function colleagueHtml(lang, vehicles) {
  const c = L(lang);
  if (!c) return "";
  const href = `mailto:?subject=${encodeURIComponent(c.t.colleague_h1)}&body=${encodeURIComponent(approvalUrl(lang, vehicles))}`;
  return `<a href="${esc(href)}" ${A_STYLE}><strong>${esc(c.t.colleague_link)}</strong></a>`;
}

const mark = (name, inner) => `<!--c126:${name}-->${inner}<!--/c126:${name}-->`;

/** Dosadí do hotového HTML e-mailu části závislé na leadu (jen kde jsou značky). */
function applyLead(html, lang, vehicles) {
  if (!L(lang) || !html || html.indexOf("<!--c126:") < 0) return html;
  return html
    .replace(/<!--c126:reco-->[\s\S]*?<!--\/c126:reco-->/g, () => mark("reco", recoHtml(lang, vehicles)))
    .replace(/<!--c126:col-->[\s\S]*?<!--\/c126:col-->/g, () => mark("col", colleagueHtml(lang, vehicles)));
}

/**
 * Doplní obsah šablony (content-*.json → mail objekt pro render.js) – vrací kopii, originál nemění.
 *   {lang}-fleet        (#1, den 0): za kartu „nákup programu“ karty „Doporučená licence“ + „Co platíte“, do outro věty bodu E
 *   email3-fleet-{lang} (den 21):    do outro odkaz „Poslat podklady kolegovi“
 */
function augmentMail(name, lang, m) {
  const c = L(lang);
  if (!c) return m;
  if (name === `${lang}-fleet`) {
    const x = JSON.parse(JSON.stringify(m));
    const reco = { icon: "licence", eyebrow: esc(c.t.colleague_reco), body: [mark("reco", recoHtml(lang, ""))] };
    const pay = { eyebrow: esc(c.t.pay_title), body: ["pay_first_year", "pay_fee", "pay_covers", "pay_unpaid", "pay_pc"].map((k) => esc(c.t[k])) };
    const i = Math.min(2, x.boxes.length);
    x.boxes.splice(i, 0, reco, pay);
    x.outro = [...(x.outro || []), ...(c.facts.formats ? [c.facts.formats] : []), `${c.facts.data} ${c.facts.ai}`];
    return x;
  }
  if (name === `email3-fleet-${lang}`) {
    const x = JSON.parse(JSON.stringify(m));
    x.outro = [...(x.outro || []), mark("col", colleagueHtml(lang, ""))];
    return x;
  }
  return m;
}

// ── ANKETA „Proč jste nekoupili?“ ────────────────────────────────────────────────────────
const REASONS = ["files", "import", "price", "language", "payment", "elsewhere"];
const WHY_ENDPOINT = `${D.site}/.netlify/functions/trial-why`;

/** Tajemství pro podpis odkazů: env TRIAL_WHY_SECRET, jinak odvozené z RESEND_API_KEY (žádné nové env není nutné). */
function secret() {
  const s = process.env.TRIAL_WHY_SECRET;
  if (s) return s;
  const k = process.env.RESEND_API_KEY || "";
  return k ? crypto.createHmac("sha256", k).update("tagra-trial-why-v1").digest("hex") : "";
}
/** Hash e-mailu (lead id bez osobního údaje v odkazu i v Blobs). */
const emailHash = (email) => crypto.createHash("sha256").update(String(email || "").trim().toLowerCase()).digest("hex").slice(0, 24);
const sig = (h, lang, r) => crypto.createHmac("sha256", secret()).update(`${h}.${lang}.${r}`).digest("base64url").slice(0, 22);

function whyLink(h, lang, r) {
  return `${WHY_ENDPOINT}?h=${h}&l=${lang}&r=${r}&s=${sig(h, lang, r)}`;
}
function verifyWhy(q) {
  const h = String(q.h || ""), lang = String(q.l || ""), r = String(q.r || ""), s = String(q.s || "");
  if (!/^[a-f0-9]{24}$|^preview$/.test(h) || !L(lang) || !REASONS.includes(r) || !secret()) return null;
  const want = sig(h, lang, r);
  if (s.length !== want.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(want))) return null;
  return { h, lang, r };
}

/** E-mail „Proč jste nekoupili?“ – plain-text vzhled (HTML bez obrázků a pixelů) + textová verze. */
function buildWhyEmail(lang, h) {
  const c = L(lang);
  if (!c) return null;
  const t = c.t;
  const opts = REASONS.map((r) => ({ label: t[`why_opt_${r}`], url: whyLink(h, lang, r) }));
  const P = (s, extra = "") => `<p style="margin:0 0 14px;${extra}">${s}</p>`;
  const html = `<!DOCTYPE html>
<html lang="${esc(c.site_lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>${esc(t.why_subject)}</title></head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="max-width:600px;padding:20px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#1d1d1f;">
${P(esc(t.why_greeting), "margin-bottom:6px;")}
${P(esc(t.why_intro))}
${P(esc(t.why_question), "margin-bottom:8px;")}
${opts.map((o) => `<p style="margin:0 0 8px;"><a href="${esc(o.url)}" style="color:#134a8e;">${esc(o.label)}</a></p>`).join("\n")}
${P(esc(t.why_opt_other), "margin:0 0 18px;")}
${P(esc(t.why_closing), "margin-bottom:4px;")}
${P(esc(t.why_signature))}
</div>
</body></html>
`;
  const text = [t.why_greeting, "", t.why_intro, "", t.why_question, "",
    ...opts.map((o) => `- ${o.label}\n  ${o.url}`), `- ${t.why_opt_other}`, "", t.why_closing, t.why_signature, ""].join("\n");
  return { subject: t.why_subject, html, text };
}

const thanksUrl = (lang) => (L(lang) ? L(lang).thanks_url : `${D.site}/`);
const langs = () => Object.keys(D.langs);

module.exports = {
  tierForVehicles, recoHtml, approvalUrl, colleagueHtml, applyLead, augmentMail,
  REASONS, emailHash, whyLink, verifyWhy, buildWhyEmail, thanksUrl, langs, secret,
};
