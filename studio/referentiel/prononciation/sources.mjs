// sources.mjs — quels MP3 français portent quel texte : fiches, récits, dico, noms courts, chansons publiées.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const DINO = 'studio/dino/content', AUDIO = 'site/audio/dinos/fr';
const lire = (p) => fs.readFileSync(path.join(RACINE, p), 'utf8');
const existe = (p) => fs.existsSync(path.join(RACINE, p));

function segments(dossier) {
  if (!existe(dossier)) return [];
  return fs.readdirSync(path.join(RACINE, dossier)).filter((f) => /^_seg-.*\.json$/.test(f)).map((f) => ({
    mp3: `${AUDIO}/${f.slice(5, -5)}.mp3`, source: `${dossier}/${f}`,
    texte: JSON.parse(lire(`${dossier}/${f}`)).inputs.map((i) => i.text).join('\n'),
  }));
}

function dicoMarkdown() {
  const source = `${DINO}/scripts-audio/_DICO-RACINES-AUDIO.md`;
  return lire(source).split(/\n---\s*\n/).flatMap((bloc) => {
    const slug = bloc.match(/^\*\*`[^\n]*`(dico-[a-z0-9-]+)`/m);
    if (!slug) return [];
    const texte = bloc.split('\n').filter((l) => /^(narrateur_h|wex)\s*:/i.test(l)).join('\n').replace(/\*/g, '');
    return [{ mp3: `${AUDIO}/${slug[1]}.mp3`, source, texte }];
  });
}

/** Noms courts : le texte retenu est la graphie envoyée à la voix (lexique), sinon le nom affiché. */
function nomsCourts() {
  const lexique = JSON.parse(lire('site/js/gen/lexique-fr.js').match(/LEXIQUE_FR = (\{[\s\S]*?\});/)[1].replace(/,\s*}/, '}'));
  const dossier = `${DINO}/dinos`;
  return fs.readdirSync(path.join(RACINE, dossier)).filter((f) => /^[a-z].*\.json$/.test(f)).map((f) => {
    const nom = JSON.parse(lire(`${dossier}/${f}`)).name || '';
    return { mp3: `${AUDIO}/noms/${f.slice(0, -5)}.mp3`, source: `${dossier}/${f}`, texte: lexique[nom] || nom };
  });
}

/** Clips parlés dont on connaît le texte. Un même MP3 n'est rendu qu'une fois (le JSON envoyé prime sur le markdown). */
export function clipsParles() {
  const vus = new Map();
  for (const c of [...segments(`${DINO}/scripts-audio/fr/V3/json`), ...segments(`${DINO}/sources/recits/json`),
    ...segments(`${DINO}/i18n/fr/scripts-hors-fiche/json`), ...dicoMarkdown(), ...nomsCourts()]) {
    if (!vus.has(c.mp3) && existe(c.mp3)) vus.set(c.mp3, c);
  }
  return [...vus.values()];
}

export function chansonsPubliees() {
  return [...lire('site/musique.html').matchAll(/fichier:\s*'([^']+\.mp3)'/g)].map((m) => `site/sounds/music/chansons/${m[1]}`);
}
