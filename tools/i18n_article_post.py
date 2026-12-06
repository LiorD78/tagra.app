#!/usr/bin/env python3
"""
Dočištění lokalizovaného článku po `i18n.py apply` (věci, které pipeline nepřekládá):
  - data-err / data-ok / data-try formuláře „pošli mi odkaz na PC“,
  - odkaz /legal-notice/ → lokální impressum,
  - shop.tagra.app → jazyková verze e-shopu,
  - interní odkazy /articles/X/ → jazyková verze podle hreflang EN stránky (pokud existuje),
  - sdílecí mailto: / wa.me odkazy (text v jazyce + lokální URL),
  - tip pro šéfa (mailto boss_tip) převzatý ze sesterské stránky.

  python3 tools/i18n_article_post.py <page_id> <lang> <name> <sibling_dir>
    name = krátký název chyby v jazyce (do sdíleného textu)
"""
import json, os, re, sys
from urllib.parse import quote
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SLUGMAP = json.load(open(os.path.join(ROOT, 'i18n', 'slugmap.json'), encoding='utf-8'))

L = {
    'de': {'legal': '/de/impressum/', 'try': '/de/testen/', 'fleet': 'https://tagra.app/de/fuhrpark/',
           'err': 'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut oder nutzen Sie das',
           'ok': 'Erledigt! Prüfen Sie Ihren Posteingang und öffnen Sie die E-Mail am PC, um TAGRA herunterzuladen.',
           'a': 'Hallo, mein Tachograph zeigt ‚{n}‘. Bedeutung und Vorgehen: {u} — Lösung für die ganze Flotte: {f}',
           'a_subj': 'Tachograph: {n}',
           'b': 'Hallo, mein Tachograph zeigt diese Meldung: {h}. Details und Vorgehen: {u}'},
    'pl': {'legal': '/pl/informacje-prawne/', 'try': '/pl/wyprobuj/', 'fleet': 'https://tagra.app/pl/dla-przewoznikow/',
           'err': 'Coś poszło nie tak. Proszę spróbować ponownie lub skorzystać z',
           'ok': 'Gotowe! Proszę sprawdzić skrzynkę i otworzyć e-mail na komputerze, aby pobrać TAGRA.',
           'a': 'Cześć, mój tachograf pokazuje „{n}”. Co to znaczy i co zrobić: {u} — Rozwiązanie dla całej floty: {f}',
           'a_subj': 'Tachograf – {n}',
           'b': 'Cześć, mój tachograf pokazuje ten komunikat: {h}. Szczegóły i co zrobić: {u}'},
}


def q(s):
    return quote(s, safe='')


def alt_of_en(en_path, lang):
    f = os.path.join(ROOT, en_path.strip('/'), 'index.html')
    if not os.path.exists(f):
        return None
    m = re.search(r'<link href="https://tagra\.app(/[^"]*)" hreflang="%s" rel="alternate"' % lang,
                  open(f, encoding='utf-8').read())
    return m.group(1) if m else None


def main(pid, lang, name, sibling):
    c = L[lang]
    path = SLUGMAP[pid][lang]
    f = os.path.join(ROOT, path, 'index.html')
    doc = BeautifulSoup(open(f, encoding='utf-8').read(), 'lxml')
    url = f'https://tagra.app/{path}/'
    h1 = doc.find('h1').get_text(' ', strip=True)
    sib = BeautifulSoup(open(os.path.join(ROOT, sibling, 'index.html'), encoding='utf-8').read(), 'lxml')
    boss = next((a['href'] for a in sib.find_all('a', href=True) if 'boss_tip' in a['href']), None)

    for el in doc.find_all(attrs={'data-err': True}):
        el['data-err'] = c['err']
    for el in doc.find_all(attrs={'data-ok': True}):
        el['data-ok'] = c['ok']
    for el in doc.find_all(attrs={'data-try': True}):
        el['data-try'] = re.sub(r'^/try/', c['try'], el['data-try'])

    n = 0
    for a in doc.find_all('a', href=True):
        h = a['href']
        if h == '/legal-notice/':
            a['href'] = c['legal']
        elif h.startswith('https://shop.tagra.app/') and not h.startswith(f'https://shop.tagra.app/{lang}/'):
            a['href'] = h.replace('https://shop.tagra.app/', f'https://shop.tagra.app/{lang}/', 1)
        elif h.startswith('/articles/') and h.rstrip('/') != '/articles':
            loc = alt_of_en(h.split('?')[0].split('#')[0], lang)
            if loc:
                a['href'] = loc
        elif h.startswith('mailto:') and 'boss_tip' in h:
            if boss:
                a['href'] = boss
        elif (h.startswith('mailto:') or h.startswith('https://wa.me/')) and 'share-' in h:
            src = re.search(r'src%3D(share-[a-z0-9-]+)', h).group(1)
            u = f'{url}?src={src}'
            if 'Fix%20it%20for%20the%20whole%20fleet' in h:
                body = c['a'].format(n=name, u=u, f=f"{c['fleet']}?src={src}")
                subj = c['a_subj'].format(n=name)
            else:
                body = c['b'].format(h=h1, u=u)
                subj = h1
            a['href'] = (f'mailto:?subject={q(subj)}&body={q(body)}' if h.startswith('mailto:')
                         else f'https://wa.me/?text={q(body)}')
            n += 1
    out = str(doc)
    if not out.lower().startswith('<!doctype'):
        out = '<!DOCTYPE html>\n' + out
    open(f, 'w', encoding='utf-8').write(out)
    print(f'  ✅ post {lang}: /{path}/  sdílecích odkazů {n}, boss_tip {"ano" if boss else "NE"}')


if __name__ == '__main__':
    main(*sys.argv[1:5])
