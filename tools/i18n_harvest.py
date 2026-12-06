#!/usr/bin/env python3
"""
Sklizeň glosáře z už přeložených stránek: pro každou EN stránku, která má v hreflang
jazykovou verzi <lang>, projde obě stránky stejným walkem jako i18n.py a pokud mají
shodnou posloupnost segmentů (stejná šablona), spáruje EN → <lang> segment po segmentu.

Výsledek: tools/i18n/_harvest.<lang>.json   (i18n.py load_dict ho načte pod _common)
Konflikty (stejný EN text, různé překlady) vyhrává nejčastější varianta.

  python3 tools/i18n_harvest.py <lang> [<lang> ...]
"""
import collections, difflib, glob, json, os, re, sys
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import i18n  # noqa: E402  (walk)

EN_PAGES = [os.path.dirname(p) for p in glob.glob(os.path.join(ROOT, 'articles', '*', 'index.html'))]
EN_PAGES += [os.path.join(ROOT, d) for d in ('', 'try', 'pricing', 'fleet', 'drivers', 'faq', 'how-it-works',
                                             'for-whom', 'authorities', 'contact', 'integrations', 'manuals',
                                             'articles', 'digital-tachograph-software', 'legal-notice', 'privacy',
                                             'thank-you')]


def segs(path):
    f = os.path.join(path, 'index.html')
    if not os.path.exists(f):
        return None, None
    h = open(f, encoding='utf-8').read()
    doc = BeautifulSoup(h, 'lxml')
    return [(k, v) for k, _, _, v in i18n.walk(doc)], h


def harvest(lang):
    votes = collections.defaultdict(collections.Counter)
    ok = bad = 0
    for p in EN_PAGES:
        en, h = segs(p)
        if not en:
            continue
        m = re.search(r'<link href="https://tagra\.app/([^"]*)" hreflang="%s" rel="alternate"' % lang, h)
        if not m:
            continue
        lo, _ = segs(os.path.join(ROOT, m.group(1).strip('/')))
        if not lo:
            continue
        if [k for k, _ in en] == [k for k, _ in lo]:
            ok += 1
            for (_, e), (_, t) in zip(en, lo):
                votes[e][t] += 1
            continue
        # jiná délka: kotvy = segmenty shodné v obou jazycích (značky, názvy jazyků, kódy);
        # mezery mezi kotvami se stejným počtem a stejnými druhy segmentů spárujeme 1:1
        bad += 1
        sm = difflib.SequenceMatcher(None, [v for _, v in en], [v for _, v in lo], autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == 'replace' and i2 - i1 == j2 - j1 and \
                    [k for k, _ in en[i1:i2]] == [k for k, _ in lo[j1:j2]]:
                for (_, e), (_, t) in zip(en[i1:i2], lo[j1:j2]):
                    votes[e][t] += 1
    out = {e: c.most_common(1)[0][0] for e, c in votes.items()}
    dst = os.path.join(ROOT, 'tools', 'i18n', f'_harvest.{lang}.json')
    json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
    print(f'  {lang}: {ok} spárovaných stránek, {bad} zarovnáno přes kotvy, {len(out)} hesel → {os.path.relpath(dst, ROOT)}')


if __name__ == '__main__':
    for l in sys.argv[1:]:
        harvest(l)
