// mesurer.mjs — transcrit un MP3 (ElevenLabs, payant) pour situer chaque nom, puis mesure sa dernière voyelle.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { RACINE } from './sources.mjs';
import { normaliser } from './regles.mjs';
import { lirePcm, scoreVoyelle, SEUIL_U, SEUIL_OU } from './voyelle.mjs';

const ESSAIS = 3, FINALE = 4;
const abs = (p) => path.resolve(RACINE, p);

export function cle() {
  const s = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude', 'settings.json'), 'utf8'));
  const k = process.env.ELEVENLABS_API_KEY || s?.env?.ELEVENLABS_API_KEY;
  if (!k || k.startsWith('${')) throw new Error('clé ELEVENLABS_API_KEY introuvable');
  return k;
}

export async function transcrire(mp3, k) {
  const leger = path.join(os.tmpdir(), `pron-${process.pid}-${path.basename(mp3)}`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', abs(mp3), '-ac', '1', '-ar', '16000', '-b:a', '32k', leger]);
  const son = new Blob([fs.readFileSync(leger)]);
  fs.unlinkSync(leger);
  for (let essai = 1; ; essai++) {
    try {
      const corps = new FormData();
      for (const [n, v] of [['model_id', 'scribe_v1'], ['language_code', 'fra'], ['timestamps_granularity', 'word'], ['tag_audio_events', 'false']]) corps.append(n, v);
      corps.append('file', son, 'a.mp3');
      const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': k }, body: corps });
      if (!r.ok) throw new Error(`HTTP ${r.status} ${(await r.text()).slice(0, 120)}`);
      return (await r.json()).words.filter((w) => w.type === 'word');
    } catch (e) {
      if (essai >= ESSAIS) throw e;
      await new Promise((ok) => setTimeout(ok, 4000 * essai));
    }
  }
}

const verdict = (mots) => mots.some((m) => m.score !== null && m.score <= SEUIL_OU) ? 'KO'
  : mots.every((m) => m.score !== null && m.score >= SEUIL_U) ? 'OK' : 'DOUTEUX';

/**
 * Associe chaque mot attendu au mot transcrit de même finale, en partant de la fin (le nom entier avant sa racine
 * citée seule). score null = le mot n'a pas été retrouvé dans l'audio.
 */
function mesurer(clip, mots) {
  const pcm = lirePcm(abs(clip.mp3));
  let limite = mots.length;
  const scores = [...clip.mots].reverse().map((mot) => {
    const attendu = normaliser(mot);
    const dernier = (fin) => mots.findLastIndex((w, n) => n < limite && normaliser(w.text).endsWith(fin));
    const memeDebut = () => mots.findLastIndex((w, n) => n < limite && normaliser(w.text).startsWith(attendu.slice(0, 3)) && normaliser(w.text).endsWith('us'));
    // du plus sûr au plus souple : « Deinokérus » pour « Deinocheirus », « Ichtyus » pour « Ichthus »
    const j = [() => dernier(attendu.slice(-FINALE)), () => dernier(attendu.slice(-3)), memeDebut].reduce((n, cherche) => (n >= 0 ? n : cherche()), -1);
    if (j < 0) return { mot, score: null };
    limite = j;
    return { mot, score: scoreVoyelle(pcm, mots[j].start, mots[j].end) };
  });
  return scores.reverse();
}

/** @returns {Promise<{verdict: 'OK'|'DOUTEUX'|'KO', mots: {mot: string, score: number|null}[]}>} */
export async function mesurerClip(clip, k) {
  const mots = mesurer(clip, await transcrire(clip.mp3, k));
  return { verdict: verdict(mots), mots };
}

export const detail = (mots) => mots.map((m) => `${m.mot} ${m.score ?? '?'}`).join(' · ');
