// Écrit site/js/gen/musique-data.js : les chansons de la radio, leurs paroles et la minute de chaque vers.
// Les vers viennent de paroles/<slug>.md, les minutes de transcriptions/<slug>.json (scripts/transcrire.mjs).
// Usage : node studio/chansons/scripts/gen-musique-data.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const RACINE = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const CHANSONS = [ // ordre d'affichage : les plus récentes d'abord
  { id: 'les-familles-en-rang', titre: 'Les familles en rang', duree: 261.3, couleur: '#f2a25c' },
  { id: 'the-dinos-dance-the-samba', titre: 'The Dinos Dance the Samba', duree: 240.3, couleur: '#5fb8e8' },
  { id: 'les-dinos-dansent-le-funk', titre: 'Les dinos dansent le funk', duree: 240, couleur: '#c58bea' },
  { id: 'les-dinos-dansent-la-samba', titre: 'Les dinos dansent la samba', duree: 240, couleur: '#6fcf7f' },
  { id: 'ceratopsiens-contre-theropodes', titre: 'Cératopsiens contre théropodes', duree: 120, couleur: '#ffd166' },
  { id: 'la-grande-bataille-des-dinosaures', titre: 'La grande bataille des dinosaures', duree: 195.1, couleur: '#ef6f5e' },
  { id: 'dino-dinosaures', titre: 'Dino-Dinosaures !', duree: 150.1, couleur: '#4fc9b0' },
];
const NON_CHANTES = { // écrits dans la fiche, absents du MP3 publié
  'the-dinos-dance-the-samba': ['Triassic, Jurassic, Cretaceous too,', 'Three dino times, from old to new!'],
};
const AVANCE_S = 0.25; // le vers s'allume juste avant d'être chanté
const TROU = -0.6;
const normaliser = m => m.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const enMots = texte => texte.split(/[\s'’…-]+/).map(normaliser).filter(Boolean);

function lireVers(id) {
  const md = readFileSync(join(RACINE, 'studio/chansons/paroles', id + '.md'), 'utf8');
  const titre = /^## Paroles chantées/m.test(md) ? /^## Paroles chantées.*$/m : /^## Paroles.*$/m;
  const bloc = md.split(titre)[1].split(/^## /m)[0];
  const vers = [];
  let refrain = false, dansSection = false;
  for (const l of bloc.split(/\r?\n/).map(x => x.trim()).filter(Boolean)) {
    if (l.startsWith('[')) { refrain = /chorus|refrain/i.test(l); dansSection = true; }
    else if (dansSection && !(NON_CHANTES[id] || []).includes(l)) vers.push({ texte: l, refrain });
  }
  return vers;
}
function ressemblance(a, b) {
  if (a === b) return 2;
  const ligne = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = ligne[0]; ligne[0] = i;
    for (let j = 1; j <= b.length; j++) { const h = ligne[j]; ligne[j] = Math.min(h + 1, ligne[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1)); diag = h; }
  }
  const r = 1 - ligne[b.length] / Math.max(a.length, b.length);
  return r >= 0.6 ? 2 * r : -1;
}
// Alignement global (Needleman-Wunsch) : chaque mot écrit reçoit l'instant du mot entendu correspondant.
function aligner(ecrits, entendus) {
  const n = ecrits.length, m = entendus.length;
  const s = Array.from({ length: n + 1 }, (_, i) => new Float64Array(m + 1).fill(i * TROU));
  for (let j = 0; j <= m; j++) s[0][j] = j * TROU;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    s[i][j] = Math.max(s[i - 1][j - 1] + ressemblance(ecrits[i - 1], entendus[j - 1].mot), s[i - 1][j] + TROU, s[i][j - 1] + TROU);
  const temps = new Array(n).fill(null);
  for (let i = n, j = m; i > 0 && j > 0;) {
    const r = ressemblance(ecrits[i - 1], entendus[j - 1].mot);
    if (Math.abs(s[i][j] - (s[i - 1][j - 1] + r)) < 1e-9) { if (r > 0) temps[i - 1] = entendus[j - 1].t; i--; j--; }
    else if (Math.abs(s[i][j] - (s[i - 1][j] + TROU)) < 1e-9) i--; else j--;
  }
  return temps;
}
function interpoler(temps, duree) {
  const sur = [[-1, 0], ...temps.map((t, i) => [i, t]).filter(([, t]) => t !== null), [temps.length, duree]];
  return temps.map((t, i) => {
    if (t !== null) return t;
    const k = sur.findIndex(([q]) => q > i), [i0, t0] = sur[k - 1], [i1, t1] = sur[k];
    return t0 + (t1 - t0) * (i - i0) / (i1 - i0);
  });
}
function minuter(c) {
  const vers = lireVers(c.id);
  const { mots } = JSON.parse(readFileSync(join(RACINE, 'studio/chansons/transcriptions', c.id + '.json'), 'utf8'));
  const entendus = mots.flatMap(([m, t]) => enMots(m).map(mot => ({ mot, t })));
  const ecrits = vers.map(v => enMots(v.texte));
  const trouves = aligner(ecrits.flat(), entendus);
  const temps = interpoler(trouves, c.duree);
  let k = 0, perdus = 0;
  const paroles = vers.map((v, i) => {
    const portee = trouves.slice(k, k + ecrits[i].length);
    if (portee.every(t => t === null)) { perdus++; console.log('  estimé :', v.texte); }
    const t = Math.max(0, +(temps[k] - AVANCE_S).toFixed(2));
    k += ecrits[i].length;
    return { t, texte: v.texte, refrain: v.refrain };
  });
  paroles.forEach((p, i) => { if (i && p.t < paroles[i - 1].t) throw new Error(c.id + ' : minutes dans le désordre à « ' + p.texte + ' »'); });
  console.log(c.id, ':', paroles.length, 'vers,', Math.round(trouves.filter(t => t !== null).length / trouves.length * 100) + ' % des mots retrouvés,', perdus, 'vers estimés');
  return paroles;
}
const sortie = CHANSONS.map(c => {
  const src = 'sounds/music/chansons/' + c.id + '.mp3', image = 'img/chansons/' + c.id + '.webp';
  for (const f of [src, image]) if (!existsSync(join(RACINE, 'site', f))) console.warn('MANQUE site/' + f);
  return { ...c, src, image, paroles: minuter(c) };
});
writeFileSync(join(RACINE, 'site/js/gen/musique-data.js'),
  '// Généré par studio/chansons/scripts/gen-musique-data.mjs : ne pas éditer.\nwindow.MUSIQUE_CHANSONS = [\n'
  + sortie.map(c => JSON.stringify(c)).join(',\n') + '\n];\n');
