"use strict";
/**
 * Plánovaná kontrola tlačítek „Do košíku“ (11. 12. 2026) – každou hodinu (netlify.toml).
 * Logika je v cart-health.js (selfCheck): CSP form-action na /cart/ a /pl/koszyk/ musí povolovat
 * https://shop.tagra.app, košík shopu nesmí vracet 5xx. Při problému e-mail (nejvýš 1× za 3 h).
 * Samostatná funkce, protože plánovanou funkci Netlify nedovolí volat přes URL (403).
 */
const { selfCheck, getStore } = require("./cart-health.js");

exports.handler = async (event) => {
  const store = getStore(event);
  const problems = await selfCheck(store, true);
  console.log("[cart-health-cron]", problems.length ? problems.join(" | ") : "OK");
  return { statusCode: 200, body: JSON.stringify({ ok: !problems.length, problems }) };
};
