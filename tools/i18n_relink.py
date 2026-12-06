#!/usr/bin/env python3
"""
Plošné přepojení interních odkazů v jedné jazykové verzi webu: každý odkaz na EN stránku
(href="/…/") se nahradí jazykovou verzí, pokud ji EN stránka uvádí v hreflang.
Mění jen hodnoty href (regex na surovém HTML), jinak soubor nepřeformátuje.
Jazykový přepínač (.nav-lang-menu) a odkazy s hreflang="en" se nemění.

  python3 tools/i18n_relink.py <lang> [--dry]
"""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lang = sys.argv[1]
dry = '--dry' in sys.argv
cache = {}


def alt(path):
    if path in cache:
        return cache[path]
    f = os.path.join(ROOT, path.strip('/'), 'index.html') if path.strip('/') else os.path.join(ROOT, 'index.html')
    res = None
    if os.path.exists(f):
        m = re.search(r'<link href="https://tagra\.app(/[^"]*)" hreflang="%s" rel="alternate"' % lang,
                      open(f, encoding='utf-8').read())
        res = m.group(1) if m else None
    cache[path] = res
    return res


LANGS = 'de|pl|fr|it|es|nl|hu|ro|el|cz|sk'
total = 0
for f in glob.glob(os.path.join(ROOT, lang, '**', 'index.html'), recursive=True):
    raw = open(f, encoding='utf-8').read()
    # vynech jazykový přepínač
    menu = re.search(r'<div class="nav-lang-menu".*?</div>', raw, re.S)
    span = menu.span() if menu else (0, 0)
    n = 0

    def rep(m):
        global n
        if span[0] <= m.start() < span[1]:
            return m.group(0)
        tag = m.group(0)
        if 'hreflang="en"' in tag:
            return tag
        href = m.group(2)
        body = href.split('?')[0].split('#')[0]
        if re.match(r'^/(%s)(/|$)' % LANGS, body) or not body.startswith('/') or body.startswith('//'):
            return tag
        loc = alt(body)
        if not loc or loc == body:
            return tag
        n += 1
        return m.group(1) + loc + href[len(body):] + m.group(3)

    new = re.sub(r'(<a\b[^>]*?\bhref=")([^"]+)("[^>]*>)', rep, raw)
    if n:
        total += n
        print(f'  {os.path.relpath(f, ROOT)}: {n}')
        if not dry:
            open(f, 'w', encoding='utf-8').write(new)
print(f'celkem přepojeno {total} odkazů ({lang}){" [dry]" if dry else ""}')
