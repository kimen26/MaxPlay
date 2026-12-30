// Portier de MaxPlay (D-021) : aucun fichier ne sort sans laissez-passer, sauf le manifeste et
// les icônes. Refus par défaut. Même principe que MaxHome/cloudflare/worker.js.
//   GET    /connexion  écran de connexion, même si le service worker garde les pages en mémoire
//   POST   /acces      jeton Supabase d'un parent autorisé → pose le laissez-passer
//   DELETE /acces      déconnexion → l'efface
import { creerLaissezPasser, effacerCookie, estARenouveler, estValide, lireCookie, poserCookie } from "./acces.js";
import PAGE_CONNEXION from "./connexion.html";

const CHEMIN_ACCES = "/acces";
const CHEMIN_CONNEXION = "/connexion";
// Le navigateur demande le manifeste et les icônes sans cookie : fermés, l'app ne s'installe plus.
const PUBLICS = new Set(["/manifest.json", "/img/maxplay-icon-180.png", "/img/maxplay-icon-192.png",
  "/img/maxplay-icon-512.png", "/img/maxplay-icon-maskable-192.png", "/img/maxplay-icon-maskable-512.png"]);
const DUREE_MEDIAS_S = 600; // images et sons : comme sur GitHub Pages
const MEDIAS = /^\/(img|audio|sounds|video)\//;
const EN_TETES = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "same-origin",
  "X-Robots-Tag": "noindex, nofollow",
  "Strict-Transport-Security": "max-age=31536000",
};
const maintenant = () => Math.floor(Date.now() / 1000);

function repondre(corps, statut, enTetes = {}) {
  return new Response(corps, { status: statut, headers: { ...EN_TETES, "Cache-Control": "no-store", ...enTetes } });
}

/** La base décide qui entre : est_autorise() lit le jeton, PostgREST en vérifie la signature. */
async function estAutorise(jeton, env) {
  const reponse = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/est_autorise`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: "{}",
  });
  if (reponse.status === 401 || reponse.status === 403) return false;
  if (!reponse.ok) throw new Error(`est_autorise : HTTP ${reponse.status}`);
  return (await reponse.json()) === true;
}

async function ouvrirAcces(requete, env) {
  const jeton = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/.exec(requete.headers.get("Authorization") ?? "")?.[1];
  if (!jeton) return repondre("Jeton absent", 401);
  if (!(await estAutorise(jeton, env))) return repondre("Compte sans accès", 403);
  return repondre(null, 204, { "Set-Cookie": poserCookie(await creerLaissezPasser(env.ACCES_SECRET, maintenant())) });
}

function pageConnexion(env) {
  const nonce = crypto.randomUUID();
  const csp = `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; img-src 'self'; `
    + `manifest-src 'self'; connect-src 'self' ${env.SUPABASE_URL}; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`;
  const html = PAGE_CONNEXION.replaceAll("__NONCE__", nonce)
    .replace("__SUPABASE_URL__", env.SUPABASE_URL).replace("__SUPABASE_ANON_KEY__", env.SUPABASE_ANON_KEY);
  return repondre(html, 401, { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": csp });
}

async function servirFichier(requete, url, env) {
  if (url.pathname.endsWith("/")) url.pathname += "index.html";
  const fichier = await env.ASSETS.fetch(new Request(url, requete));
  const enTetes = new Headers(fichier.headers);
  for (const [nom, valeur] of Object.entries(EN_TETES)) enTetes.set(nom, valeur);
  // "private" : jamais dans un cache partagé. Les pages et le code sont relus à chaque fois (ETag).
  enTetes.set("Cache-Control", MEDIAS.test(url.pathname) && fichier.ok ? `private, max-age=${DUREE_MEDIAS_S}` : "private, no-cache");
  return new Response(fichier.body, { status: fichier.status, headers: enTetes });
}

async function traiter(requete, env) {
  const url = new URL(requete.url);
  if (url.pathname === CHEMIN_ACCES) {
    if (requete.method === "POST") return ouvrirAcces(requete, env);
    if (requete.method === "DELETE") return repondre(null, 204, { "Set-Cookie": effacerCookie() });
    return repondre("Méthode refusée", 405, { Allow: "POST, DELETE" });
  }
  if (url.pathname === CHEMIN_CONNEXION && requete.method === "GET") return pageConnexion(env);
  if (requete.method !== "GET" && requete.method !== "HEAD") return repondre("Méthode refusée", 405, { Allow: "GET, HEAD" });
  if (PUBLICS.has(url.pathname)) return servirFichier(requete, url, env);
  const passe = lireCookie(requete.headers.get("Cookie"));
  if (await estValide(passe, env.ACCES_SECRET, maintenant())) {
    const reponse = await servirFichier(requete, url, env);
    // Max ne doit jamais tomber sur un écran de connexion : jouer suffit à prolonger l'accès.
    if (estARenouveler(passe, maintenant())) reponse.headers.append("Set-Cookie", poserCookie(await creerLaissezPasser(env.ACCES_SECRET, maintenant())));
    return reponse;
  }
  // Une page demandée au clavier reçoit l'écran de connexion ; un fichier reçoit un refus sec.
  const veutUnePage = requete.headers.get("Sec-Fetch-Mode") === "navigate" || (requete.headers.get("Accept") ?? "").includes("text/html");
  return veutUnePage ? pageConnexion(env) : repondre("Connexion requise", 401);
}

export default {
  async fetch(requete, env) {
    try {
      return await traiter(requete, env);
    } catch (erreur) {
      console.error("portier MaxPlay :", erreur?.message ?? erreur);
      return repondre("Service indisponible, réessayer dans un instant.", 503);
    }
  },
};
