// Portier de MaxPlay : ce qui est fermé reste fermé. Node seul, sans réseau.
// Usage, depuis la racine : node cloudflare/portier.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
import { creerLaissezPasser, estValide, estARenouveler, DUREE_S, NOM_COOKIE } from "./acces.js";

const SECRET = "secret-de-test-assez-long-pour-passer-0123";
const T = Math.floor(Date.now() / 1000);
const bon = await creerLaissezPasser(SECRET, T);
assert.equal(await estValide(bon, SECRET, T), true);
assert.equal(await estValide(bon, SECRET, T + DUREE_S), false);
const [v, fin, sig] = bon.split(".");
for (const faux of [null, "", "v1..", `${v}.${Number(fin) + 9}.${sig}`, `v2.${fin}.${sig}`, `${bon}.x`]) assert.equal(await estValide(faux, SECRET, T), false, String(faux));
assert.equal(estARenouveler(bon, T), false);
assert.equal(estARenouveler(bon, T + DUREE_S * 0.6), true);

registerHooks({ load: (url, ctx, suite) => (url.endsWith(".html")
  ? { format: "module", shortCircuit: true, source: `export default ${JSON.stringify(fs.readFileSync(new URL(url), "utf8"))}` } : suite(url, ctx)) });
const { default: worker } = await import("./worker.js");
const env = { ACCES_SECRET: SECRET, SUPABASE_URL: "https://base.test", SUPABASE_ANON_KEY: "cle",
  ASSETS: { fetch: async (r) => new Response(`FICHIER ${new URL(r.url).pathname}`) } };
const appeler = (chemin, options = {}, e = env) => worker.fetch(new Request(`https://site.test${chemin}`, options), e);
const avec = (valeur) => ({ headers: { Cookie: `${NOM_COOKIE}=${valeur}` } });

const fichiers = fs.readdirSync("site", { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
  .map((f) => encodeURI(`/${`${f.parentPath}/${f.name}`.replaceAll("\\", "/").replace(/^site\//, "")}`));
const ouverts = [];
for (const f of fichiers) {
  const r = await appeler(f);
  if (r.status === 200) ouverts.push(f); else assert.equal(r.status, 401, f);
}
assert.equal(ouverts.length, 6, ouverts.join(" "));
assert.ok(ouverts.every((f) => f === "/manifest.json" || f.startsWith("/img/maxplay-icon-")));
for (const chemin of JSON.parse(fs.readFileSync("site/manifest.json", "utf8")).icons) assert.ok(ouverts.includes(`/${chemin.src}`), chemin.src);

const connexion = await (await appeler("/connexion", avec(bon))).text();
assert.ok(connexion.includes("Recevoir un code") && !/__[A-Z]/.test(connexion));
const accueil = await appeler("/", avec(bon));
assert.equal(await accueil.text(), "FICHIER /index.html");
assert.equal(accueil.headers.get("Set-Cookie"), null);
assert.equal((await appeler("/audio/a.mp3", avec(bon))).headers.get("Cache-Control"), "private, max-age=600");
for (const [plage, statut, corps] of [["bytes=0-3", 206, "FICH"], ["bytes=8-", 206, "/audio/a.mp3"], ["bytes=-4", 206, ".mp3"], ["bytes=0-9999", 206, "FICHIER /audio/a.mp3"], ["bytes=9999-", 200, "FICHIER /audio/a.mp3"], ["n'importe quoi", 200, "FICHIER /audio/a.mp3"]]) {
  const r = await appeler("/audio/a.mp3", { headers: { ...avec(bon).headers, Range: plage } });
  assert.equal(r.status, statut, plage); assert.equal(await r.text(), corps, plage);
}
assert.equal((await appeler("/audio/a.mp3", { headers: { Range: "bytes=0-3" } })).status, 401);
const vieux = await creerLaissezPasser(SECRET, T - DUREE_S * 0.6);
assert.match((await appeler("/", avec(vieux))).headers.get("Set-Cookie"), /HttpOnly; Secure/); // prolongé en jouant
assert.equal((await appeler("/", avec(await creerLaissezPasser(SECRET, T - DUREE_S - 1)))).status, 401);
assert.equal((await appeler("/", avec(bon), { ...env, ACCES_SECRET: "" })).status, 503);

const vraiFetch = globalThis.fetch;
for (const [statut, corps, attendu] of [[200, true, 204], [200, false, 403], [200, null, 403], [401, {}, 403], [500, {}, 503]]) {
  globalThis.fetch = async () => new Response(JSON.stringify(corps), { status: statut });
  const r = await appeler("/acces", { method: "POST", headers: { Authorization: "Bearer aaa.bbb.ccc" } });
  assert.equal(r.status, attendu); assert.equal(Boolean(r.headers.get("Set-Cookie")), attendu === 204);
}
globalThis.fetch = vraiFetch;
assert.equal((await appeler("/acces", { method: "POST" })).status, 401);
console.log(`portier : OK (${fichiers.length - ouverts.length} fichiers fermés, ${ouverts.length} ouverts)`);
