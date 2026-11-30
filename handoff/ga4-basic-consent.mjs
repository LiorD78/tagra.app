#!/usr/bin/env node
/* #470 (30. 11. 2026): přechod na Basic Consent Mode — gtag.js se načte až po souhlasu s analytikou.
   Deterministický a idempotentní: assertuje stav před i po. Spuštění: node handoff/ga4-basic-consent.mjs [--check] */
import fs from 'node:fs';
import path from 'node:path';
const ROOT = process.cwd(), CHECK = process.argv.includes('--check');
const TAG = '<script async="" src="https://www.googletagmanager.com/gtag/js?id=G-92253QFBNX"></script>\n';
const OLD = "for(var k in u){gtag('consent','update',u);break;}}catch(e){}})();";
const NEW_LOADER = "window.tmxLoadGtag=function(){if(window.tmxGaOn)return;window.tmxGaOn=true;try{var d=window.dataLayer,q=[],i;for(i=0;i<d.length;i++){if(!(d[i]&&d[i][0]==='event'))q.push(d[i]);}d.length=0;Array.prototype.push.apply(d,q);}catch(e){}var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-92253QFBNX';document.head.appendChild(s);};\n";
const NEW_UPDATE = "for(var k in u){gtag('consent','update',u);if(u.analytics_storage)window.tmxLoadGtag();break;}}catch(e){}})();";
const START = '(function(){try{var u={},s=JSON.parse(localStorage.getItem(\'tmx-consent-v2\')';
function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules' || e.name === 'tools') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
let changed = 0, already = 0, total = 0;
for (const f of walk(ROOT, [])) {
  let s = fs.readFileSync(f, 'utf8');
  if (!s.includes('tmx-consent-v2') || !s.includes('Consent Mode v2 defaults')) continue;
  total++;
  if (s.includes('window.tmxLoadGtag=')) { already++; continue; }
  const n1 = s.split(TAG).length - 1, n2 = s.split(OLD).length - 1, n3 = s.split(START).length - 1;
  if (n1 !== 1 || n2 !== 1 || n3 !== 1) throw new Error(`${f}: neočekávaný stav (tag ${n1}, update ${n2}, start ${n3})`);
  s = s.replace(TAG, '').replace(START, () => NEW_LOADER + START).replace(OLD, () => NEW_UPDATE);
  s = s.replace(/consent\.js\?v=20261123a/g, 'consent.js?v=20261130a').replace(/nav\.js\?v=20261125a/g, 'nav.js?v=20261130a').replace(/\/try\/try\.js\?v=20261123a/g, '/try/try.js?v=20261130a');
  if (s.includes('gtag/js?id=G-92253QFBNX"></script>\n<script>\n    gtag')) throw new Error(f + ': gtag.js tag zůstal');
  if (!CHECK) fs.writeFileSync(f, s);
  changed++;
}
console.log(JSON.stringify({ total, changed, already }));
const left = walk(ROOT, []).filter(f => /<script async="" src="https:\/\/www\.googletagmanager\.com\/gtag\/js/.test(fs.readFileSync(f, 'utf8')));
if (!CHECK && left.length) throw new Error('zbylo statické gtag.js: ' + left.length);
