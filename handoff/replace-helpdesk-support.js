#!/usr/bin/env node
// #511 (truckmall-ops): helpdesk@ -> support@ na domene tagra.app (sitewide). Idempotentni.
// Retezce jsou skladane, aby skript sam neobsahoval hledane adresy (grep acceptance = 0).
// Pouziti: node handoff/replace-helpdesk-support.js [root] [--expect-files N --expect-hits M]
'use strict';
const fs = require('fs');
const path = require('path');

const DOM = '@' + 'tagra.app';
const FROM = 'helpdesk' + DOM;
const TO = 'support' + DOM;
const TDT = 'helpdesk' + '@' + 'tdt.cz';
const EXT = new Set(['.html', '.json', '.js', '.md', '.txt', '.xml']);
const SKIP = new Set(['.git', 'node_modules']);
const SELF = path.resolve(__filename);

const args = process.argv.slice(2);
const root = path.resolve(args.find(a => !a.startsWith('--') && !/^\d+$/.test(a)) || '.');
const opt = k => { const i = args.indexOf(k); return i >= 0 ? Number(args[i + 1]) : null; };
const expFiles = opt('--expect-files');
const expHits = opt('--expect-hits');

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.isFile() && EXT.has(path.extname(e.name).toLowerCase()) && path.resolve(p) !== SELF) out.push(p);
  }
  return out;
}
const count = (s, n) => s.split(n).length - 1;

const files = walk(root, []);
let filesHit = 0, hits = 0, tdtBefore = 0, supBefore = 0;
const changed = [];
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  tdtBefore += count(s, TDT);
  supBefore += count(s, TO);
  const c = count(s, FROM);
  if (!c) continue;
  filesHit++; hits += c;
  changed.push([f, s.split(FROM).join(TO)]);
}
console.log(`PRED: ${FROM} ${hits}x v ${filesHit} souborech; ${TO} ${supBefore}x; ${TDT} ${tdtBefore}x`);

if (hits === 0) { console.log('Nic k nahrazeni (idempotentni beh) - 0 zmen.'); process.exit(0); }
function within(actual, expected) { return expected == null || Math.abs(actual - expected) <= expected * 0.1; }
if (!within(filesHit, expFiles) || !within(hits, expHits)) {
  console.error(`ASSERT PRED SELHAL: ocekavano ${expHits}x / ${expFiles} souboru (+-10 %)`); process.exit(2);
}
for (const [f, s] of changed) fs.writeFileSync(f, s);

let after = 0, supAfter = 0, tdtAfter = 0;
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  after += count(s, FROM); supAfter += count(s, TO); tdtAfter += count(s, TDT);
}
console.log(`PO: ${FROM} ${after}x; ${TO} ${supAfter}x; ${TDT} ${tdtAfter}x`);
if (after !== 0) { console.error('ASSERT PO SELHAL: zbyvaji vyskyty'); process.exit(3); }
if (supAfter !== supBefore + hits) { console.error('ASSERT PO SELHAL: pocet support nesedi'); process.exit(3); }
if (tdtAfter !== tdtBefore) { console.error('ASSERT PO SELHAL: ' + TDT + ' se zmenil'); process.exit(3); }
console.log(`OK: ${filesHit} souboru, ${hits} nahrad.`);
