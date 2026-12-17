// Batch EMPREINTE : 1 image réaliste d'une vraie trace fossile (dalle de roche, vue de dessus) par bête.
// Un prompt PAR BÊTE (fiche technique issue de empreintes-fossiles.md), même style réaliste sur toute la série.
// Usage: node batch-dino-trace.mjs [--preview] [--out <dossier>] [--note "<correction>"] [--force] <id1> [id2] ...
// Sortie : <out>/<Nom>_trace.png (dalle rectangulaire réaliste, pas de détourage ; 1200 px de large max ; pour le site : 800 px, PNG 256 couleurs, ~400 Ko).
// Défaut --out : site/img/dinos/_new-trace-v3 (staging gitignoré). 75 s de pause entre deux générations.

import { existsSync, mkdirSync, appendFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const ROOT = 'c:/ProjetsPerso/Claude_Projects/MaxPlay';
const SKILL = '.claude/skills/dino-images-lunii/scripts';
const FIELDS = SKILL + '/dino-fields.mjs';
const GEN = SKILL + '/gpt-gen-dino.mjs';
const GPTS = 'https://chatgpt.com/g/g-p-6a2c67ebc22c8191971eecf695ec5fec-dinosaure/project';
const PAUSE_MS = 75000;

const argv = process.argv.slice(2);
const opt = (name) => { const i = argv.indexOf(name); return i > -1 ? argv[i + 1] : null; };
const OUTD = opt('--out') || ROOT + '/site/img/dinos/_new-trace-v3';
const NOTE = opt('--note');
const PREVIEW = argv.includes('--preview');
const FORCE = argv.includes('--force');
const ids = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--out' && argv[i - 1] !== '--note');
mkdirSync(OUTD, { recursive: true });

// --- Fiches techniques PAR BÊTE (faits tirés de studio/dino/content/sources/_audit-images-2026-12/empreintes-fossiles.md, L-D-102) ---
// Dessin ORIGINAL d'après la description scientifique, jamais d'après une photo. Pas de dessin pour mosasaurus, spinosaurus, carnotaurus, giganotosaurus (aucune trace vérifiée).
const FICHES = {
  tyrannosaurus: `UNE seule empreinte de pied de type Tyrannosauripus (trace attribuée au T-Rex), vue de dessus : TROIS doigts seulement, LONGS et ÉTROITS, qui partent d'un talon et s'écartent légèrement ; chaque doigt se termine par une griffe POINTUE ; le doigt du milieu (III) est le plus long (environ 0,7 de la longueur totale de l'empreinte), les deux latéraux sont plus courts. AUCUN quatrième doigt, AUCUN hallux (pas de doigt tourné vers l'arrière). Empreinte longue (elle est un peu plus longue que large). Pas de coussinets de chat ou de chien.`,
  stegosaurus: `UNE seule empreinte de pied arrière (pes) de stégosaure (type Stegopodus / Deltapodus), vue de dessus : TROIS doigts COURTS et ARRONDIS, un TALON ALLONGÉ derrière les doigts ; et juste devant, la patte avant (manus) en forme de CROISSANT (demi-lune). Pas de griffes pointues, pas de coussinets de chat.`,
  smilodon: `UNE seule empreinte de patte de félin à dents de sabre (type Felipeda, trace attribuée au Smilodon), vue de dessus : un grand coussin central, QUATRE coussins de doigts arrondis au-dessus ; l'empreinte est un peu plus LARGE que longue (environ 17,6 cm de long pour 19,2 cm de large). AUCUNE marque de griffe (griffes rétractées). Pas de patte de chien.`,
  mammuthus: `UNE seule empreinte de pied de mammouth (comme celle d'un éléphant), vue de dessus : forme RONDE à OVALE, massive, un simple coussin sans doigts ni griffes marqués, contour uni arrondi. Aucun doigt, aucune griffe, aucun coussinet séparé.`,
  triceratops: `UNE seule empreinte de pied arrière (pes) de cératopsien (type Ceratopsipes, trace attribuée à la famille du Tricératops), vue de dessus : pied ROND, QUATRE doigts LARGES et COURTS à bout arrondi côte à côte, le doigt I (au bord) est TRÈS court ; l'empreinte est environ 1,1 à 1,2 fois plus longue que large. Pas de griffes pointues, pas de coussinets de chat.`,
  parasaurolophus: `UNE seule empreinte de pied arrière (pes) d'hadrosaure (type Hadrosauropodus, trace attribuée à la famille du Parasaurolophus), vue de dessus : pied plus LARGE que long, TROIS doigts COURTS et ÉMOUSSÉS (bouts arrondis comme de petits sabots), un TALON BILOBÉ (en deux lobes arrondis). Pas de griffes pointues, pas de coussinets de chat.`,
  diplodocus: `La PAIRE d'empreintes d'un sauropode diplodocoïde (type Parabrontopodus, trace attribuée à la famille du Diplodocus), vue de dessus : le pied arrière (pes) PLUS LONG que large, ovale allongé ; juste devant, la patte avant (manus) en DEMI-LUNE ; la piste est ÉTROITE (les deux empreintes sont proches l'une de l'autre). Pas de doigts de chien ou de chat.`,
  brachiosaurus: `La PAIRE d'empreintes d'un grand sauropode (type Brontopodus, trace attribuée à la famille du Brachiosaure), vue de dessus : le pied arrière (pes) OVALE à larges coussins arrondis ; juste devant, la patte avant (manus) SEMI-CIRCULAIRE, plus petite. Pas de doigts de chien ou de chat, pas de griffes pointues.`,
  ankylosaurus: `UNE seule empreinte de pied arrière (pes) d'ankylosaurien (type Tetrapodosaurus, trace attribuée à la famille de l'Ankylosaure), vue de dessus : QUATRE doigts, le doigt I (au bord) est COURT, les autres doigts plutôt LONGS et MINCES, à bout arrondi. Pas de coussinets de chat.`,
  pteranodon: `La PAIRE d'empreintes d'un ptérosaure marchant à quatre pattes (type Pteraichnus, trace attribuée à la famille du Ptéranodon), vue de dessus : la MAIN (manus) à TROIS doigts allongés et ASYMÉTRIQUES (digitigrade, l'ensemble penché d'un côté) ; le PIED (pes) PLANTIGRADE, de forme sous-triangulaire, à QUATRE doigts ; le pied est placé DERRIÈRE la main. Pas de patte de théropode à trois gros doigts.`,
  velociraptor: `UNE seule empreinte de pied de dromaeosauridé (type Velociraptorichnus, trace attribuée à la famille du Vélociraptor), vue de dessus : DEUX doigts seulement posés au sol, DROITS, avec un talon ; la grande griffe en faucille est relevée en l'air et NE DOIT PAS être dessinée du tout. Pas de troisième doigt au sol.`,
};

const STYLE = `STYLE (identique pour toute la série) : rendu RÉALISTE de qualité muséale, comme une photographie de terrain d'une empreinte fossile réelle. Vue de dessus (plongée verticale), l'empreinte est en CREUX dans une dalle de roche naturelle (grès ou argile durcie), avec un vrai relief, des ombres et une lumière rasante crédibles, une texture de roche naturelle (grain, micro-fissures, légères irrégularités), des bords érodés et une profondeur plausible. L'échelle est crédible : l'empreinte occupe une bonne partie du cadre, centrée, entière. AUCUN texte, AUCUNE règle graduée, AUCUN décor autre que la dalle de roche, aucune main, aucun objet, aucun animal. Image rectangulaire, la dalle remplit tout le cadre.`;

function getFields(id) {
  return JSON.parse(execFileSync('node', [FIELDS, id], { encoding: 'utf8' }));
}

function buildPrompt(d, id) {
  const fiche = FICHES[id];
  if (!fiche) throw new Error(`Pas de fiche de trace vérifiée pour ${id}`);
  const l = [
    `CONTEXTE : image documentaire d'une vraie trace fossile de dinosaure ou de mammifère préhistorique, d'après la description scientifique (dessin original, ne reproduit aucune photo existante).`,
    `RÔLE : paléo-illustrateur réaliste, exactitude paléontologique stricte.`,
    `OBJECTIF : représenter de façon réaliste ${fiche}`,
    `L'ANIMAL : ${d.name} (${d.full}), ${d.taille_m} m de long.`,
    STYLE,
  ];
  if (NOTE) l.push(`CORRECTION IMPÉRATIVE (l'essai précédent était faux sur ce point) : ${NOTE}`);
  return l.join('\n');
}

let first = true;
for (const id of ids) {
  const d = getFields(id);
  const base = id[0].toUpperCase() + id.slice(1);
  const out = `${OUTD}/${base}_trace.png`;
  const prompt = buildPrompt(d, id);
  if (PREVIEW) { console.log(`\n--- [${base}_trace.png]  ---\n${prompt}`); continue; }
  if (!FORCE && existsSync(out)) { console.log(`${id} : déjà là (skip, --force pour refaire)`); continue; }
  if (!first) { console.log(`  (pause ${PAUSE_MS / 1000}s)`); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, PAUSE_MS); }
  first = false;
  console.log(`\n========== ${id} (${d.name}) — TRACE ==========`);
  try {
    process.stdout.write(execFileSync('node', [GEN, prompt, out, '--url', GPTS], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }));
    appendFileSync(OUTD + '/_PROGRESS.tsv', `${new Date().toISOString()}\t${id}\ttrace\t${existsSync(out) ? 'done' : 'missing'}\n`);
  } catch (e) {
    const code = e.status || 1;
    if (code === 5) { console.log('ARRÊT : limite/crédits.'); process.exit(5); }
    console.log(`(échoué code=${code} pour ${base})`);
  }
}
console.log('\nBatch trace terminé :', ids.join(', '));
