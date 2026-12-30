// Laissez-passer du site : un cookie signé (HMAC-SHA256) qui porte la personne et sa date de fin.
// Fonctions pures vis-à-vis du réseau, testées par cloudflare/portier.test.mjs.

export const NOM_COOKIE = "__Host-acces";
export const DUREE_S = 90 * 24 * 3600;
export const CONTROLE_S = 24 * 3600; // retirer quelqu'un de acces_site prend effet en 24 h au plus
const VERSION = "v2"; // v1 ne disait pas qui entrait
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const LONGUEUR_SECRET_MIN = 32;
const encodeur = new TextEncoder();

const versBase64Url = (octets) =>
  btoa(String.fromCharCode(...new Uint8Array(octets))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function depuisBase64Url(texte) {
  const binaire = atob(texte.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binaire, (c) => c.charCodeAt(0));
}

function importerCle(secret) {
  // Un secret absent ferme le site au lieu de signer avec une clé vide.
  if (typeof secret !== "string" || secret.length < LONGUEUR_SECRET_MIN) throw new Error("ACCES_SECRET absent ou trop court");
  return crypto.subtle.importKey("raw", encodeur.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function creerLaissezPasser(secret, personne, maintenantS) {
  if (!UUID.test(personne ?? "")) throw new Error("personne inconnue");
  const contenu = `${VERSION}.${personne}.${maintenantS + DUREE_S}`;
  const signature = await crypto.subtle.sign("HMAC", await importerCle(secret), encodeur.encode(contenu));
  return `${contenu}.${versBase64Url(signature)}`;
}

/** Rend { personne, aControler }, ou null si le laissez-passer est absent, faux ou fini. */
export async function lireLaissezPasser(valeur, secret, maintenantS) {
  const cle = await importerCle(secret);
  const morceaux = (valeur ?? "").split(".");
  if (morceaux.length !== 4) return null;
  const [version, personne, fin, signature] = morceaux;
  if (version !== VERSION || !UUID.test(personne) || !/^\d{1,12}$/.test(fin) || Number(fin) <= maintenantS) return null;
  if (!/^[A-Za-z0-9_-]{43}$/.test(signature)) return null;
  const signe = await crypto.subtle.verify("HMAC", cle, depuisBase64Url(signature), encodeur.encode(`${version}.${personne}.${fin}`));
  return signe ? { personne, aControler: Number(fin) - maintenantS < DUREE_S - CONTROLE_S } : null;
}

export function lireCookie(entete, nom = NOM_COOKIE) {
  const paire = (entete ?? "").split(/;\s*/).find((p) => p.startsWith(`${nom}=`));
  return paire ? paire.slice(nom.length + 1) : null;
}

export const poserCookie = (valeur) => `${NOM_COOKIE}=${valeur}; Path=/; Max-Age=${DUREE_S}; HttpOnly; Secure; SameSite=Lax`;
export const effacerCookie = () => `${NOM_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
