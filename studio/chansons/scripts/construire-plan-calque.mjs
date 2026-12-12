// Construit un plan ElevenLabs Music (chunks) qui calque une chanson téléversée : une partie neuve par partie
// d'origine, même durée, conditionnée sur la même plage de l'original (même musique, nouvelles paroles).
// Usage : node studio/chansons/scripts/construire-plan-calque.mjs <televersee.json> <paroles.json> <plan.json>
//   paroles.json = { "positive": [...], "negative": [...], "condition_strength": "high", "parties": ["[Intro]\n...", ...] }
//   autant de parties que de chunks dans le plan de l'original, dans le même ordre.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const LIGNES_MAX = 30;
const DUREE_MIN_MS = 3000;
const DUREE_MAX_MS = 120000;
const FORCES = ['low', 'medium', 'high', 'xhigh'];
const CONDITION_MAX_MS = 30000; // limite API : une référence de conditionnement fait au plus 30 s

function arreter(message) {
  console.error(`construire-plan-calque : ${message}`);
  process.exit(1);
}

const [fichierOrigine, fichierParoles, sortie] = process.argv.slice(2);
if (!fichierOrigine || !fichierParoles || !sortie) arreter('usage : <televersee.json> <paroles.json> <plan.json>');
if (existsSync(sortie)) arreter(`la sortie existe déjà : ${sortie}`);

const origine = JSON.parse(readFileSync(fichierOrigine, 'utf8'));
const paroles = JSON.parse(readFileSync(fichierParoles, 'utf8'));
const chunksOrigine = origine.composition_plan?.chunks;
if (!origine.song_id || !Array.isArray(chunksOrigine)) arreter('origine sans song_id ni chunks');
if (!Array.isArray(paroles.parties) || paroles.parties.length !== chunksOrigine.length) {
  arreter(`${paroles.parties?.length} parties pour ${chunksOrigine.length} chunks d'origine`);
}
if (!FORCES.includes(paroles.condition_strength)) arreter(`condition_strength invalide : ${paroles.condition_strength}`);

let debut = 0;
const chunks = chunksOrigine.map((c, i) => {
  const duree = Math.round(c.duration_ms);
  if (duree < DUREE_MIN_MS || duree > DUREE_MAX_MS) arreter(`partie ${i} : durée ${duree} ms hors bornes`);
  const texte = paroles.parties[i].trim();
  if (texte.split('\n').length > LIGNES_MAX) arreter(`partie ${i} : plus de ${LIGNES_MAX} lignes`);
  const chunk = {
    text: texte,
    duration_ms: duree,
    positive_styles: [...paroles.positive, ...(c.positive_styles || []).filter(s => s.toLowerCase() !== 'french')],
    negative_styles: paroles.negative,
    context_adherence: 'high',
    conditioning_ref: { song_id: origine.song_id, range: { start_ms: debut, end_ms: debut + Math.min(duree, CONDITION_MAX_MS) } },
    condition_strength: paroles.condition_strength,
  };
  debut += duree;
  return chunk;
});

writeFileSync(sortie, JSON.stringify({ chunks }, null, 2));
console.log(`ok : ${chunks.length} parties, ${(debut / 1000).toFixed(1)} s -> ${sortie}`);
