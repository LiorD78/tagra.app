/* TAGRA – podklady pro schválení nákupu v1.0 (30. 11. 2026, balíček 126, truckmall-ops#491) – tagra.app /<fleet-page>/approval/
   Stránku generuje tools/conversion-126.mjs. Bez JS / bez ?k= zůstává statický výpis všech licencí (ceny z tagra-prices.js při generování).
   S ?k=tagra1|tagra2|tagra4|tagra6|tagramax ukáže doporučenou licenci, cenu 1. roku a roční poplatek bez DPH
   z window.TAGRA_PRICES (assets/js/tagra-prices.js) a tlačítko „do shopu“ míří na produkt (stejný odkaz jako fleet selector). */
(function(){
  'use strict';
  function init(){
    var root=document.getElementById('c126'),P=window.TAGRA_PRICES;
    if(!root||!P||!P.tiers)return;
    var m=/[?&]k=([a-z0-9]+)/i.exec(location.search),k=m?m[1].toLowerCase():'';
    var ids={tagra1:'t1',tagra2:'t2',tagra4:'t4',tagra6:'t6',tagramax:'max'},t=null,i;
    for(i=0;i<P.tiers.length;i++)if(P.tiers[i].id===ids[k])t=P.tiers[i];
    function fmt(n){
      var s=(Math.round(n*100)%100===0)?String(Math.round(n)):n.toFixed(2);
      return (root.getAttribute('data-fmt')||'€{n}').replace('{n}',s.replace('.',root.getAttribute('data-dec')||'.'));
    }
    /* statická tabulka: ceny vždy z aktuálního tagra-prices.js */
    [].forEach.call(root.querySelectorAll('#c126-all tr[data-k]'),function(tr){
      var x=null,j;for(j=0;j<P.tiers.length;j++)if(P.tiers[j].id===ids[tr.getAttribute('data-k')])x=P.tiers[j];
      if(!x)return;var td=tr.getElementsByTagName('td');
      if(td.length>2){td[1].textContent=fmt(x.price);td[2].textContent=fmt(x.fee);}
      tr.classList.toggle('is-on',x===t);
    });
    if(!t)return;
    document.getElementById('c126-name').textContent=t.name;
    document.getElementById('c126-price').textContent=fmt(t.price);
    document.getElementById('c126-fee').textContent=fmt(t.fee);
    document.getElementById('c126-reco').hidden=false;
    document.getElementById('c126-all').hidden=true;
    var cta=document.getElementById('c126-cta');
    if(cta)cta.href=(root.getAttribute('data-shop')||P.shop)+t.path;
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
