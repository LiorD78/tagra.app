#!/usr/bin/env node
/* Balíček 126 (issue truckmall-ops#491, 30. 11. 2026) – konverze po zkušebce, generátor webové části.

   Zdroj textů: tools/i18n/conversion-126.json (= truckmall-ops brain/fronta/soubory/2026-11-30-126/texty-126.json,
   10 jazyků, překlad crew GPT → kontrola Gemini). Texty se používají 1:1, nic se tu nepřekládá.

   Co skript dělá (idempotentně; --check = jen kontrola, exit 1 když je něco zastaralé):
     1. Podklady pro schválení nákupu  /<fleet-page>/approval/   (noindex, chrome privacy stránky jazyka)
        – ?k=tagra1|tagra2|tagra4|tagra6|tagramax → doporučená licence (assets/js/tagra-approval.js),
          bez parametru statický výpis všech licencí z assets/js/tagra-prices.js; dodavatel doslova z impressum stránky jazyka.
     2. Děkovací stránka ankety „Proč jste nekoupili?“  /<try-page>/feedback/   (noindex)
     3. Stránka zkušebky (/try/ a jazykové varianty): věta o formátech + o datech v PC + o AI asistentovi
        DOSLOVA z homepage jazyka (bod E balíčku) mezi značkami <!-- c126:facts --> … <!-- /c126:facts -->.
     4. Texty bloku „Co platíte“ a odkazu na podklady do tools/i18n/tagra-selector.json
        (blok samotný generuje tools/tagra-selector.mjs).
     5. netlify/lib/tagra-email/conversion-126.json – data pro e-maily (texty, věty z homepage, URL, ceny ze snapshotu
        tagra-prices.js – --check hlídá, že snapshot odpovídá aktuálním cenám).

   Spuštění:  node tools/conversion-126.mjs          (zapíše)
              node tools/conversion-126.mjs --check  (exit 1, když je cokoliv zastaralé) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, LANGS as SEL, loadPrices, money, esc } from './tagra-selector.mjs';

const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/i18n/conversion-126.json'), 'utf8'));
const SELTXT_FILE = path.join(ROOT, 'tools/i18n/tagra-selector.json');

/* jazyk → stránky (adresáře bez lomítek). email = kód jazyka v e-mailových šablonách (el → gr) */
export const L126 = {
  en: { home: '',   try: 'try',                    fleet: 'fleet',                     privacy: 'privacy',                    legal: 'legal-notice',            email: 'en' },
  de: { home: 'de', try: 'de/testen',              fleet: 'de/fuhrpark',               privacy: 'de/datenschutz',             legal: 'de/impressum',            email: 'de' },
  pl: { home: 'pl', try: 'pl/wyprobuj',            fleet: 'pl/dla-przewoznikow',       privacy: 'pl/polityka-prywatnosci',    legal: 'pl/informacje-prawne',    email: 'pl' },
  nl: { home: 'nl', try: 'nl/gratis-proefversie',  fleet: 'nl/voor-transportbedrijven', privacy: 'nl/privacy',                legal: 'nl/juridische-informatie', email: 'nl' },
  fr: { home: 'fr', try: 'fr/essai-gratuit',       fleet: 'fr/entreprises',            privacy: 'fr/confidentialite',         legal: 'fr/mentions-legales',     email: 'fr' },
  it: { home: 'it', try: 'it/prova-gratuita',      fleet: 'it/per-aziende',            privacy: 'it/privacy',                 legal: 'it/note-legali',          email: 'it' },
  es: { home: 'es', try: 'es/prueba-gratis',       fleet: 'es/empresas',               privacy: 'es/privacidad',              legal: 'es/aviso-legal',          email: 'es' },
  el: { home: 'el', try: 'el/dokimi',              fleet: 'el/stolos',                 privacy: 'el/aporrito',                legal: 'el/nomikes-plirofories',  email: 'gr' },
  hu: { home: 'hu', try: 'hu/ingyenes-probaverzio', fleet: 'hu/fuvarozoknak',          privacy: 'hu/adatvedelmi-tajekoztato', legal: 'hu/impresszum',           email: 'hu' },
  ro: { home: 'ro', try: 'ro/incercare-gratuita',  fleet: 'ro/pentru-firme',           privacy: 'ro/confidentialitate',       legal: 'ro/informatii-juridice',  email: 'ro' },
};
const SITE = 'https://tagra.app';
export const approvalPath = (l) => `/${L126[l].fleet}/approval/`;
export const thanksPath = (l) => `/${L126[l].try}/feedback/`;
/* licence key v URL (?k=) ← tier id v tagra-prices.js */
export const K_OF = { t1: 'tagra1', t2: 'tagra2', t4: 'tagra4', t6: 'tagra6', max: 'tagramax' };
/* jazyková verze shopu = stejná jako odkazy fleet selectoru (statický generátor c.shop ∪ runtime SHOPL v tagra-selector.js) */
const SHOPL = { de: '/de', pl: '/pl', es: '/es', it: '/it', fr: '/fr', nl: '/nl', ro: '/ro' };
export const shopLang = (l) => (SEL[l] && SEL[l].shop) || SHOPL[l] || '';

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const pageFile = (dir) => path.join(dir, 'index.html');

/* ── bod E: věty z homepage (doslova, včetně vnitřního HTML) ─────────────────────────────── */
export function homeFacts(l) {
  const src = read(pageFile(L126[l].home));
  const bc = [...src.matchAll(/<p class="bc-text">([\s\S]*?)<\/p>/g)].map((m) => m[1]);
  if (bc.length !== 6) throw new Error(`${l}: homepage má ${bc.length} bc-text odstavců (čekáno 6)`);
  const formats = bc[1], data = bc[4];
  if (!formats.includes('.DDD')) throw new Error(`${l}: věta o formátech neobsahuje .DDD`);
  const note = /<p class="t3ai__note">[\s\S]*?<span>([\s\S]*?)<\/span>/.exec(src);
  if (!note) throw new Error(`${l}: chybí t3ai__note`);
  const ai = /^[\s\S]*?\.(?=\s)/.exec(note[1])[0];   /* první věta poznámky pod AI asistentem */
  return { formats, data, ai, full: formats.includes('.C1B') && formats.includes('.V1B') && formats.includes('ESM') };
}

/* ── dodavatel: doslova z impressum stránky jazyka ─────────────────────────────────────── */
export function supplier(l) {
  const src = read(pageFile(L126[l].legal));
  const box = /<div class="legal-box">\s*<p>([\s\S]*?)<\/p>/.exec(src);
  const ids = /<p>([^\n<]*<strong>27381269<\/strong>)<br\/>\s*([^\n<]*<strong>CZ27381269<\/strong>)/.exec(src);
  if (!box || !ids) throw new Error(`${l}: impressum – nenalezen dodavatel / IČO+DIČ`);
  return { address: box[1].trim(), ico: ids[1].trim(), dic: ids[2].trim() };
}

/* ── chrome z privacy stránky jazyka ─────────────────────────────────────────────────── */
function chrome(l, { title, desc, url, body, style, scripts }) {
  let s = read(pageFile(L126[l].privacy));
  const self = `${SITE}/${L126[l].privacy}/`;
  s = s.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta content="[^"]*" name="description"\/>/, `<meta content="${esc(desc)}" name="description"/>`)
    .replace('<meta content="index,follow" name="robots"/>', '<meta content="noindex,follow" name="robots"/>')
    .replace(`<link href="${self}" rel="canonical"/>`, `<link href="${SITE}${url}" rel="canonical"/>`)
    .replace(/<link href="[^"]*" hreflang="[^"]*" rel="alternate"\/>/g, '')
    .replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="${esc(title)}" property="og:title"/>`)
    .replace(/<meta content="[^"]*" property="og:description"\/>/, `<meta content="${esc(desc)}" property="og:description"/>`)
    .replace(`<meta content="${self}" property="og:url"/>`, `<meta content="${SITE}${url}" property="og:url"/>`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, '')
    .replace(/\n{3,}/g, '\n\n');
  if (!s.includes('noindex,follow') || !s.includes(`${SITE}${url}" rel="canonical"`)) throw new Error(`${l}: head privacy stránky nečekaný`);
  s = s.replace('</head>', `<style>${style}</style>\n</head>`);
  /* přepínač jazyků: privacy stránka jazyka → stejná nová stránka jazyka */
  const target = url.includes('/approval/') ? approvalPath : thanksPath;
  s = s.replace(/<div class="nav-lang-menu" role="menu">[\s\S]*?<\/div>/, (m) => {
    for (const k of Object.keys(L126)) m = m.split(`href="/${L126[k].privacy}/"`).join(`href="${target(k)}"`);
    return m;
  });
  const a = s.indexOf('<!-- HERO -->') >= 0 ? s.indexOf('<!-- HERO -->') : s.indexOf('<section id="main-content"');
  const z = s.indexOf('<footer class="site-footer"');
  if (a < 0 || z < a) throw new Error(`${l}: privacy stránka – nenalezen obsah`);
  s = s.slice(0, a) + body + '\n' + s.slice(z);
  if (scripts) s = s.replace('</body>', `${scripts}\n</body>`);
  return s;
}

const PAGE_CSS = `
.c126-hero .container{max-width:820px}
.c126-hero h1.hero-h2{margin:0 auto;font-size:clamp(30px,5vw,46px);line-height:1.15;text-transform:none}
.c126-lead{font-size:19px;color:var(--text2);max-width:640px;margin:12px auto 0}
.c126 [hidden]{display:none!important}
.c126 .legal-box p+p{margin-top:8px}
.c126 .c126-lbl{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--green-brand)}
.c126 .c126-name{font-size:28px;font-weight:800;color:var(--text-strong);line-height:1.2}
.c126 table td strong{color:var(--text-strong)}
.c126 tr.is-on td{background:#eef6e0}
.c126-acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px!important}
.c126-acts .btn-prefs{display:inline-block;text-decoration:none!important;color:#fff!important}
.c126-acts .c126-print{background:#fff;color:var(--blue-mid)!important;border:2px solid var(--blue-mid)}
@media print{
  .site-nav,.site-footer,.skip-link,#scroll-progress,.c126-acts,#tmx-consent,.tmx-consent,[class*="consent"]{display:none!important}
  body{background:#fff!important}
  .band{padding:12px 0!important}
  .band--hero{padding-top:0!important}
  .c126 a{text-decoration:none}
}`;

export function approvalPage(l, P) {
  const t = T[l], c = SEL[l], sup = supplier(l), S = JSON.parse(read('tools/i18n/tagra-selector.json'))[l];
  const caps = [S.f_cap1, S.f_cap2, S.f_cap4, S.f_cap6, S.f_capmax];
  const shop = P.shop + shopLang(l);
  const rows = P.tiers.map((x, i) => `<tr data-k="${K_OF[x.id]}"><td><strong>${esc(x.name)}</strong><br/>${esc(caps[i])}</td>` +
    `<td>${esc(money(c, x.price))}</td><td>${esc(money(c, x.fee))}</td></tr>`).join('\n');
  const body = `<!-- HERO -->
<!-- Balíček 126 (truckmall-ops#491): podklady pro schválení nákupu. Generuje tools/conversion-126.mjs – needitovat ručně. -->
<section id="main-content" class="band band--hero c126-hero">
<div class="container">
<h1 class="hero-h2">${esc(t.colleague_h1)}</h1>
<p class="c126-lead">${esc(t.colleague_intro)}</p>
</div>
</section>
<section class="band">
<div class="container">
<div class="legal c126" id="c126" data-fmt="${esc(c.fmt)}" data-dec="${esc(c.dec)}" data-shop="${esc(shop)}">
<div class="legal-box c126-reco" id="c126-reco" hidden="">
<p class="c126-lbl">${esc(t.colleague_reco)}</p>
<p class="c126-name" id="c126-name"></p>
<p>${esc(t.colleague_price)}: <strong id="c126-price"></strong></p>
<p>${esc(t.colleague_fee)}: <strong id="c126-fee"></strong></p>
</div>
<table id="c126-all">
<thead><tr><th>${esc(t.colleague_reco)}</th><th>${esc(t.colleague_price)}</th><th>${esc(t.colleague_fee)}</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
<p>${esc(t.colleague_vat)}</p>
<h3>${esc(t.colleague_supplier)}</h3>
<div class="legal-box">
<p>${sup.address}</p>
<p>${sup.ico}<br/>
${sup.dic}</p>
</div>
<p>${esc(t.colleague_payment)}</p>
<p class="c126-acts"><a class="btn-prefs c126-cta" id="c126-cta" href="${esc(shop + '/')}"${shopLang(l) ? '' : ' hreflang="en"'}>${esc(t.colleague_cta)}</a> <button class="btn-prefs c126-print" type="button" onclick="window.print()">${esc(t.colleague_print)}</button></p>
</div>
</div>
</section>`;
  return chrome(l, {
    title: t.colleague_title, desc: t.colleague_intro, url: approvalPath(l), body, style: PAGE_CSS,
    scripts: `<script defer="" src="/assets/js/tagra-prices.js?v=20261124"></script><script defer="" src="/assets/js/tagra-approval.js?v=20261130a"></script>`,
  });
}

export function thanksPage(l) {
  const t = T[l];
  const text = esc(t.thanks_text).replace('sales@tagra.app', '<a href="mailto:sales@tagra.app">sales@tagra.app</a>');
  const body = `<!-- HERO -->
<!-- Balíček 126 (truckmall-ops#491): poděkování za odpověď v anketě „Proč jste nekoupili?“ (funkce trial-why). Generuje tools/conversion-126.mjs. -->
<section id="main-content" class="band band--hero c126-hero">
<div class="container">
<h1 class="hero-h2">${esc(t.thanks_h1)}</h1>
<p class="c126-lead">${text}</p>
<p class="c126-acts" style="justify-content:center"><a class="btn-prefs" href="/${L126[l].home ? L126[l].home + '/' : ''}">${esc(t.thanks_cta)}</a></p>
</div>
</section>`;
  return chrome(l, { title: t.thanks_title, desc: t.thanks_h1, url: thanksPath(l), body, style: PAGE_CSS });
}

/* ── bod E na stránce zkušebky ───────────────────────────────────────────────────────── */
export function tryFacts(l) {
  const f = homeFacts(l);
  /* homepage bez úplného výčtu formátů (.DDD, .C1B, .V1B, ESM) → věta o formátech se vynechá (zadání #491, bod E) */
  return `<!-- c126:facts -->\n${f.full ? `<p class="try-help try-facts" style="margin-top:14px">${f.formats}</p>\n` : ''}` +
    `<p class="try-help try-facts" style="margin-top:10px">${f.data} ${f.ai}</p>\n<!-- /c126:facts -->`;
}
function injectTry(src, block) {
  if (src.includes('<!-- c126:facts -->')) return src.replace(/<!-- c126:facts -->[\s\S]*?<!-- \/c126:facts -->/, block);
  const i = src.indexOf('</ul>', src.indexOf('<ul class="try-bullets">'));
  if (i < 0) throw new Error('try page: chybí try-bullets');
  return src.slice(0, i + 5) + '\n' + block + src.slice(i + 5);
}

/* ── texty pro selector ──────────────────────────────────────────────────────────────── */
const SEL_KEYS = ['pay_title', 'pay_first_year', 'pay_fee', 'pay_covers', 'pay_unpaid', 'pay_pc', 'colleague_link', 'colleague_h1'];
function selectorTexts() {
  const I = JSON.parse(fs.readFileSync(SELTXT_FILE, 'utf8'));
  for (const l of Object.keys(L126)) for (const k of SEL_KEYS) I[l][k] = T[l][k];
  return '{\n' + Object.entries(I).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n';   /* stejný formát jako dosud: 1 řádek = 1 jazyk */
}

/* ── data pro e-maily ────────────────────────────────────────────────────────────────── */
function emailData(P) {
  const out = {
    _meta: 'Generuje tools/conversion-126.mjs (balíček 126, truckmall-ops#491) – needitovat ručně. Texty = tools/i18n/conversion-126.json 1:1, věty facts = doslova z homepage jazyka, ceny = snapshot assets/js/tagra-prices.js.',
    site: SITE, shop: P.shop,
    tiers: P.tiers.map((x) => ({ id: x.id, k: K_OF[x.id], name: x.name, band: x.band, price: x.price, fee: x.fee, path: x.path })),
    langs: {},
  };
  for (const [l, c] of Object.entries(L126)) {
    const f = homeFacts(l);
    out.langs[c.email] = {
      site_lang: l, fmt: SEL[l].fmt, dec: SEL[l].dec,
      selector_url: `${SITE}/${c.fleet}/#tagra-selector`,
      approval_url: `${SITE}${approvalPath(l)}`,
      thanks_url: `${SITE}${thanksPath(l)}`,
      shop: P.shop + shopLang(l),
      facts: { formats: f.full ? f.formats : '', data: f.data, ai: f.ai },
      t: T[l],
    };
  }
  return JSON.stringify(out, null, 1) + '\n';
}

export function main(check = false) {
  const P = loadPrices(), stale = [];
  const put = (rel, content) => {
    const file = path.join(ROOT, rel);
    const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (cur === content) return;
    stale.push(rel);
    if (!check) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, content); }
  };
  put('tools/i18n/tagra-selector.json', selectorTexts());
  for (const l of Object.keys(L126)) {
    put(`${L126[l].fleet}/approval/index.html`, approvalPage(l, P));
    put(`${L126[l].try}/feedback/index.html`, thanksPage(l));
    const tf = `${L126[l].try}/index.html`;
    put(tf, injectTry(read(tf), tryFacts(l)));
  }
  put('netlify/lib/tagra-email/conversion-126.json', emailData(P));
  const partial = Object.keys(L126).filter((l) => !homeFacts(l).full);
  if (partial.length) console.log(`pozn.: homepage bez úplného výčtu formátů (.C1B/.V1B/ESM): ${partial.join(', ')} – věta o formátech vynechána`);
  console.log((check ? 'out of date: ' : 'updated: ') + (stale.join(', ') || 'nothing'));
  return check && stale.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.includes('--check'));
}
