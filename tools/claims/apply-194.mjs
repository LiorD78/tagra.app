// 194 – tagra.app: lead věta stránek pro kontrolní orgány FR/RO/HU + HU řidiči (bal. 167 položka 4)
// node apply-194.mjs <repo> [--write]   (bez --write = check)
import fs from 'node:fs'; import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const repo = process.argv[2]; const write = process.argv.includes('--write');
const pairs = JSON.parse(fs.readFileSync(path.join(here,'pairs-194.json'),'utf8'));
const cnt=(s,x)=>s.split(x).length-1; let err=0, changed=0, done=0;
for (const p of pairs) {
  const f = path.join(repo,p.file); let t = fs.readFileSync(f,'utf8');
  const nOld=cnt(t,p.old), nNew=cnt(t,p.new);
  if (nOld===0 && nNew===p.count) { done++; console.log('UZ APLIKOVANO',p.file); continue; }
  if (nOld!==p.count) { err++; console.log('CHYBA',p.file,'old',nOld,'!=',p.count); continue; }
  const tags=s=>['<p','</p>','<strong','</strong>','<div','</div>','<a ','</a>'].map(x=>cnt(s,x)).join(',');
  const t2=t.split(p.old).join(p.new);
  if (tags(t)!==tags(t2)) { err++; console.log('CHYBA bilance',p.file); continue; }
  const ld=s=>[...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>{JSON.parse(m[1]);return 1}).length;
  if (ld(t)!==ld(t2)) { err++; console.log('CHYBA JSON-LD',p.file); continue; }
  changed++; console.log('OK',p.file); if (write) fs.writeFileSync(f,t2);
}
console.log(`souhrn: zmeny ${changed}, uz ${done}, chyby ${err}, rezim ${write?'write':'check'}`);
process.exit(err?1:0);
