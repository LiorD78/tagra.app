#!/usr/bin/env python3
"""Uvítací e-mail pro mobilní formulář bez volby řidič/firma (15. 12. 2026): {lang}-both.html

Skládá se z {lang}-fleet.html (hlavička, kroky, patička) a popisku tlačítka z {lang}-driver.html;
texty níže: crew GPT + Gemini, sjednocené s tónem stávajících šablon. Odkazy mají značku #driver/#fleet,
kterou trial-email.js (trackDownloadLinks) převede na a=driver/a=fleet v měřeném odkazu /dl/.
Po změně {lang}-fleet.html / {lang}-driver.html spustit znovu: python3 tools/trial_email_both.py
"""
import pathlib, re
D = pathlib.Path(__file__).resolve().parent.parent / 'try' / 'email-preview'
URL = 'https://www.tdt.cz/download/TAGRA_III.zip'
T = {
 'en': ("Your 30-day TAGRA trial is ready. Choose your version below and download it on a Windows computer. Full functionality, no credit card required.",
        "Are you a driver?", "Download the version for drivers. TAGRA TRUCKER evaluates the data from your own driver card.",
        "Are you a company?", "Download the version for companies. TAGRA evaluates the data of your drivers and vehicles."),
 'de': ("Ihre 30-tägige TAGRA-Testversion ist bereit. Wählen Sie unten Ihre Version aus und laden Sie sie auf einen Windows-Computer herunter. Voller Funktionsumfang, keine Kreditkarte erforderlich.",
        "Sind Sie Fahrer?", "Laden Sie die Version für Fahrer herunter. TAGRA TRUCKER wertet die Daten Ihrer eigenen Fahrerkarte aus.",
        "Sind Sie ein Unternehmen?", "Laden Sie die Version für Unternehmen herunter. TAGRA wertet die Daten Ihrer Fahrer und Fahrzeuge aus."),
 'pl': ("30-dniowa wersja próbna TAGRA jest gotowa. Wybierz poniżej swoją wersję i pobierz ją na komputer z systemem Windows. Pełna funkcjonalność, bez karty kredytowej.",
        "Dla kierowców", "Pobierz wersję dla kierowców. TAGRA TRUCKER analizuje dane z własnej karty kierowcy.",
        "Dla firm", "Pobierz wersję dla firm. TAGRA analizuje dane kierowców i pojazdów."),
 'nl': ("Uw TAGRA-proefversie van 30 dagen is klaar. Kies hieronder uw versie en download deze op een Windows-computer. Volledige functionaliteit, geen creditcard vereist.",
        "Bent u chauffeur?", "Download de versie voor chauffeurs. TAGRA TRUCKER analyseert de gegevens van uw eigen bestuurderskaart.",
        "Hebt u een bedrijf?", "Download de versie voor bedrijven. TAGRA analyseert de gegevens van uw chauffeurs en voertuigen."),
 'fr': ("Votre essai TAGRA de 30 jours est prêt. Choisissez votre version ci-dessous et téléchargez-la sur un ordinateur Windows. Fonctionnalités complètes, sans carte bancaire.",
        "Vous êtes conducteur&nbsp;?", "Téléchargez la version pour conducteurs. TAGRA TRUCKER analyse les données de votre propre carte conducteur.",
        "Vous êtes une entreprise&nbsp;?", "Téléchargez la version pour entreprises. TAGRA analyse les données de vos conducteurs et de vos véhicules."),
 'it': ("La tua prova TAGRA di 30 giorni è pronta. Scegli la tua versione qui sotto e scaricala su un computer Windows. Funzionalità completa, nessuna carta di credito richiesta.",
        "Sei un conducente?", "Scarica la versione per conducenti. TAGRA TRUCKER analizza i dati della tua carta conducente.",
        "Hai un’azienda?", "Scarica la versione per aziende. TAGRA analizza i dati dei tuoi conducenti e veicoli."),
 'es': ("Su prueba de 30 días de TAGRA está lista. Elija su versión a continuación y descárguela en un ordenador con Windows. Todas las funciones disponibles, sin necesidad de tarjeta de crédito.",
        "¿Es usted conductor?", "Descargue la versión para conductores. TAGRA TRUCKER analiza los datos de su propia tarjeta de conductor.",
        "¿Tiene una empresa?", "Descargue la versión para empresas. TAGRA analiza los datos de sus conductores y vehículos."),
 'gr': ("Η 30ήμερη δοκιμαστική σας έκδοση TAGRA είναι έτοιμη. Επιλέξτε παρακάτω την έκδοσή σας και κατεβάστε την σε υπολογιστή με Windows. Πλήρης λειτουργικότητα, χωρίς πιστωτική κάρτα.",
        "Είστε οδηγός;", "Κατεβάστε την έκδοση για οδηγούς. Το TAGRA TRUCKER αναλύει τα δεδομένα της δικής σας κάρτας οδηγού.",
        "Έχετε επιχείρηση;", "Κατεβάστε την έκδοση για επιχειρήσεις. Το TAGRA αναλύει τα δεδομένα των οδηγών και των οχημάτων σας."),
 'hu': ("A TAGRA 30 napos próbaverziója készen áll. Válassza ki alább az Önnek megfelelő verziót, és töltse le egy Windows rendszerű számítógépre. Teljes funkcionalitás, bankkártya megadása nélkül.",
        "Ön gépjárművezető?", "Töltse le a gépjárművezetőknek szánt verziót. A TAGRA TRUCKER az Ön saját járművezetői kártyájának adatait elemzi.",
        "Ön vállalkozást vezet?", "Töltse le a vállalkozásoknak szánt verziót. A TAGRA az Ön gépjárművezetőinek és járműveinek adatait elemzi."),
 'ro': ("Versiunea dumneavoastră de probă TAGRA de 30 de zile este gata. Alegeți mai jos versiunea potrivită și descărcați-o pe un calculator cu Windows. Funcționalitate completă, fără card de credit.",
        "Sunteți șofer?", "Descărcați versiunea pentru șoferi. TAGRA TRUCKER analizează datele de pe propriul card de conducător auto.",
        "Aveți o firmă?", "Descărcați versiunea pentru firme. TAGRA analizează datele șoferilor și vehiculelor dumneavoastră."),
 'cz': ("Vaše 30denní zkušební verze TAGRA je připravena. Níže si vyberte svou verzi a stáhněte ji do počítače s Windows. Plná funkčnost, bez platební karty.",
        "Jste řidič?", "Stáhněte si verzi pro řidiče. TAGRA TRUCKER vyhodnocuje data z vaší vlastní karty řidiče.",
        "Jste firma?", "Stáhněte si verzi pro firmy. TAGRA vyhodnocuje data vašich řidičů a vozidel."),
 'sk': ("Vaša 30-dňová skúšobná verzia TAGRA je pripravená. Nižšie si vyberte svoju verziu a stiahnite ju do počítača so systémom Windows. Plná funkčnosť, bez platobnej karty.",
        "Ste vodič?", "Stiahnite si verziu pre vodičov. TAGRA TRUCKER vyhodnocuje údaje z vašej vlastnej karty vodiča.",
        "Ste firma?", "Stiahnite si verziu pre firmy. TAGRA vyhodnocuje údaje vašich vodičov a vozidiel."),
}
BTN = re.compile(r'<table role="presentation"[^>]*>\s*<tr>\s*<td align="center"[^>]*>\s*<a href="' + re.escape(URL) + r'".*?</a>\s*</td>\s*</tr>\s*</table>', re.S)
INTRO = re.compile(r'(\{NAME\}!?\s*</h1>\s*<p class="dm-muted"[^>]*>)(.*?)(</p>)', re.S)

def option(h, p, btn, top):
    return (f'<h2 class="dm-text" style="margin:{top} 0 6px;font-size:20px;line-height:1.3;font-weight:700;color:#0b2c4a;">{h}</h2>\n'
            f'            <p class="dm-muted" style="margin:0 0 14px;font-size:16px;line-height:1.5;color:#515154;">{p}</p>\n            {btn}')

for lang, (intro, dh, dp, fh, fp) in T.items():
    fleet = (D / f'{lang}-fleet.html').read_text(encoding='utf-8')
    driver = (D / f'{lang}-driver.html').read_text(encoding='utf-8')
    bf, bd = BTN.findall(fleet), BTN.findall(driver)
    assert len(bf) == len(bd) == 1 and len(INTRO.findall(fleet)) == 1, lang
    block = (option(dh, dp, bd[0].replace(URL, URL + '#driver'), '0') + '\n            ' +
             option(fh, fp, bf[0].replace(URL, URL + '#fleet'), '28px'))
    block = block.replace('47 MB', '47&nbsp;MB').replace('47 Mo', '47&nbsp;Mo').replace('TAGRA TRUCKER', 'TAGRA&nbsp;TRUCKER')
    out = fleet.replace(bf[0], block)
    out = INTRO.sub(lambda m: m.group(1) + '\n              ' + intro + '\n            ' + m.group(3), out)
    (D / f'{lang}-both.html').write_text(out, encoding='utf-8')
    print(lang, out.count('#driver"'), out.count('#fleet"'))
