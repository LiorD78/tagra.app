// gen160.mjs – bal. 160 (truckmall-ops): blok „Dvě cesty“ (+ na /fleet/ modul „Náklady na 3 roky“) do tagra.app.
// Použití (v kořeni repa tagra.app): node gen160.mjs [--check]   (--check = jen kontrola, nic nezapisuje)
// Idempotentní: blok je mezi <!-- tp160:start --> a <!-- tp160:end -->; opakovaný běh ho jen přepíše.
// HU se nevkládá (pravidlo Rukon – jen po dohodě s Liborem). CZ/SK (try/cz, try/sk) se nevkládá.
import fs from 'node:fs';
const T = JSON.parse(fs.readFileSync(new URL('./texty-160.json', import.meta.url), 'utf8'));
const SHOP = 'https://shop.tagra.app';
const P = { // lang: [try, fleet, shop prefix]
  en:['try/index.html','fleet/index.html',''],
  de:['de/testen/index.html','de/fuhrpark/index.html','/de'],
  pl:['pl/wyprobuj/index.html','pl/dla-przewoznikow/index.html','/pl'],
  fr:['fr/essai-gratuit/index.html','fr/entreprises/index.html','/fr'],
  it:['it/prova-gratuita/index.html','it/per-aziende/index.html','/it'],
  es:['es/prueba-gratis/index.html','es/empresas/index.html','/es'],
  nl:['nl/gratis-proefversie/index.html','nl/voor-transportbedrijven/index.html','/nl'],
  ro:['ro/incercare-gratuita/index.html','ro/pentru-firme/index.html','/ro'],
  el:['el/dokimi/index.html','el/stolos/index.html',''] // řecký shop neexistuje → EN shop
};
// Ceny EUR bez DPH = assets/js/tagra-prices.js (2026-11-07): licence + 2 × roční licenční poplatek
const COST = [['cost_trucker',49,19],['cost_t6',549,99],['cost_max',749,149]];
const SEP = {en:',',de:'.',pl:' ',fr:' ',it:'.',es:'.',nl:'.',ro:'.',el:'.'};
const eur = (l,n) => { const s=String(n).replace(/\B(?=(\d{3})+(?!\d))/g, SEP[l]); return l==='en'?'€'+s:(l==='nl'?'€ '+s:s+' €'); };
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const CSS = `<style>.tp160{padding:56px 0;background:linear-gradient(180deg,#f5f9fc 0%,#eaf3f8 35%,#dcecf6 70%,#eef5f9 100%)}.tp160 .tp160-w{max-width:1080px;margin:0 auto;padding:0 16px}.tp160-ey{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#134a8e;text-align:center;margin:0 0 6px}.tp160 h2{font-size:36px;font-weight:800;line-height:1.15;color:#0b2c4a;text-align:center;margin:0 0 28px}.tp160-g{display:grid;grid-template-columns:1fr 1fr;gap:20px}.tp160-c{background:#fff;border-radius:16px;padding:24px;box-shadow:0 1px 3px rgba(11,44,74,.08);display:flex;flex-direction:column}.tp160-c h3{font-size:20px;font-weight:800;color:#0b2c4a;margin:0 0 8px}.tp160-c p{margin:0 0 12px;color:#3a3a3c;line-height:1.5}.tp160-pr{font-weight:700;color:#0b2c4a}.tp160-b{margin-top:auto;display:inline-block;text-align:center;padding:12px 20px;border-radius:12px;font-weight:700;text-decoration:none}.tp160-b--a{background:#fff;color:#134a8e;border:2px solid #134a8e}.tp160-b--b{background:#5C820F;color:#fff}.tp160-t{width:100%;border-collapse:collapse;background:#fff;border-radius:16px;overflow:hidden;margin:0 0 12px}.tp160-t th,.tp160-t td{padding:12px 16px;text-align:left;border-bottom:1px solid #eaf3f8}.tp160-t th{color:#0b2c4a;font-size:14px}.tp160-t td small{display:block;color:#6e6e73;font-size:13px}.tp160-t td:last-child{font-weight:800;color:#0b2c4a;white-space:nowrap}.tp160-lead,.tp160-sub,.tp160-note{text-align:center;max-width:720px;margin:0 auto 16px;color:#3a3a3c}.tp160-note{font-size:13px;color:#6e6e73}.tp160-cost{margin-top:48px}@media(max-width:720px){.tp160-g{grid-template-columns:1fr}.tp160 h2{font-size:28px}}</style>`;
function block(l, kind) {
  const t = T[l], [tryP,,sp] = P[l];
  const aHref = kind==='try' ? '#trialForm' : '/'+tryP.replace(/index\.html$/,'')+'#trialForm';
  const bHref = SHOP + sp + '/software-device-bundles/';
  const pc = c => `onclick="window.gtag&&gtag('event','path_choice',{choice:'${c}',page_type:'${kind}'})"`;
  let h = `<!-- tp160:start (bal. 160, dvě cesty${kind==='fleet'?' + náklady 3 roky':''}) -->\n${CSS}\n<section class="tp160" aria-label="${esc(t.paths_h2)}"><div class="tp160-w">\n<p class="tp160-ey">${esc(t.paths_eyebrow)}</p><h2>${esc(t.paths_h2)}</h2>\n<div class="tp160-g">\n`;
  h += `<div class="tp160-c"><h3>${esc(t.a_title)}</h3><p>${esc(t.a_text)}</p><a class="tp160-b tp160-b--a" href="${aHref}" ${pc('have_files')}>${esc(t.a_btn)}</a></div>\n`;
  h += `<div class="tp160-c"><h3>${esc(t.b_title)}</h3><p>${esc(t.b_text)}</p><p class="tp160-pr">${esc(t.b_price)}</p><a class="tp160-b tp160-b--b" href="${bHref}" data-cta="two-paths-b" ${pc('no_device')}>${esc(t.b_btn)}</a></div>\n</div>\n`;
  if (kind==='fleet') {
    h += `<div class="tp160-cost"><p class="tp160-ey">${esc(t.cost_eyebrow)}</p><h2>${esc(t.cost_h2)}</h2><p class="tp160-lead">${esc(t.cost_lead)}</p>\n<table class="tp160-t"><thead><tr><th>${esc(t.cost_col_plan)}</th><th>${esc(t.cost_col_total)}</th></tr></thead><tbody>\n`;
    for (const [k,lic,fee] of COST) h += `<tr><td>${esc(t[k])}<small>${eur(l,lic)} + 2 × ${eur(l,fee)} (${esc(t.cost_calc)})</small></td><td>${eur(l,lic+2*fee)}</td></tr>\n`;
    h += `</tbody></table><p class="tp160-sub">${esc(t.cost_sub)}</p><p class="tp160-note">${esc(t.cost_note)}</p></div>\n`;
  }
  return h + `</div></section>\n<!-- tp160:end -->\n`;
}
const check = process.argv.includes('--check'); let n = 0, err = 0;
for (const l of Object.keys(P)) for (const kind of ['try','fleet']) {
  const f = P[l][kind==='try'?0:1];
  if (!fs.existsSync(f)) { console.log('CHYBA chybí', f); err++; continue; }
  let s = fs.readFileSync(f,'utf8');
  if (!new RegExp(`<html[^>]*lang="${l}"`).test(s)) { console.log('CHYBA lang', f); err++; continue; }
  s = s.replace(/<!-- tp160:start[\s\S]*?<!-- tp160:end -->\n/,'');
  let i;
  if (kind==='try') { const a='<div class="tms-slot" id="mobileSendSlot">'; if (s.split(a).length!==2||!s.includes('id="trialForm"')) { console.log('CHYBA kotva', f); err++; continue; } i=s.indexOf(a); }
  else { const j=s.indexOf('id="tagra-shop"'); i = j<0?-1:s.indexOf('<section', j+1); /* 3. 12. osobní Claude: 7 jazykových verzí nemá za #tagra-shop šedý pás „vyzkoušejte" – blok jde před první další sekci (EN/ES = šedý pás, ostatní = FAQ) */ if (i<0) { console.log('CHYBA kotva', f); err++; continue; } }
  const out = s.slice(0,i) + block(l,kind) + s.slice(i);
  if (!check) fs.writeFileSync(f,out); n++; console.log('OK', f);
}
console.log(`${check?'KONTROLA':'ZAPSÁNO'} ${n}/18, chyb ${err}`); process.exit(err?1:0);
