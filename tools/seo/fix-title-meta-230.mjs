// 230 – tagra.app: návrat title/meta EN 34/41/83 na znění před bal. 121 (zero-loss pravidlo 121:
// CTR 2 týdny po sobě pod výchozí hodnotou) + nová meta description RO card-tahograf (bez změny title).
// Použití: node tools/seo/fix-title-meta-230.mjs [root] [--check]
// Každá náhrada = přesný řetězec v kontextu (<title>, meta name=description, og:title, og:description, JSON-LD "description").
// Stav: starý text na všech místech → přepíše; nový text na všech místech → přeskočí (idempotentní);
// cokoli jiného (smíšené / ani jedno) → CHYBA drift, nezapíše se NIC.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=process.argv.slice(2).find(a=>!a.startsWith('--'))||'.';const check=process.argv.includes('--check');
const R=JSON.parse(fs.readFileSync(path.join(here,'replacements-230.json'),'utf8'));
const errs=[];const out=[];let nFiles=0,nRepl=0,nSkip=0;
const ctx=(kind,s)=>{ // vrací seznam kontextových řetězců pro daný druh
  if(kind==='title')return ['<title>'+s+'</title>','<meta content="'+s+'" property="og:title"/>'];
  if(kind==='meta')return ['<meta content="'+s+'" name="description"/>','<meta content="'+s+'" property="og:description"/>'];
  if(kind==='jsonld')return ['"description": "'+s+'"','"description":"'+s+'"'];
};
for(const r of R){
  const f=path.join(root,r.url.replace(/^\//,''),'index.html');
  if(!fs.existsSync(f)){errs.push('CHYBÍ '+f);continue;}
  let h=fs.readFileSync(f,'utf8');const orig=h;let bad=false;
  for(const kind of ['title','meta','jsonld']){
    const e=r[kind];if(!e)continue;
    const o=e.old_html??e.old, n=e.new_html??e.new;
    const cO=ctx(kind,o).map(c=>h.split(c).length-1), cN=ctx(kind,n).map(c=>h.split(c).length-1);
    const sO=cO.reduce((a,b)=>a+b,0), sN=cN.reduce((a,b)=>a+b,0);
    const need=kind==='jsonld'?1:2;
    if(sO===need&&sN===0){ctx(kind,o).forEach((c,i)=>{if(cO[i])h=h.split(c).join(ctx(kind,n)[i]);});nRepl+=need;}
    else if(sN===need&&sO===0){nSkip++;}
    else{errs.push(`${r.url}: ${kind} drift (starý ${sO}×, nový ${sN}×, čekáno ${need})`);bad=true;}
  }
  if(bad||h===orig)continue;
  out.push([f,h]);nFiles++;
}
if(errs.length){console.error(errs.join('\n'));process.exit(1);}
if(!check)for(const [f,h] of out)fs.writeFileSync(f,h);
console.log((check?'[check] ':'')+'souborů:',nFiles,'· náhrad:',nRepl,'· už hotovo:',nSkip);
