// Recette du retrait d'accès dans un vrai navigateur : base simulée, portier réel (wrangler dev), pages réelles.
// Usage : node cloudflare/recette-retrait.mjs      (Playwright requis, aucun accès à la vraie base)
import { chromium } from "playwright";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn, execSync } from "node:child_process";
import { creerLaissezPasser, CONTROLE_S, DUREE_S, NOM_COOKIE } from "./acces.js";

const SECRET = "secret-de-recette-assez-long-pour-passer-01";
const [PORT, PORT_BASE] = [8798, 8799];
const BASE = `https://recette.maxworld.app:${PORT}`; // résolu vers ce poste, jamais vers internet
const T = Math.floor(Date.now() / 1000);
const personne = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const retires = new Set([personne(2)]);
const appels = [];
const base = http.createServer((req, res) => {
  let corps = ""; req.on("data", (d) => (corps += d)).on("end", () => {
    const qui = JSON.parse(corps || "{}").personne; appels.push(qui);
    res.statusCode = qui === personne(3) ? 500 : 200; res.end(String(!retires.has(qui)));
  });
}).listen(PORT_BASE, "127.0.0.1");
const portier = spawn(`npx --yes wrangler@4.177.0 dev -c cloudflare/wrangler.jsonc --ip 127.0.0.1 --port ${PORT} --local-protocol https --var ACCES_SECRET:${SECRET} --var SUPABASE_URL:http://127.0.0.1:${PORT_BASE}`, { shell: true, stdio: "ignore" });
const navigateur = await chromium.launch({ args: ["--host-resolver-rules=MAP recette.maxworld.app 127.0.0.1", "--ignore-certificate-errors"] });
const ouvrir = async (qui, creeLe) => {
  const contexte = await navigateur.newContext({ viewport: { width: 360, height: 780 }, ignoreHTTPSErrors: true });
  const poser = async (n, date) => contexte.addCookies([{ name: NOM_COOKIE, value: await creerLaissezPasser(SECRET, personne(n), date), domain: "recette.maxworld.app", path: "/", secure: true, httpOnly: true, sameSite: "Lax" }]);
  await poser(qui, creeLe);
  const page = await contexte.newPage();
  const passe = async () => (await contexte.cookies()).find((c) => c.name === NOM_COOKIE)?.value;
  return { contexte, page, poser, passe };
};
const surConnexion = (page) => page.waitForURL("**/connexion", { timeout: 15000 });
try {
  const sonde = await navigateur.newContext({ ignoreHTTPSErrors: true });
  const essai = await sonde.newPage();
  for (let i = 0; ; i++) { try { await essai.goto(`${BASE}/connexion`); break; } catch (e) { if (i > 40) throw e; await new Promise((r) => setTimeout(r, 500)); } }

  const a = await ouvrir(1, T);
  await a.page.goto(`${BASE}/index.html`);
  await a.page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 40000 });
  await a.page.waitForTimeout(1500);
  assert.ok(a.page.url().endsWith("/index.html")); assert.equal(appels.length, 0);
  console.log("OK  accès récent : la page reste ouverte, la base n'est pas consultée");
  await a.contexte.setOffline(true); await a.page.goto(`${BASE}/index.html`); await a.page.waitForTimeout(800);
  assert.ok(a.page.url().endsWith("/index.html")); await a.contexte.setOffline(false);
  console.log("OK  hors ligne : le menu reste ouvert");
  await a.poser(1, T - DUREE_S - 60); await a.page.goto(`${BASE}/index.html`); await surConnexion(a.page);
  console.log("OK  accès fini, page gardée sur l'appareil : renvoyé à la connexion");
  await a.poser(1, T); await a.page.goto(`${BASE}/index.html`); await a.page.waitForTimeout(800);
  await a.contexte.clearCookies(); await a.page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await surConnexion(a.page);
  console.log("OK  retour sur l'appli après la fin de l'accès : renvoyé à la connexion");

  const cas = async (n, date) => { const c = await ouvrir(n, date); const avant = await c.passe(); await c.page.goto(`${BASE}/mj-06.html`); await c.page.waitForTimeout(1500); return { ...c, avant, apres: await c.passe() }; };
  const vieux = T - CONTROLE_S - 60;
  const [garde, retire, panne] = await Promise.all([cas(4, vieux), cas(2, vieux), cas(3, vieux)]);
  assert.ok(garde.apres && garde.apres !== garde.avant); assert.ok(garde.page.url().endsWith("/mj-06.html"));
  console.log("OK  contrôle du jour : personne toujours autorisée, accès prolongé");
  assert.equal(retire.apres, undefined); assert.ok(await retire.page.locator("#formulaire, form").count());
  console.log("OK  personne retirée : cookie effacé, écran de connexion ; l'autre joue toujours");
  assert.equal(panne.apres, panne.avant); assert.ok(panne.page.url().endsWith("/mj-06.html"));
  console.log("OK  base en panne : le jeu s'ouvre quand même");
} finally {
  await navigateur.close(); base.close();
  if (process.platform === "win32") execSync(`taskkill /pid ${portier.pid} /t /f`, { stdio: "ignore" }); else portier.kill();
}
