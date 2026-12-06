#!/usr/bin/env python3
"""Úkol 198: sestaví lokalizované verze stránek (merge → apply → cluster → post).

  python3 tools/i18n_build_198.py <page_id>[,<page_id>] <lang> [<lang> ...]
Sesterská stránka pro post = jazyková verze EN článku o chybě 41 (stejná šablona).
"""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SIB_EN = 'articles/tachograph-error-41-card-fault'


def run(*a):
    r = subprocess.run(['python3', *a], capture_output=True, text=True)
    if r.returncode or 'NESOULAD' in r.stdout:
        sys.exit(r.stdout + r.stderr)
    return r.stdout.strip()


def sibling(lang):
    h = open(os.path.join(SIB_EN, 'index.html'), encoding='utf-8').read()
    return re.search(r'<link href="https://tagra\.app/([^"]*)" hreflang="%s" rel="alternate"' % lang, h).group(1)


pids = sys.argv[1].split(',')
langs = sys.argv[2:]
for pid in pids:
    for l in langs:
        m = run('tools/i18n.py', 'merge', pid, l)
        if 'nepřeložených' in m:
            print(m)
        run('tools/i18n.py', 'apply', pid, l)
    run('tools/i18n_cluster_fix.py', pid)
    for l in langs:
        print(run('tools/i18n_article_post.py', pid, l, sibling(l)))
