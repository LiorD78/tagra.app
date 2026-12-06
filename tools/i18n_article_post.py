#!/usr/bin/env python3
"""
Dočištění lokalizovaného článku po `i18n.py apply` (věci, které pipeline nepřekládá).
Vzor se bere ze SESTERSKÉ stránky ve stejném jazyce (stejná šablona článku), takže
texty formuláře, tip pro šéfa, sdílecí texty i jazyk e-shopu jsou konzistentní s webem.

  - data-err / data-ok / data-try formuláře „pošli mi odkaz na PC“ (ze sestry),
  - interní EN odkazy (/legal-notice/, /try/, /fleet/, /articles/…) → jazyková verze podle hreflang EN stránky,
  - shop.tagra.app → jazyková verze e-shopu, pokud ji sestra používá (řečtina ne),
  - sdílecí mailto: / wa.me (text sestry, vyměněný nadpis, URL a src),
  - tip pro šéfa (mailto boss_tip) ze sestry.

  python3 tools/i18n_article_post.py <page_id> <lang> <sibling_dir>
"""
import json, os, re, sys
from urllib.parse import quote, unquote
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SLUGMAP = json.load(open(os.path.join(ROOT, 'i18n', 'slugmap.json'), encoding='utf-8'))


def alt_of_en(en_path, lang):
    f = os.path.join(ROOT, en_path.strip('/'), 'index.html') if en_path.strip('/') else os.path.join(ROOT, 'index.html')
    if not os.path.exists(f):
        return None
    m = re.search(r'<link href="https://tagra\.app(/[^"]*)" hreflang="%s" rel="alternate"' % lang,
                  open(f, encoding='utf-8').read())
    return m.group(1) if m else None


def load(path):
    return BeautifulSoup(open(os.path.join(ROOT, path.strip('/'), 'index.html'), encoding='utf-8').read(), 'lxml')


def main(pid, lang, sibling):
    path = SLUGMAP[pid][lang]
    f = os.path.join(ROOT, path, 'index.html')
    doc = load(path)
    sib = load(sibling)
    url = f'https://tagra.app/{path}/'
    sib_url = f'https://tagra.app/{sibling.strip("/")}/'
    h1 = doc.find('h1').get_text(' ', strip=True)
    sib_h1 = sib.find('h1').get_text(' ', strip=True)
    boss = next((a['href'] for a in sib.find_all('a', href=True) if 'boss_tip' in a['href']), None)
    sib_wa = next((unquote(a['href'].split('text=', 1)[1]) for a in sib.find_all('a', href=True)
                   if a['href'].startswith('https://wa.me/') and 'share-' in a['href']), None)
    sib_mail = next((a['href'] for a in sib.find_all('a', href=True)
                     if a['href'].startswith('mailto:') and 'share-' in a['href'] and 'boss_tip' not in a['href']), None)
    shop_pref = f'https://shop.tagra.app/{lang}/' if any(
        a['href'].startswith(f'https://shop.tagra.app/{lang}/') for a in sib.find_all('a', href=True)) else None

    def swap(txt, src):
        txt = txt.replace(sib_h1, h1).replace(sib_url, url)
        return re.sub(r'share-[a-z0-9-]+', src, txt)

    for attr in ('data-err', 'data-ok'):
        v = next((t[attr] for t in sib.find_all(attrs={attr: True})), None)
        if v:
            for el in doc.find_all(attrs={attr: True}):
                el[attr] = v
    tr = alt_of_en('/try/', lang)
    for el in doc.find_all(attrs={'data-try': True}):
        if tr:
            el['data-try'] = re.sub(r'^/try/', tr, el['data-try'])

    n = 0
    for a in doc.find_all('a', href=True):
        if a.find_parent(class_='nav-lang-menu'):
            continue
        h = a['href']
        if h.startswith('/') and not re.match(r'^/(%s)/' % lang, h):
            body = h.split('?')[0].split('#')[0]
            loc = alt_of_en(body, lang)
            if loc:
                a['href'] = loc + h[len(body):]
        elif h.startswith('https://shop.tagra.app/') and shop_pref and not h.startswith(shop_pref):
            a['href'] = h.replace('https://shop.tagra.app/', shop_pref, 1)
        elif h.startswith('mailto:') and 'boss_tip' in h:
            if boss:
                a['href'] = boss
        elif (h.startswith('mailto:') or h.startswith('https://wa.me/')) and 'share-' in h and sib_wa:
            src = re.search(r'(share-[a-z0-9-]+)', unquote(h)).group(1)
            body = swap(sib_wa, src)
            if h.startswith('mailto:'):
                subj = unquote(re.search(r'subject=([^&]*)', sib_mail).group(1)) if sib_mail else h1
                subj = swap(subj, src)
                a['href'] = f'mailto:?subject={quote(subj, safe="")}&body={quote(body, safe="")}'
            else:
                a['href'] = f'https://wa.me/?text={quote(body, safe="")}'
            n += 1
    out = str(doc)
    if not out.lower().startswith('<!doctype'):
        out = '<!DOCTYPE html>\n' + out
    open(f, 'w', encoding='utf-8').write(out)
    print(f'  ✅ post {lang}: /{path}/  sdílecích {n}, boss_tip {"ano" if boss else "NE"}, shop {shop_pref or "EN"}')


if __name__ == '__main__':
    main(*sys.argv[1:4])
