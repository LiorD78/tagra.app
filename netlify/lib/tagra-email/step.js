/**
 * Otázka na jedno kliknutí v e-mailu den 3 (24. 12. 2026) – texty, karta do e-mailu a cíle odkazů.
 * Zápis odpovědí a přesměrování: netlify/functions/step.js. Texty: crew GPT + Gemini, výrazy sjednocené s e-mailem
 * téhož jazyka. Jazyk navíc = položka v T, SHOP a CONTACT. CZ/SK se netýká (tam prodej dotahuje obchodník).
 */
const D = require("./conversion-126.json");

const SITE = "https://tagra.app";
const T = {
  en: { fleet: "Did you run your first report?", driver: "Did you manage to read your driver card?", lead: "One click takes you straight to the next step:",
    f_yes: "Yes – show me the right licence", f_nodev: "I have no device to download the data", notinst: "I have not installed TAGRA yet", help: "Something is not working",
    d_yes: "Yes – I want to keep using it", d_nodev: "I need a card reader (free with the licence)" },
  de: { fleet: "Haben Sie schon Ihren ersten Verstoßbericht erstellt?", driver: "Konnten Sie Ihre Fahrerkarte auslesen?", lead: "Mit einem Klick gelangen Sie direkt zum nächsten Schritt:",
    f_yes: "Ja – passende Lizenz anzeigen", f_nodev: "Ich habe kein Gerät zum Herunterladen der Daten", notinst: "Ich habe TAGRA noch nicht installiert", help: "Etwas funktioniert nicht",
    d_yes: "Ja – ich möchte das Programm weiter nutzen", d_nodev: "Ich brauche einen Kartenleser (kostenlos zur Lizenz)" },
  pl: { fleet: "Czy udało się Państwu wygenerować pierwszy raport naruszeń?", driver: "Czy udało się Państwu odczytać kartę kierowcy?", lead: "Jednym kliknięciem przejdą Państwo do następnego kroku:",
    f_yes: "Tak – pokaż odpowiednią licencję", f_nodev: "Nie mam urządzenia do pobierania danych", notinst: "Nie mam jeszcze zainstalowanego programu TAGRA", help: "Coś nie działa",
    d_yes: "Tak – chcę dalej korzystać z programu", d_nodev: "Potrzebuję czytnika kart (gratis do licencji)" },
  nl: { fleet: "Hebt u uw eerste overtredingenrapport al gemaakt?", driver: "Is het gelukt om uw bestuurderskaart uit te lezen?", lead: "Met één klik gaat u direct naar de volgende stap:",
    f_yes: "Ja – toon mij de juiste licentie", f_nodev: "Ik heb geen apparaat om de gegevens te downloaden", notinst: "Ik heb TAGRA nog niet geïnstalleerd", help: "Er werkt iets niet",
    d_yes: "Ja – ik wil het blijven gebruiken", d_nodev: "Ik heb een kaartlezer nodig (gratis bij de licentie)" },
  fr: { fleet: "Avez-vous déjà créé votre premier rapport d’infractions&nbsp;?", driver: "Avez-vous réussi à lire votre carte conducteur&nbsp;?", lead: "Un clic suffit pour passer directement à l’étape suivante&nbsp;:",
    f_yes: "Oui – voir la licence adaptée", f_nodev: "Je n’ai pas d’appareil de téléchargement des données", notinst: "Je n’ai pas encore installé TAGRA", help: "Quelque chose ne fonctionne pas",
    d_yes: "Oui – je souhaite continuer à l’utiliser", d_nodev: "J’ai besoin d’un lecteur de cartes (offert avec la licence)" },
  it: { fleet: "Ha già creato il Suo primo rapporto sulle infrazioni?", driver: "È riuscito a leggere la Sua carta conducente?", lead: "Con un clic passa direttamente al passaggio successivo:",
    f_yes: "Sì – mostrami la licenza adatta", f_nodev: "Non ho un dispositivo per lo scarico dei dati", notinst: "Non ho ancora installato TAGRA", help: "Qualcosa non funziona",
    d_yes: "Sì – voglio continuare a usarlo", d_nodev: "Mi serve un lettore di carte (gratis con la licenza)" },
  es: { fleet: "¿Ha generado ya su primer informe de infracciones?", driver: "¿Ha podido leer su tarjeta de conductor?", lead: "Con un clic pasará directamente al siguiente paso:",
    f_yes: "Sí – ver la licencia adecuada", f_nodev: "No tengo un dispositivo de descarga de datos", notinst: "Todavía no he instalado TAGRA", help: "Algo no funciona",
    d_yes: "Sí – quiero seguir usándolo", d_nodev: "Necesito un lector de tarjetas (gratis con la licencia)" },
  gr: { fleet: "Δημιουργήσατε την πρώτη σας αναφορά παραβάσεων;", driver: "Καταφέρατε να διαβάσετε την κάρτα οδηγού σας;", lead: "Με ένα κλικ περνάτε απευθείας στο επόμενο βήμα:",
    f_yes: "Ναι – δείξτε μου την κατάλληλη άδεια χρήσης", f_nodev: "Δεν έχω συσκευή λήψης δεδομένων", notinst: "Δεν έχω εγκαταστήσει ακόμη το TAGRA", help: "Κάτι δεν λειτουργεί",
    d_yes: "Ναι – θέλω να συνεχίσω να το χρησιμοποιώ", d_nodev: "Χρειάζομαι συσκευή ανάγνωσης καρτών (δωρεάν με την άδεια χρήσης)" },
  hu: { fleet: "Elkészítette már az első jogsértési jelentését?", driver: "Sikerült beolvasnia a járművezetői kártyáját?", lead: "Egy kattintással közvetlenül a következő lépéshez juthat:",
    f_yes: "Igen – kérem a megfelelő licencet", f_nodev: "Nincs adatletöltő eszközöm", notinst: "Még nem telepítettem a TAGRA programot", help: "Valami nem működik",
    d_yes: "Igen – szeretném tovább használni", d_nodev: "Kártyaolvasóra van szükségem (a licenchez ingyen jár)" },
  ro: { fleet: "Ați generat deja primul raport de încălcări?", driver: "Ați reușit să citiți cardul de conducător auto?", lead: "Cu un singur clic treceți direct la pasul următor:",
    f_yes: "Da – arătați-mi licența potrivită", f_nodev: "Nu am un dispozitiv pentru descărcarea datelor", notinst: "Nu am instalat încă TAGRA", help: "Ceva nu funcționează",
    d_yes: "Da – vreau să îl folosesc în continuare", d_nodev: "Am nevoie de un cititor de carduri (gratuit cu licența)" },
};
const LANGS = Object.keys(T);
const ANSWERS = ["yes", "nodev", "notinst", "help"];
const CONTACT = { en: "contact", de: "de/kontakt", pl: "pl/kontakt", nl: "nl/contact", fr: "fr/contact", it: "it/contatti", es: "es/contacto", gr: "el/epikoinonia", hu: "hu/kapcsolat", ro: "ro/contact" };
const shop = (l, path) => `https://shop.tagra.app/${l === "en" ? "" : `${l === "gr" ? "el" : l}/`}${path}/`;
const utm = (a, t, l) => `utm_source=trial-email&utm_medium=email&utm_campaign=trial-step-d3&utm_content=${t}-${a}-${l}`;

/** Kam odpověď vede. Neznámá odpověď → úvodní stránka webu. */
function target({ a, t, l, k }) {
  const q = utm(a, t, l);
  if (a === "help") return `${SITE}/${CONTACT[l]}/?${q}`;
  if (a === "notinst") return `${SITE}/dl/?${k ? `k=${k}&` : ""}m=step&l=${l}&a=${t}&p=iii`;
  if (t === "driver" && (a === "yes" || a === "nodev")) return `${shop(l, "tagra-trucker")}?${q}`;
  if (a === "nodev") return `${shop(l, "software-device-bundles")}?${q}`;
  if (a === "yes") return D.langs[l].selector_url.replace("#", `?${q}#`);
  return `${SITE}/`;
}

/** Přidá do e-mailu den 3 kartu s otázkou (hned za tři kroky, před ostatní karty). Ostatní e-maily vrací beze změny. */
function augmentStep(name, lang, m) {
  const x = /^email2-(fleet|driver)-/.exec(name);
  const t = T[lang];
  if (!x || !t) return m;
  const aud = x[1], p = aud === "fleet" ? "f_" : "d_";
  const labels = { yes: t[`${p}yes`], nodev: t[`${p}nodev`], notinst: t.notinst, help: t.help };
  const link = (a) => `<a href="${SITE}/step/?a=${a}&amp;t=${aud}&amp;l=${lang}" target="_blank" rel="noopener" style="display:block;padding:5px 0;color:#ffffff;font-size:16px;font-weight:700;text-decoration:underline;">${labels[a]}&nbsp;→</a>`;
  return { ...m, boxes: [{ eyebrow: t[aud], body: [t.lead, ...ANSWERS.map(link)] }, ...(m.boxes || [])] };
}

/** Doplní do odkazů /step/ klíč zájemce (stejný jako u /dl/). */
const addKey = (html, key) => String(html).replace(/(https:\/\/tagra\.app\/step\/\?a=[a-z]+&amp;t=[a-z]+&amp;l=[a-z]{2})(?=")/g, `$1&amp;k=${key}`);

module.exports = { T, LANGS, ANSWERS, target, augmentStep, addKey };
