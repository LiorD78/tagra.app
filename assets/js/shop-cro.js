/* TAGRA Shop – conversion layer v1.6 (24. 12. 2026: konektor čtečky – spodní tlačítko bez volby USB-A / USB-C sjede k otázce, měření variant_prompt / variant_missing / variant_select) | v1.5.2 (24. 12. 2026: věta o svátcích 24. 12.–3. 1. v košíku (10 jazyků, kontrola crew), sama zmizí 4. 1.; poznámka v košíku i pro IT/FR/RO/EL) | v1.5.1 (21. 11. 2026: košík ve všech jazycích (class in-warenkorb/in-kosar/in-koszyk…), NBSP) | v1.5 (2026-11-21: DOPRAVA ZDARMA po celé EU – horní lišta, odznak u produktu s hardwarem, poznámka v košíku a ve sticky liště; texty crew GPT+Gemini, 10 jazyků) | v1.4 (2026-11-15: PL slovník – crew GPT + kontrola GPT/Gemini/Mistral, PFX /pl, PL košík z hlavičky, PL zkušební verze tagra.app/pl/wyprobuj/, PL elektronické doručení v kontrole telefonu; poštovné ve všech jazycích 9,90 € brutto) | v1.1 (8. 11. 2026; v1.1 = DE texts, see below), loaded by shop3.js on every page. v1.2: phone required on checkout step 2 only for parcel orders (Shoptet field is optional since 8. 11.). v1.3 (9. 11. 2026): HU dictionary (crew GPT + Gemini), HU price parsing, /hu/ category paths, HU cart link from the Shoptet header, HU trial page, HU licence delivery name in the phone check. Styles: shop.css v6.3 (head, so nothing jumps).
   1) sticky buy bar on product pages (name, price excl. VAT, Add to cart = the native Shoptet button, so GA4 add_to_cart stays single)
   2) "Get a quote" next to Add to cart on TAGRA MAX and TAGRA MAX + DOWNLOAD BOX II S
   3) after add to cart: panel "Go to cart / Continue shopping" (Shoptet only showed a thin bar over the header)
   4) cart: delivery note for licences / hardware (replaces the leftover "Extras and discounts / You have free delivery!")
   5) 404 and /search/: the four categories instead of a dead end (Shoptet search returns no products)
   6) cookie bar height -> --tgs-cb (checkout gets room to scroll past the bar on phones)
   GA4 events go through gtag with send_to 'GA4' (Shoptet config uses groups:'GA4'; plain dataLayer objects never reach GA4):
   sticky_atc_click, atc_panel_click, quote_click, phone_click, variant_prompt, variant_missing, variant_select.
   v1.1 (8. 11. 2026): texts by <html lang> – EN default (output unchanged), DE dictionary (crew GPT + Gemini); DE price parsing "1.234,56 €". */
(function(){
  'use strict';
  if(window.tgsCro)return;
  window.tgsCro=true;
  var SALES='sales@tagra.app',PHONE='+420 739 005 345';
  var d=document,html=d.documentElement,body=d.body;
  /* i18n: EN strings stay inline (EN = default, byte-identical output); other shop languages override by key */
  var LG=(html.getAttribute('lang')||'en').slice(0,2).toLowerCase(),DE=LG==='de',HU=LG==='hu',PL=LG==='pl',ES=LG==='es',IT=LG==='it',FR=LG==='fr',DU=LG==='nl',RO=LG==='ro',EL=LG==='el',NL=DE||HU||PL||ES||IT||FR||DU||RO||EL,PFX=HU?'/hu':PL?'/pl':ES?'/es':IT?'/it':FR?'/fr':DU?'/nl':RO?'/ro':EL?'/el':(DE?'/de':'');
  var I18N={de:{cat1:'TAGRA Programm',cat1s:'Lizenzen nach Fuhrparkgröße',cat2:'Download-Geräte',cat2s:'DOWNLOAD BOX II S und Stationen',cat3:'Programm + Gerät als Bundle',cat3s:'Programm und Gerät · 49 € sparen',cat4:'Zubehör',cat4s:'Chipkartenleser',cats_aria:'Shop-Kategorien',quote:'Angebot anfordern',buy_aria:'{name} kaufen',excl:'zzgl. MwSt.',chat_aria:'Chatten Sie mit uns',atc:'In den Warenkorb',note_lic:'Lizenz per E-Mail',note_hw:"Kostenloser EU-Versand · Versand innerhalb von 3 Werktagen",go_cart:'Zum Warenkorb',toast_t:'Zum Warenkorb hinzugefügt',toast_c:'Weiter einkaufen',close:'Schließen',cart_hol:'<b>Über die Feiertage geschlossen: 24. Dezember – 3. Januar.</b> Bestellungen, die in diesem Zeitraum eingehen, werden ab Montag, dem 4. Januar, bearbeitet. Ab diesem Tag werden Lizenzen per E-Mail versendet und Geräte verschickt.',cart_lic:'<b>Lizenz per E-Mail – keine Versandkosten.</b> Versand innerhalb von 2 Werktagen, bei Kartenzahlung meist noch am selben Tag.',cart_ship:"<b>Kostenloser Versand in die gesamte EU.</b> Versand innerhalb von 3 Werktagen · Zustellung in 2–5 Tagen.",cart_lic2:'Lizenzen werden innerhalb von 2 Werktagen per E-Mail versendet, bei Kartenzahlung meist noch am selben Tag.',cart_vat:'Preis zzgl. MwSt. Die MwSt. Ihres Lieferlandes wird im Bestellvorgang berechnet; EU-Unternehmen mit gültiger USt-IdNr. zahlen 0 % (Reverse-Charge).',nf_h:'Seite nicht gefunden',nf_p:'Die Seite wurde möglicherweise verschoben oder existiert nicht mehr. Wählen Sie unten eine Kategorie oder testen Sie TAGRA kostenlos.',try30:'TAGRA 30 Tage kostenlos testen',sr_h:'Kategorien durchsuchen',q_subj:'Angebotsanfrage – {prod}',ph_msg:'Bitte geben Sie eine Telefonnummer an – der Paketdienst benötigt sie für die Zustellung.',sr_p:'Wählen Sie unten eine Kategorie, um das passende Produkt zu finden.'},hu:{cat1:'TAGRA program',cat1s:'Licencek flottaméret szerint',cat2:'Letöltő eszközök',cat2s:'DOWNLOAD BOX II S és állomások',cat3:'Program + eszköz csomagok',cat3s:'Program és eszköz · 49 € megtakarítás',cat4:'Tartozékok',cat4s:'Kártyaolvasó',cats_aria:'Webáruházi kategóriák',quote:'Árajánlatot kérek',buy_aria:'Vásárlás: {name}',excl:'+ ÁFA',chat_aria:'Csevegjen velünk',atc:'Kosárba',note_lic:'Licenc e-mailben',note_hw:"Ingyenes EU-s szállítás · feladás 3 munkanapon belül",go_cart:'A kosárhoz',toast_t:'A termék a kosárba került',toast_c:'Vásárlás folytatása',close:'Bezárás',cart_hol:'<b>Ünnepi zárvatartás: december 24. – január 3.</b> Az ebben az időszakban leadott rendeléseket január 4-től, hétfőtől dolgozzuk fel. Ettől a naptól küldjük el a licenceket e-mailben, és adjuk fel az eszközöket.',cart_lic:'<b>Licenc e-mailben – szállítási költség nélkül.</b> Elküldés 2 munkanapon belül, kártyás fizetés esetén általában még aznap.',cart_ship:"<b>Ingyenes szállítás az EU egész területén.</b> Feladás 3 munkanapon belül · kézbesítés 2–5 nap alatt.",cart_lic2:'A licenceket 2 munkanapon belül küldjük el e-mailben, kártyás fizetés esetén általában még aznap.',cart_vat:'Ár + ÁFA. A pénztárnál a szállítási ország ÁFÁ-ja kerül felszámításra; érvényes közösségi adószámmal rendelkező uniós cégek esetén 0% ÁFA (fordított adózás).',nf_h:'Az oldal nem található',nf_p:'Az oldal elköltözhetett vagy már nem létezik. Válasszon az alábbi kategóriák közül, vagy próbálja ki a TAGRA programot ingyen.',try30:'Próbálja ki 30 napig ingyen',sr_h:'Böngészés kategóriák szerint',q_subj:'Árajánlatkérés – {prod}',ph_msg:'Kérjük, adja meg telefonszámát – a futárnak szüksége van rá a csomag kézbesítéséhez.',sr_p:'Válasszon az alábbi kategóriák közül a megfelelő termék megtalálásához.'},pl:{"cat1":"Program TAGRA","cat1s":"Licencje według wielkości floty","cat2":"Urządzenia do pobierania danych","cat2s":"DOWNLOAD BOX II S i stacje","cat3":"Zestawy program + urządzenie","cat3s":"Program i urządzenie · oszczędność 49 €","cat4":"Akcesoria","cat4s":"Czytnik kart chipowych","cats_aria":"Kategorie sklepu","quote":"Poproś o wycenę","buy_aria":"Kup {name}","excl":"netto","chat_aria":"Porozmawiaj z nami na czacie","atc":"Dodaj do koszyka","note_lic":"Licencja e-mailem","note_hw":"Darmowa dostawa w UE · wysyłka w ciągu 3 dni roboczych","go_cart":"Przejdź do koszyka","toast_t":"Dodano do koszyka","toast_c":"Kontynuuj zakupy","close":"Zamknij","cart_hol":"<b>Przerwa świąteczna: 24 grudnia – 3 stycznia.</b> Zamówienia złożone w tym okresie będą realizowane od poniedziałku, 4 stycznia. Od tego dnia będziemy wysyłać licencje e-mailem oraz nadawać przesyłki z urządzeniami.","cart_lic":"<b>Licencja e-mailem – bez kosztów wysyłki.</b> Wysyłamy w ciągu 2 dni roboczych, przy płatności kartą zwykle tego samego dnia.","cart_ship":"<b>Darmowa dostawa w całej UE.</b> Wysyłka w ciągu 3 dni roboczych · doręczenie w 2–5 dni.","cart_lic2":"Licencje wysyłamy e-mailem w ciągu 2 dni roboczych, przy płatności kartą zwykle tego samego dnia.","cart_vat":"Cena netto. Podczas składania zamówienia doliczany jest VAT według stawki kraju dostawy; firmy z UE z ważnym numerem VAT UE płacą 0% VAT (odwrotne obciążenie).","nf_h":"Nie znaleziono strony","nf_p":"Strona mogła zostać przeniesiona lub już nie istnieje. Prosimy wybrać kategorię poniżej lub wypróbować program TAGRA bezpłatnie.","try30":"Wypróbuj program TAGRA bezpłatnie przez 30 dni","sr_h":"Przeglądaj według kategorii","q_subj":"Zapytanie o wycenę – {prod}","ph_msg":"Prosimy podać numer telefonu – kurier potrzebuje go do doręczenia przesyłki.","sr_p":"Prosimy wybrać kategorię poniżej, aby znaleźć odpowiedni produkt."},es:{"cat1":"Programa TAGRA","cat1s":"Licencias según el tamaño de la flota","cat2":"Dispositivos de descarga","cat2s":"DOWNLOAD BOX II S y estaciones","cat3":"Packs de programa + dispositivo","cat3s":"Programa y dispositivo · ahorra 49 €","cat4":"Accesorios","cat4s":"Lector de tarjetas inteligentes","cats_aria":"Categorías de la tienda","quote":"Solicita un presupuesto","buy_aria":"Comprar {name}","excl":"sin IVA","chat_aria":"Chatea con nosotros","atc":"Añadir a la cesta","note_lic":"Licencia por correo electrónico","note_hw":"Envío gratuito a toda la UE · expedición en un plazo de 3 días laborables","go_cart":"Ir a la cesta","toast_t":"Añadido a tu cesta","toast_c":"Seguir comprando","close":"Cerrar","cart_hol":"<b>Cierre por fiestas: del 24 de diciembre al 3 de enero.</b> Los pedidos realizados durante este periodo se tramitarán a partir del lunes 4 de enero. A partir de ese día se enviarán las licencias por correo electrónico y se despacharán los dispositivos.","cart_lic":"<b>Licencia por correo electrónico – sin gastos de envío.</b> Se envía en un plazo de 2 días laborables, normalmente el mismo día si pagas con tarjeta.","cart_ship":"<b>Envío gratuito a toda la UE.</b> Se envía en un plazo de 3 días laborables · entrega en 2–5 días.","cart_lic2":"Las licencias se envían por correo electrónico en un plazo de 2 días laborables, normalmente el mismo día si pagas con tarjeta.","cart_vat":"Precio sin IVA. Al finalizar la compra se añade el IVA del país de entrega; las empresas de la UE con un NIF-IVA válido pagan un 0 % (inversión del sujeto pasivo).","nf_h":"Página no encontrada","nf_p":"Es posible que la página haya cambiado de ubicación o ya no exista. Elige una categoría a continuación o prueba TAGRA gratis.","try30":"Prueba TAGRA gratis durante 30 días","sr_h":"Explora por categoría","q_subj":"Solicitud de presupuesto – {prod}","ph_msg":"Introduce un número de teléfono: el transportista lo necesita para entregarte el paquete.","sr_p":"Selecciona una categoría a continuación para encontrar el producto adecuado."},it:{"cat1":"Programma TAGRA","cat1s":"Licenze per dimensione della flotta","cat2":"Dispositivi di scarico","cat2s":"DOWNLOAD BOX II S e stazioni","cat3":"Pacchetti programma + dispositivo","cat3s":"Programma e dispositivo · risparmi 49\u00a0€","cat4":"Accessori","cat4s":"Lettore di smart card","cats_aria":"Categorie del negozio","quote":"Richieda un preventivo","buy_aria":"Acquisti {name}","excl":"IVA esclusa","chat_aria":"Chatti con noi","atc":"Aggiunga al carrello","note_lic":"Licenza via e-mail","note_hw":"Consegna gratuita nell'UE · spedizione entro 3 giorni lavorativi","go_cart":"Vada al carrello","toast_t":"Aggiunto al carrello","toast_c":"Continui gli acquisti","close":"Chiuda","cart_hol":"<b>Chiusura per le festività: dal 24 dicembre al 3 gennaio.</b> Gli ordini effettuati in questo periodo saranno elaborati a partire da lunedì 4 gennaio. Da quel giorno le licenze saranno inviate via e-mail e i dispositivi saranno spediti.","cart_lic":"<b>Licenza via e-mail – nessuna spesa di spedizione.</b> Inviata entro 2 giorni lavorativi, solitamente il giorno stesso con pagamento con carta.","cart_ship":"<b>Consegna gratuita in tutta l’UE.</b> Spedizione entro 3 giorni lavorativi · consegna in 2–5 giorni.","cart_lic2":"Le licenze vengono inviate via e-mail entro 2 giorni lavorativi, solitamente il giorno stesso con pagamento con carta.","cart_vat":"Prezzo IVA esclusa. L’IVA del Paese di consegna viene aggiunta al pagamento; le aziende dell’UE con partita IVA valida pagano lo 0\u00a0% di IVA (inversione contabile / reverse charge).","nf_h":"Pagina non trovata","nf_p":"La pagina potrebbe essere stata spostata o non esistere più. Scelga una categoria qui sotto o provi TAGRA gratis.","try30":"Provi TAGRA gratis per 30 giorni","sr_h":"Esplori per categoria","q_subj":"Richiesta di preventivo – {prod}","ph_msg":"Inserisca un numero di telefono: il corriere ne ha bisogno per consegnare il pacco.","sr_p":"Selezioni una categoria qui sotto per trovare il prodotto giusto."},fr:{"cat1":"Programme TAGRA","cat1s":"Licences selon la taille de la flotte","cat2":"Appareils de téléchargement","cat2s":"DOWNLOAD BOX II S et stations","cat3":"Packs programme + appareil","cat3s":"Programme et appareil · économisez 49\u00a0€","cat4":"Accessoires","cat4s":"Lecteur de cartes","cats_aria":"Catégories de la boutique","quote":"Demander un devis","buy_aria":"Acheter {name}","excl":"HT","chat_aria":"Discuter avec nous","atc":"Ajouter au panier","note_lic":"Licence par e-mail","note_hw":"Livraison gratuite dans l’UE · expédition sous 3 jours ouvrés","go_cart":"Voir le panier","toast_t":"Ajouté au panier","toast_c":"Continuer les achats","close":"Fermer","cart_hol":"<b>Fermeture pour les fêtes : du 24 décembre au 3 janvier.</b> Les commandes passées pendant cette période seront traitées à partir du lundi 4 janvier. À compter de cette date, les licences seront envoyées par e-mail et les appareils seront expédiés.","cart_lic":"<b>Licence par e-mail – aucuns frais de livraison.</b> Envoyée sous 2 jours ouvrés, généralement le jour même en cas de paiement par carte.","cart_ship":"<b>Livraison gratuite dans toute l’UE.</b> Expédition sous 3 jours ouvrés · livraison en 2 à 5 jours.","cart_lic2":"Les licences sont envoyées par e-mail sous 2 jours ouvrés, généralement le jour même en cas de paiement par carte.","cart_vat":"Prix HT. La TVA du pays de livraison est ajoutée lors du paiement\u00a0; les entreprises de l’UE disposant d’un numéro de TVA intracommunautaire valide bénéficient d’une TVA à 0\u00a0% (autoliquidation).","nf_h":"Page introuvable","nf_p":"La page a peut-être été déplacée ou n’existe plus. Choisissez une catégorie ci-dessous ou essayez TAGRA gratuitement.","try30":"Essayer TAGRA gratuitement pendant 30 jours","sr_h":"Explorer par catégorie","q_subj":"Demande de devis – {prod}","ph_msg":"Saisissez un numéro de téléphone\u00a0: le transporteur en a besoin pour livrer le colis.","sr_p":"Sélectionnez une catégorie ci-dessous pour trouver le produit adapté."},nl:{"cat1":"TAGRA-programma","cat1s":"Licenties op basis van wagenparkgrootte","cat2":"Downloadapparaten","cat2s":"DOWNLOAD BOX II S en stations","cat3":"Bundels: programma + apparaat","cat3s":"Programma en apparaat · bespaar 49 €","cat4":"Accessoires","cat4s":"Kaartlezer","cats_aria":"Winkelcategorieën","quote":"Offerte aanvragen","buy_aria":"{name} kopen","excl":"excl. btw","chat_aria":"Chat met ons","atc":"Toevoegen aan winkelwagen","note_lic":"Licentie per e-mail","note_hw":"Gratis verzending binnen de EU · verzending binnen 3 werkdagen","go_cart":"Winkelwagen bekijken","toast_t":"Toegevoegd aan winkelwagen","toast_c":"Verder winkelen","close":"Sluiten","cart_hol":"<b>Gesloten tijdens de feestdagen: 24 december t/m 3 januari.</b> Bestellingen die in deze periode worden geplaatst, worden vanaf maandag 4 januari verwerkt. Vanaf die dag worden licenties per e-mail verstuurd en apparaten verzonden.","cart_lic":"<b>Licentie per e-mail – geen verzendkosten.</b> Verzonden binnen 2 werkdagen, meestal dezelfde dag bij betaling met kaart.","cart_ship":"<b>Gratis verzending binnen de hele EU.</b> Verzending binnen 3 werkdagen · bezorging binnen 2 tot 5 dagen.","cart_lic2":"Licenties worden binnen 2 werkdagen per e-mail verzonden, meestal dezelfde dag bij betaling met kaart.","cart_vat":"Prijzen excl. btw. De btw van het land van levering wordt bij het afrekenen toegevoegd. Bedrijven in de EU met een geldig btw-nummer betalen 0% btw (verleggingsregeling).","nf_h":"Pagina niet gevonden","nf_p":"De pagina is mogelijk verplaatst of bestaat niet meer. Kies hieronder een categorie of probeer TAGRA gratis.","try30":"Probeer TAGRA 30 dagen gratis","sr_h":"Ontdek de categorieën","q_subj":"Offerteaanvraag – {prod}","ph_msg":"Vul een telefoonnummer in: de vervoerder heeft dit nodig om het pakket te bezorgen.","sr_p":"Selecteer hieronder een categorie om het juiste product te vinden."},ro:{"cat1":"Programul TAGRA","cat1s":"Licențe în funcție de dimensiunea flotei","cat2":"Dispozitive de descărcare date","cat2s":"DOWNLOAD BOX II S și stații de descărcare","cat3":"Pachete program + dispozitiv","cat3s":"Program și dispozitiv · economisiți 49 €","cat4":"Accesorii","cat4s":"Cititor de carduri","cats_aria":"Categoriile magazinului","quote":"Solicitați o ofertă","buy_aria":"Cumpărați {name}","excl":"fără TVA","chat_aria":"Discutați cu noi","atc":"Adăugați în coș","note_lic":"Licență prin e-mail","note_hw":"Transport gratuit în UE · expediere în termen de 3 zile lucrătoare","go_cart":"Vedeți coșul","toast_t":"Adăugat în coș","toast_c":"Continuați cumpărăturile","close":"Închideți","cart_hol":"<b>Închis de sărbători: 24 decembrie – 3 ianuarie.</b> Comenzile plasate în această perioadă vor fi procesate începând de luni, 4 ianuarie. Începând din acea zi, licențele vor fi trimise prin e-mail, iar dispozitivele vor fi expediate.","cart_lic":"<b>Licență prin e-mail – fără costuri de transport.</b> Trimisă în termen de 2 zile lucrătoare, de obicei în aceeași zi în cazul plății cu cardul.","cart_ship":"<b>Transport gratuit în UE.</b> Expediere în termen de 3 zile lucrătoare · livrare în 2 până la 5 zile.","cart_lic2":"Licențele sunt trimise prin e-mail în termen de 2 zile lucrătoare, de obicei în aceeași zi în cazul plății cu cardul.","cart_vat":"Prețuri fără TVA. TVA-ul din țara de livrare se adaugă la plată; întreprinderile din UE care dețin un cod valid de TVA intracomunitar beneficiază de TVA de 0 % (taxare inversă).","nf_h":"Pagina nu a fost găsită","nf_p":"Este posibil ca pagina să fi fost mutată sau să nu mai existe. Alegeți o categorie de mai jos sau încercați gratuit programul TAGRA.","try30":"Încercați gratuit programul TAGRA timp de 30 de zile","sr_h":"Explorați după categorie","q_subj":"Solicitare de ofertă – {prod}","ph_msg":"Introduceți un număr de telefon: transportatorul are nevoie de acesta pentru livrarea coletului.","sr_p":"Selectați o categorie de mai jos pentru a găsi produsul potrivit."},el:{"cat1":"Πρόγραμμα TAGRA","cat1s":"Άδειες χρήσης ανάλογα με το μέγεθος του στόλου","cat2":"Συσκευές λήψης δεδομένων","cat2s":"DOWNLOAD BOX II S και σταθμοί λήψης","cat3":"Πακέτα προγράμματος + συσκευής","cat3s":"Πρόγραμμα και συσκευή · εξοικονομήστε 49 €","cat4":"Αξεσουάρ","cat4s":"Συσκευή ανάγνωσης καρτών","cats_aria":"Κατηγορίες καταστήματος","quote":"Ζητήστε προσφορά","buy_aria":"Αγοράστε {name}","excl":"χωρίς ΦΠΑ","chat_aria":"Μιλήστε μαζί μας","atc":"Προσθήκη στο καλάθι","note_lic":"Άδεια χρήσης μέσω e-mail","note_hw":"Δωρεάν αποστολή στην ΕΕ · αποστολή εντός 3 εργάσιμων ημερών","go_cart":"Δείτε το καλάθι","toast_t":"Προστέθηκε στο καλάθι","toast_c":"Συνεχίστε τις αγορές","close":"Κλείσιμο","cart_hol":"<b>Κλειστά λόγω εορτών: 24 Δεκεμβρίου – 3 Ιανουαρίου.</b> Η επεξεργασία των παραγγελιών που θα υποβληθούν κατά το διάστημα αυτό θα ξεκινήσει τη Δευτέρα 4 Ιανουαρίου. Από εκείνη την ημέρα θα αποστέλλονται οι άδειες χρήσης μέσω ηλεκτρονικού ταχυδρομείου και θα ξεκινήσει η αποστολή των συσκευών.","cart_lic":"<b>Άδεια χρήσης μέσω e-mail – χωρίς έξοδα αποστολής.</b> Αποστέλλεται εντός 2 εργάσιμων ημερών, συνήθως την ίδια ημέρα για πληρωμές με κάρτα.","cart_ship":"<b>Δωρεάν αποστολή στην ΕΕ.</b> Αποστολή εντός 3 εργάσιμων ημερών · παράδοση σε 2 έως 5 ημέρες.","cart_lic2":"Οι άδειες χρήσης αποστέλλονται μέσω e-mail εντός 2 εργάσιμων ημερών, συνήθως την ίδια ημέρα για πληρωμές με κάρτα.","cart_vat":"Τιμές χωρίς ΦΠΑ. Ο ΦΠΑ της χώρας παράδοσης προστίθεται κατά την πληρωμή· οι επιχειρήσεις στην ΕΕ με έγκυρο ενδοκοινοτικό αριθμό ΦΠΑ δικαιούνται ΦΠΑ 0 % (αντίστροφη επιβάρυνση).","nf_h":"Η σελίδα δεν βρέθηκε","nf_p":"Η σελίδα ενδέχεται να έχει μετακινηθεί ή να μην υπάρχει πλέον. Επιλέξτε μια κατηγορία παρακάτω ή δοκιμάστε δωρεάν το πρόγραμμα TAGRA.","try30":"Δοκιμάστε δωρεάν το πρόγραμμα TAGRA για 30 ημέρες","sr_h":"Περιηγηθείτε ανά κατηγορία","q_subj":"Αίτημα προσφοράς – {prod}","ph_msg":"Εισαγάγετε έναν αριθμό τηλεφώνου: η μεταφορική εταιρεία τον χρειάζεται για την παράδοση του δέματος.","sr_p":"Επιλέξτε μια κατηγορία παρακάτω για να βρείτε το κατάλληλο προϊόν."}};
  var I=I18N[LG]||{};
  function t(k,en){return I.hasOwnProperty(k)?I[k]:en;}
  var tr=t; /* alias for toast(), where the local var t is the panel element */
  function cartUrl(){if(!NL)return '/cart/';var a=d.querySelector('a[data-testid="headerCart"]');return (a&&a.getAttribute('href'))||(HU?'/hu/kosar/':PL?'/pl/koszyk/':ES?'/es/carrito/':IT?'/it/carrello/':FR?'/fr/panier/':DU?'/nl/cart/':RO?'/ro/cos-de-cumparaturi/':EL?'/el/kalathi/':'/de/warenkorb/');}
  var CATS=[[PFX+'/tagra-software/',t('cat1','TAGRA software'),t('cat1s','Licences by fleet size')],[PFX+'/download-devices/',t('cat2','Download devices'),t('cat2s','DOWNLOAD BOX II S and stations')],
            [PFX+'/software-device-bundles/',t('cat3','Software + device bundles'),t('cat3s','Program and device · save €49')],[PFX+'/accessories/',t('cat4','Accessories'),t('cat4s','Smart card reader')]];
  var LIC=/\/tagra-(1|2|4|6|max)\/$/;

  function ga(ev,p){
    if(typeof window.tgsGa==='function'){window.tgsGa(ev,p);return;}
    p=p||{};try{window.dataLayer=window.dataLayer||[];var o={event:ev},k;for(k in p)o[k]=p[k];window.dataLayer.push(o);}catch(e){}
    try{if(typeof window.gtag==='function'){var q={send_to:'GA4',transport_type:'beacon'},k2;for(k2 in p)q[k2]=p[k2];window.gtag('event',ev,q);}}catch(e){}
  }
  function quoteHref(prod){
    if(typeof window.tgsQuoteHref==='function')return window.tgsQuoteHref(prod);
    return 'mailto:'+SALES+'?subject='+encodeURIComponent(NL?t('q_subj','').split('{prod}').join(prod):'Quote request – '+prod);
  }
  function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function txt(e){return ((e&&e.textContent)||'').replace(/\s+/g,' ').trim();}
  function isMob(){return !(window.matchMedia&&matchMedia('(min-width:768px)').matches);}
  function path(u){try{return new URL(u,location.href).pathname;}catch(e){return '';}}
  function cats(){return '<nav class="tgs-cats" aria-label="'+t('cats_aria','Shop categories')+'">'+CATS.map(function(c){return '<a href="'+c[0]+'"><b>'+c[1]+'</b><small>'+c[2]+'</small></a>';}).join('')+'</nav>';}

  /* ---------- 6) cookie bar height ---------- */
  function cookieBar(){
    var t0=Date.now(),last=-1,iv;
    function check(){
      var c=d.querySelector('.js-siteCookies,.siteCookies'),h=0;
      if(c){var cs=getComputedStyle(c),r=c.getBoundingClientRect();if(cs.display!=='none'&&cs.visibility!=='hidden'&&r.height>0&&r.top<innerHeight)h=Math.round(r.height);}
      if(h!==last){last=h;html.style.setProperty('--tgs-cb',h+'px');html.classList.toggle('tgs-cb-on',h>0);}
      if(!h&&Date.now()-t0>8000&&iv){clearInterval(iv);iv=null;}
    }
    check();iv=setInterval(check,600);
    d.addEventListener('click',function(){setTimeout(check,350);setTimeout(check,1200);},true);
    window.addEventListener('resize',check,{passive:true});
  }

  /* ---------- product page ---------- */
  function product(){
    if(!body.classList.contains('type-detail'))return;
    var detail=d.querySelector('.p-detail'),row=detail&&detail.querySelector('.add-to-cart'),btn=row&&row.querySelector('.add-to-cart-button');
    if(!row||!btn)return;
    var m=detail.querySelector('meta[itemprop="url"]'),url=path(m?m.getAttribute('content'):location.pathname);
    var name=txt(d.querySelector('.p-detail-inner-header h1'))||'TAGRA';
    var lic=LIC.test(url),max=/\/tagra-max(-download-box-ii-s)?\/$/.test(url);
    function price(){var p=detail.querySelector('.p-final-price-wrapper .price-final-holder')||detail.querySelector('.p-final-price-wrapper .price-final');return txt(p);}
    function num(){var v=parseFloat(NL?price().replace(/[^0-9,]/g,'').replace(',','.'):price().replace(/[^0-9.]/g,''));return isNaN(v)?undefined:v;}

    /* 2) quote */
    if(max&&!row.querySelector('.tgs-quote')){
      var q=el('a','tgs-quote',t('quote','Get a quote'));q.href=quoteHref(name);
      q.addEventListener('click',function(){ga('quote_click',{tgs_from:'product',item_name:name});});
      btn.parentNode.insertBefore(q,btn.nextSibling);
    }

    /* 7) konektor čtečky (v1.6, 24. 12. 2026): TRUCKER, TRUCKER 2 a čtečka nejdou vložit do košíku bez volby USB-A / USB-C.
       V záznamu Clarity z 20. 12. trvalo zákazníkovi 3 min 11 s a pět klepnutí, než produkt do košíku dostal.
       Spodní tlačítko proto bez volby sjede k otázce a zvýrazní ji; hlavní tlačítko necháváme Shoptetu (jen měříme).
       Události: variant_prompt (spodní tlačítko), variant_missing (hlavní tlačítko), variant_select (zvolený konektor). */
    function usbBox(){var b=d.getElementById('simple-variants');return b&&b.querySelector('label[data-tgs-usb]')?b:null;}
    function usbMissing(){var b=usbBox();return !!b&&!b.querySelector('input[name="priceId"]:checked:not(.variant-default)');}
    function usbRow(){var b=usbBox();return b?((b.closest&&b.closest('tr'))||b):null;}
    function usbAsk(from){
      var r=usbRow();if(!r)return;
      r.classList.remove('tgs-usb-ask');void r.offsetWidth;r.classList.add('tgs-usb-ask');
      try{r.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){try{r.scrollIntoView();}catch(e2){}}
      ga('variant_prompt',{item_name:name,tgs_from:from,tgs_device:isMob()?'mobile':'desktop'});
    }
    btn.addEventListener('click',function(){
      if(!usbMissing())return;
      var r=usbRow();if(r){r.classList.remove('tgs-usb-ask');void r.offsetWidth;r.classList.add('tgs-usb-ask');}
      ga('variant_missing',{item_name:name,tgs_device:isMob()?'mobile':'desktop'});
    },true);
    d.addEventListener('change',function(e){
      var l=e.target&&e.target.closest?e.target.closest('#simple-variants label[data-tgs-usb]'):null;if(!l)return;
      [].forEach.call(d.querySelectorAll('#simple-variants label[data-tgs-usb]'),function(x){x.classList.toggle('is-on',x===l);});
      var r=usbRow();if(r)r.classList.remove('tgs-usb-ask');
      ga('variant_select',{item_name:name,tgs_usb:l.getAttribute('data-tgs-usb'),tgs_device:isMob()?'mobile':'desktop'});
    },true);

    /* 1) sticky bar */
    var sb=el('div','tgs-sb');sb.setAttribute('role','region');sb.setAttribute('aria-label',NL?t('buy_aria','').replace('{name}',name):'Buy '+name);
    sb.innerHTML='<div class="tgs-sb__in"><div class="tgs-sb__info"><span class="tgs-sb__name"></span><span class="tgs-sb__price"><b></b>'+t('excl','excl. VAT')+'</span><span class="tgs-sb__note"></span></div>'+
      '<button type="button" class="tgs-sb__chat" aria-label="'+t('chat_aria','Chat with us')+'"></button><button type="button" class="tgs-pill tgs-sb__atc">'+t('atc','Add to cart')+'</button></div>';
    sb.querySelector('.tgs-sb__name').textContent=name;
    sb.querySelector('.tgs-sb__note').textContent=lic?t('note_lic','Licence by e-mail'):t('note_hw',"Free EU delivery · dispatched within 3 business days");
    var pb=sb.querySelector('.tgs-sb__price b'),atc=sb.querySelector('.tgs-sb__atc'),added=false;
    function upd(){pb.textContent=price();}
    upd();body.appendChild(sb);
    function setH(){html.style.setProperty('--tgs-sb-h',sb.offsetHeight+'px');}
    atc.addEventListener('click',function(){
      if(added){ga('sticky_atc_click',{item_name:name,tgs_action:'go_to_cart'});location.href=cartUrl();return;}
      ga('sticky_atc_click',{item_name:name,value:num(),currency:'EUR',tgs_device:isMob()?'mobile':'desktop'});
      if(usbMissing()){usbAsk('sticky');return;} /* v1.6: bez zvoleného konektoru místo červené chyby sjet k otázce */
      window.tgsStickyAddTs=Date.now();
      btn.click(); /* native Shoptet add to cart of the product on this page (its own GA4/Meta add_to_cart) */
    });
    d.addEventListener('ShoptetCartUpdated',function(){if(Date.now()-(window.tgsFcAddTs||0)<10000)return;added=true;atc.textContent=t('go_cart','Go to cart');});
    var chat=sb.querySelector('.tgs-sb__chat');
    function bubble(){return d.querySelector('.woot-widget-bubble:not(.woot--close)');}
    chat.addEventListener('click',function(){var b=bubble();if(b){b.click();ga('chat_open',{tgs_from:'sticky_bar'});}});
    var n=0,civ=setInterval(function(){if(bubble()){sb.classList.add('has-chat');clearInterval(civ);}else if(++n>90)clearInterval(civ);},2000);
    var vis=true,below=true;
    function apply(){var on=!vis&&(isMob()||!below);sb.classList.toggle('is-on',on);html.classList.toggle('tgs-sb-on',on);if(on)setH();}
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){var e=es[es.length-1];vis=e.isIntersecting;below=e.boundingClientRect.top>0;upd();apply();},{threshold:0}).observe(row);
    }
    window.addEventListener('resize',function(){apply();},{passive:true});
  }

  /* ---------- 3) after add to cart ---------- */
  function toast(){
    if(body.classList.contains('ordering-process')||/\bin-(cart|warenkorb|kosar|koszyk|carrito|cesta|carrello|panier|cos-de-cumparaturi|kalathi)\b/.test(body.className))return;
    var last='',tm;
    d.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('.add-to-cart-button,.btn-cart');if(!b)return;
      var l=b.getAttribute('aria-label')||'';last=l.replace(DE?/^(Add to cart|In den Warenkorb( legen)?)\s*/i:HU?/^(Add to cart|Kosárba( teszem| tesz| helyez)?)\s*:?\s*/i:PL?/^(Add to cart|(Dodaj )?do koszyka)\s*:?\s*/i:ES?/^(Add to cart|Añadir a la cesta)\s*:?\s*/i:IT?/^(Add to cart|Aggiungi al carrello)\s*:?\s*/i:FR?/^(Add to cart|Ajouter au panier)\s*:?\s*/i:DU?/^(Add to cart|(Toevoegen aan|In|Voeg toe aan) (de )?winkelwagen( plaatsen| leggen)?)\s*:?\s*/i:RO?/^(Add to cart|(Adaug[ăa] )?[îi]n co[șsş]( de cumpărături)?)\s*:?\s*/i:EL?/^(Add to cart|Προσθήκη στο καλάθι)\s*:?\s*/i:/^Add to cart\s*/i,'')||txt(d.querySelector('.p-detail-inner-header h1'));
    },true);
    var t=el('div','tgs-toast');t.setAttribute('role','status');t.setAttribute('aria-live','polite');
    t.innerHTML='<p class="tgs-toast__t"><span><b>'+tr('toast_t','Added to your cart')+'</b><span class="tgs-toast__n"></span></span></p><div class="tgs-toast__a"><a class="tgs-pill" href="'+cartUrl()+'">'+tr('go_cart','Go to cart')+'</a><button type="button" class="tgs-toast__c">'+tr('toast_c','Continue shopping')+'</button></div><button type="button" class="tgs-toast__x" aria-label="'+tr('close','Close')+'">×</button>';
    body.appendChild(t);
    function hide(){t.classList.remove('is-on');html.classList.remove('tgs-toast-on');}
    t.querySelector('.tgs-pill').addEventListener('click',function(){ga('atc_panel_click',{tgs_action:'go_to_cart'});});
    t.querySelector('.tgs-toast__c').addEventListener('click',function(){ga('atc_panel_click',{tgs_action:'continue'});hide();});
    t.querySelector('.tgs-toast__x').addEventListener('click',hide);
    d.addEventListener('ShoptetCartUpdated',function(){
      if(Date.now()-(window.tgsFcAddTs||0)<10000)return; /* the fleet calculator shows its own "Added to cart" line */
      t.querySelector('.tgs-toast__n').textContent=last;
      html.classList.add('tgs-toast-on');t.classList.add('is-on');
      clearTimeout(tm);tm=setTimeout(hide,12000);
    });
  }

  /* ---------- 4) cart note ---------- */
  /* Holiday closure 24. 12. 2026 – 3. 1. 2027 (Libor 24. 12. 2026): the cart says orders are processed from Mon 4 Jan instead of the usual lead times; Shoptet's computed delivery date is hidden. Ends by itself on 4 Jan 00:00 Prague time. */
  var HOL=Date.now()<Date.UTC(2027,0,3,23,0,0);
  function cart(){
    if(!/\bin-(cart|warenkorb|kosar|koszyk|carrito|cesta|carrello|panier|cos-de-cumparaturi|kalathi)\b/.test(body.className)||d.querySelector('.tgs-cartnote'))return;
    var rows=[].slice.call(d.querySelectorAll('.cart-table tr[data-micro="cartItem"] td.p-name a.main-link'));if(!rows.length)return;
    if(HOL)try{var hr=rows[0].closest('#cart-wrapper,.cart-inner,.content-inner,main')||body;[].slice.call(hr.querySelectorAll('strong')).forEach(function(x){if(/^\s*\d{1,2}[.\/]\s?\d{1,2}[.\/]\s?\d{4}\s*$/.test(x.textContent)&&x.parentNode&&x.parentNode.children.length===1)x.parentNode.style.display='none';});}catch(e){}
    var lic=0,oth=0;rows.forEach(function(a){if(LIC.test(path(a.getAttribute('href'))))lic++;else oth++;});
    var n=el('div','tgs-cartnote'),h='';
    if(HOL)h='<p>'+t('cart_hol','<b>Holiday closure: 24 December – 3 January.</b> Orders placed during this time are processed from Monday, 4 January. Licences are sent by e-mail and devices are dispatched from that day.')+'</p>';
    else if(lic&&!oth)h='<p>'+t('cart_lic','<b>Licence by e-mail – no shipping costs.</b> Sent within 2 business days, usually the same day with card payment.')+'</p>';
    else{h='<p>'+t('cart_ship',"<b>Free delivery across the EU.</b> Dispatched within 3 business days · delivered in 2–5 days.")+'</p>';
      if(lic)h+='<p>'+t('cart_lic2','Licences are sent by e-mail within 2 business days, usually the same day with card payment.')+'</p>';}
    h+='<p>'+t('cart_vat','Price excl. VAT. VAT of your delivery country is added at checkout; EU companies with a valid VAT ID pay 0 % (reverse charge).')+'</p>';
    n.innerHTML='<div>'+h+'</div>';
    var ref=d.querySelector('.cart-content .delivery-time')||d.querySelector('.cart-table');
    if(ref)ref.parentNode.insertBefore(n,ref.nextSibling);
  }

  /* ---------- 5) 404 + search ---------- */
  function notFound(){
    if(!body.classList.contains('in-404'))return;
    var c=d.querySelector('.empty-content-404');if(!c||c.classList.contains('tgs-404'))return;
    c.innerHTML='<h1 data-testid="pageHeader">'+t('nf_h','Page not found')+'</h1><p>'+t('nf_p','The page may have moved or no longer exists. Choose a category below or try TAGRA free.')+'</p>'+cats()+
      '<a class="tgs-pill" href="'+(HU?'https://tagra.app/hu/ingyenes-probaverzio/':PL?'https://tagra.app/pl/wyprobuj/':ES?'https://tagra.app/es/prueba-gratis/':IT?'https://tagra.app/it/prova-gratuita/':FR?'https://tagra.app/fr/essai-gratuit/':DU?'https://tagra.app/nl/gratis-proefversie/':RO?'https://tagra.app/ro/incercare-gratuita/':EL?'https://tagra.app/el/dokimi/':DE?'https://tagra.app/de/testen/':'https://tagra.app/try/')+'?src=shop404" target="_blank" rel="noopener">'+t('try30','Try TAGRA free for 30 days')+'</a>';
    c.classList.add('tgs-404');
  }
  function search(){
    if(!body.classList.contains('type-search')||d.querySelector('.tgs-srch'))return;
    var c=d.getElementById('content');if(!c)return;
    var s=el('div','tgs-srch');s.innerHTML='<h2>'+t('sr_h','Browse by category')+'</h2><p>'+t('sr_p','Select a category below to find the right product.')+'</p>'+cats();
    c.insertBefore(s,c.firstChild);
  }


  /* ---------- 7) free EU delivery (v1.5, 21. 11. 2026): top bar on every page + badge on product pages with hardware ---------- */
  var FS={"en": {"S1": "Free delivery across the EU", "S5": "Free delivery to every EU country · licences by e-mail, usually the same day"}, "de": {"S1": "Kostenloser EU-Versand", "S5": "Kostenloser Versand in jedes EU-Land · Lizenzen per E-Mail, meist noch am selben Tag"}, "pl": {"S1": "Darmowa dostawa w całej UE", "S5": "Darmowa dostawa do każdego kraju UE · licencje e-mailem, zwykle tego samego dnia"}, "hu": {"S1": "Ingyenes szállítás az EU-ban", "S5": "Ingyenes szállítás az EU minden országába · licencek e-mailben, általában még aznap"}, "ro": {"S1": "Livrare gratuită în toată UE", "S5": "Livrare gratuită în orice țară din UE · licențe prin e-mail, de obicei în aceeași zi"}, "fr": {"S1": "Livraison offerte dans l’UE", "S5": "Livraison offerte dans tous les pays de l’UE · licences par e-mail, généralement le jour même"}, "el": {"S1": "Δωρεάν παράδοση σε όλη την ΕΕ", "S5": "Δωρεάν παράδοση σε κάθε χώρα της ΕΕ · άδειες χρήσης μέσω e-mail, συνήθως την ίδια ημέρα"}, "it": {"S1": "Spedizione gratuita in UE", "S5": "Spedizione gratuita in ogni paese dell’UE · licenze via e-mail, di solito il giorno stesso"}, "nl": {"S1": "Gratis bezorging in de EU", "S5": "Gratis bezorging in elk EU-land · licenties per e-mail, meestal dezelfde dag"},"ro":{"S1":"Transport gratuit în toată UE","S5":"Transport gratuit în fiecare țară din UE · licențe prin e-mail, de obicei în aceeași zi"},"el":{"S1":"Δωρεάν αποστολή σε όλη την ΕΕ","S5":"Δωρεάν αποστολή σε κάθε χώρα της ΕΕ · άδειες χρήσης μέσω e-mail, συνήθως την ίδια ημέρα"}, "es": {"S1": "Envío gratis a toda la UE", "S5": "Envío gratis a todos los países de la UE · licencias por e-mail, normalmente el mismo día"}, "it": {"S1": "Consegna gratuita in tutta l’UE", "S5": "Consegna gratuita in ogni Paese UE · licenze via e-mail, di norma lo stesso giorno"}},F=FS[LG]||FS.en;
  var TRUCK='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 5h13v11H1z"/><path d="M14 9h4l4 4v3h-8z"/><circle cx="5.5" cy="18" r="2"/><circle cx="18.5" cy="18" r="2"/></svg>';
  function freeShip(){
    if(!d.getElementById('tgs-fs-css')){var st=el('style');st.id='tgs-fs-css';st.textContent=
      '.tgs-fsbar{background:linear-gradient(90deg,#3f6f12,#5d9619);color:#fff;font:600 14px/1.35 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-align:center;padding:8px 14px;display:flex;align-items:center;justify-content:center;gap:8px;letter-spacing:.1px}'+
      '.tgs-fsbar b{font-weight:800;text-transform:uppercase;letter-spacing:.4px}.tgs-fsbar svg{flex:0 0 auto}'+
      '.tgs-fsbadge{display:inline-flex;align-items:center;gap:8px;margin:10px 0 4px;padding:7px 12px;border-radius:999px;background:#eef6e3;color:#3d6b10;border:1px solid #b9d98f;font:700 14px/1.2 -apple-system,"Segoe UI",Roboto,Arial,sans-serif}'+
      '@media(max-width:767px){.tgs-fsbar{font-size:13px;padding:7px 10px}.tgs-fsbar .tgs-fsbar__more{display:none}}';
      (d.head||body).appendChild(st);}
    if(!d.querySelector('.tgs-fsbar')){
      var parts=F.S5.split(' · ');
      var bar=el('div','tgs-fsbar');bar.setAttribute('role','note');
      bar.innerHTML=TRUCK+'<span><b></b><span class="tgs-fsbar__more"></span></span>';
      bar.querySelector('b').textContent=parts[0];
      if(parts[1])bar.querySelector('.tgs-fsbar__more').textContent=' · '+parts.slice(1).join(' · ');
      var w=d.querySelector('.overall-wrapper');
      if(w)w.insertBefore(bar,w.firstChild);else body.insertBefore(bar,body.firstChild);
    }
    if(!body.classList.contains('type-detail'))return;
    var detail=d.querySelector('.p-detail');if(!detail||detail.querySelector('.tgs-fsbadge'))return;
    var m=detail.querySelector('meta[itemprop="url"]'),url=path(m?m.getAttribute('content'):location.pathname);
    if(LIC.test(url))return; /* licence only: delivered by e-mail, nothing to ship */
    var pw=detail.querySelector('.p-final-price-wrapper');if(!pw)return;
    var bg=el('div','tgs-fsbadge');bg.innerHTML=TRUCK+'<span></span>';bg.querySelector('span').textContent=F.S1;
    pw.parentNode.insertBefore(bg,pw.nextSibling);
  }

  /* phone / mail clicks anywhere in the shop layer */
  function links(){
    d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="tel:"]');if(a&&!a.hasAttribute('data-tgs-ev'))ga('phone_click',{tgs_from:body.className.match(/type-[a-z]+/)?body.className.match(/type-[a-z]+/)[0]:''});},true);
  }

  /* checkout step 2: phone is optional in Shoptet (licences go by e-mail); a parcel needs it for the courier */
  function phoneCourier(){
    var ph=d.getElementById('phone');if(!ph||!ph.form||!/orderingProcess/i.test(ph.form.getAttribute('action')||''))return;
    var box=d.querySelector('[class*=summary]');if(!box)return;
    var s=txt(box);if(!/\d/.test(s)||/Electronic delivery|Elektronische Lieferung|Elektronischer Versand|Elektronikus kézbesítés|Elektronikus szállítás|Dostawa elektroniczna|Wysyłka elektroniczna/i.test(s))return;
    ph.setAttribute('required','required');ph.setAttribute('aria-required','true');
    var lab=d.querySelector('label[for="phone"]');if(lab&&lab.textContent.indexOf('*')<0)lab.insertAdjacentHTML('beforeend',' <span class="required-asterisk">*</span>');
    ph.form.addEventListener('submit',function(e){
      if((ph.value||'').replace(/\D/g,'').length>=6)return;
      e.preventDefault();e.stopImmediatePropagation();
      var n=d.getElementById('tgs-ph-msg');
      if(!n){n=el('div','tgs-ph-msg');n.id='tgs-ph-msg';n.setAttribute('role','alert');n.style.cssText='color:#c62828;font-size:14px;margin-top:6px';ph.parentNode.appendChild(n);}
      n.textContent=t('ph_msg','Please enter a phone number – the courier needs it to deliver your parcel.');ph.focus();
    },true);
  }

  function run(){[freeShip,cookieBar,product,toast,cart,notFound,search,links,phoneCourier].forEach(function(f){try{f();}catch(e){if(window.console)console.warn('tgs-cro',e);}});}
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',run);else run();
})();
