// 195 – tagra.app: odkaz na ceník v patičce (sloupec Produkt) 9 jazyků, HU ne (bal. 167 položka 1)
// node apply-195.mjs <repo> [--write]   (bez --write = check)
// Text odkazu = tools/claims/texts.json p_link, cíl = i18n/slugmap.json pricing.
// Vkládá <li> za FAQ a před <li> s TAGRA Shop v prvním sloupci patičky; stránky bez odkazu na shop (privacy/try cz+sk) a HU vynechá.
import fs from 'node:fs'; import path from 'node:path';
const repo = process.argv[2]; const write = process.argv.includes('--write');
const texts = JSON.parse(fs.readFileSync(path.join(repo,'tools/claims/texts.json'),'utf8'));
const slug = JSON.parse(fs.readFileSync(path.join(repo,'i18n/slugmap.json'),'utf8')).pricing;
const LANGS=['de','pl','fr','it','es','nl','ro','el'];
const EXPECT={en:43,de:42,el:42,es:42,fr:42,it:42,nl:42,pl:42,ro:42}; // stav main @21f579be (+35 stránek z bal. 198, ověřeno: vše nově přidané soubory)
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(['node_modules','.git','tools','netlify','assets'].includes(e.name)?[]:walk(path.join(d,e.name))):(e.name==='index.html'?[path.join(d,e.name)]:[]));
const cnt=(s,x)=>s.split(x).length-1;
const RE=/(<footer class="site-footer"[\s\S]*?<div class="footer-col">\s*<h2 class="footer-col-title">[^<]*<\/h2>\s*<ul[^>]*>)([\s\S]*?)(<\/ul>)/;
const stat={}; let err=0, changed=0, done=0, skip=0;
for (const f of walk(repo)) {
  const rel=path.relative(repo,f); const top=rel.split(path.sep)[0];
  const lang=LANGS.includes(top)?top:(top==='hu'?'hu':'en');
  if (lang==='hu') { skip++; continue; }
  const t=fs.readFileSync(f,'utf8'); const m=t.match(RE);
  if (!m) { skip++; continue; }
  const ul=m[2]; const shopIdx=ul.search(/<li><a href="https:\/\/shop\.tagra\.app\/[^"]*"[^>]*>TAGRA Shop<\/a><\/li>/);
  if (shopIdx<0) { skip++; continue; }
  const href=`/${slug[lang]}/`; const li=`<li><a href="${href}">${texts[lang].p_link}</a></li>`;
  if (!texts[lang].p_link || !slug[lang]) { err++; console.log('CHYBA text/slug',lang); continue; }
  stat[lang]=(stat[lang]||0)+1;
  if (ul.includes(li)) { done++; continue; }
  if (ul.includes(`href="${href}"`)) { err++; console.log('CHYBA jiný odkaz na ceník už je',rel); continue; }
  const nl = ul.slice(0,shopIdx).endsWith('\n') ? '\n' : '';
  const ul2 = ul.slice(0,shopIdx)+li+nl+ul.slice(shopIdx);
  const t2 = t.replace(RE,(_,a,b,c)=>a+ul2+c);
  if (cnt(t2,'<li')!==cnt(t,'<li')+1 || cnt(t2,'</li>')!==cnt(t,'</li>')+1 || cnt(t2,'<a ')!==cnt(t,'<a ')+1) { err++; console.log('CHYBA bilance',rel); continue; }
  changed++; if (write) fs.writeFileSync(f,t2);
}
for (const [l,n] of Object.entries(EXPECT)) if ((stat[l]||0)!==n) { err++; console.log('CHYBA počet',l,stat[l]||0,'!=',n); }
console.log('per jazyk',JSON.stringify(stat));
console.log(`souhrn: zmeny ${changed}, uz ${done}, preskoceno ${skip}, chyby ${err}, rezim ${write?'write':'check'}`);
process.exit(err?1:0);
