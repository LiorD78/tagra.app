// Generator pomocných stránek „rovnou do košíku“ (10. 12. 2026).
// Princip: shop.tagra.app (Shoptet) přijme POST /action/Cart/addCartItem/ (priceId, amount) a přesměruje na STEJNOU CESTU,
// z jaké přišel požadavek (Referer). Proto pomocná stránka leží na tagra.app na cestě shodné s cestou košíku v e-shopu
// (např. /de/warenkorb/) a posílá plný Referer (meta referrer unsafe-url) → zákazník skončí rovnou v košíku svého jazyka.
// 11. 12. 2026: CSP form-action musí povolovat https://shop.tagra.app (#551); hlídání /cart-health/; ochrana Zpět/obnovení podle typu navigace.
// 18. 12. 2026: před odesláním se jako obrázek načte košík ve správném jazyce (přepne jazyk relace Shoptetu → hláška
// „přidáno do košíku“ je ve správném jazyce). CSP img-src musí povolovat https://shop.tagra.app (_headers).
// Spouští se: node tools/cart-helper.mjs
import fs from 'fs';
const L = {
  en: ['cart', 'Adding to your cart…', 'Continue to cart'],
  de: ['de/warenkorb', 'Wird zum Warenkorb hinzugefügt…', 'Zum Warenkorb'],
  el: ['el/kalathi', 'Προσθήκη στο καλάθι…', 'Μετάβαση στο καλάθι'],
  es: ['es/carrito', 'Añadiendo al carrito…', 'Ir al carrito'],
  fr: ['fr/panier', 'Ajout au panier…', 'Accéder au panier'],
  hu: ['hu/kosar', 'Kosárba helyezés…', 'Tovább a kosárhoz'],
  it: ['it/carrello', 'Aggiunta al carrello…', 'Vai al carrello'],
  nl: ['nl/winkelwagen', 'Toevoegen aan winkelwagen…', 'Naar winkelwagen'],
  pl: ['pl/koszyk', 'Dodawanie do koszyka…', 'Przejdź do koszyka'],
  ro: ['ro/cos-de-cumparaturi', 'Se adaugă în coș…', 'Mergi la coș'],
};
for (const [lang, [path, msg, btn]] of Object.entries(L)) {
  const shopCart = 'https://shop.tagra.app/' + path + '/';
  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="unsafe-url">
<title>${msg.replace('…', '')} – TAGRA</title>
<link rel="icon" href="/favicon.ico">
<style>
html,body{margin:0;height:100%;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:linear-gradient(180deg,#f5f9fc 0%,#eaf3f8 35%,#dcecf6 70%,#eef5f9 100%);color:#0b2c4a}
main{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;box-sizing:border-box;text-align:center}
.sp{width:44px;height:44px;border-radius:50%;border:4px solid rgba(19,74,142,.15);border-top-color:#6E9B12;animation:r .8s linear infinite}
@keyframes r{to{transform:rotate(360deg)}}
p{font-size:18px;font-weight:600;margin:0}
button,a.b{font:inherit;font-size:16px;font-weight:700;color:#fff;border:0;border-radius:99px;padding:14px 28px;background:linear-gradient(135deg,#6E9B12 0%,#5a7f0f 100%);cursor:pointer;text-decoration:none}
</style>
</head>
<body>
<main>
<div class="sp" aria-hidden="true"></div>
<p>${msg}</p>
<form id="f" method="post" action="https://shop.tagra.app/action/Cart/addCartItem/">
<input type="hidden" name="priceId" id="pid" value="">
<input type="hidden" name="amount" value="1">
<noscript><a class="b" href="${shopCart}">${btn}</a></noscript>
</form>
<a class="b" id="go" href="${shopCart}" hidden>${btn}</a>
</main>
<script>
(function(){
  /* povolené položky (priceId ze shop.tagra.app; licence TAGRA 1/2/4/6/MAX, sety s DOWNLOAD BOX II S, zařízení) */
  var OK={48:1,51:1,54:1,57:1,60:1,75:1,78:1,81:1,84:1,87:1,63:1,69:1,100:1,103:1,106:1,109:1,94:1,97:1};
  var p=(location.search.match(/[?&]p=(\\d+)/)||[])[1], go=document.getElementById('go'), f=document.getElementById('f'), L='${lang}';
  /* hlídání košíku (11. 12. 2026): start / timeout / csp → /cart-health/ (počty, při výpadku e-mail) */
  function ping(ev){try{var u='/cart-health/?ev='+ev+'&p='+(p||'')+'&l='+L;if(navigator.sendBeacon)navigator.sendBeacon(u);else fetch(u,{method:'POST',keepalive:true});}catch(e){}}
  /* Zpět z košíku nesmí vracet do košíku (uvěznění) → o krok dál zpět; bez historie do košíku */
  function back(){if(history.length>1)history.back();else location.replace(go.href);}
  if(!p||!OK[p]){location.replace(go.href);return;}
  var nt='';try{var ne=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];nt=ne&&ne.type||'';}catch(e){}
  if(nt==='back_forward'){back();return;}
  /* obnovení pomocné stránky = předchozí pokus se nedostal do shopu (při úspěchu by tu zákazník už nebyl) → zkusit znovu */
  /* dvojí klepnutí na tlačítko = dvě načtení během pár sekund → podruhé už nevkládat; starší prohlížeče bez typu
     navigace (nt prázdné) chráníme po celou návštěvu, aby návrat Zpět nevložil produkt podruhé */
  var k='tg-cart-'+p,t=0;try{t=+sessionStorage.getItem(k)||0;}catch(e){}
  if(nt!=='reload'&&Date.now()-t<(nt?10000:1800000)){location.replace(go.href);return;}
  try{sessionStorage.setItem(k,String(Date.now()));}catch(e){}
  document.getElementById('pid').value=p;
  /* zablokování politikou CSP prohlížeč hlásí hned (výpadek 10.–11. 12. 2026) */
  document.addEventListener('securitypolicyviolation',function(e){if(/form-action/.test(e.violatedDirective||e.effectiveDirective||'')){ping('csp');go.hidden=false;}});
  /* 11. 12. 2026: bez Refereru (in-app prohlížeče FB/IG) Shoptet po přidání přesměruje na úvodní stránku shopu;
     cookie pro celou doménu tagra.app řekne shop.js, do kterého košíku zákazníka poslat (2 min) */
  try{document.cookie='tg_cart='+encodeURIComponent(location.pathname)+';domain=.tagra.app;path=/;max-age=120;secure;samesite=lax';}catch(e){}
  ping('start');
  /* 18. 12. 2026: jazyk hlášky „přidáno do košíku“ bere Shoptet z jazyka relace (poslední navštívená jazyková verze shopu),
     ne z cesty – /<jazyk>/action/… vrací 404. Proto nejdřív načíst košík ve správném jazyce jako obrázek (stejný web
     tagra.app → cookie relace se pošle i uloží), tím se relace přepne, a teprve pak odeslat formulář. Max. 1,5 s čekání. */
  var sent=false;function send(){if(sent)return;sent=true;f.submit();
    /* když shop do 6 s neodpoví: nahlásit a ukázat odkaz do košíku (běžný přechod, žádné druhé vložení) */
    setTimeout(function(){ping('timeout');go.hidden=false;},6000);}
  try{var im=new Image();im.onload=im.onerror=send;im.src=go.href+'?lang=1&_='+Date.now();}catch(e){send();}
  setTimeout(send,1500);
  window.addEventListener('pageshow',function(e){if(e.persisted)back();});
})();
</script>
</body>
</html>
`;
  fs.mkdirSync(path, { recursive: true });
  fs.writeFileSync(path + '/index.html', html);
  console.log(path);
}
