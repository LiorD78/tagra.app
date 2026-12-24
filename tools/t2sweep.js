// TRUCKER 2 přímo z tagra.app (Libor 10. 12. 2026): odkaz v řádku „TRUCKER 2“ na stránkách pro řidiče rovnou do shopu
// a pod každé tlačítko „Get TRUCKER“ v článcích (br-buy) řádek s TRUCKER 2. Idempotentní (data-t2="1").
const fs=require('fs'),cp=require('child_process');
const root=process.argv[2]||'.';process.chdir(root);
const LANGS=['de','el','es','fr','hu','it','nl','pl','ro'];
const DRV={en:'driver/index.html',de:'de/fahrer/index.html',el:'el/odigoi/index.html',es:'es/conductores/index.html',fr:'fr/conducteurs/index.html',hu:'hu/soforoknek/index.html',it:'it/per-autisti/index.html',nl:'nl/voor-chauffeurs/index.html',pl:'pl/dla-kierowcow/index.html',ro:'ro/pentru-conducatori/index.html'};
const shopT2=l=>'https://shop.tagra.app/'+(l==='en'?'':l+'/')+'tagra-trucker-2/';
const T2={};let changed=[],stats={drv:0,br:0};
for(const [l,f] of Object.entries(DRV)){
  let s=fs.readFileSync(f,'utf8');
  const m=s.match(/<p class="tsel-t2line">([\s\S]*?)<\/p>/);if(!m)throw new Error('t2line chybi '+f);
  T2[l]=m[1].replace('<a href="#tagra-trucker-selector">','<a href="'+shopT2(l)+'" rel="noopener" data-cta="buy-t2">');
  if(m[1].includes('#tagra-trucker-selector')){s=s.replace(m[0],'<p class="tsel-t2line">'+T2[l]+'</p>');fs.writeFileSync(f,s);changed.push(f);stats.drv++;}
  if(!T2[l].includes(shopT2(l)))throw new Error('t2 link '+l);
}
const files=cp.execSync("git ls-files '*.html'").toString().split('\n').filter(f=>f&&!f.startsWith('tools/')&&!f.startsWith('try/email-preview'));
const re=/(<a class="cta-btn br-buy"[^>]*href="https:\/\/shop\.tagra\.app\/(?:[a-z]{2}\/)?tagra-trucker\/"[^>]*>[^<]*<\/a>)(?!\s*<p class="br-t2")/g;
for(const f of files){
  let s=fs.readFileSync(f,'utf8');if(!s.includes('br-buy'))continue;
  const seg=f.split('/')[0];const l=LANGS.includes(seg)?seg:'en';
  let n=0;s=s.replace(re,(all,a)=>{n++;return a+'\n<p class="br-t2" data-t2="1" style="margin:10px 0 0;font-size:14px;line-height:1.45">'+T2[l].replace('<a href=','<a style="color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px" href=')+'</p>';});
  if(n){fs.writeFileSync(f,s);changed.push(f);stats.br+=n;}
}
console.log(JSON.stringify({stats,files:changed.length}));
fs.writeFileSync('/tmp/t2sweep-changed.txt',changed.join('\n'));
