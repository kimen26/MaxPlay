// Transcrit les chansons publiées avec la minute de chaque mot (ElevenLabs scribe_v2).
// Usage : node studio/chansons/scripts/transcrire.mjs [slug...]   (défaut : celles sans transcription)
// Sortie : studio/chansons/transcriptions/<slug>.json { texte, mots:[[mot, début, fin]] }
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const RACINE = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const SONS = join(RACINE, 'site/sounds/music/chansons');
const SORTIE = join(RACINE, 'studio/chansons/transcriptions');
const cle = process.env.ELEVENLABS_API_KEY;
if (!cle) throw new Error('ELEVENLABS_API_KEY absente');
const demandes = process.argv.slice(2);
const slugs = demandes.length ? demandes
  : readdirSync(SONS).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).filter(s => !existsSync(join(SORTIE, s + '.json')));
async function transcrire(slug) {
  const form = new FormData();
  form.append('model_id', 'scribe_v2');
  form.append('language_code', slug.startsWith('the-') ? 'en' : 'fr');
  form.append('timestamps_granularity', 'word');
  form.append('file', new Blob([readFileSync(join(SONS, slug + '.mp3'))], { type: 'audio/mpeg' }), slug + '.mp3');
  const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': cle }, body: form });
  if (!r.ok) throw new Error(slug + ' HTTP ' + r.status + ' : ' + await r.text());
  const d = await r.json();
  const mots = d.words.filter(m => m.type === 'word').map(m => [m.text, +m.start.toFixed(2), +m.end.toFixed(2)]);
  writeFileSync(join(SORTIE, slug + '.json'), JSON.stringify({ texte: d.text, mots }) + '\n');
  console.log(slug, mots.length, 'mots');
}
await Promise.all(slugs.map(transcrire));
