// Portier de MaxPlay (D-021) : aucun fichier ne sort sans laissez-passer, sauf le manifeste et
// les icônes. Refus par défaut. Même principe que MaxHome/cloudflare/worker.js.
//   GET    /connexion  écran de connexion, même si le service worker garde les pages en mémoire
//   POST   /acces      jeton Supabase d'un parent autorisé → pose le laissez-passer
//   HEAD   /acces      la page demande si l'accès tient toujours (site/js/sw-register.js)
//   DELETE /acces      déconnexion → l'efface
import { creerLaissezPasser, effacerCookie, lireCookie, lireLaissezPasser, poserCookie } from "./acces.js";
import PAGE_CONNEXION from "./connexion.html";

const CHEMIN_ACCES = "/acces";
const CHEMIN_CONNEXION = "/connexion";
// Le navigateur demande le manifeste et les icônes sans cookie : fermés, l'app ne s'installe plus.
const PUBLICS = new Set(["/manifest.json", "/img/maxplay-icon-180.png", "/img/maxplay-icon-192.png",
  "/img/maxplay-icon-512.png", "/img/maxplay-icon-maskable-192.png", "/img/maxplay-icon-maskable-512.png"]);
const DELAI_BASE_MS = 4000;
const MEMOIRE_CONTROLE_S = 60;
const dejaControles = new Map();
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

const appelerBase = (fonction, corps, env, enTetes = {}) => fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fonction}`, {
  method: "POST",
  headers: { apikey: env.SUPABASE_ANON_KEY, "Content-Type": "application/json", ...enTetes },
  body: JSON.stringify(corps),
  signal: AbortSignal.timeout(DELAI_BASE_MS),
});

/** La base décide qui entre : est_autorise() lit le jeton, PostgREST en vérifie la signature. */
async function estAutorise(jeton, env) {
  const reponse = await appelerBase("est_autorise", {}, env, { Authorization: `Bearer ${jeton}` });
  if (reponse.status === 401 || reponse.status === 403) return false;
  if (!reponse.ok) throw new Error(`est_autorise : HTTP ${reponse.status}`);
  return (await reponse.json()) === true;
}

/** Contrôle quotidien : "oui", "non", ou "panne" quand la base ne répond pas clairement.
 *  Une page demande des dizaines de fichiers d'un coup : la réponse sert une minute à tous. */
async function controler(personne, env) {
  const connu = dejaControles.get(personne);
  if (connu && connu.fin > maintenant()) return connu.reponse;
  let reponse = "panne";
  try {
    const r = await appelerBase("acces_ouvert", { personne }, env);
    const corps = r.ok ? await r.json() : null;
    if (typeof corps === "boolean") reponse = corps ? "oui" : "non";
    else console.error(`acces_ouvert : HTTP ${r.status}`);
  } catch (erreur) { console.error("acces_ouvert :", erreur?.message ?? erreur); }
  dejaControles.set(personne, { reponse, fin: maintenant() + MEMOIRE_CONTROLE_S });
  return reponse;
}

/** Qui a le droit de passer, et le cookie à reposer s'il y en a un. */
async function verifierPasse(requete, env) {
  const passe = await lireLaissezPasser(lireCookie(requete.headers.get("Cookie")), env.ACCES_SECRET, maintenant());
  if (!passe) return { ouvert: false };
  if (!passe.aControler) return { ouvert: true };
  const reponse = await controler(passe.personne, env);
  if (reponse === "non") return { ouvert: false, cookie: effacerCookie() };
  // Base en panne : Max continue de jouer, sans prolongation. Sinon jouer suffit à prolonger l'accès.
  return { ouvert: true, cookie: reponse === "oui" ? poserCookie(await creerLaissezPasser(env.ACCES_SECRET, passe.personne, maintenant())) : undefined };
}

/** Identifiant porté par un jeton que la base vient d'accepter : la signature est déjà vérifiée. */
const personneDuJeton = (jeton) => JSON.parse(atob(jeton.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub;

async function ouvrirAcces(requete, env) {
  const jeton = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/.exec(requete.headers.get("Authorization") ?? "")?.[1];
  if (!jeton) return repondre("Jeton absent", 401);
  if (!(await estAutorise(jeton, env))) return repondre("Compte sans accès", 403);
  return repondre(null, 204, { "Set-Cookie": poserCookie(await creerLaissezPasser(env.ACCES_SECRET, personneDuJeton(jeton), maintenant())) });
}

function pageConnexion(env) {
  const nonce = crypto.randomUUID();
  const csp = `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; img-src 'self'; `
    + `manifest-src 'self'; connect-src 'self' ${env.SUPABASE_URL}; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`;
  const html = PAGE_CONNEXION.replaceAll("__NONCE__", nonce)
    .replace("__SUPABASE_URL__", env.SUPABASE_URL).replace("__SUPABASE_ANON_KEY__", env.SUPABASE_ANON_KEY);
  return repondre(html, 401, { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": csp });
}

/** Morceau demandé par « Range: bytes=a-b » (une seule plage) ; null = servir le fichier entier. */
function lirePlage(entete, total) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(entete ?? "");
  if (!m || (!m[1] && !m[2]) || total === 0) return null;
  const debut = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2]));
  const fin = m[1] && m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
  return debut <= fin ? { debut, fin } : null;
}

/** Safari (iPad) refuse un son servi entier quand il en demande un morceau, et le stockage
 *  Cloudflare ne découpe pas. Le service worker le fait ensuite, mais pas à la première visite. */
async function decouper(reponse, entete) {
  const octets = await reponse.arrayBuffer();
  const plage = lirePlage(entete, octets.byteLength);
  const enTetes = new Headers(reponse.headers);
  enTetes.set("Accept-Ranges", "bytes");
  if (!plage) return new Response(octets, { status: 200, headers: enTetes });
  enTetes.set("Content-Range", `bytes ${plage.debut}-${plage.fin}/${octets.byteLength}`);
  enTetes.delete("Content-Length");
  return new Response(octets.slice(plage.debut, plage.fin + 1), { status: 206, headers: enTetes });
}

async function servirFichier(requete, url, env) {
  if (url.pathname.endsWith("/")) url.pathname += "index.html";
  const fichier = await env.ASSETS.fetch(new Request(url, requete));
  const enTetes = new Headers(fichier.headers);
  for (const [nom, valeur] of Object.entries(EN_TETES)) enTetes.set(nom, valeur);
  // "private" : jamais dans un cache partagé. Les pages et le code sont relus à chaque fois (ETag).
  enTetes.set("Cache-Control", MEDIAS.test(url.pathname) && fichier.ok ? `private, max-age=${DUREE_MEDIAS_S}` : "private, no-cache");
  const reponse = new Response(fichier.body, { status: fichier.status, headers: enTetes });
  const plage = requete.headers.get("Range");
  return plage && fichier.status === 200 && MEDIAS.test(url.pathname) ? decouper(reponse, plage) : reponse;
}

async function traiter(requete, env) {
  const url = new URL(requete.url);
  if (url.pathname === CHEMIN_ACCES) {
    if (requete.method === "POST") return ouvrirAcces(requete, env);
    if (requete.method === "DELETE") return repondre(null, 204, { "Set-Cookie": effacerCookie() });
    if (requete.method === "HEAD") {
      const { ouvert, cookie } = await verifierPasse(requete, env);
      return repondre(null, ouvert ? 204 : 401, cookie ? { "Set-Cookie": cookie } : {});
    }
    return repondre("Méthode refusée", 405, { Allow: "HEAD, POST, DELETE" });
  }
  if (url.pathname === CHEMIN_CONNEXION && requete.method === "GET") return pageConnexion(env);
  if (requete.method !== "GET" && requete.method !== "HEAD") return repondre("Méthode refusée", 405, { Allow: "GET, HEAD" });
  if (PUBLICS.has(url.pathname)) return servirFichier(requete, url, env);
  const { ouvert, cookie } = await verifierPasse(requete, env);
  if (ouvert) {
    const reponse = await servirFichier(requete, url, env);
    if (cookie) reponse.headers.append("Set-Cookie", cookie);
    return reponse;
  }
  // Une page demandée au clavier reçoit l'écran de connexion ; un fichier reçoit un refus sec.
  const veutUnePage = requete.headers.get("Sec-Fetch-Mode") === "navigate" || (requete.headers.get("Accept") ?? "").includes("text/html");
  const refus = veutUnePage ? pageConnexion(env) : repondre("Connexion requise", 401);
  if (cookie) refus.headers.append("Set-Cookie", cookie);
  return refus;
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
