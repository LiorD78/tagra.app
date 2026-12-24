/* TAGRA.EU /try/ — Trial form JS
 *
 * Responsibilities:
 * 1. Prefill `audience` radio: priority is (a) ?audience= URL param,
 *    then (b) detect from document.referrer path (/fleet/ -> fleet,
 *    /driver/ -> driver, /enforcement/ -> enforcement).
 * 2. Set hidden `source_url` field for admin notification context.
 * 3. Mobile nav toggle.
 * 4. Loading state on submit button.
 * 5. Store audience+lang in sessionStorage so thanks page reads them
 *    (form action stays clean, no query string).
 * 6. (7. 11. 2026) Hidden `country` with data-prefill="lang" (short DE/PL
 *    form) is filled from the browser region (de-AT → AT), else page lang.
 * 7. (7. 11. 2026) Mobile only (≤ 720 px): short "e-mail me the link for my
 *    PC" box above the full form. Same Netlify form `tagra-trial` and the
 *    same trial-email.js welcome mail as the full form; GA4 generate_lead
 *    with method=mobile_send, form_variant=mobile-send.
 * 8. (8. 11. 2026, F01) The main form is sent by fetch('/') like the mobile
 *    box, then the browser goes to the thank-you page of the PAGE LANGUAGE
 *    (form action, ?a=…&lang=…). Native POST made Netlify answer every
 *    language with /try/thanks/ (all forms share the name tagra-trial).
 *    Without fetch, or when it fails, the form is submitted natively.
 * 9. (8. 11. 2026, F02) Visible localized error messages under the fields,
 *    the role picker and the consent box; the first error is scrolled to the
 *    middle of the screen (not under the fixed header).
 * 11. (30. 11. 2026, #485) Select `vehicles` (jen fleet; jinak disabled) a skryté
 *    `product` (trucker/company/control z audience, ?product= má přednost).
 * 13. (21. 12. 2026) Volba enforcement (kontrolní orgán) je vidět jen při příchodu
 *    ze stránky pro kontrolní orgány (?audience=enforcement nebo referrer /enforcement/).
 * 12. (15. 12. 2026) Links to #trialForm ("Start the free trial" in the two-paths
 *    section) scroll to the form that is really visible: on mobile the full
 *    form is hidden (.tms-on), so they go to the short #mobileSend box.
 * 10. (9. 11. 2026) After a valid submit the thank-you URL + audience are
 *    stored in localStorage (tagra_trial_v1, no personal data); nav.js shows
 *    returning visitors a "Download again" box instead of the form.
 */

(function () {
  'use strict';

  // ─── 1. Audience prefill ───
  function detectAudience() {
    // Priority 1: explicit URL param (CTA from /fleet/?audience=fleet works)
    const params = new URLSearchParams(window.location.search);
    const fromParam = params.get('audience');
    if (fromParam && ['fleet', 'driver', 'enforcement'].includes(fromParam)) {
      return fromParam;
    }
    // Priority 2: detect from referrer path
    const ref = document.referrer || '';
    try {
      const refUrl = new URL(ref);
      // Only trust referrer if it's the same origin (or netlify staging)
      const sameSite = refUrl.host === window.location.host
        || refUrl.host === 'tagra.app'
        || refUrl.host === 'www.tagra.app'
        || refUrl.host === 'tagra.app'
        || refUrl.host === 'www.tagra.app'
        || refUrl.host.endsWith('.netlify.app');
      if (sameSite) {
        const path = refUrl.pathname.toLowerCase();
        if (path.includes('/fleet')) return 'fleet';
        if (path.includes('/driver')) return 'driver';
        if (path.includes('/enforcement')) return 'enforcement';
      }
    } catch (e) { /* invalid referrer URL */ }
    return null;
  }

  const audience = detectAudience();
  if (audience) {
    const radio = document.querySelector('input[name="audience"][value="' + audience + '"]');
    if (radio) radio.checked = true;
  }

  // ─── 1a. (21. 12. 2026) „Kontrolní orgán“ jen pro příchozí ze stránek pro kontrolní orgány ───
  // V obecném formuláři si tuto volbu od 7/2026 zvolilo 8 zájemců a ani jeden nebyl z úřadu:
  // dopravci si ji vykládají jako „kontrolu svých řidičů“ (případ Bardoul FR → licence Control).
  // Volbu proto ukážeme jen tomu, kdo přišel z /enforcement/ nebo s ?audience=enforcement
  // (odkazy z lokalizovaných stránek pro kontrolní orgány). Ostatním ji skryjeme a vypneme
  // (vypnuté pole formulář neodešle).
  if (audience !== 'enforcement') {
    const enf = document.querySelector('input[name="audience"][value="enforcement"]');
    if (enf) {
      enf.checked = false;
      enf.disabled = true;
      const opt = enf.closest('label');
      if (opt) { opt.hidden = true; opt.style.display = 'none'; }
    }
  }

  // ─── 1b. Company field — hidden for drivers (they don't have one) ───
  function updateCompanyVisibility() {
    const wrap = document.getElementById('field-company');
    if (!wrap) return;
    const checked = document.querySelector('input[name="audience"]:checked');
    const isDriver = !!checked && checked.value === 'driver';
    wrap.hidden = isDriver;
    if (isDriver) {
      const input = wrap.querySelector('input[name="company"]');
      if (input) input.value = '';
    }
  }
  updateCompanyVisibility();
  document.querySelectorAll('input[name="audience"]').forEach((radio) => {
    radio.addEventListener('change', updateCompanyVisibility);
  });

  // ─── 1c. Počet vozidel (jen fleet) + skryté pole product (30. 11. 2026, #485) ───
  // vehicles: viditelné a odesílané jen pro audience=fleet; jinak je select
  // disabled (disabled pole FormData ani nativní POST neodešle).
  // product: trucker / company / control podle audience; ?product= v URL
  // (CTA odkazy) má přednost, pokud je platné.
  const PRODUCT_BY_AUD = { driver: 'trucker', fleet: 'company', enforcement: 'control' };
  const urlProduct = (new URLSearchParams(window.location.search).get('product') || '').toLowerCase();
  function updateVehiclesAndProduct() {
    const checked = document.querySelector('input[name="audience"]:checked');
    const aud = checked ? checked.value : '';
    const wrap = document.getElementById('field-vehicles');
    if (wrap) {
      const isFleet = aud === 'fleet';
      wrap.hidden = !isFleet;
      const sel = wrap.querySelector('select[name="vehicles"]');
      if (sel) {
        sel.disabled = !isFleet;
        if (!isFleet) sel.value = '';
      }
      if (!isFleet) {
        const err = wrap.querySelector('.field-error');
        if (err) err.remove();
        wrap.classList.remove('has-error');
      }
    }
    const prod = document.getElementById('product');
    if (prod) {
      const valid = ['trucker', 'company', 'control'].indexOf(urlProduct) !== -1;
      prod.value = valid ? urlProduct : (PRODUCT_BY_AUD[aud] || '');
    }
  }
  updateVehiclesAndProduct();
  document.querySelectorAll('input[name="audience"]').forEach((radio) => {
    radio.addEventListener('change', updateVehiclesAndProduct);
  });

  // ─── 2. Source URL tracking (for admin notification email) ───
  // src atribuce: ?src= z odkazu (přežije novou kartu), jinak vstupní stránka
  // ze sessionStorage (tagra_landing, plní nav.js).
  let srcValue = new URLSearchParams(window.location.search).get('src') || '';
  if (!srcValue) {
    try {
      srcValue = (JSON.parse(sessionStorage.getItem('tagra_landing') || 'null') || {}).p || '';
    } catch (e) { /* bez src */ }
  }
  const sourceUrl = document.getElementById('source_url');
  if (sourceUrl) {
    const ref = document.referrer || '(direct)';
    let landing = '';
    try {
      const l = JSON.parse(sessionStorage.getItem('tagra_landing') || 'null');
      if (l && l.p) {
        landing = ' | landing: ' + l.p + (l.s ? ' src=' + l.s : '') +
          ' via ' + (l.r || '(direct/internal)') + ' @' + l.t;
      }
    } catch (e) { /* bez atribuce */ }
    sourceUrl.value = ref + ' → ' + window.location.href + landing + (srcValue ? ' | src: ' + srcValue : '');
  }
  const srcField = document.getElementById('src');
  if (srcField) srcField.value = srcValue;

  // ─── 3. Mobile nav toggle ───
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // ─── 4. Submit handling ───
  const form = document.getElementById('trialForm');
  if (!form) return;

  // ─── 9. Localized validation messages (texts: GPT + Gemini, 8. 11. 2026) ───
  // Form language values: en de pl gr hu it es fr nl ro cz sk (gr = el, cz = cs).
  const MSG = {
    en: { audience: 'Please choose who you are.', required: 'Please fill in this field.', email_missing: 'Please enter your email address.', email_invalid: 'Please enter a valid email address.', consent: 'Please agree to the processing of your data.' },
    de: { audience: 'Bitte wählen Sie Ihre Rolle aus.', required: 'Bitte füllen Sie dieses Feld aus.', email_missing: 'Bitte geben Sie Ihre E-Mail-Adresse ein.', email_invalid: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.', consent: 'Bitte willigen Sie in die Datenverarbeitung ein.' },
    pl: { audience: 'Proszę wybrać swoją rolę.', required: 'Proszę wypełnić to pole.', email_missing: 'Proszę podać adres e-mail.', email_invalid: 'Proszę podać prawidłowy adres e-mail.', consent: 'Proszę wyrazić zgodę na przetwarzanie danych osobowych.' },
    el: { audience: 'Παρακαλούμε επιλέξτε την ιδιότητά σας.', required: 'Παρακαλούμε συμπληρώστε αυτό το πεδίο.', email_missing: 'Παρακαλούμε εισαγάγετε τη διεύθυνση e-mail σας.', email_invalid: 'Παρακαλούμε εισαγάγετε μια έγκυρη διεύθυνση e-mail.', consent: 'Παρακαλούμε συναινέστε στην επεξεργασία των δεδομένων σας.' },
    hu: { audience: 'Kérjük, válassza ki a szerepkörét.', required: 'Kérjük, töltse ki ezt a mezőt.', email_missing: 'Kérjük, adja meg az e-mail-címét.', email_invalid: 'Kérjük, adjon meg egy érvényes e-mail-címet.', consent: 'Kérjük, járuljon hozzá személyes adatai kezeléséhez.' },
    it: { audience: 'Selezioni il Suo profilo.', required: 'Compili questo campo.', email_missing: 'Inserisca il Suo indirizzo e-mail.', email_invalid: 'Inserisca un indirizzo e-mail valido.', consent: 'Acconsenta al trattamento dei Suoi dati.' },
    fr: { audience: 'Veuillez sélectionner votre profil.', required: 'Veuillez remplir ce champ.', email_missing: 'Veuillez saisir votre adresse e-mail.', email_invalid: 'Veuillez saisir une adresse e-mail valide.', consent: 'Veuillez accepter le traitement de vos données.' },
    nl: { audience: 'Selecteer uw rol.', required: 'Vul dit veld in.', email_missing: 'Vul uw e-mailadres in.', email_invalid: 'Vul een geldig e-mailadres in.', consent: 'Geef toestemming voor de verwerking van uw gegevens.' },
    ro: { audience: 'Vă rugăm să selectați rolul dumneavoastră.', required: 'Vă rugăm să completați acest câmp.', email_missing: 'Vă rugăm să introduceți adresa de e-mail.', email_invalid: 'Vă rugăm să introduceți o adresă de e-mail validă.', consent: 'Vă rugăm să acceptați prelucrarea datelor dumneavoastră.' },
    es: { audience: 'Elige tu perfil.', required: 'Rellena este campo.', email_missing: 'Introduce tu dirección de correo electrónico.', email_invalid: 'Introduce una dirección de correo electrónico válida.', consent: 'Acepta el tratamiento de tus datos personales.' },
    cs: { audience: 'Vyberte prosím svou roli.', required: 'Vyplňte prosím toto pole.', email_missing: 'Zadejte prosím svou e-mailovou adresu.', email_invalid: 'Zadejte prosím platnou e-mailovou adresu.', consent: 'Udělte prosím souhlas se zpracováním osobních údajů.' },
    sk: { audience: 'Vyberte si, prosím, svoju rolu.', required: 'Vyplňte, prosím, toto pole.', email_missing: 'Zadajte, prosím, svoju e-mailovú adresu.', email_invalid: 'Zadajte, prosím, platnú e-mailovú adresu.', consent: 'Udeľte, prosím, súhlas so spracovaním osobných údajov.' }
  };
  const formLang = (form.querySelector('input[name="language"]')?.value || 'en').toLowerCase();
  const M = MSG[{ gr: 'el', cz: 'cs' }[formLang] || formLang] || MSG.en;
  const BOX = '.form-field, .audience-picker, .gdpr-check';
  let errSeq = 0;

  function messageFor(el) {
    if (el.type === 'radio') return M.audience;
    if (el.type === 'checkbox') return M.consent;
    if (el.type === 'email') return el.validity.valueMissing ? M.email_missing : M.email_invalid;
    return M.required;
  }
  function controls(box) { return box.querySelectorAll('input:not([type="hidden"]), select, textarea'); }
  function setError(box, text) {
    box.classList.add('has-error');
    let id = box.getAttribute('data-err');
    let msg = id ? document.getElementById(id) : null;
    if (!msg) {
      id = 'trialErr' + (++errSeq);
      msg = document.createElement(box.matches('.audience-picker') ? 'p' : 'span');
      msg.className = 'form-error';
      msg.id = id;
      msg.setAttribute('role', 'alert');
      box.setAttribute('data-err', id);
      // .gdpr-check is a flex row (checkbox + text) — the message goes below it
      if (box.matches('.gdpr-check')) box.insertAdjacentElement('afterend', msg);
      else box.appendChild(msg);
    }
    msg.textContent = text;
    controls(box).forEach((c) => {
      c.setAttribute('aria-invalid', 'true');
      c.setAttribute('aria-describedby', id);
    });
  }
  function clearError(box) {
    if (!box || !box.classList.contains('has-error')) return;
    box.classList.remove('has-error');
    const id = box.getAttribute('data-err');
    const msg = id ? document.getElementById(id) : null;
    if (msg) msg.remove();
    box.removeAttribute('data-err');
    controls(box).forEach((c) => {
      c.removeAttribute('aria-invalid');
      if (c.getAttribute('aria-describedby') === id) c.removeAttribute('aria-describedby');
    });
  }
  // Returns the first invalid control (or null); marks every invalid box.
  function validate() {
    let first = null;
    const bad = [];
    form.querySelectorAll('input, select, textarea').forEach((el) => {
      if (el.type === 'hidden' || el.disabled || el.closest('[hidden]')) return;
      const box = el.closest(BOX);
      if (!box || bad.indexOf(box) !== -1 || el.checkValidity()) return;
      bad.push(box);
      setError(box, messageFor(el));
      if (!first) first = el;
    });
    form.querySelectorAll(BOX).forEach((box) => { if (bad.indexOf(box) === -1) clearError(box); });
    return first;
  }
  function showFirst(el) {
    const box = el.closest(BOX) || el;
    try { el.focus({ preventScroll: true }); } catch (x) { el.focus(); }
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { box.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); } catch (x) { box.scrollIntoView(); }
  }

  // Nativní validace je v HTML záměrně zapnutá — když se tenhle skript
  // nenačte, prohlížeč nepustí odeslání s prázdným e-mailem. Až tady ji
  // vypínáme, protože dál si chyby zvýrazňujeme sami (.has-error).
  form.setAttribute('novalidate', '');

  // 13. (15. 12. 2026) Přísnější tvar e-mailu než type=email (a@b, diakritika, dvě tečky…), viz assets/js/email-check.js
  const emailEl = form.querySelector('input[type="email"]');
  const EC = window.tagraEmail;
  const syncEmail = () => { if (emailEl && EC) emailEl.setCustomValidity(!emailEl.value.trim() || EC.valid(emailEl.value) ? '' : 'x'); };
  if (emailEl) emailEl.addEventListener('input', syncEmail);

  form.addEventListener('submit', function (e) {
    syncEmail();
    const firstInvalid = validate();
    if (firstInvalid) {
      e.preventDefault();
      showFirst(firstInvalid);
      return;
    }
    // Překlep v doméně / neexistující doména: ověřit a teprve pak odeslat (jen jednou pro danou adresu)
    if (emailEl && EC && form.__emailOk !== emailEl.value.trim()) {
      e.preventDefault();
      if (form.__emailBusy) return;
      form.__emailBusy = true;
      EC.guard(emailEl).then((ok) => {
        form.__emailBusy = false;
        if (!ok) return;
        form.__emailOk = emailEl.value.trim();
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
      return;
    }

    // 4b. (4. 12. 2026) Náhodný klíč zájemce „lt“ – spojí zájemce s kliknutím na stažení
    //     na děkovací stránce (nav.js ho přidá do počítadla /dl/). Žádný e-mail ani jméno.
    let leadToken = '';
    try {
      const ltEl = form.querySelector('input[name="lt"]');
      if (ltEl) {
        if (!/^[a-f0-9]{16}$/.test(ltEl.value || '')) {
          const b = new Uint8Array(8);
          (window.crypto || window.msCrypto).getRandomValues(b);
          ltEl.value = Array.prototype.map.call(b, (x) => ('0' + x.toString(16)).slice(-2)).join('');
        }
        leadToken = ltEl.value;
        sessionStorage.setItem('tagra_lt', leadToken);
      }
    } catch (x) { /* bez klíče: stažení se počítá jen souhrnně */ }

    // 5. Store audience + language for thanks page
    const chosenAudience = form.querySelector('input[name="audience"]:checked')?.value || 'fleet';
    const language = form.querySelector('input[name="language"]')?.value || 'en';
    try {
      sessionStorage.setItem('tagra_audience', chosenAudience);
      sessionStorage.setItem('tagra_language', language);
      sessionStorage.setItem('tagra_src', srcValue); // pro generate_lead na thanks stránce (nav.js)
    } catch (e) { /* private mode — thanks page falls back to defaults */ }

    // 6. Ochrana proti kolizi query stringu s polem formuláře.
    // Inline skript na stránce přepisuje action na "?audience=...", což je
    // stejný název jako pole formuláře — Netlify pak obě hodnoty slije do
    // pole a uloží audience jako '["fleet", "fleet"]'. Přejmenujeme na "a=";
    // stránka poděkování si audience vezme ze sessionStorage (viz krok 5).
    // TODO: až se budou upravovat stránky /try/*, přesunout přepis action
    // z inline skriptu sem a v poděkování číst i ?a= — teď je to na dvou místech.
    const action = form.getAttribute('action') || '';
    if (action.indexOf('audience=') !== -1) {
      form.setAttribute('action', action.replace(/([?&])audience=/, '$1a='));
    }

    // Loading state
    const btn = form.querySelector('.btn-submit');
    const btnText = btn?.querySelector('.btn-text');
    const btnLoading = btn?.querySelector('.btn-loading');
    if (btn && btnText && btnLoading) {
      btn.disabled = true;
      btnText.hidden = true;
      btnLoading.hidden = false;
    }

    // 10. (9. 11. 2026) Remember on this device that the trial was requested.
    //     nav.js (trialMemory) then shows "You already have the trial —
    //     Download again" instead of the form, so returning visitors do not
    //     submit the form a second time. No e-mail or name is stored.
    try {
      localStorage.setItem('tagra_trial_v1', JSON.stringify({
        t: Date.now(),
        u: form.getAttribute('action') || '/try/thanks/',
        a: chosenAudience,
        k: leadToken
      }));
    } catch (x) { /* private mode / storage blocked — no memory, form works */ }

    // 8. AJAX submit + redirect to the thank-you page of the page language (F01).
    if (!window.fetch || !window.FormData || !window.URLSearchParams) return; // native POST
    e.preventDefault();
    const target = form.getAttribute('action') || '/try/thanks/';
    let finished = false;
    function nativeSubmit() {
      if (finished) return;
      finished = true;
      HTMLFormElement.prototype.submit.call(form);   // no submit event, no loop
    }
    const ctrl = window.AbortController ? new AbortController() : null;
    const timer = setTimeout(() => { if (ctrl) ctrl.abort(); nativeSubmit(); }, 15000);
    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString(),
      signal: ctrl ? ctrl.signal : undefined
    }).then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      window.location.href = target;
    }).catch(() => {
      clearTimeout(timer);
      nativeSubmit();
    });
  });

  // Clear the error of a box as soon as its control becomes valid
  form.querySelectorAll('input, select, textarea').forEach((el) => {
    const recheck = () => {
      const box = el.closest(BOX);
      if (box && box.classList.contains('has-error') && el.checkValidity()) clearError(box);
    };
    el.addEventListener('input', recheck);
    el.addEventListener('change', recheck);
  });
})();

/* ─── 6. Country prefill for the short form (7. 11. 2026) ─── */
var tagraGuessCountry = (function () {
  'use strict';
  var EU = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','CH','GB'];
  var BY_LANG = { de: 'DE', pl: 'PL', cz: 'CZ', sk: 'SK', hu: 'HU', it: 'IT', es: 'ES', fr: 'FR', nl: 'NL', ro: 'RO', gr: 'GR', en: 'OTHER' };
  return function (lang) {
    var list = [];
    try { list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || '']; } catch (e) { /* no navigator */ }
    for (var i = 0; i < list.length; i++) {
      var m = /^[a-z]{2,3}-([A-Z]{2})$/i.exec(String(list[i] || ''));
      if (m && EU.indexOf(m[1].toUpperCase()) !== -1) return m[1].toUpperCase();
    }
    return BY_LANG[lang] || 'OTHER';
  };
})();
(function () {
  'use strict';
  var form = document.getElementById('trialForm');
  if (!form) return;
  var c = form.querySelector('input[type="hidden"][name="country"][data-prefill]');
  if (!c) return;
  var l = form.querySelector('input[name="language"]');
  c.value = tagraGuessCountry(l ? l.value : 'en');
})();

/* ─── 7. Mobile "e-mail me the link for my PC" (7. 11. 2026) ───
 * Program runs on Windows, mobile visitors (≈ 85 % of organic traffic) had
 * 0 leads in 28 days. Short box: e-mail + consent (role removed 15. 12. 2026). POST to Netlify
 * form `tagra-trial` (fields identical to the full form, so trial-email.js
 * sends the welcome mail {lang}-both.html with two links, driver and company).
 * Texts reuse the localized quick-mail strings from the error-code articles;
 * consent text is cloned from the page's own full form. */
(function () {
  'use strict';
  var form = document.getElementById('trialForm');
  if (!form || !window.matchMedia || !window.fetch) return;
  // 15. 12. 2026: i tablet a telefon na šířku (program tam nejde nainstalovat) – .is-mob v main.css
  var mob = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (/Macintosh/.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1);
  if (!mob && !window.matchMedia('(max-width: 720px)').matches) return;
  if (mob) document.documentElement.classList.add('is-mob');
  var section = document.querySelector('.try-form-section');
  if (!section || document.getElementById('mobileSend')) return;

  var langEl = form.querySelector('input[name="language"]');
  var lang = langEl ? (langEl.value || 'en') : 'en';
  var S = {
    en: { lead: 'On your phone? We’ll email you the download link for your PC.', btn: 'Email me the link', ph: 'Email', sending: 'Sending…',
          ok: 'Done! Check your inbox and open the email on your PC to download TAGRA.', err: 'Something went wrong. Please try again or use the', errlink: 'full form' },
    de: { lead: 'Am Smartphone? Wir senden Ihnen den Download-Link für Ihren PC per E-Mail.', btn: 'Link per E-Mail senden', ph: 'E-Mail', sending: 'Wird gesendet…',
          ok: 'Erledigt! Prüfen Sie Ihren Posteingang und öffnen Sie die E-Mail am PC, um TAGRA herunterzuladen.', err: 'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut oder nutzen Sie das', errlink: 'vollständige Formular' },
    pl: { lead: 'Korzystają Państwo z telefonu? Wyślemy link do pobrania na komputer na e-mail.', btn: 'Wyślij link e-mailem', ph: 'E-mail', sending: 'Wysyłanie…',
          ok: 'Gotowe! Proszę sprawdzić skrzynkę i otworzyć e-mail na komputerze, aby pobrać TAGRA.', err: 'Coś poszło nie tak. Proszę spróbować ponownie lub skorzystać z', errlink: 'pełnego formularza' },
    hu: { lead: 'Telefonról böngészik? Elküldjük e-mailben a letöltési linket a számítógépéhez.', btn: 'Kérem a linket e-mailben', ph: 'E-mail', sending: 'Küldés…',
          ok: 'Kész! Ellenőrizze postafiókját, és nyissa meg az e-mailt a PC-jén a TAGRA letöltéséhez.', err: 'Valami hiba történt. Próbálja újra, vagy használja a', errlink: 'teljes űrlapot' },
    it: { lead: 'Sta usando uno smartphone? Le invieremo via e-mail il link per il download sul Suo PC.', btn: 'Invia il link via e-mail', ph: 'E-mail', sending: 'Invio in corso…',
          ok: 'Fatto! Controlli la posta in arrivo e apra l’e-mail sul PC per scaricare TAGRA.', err: 'Qualcosa è andato storto. Riprovi o utilizzi il', errlink: 'modulo completo' },
    es: { lead: '¿Estás en el móvil? Te enviamos por correo electrónico el enlace de descarga para tu ordenador.', btn: 'Enviarme el enlace', ph: 'Correo electrónico', sending: 'Enviando…',
          ok: '¡Listo! Revisa tu bandeja de entrada y abre el correo en tu ordenador para descargar TAGRA.', err: 'Algo ha fallado. Inténtalo de nuevo o usa el', errlink: 'formulario completo' },
    fr: { lead: 'Sur votre téléphone ? Nous vous enverrons le lien de téléchargement pour votre PC par e-mail.', btn: 'M’envoyer le lien par e-mail', ph: 'E-mail', sending: 'Envoi en cours…',
          ok: 'C’est fait ! Consultez votre boîte de réception et ouvrez l’e-mail sur votre PC pour télécharger TAGRA.', err: 'Un problème est survenu. Réessayez ou utilisez le', errlink: 'formulaire complet' },
    nl: { lead: 'Gebruikt u een telefoon? We sturen u de downloadlink voor uw pc per e-mail.', btn: 'Stuur mij de link per e-mail', ph: 'E-mail', sending: 'Verzenden…',
          ok: 'Klaar! Controleer uw inbox en open de e-mail op uw pc om TAGRA te downloaden.', err: 'Er is iets misgegaan. Probeer het opnieuw of gebruik het', errlink: 'volledige formulier' },
    ro: { lead: 'Sunteți pe telefon? Vă vom trimite pe e-mail linkul de descărcare pentru PC.', btn: 'Trimiteți-mi linkul pe e-mail', ph: 'E-mail', sending: 'Se trimite…',
          ok: 'Gata! Verificați-vă inboxul și deschideți e-mailul pe PC pentru a descărca TAGRA.', err: 'Ceva nu a funcționat. Vă rugăm să încercați din nou sau să folosiți', errlink: 'formularul complet' },
    gr: { lead: 'Είστε στο κινητό; Θα σας στείλουμε με e-mail τον σύνδεσμο λήψης για τον υπολογιστή σας.', btn: 'Στείλτε μου τον σύνδεσμο με e-mail', ph: 'E-mail', sending: 'Αποστολή…',
          ok: 'Έτοιμο! Ελέγξτε τα εισερχόμενά σας και ανοίξτε το e-mail στον υπολογιστή σας για να κατεβάσετε το TAGRA.', err: 'Κάτι πήγε στραβά. Δοκιμάστε ξανά ή χρησιμοποιήστε τη', errlink: 'πλήρη φόρμα' },
    cz: { lead: 'Jste na mobilu? Odkaz ke stažení do počítače vám pošleme e-mailem.', btn: 'Poslat odkaz e-mailem', ph: 'E-mail', sending: 'Odesílám…',
          ok: 'Hotovo! Zkontrolujte schránku a e-mail otevřete na počítači, kde si TAGRA stáhnete.', err: 'Něco se nepovedlo. Zkuste to znovu, nebo použijte', errlink: 'celý formulář' },
    sk: { lead: 'Ste na mobile? Odkaz na stiahnutie do počítača vám pošleme e-mailom.', btn: 'Poslať odkaz e-mailom', ph: 'E-mail', sending: 'Odosiela sa…',
          ok: 'Hotovo! Skontrolujte si schránku a otvorte e-mail na počítači, kde si TAGRA stiahnete.', err: 'Niečo sa nepodarilo. Skúste to znova alebo použite', errlink: 'celý formulár' }
  };
  var t = S[lang] || S.en;

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }
  function hidden(name, value) { return el('input', { type: 'hidden', name: name, value: value || '' }); }

  var css = el('style', {});
  css.textContent =
    '.tms{margin:0 auto 8px;padding:0 20px}' +
    '.tms__box{box-sizing:border-box;max-width:560px;margin:0 auto;padding:20px;border-radius:20px;color:#fff;' +
    'background:linear-gradient(120deg,var(--blue-dark,#0b2c4a),var(--blue-mid,#134a8e) 62%,var(--blue-light,#1f5fa6));box-shadow:0 8px 24px rgba(16,42,74,.18)}' +
    '.tms form{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;min-width:0;margin:0}' +
    '.tms__lead{margin:0;font-weight:600;font-size:17px;line-height:1.4;color:#fff}' +
    '.tms input[type="email"]{width:100%;max-width:100%;margin:0;box-sizing:border-box;font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:1.5px solid rgba(255,255,255,.35);background:#fff;color:#1d1d1f}' +
    '.tms__gdpr{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.45;color:rgba(255,255,255,.85)}' +
    '.tms__gdpr input{margin-top:2px;width:18px;height:18px;flex:0 0 auto}' +
    '.tms__info{margin:0;font-size:13px;line-height:1.45;color:rgba(255,255,255,.85)}' +
    '.tms__gdpr a{color:#fff;text-decoration:underline}.tms__gdpr em{font-style:normal}' +
    '.tms button{box-sizing:border-box;margin:0;display:inline-flex;justify-content:center;align-items:center;width:100%;border:0;cursor:pointer;font:inherit;font-weight:600;font-size:16px;padding:13px 24px;border-radius:99px;color:#fff;' +
    'background:linear-gradient(135deg,var(--green-brand,#6E9B12) 0%,var(--green-cta,#5C820F) 100%);box-shadow:0 6px 18px rgba(110,155,18,.30),0 1px 0 rgba(255,255,255,.25) inset}' +
    '.tms button[disabled]{opacity:.7;cursor:default}' +
    '.tms__msg{margin:0;font-weight:600;color:#fff}.tms__msg:empty{display:none}.tms__msg a{color:#fff;text-decoration:underline}' +
    '.tms .is-err{outline:3px solid #f5a623;outline-offset:2px}' +
    '.tms.is-done form>*:not(.tms__msg){display:none}' +
    '@media(min-width:721px){html:not(.is-mob) .tms{display:none}}';

  var wrap = el('div', { 'class': 'tms', id: 'mobileSend' });
  var box = el('div', { 'class': 'tms__box' });
  var f = el('form', { method: 'POST', action: form.getAttribute('action') || '/try/thanks/', novalidate: '' });
  f.appendChild(el('p', { 'class': 'tms__lead' }, t.lead));
  f.appendChild(hidden('form-name', 'tagra-trial'));
  f.appendChild(hidden('language', lang));
  f.appendChild(hidden('name', ''));
  f.appendChild(hidden('company', ''));
  f.appendChild(hidden('message', ''));
  f.appendChild(hidden('country', tagraGuessCountry(lang)));
  var prodFld = hidden('product', '');
  f.appendChild(prodFld);
  var srcUrl = hidden('source_url', '');
  var srcFld = hidden('src', '');
  f.appendChild(srcUrl);
  f.appendChild(srcFld);
  var hp = el('p', { hidden: '' });
  hp.appendChild(el('input', { name: 'bot-field', tabindex: '-1', autocomplete: 'off' }));
  f.appendChild(hp);

  // 15. 12. 2026 (Libor): jen e-mail, bez volby řidič/firma. Uvítací mail nese oba odkazy
  // a publikum se pozná podle kliknutí (audience=both → trial-email.js, runTrialChoices).
  f.appendChild(hidden('audience', 'both'));

  var em = el('input', { type: 'email', name: 'email', required: '', autocomplete: 'email', inputmode: 'email', placeholder: t.ph, 'aria-label': t.ph });
  f.appendChild(em);

  var g = form.querySelector('.gdpr-check span');
  var gl = el('label', { 'class': 'tms__gdpr' });
  var gc = el('input', { type: 'checkbox', name: 'gdpr_consent', value: 'yes', required: '' });
  gl.appendChild(gc);
  var gs = el('span', {});
  if (g) gs.innerHTML = g.innerHTML;
  gl.appendChild(gs);
  f.appendChild(gl);

  // 15. 12. 2026: nepovinný souhlas s novinkami (e-maily ke zkušební verzi chodí i bez něj) + věta, co během zkušebky pošleme
  var ns = form.querySelector('.news-check span');
  if (ns) {
    var nl = el('label', { 'class': 'tms__gdpr' });
    nl.appendChild(el('input', { type: 'checkbox', name: 'news_consent', value: 'yes' }));
    nl.appendChild(el('span', {}, ns.textContent));
    f.appendChild(nl);
  }

  var btn = el('button', { type: 'submit' }, t.btn);
  f.appendChild(btn);
  var msg = el('p', { 'class': 'tms__msg', role: 'status', 'aria-live': 'polite' });
  f.appendChild(msg);
  var ti = form.querySelector('.trial-info');
  if (ti) f.appendChild(el('p', { 'class': 'tms__info' }, ti.textContent));

  box.appendChild(f);
  wrap.appendChild(css);
  wrap.appendChild(box);
  // F08: place reserved by #mobileSendSlot in the HTML (main.css, ≤ 720 px) — no layout shift
  var slot = document.getElementById('mobileSendSlot');
  if (slot) slot.appendChild(wrap);
  else section.parentNode.insertBefore(wrap, section);
  // CRO #4 (8. 11. 2026): one form on mobile – the full form stays hidden while the short box is shown;
  // the static link .tms-full (9 TAGRA trial pages, not /try/cz|sk) or a send error brings it back.
  var fullLink = document.querySelector('.tms-full');
  if (fullLink) {
    section.classList.add('tms-on');
    fullLink.addEventListener('click', function () {
      section.classList.remove('tms-on'); fullLink.style.display = 'none';
      try { form.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { form.scrollIntoView(); }
    });
  }

  f.addEventListener('change', function (e) {
    var x = e.target && e.target.closest ? e.target.closest('.is-err') : null;
    if (x) x.classList.remove('is-err');
  });

  function landing() {
    try { return JSON.parse(sessionStorage.getItem('tagra_landing') || 'null') || {}; } catch (e) { return {}; }
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (f.__busy) return;
    if (!window.tagraEmail) {
      if (!em.checkValidity()) { em.classList.add('is-err'); em.focus(); return; }
    } else if (f.__ok !== em.value.trim()) {
      f.__busy = true;
      window.tagraEmail.guard(em).then(function (ok) {
        f.__busy = false;
        if (!ok) return;
        f.__ok = em.value.trim();
        f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
      return;
    }
    if (!gc.checked) { gl.classList.add('is-err'); try { gc.focus(); } catch (x) { /* label */ } return; }
    var l = landing();
    var srcVal = new URLSearchParams(location.search).get('src') || l.p || '';
    srcFld.value = srcVal;
    srcUrl.value = (document.referrer || '(direct)') + ' → ' + location.href.split('#')[0] +
      (l.p ? ' | landing: ' + l.p + (l.s ? ' src=' + l.s : '') + ' via ' + (l.r || '(direct/internal)') + ' @' + l.t : '') +
      (srcVal ? ' | src: ' + srcVal : '') + ' | method: mobile_send';
    var aud = 'both';
    var urlProd = (new URLSearchParams(location.search).get('product') || '').toLowerCase();
    prodFld.value = ['trucker', 'company', 'control'].indexOf(urlProd) !== -1 ? urlProd : '';
    btn.disabled = true;
    btn.textContent = t.sending;
    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(f)).toString()
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      wrap.classList.add('is-done');
      if (slot) slot.classList.add('is-done');
      msg.textContent = t.ok;
      try {
        var KEY = 'tagra_lead_tracked_mobile-send';
        if (!sessionStorage.getItem(KEY)) {
          sessionStorage.setItem(KEY, '1');
          var ai = sessionStorage.getItem('tagra_ai_source') || 'none';
          // Basic Consent Mode (#470): gtag.js existuje až po souhlasu s analytikou; souhlas udělený později se doposílá 1×
          var gaSent = false;
          var sendGa = function () {
            if (gaSent || typeof window.gtag !== 'function') return;
            if (typeof window.tmxLoadGtag === 'function' && !window.tmxGaOn) return;
            gaSent = true;
            window.gtag('event', 'generate_lead', {
              audience: aud, page_language: lang, src: srcVal, ai_source: ai,
              landing_page: l.p || '', landing_referrer: l.r || '',
              form_variant: 'mobile-send', method: 'mobile_send'
            });
          };
          sendGa();
          if (!gaSent) document.addEventListener('tmx-consent', function onC(ev) {
            if (ev.detail && ev.detail.a) { document.removeEventListener('tmx-consent', onC); sendGa(); }
          });
          if (typeof window.tmxFbq === 'function') window.tmxFbq('track', 'Lead', { content_name: aud });
          if (typeof window.clarity === 'function') {
            window.clarity('event', 'trial_lead');
            window.clarity('set', 'audience', aud);
          }
        }
      } catch (x) { /* tracking must not break the form */ }
    }).catch(function () {
      section.classList.remove('tms-on');
      btn.disabled = false;
      btn.textContent = t.btn;
      msg.textContent = t.err + ' ';
      var a = el('a', { href: '#trialForm' }, t.errlink);
      msg.appendChild(a);
      msg.appendChild(document.createTextNode('.'));
    });
  });
})();

/* ─── 12. Odkazy na #trialForm (15. 12. 2026) ───
 * Na mobilu je celý formulář skrytý (.tms-on) a místo něj je box #mobileSend, takže kotva
 * #trialForm neměla kam skočit. nav.js navíc k odkazu doplní ?src=…, a klik tak stránku jen
 * znovu načetl a vrátil nahoru. Tady se vždy posune na formulář, který je opravdu vidět,
 * bez nového načtení (platí i pro desktop). Měření trial_cta_click v nav.js běží dál. */
(function () {
  'use strict';
  function visible(e) { return !!(e && e.getClientRects().length); }
  function target() {
    var form = document.getElementById('trialForm');
    if (visible(form)) return form;
    var box = document.getElementById('mobileSend');
    if (visible(box)) return box;
    return document.getElementById('trialRemembered') || null;   // „zkušební verzi už máte“ místo formuláře
  }
  function go(smooth) {
    var t = target();
    if (!visible(t)) return false;
    var nav = document.querySelector('.site-nav');
    var top = t.getBoundingClientRect().top + window.pageYOffset - (nav ? nav.offsetHeight : 64) - 16;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduce ? 'smooth' : 'auto' }); }
    catch (x) { window.scrollTo(0, Math.max(0, top)); }
    return true;
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href*="#trialForm"]') : null;
    if (!a || a.hash !== '#trialForm' || a.pathname !== location.pathname || a.host !== location.host) return;
    if (go(true)) e.preventDefault();
  });
  // Příchod rovnou na …#trialForm (odkaz z jiné stránky, uložená adresa)
  if (location.hash === '#trialForm') {
    if (document.readyState === 'complete') go(false);
    else window.addEventListener('load', function () { go(false); });
  }
})();
