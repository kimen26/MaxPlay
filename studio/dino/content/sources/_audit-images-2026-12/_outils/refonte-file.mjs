// Génère en série les images d'une file de refonte (une ligne = id<TAB>scene[<TAB>note]).
// Une image à la fois, chat neuf, pause entre deux. Écrit dans le staging --out, jamais en prod.
// Usage : node refonte-file.mjs <file.tsv> <dossier-staging> [--pause 90]
import { readFileSync, existsSync, appendFileSync, renameSync, statSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const ROOT = 'C:/ProjetsPerso/Claude_Projects/MaxPlay';
const SCRIPTS = ROOT + '/.claude/skills/dino-images-lunii/scripts/';
const GEN = SCRIPTS + 'batch-dino-series.mjs';
// Scènes hors série 5 scènes : un générateur propre, un staging propre (2026-12-15).
const COMBAT = new Set(['ennemi', 'proie', 'rival']);
const IMG = ROOT + '/site/img/dinos/';
const STAGING_PROPRE = { coloriage: '_new-coloriage', headshot: '_new-headshots', bebe: '_new-bebes' };
const MARINS = new Set(['liopleurodon', 'mosasaurus', 'ophthalmosaurus', 'elasmosaurus', 'shonisaurus', 'ichthyosaurus']);
const [file, out] = process.argv.slice(2);
const pi = process.argv.indexOf('--pause');
const PAUSE = pi > -1 ? Number(process.argv[pi + 1]) : 90;
const refaire = readFileSync(ROOT + '/studio/dino/content/sources/_audit-images-2026-12/a-refaire.tsv', 'utf8');
const journal = out + '/_JOURNAL.tsv';
const lignes = readFileSync(file, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
const sleep = (s) => execFileSync('node', ['-e', `setTimeout(()=>{},${s * 1000})`]);
// Ligne de commande du générateur de la scène. Renvoie [script, ...arguments].
function construireArgs(id, scene, { base, hero, heroFaux, note, essai, ref, out }) {
  const refManuelle = ref && ref !== 'ref' && existsSync(ref) ? ref : null;
  // Colonne ref = « ref » sur coloriage ou combat : le héros sert de référence d'anatomie (la note de correction est transmise par --note, la référence reste un levier en plus).
  const refAnatomie = refManuelle || (ref === 'ref' && existsSync(hero) && !heroFaux ? hero : null);
  if (COMBAT.has(scene)) {
    // --try unique : le PNG brut ne recouvre pas un ancien essai du staging _new-combats.
    const a = [SCRIPTS + 'batch-dino-combat.mjs', id, scene, '--try', 'refonte' + (essai || 1)];
    if (refAnatomie) a.push('--ref', refAnatomie);
    if (note) a.push('--fix', note);
    return a;
  }
  const noteArgs = note ? ['--note', note] : [];
  if (scene === 'coloriage') return [SCRIPTS + 'batch-dino-coloriage.mjs', id, ...(refAnatomie ? ['--ref', refAnatomie] : []), ...noteArgs];
  if (scene === 'bebe') return [SCRIPTS + 'batch-dino-bebe.mjs', id, ...noteArgs];
  // Ombre chinoise (2026-12-17) : générée dans le staging de la refonte, brute ; convertie plus bas (ombre_seuil.py).
  if (scene === 'ombre') return [SCRIPTS + 'batch-dino-ombre.mjs', id, '--out', out, '--force', ...noteArgs];
  const refHero = (scene !== 'paris' || ref === 'ref') && existsSync(hero) && !heroFaux ? hero : null;
  if (scene === 'headshot') return [SCRIPTS + 'batch-dino-headshot.mjs', id, ...(refHero || refManuelle ? ['--ref', refHero || refManuelle] : []), ...noteArgs];
  const args = [GEN, id, '--only', scene, '--out', out];
  if (MARINS.has(id)) args.push('--marin');
  // Paris : pas de référence jointe, elle impose son angle et sa taille de héros (2026-12-07).
  if (refHero) args.push('--ref', refHero);
  // Colonne ref = chemin d'image : référence choisie à la main (héros condamné, 2026-12-08).
  else if (refManuelle) args.push('--ref', refManuelle);
  if (note) args.push('--note', note);
  return args;
}

// PNG brut produit par un générateur à staging propre, ramené dans le staging de la refonte.
// Renvoie true si une image neuve (postérieure à t0) a été rangée sous <out>/<base>_<scene>.png.
function rapatrier(scene, base, out, t0) {
  let brut = null;
  if (COMBAT.has(scene)) brut = `${IMG}_new-combats/${base}_${scene}_vrefonte${essaiCourant}.png`;
  else if (scene === 'bebe') {
    const dir = IMG + '_new-bebes/';
    const f = readdirSync(dir).filter(x => x.startsWith(base + '_bebe_') && x.endsWith('.png') && statSync(dir + x).mtimeMs >= t0);
    brut = f.length ? dir + f.sort().pop() : null;
  } else if (STAGING_PROPRE[scene]) brut = `${IMG}${STAGING_PROPRE[scene]}/${base}_${scene}.png`;
  if (!brut || !existsSync(brut) || statSync(brut).mtimeMs < t0) return false;
  renameSync(brut, `${out}/${base}_${scene}.png`);
  return true;
}

let n = 0;
let essaiCourant = 1;
for (const l of lignes) {
  const [id, scene, note, essai, ref] = l.split('\t');
  essaiCourant = essai || 1;
  const d = (await import('file:///' + ROOT + '/.claude/skills/dino-images-lunii/scripts/dino-morpho.mjs')).getFields?.(id);
  const base = d ? d.png.replace(/^grok\//, '').replace(/\.(jpg|jpeg|png|webp)$/i, '') : id;
  const hero = `${ROOT}/site/img/dinos/paleoart/${base}.webp`;
  const heroFaux = refaire.includes(`\tpaleoart/${base}.webp\t`);
  const args = construireArgs(id, scene, { base, hero, heroFaux, note, essai, ref, out });
  if (n++) sleep(PAUSE);
  const t0 = Date.now();
  let code = 0;
  try { execFileSync('node', args, { stdio: 'inherit' }); } catch (e) { code = e.status || 1; }
  // Générateurs à staging propre : le PNG est déplacé sous <out>/<Nom>_<scene>.png (absent = code 8 plus bas).
  if (code === 0 && scene !== 'hero' && (COMBAT.has(scene) || STAGING_PROPRE[scene])) rapatrier(scene, base, out, t0);
  // Sprite et tête : détourage immédiat (rembg), le validateur juge l'image détourée. Le brut est gardé.
  const png = `${out}/${base}_${scene}.png`;
  // Génération « réussie » sans image (ex. TimeoutError de navigation avalée) : échec explicite.
  // Toute scène : sans PNG neuf (absent, ou plus vieux que ce lancement), c'est un échec, même si le
  // générateur a rendu 0 (2026-12-14 : ECONNREFUSED sur le CDP rendu code=0 pour un hero).
  const attendu = scene === 'hero' ? `${out}/${base}.png` : png;
  if (code === 0 && (!existsSync(attendu) || statSync(attendu).mtimeMs < t0)) code = 8;
  // Ombre : le brut (noir sur fond clair) devient une silhouette noire sur alpha, 600 px de large (circuit des 69 ombres).
  if (code === 0 && scene === 'ombre' && existsSync(png)) {
    const brut = `${out}/${base}_ombre_brut.png`;
    renameSync(png, brut);
    try { execFileSync('python', [ROOT + '/studio/dino/content/sources/_audit-images-2026-12/_outils/ombre_seuil.py', brut, png], { stdio: 'inherit' }); }
    catch (e) { code = 7; }
  }
  if (code === 0 && (scene === 'sprite' || scene === 'tete') && existsSync(png)) {
    const brut = `${out}/${base}_${scene}_brut.png`;
    renameSync(png, brut);
    try {
      execFileSync('python', [ROOT + '/studio/dino/content/scripts/images-grok/sprite_from_hero.py', brut, png], { stdio: 'inherit' });
      // rembg garde le fond blanc coincé entre épines ou plumes (Amargasaurus, Baryonyx, 2026-12-10).
      execFileSync('python', [ROOT + '/studio/dino/content/sources/_audit-images-2026-12/_outils/nettoyer_fond.py', png], { stdio: 'inherit' });
    }
    catch (e) { code = 7; }
  }
  appendFileSync(journal, `${new Date().toISOString()}\t${id}\t${scene}\t${essai || 1}\t${code}\t${Math.round((Date.now() - t0) / 1000)}s\n`);
  console.log(`@@FIN ${id} ${scene} essai=${essai || 1} code=${code}`);
  if (code === 5) { console.log('@@QUOTA arrêt'); process.exit(5); }
}
console.log('@@FILE TERMINEE');
