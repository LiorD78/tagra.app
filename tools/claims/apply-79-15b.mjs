#!/usr/bin/env node
/* tools/claims/apply-79-15b.mjs
   Package 79-15b (truckmall-ops issue #510): articles brought in line with the country-neutral FAQ answer
   on fines from #424 – no specific national amounts (14,000 / 80,000 / roadside deposit 8,000 €).
   Crew decision 15 Dec 2026 "A 3:0". Texts: tools/claims/texts-79-15b.json (keys H.eyebrow, H.big, H.p,
   B1, B2, M1, M2, M3) and tools/claims/texts.json → `fines` (FAQ answer, already live since #424).
   Types:
     H   hero card (eyebrow/big/p) in "who must evaluate tachograph data 2026"
     B1  <li> companies + 14,000         (same articles)
     B2  <li> drivers + deposit 8,000    (same articles)
     FAQ faq-answer <p> + FAQPage acceptedAnswer.text of the fines question (same articles; JSON-LD parse → edit → serialize in the original style)
     M1  the one sentence with the amount in the EU card of "digital tachograph symbols"
     M2  whole <li> with the amount in "how to download, evaluate, archive"
     M3  the sentence with the amount (EU deposit + UK penalties) in the warning-box of "tachographs for vans"
   Any other occurrence is left untouched and only reported.
   Usage: node tools/claims/apply-79-15b.mjs <root> [--check]
   Idempotent: a second run changes nothing. Exit 1 on any failed assertion. */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const ROOT = path.resolve(args.find(a => !a.startsWith('--')) || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/claims/texts-79-15b.json'), 'utf8'));
const F = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/claims/texts.json'), 'utf8'));

const AMT = /(?<![0-9])(?:14|80|8)(?:[.,   ]|&nbsp;)?000(?![0-9])/;
const AMT_G = new RegExp(AMT.source, 'g');
const EXCEPT = ['hu/cikkek/soforkartya-igenyles/index.html'];   // 14 000 Ft = card fee, correct

const WHO = ['articles/who-must-evaluate-tachograph-data-2026', 'de/ratgeber/tachographen-auswertung-pflicht-2026',
  'el/arthra/ypochreosi-analysis-tachografou-2026', 'es/articulos/quien-debe-evaluar-datos-tacografo-2026',
  'fr/articles/qui-doit-analyser-donnees-tachygraphe-2026', 'hu/cikkek/tachograf-kiertekeles-kotelezettseg-2026',
  'it/articoli/obbligo-analisi-cronotachigrafo-2026', 'nl/artikelen/wie-moet-tachograafgegevens-analyseren-2026',
  'pl/poradnik/obowiazek-analizy-tachografu-2026', 'ro/articole/cine-trebuie-sa-evalueze-datele-tahograf-2026'];
const SYM = ['articles/digital-tachograph-symbols', 'es/articulos/simbolos-tacografo', 'fr/articles/symboles-tachygraphe',
  'it/articoli/simboli-cronotachigrafo', 'nl/artikelen/tachograaf-symbolen', 'ro/articole/simboluri-tahograf-digital'];
const DL = ['articles/how-to-download-evaluate-archive-tachograph-data', 'de/ratgeber/tachographendaten-auslesen-auswerten',
  'el/arthra/lipsi-analysi-dedomenon-tachografou', 'es/articulos/descargar-evaluar-archivar-datos-tacografo',
  'fr/articles/telecharger-analyser-archiver-donnees-tachygraphe', 'hu/cikkek/tachograf-adatok-letoltese-kiertekelese',
  'it/articoli/scarico-dati-tachigrafo', 'nl/artikelen/tachograafgegevens-uitlezen-analyseren-archiveren',
  'pl/poradnik/pobieranie-analiza-danych-tachografu', 'ro/articole/descarcare-evaluare-arhivare-date-tahograf'];
const VANS = ['articles/tachographs-for-vans-new-obligation-july-2026', 'es/articulos/tacografo-furgonetas-obligacion-julio-2026',
  'fr/articles/tachygraphe-utilitaires-obligation-juillet-2026', 'it/articoli/tachigrafo-furgoni-obbligo-luglio-2026',
  'nl/artikelen/tachograafplicht-bestelbus-juli-2026', 'ro/articole/tahograf-autoutilitare-obligatie-iulie-2026'];

const langOf = dir => (dir.startsWith('articles/') ? 'en' : dir.split('/')[0]);
const report = [], changes = [], untouched = [];
let errors = 0, changedFiles = 0;
const fail = (file, msg) => { errors++; report.push('CHYBA ' + file + ': ' + msg); };
const short = s => { s = s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); return s.length > 90 ? s.slice(0, 87) + '…' : s; };
const count = (h, s) => h.split(s).length - 1;
const TAGS = ['div', 'p', 'li', 'ul', 'section', 'a', 'strong', 'details', 'summary'];
const balance = h => TAGS.map(t => t + ':' + ((h.match(new RegExp('<' + t + '(?=[\\s>])', 'g')) || []).length - count(h, '</' + t + '>'))).join(' ');   // open − close per tag

/* JSON-LD serializer that reproduces the original style (minified, Python-style ", "/": ", or indented) */
function detectStyle(inner) {
  const body = inner.trim();
  const m = body.match(/^\{\n([ \t]+)"/);
  if (m) return { indent: m[1] };
  if (/^\{"[^"]*": /.test(body)) return { indent: null, sep: [', ', ': '] };
  return { indent: null, sep: [',', ':'] };
}
function ser(v, st) {
  if (st.indent != null) return JSON.stringify(v, null, st.indent);
  const [c, k] = st.sep;
  const f = x => Array.isArray(x) ? '[' + x.map(f).join(c) + ']'
    : (x && typeof x === 'object') ? '{' + Object.entries(x).map(([a, b]) => JSON.stringify(a) + k + f(b)).join(c) + '}'
    : JSON.stringify(x);
  return f(v);
}
function ldBlocks(h) {
  const out = []; const rx = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g; let m;
  while ((m = rx.exec(h))) out.push({ raw: m[0], inner: m[1] });
  return out;
}

const T_ = (l, k, file) => { const v = T[l] && T[l][k]; if (!v) fail(file, 'chybí text ' + l + '.' + k); return v; };

/* ── handlers ─────────────────────────────────────────────────────────── */
function doWho(h, file, l) {
  // H – hero card with amount
  {
    const rx = /(<div class="hero-card[^"]*"><div class="eyebrow">)([^<]*)(<\/div><div class="big">)([^<]*)(<\/div><p>)([^<]*)(<\/p><\/div>)/g;
    const ms = [...h.matchAll(rx)].filter(m => AMT.test(m[4]));
    const ne = T_(l, 'H.eyebrow', file), nb = T_(l, 'H.big', file), np = T_(l, 'H.p', file);
    if (ms.length === 1) {
      const m = ms[0];
      h = h.replace(m[0], () => m[1] + ne + m[3] + nb + m[5] + np + m[7]);
      changes.push([file, 'H', short(m[2] + ' | ' + m[4] + ' | ' + m[6]), short(ne + ' | ' + nb + ' | ' + np)]);
    } else if (!(ms.length === 0 && h.includes('<div class="eyebrow">' + ne + '</div><div class="big">' + nb + '</div><p>' + np + '</p>'))) fail(file, 'hero karta ' + ms.length + '×');
  }
  // B1 / B2 – bullets
  for (const [key, num] of [['B1', /(?<![0-9])14(?:[.,   ]|&nbsp;)?000/], ['B2', /(?<![0-9])8(?:[.,   ]|&nbsp;)?000/]]) {
    const nt = T_(l, key, file);
    const ms = [...h.matchAll(/<li>((?:(?!<\/?li[\s>])[\s\S])*?)<\/li>/g)].filter(m => num.test(m[1]) && m[1].startsWith('<strong>') || num.test(m[1]) && /^[^<]{0,12}<strong>/.test(m[1]));
    if (ms.length === 1) {
      h = h.replace(ms[0][0], () => '<li>' + nt + '</li>');
      changes.push([file, key, short(ms[0][1]), short(nt)]);
    } else if (!(ms.length === 0 && h.includes('<li>' + nt + '</li>'))) fail(file, key + ' odrážka ' + ms.length + '×');
  }
  // FAQ – HTML
  const fines = F[l] && F[l].fines;
  if (!fines) { fail(file, 'chybí fines ' + l); return h; }
  let question = null;
  {
    const rx = /(<details class="faq-item"><summary>)([^<]*)(<\/summary>\s*<div class="faq-answer"><p>)([\s\S]*?)(<\/p><\/div>)/g;
    const ms = [...h.matchAll(rx)].filter(m => AMT.test(m[4]));
    if (ms.length === 1) {
      const m = ms[0]; question = m[2];
      h = h.replace(m[0], () => m[1] + m[2] + m[3] + fines + m[5]);
      changes.push([file, 'FAQ', short(m[4]), short(fines)]);
    } else if (!(ms.length === 0 && h.includes('<div class="faq-answer"><p>' + fines + '</p></div>'))) fail(file, 'FAQ odpověď ' + ms.length + '×');
  }
  // FAQ – JSON-LD
  {
    const fb = ldBlocks(h).filter(b => { try { return JSON.parse(b.inner)['@type'] === 'FAQPage'; } catch (e) { return false; } });
    if (fb.length !== 1) { fail(file, 'FAQPage JSON-LD ' + fb.length + '×'); return h; }
    const inner = fb[0].inner, st = detectStyle(inner);
    const lead = inner.match(/^\s*/)[0], tail = inner.match(/\s*$/)[0];
    const j = JSON.parse(inner);
    if (lead + ser(j, st) + tail !== inner) { fail(file, 'JSON-LD nejde serializovat stejným stylem (round-trip)'); return h; }
    const hits = j.mainEntity.filter(e => AMT.test(e.acceptedAnswer.text));
    if (hits.length === 1) {
      if (question !== null && hits[0].name !== question) fail(file, 'JSON-LD otázka „' + hits[0].name + '“ ≠ HTML „' + question + '“');
      const old = hits[0].acceptedAnswer.text; hits[0].acceptedAnswer.text = fines;
      h = h.replace(fb[0].raw, () => '<script type="application/ld+json">' + lead + ser(j, st) + tail + '</script>');
      changes.push([file, 'FAQ-LD', short(old), short(fines)]);
    } else if (!(hits.length === 0 && j.mainEntity.some(e => e.acceptedAnswer.text === fines))) fail(file, 'JSON-LD pokuty ' + hits.length + '×');
  }
  return h;
}

function sentenceAround(text, idx) {          // [start, end) of the sentence containing idx inside a plain/inline-HTML paragraph
  const s = Math.max(text.lastIndexOf('. ', idx) + 2, text.lastIndexOf('<p>', idx) + 3);
  const rest = text.slice(idx);
  const e = rest.search(/\.(?= |<\/p>)/);
  return e < 0 ? null : [s, idx + e + 1];
}

function doSentence(h, file, l, key, scope) {
  const nt = T_(l, key, file);
  const ps = [...h.matchAll(scope)].filter(m => AMT.test(m[0]));
  if (ps.length === 1) {
    const p = ps[0][0]; const idx = p.search(AMT);
    const r = sentenceAround(p, idx);
    if (!r) { fail(file, key + ' – konec věty nenalezen'); return h; }
    const old = p.slice(r[0], r[1]);
    if (AMT.test(p.slice(0, r[0]) + p.slice(r[1]))) { fail(file, key + ' – částka i mimo větu'); return h; }
    const np = p.slice(0, r[0]) + nt + p.slice(r[1]);
    h = h.replace(p, () => np);
    changes.push([file, key, short(old), short(nt)]);
  } else if (!(ps.length === 0 && h.includes(nt))) fail(file, key + ' odstavec ' + ps.length + '×');
  return h;
}

function doM2(h, file, l) {
  const nt = T_(l, 'M2', file);
  const ms = [...h.matchAll(/<li>((?:(?!<\/?li[\s>])[\s\S])*?)<\/li>/g)].filter(m => AMT.test(m[1]));
  if (ms.length === 1) {
    h = h.replace(ms[0][0], () => '<li>' + nt + '</li>');
    changes.push([file, 'M2', short(ms[0][1]), short(nt)]);
  } else if (!(ms.length === 0 && h.includes('<li>' + nt + '</li>'))) fail(file, 'M2 odrážka ' + ms.length + '×');
  return h;
}

const PLAN = [
  ...WHO.map(d => [d, doWho]),
  ...SYM.map(d => [d, (h, f, l) => doSentence(h, f, l, 'M1', /<p>(?:(?!<\/?p[\s>])[\s\S])*?<\/p>/g)]),
  ...DL.map(d => [d, doM2]),
  ...VANS.map(d => [d, (h, f, l) => doSentence(h, f, l, 'M3', /<p class="warning-box__title">[^<]*<\/p>\s*<p>[^<]*<\/p>/g)])
];

for (const [dir, fn] of PLAN) {
  const file = dir + '/index.html', p = path.join(ROOT, file), l = langOf(dir);
  if (!fs.existsSync(p)) { fail(file, 'soubor neexistuje'); continue; }
  const before = fs.readFileSync(p, 'utf8');
  let after;
  try { after = fn(before, file, l); } catch (e) { fail(file, 'výjimka ' + e.message); continue; }
  if (balance(before) !== balance(after)) fail(file, 'bilance tagů ' + balance(before) + ' → ' + balance(after));
  for (const b of ldBlocks(after)) { try { JSON.parse(b.inner.replace(/ /g, ' ')); } catch (e) { fail(file, 'JSON-LD neparsuje: ' + e.message); } }
  if (after !== before) { changedFiles++; report.push((CHECK ? 'změna   ' : 'zapsáno ') + file); if (!CHECK) fs.writeFileSync(p, after); }
  else report.push('beze změny ' + file);
}

/* scan of all index.html outside tools/ – what is left (after the changes, in check mode simulated) */
const planned = new Set(PLAN.map(([d]) => d + '/index.html'));
const files = execSync('git ls-files "*index.html"', { cwd: ROOT }).toString().trim().split('\n').filter(f => f && !f.startsWith('tools/'));
for (const f of files) {
  if (CHECK && planned.has(f)) continue;     // in check mode the planned files are not yet rewritten
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8'); let m; AMT_G.lastIndex = 0;
  while ((m = AMT_G.exec(s))) {
    const line = s.slice(0, m.index).split('\n').length;
    untouched.push(f + ':' + line + ' „' + short(s.slice(Math.max(0, m.index - 60), m.index + 30)) + '“' + (EXCEPT.includes(f) ? ' (výjimka – poplatek za kartu)' : ''));
    if (!EXCEPT.includes(f)) fail(f, 'zbývá částka na ř. ' + line);
  }
}

/* ── tools/i18n: segments / TM – exact old full texts with amounts → new texts (line-level string edit,
   no re-serialization: es-core.tr.es.json and _common.hu.json contain duplicate keys) ───────────────── */
const I18N_DIR = path.join(ROOT, 'tools/i18n');
const OLD_FAQ_EN = [
  'Companies can receive fines of up to €14,000. Drivers can face a roadside security deposit of up to €8,000 for the most serious violations — such as tampering with the tachograph.',
  'Companies can receive fines of up to €14,000. Drivers can face a roadside security deposit of up to €8,000 for the most serious violations.'
];
const OLD_FAQ = {
  de: 'Transportunternehmen können Bußgelder von bis zu 14.000 € erhalten. Fahrer können für die schwerwiegendsten Verstöße eine Sicherheitsleistung am Straßenrand von bis zu 8.000 € erwarten.',
  el: 'Οι εταιρείες ενδέχεται να τους επιβληθούν πρόστιμα έως και 14.000 €. Οι οδηγοί μπορούν να αντιμετωπίσουν επιτόπια εγγύηση έως και 8.000 € για τις πιο σοβαρές παραβάσεις.',
  es: 'Las empresas pueden recibir multas de hasta 14.000 €. Los conductores pueden tener que abonar un depósito de garantía en carretera de hasta 8.000 € por las infracciones más graves — como la manipulación del tacógrafo.',
  hu: 'A cégek akár 14 000 euró pénzbírságot is kaphatnak. A járművezetőkkel szemben a legsúlyosabb jogsértésekért akár 8 000 euró helyszíni biztosíték is előírható.',
  pl: 'Firmy mogą otrzymać kary w wysokości do 14 000 €. Kierowcom grozi kaucja drogowa w wysokości do 8 000 € za najpoważniejsze naruszenia.'
};
const OLD_M3 = {
  en: 'Fines differ — an EU roadside deposit can reach €8,000 for tampering, UK graduated fixed penalties run from about £50 to over £300 per offence.',
  es: 'Las multas varían: un depósito en carretera en la UE puede alcanzar los 8.000 € por manipulación, mientras que las sanciones fijas escalonadas del Reino Unido van desde unas 50 £ hasta más de 300 £ por infracción.'
};
const enc = x => JSON.stringify(x).slice(1, -1);
const PAIRS = [   // [old, new, whole-string?]
  ...OLD_FAQ_EN.map(o => [o, F.en.fines, true]),
  ...Object.entries(OLD_FAQ).map(([l, o]) => [o, F[l].fines, true]),
  ...Object.entries(OLD_M3).map(([l, o]) => [o, T[l].M3, false])
];
const i18nChanges = [], i18nLeft = [];
let i18nFiles = 0;
for (const f of fs.readdirSync(I18N_DIR).filter(f => f.endsWith('.json')).sort()) {
  const fp = path.join(I18N_DIR, f), before = fs.readFileSync(fp, 'utf8');
  let after = before;
  for (const [o, n, whole] of PAIRS) {
    const from = whole ? '"' + enc(o) + '"' : enc(o), to = whole ? '"' + enc(n) + '"' : enc(n);
    const c = count(after, from);
    if (c) { after = after.split(from).join(to); i18nChanges.push(f + ' · ' + c + '× „' + short(o) + '“ → „' + short(n) + '“'); }
  }
  try { JSON.parse(after); } catch (e) { fail('tools/i18n/' + f, 'JSON neparsuje: ' + e.message); continue; }
  if (after !== before) { i18nFiles++; if (!CHECK) fs.writeFileSync(fp, after); }
  const rx = /"((?:[^"\\]|\\.)*)"/g; let m;
  while ((m = rx.exec(after))) if (AMT.test(m[1])) i18nLeft.push(f + ' · ' + (/^\s*:/.test(after.slice(m.index + m[0].length)) ? 'klíč' : 'hodnota') + ' „' + short(m[1]) + '“');
}
report.push('tools/i18n: souborů se změnou ' + i18nFiles);

console.log(report.join('\n'));
console.log('\n## Změny (soubor × typ × staré → nové)');
for (const [f, t, o, n] of changes) console.log('- ' + f + ' · ' + t + ' · „' + o + '“ → „' + n + '“');
console.log('\n## tools/i18n – nahrazeno');
for (const c of i18nChanges) console.log('- ' + c);
console.log('\n## tools/i18n – ponecháno (fragmenty bez 1:1 protějšku, jiné stránky)');
for (const c of [...new Set(i18nLeft)]) console.log('- ' + c + ' (' + i18nLeft.filter(x => x === c).length + '×)');
console.log('\n## Nezměněné výskyty (HTML)');
for (const u of untouched) console.log('- ' + u);
console.log('\nSouborů se změnou: ' + changedFiles + ' · změn: ' + changes.length + ' · tools/i18n souborů: ' + i18nFiles + ' · chyb: ' + errors + ' · režim: ' + (CHECK ? 'check' : 'write'));
process.exit(errors ? 1 : 0);
