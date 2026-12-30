// Laissez-passer du site : un cookie signé (HMAC-SHA256) qui porte sa date de fin.
// Fonctions pures vis-à-vis du réseau, testées par cloudflare/portier.test.mjs. Même module que MaxHome.

export const NOM_COOKIE = "__Host-acces";
export const DUREE_S = 90 * 24 * 3600;
const VERSION = "v1";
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

export async function creerLaissezPasser(secret, maintenantS) {
  const contenu = `${VERSION}.${maintenantS + DUREE_S}`;
  const signature = await crypto.subtle.sign("HMAC", await importerCle(secret), encodeur.encode(contenu));
  return `${contenu}.${versBase64Url(signature)}`;
}

export async function estValide(valeur, secret, maintenantS) {
  const cle = await importerCle(secret);
  const morceaux = (valeur ?? "").split(".");
  if (morceaux.length !== 3) return false;
  const [version, fin, signature] = morceaux;
  if (version !== VERSION || !/^\d{1,12}$/.test(fin) || Number(fin) <= maintenantS) return false;
  if (!/^[A-Za-z0-9_-]{43}$/.test(signature)) return false;
  return crypto.subtle.verify("HMAC", cle, depuisBase64Url(signature), encodeur.encode(`${version}.${fin}`));
}

export function lireCookie(entete, nom = NOM_COOKIE) {
  const paire = (entete ?? "").split(/;\s*/).find((p) => p.startsWith(`${nom}=`));
  return paire ? paire.slice(nom.length + 1) : null;
}

export const poserCookie = (valeur) => `${NOM_COOKIE}=${valeur}; Path=/; Max-Age=${DUREE_S}; HttpOnly; Secure; SameSite=Lax`;
export const effacerCookie = () => `${NOM_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

/** Vrai au-delà de la moitié de vie : le portier prolonge alors le laissez-passer en servant la page. */
export const estARenouveler = (valeur, maintenantS) => Number(valeur.split(".")[1]) - maintenantS < DUREE_S / 2;
