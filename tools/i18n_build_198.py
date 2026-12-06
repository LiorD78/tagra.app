#!/usr/bin/env python3
"""Úkol 198: sestaví lokalizované verze nových chybových článků (merge → apply → cluster → post)."""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
I = 'tools/i18n/'

pids = ['art-integrity', 'art-vu-fault']
for pid in pids:
    p = I + f'{pid}.tr.de.json'
    d = json.load(open(p, encoding='utf-8'))
    d['at an approved workshop.'] = '– in einer zugelassenen Werkstatt.'
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

NAME = {('art-vu-fault', 'de'): 'Interner Fehler der Fahrzeugeinheit (VU)',
        ('art-vu-fault', 'pl'): 'Błąd wewnętrzny jednostki pojazdowej (VU)',
        ('art-integrity', 'de'): 'Integritätsfehler gespeicherter Daten',
        ('art-integrity', 'pl'): 'Błąd integralności zapisanych danych'}
SIB = {'de': 'de/ratgeber/tachograph-fehler-41-kartenstoerung',
       'pl': 'pl/poradnik/tachograf-blad-41-awaria-karty'}
langs = sys.argv[1:] or ['de', 'pl']


def run(*a):
    r = subprocess.run(['python3', *a], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stdout + r.stderr)
    return r.stdout.strip()


for pid in pids:
    for l in langs:
        run('tools/i18n.py', 'merge', pid, l)
        run('tools/i18n.py', 'apply', pid, l)
    run('tools/i18n_cluster_fix.py', pid)
    for l in langs:
        print(run('tools/i18n_article_post.py', pid, l, NAME[(pid, l)], SIB[l]))
