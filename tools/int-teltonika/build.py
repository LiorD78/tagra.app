#!/usr/bin/env python3
"""Stránka „Teltonika TachoSync“ v 10 jazycích (vzor: integrations/dkv-live).

Spuštění z kořene repa:  python3 tools/int-teltonika/build.py
- texty: tools/int-teltonika/strings.json
- poskytovatelé: PROVIDERS níže. Mezinárodní = ve všech jazycích, místní jen v jazyce dané země.
  Uvádět jen firmy, které TachoSync zmiňují na vlastním webu (zdroj = odkaz).
- skript je opakovatelný: stránky přepíše, odkazy a sitemapu doplní jen jednou.
"""
import glob, html, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(ROOT)
T = json.load(open('tools/int-teltonika/strings.json', encoding='utf-8'))
BASE = {'en': 'integrations', 'de': 'de/schnittstellen', 'pl': 'pl/integracje', 'nl': 'nl/integraties',
        'fr': 'fr/integrations', 'it': 'it/integrazioni', 'es': 'es/integraciones', 'hu': 'hu/integraciok',
        'ro': 'ro/integrari', 'el': 'el/ensomatoseis'}
SLUG = 'teltonika-tachosync'
URL = {l: f'/{b}/{SLUG}/' for l, b in BASE.items()}
DKV = {l: f'/{b}/dkv-live/' for l, b in BASE.items()}
TODAY = '2026-12-18'
# (název, typ A = GPS monitoring / B = prodejce, trh, odkaz, jazyky)
PROVIDERS = [
    ('3Dtracking', 'A', None, 'https://3dtracking.com/en/remote-tachograph-download', list(BASE)),
    ('GPS Telematics', 'B', 'Lithuania', 'https://www.gpstelematics.eu/remote-tachograph-data-download-solution', ['en']),
    ('Conneqtech', 'A', 'Nederland', 'https://conneqtech.com/en/partners/teltonika-telematics/', ['nl']),
    ('Hadron / CarControl', 'A', 'Polska', 'https://sklephadron.pl/lokalizatory-samochodowe/7953-lokalizator-gpsgprs-teltonika-fmc150-do-monitorowania-pojazdow-z-tachoreader.html', ['pl']),
    ('Marcom', 'B', 'Italia', 'https://shop.marcomweb.it/en/shop-online/trackers/accessori-3/tachosync-remote-tachograph-data-download-solution-dettagli.html', ['it']),
    ('TodoElectrónica', 'B', 'España', 'https://www.todoelectronica.com/teltonika-tachosync-para-descarga-remota-de-tacografo-digital-p-120306.html', ['es']),
    ('LocalizareGratis.ro', 'A', 'România', 'https://localizaregratis.ro/ddd.html', ['ro']),
]


def rd(p): return open(p, encoding='utf-8', errors='surrogateescape', newline='').read()
def wr(p, s):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    open(p, 'w', encoding='utf-8', errors='surrogateescape', newline='').write(s)
def one(rx, s, fl=re.S):
    m = re.search(rx, s, fl); assert m, rx; return m
def esc(s): return html.escape(html.unescape(s), quote=True)
def mail(s): return re.sub(r'(?<![:>\w])((?:support|sales)@tagra\.app)', r'<a href="mailto:\1">\1</a>', s)


def main_html(l, dkv):
    t = T[l]; m = dkv[dkv.index('<main'):dkv.index('</main>')]
    eb = re.findall(r'<div class="eyebrow[^"]*"[^>]*>(.*?)</div>', m)      # 0 Integrace, 1 Co přináší, 2 Než začnete, 3 Program, 6 Návod
    h2 = re.findall(r'<h2[^>]*>(.*?)</h2>', m, re.S)                       # 1 Co potřebujete, 2 Krok za krokem
    fs = [x for x in re.findall(r'<section.*?</section>', m, re.S) if 'class="faq"' in x]; assert len(fs) == 1, l
    faq_eb = one(r'<div class="eyebrow[^"]*"[^>]*>([^<]*)</div>', fs[0]).group(1)
    faq_h2 = one(r'<h2[^>]*>([^<]*)</h2>', fs[0]).group(1)
    cta = one(r'<a class="btn-cta" href="[^"]+"[^>]*>.*?</a>', m).group(0)
    sub = one(r'<p class="anim-up" style="font-size:15px[^>]*>.*?</p>', m).group(0)
    help_ = [s for s in re.findall(r'<section.*?</section>', m, re.S) if 'mailto:support@tagra.app' in s and 'class="faq"' not in s]
    assert len(help_) == 1 and 'DKV' not in help_[0], l
    if l == 'es': faq_h2 = 'Preguntas frecuentes'
    if l == 'pl':  # web oslovuje na „ty“, stará stránka DKV místy „Państwo“
        h2[1] = 'Czego potrzebujesz'
        help_[0] = help_[0].replace('Potrzebują Państwo pomocy?', 'Potrzebujesz pomocy?').replace('po prostu chcą Państwo, aby', 'po prostu chcesz, aby')
    prov = [p for p in PROVIDERS if l in p[4]]
    size = {1: 's6', 2: 's4'}[len(prov)]
    cards = ''.join(f'''<div class="bc {size} anim-up">
<div class="eyebrow" style="color:var(--blue-mid)">{p[2] or t['pint']}</div>
<div class="bc-title" style="font-size:clamp(18px,5.4vw,24px);white-space:nowrap"><a href="{p[3]}" rel="nofollow noopener" target="_blank">{p[0]}</a></div>
<div class="bc-text">{t['ptype' + p[1]]}</div>
</div>
''' for p in prov)
    step = lambda n, body, d: f'''<div class="anim-up" style="display:flex;gap:24px;align-items:flex-start;transition-delay:{d}s">
<div class="snum">0{n}</div>
<div>
<div class="stit">{t[f's{n}t']}</div>
{body}
</div>
</div>
'''
    s3 = f'''<p style="margin-bottom:12px">{t['s3']}</p>
<ul style="margin-left:20px;color:var(--text-muted);font-size:16px;line-height:1.7">
''' + ''.join(f'<li>{t["s3" + c]}</li>\n' for c in 'abcdef') + f'''</ul>
<p style="margin-top:12px">{t['s3g']}</p>'''
    faq = ''.join(f'''<details>
<summary>{t[f'q{i}']}</summary>
<div class="faq-a">{mail(t[f'a{i}'])}</div>
</details>
''' for i in range(1, 8))
    return f'''<main id="main-content">
<!-- HERO -->
<section aria-label="Teltonika TachoSync" class="band band--hero">
<div class="container">
<div class="eyebrow anim-up">{eb[0]}</div>
<h1 class="hero-h2 anim-up" style="transition-delay:.05s">{t['h1a']}<br/>{t['h1b']}</h1>
<p class="anim-up" style="font-size:21px;line-height:1.5;max-width:680px;margin:16px auto 32px;color:var(--text-muted);transition-delay:.1s">{t['lead']}</p>
<div class="anim-up" style="margin-bottom:16px;transition-delay:.15s">
{cta}
</div>
{sub}
</div>
</section>
<!-- CO PŘINÁŠÍ -->
<section class="band">
<div class="container">
<div class="g2 top">
<div class="anim-up">
<div class="eyebrow">{eb[1]}</div>
<h2>{t['giveh2a']}<br/>{t['giveh2b']}</h2>
<p style="margin-bottom:16px">{t['give1']}</p>
<p style="margin-bottom:16px">{t['give2']}</p>
<p>{t['give3']}</p>
</div>
<div class="anim-up" style="transition-delay:.1s">
<div class="note-box">
<span class="note-badge">{t['nbadge']}</span>
<span class="note-title" style="display:block">{t['ntitle']}</span>
<p>{t['ntext']}</p>
</div>
</div>
</div>
</div>
</section>
<!-- CO JE POTŘEBA -->
<section class="band band--blue">
<div class="container">
<div class="eyebrow anim-up">{eb[2]}</div>
<h2 class="anim-up">{h2[1]}</h2>
<div class="bento" style="margin-top:32px">
<div class="bc s4 anim-up">
<div class="eyebrow" style="color:var(--blue-mid)">{eb[3]}</div>
<div class="bc-title">{t['need1t']}</div>
<div class="bc-text">{t['need1']}</div>
</div>
<div class="bc s4 bluefill anim-up" style="transition-delay:.05s">
<div class="eyebrow" style="color:var(--blue-mid)">{t['need2e']}</div>
<div class="bc-title">{t['need2t']}</div>
<div class="bc-text">{t['need2']}</div>
</div>
<div class="bc s4 anim-up" style="transition-delay:.1s">
<div class="eyebrow" style="color:var(--blue-mid)">{t['need3e']}</div>
<div class="bc-title">{t['need3t']}</div>
<div class="bc-text">{t['need3']}</div>
</div>
</div>
</div>
</section>
<!-- KROKY -->
<section class="band band--gray">
<div class="container">
<div class="eyebrow anim-up">{eb[6]}</div>
<h2 class="anim-up">{h2[2]}</h2>
<p class="anim-up" style="max-width:680px;margin:8px 0 40px;color:var(--text-muted)">{t['stepsintro']}</p>
<div class="three-col" style="grid-template-columns:1fr;gap:32px">
{step(1, f"<p>{t['s1']}</p>", 0)}{step(2, f"<p>{t['s2']}</p>", .05)}{step(3, s3, .1)}{step(4, f"<p>{t['s4']}</p>", .15)}</div>
</div>
</section>
<!-- POSKYTOVATELÉ -->
<section class="band" id="providers">
<div class="container">
<div class="eyebrow anim-up">{t['pe']}</div>
<h2 class="anim-up">{t['ph2a']}<br/>{t['ph2b']}</h2>
<p class="anim-up" style="max-width:680px;margin:8px 0 0">{t['pintro']}</p>
<div class="bento" style="margin-top:32px">
{cards}<div class="bc {size} bluefill anim-up">
<div class="bc-text">{mail(t['pmiss'])}</div>
</div>
</div>
<p class="anim-up" style="font-size:15px;color:var(--text-muted);margin-top:20px;max-width:820px">{t['pnote']}</p>
</div>
</section>
<!-- BEZ TACHOSYNC -->
<section class="band band--gray">
<div class="container">
<div class="g2 top">
<div class="anim-up">
<div class="eyebrow">{t['othe']}</div>
<h2>{t['othh2a']}<br/>{t['othh2b']}</h2>
<p style="margin-bottom:16px">{t['oth1']}</p>
<p><a href="{DKV[l]}">{t['oth2']}</a></p>
</div>
<div class="anim-up" style="transition-delay:.1s">
<div class="note-box">
<span class="note-badge">{t['askb']}</span>
<span class="note-title" style="display:block">{t['askt']}</span>
<ol style="margin:0 0 0 20px;font-size:17px;line-height:1.6;color:var(--text2)">
<li style="padding:3px 0">{t['ask1']}</li>
<li style="padding:3px 0">{t['ask2']}</li>
<li style="padding:3px 0">{t['ask3']}</li>
</ol>
</div>
</div>
</div>
</div>
</section>
<!-- POMOC -->
{help_[0]}
<!-- FAQ -->
<section class="band">
<div class="container">
<div class="eyebrow anim-up">{faq_eb}</div>
<h2 class="anim-up">{faq_h2}</h2>
<div class="faq" style="margin-top:24px">
{faq}</div>
</div>
</section>
'''


def page(l):
    t = T[l]; s = rd(BASE[l] + '/dkv-live/index.html'); u = 'https://tagra.app' + URL[l]
    plain = lambda x: html.unescape(re.sub(r'<[^>]+>', '', x))
    new = main_html(l, s)
    s = s[:s.index('<main')] + new + s[s.index('</main>'):]
    s = re.sub(r'<title>.*?</title>', lambda m: f"<title>{esc(t['title'])}</title>", s, count=1, flags=re.S)
    for key, val in (('name="description"', t['desc']), ('property="og:title"', t['title']), ('property="og:description"', t['desc']),
                     ('name="twitter:title"', t['title']), ('name="twitter:description"', t['desc']), ('property="og:url"', u)):
        s = re.sub(r'<meta\b[^>]*' + re.escape(key) + r'[^>]*/?>', lambda m: f'<meta content="{esc(val)}" {key}/>', s)
    s, n = re.subn(r'<link\b(?=[^>]*rel="canonical")[^>]*>', f'<link href="{u}" rel="canonical"/>', s); assert n == 1, (l, n)
    # hreflang v hlavičce
    h = s.index('</head>'); head, rest = s[:h], s[h:]
    head = re.sub(r'\s*<link\b(?=[^>]*\bhreflang=)(?=[^>]*rel="alternate")[^>]*>', '', head)
    alt = ''.join(f'\n<link href="https://tagra.app{URL[k]}" hreflang="{k}" rel="alternate"/>' for k in BASE)
    alt += '\n<link href="https://www.tdt.cz/integrace-teltonika" hreflang="cs-CZ" rel="alternate"/>\n<link href="https://www.tdt.sk/integracia-teltonika" hreflang="sk-SK" rel="alternate"/>'
    head += alt + f'\n<link href="https://tagra.app{URL["en"]}" hreflang="x-default" rel="alternate"/>'
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': l, 'mainEntity': [
        {'@type': 'Question', 'name': plain(t[f'q{i}']), 'acceptedAnswer': {'@type': 'Answer', 'text': plain(t[f'a{i}'])}} for i in range(1, 8)]}, ensure_ascii=False)
    bl = [m for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', head, re.S) if 'FAQPage' in m.group(1)]
    if bl: head = head[:bl[0].start(1)] + '\n' + ld + '\n' + head[bl[0].end(1):]
    s = head + rest
    if not bl:
        bl = [m for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', s, re.S) if 'FAQPage' in m.group(1)]
        assert len(bl) == 1, l
        s = s[:bl[0].start(1)] + '\n' + ld + '\n' + s[bl[0].end(1):]
    # přepínač jazyků
    m = one(r'<div class="nav-lang-menu".*?</div>', s); menu = m.group(0)
    for k in BASE:
        menu, n = re.subn(r'href="[^"]*"(\s+hreflang="%s")' % k, lambda x: f'href="{URL[k]}"' + x.group(1), menu); assert n == 1, (l, k, n)
    s = s[:m.start()] + menu + s[m.end():]
    s = re.sub(r'https://www\.tdt\.cz/integrace-dkv-live', 'https://www.tdt.cz/integrace-teltonika', s)
    s = re.sub(r'https://www\.tdt\.sk/integracia-dkv-live', 'https://www.tdt.sk/integracia-teltonika', s)
    s = s.replace(' aria-current="page" href="' + DKV[l], ' href="' + DKV[l])
    wr(BASE[l] + f'/{SLUG}/index.html', s)


for l in BASE: page(l)

# odkaz v patičce všech stránek (hned za DKV LIVE®)
cnt = 0
for f in glob.glob('**/*.html', recursive=True):
    s = rd(f); o = s
    for l in BASE:
        s = re.sub(r'(<li><a(?: aria-current="page")?(?: class="active")? href="%s">DKV LIVE®</a></li>)(?!\s*<li><a[^>]*%s)' % (re.escape(DKV[l]), SLUG),
                   lambda m: m.group(1) + f'\n<li><a href="{URL[l]}">Teltonika TachoSync</a></li>', s)
    if s != o: wr(f, s); cnt += 1
print('patičky:', cnt)

# zmínka v sekci DKV na stránce pro firmy
for f in glob.glob('**/index.html', recursive=True):
    s = rd(f)
    if 'ux-dkv' not in s: continue
    l = next((k for k in BASE if k != 'en' and f.startswith(k + '/')), 'en')
    if 'data-tachosync' in s: continue
    s, n = re.subn(r'(<a class="btn-cta btn-cta--sm" href="%s">.*?</a>)' % re.escape(DKV[l]),
                   lambda m: m.group(1) + f'\n<p data-tachosync style="margin-top:20px">{T[l]["fleet"]} <a href="{URL[l]}">{T[l]["fleetlink"]}</a></p>', s, count=1, flags=re.S)
    print('fleet', f, n); wr(f, s)

# sitemap
sm = rd('sitemap.xml')
if SLUG not in sm:
    alts = ''.join(f'    <xhtml:link rel="alternate" hreflang="{k}" href="https://tagra.app{URL[k]}"/>\n' for k in sorted(BASE))
    alts += '    <xhtml:link rel="alternate" hreflang="cs-CZ" href="https://www.tdt.cz/integrace-teltonika"/>\n    <xhtml:link rel="alternate" hreflang="sk-SK" href="https://www.tdt.sk/integracia-teltonika"/>\n'
    alts += f'    <xhtml:link rel="alternate" hreflang="x-default" href="https://tagra.app{URL["en"]}"/>\n'
    add = ''.join(f'  <url>\n    <loc>https://tagra.app{URL[l]}</loc>\n{alts}    <lastmod>{TODAY}</lastmod>\n  </url>\n' for l in BASE)
    wr('sitemap.xml', sm.replace('</urlset>', add + '</urlset>'))

# llms.txt + slugmap
s = rd('llms.txt')
if SLUG not in s:
    s = s.replace('(DKV LIVE via SFTP)', '(DKV LIVE via SFTP, Teltonika\n  TachoSync via API key from version 374)')
    k = '- [DKV LIVE integration](https://tagra.app/integrations/dkv-live/)'
    assert k in s
    s = s.replace(k, k + '\n- [Teltonika TachoSync integration](https://tagra.app' + URL['en'] + ') — automatic import of\n  tachograph files downloaded by Teltonika trackers')
    wr('llms.txt', s)
s = rd('i18n/slugmap.json')
if SLUG not in s:
    blk = ',\n'.join(f'    "{k}": "{b}/{SLUG}"' for k, b in BASE.items())
    s = s.replace('  "products-hub": {', '  "int-teltonika": {\n' + blk + '\n  },\n  "products-hub": {', 1); json.loads(s); wr('i18n/slugmap.json', s)
