// #470 (1. 12. 2026): zvedne ?v= u nav.js a mobile-bridge.js ve všech HTML. Idempotentní, assertuje stav před i po.
// node handoff/ga4-lead-bridge-v.mjs
import fs from 'node:fs';
import path from 'node:path';
const V = '20261201a';
const RULES = [
  { re: /(\/assets\/js\/nav\.js\?v=)[0-9a-z]+/g, name: 'nav.js' },
  { re: /(\/assets\/js\/mobile-bridge\.js\?v=)[0-9a-z]+/g, name: 'mobile-bridge.js' },
];
function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const files = walk('.');
const cnt = Object.fromEntries(RULES.map((r) => [r.name, { files: 0, changed: 0 }]));
for (const f of files) {
  let s = fs.readFileSync(f, 'utf8'), o = s;
  for (const r of RULES) {
    if (s.match(r.re)) cnt[r.name].files++;
    s = s.replace(r.re, (m, a) => a + V);
  }
  if (s !== o) { fs.writeFileSync(f, s); for (const r of RULES) if (o.match(r.re)) cnt[r.name].changed++; }
  for (const r of RULES) { const left = (s.match(r.re) || []).filter((m) => !m.endsWith(V)); if (left.length) throw new Error(f + ': zbývá ' + left); }
}
console.log(JSON.stringify(cnt));
if (cnt['nav.js'].files < 380 || cnt['mobile-bridge.js'].files < 190) throw new Error('neočekávaný počet souborů');
