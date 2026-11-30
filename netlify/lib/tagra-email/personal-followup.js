/**
 * Osobní e-mail od Ivana 24 h po stažení zkušebky (jen audience=fleet) + odstavec
 * do e-mailu dne 21 (zbývá 9 dní). Issue truckmall-ops#478, 30. 11. 2026.
 * Texty: followup-fleet-texty.json (EN master + crew překlady; klíče a_subject, a_body, b).
 * E-mail A je PLAIN TEXT (žádné HTML, obrázky ani sledovací pixely), aby působil osobně.
 */
const TEXTS = require("./followup-fleet-texty.json");

// Kód jazyka v trial-email.js → klíč v JSONu. Co v JSONu není (sk) → en.
const LANG_MAP = { cz: "cs", gr: "el" };
const textLang = (lang) => {
  const k = LANG_MAP[lang] || lang;
  return TEXTS[k] && k !== "_meta" ? k : "en";
};

// Oslovení stejné jako v existujících onboarding e-mailech (email2) daného jazyka;
// bez jména neutrální oslovení (maďarsky jako fillName v trial-email.js).
const GREETING = {
  en: ["Hi {NAME},", "Hello,"],
  de: ["Hallo {NAME},", "Guten Tag,"],
  pl: ["Dzień dobry {NAME},", "Dzień dobry,"],
  hu: ["Kedves {NAME},", "Tisztelt Ügyfelünk!"],
  ro: ["Bună ziua, {NAME},", "Bună ziua,"],
  it: ["Ciao {NAME},", "Buongiorno,"],
  nl: ["Hallo {NAME},", "Goedendag,"],
  fr: ["Bonjour {NAME},", "Bonjour,"],
  es: ["Hola, {NAME},", "Hola,"],
  el: ["Γεια σας {NAME},", "Γεια σας,"],
  cs: ["Dobrý den {NAME},", "Dobrý den,"],
};

// Zakončení z existujících e-mailů daného jazyka (JSON má všude „Best regards“, cs už je hotové).
const CLOSING = {
  en: "Best regards", de: "Mit freundlichen Grüßen", pl: "Z poważaniem", hu: "Üdvözlettel",
  ro: "Cu stimă", it: "Cordiali saluti", nl: "Met vriendelijke groet", fr: "Cordialement",
  es: "Un cordial saludo", el: "Με εκτίμηση", cs: "S pozdravem",
};

/** @returns {{subject:string, text:string, textLang:string}} */
function buildPersonalFollowup(lang, fullName) {
  const tl = textLang(lang);
  const first = String(fullName || "").trim().split(/\s+/)[0] || "";
  const greeting = GREETING[tl][first ? 0 : 1].replace("{NAME}", first);
  let body = TEXTS[tl].a_body;
  if (!body.startsWith("{first_line_greeting}")) throw new Error(`a_body (${tl}) nezačíná {first_line_greeting}`);
  body = body.replace("{first_line_greeting}", greeting);
  if (tl !== "cs") body = body.replace(/\nBest regards\n/, `\n${CLOSING[tl]}\n`);
  return { subject: TEXTS[tl].a_subject, text: body, textLang: tl };
}

/** Odstavec B (žádost o prodloužení) pro e-mail dne 21; text daného jazyka, sk → en. */
function dayTwentyOneParagraph(lang) {
  return TEXTS[textLang(lang)].b;
}

module.exports = { buildPersonalFollowup, dayTwentyOneParagraph, textLang };
