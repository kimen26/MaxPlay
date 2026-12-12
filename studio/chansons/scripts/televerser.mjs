// Téléverse une chanson existante chez ElevenLabs Music pour l'inpainting (garder sa musique, la conditionner).
// Usage : node studio/chansons/scripts/televerser.mjs <chanson.mp3> <reponse.json>
// Coûte le prix d'une génération : GO de Papa Yann d'abord. Rend song_id + plan de composition music_v2_5 + mots horodatés.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { basename } from 'node:path';

const API_URL = 'https://api.elevenlabs.io/v1/music/upload';
const FORMAT_PLAN = 'music_v2_5';

function arreter(message) {
  console.error(`televerser : ${message}`);
  process.exit(1);
}

const [chanson, sortie] = process.argv.slice(2);
if (!chanson || !sortie) arreter('usage : televerser.mjs <chanson.mp3> <reponse.json>');
if (!existsSync(chanson)) arreter(`chanson introuvable : ${chanson}`);
if (existsSync(sortie)) arreter(`la sortie existe déjà, rien n'est écrasé : ${sortie}`);
const cle = process.env.ELEVENLABS_API_KEY;
if (!cle) arreter('variable ELEVENLABS_API_KEY absente');

const form = new FormData();
form.append('file', new Blob([readFileSync(chanson)], { type: 'audio/mpeg' }), basename(chanson));
form.append('extract_composition_plan', FORMAT_PLAN);
form.append('with_timestamps', 'true');

const reponse = await fetch(API_URL, { method: 'POST', headers: { 'xi-api-key': cle }, body: form });
const corps = await reponse.text();
if (!reponse.ok) arreter(`ElevenLabs a répondu ${reponse.status} : ${corps}`);
writeFileSync(sortie, corps);
const data = JSON.parse(corps);
console.log(`ok : song_id=${data.song_id} -> ${sortie}`);
