// ─────────────────────────────────────────────────────────────────────────────
// mesures.mjs — mesures déterministes d'un MP3 (durée, silence de tête, volume)
//
// Une passe ffmpeg par fichier : silencedetect (silence de tête) + ebur128
// (volume intégré, LUFS). Résultats mis en cache dans .cache-mesures.json, clé
// = chemin + taille + date : un fichier inchangé n'est jamais re-mesuré.
// Lecture seule sur les sons.
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const SEUIL_SILENCE_DB = -50;
const DUREE_MIN_SILENCE_S = 0.03;

function signature(fichier) {
  const st = fs.statSync(fichier);
  return `${st.size}:${Math.round(st.mtimeMs)}`;
}

/** Mesure un fichier avec ffmpeg. Lève une erreur si ffmpeg est absent. */
function mesurer(fichier) {
  const args = [
    '-hide_banner', '-nostats', '-i', fichier,
    '-af', `silencedetect=noise=${SEUIL_SILENCE_DB}dB:d=${DUREE_MIN_SILENCE_S},ebur128=framelog=quiet`,
    '-f', 'null', '-',
  ];
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (r.error) throw new Error(`ffmpeg introuvable ou en échec : ${r.error.message}`);
  const sortie = r.stderr || '';
  const duree = sortie.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const dureeS = duree ? (+duree[1]) * 3600 + (+duree[2]) * 60 + parseFloat(duree[3]) : null;
  // Silence de tête = le premier silence s'il commence à 0.
  let teteMs = 0;
  const debut = sortie.match(/silence_start: (-?[\d.e-]+)/);
  if (debut && Math.abs(parseFloat(debut[1])) < 0.01) {
    const fin = sortie.match(/silence_end: ([\d.]+)/);
    teteMs = fin ? Math.round(parseFloat(fin[1]) * 1000) : Math.round((dureeS || 0) * 1000);
  }
  const lufs = sortie.match(/I:\s+(-?[\d.]+) LUFS/);
  return {
    duree_s: dureeS === null ? null : Math.round(dureeS * 100) / 100,
    tete_ms: teteMs,
    lufs: lufs ? parseFloat(lufs[1]) : null,
  };
}

/**
 * Mesure une liste de chemins absolus, avec cache.
 * @returns {Map<string, {duree_s, tete_ms, lufs}>} clé = chemin absolu
 */
export function mesurerTous(fichiers, fichierCache) {
  let cache = {};
  if (fs.existsSync(fichierCache)) {
    try {
      cache = JSON.parse(fs.readFileSync(fichierCache, 'utf8'));
    } catch (e) {
      console.warn(`Cache de mesures illisible, on repart de zéro : ${e.message}`);
      cache = {};
    }
  }
  const resultats = new Map();
  const nouveauCache = {};
  let mesures = 0;
  for (const abs of fichiers) {
    if (!fs.existsSync(abs)) continue;
    const cle = abs.split(path.sep).join('/');
    const sig = signature(abs);
    const enCache = cache[cle];
    const m = enCache && enCache.sig === sig ? enCache.m : (mesures++, mesurer(abs));
    nouveauCache[cle] = { sig, m };
    resultats.set(abs, m);
  }
  fs.writeFileSync(fichierCache, JSON.stringify(nouveauCache, null, 1));
  if (mesures) console.log(`  ${mesures} MP3 mesurés (les autres venaient du cache)`);
  return resultats;
}
