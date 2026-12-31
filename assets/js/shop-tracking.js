/* TAGRA Shop (shop.tagra.app) – externí měřicí a chatové skripty.
   Vkládá se v Shoptetu: Vzhled a obsah → Editor → HTML kód → Patička:
   <script src="https://tagra.app/assets/js/shop-tracking.js?v=1" defer></script>  (v1.1 8. 11. 2026: chat až po volbě cookies)
   v1.2 (21. 11. 2026): místo výchozí zelené bubliny Jarabotu mávající robot (stejný jako truckmall.cz / tdt.cz,
   obrázky z tdt.cz) s textem v jazyce stránky; klik otevře Jarabot ($chatwoot.toggle).
   v1.3 (24. 12. 2026): robot už na telefonu nezakrývá tlačítko „Do košíku“ ve spodní liště (skryje se, když je lišta vidět,
   a v objednávce); na počítači se zvedne nad lištu.
   v1.4 (24. 12. 2026): na telefonu je robot na stránce produktu skrytý celý (chat je pod ikonou ve spodní liště).
   (HTML kódy v Shoptetu mají limit 8 192 znaků, proto externí soubor.)
   GA4 se NEvkládá sem – běží přes nativní propojení Shoptetu (G-92253QFBNX, cross-domain tagra.app).
   1) Microsoft Clarity – od 11. 12. 2026 STEJNÝ projekt jako tagra.app (wt18054m0r), aby byla vidět celá cesta
      tagra.app → shop.tagra.app v jedné relaci (Clarity cookies jsou na .tagra.app); dřív samostatný „TAGRA Shop“ z89q96s7bd
      (historie do 11. 12. zůstává tam). Stránky shopu mají v Clarity tag site=shop. Jen po souhlasu s analytickými cookies.
      Po načtení se posílá consentv2: bez něj Clarity v EHP nepoužívá cookies
      a každé zobrazení stránky počítá jako nového uživatele.
   2) Jarabot – schránka „TAGRA Shop“ (#938), jazyk podle <html lang>.
   0) Meta Pixel 1445469577001824 vkládá Shoptet sám (nativní propojení), ale jako
      <script type="text/plain" data-cookiecategory="analytics"> – tedy po souhlasu
      jen s ANALYTICKÝMI cookies, a naopak NE po souhlasu jen s marketingovými.
      Pixel je reklamní měření → kategorie musí být „personalisation“ (marketing).
      Tento soubor se načítá s defer, tj. před DOMContentLoaded, kdy Shoptet
      (initCookieConsent.run) aktivuje skripty podle data-cookiecategory –
      proto stačí kategorii přepsat tady. Jakmile to Shoptet opraví sám, je to no-op. */
(function (w, d) {
  'use strict';

  /* ---------- 0) Meta Pixel → marketingový souhlas ---------- */
  try {
    var gated = d.querySelectorAll('script[data-cookiecategory="analytics"]');
    for (var gi = 0; gi < gated.length; gi++) {
      var gt = gated[gi].text || '';
      if (gt.indexOf('fbevents.js') !== -1 || gt.indexOf('fbq(') !== -1) {
        gated[gi].setAttribute('data-cookiecategory', 'personalisation');
      }
    }
  } catch (e) {}

  /* ---------- 1) Clarity (consent-gated) ---------- */
  var CLARITY_ID = 'wt18054m0r';
  function loadClarity() {
    if (w.__tgsClarity) return;
    w.__tgsClarity = 1;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(w, d, 'clarity', 'script', CLARITY_ID);
    /* Volá se jen po souhlasu s analytikou; reklamní úložiště zůstává zakázané. */
    w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    try { w.clarity('set', 'site', 'shop'); } catch (e) {}
  }
  function analyticsAllowed() {
    try {
      var m = d.cookie.match(/(?:^|;\s*)CookiesConsent=([^;]*)/);
      return !!m && decodeURIComponent(m[1]).indexOf('analytics') !== -1;
    } catch (e) { return false; }
  }
  function bindConsent() {
    try {
      if (w.shoptet && w.shoptet.consent && typeof w.shoptet.consent.onAccept === 'function') {
        w.shoptet.consent.onAccept(function (agreements) {
          if (agreements && agreements.indexOf('analytics') !== -1) loadClarity();
        });
      }
    } catch (e) {}
  }
  if (analyticsAllowed()) loadClarity();
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bindConsent);
  else bindConsent();

  /* ---------- 3) Lišta cookies v jazyce stránky (11. 12. 2026, audit cesty zákazníka) ----------
     Shoptet má text lišty pro EL/ES/FR/IT/NL/PL/RO jen anglicky a odkaz „More information“ vede na EN
     zásady. Překlad crew (GPT + Gemini). Až se texty doplní v Shoptetu (Nastavení → Cookies), je to no-op
     pro jazyky, kde text už anglický není. */
  try {
    var CK = {"de":{"h":"Cookie-Einwilligung"},"hu":{"h":"Hozzájárulás a sütik használatához"},"el":{"h":"Συγκατάθεση για τη χρήση cookies","b":"Χρησιμοποιούμε cookies για να εξατομικεύουμε το περιεχόμενο και τις διαφημίσεις, να παρέχουμε λειτουργίες μέσων κοινωνικής δικτύωσης και να αναλύουμε την επισκεψιμότητά μας. Μπορείτε να αποδεχτείτε όλα τα cookies, να απορρίψετε τα μη απαραίτητα ή να επιλέξετε στις ρυθμίσεις.","m":"Περισσότερες πληροφορίες"},"es":{"h":"Consentimiento de cookies","b":"Utilizamos cookies para personalizar el contenido y los anuncios, ofrecer funciones de redes sociales y analizar nuestro tráfico. Puedes aceptar todas las cookies, rechazar las no esenciales o elegir en la configuración.","m":"Más información"},"fr":{"h":"Consentement aux cookies","b":"Nous utilisons des cookies pour personnaliser le contenu et les publicités, proposer des fonctionnalités de réseaux sociaux et analyser notre trafic. Vous pouvez accepter tous les cookies, refuser ceux qui ne sont pas essentiels ou faire votre choix dans les paramètres.","m":"Plus d’informations"},"it":{"h":"Consenso all’uso dei cookie","b":"Utilizziamo i cookie per personalizzare contenuti e annunci, offrire funzionalità dei social media e analizzare il nostro traffico. È possibile accettare tutti i cookie, rifiutare quelli non essenziali o scegliere nelle impostazioni.","m":"Maggiori informazioni"},"nl":{"h":"Toestemming voor cookies","b":"We gebruiken cookies om content en advertenties te personaliseren, functies voor sociale media aan te bieden en ons verkeer te analyseren. U kunt alle cookies accepteren, niet-essentiële cookies weigeren of uw voorkeuren instellen via de instellingen.","m":"Meer informatie"},"pl":{"h":"Zgoda na pliki cookie","b":"Używamy plików cookie, aby personalizować treści i reklamy, udostępniać funkcje mediów społecznościowych i analizować ruch w naszej witrynie. Mogą Państwo zaakceptować wszystkie pliki cookie, odrzucić te, które nie są niezbędne, lub dokonać wyboru w ustawieniach.","m":"Więcej informacji"},"ro":{"h":"Consimțământ pentru cookie-uri","b":"Folosim cookie-uri pentru a personaliza conținutul și reclamele, a oferi funcții de rețele sociale și a analiza traficul pe site. Puteți accepta toate cookie-urile, le puteți respinge pe cele neesențiale sau vă puteți alege preferințele din setări.","m":"Mai multe informații"}};
    var ckl = ((d.documentElement.getAttribute('lang') || 'en').slice(0, 2) || 'en').toLowerCase();
    var ck = CK[ckl];
    var bar = d.querySelector('.js-siteCookies');
    if (ck && bar) {
      var hh = bar.querySelector('#siteCookiesHeading');
      if (hh && ck.h) hh.textContent = ck.h;
      var tp = bar.querySelector('.siteCookies__text p');
      if (tp && ck.b && /^We use cookies/.test(tp.textContent.trim())) {
        tp.textContent = ck.b + ' ';
        var la = d.createElement('a');
        la.href = 'https://shop.tagra.app/' + ckl + '/privacy-policy/';
        la.textContent = ck.m;
        tp.appendChild(la); tp.appendChild(d.createTextNode('.'));
      }
    }
  } catch (e) {}

  /* ---------- 4) Hardware se posílá přepravcem, licence e-mailem (Libor 11. 12. 2026) ----------
     Košík s fyzickým zbožím (váha > 0: čtečka, TAGRA TRUCKER / TRUCKER 2 s čtečkou, zařízení) nesmí nabídnout
     „Electronic delivery (TAGRA licence)“ (shippingId 90) – Shoptet ji u TRUCKER/čtečky dokonce předvybral.
     Tady: skrýt volbu 90, vybrat „Parcel delivery“ (96) a zobrazit vysvětlení v jazyce stránky (crew GPT+Gemini).
     Trvalá oprava = v Shoptetu u produktů 45, 93, 90 zapnout Logistika → Atypická doprava (jako DOWNLOAD BOX II S). */
  try {
    var SM = {"cs":{"a":"Čtečku karet vám doručí přepravní společnost. Licenci programu TAGRA dostanete e-mailem.","b":"Zboží vám doručí přepravní společnost."},"en":{"a":"The card reader will be delivered by a carrier. You will receive the TAGRA program licence by email.","b":"Your order will be delivered by a carrier."},"de":{"a":"Das Kartenlesegerät wird Ihnen per Versanddienstleister zugestellt. Die Lizenz für das Programm TAGRA erhalten Sie per E-Mail.","b":"Die Ware wird Ihnen per Versanddienstleister zugestellt."},"el":{"a":"Η συσκευή ανάγνωσης καρτών θα σας παραδοθεί από μεταφορική εταιρεία. Θα λάβετε την άδεια χρήσης του προγράμματος TAGRA μέσω email.","b":"Τα προϊόντα θα σας παραδοθούν από μεταφορική εταιρεία."},"es":{"a":"Una empresa de transporte te entregará el lector de tarjetas. Recibirás la licencia del programa TAGRA por correo electrónico.","b":"Una empresa de transporte te entregará los productos."},"fr":{"a":"Le lecteur de cartes vous sera livré par un transporteur. Vous recevrez la licence du programme TAGRA par e-mail.","b":"Les articles vous seront livrés par un transporteur."},"hu":{"a":"A kártyaolvasót egy fuvarozó cég kézbesíti Önnek. A TAGRA program licencét e-mailben kapja meg.","b":"Az árut egy fuvarozó cég kézbesíti Önnek."},"it":{"a":"Il lettore di carte sarà consegnato tramite corriere. Riceverà la licenza del programma TAGRA via e-mail.","b":"La merce sarà consegnata tramite corriere."},"nl":{"a":"De kaartlezer wordt geleverd door een vervoerder. U ontvangt de licentie voor het programma TAGRA per e-mail.","b":"De bestelling wordt geleverd door een vervoerder."},"pl":{"a":"Czytnik kart zostanie dostarczony przez firmę kurierską. Licencję na program TAGRA otrzymają Państwo e-mailem.","b":"Towar dostarczy Państwu firma transportowa."},"ro":{"a":"Cititorul de carduri vă va fi livrat de o firmă de transport. Veți primi licența programului TAGRA prin e-mail.","b":"Produsele vă vor fi livrate de o firmă de transport."}};
    var sml = ((d.documentElement.getAttribute('lang') || 'en').slice(0, 2) || 'en').toLowerCase();
    var smt = SM[sml] || SM.en;
    var dli = null;
    (w.dataLayer || []).forEach(function (x) { if (x && x.shoptet) dli = x.shoptet; });
    var items = dli && dli.cartInfo && dli.cartInfo.cartItems || [];
    var phys = items.some(function (it) { return +it.weight > 0; });
    var lic = items.some(function (it) { return /TAGRA/i.test(it.name || ''); });
    if (dli && phys && (dli.pageType === 'billingAndShipping' || dli.pageType === 'cart')) {
      var msg = lic ? smt.a : smt.b;
      var note = d.createElement('p');
      note.className = 'tgs-ship-note';
      note.setAttribute('role', 'note');
      note.style.cssText = 'margin:0 0 12px;padding:10px 14px;border-radius:10px;background:#eaf3f8;color:#123a6b;font-weight:600;line-height:1.4';
      note.textContent = '\u{1F69A} ' + msg;
      if (dli.pageType === 'billingAndShipping') {
        var e90 = d.getElementById('shipping-90'), r96 = d.getElementById('shippingId-96');
        if (e90 && r96) {
          var r90 = d.getElementById('shippingId-90');
          e90.style.display = 'none';
          if (r90) r90.disabled = true;
          if (!r96.checked) { r96.checked = true; try { r96.click(); } catch (e) {} r96.dispatchEvent(new Event('change', { bubbles: true })); }
        }
        var box = d.querySelector('.co-delivery-method');
        var h = box && box.querySelector('h2');
        if (h && !d.querySelector('.tgs-ship-note')) h.parentNode.insertBefore(note, h.nextSibling);
      } else {
        var anchor = d.querySelector('.cart-summary, .summary-wrapper, .next-step');
        if (anchor && !d.querySelector('.tgs-ship-note')) anchor.parentNode.insertBefore(note, anchor);
      }
    }
  } catch (e) {}

  /* ---------- 5) Společný souhlas s cookies web ↔ shop (Libor 12. 12. 2026) ----------
     Cookie 'tmx_cc' na .tagra.app = "a1m0t<ms>" (zapisuje i consent.js na tagra.app).
     - Kdo už se rozhodl na tagra.app (jen vše / nic), toho se shop znovu neptá: klikneme za něj stejnou volbu v liště Shoptetu.
     - Volba v liště Shoptetu (CookiesConsent: analytics / personalisation) se zapíše do tmx_cc → platí i na tagra.app.
     - Smíšená volba (jen analytika) → lišta zůstane, zákazník volí sám. */
  try {
    var BOTH = {"en":"Your choice applies to both the website tagra.app and the online shop shop.tagra.app.","cs":"Vaše volba platí pro web tagra.app i pro e-shop shop.tagra.app.","sk":"Vaša voľba platí pre web tagra.app aj pre e-shop shop.tagra.app.","de":"Ihre Auswahl gilt sowohl für die Website tagra.app als auch für den Onlineshop shop.tagra.app.","el":"Η επιλογή σας ισχύει τόσο για τον ιστότοπο tagra.app όσο και για το ηλεκτρονικό κατάστημα shop.tagra.app.","es":"Su elección se aplica tanto al sitio web tagra.app como a la tienda online shop.tagra.app.","fr":"Votre choix s’applique à la fois au site tagra.app et à la boutique en ligne shop.tagra.app.","hu":"Az Ön választása a tagra.app weboldalra és a shop.tagra.app webáruházra egyaránt érvényes.","it":"La scelta si applica sia al sito web tagra.app sia al negozio online shop.tagra.app.","nl":"Uw keuze geldt voor zowel de website tagra.app als de webshop shop.tagra.app.","pl":"Dokonany wybór obowiązuje zarówno w witrynie tagra.app, jak i w sklepie internetowym shop.tagra.app.","ro":"Opțiunea dumneavoastră se aplică atât site-ului tagra.app, cât și magazinului online shop.tagra.app."};
    var ccl = ((d.documentElement.getAttribute('lang') || 'en').slice(0, 2) || 'en').toLowerCase();
    var getCk = function (n) { var m = d.cookie.match(new RegExp('(?:^|;\\s*)' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : null; };
    var brw = function (a, m) { d.cookie = 'tmx_cc=a' + a + 'm' + m + 't' + Date.now() + ';domain=.tagra.app;path=/;max-age=15552000;secure;samesite=lax'; };
    var sync = function () {
      var sc = getCk('CookiesConsent'); if (!sc) return false;
      var cons = ''; try { cons = JSON.parse(sc).consent || ''; } catch (e) { cons = sc; }
      var val = 'a' + (/analytics/.test(cons) ? 1 : 0) + 'm' + (/personalisation|marketing/.test(cons) ? 1 : 0);
      var last = null; try { last = w.localStorage.getItem('tmx_shop_cc'); } catch (e) {}
      if (val !== last) { brw(val.charAt(1), val.charAt(3)); try { w.localStorage.setItem('tmx_shop_cc', val); } catch (e) {} }
      return true;
    };
    var cbar = d.querySelector('.js-siteCookies');
    var cp = cbar && cbar.querySelector('.siteCookies__text p');
    if (cp && BOTH[ccl] && cp.textContent.indexOf('shop.tagra.app') < 0) {
      var lk = cp.querySelector('a');
      var sp = d.createTextNode(BOTH[ccl] + ' ');
      if (lk) cp.insertBefore(sp, lk); else cp.appendChild(d.createTextNode(' ' + BOTH[ccl]));
    }
    if (cbar) cbar.classList.add('tgs-ck'); /* text is final – shop.css shows the bar */
    if (!sync()) {
      var br = (getCk('tmx_cc') || '').match(/^a([01])m([01])t\d+/);
      if (br && cbar && br[1] === br[2]) {
        var pick = function () {
          var btn = cbar.querySelector('.js-cookiesConsentSubmit[value="' + (br[1] === '1' ? 'all' : 'reject') + '"]');
          if (btn && !getCk('CookiesConsent')) btn.click();
        };
        if (d.readyState === 'complete') setTimeout(pick, 0); else w.addEventListener('load', function () { setTimeout(pick, 0); });
      }
      // po vlastní volbě zákazníka v liště přenést na tagra.app
      d.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('.js-cookiesConsentSubmit, .js-cookiesSettingsSubmit, [data-testid="buttonCookiesSettingsSave"]') : null;
        if (t) setTimeout(sync, 800);
      }, true);
    }
  } catch (e) {}

  /* ---------- 2) Jarabot chat ---------- */
  var JB_URL = 'https://chat.jarabot.com';
  var JB_TOKEN = 'jyUtceUtsv6pWeAch7c33bkJ';
  var lang = ((d.documentElement.getAttribute('lang') || 'en').slice(0, 2) || 'en').toLowerCase();
  /* v1.2: výchozí bublinu skrýt, místo ní robot */
  w.jarabotSettings = w.chatwootSettings = { hideMessageBubble: true, position: 'right', locale: lang };

  /* Texty robota (crew Gemini, 21. 11. 2026) */
  var TX = {
    en: { t: 'Need help?', s: 'Our assistant replies instantly', a: 'Open chat with the TAGRA assistant' },
    de: { t: 'Brauchen Sie Hilfe?', s: 'Unser Assistent antwortet sofort', a: 'Chat mit dem TAGRA-Assistenten öffnen' },
    pl: { t: 'Potrzebują Państwo pomocy?', s: 'Nasz asystent odpowiada natychmiast', a: 'Otwórz czat z asystentem TAGRA' },
    hu: { t: 'Segítségre van szüksége?', s: 'Asszisztensünk azonnal válaszol', a: 'Csevegés megnyitása a TAGRA asszisztenssel' },
    es: { t: '¿Necesitas ayuda?', s: 'Nuestro asistente responde al instante', a: 'Abrir chat con el asistente de TAGRA' },
    it: { t: 'Ha bisogno di aiuto?', s: 'Il nostro assistente risponde subito', a: "Apri la chat con l'assistente TAGRA" },
    fr: { t: "Besoin d'aide ?", s: 'Notre assistant répond instantanément', a: "Ouvrir le chat avec l'assistant TAGRA" },
    nl: { t: 'Hulp nodig?', s: 'Onze assistent antwoordt direct', a: 'Open chat met de TAGRA-assistent' },
    ro: { t: 'Aveți nevoie de ajutor?', s: 'Asistentul nostru răspunde instantaneu', a: 'Deschideți chatul cu asistentul TAGRA' },
    el: { t: 'Χρειάζεστε βοήθεια;', s: 'Ο βοηθός μας απαντά αμέσως', a: 'Άνοιγμα συνομιλίας με τον βοηθό TAGRA' }
  };
  var tx = TX[lang] || TX.en;
  var IMG = 'https://www.tdt.cz/assets/img/chat/';
  var ROBOT_CSS = '#tgs-chat{position:fixed;right:22px;bottom:22px;z-index:2147482000;display:flex;align-items:flex-end;gap:12px;cursor:pointer;border:0;background:none;padding:0;margin:0;font:inherit;transition:bottom .35s ease}'
    + '#tgs-chat .lbl{background:#fff;color:#123a6b;font-weight:600;font-size:15px;line-height:1.25;padding:10px 14px;border-radius:16px 16px 4px 16px;box-shadow:0 6px 24px rgba(16,42,80,.18);margin-bottom:10px;text-align:left;opacity:0;transform:translateX(8px);pointer-events:none;transition:opacity .3s ease,transform .3s ease;white-space:nowrap}'
    + '#tgs-chat .lbl small{display:block;font-weight:400;color:#4b5b70;font-size:13px}'
    + '#tgs-chat.peek .lbl,#tgs-chat:hover .lbl,#tgs-chat:focus-visible .lbl{opacity:1;transform:none}'
    + '#tgs-chat .av{position:relative;width:96px;height:82px;flex:0 0 96px;transition:transform .2s ease;filter:drop-shadow(0 6px 14px rgba(16,42,80,.30))}'
    + '#tgs-chat .av img{display:block;width:96px;height:auto;max-width:none;pointer-events:none;border:0;margin:0}'
    + '#tgs-chat .av img+img{position:absolute;left:0;top:0}'
    + '#tgs-chat .av .h{transform-origin:64.06% 65.85%;animation:tgsWave 6s ease-in-out .4s infinite}'
    + '#tgs-chat .av .g,#tgs-chat .av .e{transform-origin:41.7% 51.8%;animation:tgsHead 6s ease-in-out .4s infinite}'
    + '#tgs-chat .av .e{opacity:0;animation:tgsHead 6s ease-in-out .4s infinite,tgsBlink 6s linear .4s infinite}'
    + '@keyframes tgsHead{0%,100%{transform:rotate(0)}10%{transform:rotate(-4deg)}24%{transform:rotate(3deg)}38%{transform:rotate(0)}62%{transform:rotate(-2deg)}82%{transform:rotate(2.5deg)}}'
    + '@keyframes tgsWave{0%,36%,100%{transform:rotate(0)}5%{transform:rotate(-18deg)}11%{transform:rotate(12deg)}17%{transform:rotate(-16deg)}23%{transform:rotate(10deg)}29%{transform:rotate(-7deg)}33%{transform:rotate(3deg)}}'
    + '@keyframes tgsBlink{0%,46%,49%,84%,87%,100%{opacity:0}46.6%,48.4%,84.6%,86.4%{opacity:1}}'
    + '@media (hover:hover){#tgs-chat:hover .av{transform:translateY(-3px)}}'
    + '#tgs-chat:focus-visible{outline:3px solid #7cc242;outline-offset:4px;border-radius:40px}'
    + '.woot--bubble-holder{display:none!important}'
    /* 24. 12. 2026: klikatelný je jen obrázek robota. Dřív bylo klikatelné celé tlačítko včetně neviditelného popisku
       (na počítači pruh asi 290 × 82 px vlevo od robota), takže klik do obsahu v tom místě otevíral chat. */
    + '#tgs-chat{pointer-events:none}#tgs-chat .av{pointer-events:auto}'
    + '@media (max-width:600px){#tgs-chat{right:14px;bottom:14px}#tgs-chat .lbl{display:none}#tgs-chat .av{transform:scale(.86);transform-origin:bottom right}}'
    /* v1.3 (24. 12. 2026): robot ležel na telefonu na tlačítku „Do košíku“ ve spodní liště produktu (zakrýval 52–73 %
       tlačítka, klepnutí otevřelo chat místo košíku). Pravidla, která v shop.css platila pro výchozí bublinu, teď platí
       i pro robota: na telefonu se při spodní liště a v objednávce skryje (lišta má vlastní ikonu chatu),
       na počítači se zvedne nad lištu. */
    /* v1.4 (24. 12. 2026, crew 3 : 0): na telefonu je robot na stránce produktu skrytý celý – u hlavního tlačítka „Do košíku“
       ležel přes jeho pravý konec, kdykoli bylo tlačítko u spodního okraje. Chat zůstává pod ikonou ve spodní liště. */
    + '@media (max-width:767px){html.tgs-sb-on #tgs-chat,body.ordering-process #tgs-chat,body.type-detail #tgs-chat{opacity:0!important;visibility:hidden!important;pointer-events:none!important}}'
    + '@media (min-width:768px){html.tgs-sb-on #tgs-chat{bottom:calc(var(--tgs-sb-h,72px) + 14px)!important}}'
    + '@media (prefers-reduced-motion:reduce){#tgs-chat,#tgs-chat .av,#tgs-chat .lbl{transition:none}#tgs-chat .av .h,#tgs-chat .av .g{animation:none}#tgs-chat .av .e{animation:tgsBlink 6s linear infinite}}';
  function robot() {
    if (d.getElementById('tgs-chat') || !d.body) return;
    if (!d.getElementById('tgs-chat-css')) {
      var st = d.createElement('style'); st.id = 'tgs-chat-css'; st.textContent = ROBOT_CSS;
      (d.head || d.documentElement).appendChild(st);
    }
    var b = d.createElement('button'); b.type = 'button'; b.id = 'tgs-chat'; b.setAttribute('aria-label', tx.a);
    b.innerHTML = '<span class="lbl">' + tx.t + '<small>' + tx.s + '</small></span><span class="av" aria-hidden="true">'
      + '<img src="' + IMG + 'robot-chat-telo5.webp" alt="" width="96" height="82">'
      + '<img class="g" src="' + IMG + 'robot-chat-hlava2.webp" alt="" width="96" height="82">'
      + '<img class="e" src="' + IMG + 'robot-chat-mrk2.webp" alt="" width="96" height="82">'
      + '<img class="h" src="' + IMG + 'robot-chat-paze.webp" alt="" width="96" height="82"></span>';
    /* bez automaticke bubliny (24. 11. 2026) – text jen pri najeti mysi */
    b.addEventListener('click', function () {
      b.classList.remove('peek'); try { sessionStorage.setItem('tgsChatPeek', '1'); } catch (e) {}
      if (w.$chatwoot && w.$chatwoot.toggle) w.$chatwoot.toggle();
      (w.dataLayer = w.dataLayer || []).push({ event: 'chat_open' });
    });
    d.body.appendChild(b);
  }
  function loadChat() {
    if (w.__tgsChat) return;
    w.__tgsChat = 1;
    var g = d.createElement('script'), s = d.getElementsByTagName('script')[0];
    g.src = JB_URL + '/packs/js/sdk.js';
    g.defer = true; g.async = true;
    g.onload = function () {
      try { w.jarabotSDK.run({ websiteToken: JB_TOKEN, baseUrl: JB_URL }); } catch (e) {}
      robot();
    };
    s.parentNode.insertBefore(g, s);
  }
  /* Chat až po načtení stránky – nebrzdí LCP.
     8. 11. 2026: a až po rozhodnutí o cookies (cookie CookiesConsent existuje) – bublina na mobilu
     překrývala tlačítko Accept v cookie liště (audit #5/#14). Když lišta na stránce není, chat se načte hned. */
  function consentDecided() { return /(?:^|;\s*)CookiesConsent=/.test(d.cookie); }
  function cookieBarShown() {
    var c = d.querySelector('.js-siteCookies, .siteCookies');
    if (!c) return false;
    var cs = w.getComputedStyle(c);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && c.getBoundingClientRect().height > 0;
  }
  function chatWhenDecided() {
    if (consentDecided() || !cookieBarShown()) { loadChat(); return; }
    var n = 0, iv = setInterval(function () {
      if (consentDecided() || !cookieBarShown()) { clearInterval(iv); loadChat(); }
      else if (++n > 300) clearInterval(iv); /* 10 min */
    }, 2000);
    d.addEventListener('click', function () {
      setTimeout(function () { if (consentDecided() || !cookieBarShown()) loadChat(); }, 600);
    }, true);
  }
  if (d.readyState === 'complete') chatWhenDecided();
  else w.addEventListener('load', chatWhenDecided);
})(window, document);
