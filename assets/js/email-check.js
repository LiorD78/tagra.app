/* Kontrola e-mailu ve formulářích (15. 12. 2026, Libor): tvar adresy, existence domény a překlepy (gmial.com → gmail.com).
   Doména se ověřuje na serveru (/.netlify/functions/email-check) – posílá se jen část za zavináčem, nikdy celá adresa.
   Když ověření nejde (výpadek, pomalá síť), formulář se normálně odešle. Překlep jen nabídne opravu;
   kdo stejnou adresu odešle znovu, projde. Texty: crew GPT + Gemini. Stejný kód je v tagra.app i tdt-web. */
window.tagraEmail = (function () {
  'use strict';
  // [měli jste na mysli, kdyžtak odešlete znovu, doména neexistuje, neplatný tvar, chybí]
  var T = {
   "en": [
    "Did you mean {x}?",
    "If the address is correct, just send it again.",
    "This email address doesn’t seem to exist. Please check the part after @.",
    "Please enter a valid email address.",
    "Please enter your email address."
   ],
   "de": [
    "Meinten Sie {x}?",
    "Falls die Adresse stimmt, senden Sie das Formular einfach noch einmal ab.",
    "Diese E-Mail-Adresse scheint nicht zu existieren. Bitte prüfen Sie den Teil nach dem @.",
    "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    "Bitte geben Sie Ihre E-Mail-Adresse ein."
   ],
   "pl": [
    "Czy chodziło o {x}?",
    "Jeśli adres jest poprawny, wystarczy wysłać go ponownie.",
    "Ten adres e-mail wydaje się nie istnieć. Proszę sprawdzić część po znaku @.",
    "Proszę podać prawidłowy adres e-mail.",
    "Proszę podać adres e-mail."
   ],
   "nl": [
    "Bedoelde u {x}?",
    "Als het adres klopt, kunt u het gewoon opnieuw versturen.",
    "Dit e-mailadres lijkt niet te bestaan. Controleer het gedeelte na het @-teken.",
    "Vul een geldig e-mailadres in.",
    "Vul uw e-mailadres in."
   ],
   "fr": [
    "Vouliez-vous dire {x} ?",
    "Si l’adresse est correcte, il vous suffit de la renvoyer.",
    "Cette adresse e-mail ne semble pas exister. Veuillez vérifier la partie après le @.",
    "Veuillez saisir une adresse e-mail valide.",
    "Veuillez saisir votre adresse e-mail."
   ],
   "it": [
    "Intendeva {x}?",
    "Se l’indirizzo è corretto, lo invii di nuovo.",
    "Questo indirizzo e-mail sembra non esistere. Verifichi la parte dopo la @.",
    "Inserisca un indirizzo e-mail valido.",
    "Inserisca il Suo indirizzo e-mail."
   ],
   "es": [
    "¿Querías decir {x}?",
    "Si la dirección es correcta, simplemente vuelve a enviarla.",
    "Esta dirección de correo electrónico no parece existir. Revisa la parte que sigue a la @.",
    "Introduce una dirección de correo electrónico válida.",
    "Introduce tu dirección de correo electrónico."
   ],
   "el": [
    "Μήπως εννοούσατε {x};",
    "Αν η διεύθυνση είναι σωστή, απλώς στείλτε την ξανά.",
    "Αυτή η διεύθυνση e-mail δεν φαίνεται να υπάρχει. Ελέγξτε το μέρος μετά το @.",
    "Παρακαλούμε εισαγάγετε μια έγκυρη διεύθυνση e-mail.",
    "Παρακαλούμε εισαγάγετε τη διεύθυνση e-mail σας."
   ],
   "hu": [
    "Erre gondolt: {x}?",
    "Ha a cím helyes, egyszerűen küldje el újra.",
    "Úgy tűnik, ez az e-mail-cím nem létezik. Kérjük, ellenőrizze a @ utáni részt.",
    "Kérjük, adjon meg egy érvényes e-mail-címet.",
    "Kérjük, adja meg az e-mail-címét."
   ],
   "ro": [
    "Ați vrut să scrieți {x}?",
    "Dacă adresa este corectă, trimiteți-o din nou.",
    "Această adresă de e-mail pare să nu existe. Vă rugăm să verificați partea de după @.",
    "Vă rugăm să introduceți o adresă de e-mail validă.",
    "Vă rugăm să introduceți adresa de e-mail."
   ],
   "cs": [
    "Měli jste na mysli {x}?",
    "Pokud je adresa správná, jednoduše ji odešlete znovu.",
    "Zdá se, že tato e-mailová adresa neexistuje. Zkontrolujte prosím část za znakem @.",
    "Zadejte prosím platnou e-mailovou adresu.",
    "Zadejte prosím svou e-mailovou adresu."
   ],
   "sk": [
    "Mali ste na mysli {x}?",
    "Ak je adresa správna, jednoducho ju odošlite znova.",
    "Zdá sa, že táto e-mailová adresa neexistuje. Skontrolujte, prosím, časť za znakom @.",
    "Zadajte, prosím, platnú e-mailovú adresu.",
    "Zadajte, prosím, svoju e-mailovú adresu."
   ]
  };
  var RE = /^[a-z0-9!#$%&'*+\/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i;
  // časté domény; překlep = jeden chybějící, přebývající, zaměněný nebo prohozený znak
  var COMMON = ['gmail.com', 'seznam.cz', 'centrum.cz', 'centrum.sk', 'email.cz', 'atlas.cz', 'volny.cz', 'post.cz', 'azet.sk', 'zoznam.sk', 'post.sk',
    'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com', 'wp.pl', 'onet.pl', 'interia.pl', 'gmx.de', 'gmx.net', 'web.de', 't-online.de',
    'freemail.hu', 'citromail.hu', 'libero.it', 'orange.fr', 'wanadoo.fr', 'hotmail.fr', 'ziggo.nl', 'yahoo.ro'];
  var LEGIT = ['mail.com', 'ymail.com', 'email.com', 'gmx.com', 'gmx.at', 'gmx.ch', 'web.com', 'atlas.sk', 'post.pl', 'hotmail.de', 'hotmail.it', 'yahoo.it', 'yahoo.de', 'yahoo.fr', 'outlook.cz'];
  var FIX = { 'gmail.cz': 'gmail.com', 'gmail.sk': 'gmail.com', 'gmail.pl': 'gmail.com', 'gmail.hu': 'gmail.com', 'gmail.de': 'gmail.com', 'gmail.ro': 'gmail.com',
    'seznam.com': 'seznam.cz', 'seznam.sk': 'seznam.cz', 'azet.cz': 'azet.sk', 'zoznam.cz': 'zoznam.sk' };
  function lang() { var l = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase(); return T[l] || T.en || T.cs; }
  function valid(v) { v = String(v || '').trim(); return v.length < 255 && v.split('@')[0].length < 65 && RE.test(v); }
  function near(a, b) {   // vzdálenost přesně 1 (vč. prohození sousedních znaků)
    if (a === b || Math.abs(a.length - b.length) > 1) return false;
    var i = 0; while (i < a.length && a[i] === b[i]) i++;
    if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  function suggest(v) {
    v = String(v || '').trim(); var at = v.lastIndexOf('@'), d = v.slice(at + 1).toLowerCase(), hit = FIX[d] || '';
    if (!hit && COMMON.indexOf(d) === -1 && LEGIT.indexOf(d) === -1 && d.length > 5) {
      for (var i = 0; i < COMMON.length && !hit; i++) if (COMMON[i].length > 6 && near(d, COMMON[i])) hit = COMMON[i];
    }
    return hit ? v.slice(0, at + 1) + hit : '';
  }
  function domainOk(v) {
    var d = String(v).trim().split('@').pop().toLowerCase();
    return new Promise(function (res) {
      var t = setTimeout(function () { res(true); }, 3000);
      fetch('/.netlify/functions/email-check?d=' + encodeURIComponent(d), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : { ok: true }; })
        .then(function (j) { clearTimeout(t); res(!(j && j.ok === false)); })
        .catch(function () { clearTimeout(t); res(true); });
    });
  }
  function clear(input) { var n = input.__note; if (n && n.parentNode) n.parentNode.removeChild(n); input.__note = null; input.removeAttribute('aria-invalid'); }
  function note(input, text, fix, keep) {
    clear(input);
    var n = document.createElement('span');
    n.setAttribute('role', 'alert'); n.className = 'em-note';
    n.style.cssText = 'display:block;margin:6px 0 0;padding:10px 12px;border-radius:10px;background:#fff7e6;color:#5c3d00;border:1px solid #e0b04a;font-size:14px;font-weight:600;line-height:1.45;text-align:left';
    if (fix) {
      var p = text.split('{x}');
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = fix;
      b.style.cssText = 'display:inline;width:auto;margin:0;padding:0;border:0;background:none;box-shadow:none;font:inherit;font-weight:800;color:#134a8e;text-decoration:underline;cursor:pointer;overflow-wrap:anywhere';
      b.addEventListener('click', function () { input.value = fix; clear(input); input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); });
      n.appendChild(document.createTextNode(p[0])); n.appendChild(b); n.appendChild(document.createTextNode((p[1] || '') + ' ' + keep));
    } else n.textContent = text;
    input.insertAdjacentElement('afterend', n);
    input.__note = n; input.setAttribute('aria-invalid', 'true');
    input.addEventListener('input', function off() { input.removeEventListener('input', off); clear(input); });
    try { input.focus({ preventScroll: false }); } catch (e) { input.focus(); }
  }
  /* Promise<boolean>: true = odeslat; jinak už je pod polem vysvětlení. */
  function guard(input) {
    var v = input.value = input.value.trim(), t = lang();
    clear(input);
    if (!v) { note(input, t[4]); return Promise.resolve(false); }
    if (!valid(v)) { note(input, t[3]); return Promise.resolve(false); }
    var s = suggest(v);
    if (s && input.__kept !== v) { input.__kept = v; note(input, t[0], s, t[1]); return Promise.resolve(false); }
    return domainOk(v).then(function (ok) { if (!ok) note(input, t[2]); return ok; });
  }
  return { valid: valid, suggest: suggest, guard: guard };
})();
