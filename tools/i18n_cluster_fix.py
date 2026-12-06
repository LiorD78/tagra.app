#!/usr/bin/env python3
"""
Po `i18n.py apply` srovná pro jeden článek celý jazykový cluster:
  - hreflang alternates (všechny existující jazykové verze + x-default),
  - jazykový přepínač .nav-lang-menu (odkazy na ekvivalentní stránky, active u vlastního jazyka).

i18n.py zná jen 5 jazyků (de/pl/el/hu/es) a při apply by z clusteru vypustil nl/fr/it/ro.
Tenhle skript bere pravdu ze slugmapy + z existujících souborů.

  python3 tools/i18n_cluster_fix.py <page_id>
"""
import json, os, sys
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SLUGMAP = json.load(open(os.path.join(ROOT, 'i18n', 'slugmap.json'), encoding='utf-8'))
ORDER = ['en', 'de', 'pl', 'nl', 'fr', 'it', 'es', 'hu', 'ro', 'el']
NATIVE = {'en': 'English', 'de': 'Deutsch', 'pl': 'Polski', 'nl': 'Nederlands', 'fr': 'Français',
          'it': 'Italiano', 'es': 'Español', 'hu': 'Magyar', 'ro': 'Română', 'el': 'Ελληνικά'}
LANG_HOME = {'en': '/', 'de': '/de/ratgeber/', 'pl': '/pl/poradnik/', 'nl': '/nl/artikelen/',
             'fr': '/fr/articles/', 'it': '/it/articoli/', 'es': '/es/', 'hu': '/hu/cikkek/',
             'ro': '/ro/articole/', 'el': '/el/arthra/'}
EXTERNAL = [('cs', 'Čeština', 'https://www.tdt.cz/'), ('sk', 'Slovenčina', 'https://www.tdt.sk/')]


def fpath(slug):
    return os.path.join(ROOT, slug, 'index.html')


def main(pid):
    sm = SLUGMAP[pid]
    have = [l for l in ORDER if l in sm and os.path.exists(fpath(sm[l]))]
    url = {l: f"/{sm[l].strip('/')}/" for l in have}
    for lang in have:
        f = fpath(sm[lang])
        raw = open(f, encoding='utf-8').read()
        doc = BeautifulSoup(raw, 'lxml')
        # hreflang
        for t in doc.find_all('link', rel='alternate'):
            if t.get('hreflang'):
                t.decompose()
        for l in have + ['x-default']:
            t = doc.new_tag('link', rel='alternate', href='https://tagra.app' + url['en' if l == 'x-default' else l])
            t['hreflang'] = l
            doc.head.append(t)
        # jazykový přepínač
        summ = doc.select_one('.nav-lang summary')
        if summ:
            lab = lang.upper()
            summ.string = lab
            summ['aria-label'] = f'Language: {lab}'
        menu = doc.select_one('.nav-lang-menu')
        if menu:
            for a in menu.find_all('a'):
                a.decompose()
            for l in ORDER:
                a = doc.new_tag('a', href=url.get(l, LANG_HOME[l]))
                a['hreflang'] = l
                a.string = NATIVE[l]
                if l == lang:
                    a['class'] = 'active'
                    a['aria-current'] = 'page'
                menu.append(a)
            for code, native, href in EXTERNAL:
                a = doc.new_tag('a', href=href, target='_blank', rel='noopener')
                a['hreflang'] = code
                a.string = native
                menu.append(a)
        out = str(doc)
        if raw.lstrip().lower().startswith('<!doctype') and not out.lower().startswith('<!doctype'):
            out = '<!DOCTYPE html>\n' + out
        open(f, 'w', encoding='utf-8').write(out)
        print(f'  ✅ {lang}: /{sm[lang]}/  ({len(have)} jazyků v clusteru)')


if __name__ == '__main__':
    main(sys.argv[1])
