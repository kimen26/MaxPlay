// Recette du portier dans un vrai navigateur, à 360 px, sur une adresse servie par wrangler dev.
// Usage : node cloudflare/recette-portier.mjs <adresse> <email autorisé> <mot de passe> <email refusé> [code reçu]
import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";

const [BASE, EMAIL, MDP, REFUSE, CODE] = process.argv.slice(2);
const SORTIE = "temp/portier";
fs.mkdirSync(SORTIE, { recursive: true });
const navigateur = await chromium.launch();
try {
  const contexte = await navigateur.newContext({ viewport: { width: 360, height: 780 } });
  const page = await contexte.newPage();
  await page.goto(BASE);
  await page.waitForSelector("#formulaire:not([hidden])");
  for (const largeur of [320, 360]) {
    await page.setViewportSize({ width: largeur, height: 780 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `débordement à ${largeur} px`);
    await page.screenshot({ path: `${SORTIE}/connexion-${largeur}.png` });
  }
  if (CODE) {
    await page.click("#valider"); assert.match(await page.textContent("#etat"), /adresse email/);
    const demander = async (email) => { await page.fill("[name=email]", email); await page.click("#valider"); await page.waitForSelector("[name=code]:visible"); };
    await demander("inconnu@test.fr"); await page.screenshot({ path: `${SORTIE}/code-360.png` });
    const memeReponse = await page.textContent("#etat");
    await page.click("#autre"); await demander(EMAIL); assert.equal(await page.textContent("#etat"), memeReponse);
    await page.fill("[name=code]", "000000"); await page.click("#valider"); await page.waitForSelector("#etat.erreur");
    assert.match(await page.textContent("#etat"), /Code incorrect/);
    await page.fill("[name=code]", CODE); await page.click("#valider"); await page.waitForURL("**/compte.html");
    console.log("OK  code par email : inconnu non révélé, mauvais code refusé, bon code accepté");
    await contexte.clearCookies(); await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.goto(`${BASE}/connexion`); await page.waitForSelector("#formulaire:not([hidden])");
  }
  await page.click("#autre"); await page.screenshot({ path: `${SORTIE}/motdepasse-360.png` });
  const tenter = async (email, mdp) => { await page.fill("[name=email]", email); await page.fill("[name=motdepasse]", mdp); await page.click("#valider"); };
  await tenter(EMAIL, "mauvais"); await page.waitForSelector("#etat.erreur"); assert.match(await page.textContent("#etat"), /incorrect/);
  await tenter(REFUSE, MDP); await page.waitForFunction(() => /pas accès/.test(document.querySelector("#etat").textContent));
  console.log("OK  mauvais mot de passe et compte non autorisé refusés");
  await tenter(EMAIL, MDP);
  await page.waitForURL("**/compte.html");
  console.log("OK  compte autorisé : entre, puis choix de l'enfant");
  await page.goto(`${BASE}/index.html`);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 30000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${SORTIE}/accueil-360.png` });
  const casses = []; page.on("response", (r) => { if (r.url().startsWith(BASE) && r.status() >= 400) casses.push(`${r.status()} ${r.url()}`); });
  for (const jeu of ["mj-06", "mj-20", "mj-49"]) { await page.goto(`${BASE}/${jeu}.html`); await page.waitForTimeout(1200); }
  await page.screenshot({ path: `${SORTIE}/jeu-360.png` });
  assert.deepEqual(casses, []);
  const son = await page.evaluate(async () => (await fetch("/sounds/music/chansons/", { method: "HEAD" })).status);
  console.log(`OK  trois jeux ouverts, aucun fichier manquant (dossier de sons nu : ${son})`);
  await contexte.setOffline(true); await page.goto(`${BASE}/index.html`); assert.ok(await page.title()); await contexte.setOffline(false);
  console.log("OK  menu ouvert hors ligne");
  await page.goto(`${BASE}/connexion`); assert.ok(await page.locator("form").count());
  await page.evaluate(() => fetch("/acces", { method: "DELETE" }));
  assert.equal(await page.evaluate(async () => (await fetch(`/mj-22.html?${Date.now()}`)).status), 401);
  console.log("OK  déconnexion : le site se referme");
} finally { await navigateur.close(); }
