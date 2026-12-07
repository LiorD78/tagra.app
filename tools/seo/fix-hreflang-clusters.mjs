// Doplní chybějící hreflang odkazy v rámci jazykových clusterů (stránky propojené hreflangem).
// Idempotentní: druhý běh nic nemění. Konflikty (2 URL pro 1 jazyk) = stop.
import fs from 'fs';import path from 'path';
const root=process.argv[2]||'.';const check=process.argv.includes('--check');
const walk=(d,acc)=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory()){if(!/^(node_modules|\.git|tools|netlify|i18n|try)$/.test(f.name))walk(p,acc);}else if(f.name==='index.html')acc.push(p);}return acc;};
const P={},F={},H={};const ORD=['en','de','pl','fr','it','es','nl','ro','el','hu','cs-CZ','sk-SK','x-default'];
const parse=h=>[...h.matchAll(/<link\b[^>]*hreflang[^>]*>/g)].map(m=>({tag:m[0],l:(m[0].match(/hreflang="([^"]*)"/)||[])[1],href:(m[0].match(/href="([^"]*)"/)||[])[1]}));
for(const f of walk(root,[])){const rel='/'+path.relative(root,f).split(path.sep).join('/').replace(/index\.html$/,'');const h=fs.readFileSync(f,'utf8');const hl=parse(h);if(hl.length){P[rel]=hl;F[rel]=f;H[rel]=h;}}
const loc=u=>u.replace('https://tagra.app','');
const par={};const find=x=>{par[x]??=x;return par[x]===x?x:(par[x]=find(par[x]));};
for(const [r,hl] of Object.entries(P))for(const {l,href} of hl)if(l!=='x-default'&&P[loc(href)])par[find(r)]=find(loc(href));
const C={};for(const r of Object.keys(P))(C[find(r)]??=[]).push(r);
let changed=0,added=0;const errs=[];
for(const mem of Object.values(C)){if(mem.length<2)continue;const full={};
 for(const r of mem)for(const {l,href} of P[r]){if(l==='x-default')continue;(full[l]??=new Set()).add(href);}
 for(const [l,s] of Object.entries(full))if(s.size>1)errs.push('KONFLIKT '+l+': '+[...s].join(' | '));
 if(errs.length)continue;
 for(const r of mem){const have=new Set(P[r].map(x=>x.l));const miss=Object.keys(full).filter(l=>!have.has(l)).sort((a,b)=>ORD.indexOf(a)-ORD.indexOf(b));if(!miss.length)continue;
  // vzor formátu z první hreflang značky stránky
  const sample=P[r].find(x=>x.l!=='x-default')||P[r][0];
  const mk=(l,href)=>sample.tag.replace(/hreflang="[^"]*"/,'hreflang="'+l+'"').replace(/href="[^"]*"/,'href="'+href+'"');
  const lastNonX=[...P[r]].reverse().find(x=>x.l!=='x-default')||P[r][P[r].length-1];
  const ins=miss.map(l=>mk(l,[...full[l]][0])).join('\n');
  let h=H[r];const i=h.indexOf(lastNonX.tag);if(i<0){errs.push('NENALEZENO '+r);continue;}
  h=h.slice(0,i+lastNonX.tag.length)+'\n'+ins+h.slice(i+lastNonX.tag.length);
  if(!check)fs.writeFileSync(F[r],h);changed++;added+=miss.length;}}
if(errs.length){console.error(errs.join('\n'));process.exit(1);}
console.log((check?'[check] ':'')+'souborů:',changed,'· doplněno hreflang:',added);

// ── 2. sitemap.xml: doplnit xhtml:link podle HTML (tagra.app URL + cizí URL, které už sitemap jinde obsahuje; nic se nemaže) ──
{
  const sp=path.join(root,'sitemap.xml');let s=fs.readFileSync(sp,'utf8');let sAdded=0;
  const html={};for(const f of walk(root,[])){const rel='/'+path.relative(root,f).split(path.sep).join('/').replace(/index\.html$/,'');const hl=parse(fs.readFileSync(f,'utf8'));if(hl.length)html['https://tagra.app'+rel]=hl;}
  s=s.replace(/<url>([\s\S]*?)<\/url>/g,(blk,inner)=>{const loc=(inner.match(/<loc>([^<]+)<\/loc>/)||[])[1];const hl=html[loc];if(!hl||!/xhtml:link/.test(inner))return blk;
    const have=new Set([...inner.matchAll(/hreflang="([^"]+)"/g)].map(m=>m[1]));
    const miss=hl.filter(x=>!have.has(x.l)&&(x.href.startsWith('https://tagra.app')||s.includes('href="'+x.href+'"'))).sort((a,b)=>ORD.indexOf(a.l)-ORD.indexOf(b.l));if(!miss.length)return blk;
    const xd=inner.match(/\n(\s*)<xhtml:link rel="alternate" hreflang="x-default"[^>]*\/>/);const ind=(inner.match(/\n(\s*)<xhtml:link/)||[,'    '])[1];
    const lines=miss.map(x=>'\n'+ind+'<xhtml:link rel="alternate" hreflang="'+x.l+'" href="'+x.href+'"/>').join('');sAdded+=miss.length;
    const out=xd?inner.replace(xd[0],lines+xd[0]):inner.replace(/(<xhtml:link[^>]*\/>)(?![\s\S]*<xhtml:link)/,'$1'+lines);return '<url>'+out+'</url>';});
  if(!check&&sAdded)fs.writeFileSync(sp,s);console.log((check?'[check] ':'')+'sitemap.xml doplněno:',sAdded);
}
