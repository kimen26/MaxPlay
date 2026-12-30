// Portier de MaxPlay : ce qui est fermé reste fermé. Node seul, sans réseau.
// Usage, depuis la racine : node cloudflare/portier.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
import { creerLaissezPasser, lireLaissezPasser, CONTROLE_S, DUREE_S, NOM_COOKIE } from "./acces.js";

const SECRET = "secret-de-test-assez-long-pour-passer-0123";
const T = Math.floor(Date.now() / 1000);
const personne = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [MAMAN, AMI] = [personne(1), personne(2)];
const bon = await creerLaissezPasser(SECRET, MAMAN, T);
assert.deepEqual(await lireLaissezPasser(bon, SECRET, T), { personne: MAMAN, aControler: false });
assert.equal((await lireLaissezPasser(bon, SECRET, T + CONTROLE_S + 1)).aControler, true);
assert.equal(await lireLaissezPasser(bon, SECRET, T + DUREE_S), null);
await assert.rejects(creerLaissezPasser(SECRET, undefined, T));
const [v, qui, fin, sig] = bon.split(".");
for (const faux of [null, "", "v2...", `${v}.${qui}.${Number(fin) + 9}.${sig}`, `${v}.${AMI}.${fin}.${sig}`, `v1.${qui}.${fin}.${sig}`, `v1.${fin}.${sig}`, `${bon}.x`]) assert.equal(await lireLaissezPasser(faux, SECRET, T), null, String(faux));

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
assert.equal((await appeler("/", avec(await creerLaissezPasser(SECRET, MAMAN, T - DUREE_S - 1)))).status, 401);
assert.equal((await appeler("/acces", { method: "HEAD", ...avec(bon) })).status, 204);
assert.equal((await appeler("/acces", { method: "HEAD" })).status, 401);
assert.equal((await appeler("/", avec(bon), { ...env, ACCES_SECRET: "" })).status, 503);

const vraiFetch = globalThis.fetch;
// Contrôle quotidien : [réponse de la base, statut servi, cookie attendu]. Une personne par cas, la réponse étant gardée une minute.
let n = 10;
for (const [base, statut, cookie] of [
  [() => new Response("true"), 200, /v2\..*Max-Age=7776000; HttpOnly; Secure/],
  [() => new Response("false"), 401, /Max-Age=0/],
  [() => new Response("{}", { status: 500 }), 200, null],
  [() => new Response("{}", { status: 404 }), 200, null],
  [() => { throw new Error("réseau"); }, 200, null],
]) for (const [chemin, options] of [["/", {}], ["/img/a.webp", {}], ["/acces", { method: "HEAD" }]]) {
  let appels = 0;
  globalThis.fetch = async () => { appels++; return base(); };
  const ancien = avec(await creerLaissezPasser(SECRET, personne(n++), T - CONTROLE_S - 5));
  const r = await appeler(chemin, { ...options, ...ancien });
  assert.equal(r.status, chemin === "/acces" && statut === 200 ? 204 : statut, `${chemin} ${base}`);
  if (cookie) assert.match(r.headers.get("Set-Cookie"), cookie); else assert.equal(r.headers.get("Set-Cookie"), null);
  await appeler(chemin, { ...options, ...ancien }); assert.equal(appels, 1);
}
const jeton = `aaa.${btoa(JSON.stringify({ sub: MAMAN })).replace(/=+$/, "")}.ccc`;
for (const [statut, corps, attendu] of [[200, true, 204], [200, false, 403], [200, null, 403], [401, {}, 403], [500, {}, 503]]) {
  globalThis.fetch = async () => new Response(JSON.stringify(corps), { status: statut });
  const r = await appeler("/acces", { method: "POST", headers: { Authorization: `Bearer ${jeton}` } });
  assert.equal(r.status, attendu); assert.equal(Boolean(r.headers.get("Set-Cookie")), attendu === 204);
}
globalThis.fetch = vraiFetch;
assert.equal((await appeler("/acces", { method: "POST" })).status, 401);
console.log(`portier : OK (${fichiers.length - ouverts.length} fichiers fermés, ${ouverts.length} ouverts)`);
