// Génère en série les images d'une file de refonte (une ligne = id<TAB>scene[<TAB>note]).
// Une image à la fois, chat neuf, pause entre deux. Écrit dans le staging --out, jamais en prod.
// Usage : node refonte-file.mjs <file.tsv> <dossier-staging> [--pause 90]
import { readFileSync, existsSync, appendFileSync, renameSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const ROOT = 'C:/ProjetsPerso/Claude_Projects/MaxPlay';
const GEN = ROOT + '/.claude/skills/dino-images-lunii/scripts/batch-dino-series.mjs';
const MARINS = new Set(['liopleurodon', 'mosasaurus', 'ophthalmosaurus', 'elasmosaurus', 'shonisaurus', 'ichthyosaurus']);
const [file, out] = process.argv.slice(2);
const pi = process.argv.indexOf('--pause');
const PAUSE = pi > -1 ? Number(process.argv[pi + 1]) : 90;
const refaire = readFileSync(ROOT + '/studio/dino/content/sources/_audit-images-2026-12/a-refaire.tsv', 'utf8');
const journal = out + '/_JOURNAL.tsv';
const lignes = readFileSync(file, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
const sleep = (s) => execFileSync('node', ['-e', `setTimeout(()=>{},${s * 1000})`]);
let n = 0;
for (const l of lignes) {
  const [id, scene, note, essai, ref] = l.split('\t');
  const d = (await import('file:///' + ROOT + '/.claude/skills/dino-images-lunii/scripts/dino-morpho.mjs')).getFields?.(id);
  const base = d ? d.png.replace(/^grok\//, '').replace(/\.(jpg|jpeg|png|webp)$/i, '') : id;
  const hero = `${ROOT}/site/img/dinos/paleoart/${base}.webp`;
  const heroFaux = refaire.includes(`\tpaleoart/${base}.webp\t`);
  const args = [GEN, id, '--only', scene, '--out', out];
  if (MARINS.has(id)) args.push('--marin');
  // Paris : pas de référence jointe, elle impose son angle et sa taille de héros (2026-12-07).
  if ((scene !== 'paris' || ref === 'ref') && existsSync(hero) && !heroFaux) args.push('--ref', hero);
  // Colonne ref = chemin d'image : référence choisie à la main (héros condamné, 2026-12-08).
  else if (ref && ref !== 'ref' && existsSync(ref)) args.push('--ref', ref);
  if (note) args.push('--note', note);
  if (n++) sleep(PAUSE);
  const t0 = Date.now();
  let code = 0;
  try { execFileSync('node', args, { stdio: 'inherit' }); } catch (e) { code = e.status || 1; }
  // Sprite et tête : détourage immédiat (rembg), le validateur juge l'image détourée. Le brut est gardé.
  const png = `${out}/${base}_${scene}.png`;
  // Génération « réussie » sans image (ex. TimeoutError de navigation avalée) : échec explicite.
  // Toute scène : sans PNG neuf (absent, ou plus vieux que ce lancement), c'est un échec, même si le
  // générateur a rendu 0 (2026-12-14 : ECONNREFUSED sur le CDP rendu code=0 pour un hero).
  const attendu = scene === 'hero' ? `${out}/${base}.png` : png;
  if (code === 0 && (!existsSync(attendu) || statSync(attendu).mtimeMs < t0)) code = 8;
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
