/* TAGRA Shop layer 3 v1.30 (24. 12. 2026: košík – cena s DPH podle země jazyka shopu už v košíku, cartVat(); dřív se měnila až v dalším kroku: PL 58,31 → 60,27 €) | v1.29 (10. 12. 2026: dva notebooky – nový celý rám s anglickými screenshoty TAGRA III z tagra.app) | v1.28 (10. 12. 2026: dva notebooky (ntb) – zoom při scrollu přes celou šířku okna jako TRUCKMALL / tdt.cz; shop3.css ?v=3) | v1.27 (7. 12. 2026: 201 EL – SL.el, CTRY el 67/GR; child ?v= fleet 17, variant 10, cro 7, dev 7, ai 7) | v1.26 (30. 11. 2026: pokladna – předvolba telefonu podle země objednávky / jazyka shopu, phonePrefix()) | v1.25 (30. 11. 2026: pokladna – předvyplnění země podle jazyka shopu, country()) | v1.24 (26. 11. 2026: z hlavičky pryč řádky jazyků podpory – hdrLines/hdrWait/openChat/SL_CSS, klíče phone_langs/chat_line; contact_lang zůstává; přepínač jazyků je ve shop2.js v3.5) | v1.23 (25. 11. 2026: 90 RO – SL.ro; child ?v= fleet 16, variant 9, cro 6, dev 6, ai 6) | v1.22 (24. 11. 2026: 89 NL – SL.nl; child ?v= fleet 15, variant 8, cro 5, dev 5, ai 5) | v1.21 (22. 11. 2026: 82 FR – jazyky podpory SL.fr) | v1.20 (22. 11. 2026: 82 FR – child ?v= fleet 13, variant 7, cro 4, dev 4, ai 4) | v1.19 (21. 11. 2026: IT formal address "nella Sua lingua", "E-mail e chat") | v1.18 (21. 11. 2026: 79-3 IT – child ?v= fleet 12, variant 6, cro 3, dev 3, ai 3) | v1.17 (21. 11. 2026: support languages – phone EN/CZ/SK + email/chat in customer's language in header (phone_langs, chat_line opens Jarabot) and on contact page (contact_lang)) | v1.16 (21. 11. 2026: shop-schema.js v3 – sku/url/brand/mpn also found nested in the DOM) | v1.15 (21. 11. 2026: shop-schema.js v2 – shippingRate 0.00, smart card reader as HW) | v1.14 (21. 11. 2026: loads shop-schema.js v1 – Organization JSON-LD on every page, brand/mpn/return policy microdata + category root on product pages) | v1.13 (21. 11. 2026: contact page laid out as cards – sales/support + company details side by side, company table with left-aligned one-line labels, return address as a note, smaller cards for CZ/SK, Hungary, authorities; wider content on that page; empty Shoptet "Discussion" hidden under all info pages) | v1.12 (21. 11. 2026: language switcher – Shoptet's fixed language name "Język polski" shown as "Polski", like the other one-word names Deutsch/English/Magyar/Español) | v1.11 (13. 11. 2026: loads shop-video.js v1 on product pages – DOWNLOAD BOX II S video instead of the still) | v1.10 (10. 11. 2026: loads shop-ai.js v1 – AI assistant in TAGRA III block on the homepage and TAGRA 1/2/4/6/MAX product pages) | v1.9 (9. 11. 2026: loads shop-dev.js v1 on every page – nav: green field only on the current item; Download devices: featured DOWNLOAD BOX II S, comparison, reviews, DKV LIVE callout) | v1.8 (8. 11. 2026: loads shop-cro.js v1 on every page – sticky buy bar, quote, add-to-cart panel, cart note, 404/search; fleet calculator v1.8, switcher v1.2) | v1.7 (7. 11. 2026: version switcher also on TAGRA TRUCKER / TRUCKER 2, fleet calculator v1.5) | v1.6 (7. 11. 2026: animovany robot v paticce) | v1.5 – program screenshots in a MacBook frame (like TRUCKMALL mac-stage) (3. 11. 2026); v1.3 loads the fleet calculator on the homepage; v1.4 loads the version switcher on TAGRA product pages; v1.5 Safari plays the coffee video in the first carousel card (6. 11. 2026) */
(function(){
  var l=document.createElement('link');l.rel='stylesheet';l.href='https://tagra.app/assets/css/shop3.css?v=3';document.head.appendChild(l);
  var MB='https://wuswoaicjtuodzmrjwgf.supabase.co/storage/v1/object/public/site/tagra-shop/mac/tagra3-mac-';
  var RX=/tagra3-(driver-evaluation|company-report|work-report|infringements|evaluation|overview|driver)\b/;
  function name(u){u=u||'';if(/tagra-mac4-vyhodnoceni/.test(u))return 'evaluation';var m=u.match(RX);return m?m[1]:null;}
  function src(n,w){return MB+n+'-'+w+'.webp';}
  function imgs(){
    [].forEach.call(document.querySelectorAll('#description img, .tgs-p img'),function(i){
      if(i.classList.contains('tgs-mac'))return;
      var n=name(i.getAttribute('src'));if(!n)return;
      i.src=src(n,1600);i.srcset=src(n,800)+' 800w, '+src(n,1600)+' 1600w';i.sizes='(max-width: 767px) 100vw, 900px';
      i.width=1600;i.height=1407;i.classList.add('tgs-mac');
      var p=i.parentElement;if(p&&p.classList.contains('tgs-sec--hero')){var w=document.createElement('div');w.className='tgs-mac-stage'+(/ntb/i.test(i.getAttribute('src')||'')?' tgs-mac-stage--wide':'');p.insertBefore(w,i);w.appendChild(i);}
    });
  }
  function gallery(){
    [].forEach.call(document.querySelectorAll('.p-image a, .p-thumbnails a, a.p-thumbnail, a.cbox-gal, a.p-main-image'),function(a){
      var n=name(a.getAttribute('href'));if(!n)return;
      a.setAttribute('href',src(n,1600));if(a.dataset&&a.dataset.href)a.dataset.href=src(n,1600);
      var i=a.querySelector('img');if(i){i.src=src(n,a.classList.contains('p-thumbnail')?800:1600);i.removeAttribute('srcset');i.classList.add('tgs-mac-th');}
    });
  }
  /* zoom: dva notebooky (obrázek *ntb*) přes celou šířku okna jako TRUCKMALL / tdt.cz – mimo střed okna 72 % (mobil 88 %), uprostřed 100 % (Libor 10. 12. 2026); ostatní hero obrázky jemně 1–1,08 */
  function zoom(){
    if(!('requestAnimationFrame' in window))return;
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    [].forEach.call(document.querySelectorAll('#description img, .tgs-p img'),function(i){
      if(/trucker-3-ntb/i.test(i.getAttribute('src')||'')){i.src='https://tagra.app/assets/img/ntb/tagra3-notebooky-en-v2-2400.webp';i.srcset='https://tagra.app/assets/img/ntb/tagra3-notebooky-en-v2-1600.webp 1600w, https://tagra.app/assets/img/ntb/tagra3-notebooky-en-v2-2400.webp 2400w';i.sizes='100vw';i.width=2400;i.height=1197;i.alt=i.alt||'TAGRA III';}
      if(/ntb/i.test(i.getAttribute('src')||'')&&!i.closest('.tgs-mac-stage')){var w=document.createElement('div');w.className='tgs-mac-stage tgs-mac-stage--wide';i.parentNode.insertBefore(w,i);w.appendChild(i);}
    });
    var st=[].slice.call(document.querySelectorAll('.tgs-mac-stage img'));if(!st.length)return;
    if(document.querySelector('.tgs-mac-stage--wide'))document.documentElement.classList.add('tgs-macs-zoom');
    var tick=false;
    function upd(){
      var h=innerHeight,mob=document.documentElement.clientWidth<768;
      st.forEach(function(im){
        var r=im.getBoundingClientRect();if(!r.height)return;
        var d=Math.abs(h/2-(r.top+r.height/2)),p=1-d/(h*0.65);if(p<0)p=0;var e=Math.sin(p*Math.PI/2),s;
        if(im.parentNode.classList.contains('tgs-mac-stage--wide')){var mn=mob?0.88:0.72;s=mn+e*(1-mn);}else{s=1+e*((mob?1.04:1.08)-1);}
        im.style.transform='scale('+s.toFixed(3)+')';
      });
      tick=false;
    }
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});
    addEventListener('resize',upd,{passive:true});addEventListener('load',upd);setTimeout(upd,150);upd();
  }
  function topsellers(){
    var t=document.getElementById('productsTop');if(!t||!/download-devices/.test(location.pathname))return;
    function nm(c){return ((c.querySelector('.name')||{}).textContent||'').replace(/\s+/g,' ').trim().toUpperCase();}
    function rank(c){var n=nm(c);if(n==='DOWNLOAD BOX II S')return 0;if(/DOWNLOAD BOX II S/.test(n))return 1;if(/STATION/.test(n))return 9;return 5;}
    var it=[].slice.call(t.children).filter(function(c){return c.classList.contains('product');});
    it.sort(function(a,b){return rank(a)-rank(b);});
    it.forEach(function(c){t.appendChild(c);var on=rank(c)<9;c.classList.toggle('active',on);c.classList.toggle('inactive',!on);c.setAttribute('aria-hidden',on?'false':'true');});
  }
  function fleet(){
    if(!document.body||!document.body.classList.contains('type-index')||window.tgsFleetCalc||document.getElementById('tgs-fleet-js'))return;
    var s=document.createElement('script');s.id='tgs-fleet-js';s.src='https://tagra.app/assets/js/shop-fleet.js?v=18';s.async=true;document.head.appendChild(s);
  }
  function variant(){
    if(!document.body||!document.body.classList.contains('type-detail')||window.tgsVariant||document.getElementById('tgs-variant-js'))return;
    var m=document.querySelector('.p-detail meta[itemprop="url"]'),u=m?m.getAttribute('content')||'':'';
    if(!/\/tagra-((1|2|4|6|max)(-download-box-ii-s)?|trucker(-2)?)\/$/.test(u))return;
    var s=document.createElement('script');s.id='tgs-variant-js';s.src='https://tagra.app/assets/js/shop-variant.js?v=10';document.head.appendChild(s);
  }
  function vfix(){
    /* first homepage card: WebM with Vorbis audio does not play in Safari -> drop that source so Safari takes the MP4 */
    var n=0;(function go(){
      var s=document.querySelector('.tgs-car__item video source[src*="DBIIS-kancelar.webm"]');
      if(!s){if(++n<25)setTimeout(go,200);return;}
      var v=s.parentNode;if(!v.canPlayType||v.canPlayType('video/webm; codecs="vp8, vorbis"'))return;
      s.parentNode.removeChild(s);v.load();
      var r=v.getBoundingClientRect(),h=window.innerHeight||0;
      if(r.bottom>h*0.25&&r.top<h*0.75){var x=v.play();if(x&&x.catch)x.catch(function(){});}
    })();
  }
  function vid(){
    if(!document.body||!document.body.classList.contains('type-detail')||window.tgsVid||document.getElementById('tgs-vid-js'))return;
    var s=document.createElement('script');s.id='tgs-vid-js';s.src='https://tagra.app/assets/js/shop-video.js?v=1';s.async=true;document.head.appendChild(s);
  }
  function cro(){if(window.tgsCro||document.getElementById('tgs-cro-js'))return;var s=document.createElement('script');s.id='tgs-cro-js';s.src='https://tagra.app/assets/js/shop-cro.js?v=7';s.async=true;document.head.appendChild(s);}
  function robot(){if(document.getElementById('tm-robot-js'))return;var s=document.createElement('script');s.id='tm-robot-js';s.src='https://tagra.app/assets/js/tm-robot.js?v=1';s.async=true;document.head.appendChild(s);}
  function dev(){
    if(window.tgsDev||document.getElementById('tgs-dev-js'))return;
    var s=document.createElement('script');s.id='tgs-dev-js';s.src='https://tagra.app/assets/js/shop-dev.js?v=7';s.async=true;document.head.appendChild(s);
  }
  function ai(){
    if(window.tgsAi||document.getElementById('tgs-ai-js'))return;
    var s=document.createElement('script');s.id='tgs-ai-js';s.src='https://tagra.app/assets/js/shop-ai.js?v=7';s.async=true;document.head.appendChild(s);
  }
  function schema(){
    if(window.tgsSchema||document.getElementById('tgs-schema-js'))return;
    var s=document.createElement('script');s.id='tgs-schema-js';s.src='https://tagra.app/assets/js/shop-schema.js?v=3';s.async=true;document.head.appendChild(s);
  }
  /* v1.12: Shoptet has a fixed, non-editable language name "Język polski"; show one word like the other languages */
  var LANG_NAMES={'Język polski':'Polski'};
  function langs(){
    [].forEach.call(document.querySelectorAll('.languagesMenu__list__name, .languagesMenu a, .languagesMenu span, [class*="language"] a, [class*="language"] span, [class*="language"] option'),function(e){
      if(e.children.length)return;
      var t=(e.textContent||'').trim();
      if(LANG_NAMES.hasOwnProperty(t))e.textContent=LANG_NAMES[t];
      if(e.getAttribute&&LANG_NAMES.hasOwnProperty(e.getAttribute('title')||''))e.setAttribute('title',LANG_NAMES[e.getAttribute('title')]);
    });
  }
  /* v1.25: pokladna – výchozí země doručení/fakturace podle jazyka shopu (OSS → DPH podle země). Jednou za session, jen když je vybráno DE a zákazník zemi sám neměnil. ID zemí Shoptetu: DE 44, PL 136, HU 75, FR 55, IT 83, ES 52, NL 126, RO 141 */
  var CTRY={de:'44',pl:'136',hu:'75',fr:'55',it:'83',es:'52',nl:'126',ro:'141',el:'67'};
  function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v);}catch(e){}return null;}
  function country(){
    if(document.readyState!=='complete'){window.addEventListener('load',function(){setTimeout(country,500);});return;}
    var l=((document.documentElement.getAttribute('lang')||'en').toLowerCase().split(/[-_]/)[0]),want=CTRY[l];
    if(!want||want==='44')return;
    if(!document.documentElement.__tgsCt){document.documentElement.__tgsCt=1;
      document.addEventListener('change',function(e){var t=e.target;if(e.isTrusted&&t&&(t.id==='deliveryCountryId'||t.id==='billCountryId'))ss('tgsCtryTouched','1');},true);}
    if(ss('tgsCtryTouched')||ss('tgsCtryDone'))return;
    var s=document.getElementById('deliveryCountryId')||document.getElementById('billCountryId');
    if(!s||s.value!=='44')return;
    var ok=false;[].forEach.call(s.options,function(o){if(o.value===want)ok=true;});if(!ok)return;
    ss('tgsCtryDone','1');
    s.value=want;s.dispatchEvent(new Event('change',{bubbles:true}));
  }
  /* v1.30: košík – cena s DPH podle země jazyka shopu už v košíku. Výchozí země Shoptetu je DE (19 %) a country() ji mění až v kroku „doprava a platba“, takže polský zákazník viděl v košíku 58,31 € a o krok dál 60,27 € (maďarský 62,23 €). Tady se země nastaví stejným požadavkem, jaký posílá formulář Shoptetu, a částka se přepíše tou, kterou vrátí Shoptet (žádná vlastní tabulka sazeb). Jen když: jazyk má jinou zemi než DE, košík je v eurech, poměr s DPH / bez DPH je 1,19 (= výchozí DE) a zákazník zemi sám neměnil. Při jakékoli chybě zůstane košík jako dřív a country() v dalším kroku funguje dál. */
  function num(t){t=(t||'').replace(/[^\d.,]/g,'');if(!t)return NaN;var c=t.lastIndexOf(','),d=t.lastIndexOf('.');t=c>d?t.replace(/\./g,'').replace(',','.'):t.replace(/,/g,'');return parseFloat(t);}
  function cartVat(){
    var l=((document.documentElement.getAttribute('lang')||'en').toLowerCase().split(/[-_]/)[0]),want=CTRY[l];
    if(!want||want==='44'||!window.fetch||!window.DOMParser)return;
    if(ss('tgsCtryTouched')||ss('tgsCtryDone'))return;
    var out=document.querySelector('[data-testid="recapFullPriceNoVat"]'),net=document.querySelector('[data-testid="recapFullPrice"]');
    if(!out||!net||!document.getElementById('continue-order-button')||document.getElementById('deliveryCountryId'))return;
    if((net.textContent||'').indexOf('\u20ac')===-1)return;
    var a=num(net.textContent),b=num(out.textContent);
    if(!(a>0)||!(b>0)||Math.abs(b/a-1.19)>0.004)return;
    var shown=false,show=function(){if(shown)return;shown=true;out.style.visibility='';},tm=setTimeout(show,3000);
    out.style.visibility='hidden';
    fetch('/action/orderingProcess/Step1ChooseDelivery/',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','X-Requested-With':'XMLHttpRequest'},body:'deliveryCountryId='+want+'&currency=EUR'})
      .then(function(r){if(!r.ok)throw 0;return r.text();})
      .then(function(t){if(t.indexOf('returnUrl')===-1)throw 0;ss('tgsCtryDone','1');return fetch(location.href,{credentials:'same-origin'});})
      .then(function(r){if(!r.ok)throw 0;return r.text();})
      .then(function(h){
        var d=new DOMParser().parseFromString(h,'text/html'),n=d.querySelector('[data-testid="recapFullPriceNoVat"]'),m=d.querySelector('[data-testid="recapFullPrice"]');
        if(!n||!m||num(m.textContent)!==a||!(num(n.textContent)>0))throw 0;
        out.textContent=n.textContent;
        try{if(typeof window.tgsGa==='function')window.tgsGa('cart_country_set',{tgs_country:l});}catch(e){}
      })
      .catch(function(){})
      .then(function(){clearTimeout(tm);show();});
  }
  /* v1.26: pokladna, krok „Informacje o Tobie“ – předvolba telefonu (komponenta Shoptetu s vlajkami) podle země objednávky, fallback podle jazyka shopu. Jen když je telefon prázdný a zákazník předvolbu sám neměnil. Používá stejný klik na vlajku jako člověk. */
  var PH_LANG={pl:'PL',hu:'HU',de:'DE',fr:'FR',it:'IT',es:'ES',nl:'NL',ro:'RO',el:'GR'};
  function phonePrefix(){
    if(document.documentElement.__tgsPh)return;
    var tries=0,iv=setInterval(function(){
      var sel=document.querySelector('select.js-phone-code'),ph=document.getElementById('phone'),fl=document.querySelector('.country-flags.initialized');
      if(!sel||!ph){if(++tries>3)clearInterval(iv);return;}
      if(!fl){if(++tries>25)clearInterval(iv);return;}
      clearInterval(iv);
      document.documentElement.__tgsPh=1;
      var touch=function(e){var t=e.target;if(e.isTrusted&&t&&t.closest&&(t.closest('.country-flags')||t.closest('select.js-phone-code')))ss('tgsPhTouched','1');};
      document.addEventListener('click',touch,true);document.addEventListener('change',touch,true);
      if(ss('tgsPhTouched'))return;
      if((ph.value||'').replace(/\s/g,''))return;
      var byId={};[].forEach.call(sel.options,function(o){try{var j=JSON.parse(o.value);byId[j.countryId]=j.countryCode;}catch(e){}});
      var cs=document.getElementById('deliveryCountryId')||document.getElementById('billCountryId');
      var iso=(cs&&byId[cs.value])||PH_LANG[(document.documentElement.getAttribute('lang')||'en').toLowerCase().split(/[-_]/)[0]];
      if(!iso)return;
      var cur=document.querySelector('.country-flag.selected'),cc='';try{cc=JSON.parse(sel.value).countryCode;}catch(e){}
      if(cc===iso&&cur&&cur.getAttribute('data-rel')===iso)return;
      var f=document.querySelector('.country-flag[data-rel="'+iso+'"]');
      if(!f)return;
      if(!(cur&&cur.getAttribute('data-rel')===iso))f.click();
      var now='';try{now=JSON.parse(sel.value).countryCode;}catch(e){}
      if(now!==iso){[].forEach.call(sel.options,function(o){try{if(JSON.parse(o.value).countryCode===iso)sel.value=o.value;}catch(e){}});sel.dispatchEvent(new Event('change',{bubbles:true}));}
    },400);
  }
  /* v1.13: info pages – hide Shoptet's empty "Discussion" block; contact page laid out as cards (works in every language, uses the page's own h2/ul/table/p) */
  var CT_CSS='.content-inner.tgs-info>h2,.content-inner.tgs-info>.discussionContainer{display:none!important}'
    +'.content-inner.tgs-ct-wide{max-width:1178px}'
    +'.tgs-ct>p:first-child{font-size:18px;line-height:1.55;color:#33475b;max-width:820px}'
    +'.tgs-ct-grid{display:grid;gap:20px;margin:26px 0}.tgs-ct-grid--2{grid-template-columns:repeat(2,minmax(0,1fr))}.tgs-ct-grid--3{grid-template-columns:repeat(3,minmax(0,1fr));align-items:start}'
    +'.tgs-ct-card{background:#fff;border:1px solid #e3ecf3;border-radius:20px;padding:24px 26px;box-shadow:0 10px 28px rgba(16,42,80,.07)}'
    +'.tgs-ct-card h2{font-size:22px!important;line-height:1.2!important;margin:0 0 16px!important}'
    +'.tgs-ct-card ul{margin:0;padding-left:20px}.tgs-ct-card li{margin:4px 0}.tgs-ct-card p{margin:12px 0 0;font-size:15px;line-height:1.55;color:#4b5b70}'
    +'.tgs-ct-card table{width:100%;border-collapse:collapse;margin:0}'
    +'.tgs-ct-card th{text-align:left;font-weight:600;color:#4b5b70;font-size:14px;white-space:nowrap;padding:9px 18px 9px 0;vertical-align:top;width:1%}'
    +'.tgs-ct-card td{padding:9px 0;color:#123a6b;font-size:15px}.tgs-ct-card tr+tr th,.tgs-ct-card tr+tr td{border-top:1px solid #edf2f7}'
    +'.tgs-ct-card .tgs-ct-note{margin-top:16px;padding:12px 14px;background:#f5f9fc;border-radius:12px;font-size:14px;color:#33475b}'
    +'.tgs-ct-card--sm h2{font-size:18px!important}.tgs-ct-card .tgs-ct-more{font-size:14px}'
    +'@media (max-width:900px){.tgs-ct-grid--3{grid-template-columns:1fr}}'
    +'@media (max-width:767px){.tgs-ct-grid--2{grid-template-columns:1fr}.tgs-ct-card{padding:20px}.tgs-ct-card th,.tgs-ct-card td{display:block;width:auto;white-space:normal;padding:0}.tgs-ct-card th{padding-top:10px}.tgs-ct-card td{padding-bottom:10px}.tgs-ct-card tr+tr td{border-top:0}.tgs-ct-card tr+tr th{border-top:1px solid #edf2f7}}';
  function info(){
    var art=document.querySelector('article.pageArticleDetail');if(!art)return;
    var ci=art.closest('.content-inner');
    if(!document.getElementById('tgs-ct-css')){var st=document.createElement('style');st.id='tgs-ct-css';st.textContent=CT_CSS;document.head.appendChild(st);}
    if(ci)ci.classList.add('tgs-info');
    if(!/\/(contact|contacto|kontakt|kapcsolat)\/?$/.test(location.pathname))return;
    var h2s=art.querySelectorAll('h2');if(h2s.length<2)return;
    var box=h2s[0].parentElement;if(box.classList.contains('tgs-ct'))return;
    box.classList.add('tgs-ct');if(ci)ci.classList.add('tgs-ct-wide');
    var cards=[],cur=null;
    [].slice.call(box.children).forEach(function(el){
      if(el.tagName==='H2'){cur=document.createElement('section');cur.className='tgs-ct-card';cards.push(cur);el.parentNode.insertBefore(cur,el);cur.appendChild(el);}
      else if(cur){cur.appendChild(el);}
    });
    cards.forEach(function(c){var t=c.querySelector('table');if(!t)return;var n=t.nextElementSibling;while(n){if(n.tagName==='P')n.classList.add('tgs-ct-note');n=n.nextElementSibling;}});
    var last=cards[cards.length-1];
    if(last){var ps=last.querySelectorAll('p');if(ps.length)ps[ps.length-1].classList.add('tgs-ct-more');}
    if(cards.length>=2){var g1=document.createElement('div');g1.className='tgs-ct-grid tgs-ct-grid--2';cards[0].parentNode.insertBefore(g1,cards[0]);g1.appendChild(cards[0]);g1.appendChild(cards[1]);}
    if(cards.length>2){var g2=document.createElement('div');g2.className='tgs-ct-grid tgs-ct-grid--3';cards[2].parentNode.insertBefore(g2,cards[2]);for(var i=2;i<cards.length;i++){cards[i].classList.add('tgs-ct-card--sm');g2.appendChild(cards[i]);}}
  }
  /* v1.17: jazyky podpory – kontaktní stránka (contact_lang); hlavičkové řádky phone_langs/chat_line odstraněny ve v1.24; texty podle <html lang>, neznámý jazyk = en */
  var SL={"en":{"contact_lang":"Phone in English, Czech and Slovak. Email and chat replies in your language."},
"de":{"contact_lang":"Telefonisch auf Englisch, Tschechisch und Slowakisch. E-Mail und Chat in Ihrer Sprache."},
"pl":{"contact_lang":"Telefon po angielsku, czesku i słowacku. E-mail i czat w Twoim języku."},
"hu":{"contact_lang":"Telefonon angolul, csehül és szlovákul. E-mailben és chaten az Ön nyelvén válaszolunk."},
"es":{"contact_lang":"Teléfono en inglés, checo y eslovaco. Respuestas por email y chat en tu idioma."},
"it":{"contact_lang":"Telefono in inglese, ceco e slovacco. Risposte via email e chat nella Sua lingua."},"fr":{"contact_lang":"Téléphone en anglais, tchèque et slovaque. Réponses par e-mail et par chat dans votre langue."},"nl":{"contact_lang":"Telefonisch in het Engels, Tsjechisch en Slowaaks. Antwoorden per e-mail en chat in het Nederlands."},"ro":{"contact_lang":"Telefonic în engleză, cehă și slovacă. Răspunsuri prin e-mail și chat în limba română."},"el":{"contact_lang":"Τηλεφωνικά στα αγγλικά, τσεχικά και σλοβακικά. Απαντήσεις μέσω e-mail και chat στα ελληνικά."}};
  function sl(k){var l=((document.documentElement.getAttribute('lang')||'en').toLowerCase().split(/[-_]/)[0]);return (SL[l]||SL.en)[k];}
  var LANG_ROW=/^\s*(Language|Sprache|Jazyk|Język|Jezyk|Nyelv|Idioma|Lingua)\b/i;
  function contactLang(){
    if(!/\/(contact|contacto|contatti|kontakt|kapcsolat)\/?$/.test(location.pathname))return;
    var art=document.querySelector('article.pageArticleDetail');if(!art||art.querySelector('[data-tgs-sl="contact_lang"]'))return;
    var txt=sl('contact_lang'),row=null;
    [].some.call(art.querySelectorAll('li,tr,p'),function(e){
      if(e.querySelector('li,tr,p'))return false;
      if(LANG_ROW.test((e.tagName==='TR'?(e.children[0]||{}).textContent:e.textContent)||'')){row=e;return true;}return false;
    });
    if(row){
      if(row.tagName==='TR'){var cells=row.children;for(var i=cells.length-1;i>=0;i--){cells[i].textContent='';}var td=document.createElement('td');td.colSpan=2;td.textContent=txt;row.innerHTML='';row.appendChild(td);}
      else row.textContent=txt;
      row.setAttribute('data-tgs-sl','contact_lang');return;
    }
    var tel=art.querySelector('a[href^="tel:"]');
    var anchor=tel?(tel.closest('li')||tel.closest('tr')||tel.closest('p')||tel):null;
    var card=(anchor&&anchor.closest('.tgs-ct-card'))||art.querySelector('.tgs-ct-card')||art;
    var n;
    if(anchor&&anchor.tagName==='LI'){n=document.createElement('li');anchor.parentNode.insertBefore(n,anchor.nextSibling);}
    else if(anchor&&anchor.tagName==='TR'){n=document.createElement('p');anchor.closest('table').insertAdjacentElement('afterend',n);}
    else{n=document.createElement('p');if(anchor&&anchor!==tel&&anchor.parentNode)anchor.parentNode.insertBefore(n,anchor.nextSibling);else card.appendChild(n);}
    n.textContent=txt;n.setAttribute('data-tgs-sl','contact_lang');
  }
  function run(){langs();cartVat();country();phonePrefix();info();contactLang();dev();imgs();gallery();zoom();topsellers();fleet();variant();cro();robot();ai();vid();schema();if(document.body&&document.body.classList.contains('type-index'))vfix();}
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',run);}else{run();}
})();
