/* 4. 12. 2026: klíč zájemce z formuláře (try.js) → spojení kliknutí na stažení se zájemcem. */
function leadTokenParam() {
  var t = '';
  try { t = sessionStorage.getItem('tagra_lt') || ''; } catch (e) { /* nic */ }
  if (!t) { try { t = (JSON.parse(localStorage.getItem('tagra_trial_v1') || 'null') || {}).k || ''; } catch (e) { /* nic */ } }
  return /^[a-f0-9]{16}$/.test(t) ? '&t=' + t : '';
}
/* TAGRA shared nav behavior — loaded site-wide alongside nav.css.
   Currently handles: click-outside-to-close on the <details class="nav-lang"> dropdown. */
(function() {
  'use strict';
  document.addEventListener('click', function(e) {
    document.querySelectorAll('details.nav-lang[open]').forEach(function(el) {
      if (!el.contains(e.target)) {
        el.removeAttribute('open');
      }
    });
  });
  // Also close on Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      document.querySelectorAll('details.nav-lang[open]').forEach(function(el) {
        el.removeAttribute('open');
        // Return focus to the summary so keyboard users don't lose context
        var sum = el.querySelector('summary');
        if (sum) sum.focus();
      });
    }
  });

  /* Přepínač jazyka vede na ekvivalent stránky, ne na homepage.
     Odkazy v <nav> jsou na všech stránkách jeden statický blok mířící na /,
     /de/, /pl/, /el/, /hu/. Skutečné překlady si každá stránka deklaruje sama
     v <head> jako <link rel="alternate" hreflang="...">. Bereme je odtud —
     přepínač tak drží krok s obsahem i na stránkách přidaných později a není
     co udržovat na 100+ místech. Bez JS zůstává původní chování (homepage
     daného jazyka), takže nejde o regresi.

     13. 9. 2026: selektor rozšířen o .site-footer. Patička byla zapomenutý
     blok ze sedmijazyčné éry — na 124 stránkách vedla "angličtina" jinam
     než na angličtinu, na 8 na /en/ (404) a chyběly v ní FR/NL/RO. Po
     doplnění hreflang do patičky ji obsluhuje tentýž kód jako hlavičku. */
  function syncLangLinks() {
    var alts = {};
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(function(l) {
      var lg = l.getAttribute('hreflang');
      if (lg && lg !== 'x-default') alts[lg] = l.href;
    });
    document.querySelectorAll('.nav-lang-menu a[hreflang], .site-footer a[hreflang]').forEach(function(a) {
      /* Čeština a slovenština míří na tdt.cz / tdt.sk (target=_blank) — ty
         nechat být, alternate pro ně neexistuje. */
      if (a.hasAttribute('target')) return;
      /* 24. 12. 2026: odkaz „TAGRA Shop“ v patičce má hreflang="en" z doby, kdy byl shop jen anglicky.
         Tento kód ho proto přepisoval na anglickou verzi právě čtené stránky (7 jazyků, ~350 stránek)
         a do shopu nevedl. Přepisujeme jen odkazy na tento web, cizí domény necháváme být. */
      if (a.hostname && a.hostname !== location.hostname) return;
      var target = alts[a.getAttribute('hreflang')];
      if (target) a.setAttribute('href', target);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncLangLinks);
  } else {
    syncLangLinks();
  }
})();

/* Jarabot chat (TDT robot) – náhrada Smartsuppu, 21. 11. 2026.
   Nacita se site-wide odtud (schranka "tagra.app", id 951, TDT robot).
   Misto vychozi zelene bubliny macajici robot #tgs-chat (stejny jako shop-tracking.js v1.2).
   Loader se nacita az po prvni interakci (scroll, dotyk, mys, klavesa) nebo po 8 s necinnosti
   kvuli INP/TBT na mobilu. Souhlas: chat je sluzba, kterou navstevnik sam vyvola, proto se
   nacita bez gatingu (stejne jako drive Smartsupp); v cookie liste je uveden mezi zpracovateli. */
(function () {
  'use strict';
  if (window.__tgsChat) return;
  var JB_URL = 'https://chat.jarabot.com';
  var JB_TOKEN = 'JECBcyMMFo4GDLZ4LqfDZ879';
  var lg = ((document.documentElement.getAttribute('lang') || 'en').slice(0, 2) || 'en').toLowerCase();
  /* hideMessageBubble: vychozi bublinu skryt, misto ni robot; locale podle <html lang> */
  window.jarabotSettings = window.chatwootSettings = { hideMessageBubble: true, position: 'right', locale: lg };

  /* Texty robota (crew Gemini, 21. 11. 2026); cs z tdt.cz, sk zatim en */
  var TX = {
    cs: { t: 'Potřebujete poradit?', s: 'Asistent odpoví hned', a: 'Otevřít chat s asistentem TAGRA' },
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
  var tx = TX[lg] || TX.en;
  var d = document;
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
    + '@media (max-width:600px){body:has(>.tmx-cc) #tgs-chat{display:none!important}}'
    + '@media (max-width:600px){#tgs-chat{right:14px;bottom:14px}#tgs-chat .lbl{display:none}#tgs-chat .av{transform:scale(.86);transform-origin:bottom right}}'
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
      if (window.$chatwoot && window.$chatwoot.toggle) window.$chatwoot.toggle();
      (window.dataLayer = window.dataLayer || []).push({ event: 'chat_open' });
    });
    d.body.appendChild(b);
  }

  var loaded = false;
  var EVENTS = ['scroll', 'pointerdown', 'mousemove', 'touchstart', 'keydown'];
  function load() {
    if (loaded) return;
    loaded = true;
    window.__tgsChat = 1;
    EVENTS.forEach(function (ev) { window.removeEventListener(ev, load, { passive: true }); });
    var s = d.getElementsByTagName('script')[0];
    var c = d.createElement('script');
    c.async = true;
    c.src = JB_URL + '/packs/js/sdk.js';
    c.onload = function () {
      try { window.jarabotSDK.run({ websiteToken: JB_TOKEN, baseUrl: JB_URL }); } catch (e) {}
      robot();
    };
    s.parentNode.insertBefore(c, s);
  }
  EVENTS.forEach(function (ev) { window.addEventListener(ev, load, { passive: true, once: true }); });
  setTimeout(load, 8000);
})();

/* Odsazeni robota #tgs-chat nad cookie listu (.tmx-cc), sticky CTA listu (#stickyCta)
   a mobilni listu clanku (#brBar). Zvedneme ho o vysku listy, jakmile je videt,
   a vratime dolu, kdyz zmizi. Vysku merime za behu. MutationObserver jen childList+subtree
   (zadne attributes) + scroll/resize, aby nevznikla smycka. */
(function () {
  'use strict';
  var GAP = 12;
  var last = null;
  function bars() {
    var out = [], c = document.querySelector('.tmx-cc');
    if (c) out.push(c);
    var ids = ['stickyCta', 'brBar'];
    for (var i = 0; i < ids.length; i++) {
      var e = document.getElementById(ids[i]);
      if (e && e.classList.contains('is-visible')) out.push(e);
    }
    return out;
  }
  function apply() {
    var r = document.getElementById('tgs-chat');
    if (!r) return;
    var extra = 0, list = bars();
    for (var i = 0; i < list.length; i++) {
      var rect = list[i].getBoundingClientRect();
      if (rect.height > 0 && rect.top < window.innerHeight) extra = Math.max(extra, Math.round(window.innerHeight - rect.top) + GAP);
    }
    var base = window.innerWidth <= 600 ? 14 : 22;
    var val = (base + extra) + 'px';
    if (val === last && r.style.bottom === val) return;
    last = val;
    r.style.setProperty('bottom', val, 'important');
  }
  function init() {
    new MutationObserver(apply).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', apply);
    window.addEventListener('scroll', apply, { passive: true });
    setInterval(apply, 1000);
    apply();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ─── First-touch attribution pro trial formulář (19. 9. 2026) ───
 * Uloží do sessionStorage první stránku návštěvy (cesta + ?src= + externí
 * referrer). try.js ji připojí do skrytého pole source_url, takže u každé
 * registrace zkušební verze uvidíme vstupní stránku z Google, i když návštěvník
 * šel přes další stránky. Jen sessionStorage (zmizí se zavřením karty), žádné
 * cookies, žádná osobní data. */
(function () {
  try {
    var KEY = 'tagra_landing';
    if (!sessionStorage.getItem(KEY)) {
      var ref = document.referrer || '';
      var internal = ref && ref.indexOf(location.origin) === 0;
      sessionStorage.setItem(KEY, JSON.stringify({
        p: location.pathname,
        s: new URLSearchParams(location.search).get('src') || '',
        r: internal ? '' : ref.replace(/^https?:\/\//, '').split('/')[0],
        t: new Date().toISOString().slice(0, 16)
      }));
    }
  } catch (e) { /* sessionStorage nedostupné — atribuce se přeskočí */ }
})();

/* ─── Mobilní „pošlete mi odkaz na PC" (blok .cc-top, 19. 9. 2026) ───
 * Odešle jméno + e-mail do Netlify formuláře tagra-trial (AJAX, zůstává se na
 * stránce). Uvítací e-mail s odkazem ke stažení posílá trial-email.js jako
 * u plného formuláře. Bez JS formulář odejde klasicky (POST s form-name). */
(function () {
  'use strict';
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.classList || !f.classList.contains('cc-mail')) return;
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    var msg = f.querySelector('.cc-msg');
    var btn = f.querySelector('button[type="submit"]');
    var src = f.querySelector('.cc-src');
    var landing = '';
    try {
      var l = JSON.parse(sessionStorage.getItem('tagra_landing') || 'null');
      if (l && l.p) landing = ' | landing: ' + l.p + (l.s ? ' src=' + l.s : '') +
        ' via ' + (l.r || '(direct/internal)') + ' @' + l.t;
    } catch (x) { /* bez atribuce */ }
    // src atribuce: ?src= z URL, jinak vstupní stránka ze sessionStorage
    var srcVal = new URLSearchParams(location.search).get('src') || '';
    if (!srcVal) {
      try { srcVal = (JSON.parse(sessionStorage.getItem('tagra_landing') || 'null') || {}).p || ''; } catch (x) { /* bez src */ }
    }
    var srcField = f.querySelector('input[name="src"]');
    if (srcField) srcField.value = srcVal;
    if (src) src.value = location.href.split('#')[0] + ' | quick-mail-form' + landing +
      (srcVal ? ' | src: ' + srcVal : '');
    var label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = f.getAttribute('data-sending') || label; }
    var body = new URLSearchParams(new FormData(f)).toString();
    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      f.classList.add('is-done');
      if (msg) msg.textContent = f.getAttribute('data-ok') || '';
      try {
        var aud = f.querySelector('input[name="audience"]');
        var lng = f.querySelector('input[name="language"]');
        // most v článku (details.br-mail): method=bridge (#470, 1. 12. 2026); ostatní rychlé formuláře beze změny
        var viaBridge = f.closest && f.closest('details.br-mail') ? 'bridge' : '';
        if (window.tagraTrackLead) window.tagraTrackLead('quick-mail', aud ? aud.value : '', lng ? lng.value : '', srcVal, viaBridge);
      } catch (x) { /* měření nesmí hlásit chybu odeslání */ }
    }).catch(function () {
      if (btn) { btn.disabled = false; btn.textContent = label; }
      if (msg) {
        msg.textContent = (f.getAttribute('data-err') || '') + ' ';
        var a = document.createElement('a');
        a.href = f.getAttribute('data-try') || '/try/';
        a.textContent = f.getAttribute('data-errlink') || '';
        msg.appendChild(a);
        msg.appendChild(document.createTextNode('.'));
      }
    });
  });
})();

/* ─── Měření konverzí trialu: ?src= atribuce, GA4 eventy, Clarity (2. 10. 2026) ───
 * Jen JS, žádný zásah do textu ani vzhledu. GA4 i Clarity jsou za consent
 * bannerem (Consent Mode v2, default denied) — gtag() jen řadí do dataLayeru
 * a Google si sám hlídá souhlas; Clarity se volá jen když už existuje.
 * Bez gtag / clarity se vše tiše přeskočí.
 *  1. Odkazům na trial stránky se doplní ?src=<cesta aktuální stránky>, aby
 *     atribuce přežila otevření v nové kartě (sessionStorage se tam ztratí).
 *  2. trial_cta_click (klik na trial odkaz), trial_download (klik na
 *     #downloadBtn), generate_lead (thanks stránka; u rychlého formuláře
 *     po úspěšném odeslání).
 *  3. Clarity: page_type, lang, na thanks event trial_lead + audience,
 *     na download event trial_download.
 * Slugy trial stránek jsou z i18n/slugmap.json (klíč "try"). */
(function () {
  'use strict';
  // i18n/slugmap.json (klíč "try") neobsahuje ro/fr/nl — doplněno ručně podle živých stránek
  var TRIAL_PATHS = ['/try', '/de/testen', '/pl/wyprobuj', '/el/dokimi',
    '/hu/ingyenes-probaverzio', '/it/prova-gratuita',
    '/ro/incercare-gratuita', '/fr/essai-gratuit', '/nl/gratis-proefversie', '/es/prueba-gratis'];
  var ARTICLE_RE = /^\/(articles|de\/ratgeber|pl\/poradnik|hu\/cikkek|ro\/articole|nl\/artikelen|it\/articoli|el\/arthra|fr\/articles|es\/articulos)(\/|$)/;
  var COMMERCIAL_RE = /^\/((de\/|pl\/|el\/|hu\/|it\/|fr\/|ro\/|nl\/|es\/)?$|(driver|fleet|enforcement|how-it-works|for-whom|faq|contact)(\/|$)|de\/(fahrer|fuhrpark|kontrollbehoerden|so-funktioniert-es|fuer-wen|faq|kontakt)(\/|$)|pl\/(dla-kierowcow|dla-przewoznikow|organy-kontrolne|jak-to-dziala|dla-kogo|faq|kontakt)(\/|$)|el\/(odigoi|stolos|eleghos|pos-leitourgei|gia-poion|faq|epikoinonia)(\/|$)|hu\/(soforoknek|fuvarozoknak|hatosagoknak|hogyan-mukodik|kinek-szol|gyakori-kerdesek|kapcsolat)(\/|$)|it\/(per-autisti|per-aziende|organi-di-controllo|come-funziona|a-chi-si-rivolge|faq|contatti)(\/|$)|es\/(empresas|conductores)(\/|$)|fr\/(conducteurs|entreprises|autorites-de-controle|fonctionnement|pour-qui|faq|contact)(\/|$)|ro\/(pentru-conducatori|pentru-firme|autoritati-de-control|cum-functioneaza|pentru-cine|intrebari-frecvente|contact)(\/|$)|nl\/(voor-chauffeurs|voor-transportbedrijven|handhaving|hoe-het-werkt|voor-wie|veelgestelde-vragen|contact)(\/|$))/;

  function normPath(p) {
    p = p.replace(/\/index\.html$/, '/');
    return p.length > 1 ? p.replace(/\/+$/, '') : p;
  }
  function isTrialPath(p) { return TRIAL_PATHS.indexOf(normPath(p)) !== -1; }
  function pageType() {
    var p = location.pathname;
    if (isTrialPath(p)) return 'trial';
    if (ARTICLE_RE.test(p)) return 'article';
    if (COMMERCIAL_RE.test(p)) return 'commercial';
    return 'other';
  }
  // Sdílí analytics.js — pageType() jako funkce, k ní isTrialPath a TRIAL_PATHS
  pageType.isTrialPath = isTrialPath;
  pageType.TRIAL_PATHS = TRIAL_PATHS;
  window.tagraPageType = pageType;
  function trialLink(el) {
    var a = el && el.closest ? el.closest('a[href]') : null;
    if (!a) return null;
    try {
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !isTrialPath(u.pathname)) return null;
      return { a: a, u: u };
    } catch (e) { return null; }
  }
  function track(name, params) {
    if (typeof window.gtag === 'function') {
      try { window.gtag('event', name, params); } catch (e) { /* měření nesmí rozbít stránku */ }
    }
  }
  // Meta pixel jen se souhlasem s marketingem — tmxFbq (consent.js) bez souhlasu tiše nic nedělá
  function metaTrack(type, name, params) {
    if (typeof window.tmxFbq === 'function') window.tmxFbq(type, name, params);
  }
  function clar() {
    if (typeof window.clarity === 'function') {
      try { window.clarity.apply(null, arguments); } catch (e) { /* viz výše */ }
    }
  }
  function landing() {
    try { return JSON.parse(sessionStorage.getItem('tagra_landing') || 'null') || {}; } catch (e) { return {}; }
  }
  // Sdílené s kódem rychlého e-mailového formuláře níže — jednotné odeslání leadu.
  // Basic Consent Mode (#470): gtag.js existuje až po souhlasu s analytikou (window.tmxGaOn, nastavuje inline blok v HTML).
  // Starý HTML bez tmxLoadGtag = gtag.js běží vždy → bráno jako zapnuto.
  function gaOn() { return typeof window.tmxLoadGtag !== 'function' || !!window.tmxGaOn; }
  function sessGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sessSet(k) { try { sessionStorage.setItem(k, '1'); } catch (e) { /* bez guardu */ } }
  // method (volitelné): bridge = details.br-mail v článku, mobile_bridge = mobile-bridge.js (send-link); bez něj parametry beze změny
  window.tagraTrackLead = function (variant, audience, lang, src, method) {
    var KEY = 'tagra_lead_tracked_' + variant, KEYG = KEY + '_ga';
    var l = landing();
    var ai = 'none';
    try { ai = sessionStorage.getItem('tagra_ai_source') || 'none'; } catch (e) { /* bez ai_source */ }
    // GA4 generate_lead přesně 1× a vždy, když je souhlas s analytikou — i když byl udělen až po načtení stránky
    function sendGa() {
      if (sessGet(KEYG) || !gaOn()) return;
      sessSet(KEYG);
      var p = {
        audience: audience || '', page_language: lang || '', src: src || '', ai_source: ai,
        landing_page: l.p || '', landing_referrer: l.r || '', form_variant: variant
      };
      if (method) p.method = method;
      track('generate_lead', p);
    }
    if (!gaOn()) {
      document.addEventListener('tmx-consent', function onC(e) {
        if (e.detail && e.detail.a) { document.removeEventListener('tmx-consent', onC); sendGa(); }
      });
    } else sendGa();
    if (sessGet(KEY)) return;
    sessSet(KEY);
    clar('event', 'trial_lead');
    if (audience) clar('set', 'audience', audience);
    metaTrack('track', 'Lead', { content_name: audience || '' });
  };

  function init() {
    var type = pageType();
    var lang = (document.documentElement.getAttribute('lang') || '').slice(0, 2).toLowerCase();
    clar('set', 'page_type', type);
    clar('set', 'lang', lang);

    // 1. ?src= na odkazech na trial (existující query se zachová)
    document.querySelectorAll('a[href]').forEach(function (a) {
      var t = trialLink(a);
      if (!t || t.u.searchParams.has('src')) return;
      var search = (t.u.search ? t.u.search + '&' : '?') + 'src=' + encodeURIComponent(location.pathname);
      a.setAttribute('href', t.u.pathname + search + t.u.hash);
    });

    // 2. trial_cta_click + trial_download
    document.addEventListener('click', function (e) {
      var t = trialLink(e.target);
      if (t) {
        var ev = { page_path: location.pathname, cta_target: t.u.pathname, page_type: type };
        var pos = t.a.getAttribute('data-cta-position'); // top/mid u pilotních CTA v článcích (#471)
        if (pos) ev.cta_position = pos;
        track('trial_cta_click', ev);
      }
      var dl = e.target.closest ? e.target.closest('#downloadBtn, [data-track="trial_download"]') : null;
      if (dl) {
        track('trial_download', { product: /Trucker/i.test(dl.href) ? 'trucker' : (/TAGRA_eu\.zip/i.test(dl.href) ? 'tagra_current' : 'tagra') });
        clar('event', 'trial_download');
        metaTrack('trackCustom', 'TrialDownload');
        if (window.tagraDownloadNote) window.tagraDownloadNote(dl);
        /* 3. 12. 2026: počítadlo stažení na serveru (/dl/, bez cookies a bez identifikátoru) —
           GA4 vidí jen návštěvníky se souhlasem (~40 %), tohle vidí všechny kliky. */
        try {
          if (navigator.sendBeacon) {
            navigator.sendBeacon('/dl/?beacon=1&m=web&l=' +
              encodeURIComponent((document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase()) +
              '&p=' + (/TAGRA_eu\.zip/i.test(dl.href) ? 'eu' : 'iii') + leadTokenParam());
          }
        } catch (eB) { /* počítadlo nesmí rozbít stažení */ }
      }
    });

    // 3. thanks stránka hlavního formuláře (inline skript stránky už proběhl)
    var dlBtn = document.getElementById('downloadBtn');
    var qs = new URLSearchParams(location.search);
    /* 3. 12. 2026: příchod z e-mailu na telefonu (/dl/ sem přesměruje místo stahování ZIPu) —
       rovnou ukázat poznámku, že TAGRA běží na Windows. setTimeout: tagraDownloadNote vzniká níž. */
    if (dlBtn && qs.get('from') === 'email' && !/Windows/i.test(navigator.userAgent || '')) {
      setTimeout(function () { if (window.tagraDownloadNote) window.tagraDownloadNote(dlBtn); }, 0);
    }
    /* again=1: návrat přes box „Už máte zkušební verzi“ (trialMemory) — není to nový lead (9. 11. 2026) */
    if (dlBtn && !window.tagraThanksRedirect && qs.get('again') !== '1') {  /* tagraThanksRedirect: /try/thanks/ právě přesměrovává na lokální poděkování */
      var enf = document.getElementById('thanksEnforcement');
      var aud = qs.get('audience') || qs.get('a');
      if (!aud) aud = (enf && !enf.hidden) ? 'enforcement' : (/Trucker/i.test(dlBtn.href) ? 'driver' : 'fleet');
      var src = '';
      try { src = sessionStorage.getItem('tagra_src') || ''; } catch (e) { /* bez src */ }
      window.tagraTrackLead('main', aud, lang, src);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* 2. 11. 2026: kontakt s fotkou specialisty v hlavičce (jako formoline112.cz / shop.tagra.app).
     Desktop > 1280 px: hlavička ve dvou řádcích – nahoře logo, fotka + telefon, jazyk, CTA;
     pod tím tmavě modrý pruh s menu. Do 1280 px jen kulatá fotka (tel:) vedle hamburgeru.
     8. 11. 2026 (F03): CSS je staticky v nav.css, aby výška hlavičky (120 px) platila od prvního
     vykreslení (dřív obsah po načtení poskočil o 56 px = CLS). Odsud se vkládá jen jako záloha,
     když prohlížeč má v cache starou nav.css bez značky --nav-contact-css. */
  (function navContact() {
    var inner = document.querySelector('.site-nav .nav-inner');
    if (!inner || inner.querySelector('.nav-contact')) return;
    var L = { en: 'Happy to help', de: 'Wir helfen Ihnen gerne', pl: 'Chętnie pomożemy', nl: 'We helpen u graag',
              fr: 'À votre écoute', it: 'Felici di aiutarti', el: 'Στη διάθεσή σας', ro: 'Vă stăm la dispoziție', hu: 'Szívesen segítünk', es: 'Encantados de ayudarte' };
    var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    var label = L[lang] || L.en;
    var tel = '+420739005345', telTxt = '+420 739 005 345', mail = 'sales@tagra.app';
    var css = ''
      + '.nav-contact{display:flex;align-items:center;gap:10px;text-decoration:none!important;flex-shrink:0;margin-left:auto}'
      + '.nav-contact__ph{width:52px;height:52px;flex:0 0 52px;border-radius:50%;background:#fff url(/assets/img/team/ivan-szabo.webp) center bottom/cover no-repeat;box-shadow:0 4px 12px rgba(11,44,74,.18);border:2px solid #fff}'
      + '.nav-contact__t{display:flex;flex-direction:column;line-height:1.2}'
      + '.nav-contact__t small{font-size:12px;font-weight:600;color:#5b6773}'
      + '.nav-contact__t b{font-size:17px;font-weight:800;color:#134a8e;white-space:nowrap}'
      + '.nav-contact:hover .nav-contact__t b{color:#0b2c4a}'
      + '.nav-contact__t a{text-decoration:none!important;white-space:nowrap;color:#134a8e}'
      + '.nav-contact__em{font-size:17px;font-weight:800}'
      + '.nav-contact__tel{font-size:14px;font-weight:700}'
      + '.nav-contact__t a:hover{color:#0b2c4a}'
      + '@media (min-width:1281px){'
      + ':root{--nav-h:120px}'
      + '.site-nav .nav-inner{flex-wrap:wrap;align-content:flex-start;row-gap:0}'
      + '.site-nav .nav-inner>.nav-logo{align-self:center;margin:18px 0}'
      + '.site-nav .nav-inner>.nav-contact,.site-nav .nav-inner>details.nav-lang{height:68px;align-items:center}'
      + '.site-nav .nav-inner>.nav-links{order:10;flex:0 0 100%;height:52px;margin:0;justify-content:flex-start;position:relative;isolation:isolate}'
      + '.site-nav .nav-inner>.nav-links::before{content:"";position:absolute;z-index:-1;top:0;bottom:0;left:50%!important;right:auto!important;width:100vw;margin-left:-50vw;background:linear-gradient(90deg,#0b2c4a 0%,#134a8e 50%,#1f5fa6 100%);pointer-events:none}'
      + '.site-nav .nav-links>li>a:not(.nav-cta){color:#fff!important;text-transform:uppercase;font-weight:700!important;letter-spacing:.05em;font-size:14px!important}'
      + '.site-nav .nav-links>li>a:not(.nav-cta):hover{background:rgba(255,255,255,.1)!important;color:#fff!important}'
      + '.site-nav .nav-links>li.nav-cta-li{margin-left:auto}'
      + '}'
      + '@media (max-width:1280px){.nav-contact{margin-left:auto}.nav-contact__t{display:none}.nav-contact__ph{width:42px;height:42px;flex-basis:42px}}'
      + '.nav-contact .nav-contact__ph{position:relative;background:#fff;overflow:visible}.nav-contact .nav-contact__ph::after{content:\"\";position:absolute;left:-2px;right:-2px;bottom:-2px;height:calc((100% + 4px) * 1.0906);background:url(/assets/img/team/ivan-szabo-vyrez.webp) center bottom/100% auto no-repeat;-webkit-mask:radial-gradient(circle 26px at 50% calc(100% - 26px),#000 98%,transparent 100%),linear-gradient(#000,#000) top/100% calc(100% - 26px) no-repeat;mask:radial-gradient(circle 26px at 50% calc(100% - 26px),#000 98%,transparent 100%),linear-gradient(#000,#000) top/100% calc(100% - 26px) no-repeat;pointer-events:none}@media (max-width:1280px){.nav-contact .nav-contact__ph::after{-webkit-mask:radial-gradient(circle 21px at 50% calc(100% - 21px),#000 98%,transparent 100%),linear-gradient(#000,#000) top/100% calc(100% - 21px) no-repeat;mask:radial-gradient(circle 21px at 50% calc(100% - 21px),#000 98%,transparent 100%),linear-gradient(#000,#000) top/100% calc(100% - 21px) no-repeat}}';
    var hasCss = false;
    try { hasCss = !!getComputedStyle(document.documentElement).getPropertyValue('--nav-contact-css').trim(); } catch (e) { /* bez getComputedStyle */ }
    if (!hasCss) { var st = document.createElement('style'); st.id = 'nav-contact-css'; st.textContent = css; document.head.appendChild(st); }
    // 25. 11. 2026 (Libor): na prvním místě e-mail sales@tagra.app, pod ním telefon (fotka = volání, na mobilu jen ona)
    var a = document.createElement('div'); a.className = 'nav-contact';
    a.innerHTML = '<a class="nav-contact__ph" href="tel:' + tel + '" aria-label="' + label + ' ' + telTxt + '"></a>'
      + '<span class="nav-contact__t"><small>' + label + '</small>'
      + '<a class="nav-contact__em" href="mailto:' + mail + '">' + mail + '</a>'
      + '<a class="nav-contact__tel" href="tel:' + tel + '">' + telTxt + '</a></span>';
    var lg = inner.querySelector('details.nav-lang');
    inner.insertBefore(a, lg || null);
  })();

  /* 4. 11. 2026: Shop viditelně v mobilní liště (do 1280 px je položka menu schovaná v hamburgeru).
     Kopie vzniká jen tam, kde je Shop v menu – HU a stránky zkušební verze ho nemají. Vzhled: nav.css. */
  (function navShopMobile() {
    var inner = document.querySelector('.site-nav .nav-inner');
    var src = document.querySelector('.site-nav .nav-shop-li a');
    if (!inner || !src || inner.querySelector('.nav-shop-mobile') || src.style.display === 'none') return;   /* kontrolní orgány: bez Shopu (UX audit 10. 12. 2026) */
    var a = document.createElement('a');
    a.className = 'nav-shop-mobile';
    a.href = src.href;
    a.setAttribute('data-cta', 'nav-mobile');
    if (src.getAttribute('aria-label')) a.setAttribute('aria-label', src.getAttribute('aria-label'));
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="20" r="1.5"></circle><circle cx="18" cy="20" r="1.5"></circle><path d="M2.5 3.5h3l2.6 12.2h10.6l2-8.7H6.3"></path></svg>';
    a.appendChild(document.createTextNode(src.textContent.trim()));
    inner.insertBefore(a, inner.querySelector('.nav-cta-mobile') || inner.querySelector('.nav-mobile-toggle'));
  })();

  /* 2. 11. 2026: Maďarsko – stávající zákazníci používají současnou TAGRU, proto jim na děkovací
     stránce trialu dáváme vybrat: TAGRA III (tagra.app) nebo současná TAGRA (instalačka na tdt.cz). */
  (function huVersions() {
    if (!/^\/hu\/koszonjuk\/?$/.test(location.pathname)) return;
    function go() {
      var btn = document.getElementById('downloadBtn');
      if (!btn || !/TAGRA_III/.test(btn.href) || document.getElementById('thanksAlt')) return;
      var lab = document.getElementById('downloadLabel');
      if (lab) lab.textContent = 'TAGRA III letöltése – új verzió (Windows, 47 MB)';
      var box = document.createElement('div');
      box.id = 'thanksAlt';
      box.style.cssText = 'max-width:560px;margin:28px auto 0;padding:22px 24px;border:1px solid rgba(19,74,142,.15);border-radius:16px;background:#f5f9fc;text-align:center';
      box.innerHTML = '<p style="margin:0 0 14px;font-size:16px;line-height:1.55"><strong>Az Ön cégénél már használják a TAGRA szoftvert?</strong><br>Meglévő ügyfeleink továbbra is dolgozhatnak a TAGRA már megszokott, jelenlegi verziójával. Új ügyfeleinknek a TAGRA III verziót ajánljuk.</p>'
        + '<a class="thanks-download" data-track="trial_download" download href="https://www.tdt.cz/download/TAGRA_eu.zip" style="background:#fff;color:#134a8e;border:1.5px solid rgba(19,74,142,.35);box-shadow:none"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14"></path></svg><span>A jelenlegi TAGRA letöltése (Windows, 156 MB)</span></a>'
        + '<p class="thanks-meta" style="margin-top:12px">Nem biztos benne, melyik verzióra van szüksége? Írjon nekünk a <a href="mailto:rukon@rukon.hu">rukon@rukon.hu</a> címre.</p>';
      var meta = document.getElementById('thanksMeta');
      (meta || btn).insertAdjacentElement('afterend', box);
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', go); } else { go(); }
  })();

})();

/* 6. 11. 2026: hlídač hero videa. Když se přehrávání na viditelné stránce zastaví,
   zkusí ho spustit znovu; pokud to nepomůže, video jednou až dvakrát znovu načte.
   Limit brání opakovanému stahování tam, kde prohlížeč přehrávání blokuje (úsporný režim). */
(function heroVideoWatchdog() {
  'use strict';
  var v = document.getElementById('heroVideo');
  var hero = document.querySelector('.hero');
  if (!v || !hero) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var last = -1, stuck = 0, reloads = 0;
  function play() { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  setInterval(function () {
    var r = hero.getBoundingClientRect();
    if (document.hidden || r.bottom <= 0 || r.top >= window.innerHeight) { stuck = 0; last = -1; return; }
    if (v.querySelector('source[data-src]')) { stuck = 0; return; } /* F15: zdroje se připojí až po load */
    var t = v.currentTime;
    if (!v.paused && t !== last) { last = t; stuck = 0; return; }
    last = t;
    stuck++;
    if (stuck < 3) { play(); return; }
    stuck = 0;
    if (reloads < 2) { reloads++; try { v.load(); } catch (e) {} play(); }
  }, 2000);
})();

/* 7. 11. 2026: animovany robot TRUCKMALL v paticce (sdileny skript tm-robot.js, vrstvy z cdn.truckmall.cz) */
(function () {
  if (!document.querySelector('.site-footer')) return;
  var s = document.createElement('script'); s.src = '/assets/js/tm-robot.js?v=1'; s.defer = true; document.head.appendChild(s);
})();

/* 9. 11. 2026: trial — paměť registrace + poznámka po kliknutí na Stáhnout.
   Příčina: lidé posílali formulář zkušební verze 2× (návrat z jiné stránky, mobil → PC,
   po kliknutí na Stáhnout 150 MB „nic nedělo“).
   A) try.js po platném odeslání uloží do localStorage tagra_trial_v1 {t, u = děkovací URL, a}
      (žádný e-mail ani jméno). Na stránce zkušební verze se pak 30 dní místo formuláře
      ukáže box „Zkušební verzi už máte — Stáhnout znovu“ (→ děkovací stránka s again=1,
      která neposílá generate_lead) a odkaz na formulář pro jiný e-mail.
   B) Po kliknutí na tlačítko stažení (#downloadBtn / [data-track="trial_download"]) se pod
      ním ukáže poznámka, kde soubor najde; mimo Windows upozornění, že TAGRA běží na Windows.
   Texty: crew GPT + Gemini, vykání ve všech jazycích. */
(function trialMemory() {
  'use strict';
  var KEY = 'tagra_trial_v1';
  var MAX_AGE = 30 * 24 * 60 * 60 * 1000;
  var T = {
    en: { a_title: 'You already have the TAGRA trial', a_body: 'You requested it on {date}. The download link is also in your email.', a_btn: 'Download again', a_other: 'Request the trial for a different email', b_ok: 'Download started — the file will appear in your Downloads folder. It is large, so it may take a few minutes. Nothing happening? Click the button again.', b_nowin: 'TAGRA runs on Windows computers. Open the link from our email on your Windows PC.' },
    de: { a_title: 'Sie haben bereits die TAGRA-Testversion', a_body: 'Sie haben sie am {date} angefordert. Den Download-Link finden Sie auch in Ihrer E-Mail.', a_btn: 'Erneut herunterladen', a_other: 'Testversion für eine andere E-Mail-Adresse anfordern', b_ok: 'Download gestartet — die Datei wird in Ihrem Ordner „Downloads“ gespeichert. Da sie groß ist, kann dies einige Minuten dauern. Passiert nichts? Klicken Sie erneut auf die Schaltfläche.', b_nowin: 'TAGRA läuft auf Windows-Computern. Öffnen Sie den Link aus unserer E-Mail auf Ihrem Windows-PC.' },
    pl: { a_title: 'Mają już Państwo wersję próbną TAGRA', a_body: 'Zamówili ją Państwo {date}. Link do pobrania znajdą Państwo również w wiadomości e-mail.', a_btn: 'Pobierz ponownie', a_other: 'Zamów wersję próbną na inny adres e-mail', b_ok: 'Pobieranie rozpoczęte — plik pojawi się w folderze „Pobrane”. Jest duży, więc może to potrwać kilka minut. Nic się nie dzieje? Prosimy ponownie kliknąć przycisk.', b_nowin: 'TAGRA działa na komputerach z systemem Windows. Prosimy otworzyć link z naszej wiadomości e-mail na komputerze z systemem Windows.' },
    nl: { a_title: 'U heeft de TAGRA-proefversie al', a_body: 'U heeft deze op {date} aangevraagd. De downloadlink staat ook in uw e-mail.', a_btn: 'Opnieuw downloaden', a_other: 'Proefversie aanvragen voor een ander e-mailadres', b_ok: 'Download gestart — het bestand verschijnt in uw map Downloads. Het is groot, dus dit kan enkele minuten duren. Gebeurt er niets? Klik dan nogmaals op de knop.', b_nowin: 'TAGRA werkt op Windows-computers. Open de link uit onze e-mail op uw Windows-pc.' },
    fr: { a_title: 'Vous avez déjà la version d’essai de TAGRA', a_body: 'Vous l’avez demandée le {date}. Le lien de téléchargement figure aussi dans votre e-mail.', a_btn: 'Télécharger à nouveau', a_other: 'Demander l’essai avec une autre adresse e-mail', b_ok: 'Téléchargement lancé — le fichier apparaîtra dans votre dossier Téléchargements. Il est volumineux, cela peut donc prendre quelques minutes. Rien ne se passe ? Cliquez à nouveau sur le bouton.', b_nowin: 'TAGRA fonctionne sur les ordinateurs Windows. Ouvrez le lien de notre e-mail sur votre PC Windows.' },
    it: { a_title: 'Ha già la versione di prova di TAGRA', a_body: 'L’ha richiesta il {date}. Il link per il download è anche nella Sua email.', a_btn: 'Scarica di nuovo', a_other: 'Richieda la prova con un altro indirizzo email', b_ok: 'Download avviato — il file apparirà nella cartella Download. È di grandi dimensioni, quindi potrebbero volerci alcuni minuti. Non succede nulla? Faccia di nuovo clic sul pulsante.', b_nowin: 'TAGRA funziona sui computer Windows. Apra il link della nostra email sul Suo PC Windows.' },
    el: { a_title: 'Έχετε ήδη τη δοκιμαστική έκδοση του TAGRA', a_body: 'Τη ζητήσατε στις {date}. Ο σύνδεσμος λήψης βρίσκεται και στο email σας.', a_btn: 'Λήψη ξανά', a_other: 'Αίτημα δοκιμής με άλλο email', b_ok: 'Η λήψη ξεκίνησε — το αρχείο θα εμφανιστεί στον φάκελο «Λήψεις». Είναι μεγάλο, οπότε μπορεί να χρειαστούν λίγα λεπτά. Δεν συμβαίνει τίποτα; Πατήστε ξανά το κουμπί.', b_nowin: 'Το TAGRA λειτουργεί σε υπολογιστές Windows. Ανοίξτε τον σύνδεσμο από το email μας στον υπολογιστή σας με Windows.' },
    hu: { a_title: 'Önnek már megvan a TAGRA próbaverziója', a_body: 'Az igénylés dátuma: {date}. A letöltési linket az e-mailben is megtalálja.', a_btn: 'Letöltés újra', a_other: 'Próbaverzió igénylése másik e-mail-címmel', b_ok: 'A letöltés elindult — a fájl a Letöltések mappába kerül. A fájl nagy, ezért ez néhány percig is eltarthat. Nem történik semmi? Kattintson újra a gombra.', b_nowin: 'A TAGRA Windows rendszerű számítógépeken fut. Nyissa meg az e-mailünkben található linket a Windows rendszerű számítógépén.' },
    ro: { a_title: 'Aveți deja versiunea de probă TAGRA', a_body: 'Ați solicitat-o pe {date}. Linkul de descărcare se află și în e-mailul dumneavoastră.', a_btn: 'Descărcați din nou', a_other: 'Solicitați versiunea de probă cu altă adresă de e-mail', b_ok: 'Descărcarea a început — fișierul va apărea în folderul Descărcări. Este mare, așa că poate dura câteva minute. Nu se întâmplă nimic? Apăsați din nou butonul.', b_nowin: 'TAGRA funcționează pe calculatoare cu Windows. Deschideți linkul din e-mailul nostru pe calculatorul dumneavoastră cu Windows.' },
    cs: { a_title: 'Zkušební verzi TAGRA už máte', a_body: 'Požádali jste o ni {date}. Odkaz ke stažení najdete také ve svém e-mailu.', a_btn: 'Stáhnout znovu', a_other: 'Požádat o zkušební verzi na jiný e-mail', b_ok: 'Stahování zahájeno — soubor se objeví ve složce Stažené soubory. Je velký, takže to může trvat několik minut. Nic se neděje? Klikněte na tlačítko znovu.', b_nowin: 'TAGRA funguje na počítačích s Windows. Otevřete odkaz z našeho e-mailu na svém počítači s Windows.' },
    sk: { a_title: 'Skúšobnú verziu TAGRA už máte', a_body: 'Požiadali ste o ňu {date}. Odkaz na stiahnutie nájdete aj vo svojom e-maile.', a_btn: 'Stiahnuť znova', a_other: 'Požiadať o skúšobnú verziu na iný e-mail', b_ok: 'Sťahovanie sa začalo — súbor sa objaví v priečinku Stiahnuté súbory. Je veľký, takže to môže trvať niekoľko minút. Nič sa nedeje? Kliknite na tlačidlo znova.', b_nowin: 'TAGRA funguje na počítačoch s Windows. Otvorte odkaz z nášho e-mailu na svojom počítači s Windows.' },
    es: { a_title: 'Ya tienes la versión de prueba de TAGRA', a_body: 'La solicitaste el {date}. También tienes el enlace de descarga en tu correo electrónico.', a_btn: 'Volver a descargar', a_other: 'Solicitar la versión de prueba con otro correo electrónico', b_ok: 'La descarga ha comenzado. El archivo aparecerá en tu carpeta Descargas. Es grande, así que puede tardar unos minutos. ¿No pasa nada? Vuelve a hacer clic en el botón.', b_nowin: 'TAGRA funciona en ordenadores con Windows. Abre el enlace de nuestro correo en tu ordenador con Windows.' }
  };
  var ALIAS = { cz: 'cs', gr: 'el' };

  function lang() {
    var l = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
    l = ALIAS[l] || l;
    return T[l] ? l : 'en';
  }
  function txt(k) { return T[lang()][k]; }

  /* B) poznámka pod tlačítkem stažení — volá ji click handler v init() výše */
  window.tagraDownloadNote = function (btn) {
    try {
      if (!btn || btn.getAttribute('data-dl-noted')) return;
      btn.setAttribute('data-dl-noted', '1');
      var win = /Windows/i.test(navigator.userAgent || '');
      var p = document.createElement('p');
      p.className = 'thanks-meta thanks-dl-note';
      p.setAttribute('role', 'status');
      p.style.cssText = 'max-width:560px;margin:14px auto 0;padding:12px 16px;border-radius:12px;font-size:15px;line-height:1.5;text-align:center;' +
        (win ? 'background:#eef7e3;color:#2f4a0a;border:1px solid rgba(110,155,18,.35)'
             : 'background:#fff7e6;color:#5c3d00;border:1px solid rgba(214,150,0,.4)');
      p.textContent = win ? txt('b_ok') : txt('b_nowin');
      btn.insertAdjacentElement('afterend', p);
    } catch (e) { /* poznámka nesmí rozbít stažení */ }
  };

  /* A) box „Už máte zkušební verzi“ místo formuláře */
  function showRemembered() {
    var form = document.getElementById('trialForm');
    if (!form || form.getAttribute('name') !== 'tagra-trial' || document.getElementById('trialRemembered')) return;
    var rec = null;
    try { rec = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return; }
    if (!rec || typeof rec.u !== 'string' || rec.u.charAt(0) !== '/' || rec.u.charAt(1) === '/') return;
    if (!rec.t || Date.now() - rec.t > MAX_AGE) {
      try { localStorage.removeItem(KEY); } catch (e) { /* nic */ }
      return;
    }
    var l = lang();
    var date = '';
    try { date = new Date(rec.t).toLocaleDateString(l, { day: 'numeric', month: 'numeric', year: 'numeric' }); }
    catch (e) { date = new Date(rec.t).toISOString().slice(0, 10); }
    var href = rec.u + (rec.u.indexOf('?') === -1 ? '?' : '&') + 'again=1';

    var box = document.createElement('div');
    box.id = 'trialRemembered';
    box.style.cssText = 'margin:0 0 24px;padding:24px;border:1px solid rgba(19,74,142,.15);border-radius:16px;background:#f5f9fc;text-align:center';
    var h = document.createElement('h2');
    h.style.cssText = 'margin:0 0 8px;font-size:22px;line-height:1.3';
    h.textContent = txt('a_title');
    var p = document.createElement('p');
    p.style.cssText = 'margin:0 0 18px;font-size:16px;line-height:1.55';
    p.textContent = txt('a_body').replace('{date}', date);
    var a = document.createElement('a');
    a.className = 'btn btn-primary';
    a.href = href;
    a.setAttribute('data-cta', 'trial-again');
    a.textContent = txt('a_btn');
    var o = document.createElement('p');
    o.style.cssText = 'margin:16px 0 0;font-size:14px';
    var ob = document.createElement('a');
    ob.href = '#trialForm';
    ob.textContent = txt('a_other');
    ob.addEventListener('click', function (e) {
      e.preventDefault();
      box.parentNode && box.parentNode.removeChild(box);
      form.style.display = '';
      var em = form.querySelector('input[type="email"]');
      try { (em || form).focus(); } catch (x) { /* nic */ }
    });
    o.appendChild(ob);
    box.appendChild(h); box.appendChild(p); box.appendChild(a); box.appendChild(o);
    form.parentNode.insertBefore(box, form);
    form.style.display = 'none';
    if (typeof window.gtag === 'function') {
      try { window.gtag('event', 'trial_remembered', { page_language: l }); } catch (e) { /* měření nesmí rozbít stránku */ }
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showRemembered);
  } else {
    showRemembered();
  }
})();

/* ─── Mobilní lišta „TRUCKER + čtečka zdarma“ (79-1, 21. 11. 2026) ───
 * Jen ≤ 720 px. Od 24. 12. 2026 (pokus P4) se ukáže po první obrazovce (dřív až po odscrollování horního boxu), skrytá je, dokud
 * je vidět cookie lišta (.tmx-cc) nebo otevřené chat okno Jarabotu. Zavření
 * se pamatuje v sessionStorage. Žádné atributy v MutationObserveru. */
(function () {
  'use strict';
  var bar = document.getElementById('brBar');
  if (!bar) return;
  var KEY = 'br-bar-closed', closed = false;
  try { closed = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* bez paměti */ }
  var top = document.querySelector('.br-top');
  var mq = window.matchMedia ? window.matchMedia('(max-width:720px)') : null;
  function chatOpen() {
    /* 24. 12. 2026: zavřené okno Jarabotu má třídu woot--hide, ale dál plnou výšku (jen visibility:hidden).
       Samotný test výšky proto hlásil „otevřeno“ pořád a lišta se od 21. 11. neukázala nikomu. */
    var c = document.querySelector('.woot-widget-holder');
    return !!(c && !c.classList.contains('woot--hide') && c.offsetHeight > 120);
  }
  /* Pokus P4 (24. 12. 2026, Libor „udělej všechno“): lišta se ukáže už po první obrazovce, ne až za horním boxem.
     Box je 3,5–4,3 obrazovky pod začátkem a nabídku tak vidělo jen 22 % mobilních čtenářů. Když je na obrazovce
     nabídkový box (.br-top / .br-end) se stejnou nabídkou, lišta se schová. Návrat: podmínka far → top.bottom < 0. */
  function boxInView() {
    var bs = document.querySelectorAll('.br-top, .br-end'), vh = window.innerHeight;
    for (var i = 0; i < bs.length; i++) {
      var r = bs[i].getBoundingClientRect();
      if (r.height > 0 && r.top < vh - 80 && r.bottom > 80) return true;
    }
    return false;
  }
  function update() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var far = y > Math.max(480, window.innerHeight * 0.6);
    var show = !closed && mq && mq.matches && far && !boxInView() &&
      !document.querySelector('.tmx-cc') && !chatOpen();
    bar.classList.toggle('is-visible', !!show);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  new MutationObserver(update).observe(document.body, { childList: true });
  var x = bar.querySelector('.br-bar-x');
  if (x) x.addEventListener('click', function () {
    closed = true;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* bez paměti */ }
    update();
  });
  update();
})();

/* fitHeadings (10. 12. 2026, Libor: slova v nadpisech se nedělí). Když se nejdelší slovo nadpisu nevejde do šířky
   (typicky dlouhá německá/řecká slova ve verzálkách na telefonu), zmenší se písmo nadpisu po krocích, dokud se nevejde. */
(function () {
  var SEL = 'h1, h2, h3, .hero-h2, .hero-card .big';
  function fit() {
    var hs = document.querySelectorAll(SEL);
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      if (h.closest('nav, footer, header, .sr-only') || h.classList.contains('sr-only') || h.clientWidth < 120) continue;
      h.style.fontSize = '';
      var cw = h.clientWidth, fs0 = parseFloat(getComputedStyle(h).fontSize), fs = fs0, n = 0;
      while (h.scrollWidth > cw + 1 && fs > Math.max(16, fs0 * 0.55) && n < 40) { fs = fs * 0.95; h.style.fontSize = fs.toFixed(1) + 'px'; n++; }
    }
  }
  var t;
  function later() { clearTimeout(t); t = setTimeout(fit, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fit); else fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('load', fit);
  window.addEventListener('resize', later, { passive: true });
  window.addEventListener('orientationchange', later);
})();

/* Rovnou do košíku (10. 12. 2026, Libor: „o krok míň“). Tlačítka k licencím TAGRA a k zařízením vedou přes pomocnou
   stránku /<cesta košíku>/?p=<priceId> (tools/cart-helper.mjs), která produkt vloží do košíku shop.tagra.app a otevře
   košík ve stejném jazyce. TRUCKER / TRUCKER 2 / čtečka mají variantu konektoru: nejdřív malá volba USB-A / USB-C
   (Libor 10. 12. 2026), pak rovnou do košíku. Odkazy v textu (ne tlačítka) se nemění. */
(function () {
  var PID = { 'tagra-1': 48, 'tagra-2': 51, 'tagra-4': 54, 'tagra-6': 57, 'tagra-max': 60,
    'tagra-1-download-box-ii-s': 75, 'tagra-2-download-box-ii-s': 78, 'tagra-4-download-box-ii-s': 81,
    'tagra-6-download-box-ii-s': 84, 'tagra-max-download-box-ii-s': 87, 'download-box-ii-s': 63, 'download-station': 69,
    'tagra-trucker': [100, 103], 'tagra-trucker-2': [106, 109], 'smart-card-reader': [94, 97] };
  var CART = { '': '/cart/', en: '/cart/', de: '/de/warenkorb/', el: '/el/kalathi/', es: '/es/carrito/', fr: '/fr/panier/',
    hu: '/hu/kosar/', it: '/it/carrello/', nl: '/nl/winkelwagen/', pl: '/pl/koszyk/', ro: '/ro/cos-de-cumparaturi/' };
  var TX = {
    en: ['Which USB port does your computer have?', 'Classic rectangular port', 'Small oval port (newer laptops)', 'Not sure? Most Windows computers have USB-A.'],
    de: ['Welchen USB-Anschluss hat Ihr Computer?', 'Klassischer, rechteckiger Anschluss', 'Kleiner, ovaler Anschluss (neuere Laptops)', 'Nicht sicher? Die meisten Windows-Computer haben USB-A.'],
    el: ['Τι θύρα USB έχει ο υπολογιστής σας;', 'Κλασική ορθογώνια θύρα', 'Μικρή οβάλ θύρα (νεότερα λάπτοπ)', 'Δεν είστε σίγουροι; Οι περισσότεροι υπολογιστές Windows έχουν USB-A.'],
    es: ['¿Qué puerto USB tiene tu ordenador?', 'Puerto rectangular clásico', 'Puerto ovalado pequeño (portátiles más nuevos)', '¿No estás seguro? La mayoría de los ordenadores Windows tienen USB-A.'],
    fr: ['Quel port USB a votre ordinateur ?', 'Port rectangulaire classique', 'Petit port ovale (PC portables récents)', 'Un doute ? La plupart des ordinateurs Windows ont un port USB-A.'],
    hu: ['Milyen USB-csatlakozó van a számítógépén?', 'Hagyományos, téglalap alakú csatlakozó', 'Kicsi, ovális csatlakozó (újabb laptopok)', 'Nem biztos benne? A legtöbb Windows számítógépen USB-A van.'],
    it: ['Che porta USB ha il tuo computer?', 'Porta rettangolare classica', 'Porta ovale piccola (portatili più recenti)', 'Non sei sicuro? La maggior parte dei computer Windows ha la USB-A.'],
    nl: ['Welke USB-poort heeft je computer?', 'Klassieke rechthoekige poort', 'Kleine ovale poort (nieuwere laptops)', 'Twijfel je? De meeste Windows-computers hebben USB-A.'],
    pl: ['Jakie gniazdo USB ma Twój komputer?', 'Klasyczne, prostokątne gniazdo', 'Małe, owalne gniazdo (nowsze laptopy)', 'Nie masz pewności? Większość komputerów z Windows ma USB-A.'],
    ro: ['Ce port USB are calculatorul tău?', 'Port dreptunghiular clasic', 'Port oval mic (laptopuri mai noi)', 'Nu ești sigur? Majoritatea calculatoarelor cu Windows au USB-A.']
  };
  var pageLang = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
  var RE = /^https:\/\/shop\.tagra\.app\/(?:([a-z]{2})\/)?([a-z0-9-]+)\/?(?:[?#].*)?$/;
  function target(a) {
    if (!a || !a.href || a.classList.contains('tsel__o') || a.hasAttribute('data-nocart')) return null; /* data-nocart: informační tlačítka („Zobrazit nabídku“) vedou na stránku produktu */
    if (!/(^|\s|-|_)(btn|cta)/.test(a.className || '')) return null;
    var m = a.href.match(RE), lang, slug;
    if (m) { lang = m[1] || ''; slug = m[2]; }
    else if (/\/go\/tagra-trucker-2\/?$/.test(a.getAttribute('href') || '')) { lang = pageLang === 'en' ? '' : pageLang; slug = 'tagra-trucker-2'; }
    else return null;
    var id = PID[slug], cart = CART[lang]; if (!id || !cart) return null;
    return { id: id, cart: cart, key: slug, lang: lang || 'en' };
  }
  function go(t, id) {
    try { if (typeof window.gtag === 'function') window.gtag('event', 'add_to_cart', { currency: 'EUR', items: [{ item_id: t.key, item_variant: String(id) }], page_path: location.pathname, transport_type: 'beacon' }); } catch (x) {}
    location.href = t.cart + '?p=' + id;
  }
  var css = '.tgc-ov{position:fixed;inset:0;z-index:2147483647;background:rgba(11,44,74,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px}' +
    '@media(min-width:640px){.tgc-ov{align-items:center}}' +
    '.tgc{background:linear-gradient(180deg,#f5f9fc 0%,#eaf3f8 60%,#eef5f9 100%);color:#0b2c4a;border-radius:20px;max-width:440px;width:100%;padding:22px 20px 18px;box-shadow:0 20px 60px rgba(11,44,74,.35);font-family:inherit;position:relative}' +
    '.tgc h2{font-size:19px;line-height:1.3;margin:0 34px 16px 0;font-weight:800;color:#0b2c4a;text-transform:none;background:none;-webkit-text-fill-color:currentColor}' +
    '.tgc-x{position:absolute;top:12px;right:12px;width:34px;height:34px;border:0;border-radius:50%;background:#fff;color:#0b2c4a;font-size:20px;line-height:34px;cursor:pointer}' +
    '.tgc-o{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fff;border:1.5px solid #c9d8e6;border-radius:14px;padding:14px;margin:0 0 10px;cursor:pointer;font:inherit;color:#0b2c4a}' +
    '.tgc-o:hover,.tgc-o:focus{border-color:#6E9B12;box-shadow:0 0 0 3px rgba(110,155,18,.18);outline:0}' +
    '.tgc-o svg{flex:0 0 54px;height:34px}.tgc-o b{display:block;font-size:17px}.tgc-o small{display:block;font-size:14px;color:#4a5a6a;margin-top:2px}' +
    '.tgc-n{font-size:13px;color:#4a5a6a;margin:6px 2px 0}';
  var SVG_A = '<svg viewBox="0 0 54 34" aria-hidden="true"><rect x="3" y="7" width="48" height="20" rx="2.5" fill="#fff" stroke="#134a8e" stroke-width="2.5"/><rect x="9" y="12" width="36" height="6" rx="1" fill="#134a8e"/></svg>';
  var SVG_C = '<svg viewBox="0 0 54 34" aria-hidden="true"><rect x="10" y="10" width="34" height="14" rx="7" fill="#fff" stroke="#134a8e" stroke-width="2.5"/><rect x="16" y="15.5" width="22" height="3" rx="1.5" fill="#134a8e"/></svg>';
  function chooser(t) {
    var tx = TX[t.lang] || TX[pageLang] || TX.en, prev = document.activeElement;
    if (!document.getElementById('tgc-css')) { var st = document.createElement('style'); st.id = 'tgc-css'; st.textContent = css; document.head.appendChild(st); }
    var ov = document.createElement('div'); ov.className = 'tgc-ov';
    ov.innerHTML = '<div class="tgc" role="dialog" aria-modal="true" aria-labelledby="tgc-h"><button type="button" class="tgc-x" aria-label="×">×</button>' +
      '<h2 id="tgc-h">' + tx[0] + '</h2>' +
      '<button type="button" class="tgc-o" data-i="0">' + SVG_A + '<span><b>USB-A</b><small>' + tx[1] + '</small></span></button>' +
      '<button type="button" class="tgc-o" data-i="1">' + SVG_C + '<span><b>USB-C</b><small>' + tx[2] + '</small></span></button>' +
      '<p class="tgc-n">' + tx[3].replace(/USB-([AC])/g, 'USB\u2011$1') + '</p></div>';
    function close() { ov.remove(); document.removeEventListener('keydown', key); try { prev && prev.focus(); } catch (x) {} }
    function key(e) { if (e.key === 'Escape') close(); }
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.closest('.tgc-x')) { close(); return; }
      var o = e.target.closest('.tgc-o'); if (!o) return;
      go(t, t.id[+o.getAttribute('data-i')]);
    });
    document.addEventListener('keydown', key);
    document.body.appendChild(ov);
    try { ov.querySelector('.tgc-o').focus(); } catch (x) {}
    try { if (typeof window.gtag === 'function') window.gtag('event', 'connector_choice_view', { item_id: t.key, page_path: location.pathname }); } catch (x) {}
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a'); var t = target(a); if (!t) return;
    e.preventDefault();
    if (Array.isArray(t.id)) {
      var box = a.closest('.tsel--driver');
      if (box && box.getAttribute('data-usb') !== null) go(t, t.id[+box.getAttribute('data-usb')]); else chooser(t);
    } else go(t, t.id);
  });
  /* Výběr konektoru přímo ve výběru TRUCKER (UX audit kolo 2: přepínač u tlačítka místo dialogu; výchozí USB-A). */
  function usbChips() {
    var tx = TX[pageLang] || TX.en;
    [].forEach.call(document.querySelectorAll('.tsel--driver .tsel__acts'), function (acts) {
      var box = acts.closest('.tsel--driver'); if (!box || box.querySelector('.tsel-usb')) return;
      box.setAttribute('data-usb', '0');
      var w = document.createElement('div'); w.className = 'tsel-usb'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', tx[0]);
      ['USB-A', 'USB-C'].forEach(function (lab, i) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.title = i ? tx[2] : tx[1];
        b.setAttribute('aria-pressed', i ? 'false' : 'true');
        b.addEventListener('click', function () {
          box.setAttribute('data-usb', String(i));
          [].forEach.call(w.children, function (c, j) { c.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
        });
        w.appendChild(b);
      });
      var n = document.createElement('p'); n.className = 'tsel-usb-n'; n.textContent = tx[3].replace(/USB-([AC])/g, 'USB\u2011$1');
      acts.parentNode.insertBefore(w, acts); acts.parentNode.insertBefore(n, acts);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', usbChips); else usbChips();
})();

/* Zkrácení dlouhých bloků na mobilu (UX audit crew 10. 12. 2026): ukáže prvních N položek + tlačítko „Zobrazit více“.
   Obsah zůstává v HTML (SEO, desktop beze změny). */
(function () {
  var T = { en: ['Show more', 'Show less'], de: ['Mehr anzeigen', 'Weniger anzeigen'], el: ['Εμφάνιση περισσότερων', 'Εμφάνιση λιγότερων'],
    es: ['Mostrar más', 'Mostrar menos'], fr: ['Afficher plus', 'Afficher moins'], hu: ['Több megjelenítése', 'Kevesebb megjelenítése'],
    it: ['Mostra altro', 'Mostra meno'], nl: ['Meer tonen', 'Minder tonen'], pl: ['Pokaż więcej', 'Pokaż mniej'], ro: ['Afișează mai multe', 'Afișează mai puține'],
    cs: ['Zobrazit více', 'Zobrazit méně'], sk: ['Zobraziť viac', 'Zobraziť menej'] };
  var RULES = [['#tagra-iii .t3-grid', 4], ['.bento', 3], ['.note-box', 3], ['.ref-grid', 2], ['.reports-grid', 3], ['.t3ai__feats', 2]];
  var lang = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
  var t = T[lang] || T.en;
  function run() {
    if (!window.matchMedia || !window.matchMedia('(max-width: 767px)').matches) return;
    RULES.forEach(function (r) {
      [].forEach.call(document.querySelectorAll(r[0]), function (box) {
        if (box.classList.contains('ux-more')) return;
        var kids = [].filter.call(box.children, function (c) { return c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE'; });
        if (kids.length <= r[1] + 1) return;
        box.classList.add('ux-more');
        kids.slice(r[1]).forEach(function (c) { c.classList.add('ux-hid'); });
        var b = document.createElement('button'); b.type = 'button'; b.className = 'ux-more-btn'; b.textContent = t[0] + ' (' + (kids.length - r[1]) + ')';
        b.setAttribute('aria-expanded', 'false');
        b.addEventListener('click', function () {
          var open = b.getAttribute('aria-expanded') !== 'true';
          kids.slice(r[1]).forEach(function (c) { c.classList.toggle('ux-hid', !open); });
          b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.textContent = open ? t[1] : t[0] + ' (' + (kids.length - r[1]) + ')';
          if (open) kids.slice(r[1]).forEach(function (c) { c.classList.add('on'); });
        });
        box.parentNode.insertBefore(b, box.nextSibling);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* Reveal guard v2 (31. 12. 2026): blocks with .anim-up / .fly-* start at opacity 0 and the page script reveals them.
   v1 revealed them at the first visible pixels, before the page script, so the fly-in was over before anyone saw it.
   v2 only steps in 0.7 s after a block came into view and is still hidden (script missing, too early, block taller than the threshold allows),
   or when a fast scroll skipped it. It also starts cards of one row one after another. */
(function () {
  'use strict';
  var SEL = '.anim-up,.fly-left,.fly-right,.fly-up,.rev-anim';
  var WAIT = 700, STEP = 120, BASE = 0;
  function off(el) { return !el.classList.contains('on'); }
  function show(el) { el.classList.add('on'); }
  /* cards of one row start one after another (left to right); the delay is removed once the card has arrived, so hover stays instant */
  function stagger(el) {
    if (!off(el) || !el.parentElement) return;
    var me = el.offsetTop, i = 0;
    [].forEach.call(el.parentElement.children, function (s) {
      if (s !== el && s.matches(SEL) && off(s) && Math.abs(s.offsetTop - me) < 12 && s.offsetLeft < el.offsetLeft) i++;
    });
    el.style.setProperty('transition-delay', BASE + Math.min(i, 4) * STEP + 'ms', 'important');
    el.addEventListener('transitionend', function done(e) {
      if (e.target !== el || e.propertyName !== 'transform') return;
      el.style.removeProperty('transition-delay'); el.classList.add('tmx-vjel'); el.removeEventListener('transitionend', done);
    });
  }
  function run() {
    var els = [].filter.call(document.querySelectorAll(SEL), off);
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(show); return; }
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { near.unobserve(e.target); stagger(e.target); } });
    }, { rootMargin: '0px 0px 45% 0px' });
    var late = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; late.unobserve(el);
        if (e.boundingClientRect.bottom < 0) { show(el); return; }          /* skipped by a fast scroll */
        setTimeout(function () { if (off(el)) show(el); }, WAIT);            /* the page script did not manage it */
      });
    }, { threshold: 0, rootMargin: '100000px 0px -60px 0px' });
    els.forEach(function (el) { near.observe(el); late.observe(el); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('pageshow', function (e) { if (e.persisted) run(); });
})();
