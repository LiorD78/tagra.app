// 205 – zkrácení <title> a meta description (Google utne title > ~60, meta > ~160 znaků).
// Použití: node tools/seo/fix-title-meta-205.mjs [root] [--check]
// Idempotentní: stránka už s novým textem = přeskočit. Jiný než starý i nový text = CHYBA (drift) → nic se nezapíše.
// og:title / twitter:title / og:description / twitter:description se mění jen tam, kde se rovnají původnímu textu.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=process.argv.slice(2).find(a=>!a.startsWith('--'))||'.';const check=process.argv.includes('--check');
const R=JSON.parse(fs.readFileSync(path.join(here,'replacements-205.json'),'utf8'));
const dec=s=>s.replace(/&quot;/g,'"').replace(/&#0*39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,d)=>String.fromCodePoint(+d)).replace(/&amp;/g,'&');
// porovnání tolerantní k NBSP a vícenásobným mezerám
const NB=String.fromCharCode(160);const norm=s=>s.split(NB).join(' ').replace(/\s+/g,' ').trim();
const encT=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const encA=s=>encT(s).replace(/"/g,'&quot;');
const errs=[];const out=[];let nFiles=0,nTags=0,nSkip=0;
for(const r of R){
  const f=path.join(root,r.url.replace(/^\//,''),'index.html');
  if(!fs.existsSync(f)){errs.push('CHYBÍ '+f);continue;}
  let h=fs.readFileSync(f,'utf8');const orig=h;
  const tM=[...h.matchAll(/<title>([\s\S]*?)<\/title>/g)];
  const metas=p=>[...h.matchAll(/<meta\b[^>]*>/g)].map(m=>m[0]).filter(t=>new RegExp(`(?:name|property)="${p}"`).test(t)).map(t=>[t,(t.match(/content="([^"]*)"/)||[])[1]]);
  const dM=metas('description');
  if(tM.length!==1){errs.push(`${r.url}: <title> ${tM.length}×`);continue;}
  if(dM.length!==1||dM[0][1]===undefined){errs.push(`${r.url}: meta description ${dM.length}×`);continue;}
  const fix=(kind,cur,oldT,newT)=>{ // vrací 'skip' | 'do' | chyba
    const c=norm(dec(cur));if(c===norm(newT))return 'skip';if(c===norm(oldT))return 'do';
    errs.push(`${r.url}: ${kind} drift – živě „${c}“`);return 'err';};
  let bad=false;
  const social=(props,oldT,newT)=>{for(const p of props){
    for(const [t,c] of metas(p)){if(c!==undefined&&norm(dec(c))===norm(oldT)){h=h.replace(t,t.replace('content="'+c+'"','content="'+encA(newT)+'"'));nTags++;}}}};
  if(r.title){const st=fix('title',tM[0][1],r.title.old,r.title.new);if(st==='err')bad=true;else if(st==='do'){h=h.replace(tM[0][0],'<title>'+encT(r.title.new)+'</title>');nTags++;social(['og:title','twitter:title'],r.title.old,r.title.new);}else nSkip++;}
  if(r.meta){const st=fix('meta',dM[0][1],r.meta.old,r.meta.new);if(st==='err')bad=true;else if(st==='do'){h=h.replace(dM[0][0],dM[0][0].replace('content="'+dM[0][1]+'"','content="'+encA(r.meta.new)+'"'));nTags++;social(['og:description','twitter:description'],r.meta.old,r.meta.new);}else nSkip++;}
  if(bad||h===orig)continue;
  out.push([f,h]);nFiles++;
}
if(errs.length){console.error(errs.join('\n'));process.exit(1);}
if(!check)for(const [f,h] of out)fs.writeFileSync(f,h);
console.log((check?'[check] ':'')+'souborů:',nFiles,'· změněných značek:',nTags,'· už hotovo:',nSkip);
