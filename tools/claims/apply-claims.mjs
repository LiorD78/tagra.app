#!/usr/bin/env node
/* tools/claims/apply-claims.mjs
   Claims hygiene after the competitor analysis of 3 Dec 2026 (crew 3/3):
   - enforcement pages: the unverifiable "standard in Central Europe" claim is replaced by a
     sourced statement (contracts published in the Czech Register of Contracts)
   - home pages: same claim removed from the enforcement card and from the Service JSON-LD
   - how-it-works: step 2 says that the program shows the infringements it finds;
     step 1 no longer sends visitors to tdt.cz
   - FAQ: new question "Is TAGRA a cloud or web application?", country-neutral answer on fines
     (the old one quoted Czech amounts converted to euros), download link text, JSON-LD kept in sync
   All texts come from tools/claims/texts.json (EN source + crew translations GPT/Gemini, proofread 3/3).
   Usage: node tools/claims/apply-claims.mjs --check   (dry run, exit 1 on any failed assertion)
          node tools/claims/apply-claims.mjs --write
   Idempotent: a second --write changes nothing. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/claims/texts.json'), 'utf8'));
const WRITE = process.argv.includes('--write');
const REG_URL = 'https://www.hlidacstatu.cz/subjekt/RegistrSmluv/27381269';

const ENF = { en: 'enforcement', de: 'de/kontrollbehoerden', pl: 'pl/organy-kontrolne', fr: 'fr/autorites-de-controle', it: 'it/organi-di-controllo', nl: 'nl/handhaving', hu: 'hu/hatosagoknak', ro: 'ro/autoritati-de-control', el: 'el/eleghos' };
const HOW = { en: 'how-it-works', de: 'de/so-funktioniert-es', pl: 'pl/jak-to-dziala', fr: 'fr/fonctionnement', it: 'it/come-funziona', nl: 'nl/hoe-het-werkt', hu: 'hu/hogyan-mukodik', ro: 'ro/cum-functioneaza', el: 'el/pos-leitourgei' };
const FAQ = { en: 'faq', de: 'de/faq', pl: 'pl/faq', fr: 'fr/faq', it: 'it/faq', es: 'es/preguntas-frecuentes', nl: 'nl/veelgestelde-vragen', hu: 'hu/gyakori-kerdesek', ro: 'ro/intrebari-frecvente', el: 'el/faq' };
const HOME = { en: '', de: 'de', pl: 'pl', fr: 'fr', it: 'it', es: 'es', nl: 'nl', hu: 'hu', ro: 'ro', el: 'el' };

/* last sentence of the enforcement hero lead (removed) */
const LEAD_STD = {
  en: ' The standard across Central Europe.', de: ' Der Standard in Mitteleuropa.', pl: ' Standard w Europie Środkowej.',
  fr: " La référence dans toute l'Europe centrale.", it: ' Lo standard in Europa centrale.', nl: ' De standaard in Centraal-Europa.',
  hu: ' A szabvány Közép-Európa-szerte.', ro: ' Standardul în Europa Centrală.', el: ' Το πρότυπο σε όλη την Κεντρική Ευρώπη.'
};
/* last sentence of the Service description in the home page JSON-LD (removed) */
const HOME_LD_STD = {
  en: ' The de-facto standard across Central Europe.', de: ' Der De-facto-Standard in ganz Mitteleuropa.', pl: ' Faktyczny standard w Europie Środkowej.',
  fr: ' Le standard de fait en Europe centrale.', it: " Lo standard de facto in tutta l'Europa centrale.", es: ' El estándar de facto en Europa Central.',
  nl: ' De feitelijke standaard in Centraal-Europa.', hu: ' De facto szabvány Közép-Európában.', ro: ' Standardul de facto în Europa Centrală.',
  el: ' Το de-facto πρότυπο σε όλη την Κεντρική Ευρώπη.'
};

const report = [];
let errors = 0, changedFiles = 0;
const fail = (file, msg) => { errors++; report.push('CHYBA ' + file + ': ' + msg); };
const count = (h, s) => h.split(s).length - 1;

function replaceOnce(file, h, oldS, newS, label) {
  const c = count(h, oldS);
  if (c === 0) {
    if (newS === '' || h.includes(newS)) return h;           // already applied
    fail(file, label + ' – výchozí text nenalezen'); return h;
  }
  if (c !== 1) { fail(file, label + ' – výchozí text ' + c + '×'); return h; }
  return h.replace(oldS, () => newS);
}

function ldBlocks(h) {
  const out = []; const rx = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g; let m;
  while ((m = rx.exec(h))) out.push({ start: m.index, raw: m[0], inner: m[1] });
  return out;
}
function checkLd(file, h) {
  for (const b of ldBlocks(h)) { try { JSON.parse(b.inner); } catch (e) { fail(file, 'JSON-LD neparsuje: ' + e.message); } }
}
function checkBalance(file, h) {
  for (const t of ['details', 'summary', 'p', 'li', 'ul', 'section', 'a']) {
    const o = (h.match(new RegExp('<' + t + '(?=[\\s>])', 'g')) || []).length, c = count(h, '</' + t + '>');
    if (o !== c) fail(file, 'bilance <' + t + '> ' + o + '/' + c);
  }
}
function run(dir, fn) {
  const file = (dir ? dir + '/' : '') + 'index.html';
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) { fail(file, 'soubor neexistuje'); return; }
  const before = fs.readFileSync(p, 'utf8');
  const balanceBefore = ['details', 'p', 'li', 'a'].map(t => (before.match(new RegExp('<' + t + '(?=[\\s>])', 'g')) || []).length - count(before, '</' + t + '>')).join(',');
  const after = fn(before, file);
  const balanceAfter = ['details', 'p', 'li', 'a'].map(t => (after.match(new RegExp('<' + t + '(?=[\\s>])', 'g')) || []).length - count(after, '</' + t + '>')).join(',');
  if (balanceBefore !== balanceAfter) fail(file, 'bilance tagů se změnila ' + balanceBefore + ' → ' + balanceAfter);
  checkLd(file, after);
  if (after !== before) { changedFiles++; report.push((WRITE ? 'zapsáno ' : 'změna   ') + file); if (WRITE) fs.writeFileSync(p, after); }
  else report.push('beze změny ' + file);
}

/* ── 1. enforcement pages ─────────────────────────────────────────────── */
for (const [l, dir] of Object.entries(ENF)) run(dir, (h, file) => {
  const t = T[l];
  if (l === 'nl') h = h.split('ס').join('s');                         // stray Hebrew letter inside "tachograafanalysesoftware"
  h = replaceOnce(file, h, LEAD_STD[l] + '</p>', '</p>', 'hero věta');
  const rx = /<p class="section-intro">([^<]*<strong>[^<]*<\/strong>[^<]*)<\/p>/g;
  const ms = [...h.matchAll(rx)];
  if (ms.length !== 1) { fail(file, 'úvod Who uses ' + ms.length + '×'); return h; }
  const inner = ms[0][1];
  if (!inner.startsWith(t.enf_s1)) {
    const i = inner.indexOf('. ', inner.indexOf('</strong>'));
    if (i < 0) { fail(file, 'úvod Who uses – nenalezen konec 1. věty'); return h; }
    h = h.replace(ms[0][0], () => '<p class="section-intro">' + t.enf_s1 + ' ' + inner.slice(i + 2) + '</p>');
  }
  if (!h.includes('class="section-intro enf-record"')) {
    const m2 = [...h.matchAll(rx)];
    if (m2.length !== 1) { fail(file, 'úvod po úpravě ' + m2.length + '×'); return h; }
    const rec = '\n<p class="section-intro enf-record" style="font-size:15px;margin-top:10px">' + t.enf_record +
      ' <a href="' + REG_URL + '" hreflang="cs" rel="noopener" target="_blank">' + t.enf_link + '</a></p>';
    h = h.replace(m2[0][0], () => m2[0][0] + rec);
  }
  if (count(h, LEAD_STD[l].trim()) !== 0) fail(file, 'hero věta zůstala');
  if (count(h, 'enf-record') !== 1) fail(file, 'enf-record ' + count(h, 'enf-record') + '×');
  return h;
});
/* the same stray letter on the Dutch driver page */
run('nl/voor-chauffeurs', (h) => h.split('ס').join('s'));

/* ── 2. home pages ────────────────────────────────────────────────────── */
for (const [l, dir] of Object.entries(HOME)) run(dir, (h, file) => {
  const t = T[l];
  h = replaceOnce(file, h, '<li>' + t.home_li_old + '</li>', '<li>' + t.home_li + '</li>', 'odrážka karty');
  h = replaceOnce(file, h, HOME_LD_STD[l] + '"', '"', 'JSON-LD věta');
  if (count(h, '<li>' + t.home_li + '</li>') !== 1) fail(file, 'nová odrážka ' + count(h, '<li>' + t.home_li + '</li>') + '×');
  return h;
});

/* ── 3. how-it-works ──────────────────────────────────────────────────── */
for (const [l, dir] of Object.entries(HOW)) run(dir, (h, file) => {
  const t = T[l];
  h = replaceOnce(file, h, t.how_old, t.how_step, 'krok 2');
  const nav = h.match(/<a class="nav-cta" href="([^"]+)"/);
  if (!nav) { fail(file, 'nav-cta nenalezeno'); return h; }
  const rx = /(<p style="font-size:15px;color:var\(--text2\)">[^<]*)tdt\.cz([^<]*<\/p>)/g;
  const ms = [...h.matchAll(rx)];
  if (ms.length === 1) h = h.replace(ms[0][0], () => ms[0][1] + '<a href="' + nav[1] + '">tagra.app</a>' + ms[0][2]);
  else if (!(ms.length === 0 && h.includes('">tagra.app</a>'))) fail(file, 'krok 1 tdt.cz ' + ms.length + '×');
  return h;
});

/* ── 4. FAQ ───────────────────────────────────────────────────────────── */
const FINES_RX = /80(?:[\s.,  ]|&nbsp;)?000/;
for (const [l, dir] of Object.entries(FAQ)) run(dir, (h, file) => {
  const t = T[l];
  const itemRx = /<details>\s*<summary>([\s\S]*?)<\/summary>\s*<div class="faq-a">([\s\S]*?)<\/div>\s*<\/details>/g;
  // 4a download link text
  {
    const rx = /(<a href="[^"]*\?audience=fleet">)tdt\.cz(<\/a>)/g; const ms = [...h.matchAll(rx)];
    if (ms.length === 1) h = h.replace(ms[0][0], () => ms[0][1] + 'tagra.app' + ms[0][2]);
    else if (!(ms.length === 0 && /\?audience=fleet">tagra\.app<\/a>/.test(h))) fail(file, 'odkaz tdt.cz ' + ms.length + '×');
  }
  // 4b fines
  {
    const ms = [...h.matchAll(itemRx)].filter(m => FINES_RX.test(m[2]));
    if (ms.length === 1) h = h.replace(ms[0][0], () => ms[0][0].replace(ms[0][2], () => t.fines));
    else if (!(ms.length === 0 && h.includes(t.fines))) fail(file, 'pokuty ' + ms.length + '×');
  }
  // 4c new question after the operating-system question
  if (!h.includes('<summary>' + t.faq_q + '</summary>')) {
    const os = [...h.matchAll(itemRx)].find(m => m[2].includes('Windows 10'));
    if (!os) { fail(file, 'otázka o operačním systému nenalezena'); return h; }
    h = h.replace(os[0], () => os[0] + '\n<details>\n<summary>' + t.faq_q + '</summary>\n<div class="faq-a">' + t.faq_a + '</div>\n</details>');
  }
  // 4d JSON-LD
  const fb = ldBlocks(h).filter(b => { try { return JSON.parse(b.inner)['@type'] === 'FAQPage'; } catch (e) { return false; } });
  if (fb.length !== 1) { fail(file, 'FAQPage JSON-LD ' + fb.length + '×'); return h; }
  const j = JSON.parse(fb[0].inner); const E = j.mainEntity;
  for (const e of E) {
    if (FINES_RX.test(e.acceptedAnswer.text)) e.acceptedAnswer.text = t.fines;
    if (e.acceptedAnswer.text.includes('tdt.cz')) e.acceptedAnswer.text = e.acceptedAnswer.text.split('tdt.cz').join('tagra.app');
  }
  if (!E.some(e => e.name === t.faq_q)) {
    const i = E.findIndex(e => e.acceptedAnswer.text.includes('Windows 10'));
    if (i < 0) { fail(file, 'JSON-LD: otázka o operačním systému nenalezena'); return h; }
    E.splice(i + 1, 0, { '@type': 'Question', name: t.faq_q, acceptedAnswer: { '@type': 'Answer', text: t.faq_a } });
  }
  const minified = !/\n\s+"/.test(fb[0].inner);
  const lead = fb[0].inner.match(/^\s*/)[0], tail = fb[0].inner.match(/\s*$/)[0];
  const ser = lead + (minified ? JSON.stringify(j) : JSON.stringify(j, null, 2)) + tail;
  if (ser !== fb[0].inner) h = h.replace(fb[0].raw, () => '<script type="application/ld+json">' + ser + '</script>');
  // checks
  const items = [...h.matchAll(itemRx)];
  if (items.length !== E.length) fail(file, 'položek HTML ' + items.length + ' ≠ JSON-LD ' + E.length);
  if (items.some(m => FINES_RX.test(m[2])) || E.some(e => FINES_RX.test(e.acceptedAnswer.text))) fail(file, 'staré pokuty zůstaly');
  if (/faq-a">[^]*?>tdt\.cz<\/a>/.test(h.slice(h.indexOf('<body'), h.indexOf('<footer')))) fail(file, 'tdt.cz zůstalo v odpovědi');
  if (E.filter(e => e.name === t.faq_q).length !== 1) fail(file, 'nová otázka v JSON-LD není 1×');
  return h;
});

console.log(report.join('\n'));
console.log('\nSouborů se změnou: ' + changedFiles + ' · chyb: ' + errors + ' · režim: ' + (WRITE ? 'write' : 'check'));
process.exit(errors ? 1 : 0);
