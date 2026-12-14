/**
 * Netlify Scheduled Function: trial-why-cron (denně, viz netlify.toml) – balíček 126, issue truckmall-ops#491.
 * Spouští trial-why?sweep=1 (anketa „Proč jste nekoupili?“ fleet leadům 2 dny po konci zkušebky)
 * a v pondělí navíc trial-why?weekly=1 (týdenní souhrn odpovědí Liborovi + kopie Ivanovi).
 * Logika je v trial-why.js (GET s hlavičkou X-Sweep-Key), aby šla spustit i ručně (&dry=1 = nic neodešle).
 */
const { _sweepKey } = require("./trial-why.js");

const BASE = "https://tagra.app/.netlify/functions/trial-why";

async function call(q, key) {
  const r = await fetch(`${BASE}?${q}`, { headers: { "X-Sweep-Key": key } });
  const body = await r.text();
  console.log(`[trial-why-cron] ${q} → ${r.status} ${body.slice(0, 300)}`);
}

exports.handler = async () => {
  const key = _sweepKey();
  if (!key) {
    console.error("[trial-why-cron] RESEND_API_KEY / TRIAL_WHY_KEY není nastaven");
    return { statusCode: 500 };
  }
  try {
    await call("sweep=1", key);
    // 14. 12. 2026 (Libor): týdenní souhrn e-mailem se už neposílá; ručně jde dál přes trial-why?weekly=1.
    return { statusCode: 200 };
  } catch (e) {
    console.error(`[trial-why-cron] ${e.message}`);
    return { statusCode: 500 };
  }
};
