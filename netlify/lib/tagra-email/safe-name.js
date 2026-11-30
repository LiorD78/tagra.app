/**
 * Bezpečné křestní jméno pro oslovení v e-mailech (balíček 132/E, 30. 11. 2026).
 *
 * Jméno přichází z veřejného formuláře / FB Instant Form a dosazuje se do
 * HTML i plain-text e-mailů odesílaných z sales@tagra.app. Bez úpravy šlo do
 * oslovení vložit HTML nebo odkaz („Dzień dobry, <test,", „Hi http://…").
 *
 * Pravidla: první slovo, jen písmena (všechny abecedy), apostrof, tečka,
 * spojovník; max. 30 znaků; jméno s číslicí, @, lomítkem nebo „www" se
 * zahodí celé (oslovení pak proběhne bez jména – fillName / GREETING[1]).
 */
function safeFirstName(fullName) {
  const raw = String(fullName || "").normalize("NFC").trim().split(/\s+/)[0] || "";
  if (!raw) return "";
  if (/[0-9@/\\:]|www\.|\.(com|net|org|ru|cn|xyz|info|io|app)\b/i.test(raw)) return "";
  const clean = raw.replace(/[^\p{L}\p{M}'’.\-]/gu, "").replace(/^[.'’\-]+|[.'’\-]+$/g, "");
  if (!clean || clean.length > 30) return "";
  // „ADAM" → „Adam", „adam" → „Adam"; smíšené velikosti (McDonald) nechat
  if (clean === clean.toUpperCase() || clean === clean.toLowerCase()) {
    return clean.charAt(0).toLocaleUpperCase() + clean.slice(1).toLocaleLowerCase();
  }
  return clean;
}

module.exports = { safeFirstName };
