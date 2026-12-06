#!/usr/bin/env python3
"""
Srovná v sitemap.xml záznamy jednoho jazykového clusteru podle hreflang v EN stránce:
každá jazyková verze = vlastní <url> se všemi alternates + x-default. Ostatní záznamy nemění.

  python3 tools/sitemap_cluster.py <en_path> [<en_path> ...]     (např. articles/tacho-vu-internal-fault)
"""
import datetime, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SM = os.path.join(ROOT, 'sitemap.xml')
today = datetime.date.today().isoformat()


def cluster(en_path):
    h = open(os.path.join(ROOT, en_path.strip('/'), 'index.html'), encoding='utf-8').read()
    return re.findall(r'<link href="(https://tagra\.app/[^"]*)" hreflang="([a-z-]+)" rel="alternate"', h)


xml = open(SM, encoding='utf-8').read()
for en in sys.argv[1:]:
    alts = cluster(en)
    langs = [(u, l) for u, l in alts if l != 'x-default']
    xdef = next(u for u, l in alts if l == 'x-default')
    urls = {u for u, _ in langs}
    # odstraň stávající bloky clusteru
    def keep(m):
        loc = re.search(r'<loc>([^<]+)</loc>', m.group(0)).group(1)
        return '' if loc in urls else m.group(0)
    xml = re.sub(r'<url>.*?</url>\s*', keep, xml, flags=re.S)
    blocks = []
    for u, _ in langs:
        lines = [f'<url>\n    <loc>{u}</loc>']
        lines += [f'    <xhtml:link rel="alternate" hreflang="{l}" href="{v}"/>' for v, l in langs]
        lines += [f'    <xhtml:link rel="alternate" hreflang="x-default" href="{xdef}"/>',
                  f'    <lastmod>{today}</lastmod>\n  </url>\n']
        blocks.append('\n'.join(lines))
    xml = xml.replace('</urlset>', ''.join(blocks) + '</urlset>')
    print(f'  ✅ sitemap: {en} → {len(langs)} URL')
open(SM, 'w', encoding='utf-8').write(xml)
