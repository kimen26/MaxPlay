// regles.mjs — règles de prononciation des textes envoyés à ElevenLabs (fiches, récits, dico, chansons).
// Source unique : aucun autre script ne redéfinit ces motifs. Pourquoi : L-D-104 (« diplodocouss », « 1 virgule 8 »).

/** Finales latines dites « -ouss » par ElevenLabs quand le nom est écrit tel quel. */
const FINALES = 'docus|mimus|nychus|nykus|atlus|lophus|saurus|taurus|cheirus|gnathus|phagus|tyrannus|rhinus|phoneus|curus|venatus';
const NOM_BRUT = new RegExp(`[\\p{L}-]*(?:${FINALES})(?![\\p{L}])`, 'giu');
const GRAPHIE_USS = /[\p{L}]+-[\p{L}-]*uss(?![\p{L}])/giu;
const DECIMAL = /\d\s*virgule\s*\d|\d[.,]\d+\s*(?:m|mètres?|t|tonnes?|kilos?)(?![\p{L}])|(?<!\d)0 mètre/giu;

/** Texte entendu : sans balises [warmly], indications (parlé) ni titres de section. */
export const sansBalises = (t) => t.replace(/\[[^\]]*\]/g, ' ');

/** @returns {{mot: string, regle: string}[]} les écritures interdites dans un texte français à dire ou chanter */
export function fautes(texte) {
  const t = sansBalises(texte);
  const trouve = (re, regle) => [...t.matchAll(re)].map((m) => ({ mot: m[0].trim(), regle }));
  return [
    ...trouve(NOM_BRUT, 'finale « -us » : écrire « -uce » (Diplodocuce, Gallimimuce), « -usse » après un r (saurusse)'),
    ...trouve(GRAPHIE_USS, 'finale « -uss » peu fiable : écrire « -uce »'),
    ...trouve(DECIMAL, 'mesure : dire « 1 mètre 80 », « 90 centimètres », « 2200 kilos »'),
  ];
}

/** Forme comparable entre le texte envoyé et la transcription : « Di-plo-do-cuce » et « Diplodocus » → « diplodocus ». */
export function normaliser(mot) {
  return mot.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')
    .replace(/(uce|uss|usse|ys)$/, 'us').replace(/ph/g, 'f').replace(/kh/g, 'k').replace(/th/g, 't').replace(/ch|k|q/g, 'c').replace(/y/g, 'i').replace(/(.)\1/g, '$1');
}

/** Mots français en « -us », « -uce » ou « -usse » qui ne sont pas des noms latins. */
const MOTS_FRANCAIS = /^(?:.*-)?(?:nous|vous|sous|tous|plus|dessus|dessous|jus|bus|refus|abus|confus|obus|astuce|puce|russe|o-dous|[\p{L}]*(?:ous|ouce)|(?:in)?connus|(?:de|re)?venus|(?:griff|point|tend|perd|vel|dod|croch|mouss|poil|feuill|touff|barb|boss|corn|tord)us)$/iu;

/** Mots du texte dont la finale doit s'entendre « u » : tout nom en « -us », brut ou respellé (« -uce », « -usse »). */
export function motsEnUs(texte) {
  return (sansBalises(texte).match(/[\p{L}-]+/gu) || [])
    .map((m) => m.replace(/^-+|-+$/g, ''))
    .filter((m) => /(?:us|uss|uce|(?<!o)usse)$/iu.test(m) && m.length > 4 && !MOTS_FRANCAIS.test(m));
}

/** Vrai si le texte est en français : une chanson anglaise dit « -us » à l'anglaise, la règle ne la concerne pas. */
export const estFrancais = (texte) => (texte.match(/(?<!\p{L})(?:les|des|une|dans|est|c'est|avec)(?!\p{L})/giu) || []).length >= 5;

/** Refuse un texte français à chanter avant toute dépense. Lève une erreur qui dit quoi réécrire. */
export function exigerPrononciation(texte) {
  const f = estFrancais(texte) ? fautes(texte) : [];
  if (f.length) throw new Error(`prononciation à corriger avant de payer :\n${f.map((x) => `  - ${x.mot} : ${x.regle}`).join('\n')}`);
}
