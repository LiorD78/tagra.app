#!/usr/bin/env node
/* tools/claims/apply-167.mjs
   Item 167/8: the tachograph obligation for vans over 2.5 t has applied since 1 July 2026.
   Texts written as an outlook ("from July 2026", "will apply", "Ready for vans from July 2026")
   are moved to the present/perfect tense in 10 languages (EN master + DE PL FR IT ES NL RO EL HU,
   crew GPT/Gemini/Grok >= 2:1). Includes item 5 (FAQ JSON-LD = visible text) and a few broken
   sentences found on the way (HU "-tól 1 July 2026", FR/NL/RO shifted cards, tú/du -> formal).
   Data: tools/claims/pairs-167.json
     html: {lang: {file: [{old, new, count}]}}  – count = occurrences when the pair is applied
           (pairs of one file are applied longest-old first)
     i18n: {file: n}  – the same pairs (file language + EN) applied to tools/i18n sources,
           JSON-escaped, keys and values, n = expected number of replacements
     i18n_dupes: {file: n} – keys that become identical after the change (later line removed)
   Usage: node tools/claims/apply-167.mjs --check   (dry run, exit 1 on any failed assertion)
          node tools/claims/apply-167.mjs --write
   Idempotent: a second --write changes nothing. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/claims/pairs-167.json'), 'utf8'));
const WRITE = process.argv.includes('--write');
const report = [];
let errors = 0, changedFiles = 0, replaced = 0;
const fail = (file, msg) => { errors++; report.push('CHYBA ' + file + ': ' + msg); };
const count = (h, s) => h.split(s).length - 1;
const tagBal = h => ['details', 'summary', 'p', 'li', 'ul', 'a', 'section', 'div', 'strong', 'script', 'h2', 'h3']
  .map(t => (h.match(new RegExp('<' + t + '(?=[\\s>])', 'g')) || []).length - count(h, '</' + t + '>')).join(',');

function ldCheck(file, h) {
  const rx = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g; let m, n = 0;
  while ((m = rx.exec(h))) { n++; try { JSON.parse(m[1]); } catch (e) { fail(file, 'JSON-LD neparsuje: ' + e.message); } }
  return n;
}
function save(file, before, after) {
  if (after !== before) { changedFiles++; report.push((WRITE ? 'zapsáno ' : 'změna   ') + file); if (WRITE) fs.writeFileSync(path.join(ROOT, file), after); }
}

/* all pairs per language (for the idempotence test and for tools/i18n) */
const ALL = {};
for (const [l, files] of Object.entries(D.html)) {
  const m = new Map();
  for (const ps of Object.values(files)) for (const z of ps) m.set(z.old, z.new);
  ALL[l] = [...m.entries()].sort((a, b) => b[0].length - a[0].length);
}

/* ── 1. HTML + llms.txt ─────────────────────────────────────────────── */
for (const [l, files] of Object.entries(D.html)) for (const [file, ps] of Object.entries(files)) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) { fail(file, 'soubor neexistuje'); continue; }
  const before = fs.readFileSync(p, 'utf8');
  let h = before;
  const sorted = [...ps].sort((a, b) => b.old.length - a.old.length);
  for (const z of sorted) {
    const c = count(h, z.old);
    if (c === z.count) { h = h.split(z.old).join(z.new); replaced += c; }
    else if (c === 0 && h.includes(z.new)) { /* already applied */ }
    else fail(file, 'výchozí text ' + c + '× (čekáno ' + z.count + '×): ' + z.old.slice(0, 70));
  }
  for (const [o] of ALL[l]) if (h.includes(o)) fail(file, 'po úpravě zůstal starý text: ' + o.slice(0, 70));
  if (file.endsWith('.html')) {
    if (tagBal(before) !== tagBal(h)) fail(file, 'bilance tagů se změnila');
    if (ldCheck(file, before) !== ldCheck(file, h)) fail(file, 'počet JSON-LD bloků se změnil');
  }
  save(file, before, h);
}

/* ── 2. tools/i18n sources (so a re-generation does not bring the old texts back) ── */
const esc = s => JSON.stringify(s).slice(1, -1);
for (const [file, expected] of Object.entries(D.i18n)) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) { fail(file, 'soubor neexistuje'); continue; }
  let l = path.basename(file).split('.').slice(-2, -1)[0]; if (l === 'gr') l = 'el';
  const pairs = [...(ALL[l] || []), ...(l === 'en' ? [] : ALL.en)].sort((a, b) => b[0].length - a[0].length);
  const before = fs.readFileSync(p, 'utf8');
  let h = before, n = 0;
  for (const [o, nw] of pairs) { const c = count(h, esc(o)); if (c) { h = h.split(esc(o)).join(esc(nw)); n += c; } }
  if (n !== 0 && n !== expected) fail(file, 'nahrazení ' + n + ' (čekáno ' + expected + ')');
  if (n === 0 && before.length && !pairs.some(([, nw]) => before.includes(esc(nw)))) fail(file, 'nic nenahrazeno a nové texty chybí');
  replaced += n;
  /* duplicate keys created by the change: keep the first line */
  const dup = D.i18n_dupes?.[file] || 0;
  if (dup) {
    const seen = new Set(); let removed = 0;
    h = h.split('\n').filter(line => {
      const m = line.match(/^\s*("(?:[^"\\]|\\.)*")\s*:/);
      if (!m || line.match(/^\s*/)[0].length !== 1) return true;
      if (seen.has(m[1])) { removed++; return false; }
      seen.add(m[1]); return true;
    }).join('\n').replace(/,(\s*\n\})\s*$/, '$1\n');
    if (n && removed !== dup) fail(file, 'odstraněno duplicitních klíčů ' + removed + ' (čekáno ' + dup + ')');
  }
  try { JSON.parse(h); } catch (e) { fail(file, 'JSON neparsuje: ' + e.message); }
  save(file, before, h);
}

console.log(report.join('\n'));
console.log('\nSouborů se změnou: ' + changedFiles + ' · nahrazení: ' + replaced + ' · chyb: ' + errors + ' · režim: ' + (WRITE ? 'write' : 'check'));
process.exit(errors ? 1 : 0);
