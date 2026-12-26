// Génère une chanson à partir d'un plan de composition en chunks (inpainting / conditionnement, modèles v2).
// Usage : node studio/chansons/scripts/composer-plan.mjs <plan.json> <sortie.mp3> [model_id]
// Coûte des crédits : GO de Papa Yann d'abord. Le plan vient de construire-plan-calque.mjs.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { exigerPrononciation } from '../../referentiel/prononciation/regles.mjs';

const API_URL = 'https://api.elevenlabs.io/v1/music';
const MODELES = ['music_v2', 'music_v2_5'];
const MODELE_DEFAUT = 'music_v2_5';

function arreter(message) {
  console.error(`composer-plan : ${message}`);
  process.exit(1);
}

const [fichierPlan, sortie, modeleArg] = process.argv.slice(2);
if (!fichierPlan || !sortie) arreter('usage : composer-plan.mjs <plan.json> <sortie.mp3> [model_id]');
if (!existsSync(fichierPlan)) arreter(`plan introuvable : ${fichierPlan}`);
if (existsSync(sortie)) arreter(`la sortie existe déjà, rien n'est écrasé : ${sortie}`);
const cle = process.env.ELEVENLABS_API_KEY;
if (!cle) arreter('variable ELEVENLABS_API_KEY absente');
const modele = modeleArg || MODELE_DEFAUT;
if (!MODELES.includes(modele)) arreter(`modèle inconnu : ${modele}`);

const plan = JSON.parse(readFileSync(fichierPlan, 'utf8'));
try { exigerPrononciation(JSON.stringify(plan)); } catch (e) { arreter(e.message); }
const reponse = await fetch(API_URL, {
  method: 'POST',
  headers: { 'xi-api-key': cle, 'Content-Type': 'application/json' },
  body: JSON.stringify({ composition_plan: plan, model_id: modele }),
});
if (!reponse.ok) arreter(`ElevenLabs a répondu ${reponse.status} : ${await reponse.text()}`);
const audio = Buffer.from(await reponse.arrayBuffer());
writeFileSync(sortie, audio);
console.log(`ok : ${sortie} (${audio.length} octets, ${modele}, song_id=${reponse.headers.get('song-id') ?? '?'})`);
