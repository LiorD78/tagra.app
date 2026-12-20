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
  let rep = null;
  try { rep = JSON.parse(body); } catch { /* není JSON */ }
  return { status: r.status, rep };
}

/** 20. 12. 2026: chybu běhu hlásí e-mailem Liborovi (nejvýš jednou denně – Idempotency-Key podle data).
 *  Dřív chyba skončila jen v logu a týdenní souhrn ukázal „0 odeslání“, jako by nebylo komu poslat. */
async function alert(what) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const day = new Date().toISOString().slice(0, 10);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `trial-why-alert-${day}` },
      body: JSON.stringify({
        from: "TAGRA leads <sales@tagra.app>",
        to: ["libor.dospel@gmail.com"],   // chyby jen Liborovi (#569)
        subject: `[chyba] tagra.app anketa „Proč jste nekoupili?“: denní odeslání selhalo (${day})`,
        html: `<p style="font:14px sans-serif">Denní úloha ankety (trial-why-cron) dnes neproběhla v pořádku.</p>` +
              `<p style="font:14px sans-serif">Co se stalo: <b>${String(what).replace(/[<>&]/g, "")}</b></p>` +
              `<p style="font:13px sans-serif;color:#555">Stav: https://tagra.app/.netlify/functions/trial-why?summary=1 (pole „sweep“). Další chyba dnes se už nehlásí.</p>`,
        tags: [{ name: "campaign", value: "trial-why-alert" }],
      }),
    });
    console.log(`[trial-why-cron] alert → ${r.status}`);
  } catch (e) { console.error(`[trial-why-cron] alert failed: ${e.message}`); }
}

exports.handler = async () => {
  const key = _sweepKey();
  if (!key) {
    console.error("[trial-why-cron] RESEND_API_KEY / TRIAL_WHY_KEY není nastaven");
    return { statusCode: 500 };
  }
  try {
    const { status, rep } = await call("sweep=1", key);
    // 14. 12. 2026 (Libor): týdenní souhrn e-mailem se už neposílá; ručně jde dál přes trial-why?weekly=1.
    if (status !== 200) { await alert(`trial-why?sweep=1 vrátil HTTP ${status}`); return { statusCode: 500 }; }
    if (rep && rep.errors > 0) await alert(`${rep.errors} anket se nepodařilo odeslat (na řadě ${rep.due}, odesláno ${rep.sent})`);
    return { statusCode: 200 };
  } catch (e) {
    console.error(`[trial-why-cron] ${e.message}`);
    await alert(`úloha spadla: ${e.message}`);
    return { statusCode: 500 };
  }
};
