/* TAGRA rozšířená analytika (2. 10. 2026) — defer po nav.js. Jen gtag / clarity, pokud existují
   (Consent Mode v2 a banner tmx-consent-v1 se neobcházejí). Žádné osobní údaje, žádný fingerprinting.
   pageType() a TRIAL_PATHS jsou z nav.js (window.tagraPageType). */
(function () {
  'use strict';
  var doc = document, loc = location, W = window;
  var nav = W.tagraPageType || function () { return 'other'; };
  function isTrial(p) { return nav.isTrialPath ? nav.isTrialPath(p) : false; }
  var lang = (doc.documentElement.getAttribute('lang') || '').slice(0, 2).toLowerCase();
  var type = nav();
  var done = {};
  function once(k) { if (done[k]) return false; done[k] = 1; return true; }

  var AI = [['chatgpt', /chatgpt|openai/], ['perplexity', /perplexity/], ['gemini', /gemini|bard\.google/],
    ['copilot', /copilot/], ['claude', /claude/]];
  function detectAi() {
    var utm = (new URLSearchParams(loc.search).get('utm_source') || '').toLowerCase();
    var ref = '';
    try { ref = new URL(doc.referrer).hostname.toLowerCase(); } catch (e) {}
    for (var i = 0; i < AI.length; i++) if (AI[i][1].test(utm) || AI[i][1].test(ref)) return AI[i][0];
    return 'none';
  }
  var aiSource = 'none';
  try {
    aiSource = sessionStorage.getItem('tagra_ai_source');
    if (!aiSource) { aiSource = detectAi(); sessionStorage.setItem('tagra_ai_source', aiSource); }
  } catch (e) { aiSource = aiSource || detectAi(); }

  var errorCode = '';
  if (type === 'article') {
    var seg = loc.pathname.replace(/\/+$/, '').split('/').pop();
    var em = /-(\d{2})(?:-|$)/.exec(seg);
    if (em) errorCode = em[1];
  }

  function clar() {
    try { W.clarity.apply(null, arguments); } catch (e) {}
  }
  function track(name, p, beacon) {
    // page_language (ne "language"): gtag bere "language" jako vestavěné pole a přepsal by jím
    // jazyk prohlížeče (ul) — F11, 8. 11. 2026
    var o = { page_type: type, page_language: lang, ai_source: aiSource };
    if (errorCode) o.error_code = errorCode;
    for (var k in p) o[k] = p[k];
    if (beacon) o.transport_type = 'beacon';
    try { W.gtag('event', name, o); } catch (e) {}
    clar('event', name);
  }
  function cut(s, n) { return (s || '').replace(/\s+/g, ' ').trim().slice(0, n); }
  function onReady(f) { doc.readyState === 'loading' ? doc.addEventListener('DOMContentLoaded', f) : f(); }

  clar('set', 'ai_source', aiSource);
  if (errorCode) clar('set', 'error_code', errorCode);

  var maxPct = 0, active = 0, STEPS = [25, 50, 75, 90], busy = false;
  function onScroll() {
    if (busy) return; busy = true;
    requestAnimationFrame(function () {
      busy = false;
      var h = doc.documentElement.scrollHeight;
      var pct = h > 0 ? Math.round((W.scrollY + W.innerHeight) / h * 100) : 0;
      if (pct > maxPct) maxPct = pct;
      STEPS.forEach(function (s) { if (maxPct >= s && once('sd' + s)) track('scroll_depth', { percent: s }); });
      readCheck();
    });
  }
  function readCheck() {
    if (type === 'article' && active >= 30 && maxPct >= 50 && once('read'))
      track('article_read', { page_path: loc.pathname });
  }
  W.addEventListener('scroll', onScroll, { passive: true });
  if (type === 'article') {
    setInterval(function () {
      if (doc.visibilityState === 'visible') { active++; readCheck(); }
    }, 1000);
  }

  onReady(function () {
    onScroll();

    doc.addEventListener('toggle', function (e) {
      var d = e.target;
      if (!d || d.tagName !== 'DETAILS' || !d.open || d.classList.contains('nav-lang') || d.classList.contains('vendor')) return;
      var s = d.querySelector('summary');
      if (s) track('faq_open', { question: cut(s.textContent, 80) });
    }, true);

    if ('IntersectionObserver' in W) {
      var ctaIo = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting || !once('cta')) return;
          ctaIo.disconnect();
          track('cta_view', { cta_target: new URL(en.target.href, loc.href).pathname });
        });
      }, { threshold: 0.5 });
      doc.querySelectorAll('a[href]').forEach(function (a) {
        if (a.closest('nav, .site-nav, .site-footer, footer')) return;
        try { var u = new URL(a.href, loc.href); if (u.origin === loc.origin && isTrial(u.pathname)) ctaIo.observe(a); } catch (e) {}
      });
      var priceIo = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting && once('price')) { priceIo.disconnect(); track('pricing_view', {}); }
        });
      }, { threshold: 0.3 });
      doc.querySelectorAll('#pricing, .price-table-wrap, .pricing-teaser').forEach(function (el) { priceIo.observe(el); });
    }

    if (doc.querySelector('.nf-wrap')) {
      var rd = '';
      try { rd = new URL(doc.referrer).hostname; } catch (e) {}
      track('page_not_found', { page_path: loc.pathname, referrer_domain: rd || '(direct)' });
    }
  });

  doc.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    /* CRO #10/#20 (8. 11. 2026): "send to dispatcher / workshop" in error articles is not a contact with us */
    if (a.closest('.share-box')) { track('share_dispatch', { method: /^mailto:/i.test(href) ? 'email' : 'whatsapp' }, true); return; }
    if (/^mailto:/i.test(href)) track('contact_click', { channel: 'email' });
    else if (/^tel:/i.test(href)) track('contact_click', { channel: 'phone' });
    var to = a.getAttribute('hreflang');
    if (to && a.closest('.nav-lang-menu, .site-footer')) track('lang_switch', { from: lang, to: to.slice(0, 5) }, true);
    try {
      var u = new URL(a.href, loc.href);
      if (/^https?:$/.test(u.protocol) && u.hostname !== 'tagra.app' && !/\.tagra\.app$/.test(u.hostname))
        track('outbound_click', { link_domain: u.hostname }, true);
    } catch (x) {}
  }, true);

  /* shop_click (funnel dávka 1/6): klik na odkaz do shopu. Jen gtag, pokud existuje (Consent Mode v2 se respektuje),
     žádné cookies, žádné UTM; navigaci neblokuje. page_type zde záměrně vychází z URL (ne z nav.js).
     8. 11. 2026 (F09): počítá se i interní přesměrování /go/<slug>/ (_redirects → shop.tagra.app/<slug>/),
     např. TAGRA TRUCKER 2; product_slug = <slug>, link_url = cíl v shopu. */
  var SHOP_ORIGIN = 'https://shop.tagra.app';
  var GO_RE = /^\/go\/([^\/]+)\/?$/;
  var ARTICLE_PATH_RE = /\/(articles|ratgeber|poradnik|artikelen|articoli|arthra|articole)\//;
  function shopPageType(p) {
    if (ARTICLE_PATH_RE.test(p)) return 'article';
    if (isTrial(p)) return 'try';
    if (p.indexOf('/manuals/') !== -1) return 'manual';
    return 'core';
  }
  function shopCtaPosition(a) {
    var c = a.closest('[data-cta]');
    var v = c && c.getAttribute('data-cta');
    if (a.hasAttribute('data-bridge')) return 'bridge_' + a.getAttribute('data-bridge');
    // .tsel: data-cta je šablona popisku tlačítka („Add {name} to cart“), ne pozice
    var sel = a.closest('.tsel[data-tsel]');
    if (sel) return 'selector_' + sel.getAttribute('data-tsel');
    if (v) return v;
    if (a.closest('header, nav')) return 'nav';
    if (a.closest('footer')) return 'footer';
    return 'content';
  }
  doc.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || typeof W.gtag !== 'function') return;
    try {
      var u = new URL(a.href, loc.href), slug;
      var go = u.origin === loc.origin ? GO_RE.exec(u.pathname) : null;
      if (go) slug = go[1];
      else if (u.origin === SHOP_ORIGIN) slug = u.pathname.replace(/^\/+|\/+$/g, '') || 'home';
      else return;
      var params = {
        link_url: go ? SHOP_ORIGIN + '/' + slug + '/' : u.origin + u.pathname,
        product_slug: slug,
        page_lang: doc.documentElement.lang,
        page_type: shopPageType(loc.pathname),
        cta_position: shopCtaPosition(a)
      };
      if (a.target !== '_blank') params.transport_type = 'beacon';
      W.gtag('event', 'shop_click', params);
      if (typeof W.tmxFbq === 'function') W.tmxFbq('trackCustom', 'ShopClick', { product: slug });
    } catch (x) {}
  }, true);


  /* Most článek → nákup (79-1, 21. 11. 2026): bridge_click a cta_view s pozicí boxu.
     Cookieless režim se nemění; shop_click výše se počítá dál. */
  doc.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-bridge]') : null;
    if (!a) return;
    var box = a.closest('[data-src]');
    track('bridge_click', {
      position: a.getAttribute('data-bridge'),
      cta: a.getAttribute('data-cta') || '',
      lang: doc.documentElement.lang,
      src: box ? box.getAttribute('data-src') : ''
    }, true);
    // 132/A: „Pošlete tip šéfovi“ – mailto s odkazem na firemní stránku
    if (a.getAttribute('data-cta') === 'boss') track('send_to_boss', { position: a.getAttribute('data-bridge'), lang: doc.documentElement.lang }, true);
  }, true);
  onReady(function () {
    if (!('IntersectionObserver' in W)) return;
    var timers = new Map();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var el = en.target;
        if (en.isIntersecting) {
          if (timers.has(el)) return;
          timers.set(el, setTimeout(function () {
            io.unobserve(el);
            track('cta_view', { position: el.getAttribute('data-br-box'), src: el.getAttribute('data-src') || '' });
          }, 1000));
        } else if (timers.has(el)) {
          clearTimeout(timers.get(el));
          timers.delete(el);
        }
      });
    }, { threshold: 0.5 });
    doc.querySelectorAll('[data-br-box]').forEach(function (b) { io.observe(b); });
  });

  /* Spodní lišta v článcích (pokus P4, 24. 12. 2026): vlastní názvy událostí, protože parametr position není v GA4
     zapsaný jako vlastní dimenze a lišta by nešla oddělit od boxů.
     bar_view = lišta se v tomto zobrazení stránky poprvé ukázala; bar_click = klepnutí na tlačítko; bar_close = křížek. */
  onReady(function () {
    var bar = doc.getElementById('brBar');
    if (!bar) return;
    var seen = false, src = bar.getAttribute('data-src') || '';
    function chk() {
      if (seen || !bar.classList.contains('is-visible')) return;
      seen = true;
      track('bar_view', { src: src });
    }
    if ('MutationObserver' in W) new MutationObserver(chk).observe(bar, { attributes: true, attributeFilter: ['class'] });
    chk();
    bar.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      if (t.closest('.br-bar-btn')) track('bar_click', { src: src }, true);
      else if (t.closest('.br-bar-x')) track('bar_close', { src: src });
    }, true);
  });
  /* Chat: robot #tgs-chat (nav.js, Jarabot) – první klik = contact_click (dataLayer chat_open posílá robot sám) */
  doc.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#tgs-chat') && once('chat')) track('contact_click', { channel: 'chat' });
  }, true);

  onReady(function () {
    var form = doc.getElementById('trialForm');
    if (!form) return;
    var last = '', sent = false;
    function field(el) { return el && el.name ? el.name.slice(0, 30) : ''; }
    form.addEventListener('focusin', function (e) {
      var f = field(e.target);
      if (!f || f === 'bot-field') return;
      last = f;
      if (once('ff_' + f)) track('form_field_focus', { field: f });
    });
    form.addEventListener('invalid', function (e) {
      var f = field(e.target);
      if (f && once('fe_' + f)) track('form_error', { field: f });
    }, true);
    form.addEventListener('submit', function () { if (form.checkValidity()) sent = true; });
    W.addEventListener('pagehide', function () {
      if (last && !sent && once('abandon')) track('form_abandon', { last_field: last }, true);
    });
  });

  var errs = 0;
  // 132/E (30. 11. 2026): GA4 js_error za 28 dní = jen cizí šum (rozšíření prohlížeče, most WebView
  // ve FB/IG prohlížeči, cross-origin „Script error.", prázdná zpráva). Hlásit jen chyby našich skriptů.
  var NOISE = /^(script error\.?|undefined|null|\[object \w+\])$|runtime\.sendMessage|java object is gone|extension|webkit-masked-url|resizeobserver loop|cancell?ed|aborterror|load failed|failed to fetch|networkerror/i;
  function jsErr(msg, src) {
    msg = String(msg == null ? '' : msg).trim(); src = String(src || '');
    if (!msg || NOISE.test(msg)) return;
    if (src && src !== '(promise)' && !/^https?:\/\/(www\.)?tagra\.app\//.test(src) && src.indexOf('/') !== 0) return;
    if (errs >= 5) return; errs++;
    track('js_error', { message: cut(String(msg), 80), source_file: cut(String(src || '').split('?')[0].split('/').pop(), 60) });
  }
  W.addEventListener('error', function (e) { if (!e.target || e.target === W) jsErr(e.message, e.filename); });
  W.addEventListener('unhandledrejection', function (e) {
    var r = e.reason; jsErr(r && r.message ? r.message : r, '(promise)');
  });

  function loadVitals() {
    if (!once('wv')) return;
    var s = doc.createElement('script');
    // self-host: CSP (script-src) nepovoluje cdn.jsdelivr.net a jsDelivr posílá .cjs jako application/node
    s.src = '/assets/js/vendor/web-vitals-4.2.4.iife.js'; s.defer = true;
    s.onload = function () {
      var v = W.webVitals; if (!v) return;
      function rep(m) {
        track('web_vitals', { metric_name: m.name, value: Math.round(m.name === 'CLS' ? m.value * 1000 : m.value), rating: m.rating }, true);
      }
      ['onLCP', 'onINP', 'onCLS', 'onFCP', 'onTTFB'].forEach(function (f) { if (v[f]) v[f](rep); });
    };
    doc.head.appendChild(s);
  }
  // souhlas s analytikou: tmx-consent-v2 {a:1} (nebo migrovaný v1 'granted'); nový souhlas hlásí consent.js eventem
  var granted = false;
  try {
    var cs = JSON.parse(localStorage.getItem('tmx-consent-v2') || 'null');
    granted = cs ? !!cs.a : localStorage.getItem('tmx-consent-v1') === 'granted';
  } catch (e) {}
  if (granted) onReady(loadVitals);
  else doc.addEventListener('tmx-consent', function (e) {
    if (e.detail && e.detail.a) loadVitals();
  });
})();
