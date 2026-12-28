// Écrit donnees.js : les chansons du site + leurs paroles tirées de ../paroles/*.md.
// Le minutage est ESTIMÉ (réparti selon la longueur des vers), pas calé sur le son.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ICI = dirname(fileURLToPath(import.meta.url));
const TETE = '../../../site/img/dinos/sprites/';
const SON = '../../../site/sounds/music/chansons/';
const CHANSONS = [
  ['les-familles-en-rang', 'Les familles en rang', 261.3, 'Triceratops', '#f2a25c'],
  ['the-dinos-dance-the-samba', 'The Dinos Dance the Samba', 240.3, 'Parasaurolophus', '#5fb8e8'],
  ['les-dinos-dansent-le-funk', 'Les dinos dansent le funk', 240, 'Velociraptor', '#c58bea'],
  ['les-dinos-dansent-la-samba', 'Les dinos dansent la samba', 240, 'Stegosaurus', '#6fcf7f'],
  ['ceratopsiens-contre-theropodes', 'Cératopsiens contre théropodes', 120, 'Centrosaurus', '#ffd166'],
  ['la-grande-bataille-des-dinosaures', 'La grande bataille des dinosaures', 195.1, 'Tyrannosaurus', '#ef6f5e'],
  ['dino-dinosaures', 'Dino-Dinosaures !', 150.1, 'Diplodocus', '#4fc9b0'],
];
const AVEC_PAROLES = new Set(['les-dinos-dansent-la-samba', 'the-dinos-dance-the-samba']);
const SILENCE_SECTION = 14; // poids d'une respiration instrumentale, en caractères
const INTRO_S = 6, FIN_S = 4;

function paroles(slug, duree) {
  const md = readFileSync(join(ICI, '../paroles', slug + '.md'), 'utf8');
  const bloc = md.split(/^## (?:Paroles|Lyrics).*$/m)[1].split(/^## /m)[0];
  let poids = 0, refrain = false;
  const lignes = [];
  for (const brut of bloc.split(/\r?\n/)) {
    const l = brut.trim();
    if (!l) continue;
    if (l.startsWith('[')) { refrain = /chorus|refrain/i.test(l); poids += SILENCE_SECTION; continue; }
    lignes.push({ p: poids, texte: l, refrain });
    poids += l.length + 6;
  }
  const k = (duree - INTRO_S - FIN_S) / poids;
  return lignes.map(({ p, texte, refrain }) => ({ t: +(INTRO_S + p * k).toFixed(1), texte, refrain }));
}
const sortie = CHANSONS.map(([id, titre, duree, dino, couleur]) => {
  for (const f of [TETE + dino + '_tete.webp', TETE + dino + '_sprite.webp', SON + id + '.mp3'])
    if (!existsSync(join(ICI, f))) throw new Error('introuvable : ' + f);
  return { id, titre, duree, couleur, src: SON + id + '.mp3', tete: TETE + dino + '_tete.webp',
    corps: TETE + dino + '_sprite.webp', paroles: AVEC_PAROLES.has(id) ? paroles(id, duree) : [] };
});
writeFileSync(join(ICI, 'donnees.js'), '// Généré par _generer-donnees.mjs, ne pas éditer.\nwindow.CHANSONS = ' + JSON.stringify(sortie, null, 1) + ';\n');
console.log(sortie.map(c => c.id + ' : ' + c.paroles.length + ' vers').join('\n'));
