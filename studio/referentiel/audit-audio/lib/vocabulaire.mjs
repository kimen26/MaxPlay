// ─────────────────────────────────────────────────────────────────────────────
// vocabulaire.mjs — vocabulaires fermés de l'audit et contrôle de forme d'un constat
// Source du contrat : ../_SCHEMA.md. Les deux doivent rester d'accord.
// ─────────────────────────────────────────────────────────────────────────────

export const MOMENTS = [
  'titre', 'menu', 'intro', 'consigne', 'regle', 'encouragement', 'erreur', 'indice',
  'transition', 'victoire', 'etoile', 'nom', 'nombre', 'phoneme', 'bruitage', 'musique', 'ui',
];
export const CANAUX = ['mp3', 'mp3+tts', 'tts', 'fr', 'muet', 'sans-objet'];
export const VERDICTS = ['ok', 'a-revoir', 'manquant', 'faux', 'sans-objet'];
export const GRAVITES = ['P1', 'P2', 'P3'];
export const STATUTS = ['ouvert', 'corrige', 'accepte', 'attente-mp3'];
/** Un problème compte comme ouvert tant qu'il n'est ni corrigé ni accepté. */
export const estOuvert = (p) => !p.statut || p.statut === 'ouvert' || p.statut === 'attente-mp3';
export const CODES = {
  FR_MANQUANT: 'Pas de FR là où il en faut',
  EN_MANQUANT: 'Pas d’EN : le FR sort en mode anglais',
  FR_TTS_SEUL: 'FR en voix robot seulement',
  EN_TTS_SEUL: 'EN en voix robot alors que le FR a une vraie voix',
  MP3_ABSENT: 'MP3 appelé mais absent',
  MP3_ORPHELIN: 'MP3 que plus rien n’appelle',
  TEXTE_MP3_DIVERGENT: 'Texte et MP3 ne disent pas la même chose',
  LANGUE_MELANGEE: 'Deux langues mélangées',
  FAUTE: 'Faute d’orthographe, grammaire, typo',
  TOURNURE: 'Tournure maladroite ou registre adulte',
  TROP_LONG: 'Trop long ou trop complexe pour 3-4 ans',
  PENALISANT: 'Ton d’échec, contraire au zéro pénalité',
  INCOHERENT: 'Contredit la règle actuelle du jeu',
  REPETITIF: 'Toujours la même phrase',
  CHEVAUCHEMENT: 'Voix qui se coupent ou se superposent',
  SILENCE: 'Moment important sans retour sonore',
  PADDING: 'Pas de silence de 250 ms en tête',
  VOLUME: 'Volume trop différent de sa famille',
  VOIX_INCOHERENTE: 'Voix différentes pour un même rôle',
  TRADUCTION: 'EN littéral, faux ou pas naturel',
  AUTRE: 'Autre',
};

/** Contrôle de forme d'un constat. Rend une liste d'erreurs lisibles (vide = conforme). */
export function controlerConstat(c, nomFichier) {
  const err = [];
  const e = (msg) => err.push(`${nomFichier} : ${msg}`);
  if (!c || typeof c !== 'object') return [`${nomFichier} : n'est pas un objet`];
  if (!c.portee) e('champ « portee » manquant');
  if (!Array.isArray(c.moments)) return [...err, `${nomFichier} : « moments » n'est pas une liste`];
  const vues = new Set();
  c.moments.forEach((m, i) => {
    const ou = m.cle || `moment #${i}`;
    if (!m.cle) e(`moment #${i} sans clé`);
    else if (vues.has(m.cle)) e(`clé en double : ${m.cle}`);
    vues.add(m.cle);
    if (!MOMENTS.includes(m.moment)) e(`${ou} : moment inconnu « ${m.moment} »`);
    for (const lg of ['fr', 'en']) {
      const bloc = m[lg];
      if (bloc && bloc.canal && !CANAUX.includes(bloc.canal)) e(`${ou} : canal ${lg} inconnu « ${bloc.canal} »`);
      const v = m.verdict?.[lg];
      if (v && !VERDICTS.includes(v)) e(`${ou} : verdict ${lg} inconnu « ${v} »`);
    }
    if (m.statut && !STATUTS.includes(m.statut)) e(`${ou} : statut inconnu « ${m.statut} »`);
    (m.problemes || []).forEach((p) => {
      if (!CODES[p.code]) e(`${ou} : code inconnu « ${p.code} »`);
      if (!GRAVITES.includes(p.gravite)) e(`${ou} : gravité inconnue « ${p.gravite} »`);
      if (p.statut && !STATUTS.includes(p.statut)) e(`${ou} : statut de problème inconnu « ${p.statut} »`);
      if (p.statut && p.statut !== 'ouvert' && !p.fait) e(`${ou} : problème ${p.code} au statut ${p.statut} sans champ « fait »`);
    });
  });
  return err;
}
