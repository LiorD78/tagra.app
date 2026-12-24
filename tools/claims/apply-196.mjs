// 196 – tagra.app: odkaz na ceník ze stránek pro řidiče pod cenovou tabulkou TRUCKER, 9 jazyků, HU ne (bal. 167 položka 2)
// + zjevná oprava mezery „Pytania?<a“ (PL) a „Ερωτήσεις;<a“ (EL) v témže odstavci.
// node apply-196.mjs <repo> [--write]   (bez --write = check)
import fs from 'node:fs'; import path from 'node:path';
const repo = process.argv[2]; const write = process.argv.includes('--write');
const texts = JSON.parse(fs.readFileSync(path.join(repo,'tools/claims/texts.json'),'utf8'));
const slug = JSON.parse(fs.readFileSync(path.join(repo,'i18n/slugmap.json'),'utf8')).pricing;
const PAGES={en:'driver',de:'de/fahrer',pl:'pl/dla-kierowcow',nl:'nl/voor-chauffeurs',fr:'fr/conducteurs',it:'it/per-autisti',es:'es/conductores',ro:'ro/pentru-conducatori',el:'el/odigoi'};
const Q='<p style="font-size:15px;color:var(--text2)">';
const FIX={pl:['Pytania?<a href="tel:','Pytania? <a href="tel:'],el:['Ερωτήσεις;<a href="tel:','Ερωτήσεις; <a href="tel:']};
const cnt=(s,x)=>s.split(x).length-1; let err=0, changed=0, done=0;
for (const [lang,pg] of Object.entries(PAGES)) {
  const f=path.join(repo,pg,'index.html'); let t=fs.readFileSync(f,'utf8'); const t0=t;
  const link=`<p style="font-size:15px;margin-bottom:8px"><a href="/${slug[lang]}/">${texts[lang].p_link} →</a></p>\n`;
  if (!texts[lang].p_link||!slug[lang]) { err++; console.log('CHYBA text/slug',lang); continue; }
  if (cnt(t,'<!-- /tsel:driver -->')!==1) { err++; console.log('CHYBA tsel',pg); continue; }
  if (cnt(t,link)===1) { done++; console.log('UZ APLIKOVANO',pg); continue; }
  if (cnt(t,`${texts[lang].p_link} →</a>`)!==0) { err++; console.log('CHYBA odkaz na ceník už je',pg); continue; }
  // cílový odstavec = první Q, za kterým do 40 znaků následuje tel: a který leží za cenovou tabulkou (za /tsel:driver)
  const base=t.indexOf('<!-- /tsel:driver -->'); let i=t.indexOf(Q,base);
  if (i<0 || !t.slice(i,i+Q.length+40).includes('href="tel:') || cnt(t.slice(base),Q)<1) { err++; console.log('CHYBA kotva',pg); continue; }
  t=t.slice(0,i)+link+t.slice(i);
  if (FIX[lang]) { const [o,n]=FIX[lang]; if (cnt(t,o)!==1) { err++; console.log('CHYBA fix',pg,cnt(t,o)); continue; } t=t.replace(o,n); }
  if (cnt(t,'<p')!==cnt(t0,'<p')+1 || cnt(t,'</p>')!==cnt(t0,'</p>')+1 || cnt(t,'<a ')!==cnt(t0,'<a ')+1) { err++; console.log('CHYBA bilance',pg); continue; }
  changed++; console.log('OK',pg); if (write) fs.writeFileSync(f,t);
}
console.log(`souhrn: zmeny ${changed}, uz ${done}, chyby ${err}, rezim ${write?'write':'check'}`);
process.exit(err?1:0);
