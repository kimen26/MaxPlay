#!/usr/bin/env node
// refaire.mjs — refait un MP3 français de dino en 3 prises, mesure chaque prise, garde la mieux prononcée.
//   node studio/referentiel/prononciation/refaire.mjs <slug…>                 simulation (caractères à payer)
//   node studio/referentiel/prononciation/refaire.mjs <slug…> --pour-de-vrai  ex. dico-compso deinocheirus-nom
// N'installe rien si aucune prise n'est OK : changer alors la graphie. Une fiche refaite = recap à refaire (_gen-recaps.sh).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { RACINE, clipsParles } from './sources.mjs';
import { motsEnUs } from './regles.mjs';
import { cle, mesurerClip, detail } from './mesurer.mjs';
import { padTete } from '../../dino/content/scripts/audio/_pad-tete.mjs';

const PRISES = 3, PARALLELE = 3, ESSAIS = 4;
const API = 'https://api.elevenlabs.io/v1/text-to-dialogue?output_format=mp3_44100_128';
const VOIX = JSON.parse(fs.readFileSync(path.join(RACINE, 'studio/narration/personnages/voix-meta/voice-map.json'), 'utf8')).voices;
const slugs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'prises-'));

/** Répliques envoyées : le JSON tel quel, ou les lignes « narrateur_h: / wex: » du dico. */
function repliques(clip) {
  if (clip.source.endsWith('.json')) return JSON.parse(fs.readFileSync(path.join(RACINE, clip.source), 'utf8')).inputs;
  return clip.texte.split('\n').map((l) => l.match(/^(\w+)\s*:\s*(.+)$/)).map(([, role, text]) => ({ voice_id: VOIX[role.toLowerCase()], text }));
}

async function prise(clip, n, k) {
  const mp3 = path.join(TMP, `${path.basename(clip.mp3, '.mp3')}@${n}.mp3`);
  const body = JSON.stringify({ inputs: repliques(clip), model_id: 'eleven_v3', language_code: 'fr', apply_text_normalization: 'auto', settings: { stability: 0.4 } });
  for (let essai = 1; ; essai++) {
    const r = await fetch(API, { method: 'POST', headers: { 'xi-api-key': k, 'Content-Type': 'application/json' }, body });
    if (r.ok) { fs.writeFileSync(mp3, Buffer.from(await r.arrayBuffer())); break; }
    if (essai >= ESSAIS || ![429, 500, 502, 503].includes(r.status)) throw new Error(`HTTP ${r.status} ${(await r.text()).slice(0, 150)}`);
    await new Promise((ok) => setTimeout(ok, 5000 * essai));
  }
  return { mp3, n, ...(await mesurerClip({ ...clip, mp3 }, k)) };
}

const pire = (p) => Math.min(...p.mots.map((m) => m.score ?? -99));

const clips = clipsParles().filter((c) => slugs.includes(path.basename(c.mp3, '.mp3')) && !c.mp3.includes('/noms/')).map((c) => ({ ...c, mots: motsEnUs(c.texte) }));
const inconnus = slugs.filter((s) => !clips.some((c) => path.basename(c.mp3, '.mp3') === s));
if (!clips.length || inconnus.length) { console.error(`slugs inconnus : ${inconnus.join(' ') || '(aucun donné)'}`); process.exit(2); }
console.log(`${clips.length} clips × ${PRISES} prises · ${PRISES * clips.reduce((n, c) => n + c.texte.length, 0)} caractères`);
if (!process.argv.includes('--pour-de-vrai')) process.exit(0);

const k = cle();
const prises = new Map(clips.map((c) => [c, []]));
const file = clips.flatMap((c) => Array.from({ length: PRISES }, (_, i) => [c, i + 1]));
await Promise.all(Array.from({ length: PARALLELE }, async () => {
  for (let t; (t = file.shift());) prises.get(t[0]).push(await prise(...t, k));
}));
let rates = 0;
for (const [clip, liste] of prises) {
  liste.sort((a, b) => pire(b) - pire(a)).forEach((p) => console.log(`  ${p.verdict.padEnd(8)} ${path.basename(p.mp3)}  ${detail(p.mots)}`));
  if (liste[0].verdict !== 'OK') { rates++; console.log(`✖ ${clip.mp3} : aucune prise OK, rien d'installé (${TMP})`); continue; }
  const dest = path.join(RACINE, clip.mp3);
  if (path.basename(dest).startsWith('dico-')) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', liste[0].mp3, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-b:a', '128k', dest]);
  else fs.copyFileSync(liste[0].mp3, dest);
  padTete(dest);
  console.log(`✔ ${clip.mp3}`);
}
process.exit(rates ? 1 : 0);
