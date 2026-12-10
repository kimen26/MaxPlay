// ─────────────────────────────────────────────────────────────────────────────
// build-audit.mjs — audit son et texte des mini-jeux : fusion constats + mesures
//
//   node studio/referentiel/audit-audio/build-audit.mjs
//
// Lit les constats (jugement, écrits à la main ou par agent) dans constats/*.json,
// y ajoute les faits mesurés à chaque passage (MP3 présent, silence de tête,
// volume, transcription, matrice FR/EN par jeu), et écrit trois sorties GÉNÉRÉES :
//   _AUDIT-AUDIO.md   — tableau de bord lisible
//   audit-audio.csv   — une ligne par problème (à filtrer dans un tableur)
//   audit-audio.html  — page locale autonome, filtres, lisible sur téléphone
// Lecture seule sur le contenu du site. Aucun appel réseau.
// Contrat de format : _SCHEMA.md.
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, existe, lireJson } from '../lib/socle.mjs';
import { mesurerTous } from './lib/mesures.mjs';
import { controlerConstat, MOMENTS, estOuvert } from './lib/vocabulaire.mjs';
import { ecrireMarkdown, ecrireCsv } from './lib/rendu-texte.mjs';
import { ecrireHtml } from './lib/rendu-html.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const DOSSIER_CONSTATS = path.join(ICI, 'constats');
const CACHE = path.join(ICI, '.cache-mesures.json');
const TRANSCRIPTIONS = path.join(ICI, '..', 'catalogue', 'fr', 'transcriptions.json');
const TRANSCRIPTIONS_AUDIT = path.join(ICI, 'transcriptions-audit.json');

/** Clé de comparaison grossière : minuscules, sans accents ni ponctuation. */
const cleTexte = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const memeTexte = (dit, attendu) => (dit == null || !attendu ? null : cleTexte(dit) === cleTexte(attendu));

const PADDING_MIN_MS = 200;      // règle : 250 ms ; marge pour la détection à -50 dB
const DUREE_MAX_COURT_S = 15;    // au-delà ce n'est plus un « MP3 court »
const ECART_VOLUME_MAX_LU = 6;   // écart au volume médian de sa famille
const DOSSIERS_SANS_PADDING = ['sounds/music/'];
const CHEMIN_CONCRET = /^[\w\-./]+\.mp3$/i;

/** Charge window.<nom> d'un fichier JS du site, sans navigateur. */
function chargerGlobal(relatifSite, nom) {
  const f = path.join(SITE, relatifSite);
  if (!existe(f)) return null;
  const fenetre = {};
  new Function('window', 'document', fs.readFileSync(f, 'utf8'))(fenetre, {});
  return fenetre[nom] ?? null;
}

function listerMp3(dossier) {
  if (!existe(dossier)) return [];
  return fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) return listerMp3(p);
    return e.name.toLowerCase().endsWith('.mp3') ? [p] : [];
  });
}

const versSite = (abs) => path.relative(SITE, abs).split(path.sep).join('/');
const famille = (rel) => rel.split('/').slice(0, rel.startsWith('sounds/voix/') ? 3 : 2).join('/');

function chargerConstats() {
  if (!existe(DOSSIER_CONSTATS)) return { constats: [], erreurs: [] };
  const constats = [];
  const erreurs = [];
  for (const nom of fs.readdirSync(DOSSIER_CONSTATS).filter((n) => n.endsWith('.json')).sort()) {
    try {
      const c = lireJson(path.join(DOSSIER_CONSTATS, nom));
      erreurs.push(...controlerConstat(c, nom));
      constats.push(c);
    } catch (e) {
      erreurs.push(`${nom} : JSON illisible (${e.message})`);
    }
  }
  return { constats, erreurs };
}

/** Matrice déterministe par jeu : ne dépend d'aucun constat. */
function matriceJeux(catalogue, packEn, entendu) {
  return catalogue
    .filter((g) => /^mj-/.test(g.id))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((g) => {
      const en = packEn?.[g.id] || {};
      const ditFr = entendu(`sounds/voix/fr/titres/${g.id}.mp3`);
      const ditEn = entendu(`sounds/voix/en/titres/${g.id}.mp3`);
      return {
        titre_en: en.titre || null,
        titre_dit_fr: ditFr,
        titre_dit_en: ditEn,
        titre_dit_fr_ok: memeTexte(ditFr, g.titre),
        titre_dit_en_ok: memeTexte(ditEn, en.titre),
        id: g.id,
        titre: g.titre,
        html: existe(path.join(SITE, `${g.id}.html`)),
        titre_mp3_fr: existe(path.join(SITE, `sounds/voix/fr/titres/${g.id}.mp3`)),
        titre_mp3_en: existe(path.join(SITE, `sounds/voix/en/titres/${g.id}.mp3`)),
        regle_mp3_fr: existe(path.join(SITE, `sounds/voix/phrases/regle-${g.id}.mp3`)),
        regle_mp3_en: existe(path.join(SITE, `sounds/voix/en/phrases/regle-${g.id}.mp3`)),
        en_titre: typeof en.titre === 'string' && en.titre.length > 0,
        en_regle: !!en.regle,
        en_ui: !!en.ui && Object.keys(en.ui).length > 0,
        en_voix: !!en.voix && Object.keys(en.voix).length > 0,
        constat: existe(path.join(DOSSIER_CONSTATS, `${g.id}.json`)),
      };
    });
}

/** Problèmes mesurés, ajoutés aux moments qui citent le MP3 fautif. */
function problemesMesures(rel, m, mediane, transcription) {
  const out = [];
  if (!m) {
    out.push({ code: 'MP3_ABSENT', gravite: 'P1', detail: `${rel} n'existe pas sous site/.`, correction: 'Générer le MP3 ou corriger le chemin appelé.', mesure: true });
    return out;
  }
  const court = m.duree_s !== null && m.duree_s <= DUREE_MAX_COURT_S;
  if (court && m.tete_ms < PADDING_MIN_MS && !DOSSIERS_SANS_PADDING.some((d) => rel.startsWith(d))) {
    out.push({ code: 'PADDING', gravite: 'P3', detail: `Silence de tête mesuré : ${m.tete_ms} ms (attendu 250).`, correction: 'ffmpeg -af "adelay=250:all=1" sur ce fichier.', mesure: true });
  }
  if (m.lufs !== null && mediane !== null && Math.abs(m.lufs - mediane) > ECART_VOLUME_MAX_LU) {
    out.push({ code: 'VOLUME', gravite: 'P3', detail: `${m.lufs} LUFS, médiane de sa famille ${mediane} LUFS.`, correction: 'Normaliser au niveau de sa famille (loudnorm).', mesure: true });
  }
  if (transcription && transcription.verdict && transcription.verdict !== 'conforme') {
    out.push({ code: 'TEXTE_MP3_DIVERGENT', gravite: 'P1', detail: `Transcription : « ${transcription.transcription} » — verdict ${transcription.verdict}.`, correction: 'Régénérer le MP3 avec le texte du catalogue.', mesure: true });
  }
  return out;
}

function mediane(valeurs) {
  const v = valeurs.filter((x) => x !== null).sort((a, b) => a - b);
  if (!v.length) return null;
  return Math.round(v[Math.floor(v.length / 2)] * 10) / 10;
}

function main() {
  console.log('Audit son et texte — mini-jeux');
  const catalogue = chargerGlobal('js/catalog.js', 'MAXPLAY_CATALOG') || [];
  const packEn = chargerGlobal('js/gen/i18n/mj-strings.en.js', 'MJ_STRINGS') || {};
  const transcriptions = existe(TRANSCRIPTIONS) ? lireJson(TRANSCRIPTIONS).fichiers || {} : {};
  const transAudit = existe(TRANSCRIPTIONS_AUDIT) ? lireJson(TRANSCRIPTIONS_AUDIT).fichiers || {} : {};
  const entendu = (rel) => transcriptions[rel]?.transcription ?? transAudit[rel]?.transcription ?? null;
  const { constats, erreurs } = chargerConstats();

  // Tous les MP3 du site hors pôle dino, plus ceux que les constats citent.
  const cites = new Set();
  for (const c of constats) for (const mo of c.moments || []) {
    for (const lg of ['fr', 'en']) if (CHEMIN_CONCRET.test(mo[lg]?.mp3 || '')) cites.add(mo[lg].mp3);
  }
  const surDisque = listerMp3(path.join(SITE, 'sounds')).map(versSite);
  const tous = [...new Set([...surDisque, ...cites])];
  const mesures = mesurerTous(tous.map((r) => path.join(SITE, r)), CACHE);
  const mesure = (rel) => mesures.get(path.join(SITE, rel)) || null;

  const parFamille = {};
  for (const rel of surDisque) (parFamille[famille(rel)] ||= []).push(mesure(rel)?.lufs ?? null);
  const medianes = Object.fromEntries(Object.entries(parFamille).map(([f, v]) => [f, mediane(v)]));

  // Fusion : chaque moment reçoit ses mesures et ses problèmes mesurés.
  const lignes = [];
  for (const c of constats) for (const mo of c.moments || []) {
    const problemes = (mo.problemes || []).map((p) => ({ ...p }));
    const faits = {};
    for (const lg of ['fr', 'en']) {
      const rel = mo[lg]?.mp3;
      // Seul un chemin concret se mesure ; un motif ({f,h}, <id>, « … ») est une description.
      if (!rel || !CHEMIN_CONCRET.test(rel)) continue;
      const m = mesure(rel);
      faits[lg] = m ? { ...m, entendu: entendu(rel) } : m;
      for (const p of problemesMesures(rel, m, medianes[famille(rel)] ?? null, transcriptions[rel])) {
        if (!problemes.some((q) => q.code === p.code && q.langue === lg)) problemes.push({ ...p, langue: lg });
      }
    }
    lignes.push({ portee: c.portee, ...mo, problemes, faits });
  }

  // MP3 du site qu'aucun constat ne cite : signalés, pas jugés (appel dynamique possible).
  const nonCites = surDisque.filter((r) => !cites.has(r));
  const padding = surDisque.filter((r) => {
    const m = mesure(r);
    return m && m.duree_s <= DUREE_MAX_COURT_S && m.tete_ms < PADDING_MIN_MS
      && !DOSSIERS_SANS_PADDING.some((d) => r.startsWith(d));
  });

  const donnees = {
    genere_le: new Date().toISOString().slice(0, 10),
    constats, lignes, erreurs, nonCites, padding,
    matrice: matriceJeux(catalogue, packEn, entendu),
    totalMp3: surDisque.length,
    moments: MOMENTS,
  };
  ecrireMarkdown(path.join(ICI, '_AUDIT-AUDIO.md'), donnees);
  ecrireCsv(path.join(ICI, 'audit-audio.csv'), donnees);
  ecrireHtml(path.join(ICI, 'audit-audio.html'), donnees);
  const ps = lignes.flatMap((l) => l.problemes);
  const ouverts = ps.filter(estOuvert);
  const g = (x) => ouverts.filter((p) => p.gravite === x).length;
  console.log(`  ${constats.length} portées · ${lignes.length} moments · ${ps.length} problèmes relevés · ${ouverts.length} ouverts (P1 ${g('P1')} · P2 ${g('P2')} · P3 ${g('P3')}) · ${ps.filter((p) => p.statut === 'corrige').length} corrigés · ${erreurs.length} erreurs de format`);
  if (erreurs.length) {
    console.log('  Erreurs de format (à corriger dans constats/) :');
    erreurs.slice(0, 30).forEach((e) => console.log(`   - ${e}`));
  }
}

main();
