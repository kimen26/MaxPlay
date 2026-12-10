// ─────────────────────────────────────────────────────────────────────────────
// _transcrire-manquants.mjs — ⚠️ APPELLE ElevenLabs speech-to-text (payant, faible coût)
//
//   node studio/referentiel/audit-audio/_transcrire-manquants.mjs              # dry-run : liste
//   node studio/referentiel/audit-audio/_transcrire-manquants.mjs --pour-de-vrai
//
// Transcrit les MP3 de voix du site qu'aucune transcription ne couvre encore
// (catalogue/fr/transcriptions.json), pour que l'audit sache ce que l'enfant
// ENTEND, pas ce que le code suppose. Écrit dans transcriptions-audit.json
// (n'altère jamais le fichier du catalogue). Reprise possible : un fichier déjà
// transcrit n'est pas renvoyé. Les phonèmes sont exclus (un son isolé ne se
// transcrit pas de façon fiable).
// Clé API : variable d'environnement ELEVENLABS_API_KEY (jamais dans un fichier).
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, existe, lireJson } from '../lib/socle.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SORTIE = path.join(ICI, 'transcriptions-audit.json');
const CATALOGUE = path.join(ICI, '..', 'catalogue', 'fr', 'transcriptions.json');
const API = 'https://api.elevenlabs.io/v1/speech-to-text';
const MODELE = 'scribe_v1';

// Dossier sous site/ → code langue ISO 639-3 attendu par scribe.
const DOSSIERS = [
  ['sounds/voix/fr/titres', 'fra'],
  ['sounds/voix/en', 'eng'],
  ['sounds/voix/es', 'spa'],
  ['sounds/voix/it', 'ita'],
  ['sounds/voix/pt-br', 'por'],
  ['sounds/voix/ja', 'jpn'],
  ['sounds/voix/zh', 'zho'],
  ['sounds/voix/f', 'fra'],
  ['sounds/voix/h', 'fra'],
  ['sounds/voix/wex', 'fra'],
  ['sounds/voix/phrases', 'fra'],
  ['sounds/nombres', 'fra'],
];

function lister(dossier) {
  const abs = path.join(SITE, dossier);
  if (!existe(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    const rel = `${dossier}/${e.name}`;
    if (e.isDirectory()) return lister(rel);
    return e.name.endsWith('.mp3') ? [rel] : [];
  });
}

async function transcrire(rel, langue, cle) {
  const form = new FormData();
  form.append('model_id', MODELE);
  form.append('language_code', langue);
  form.append('file', new Blob([fs.readFileSync(path.join(SITE, rel))], { type: 'audio/mpeg' }), path.basename(rel));
  const res = await fetch(API, { method: 'POST', headers: { 'xi-api-key': cle }, body: form });
  if (!res.ok) throw new Error(`HTTP ${res.status} : ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return (data.text ?? '').trim();
}

async function main() {
  const pourDeVrai = process.argv.includes('--pour-de-vrai');
  const dejaCatalogue = existe(CATALOGUE) ? lireJson(CATALOGUE).fichiers || {} : {};
  const sortie = existe(SORTIE) ? lireJson(SORTIE) : { _lire: '', modele: MODELE, fichiers: {} };
  sortie._lire = 'Ce que disent réellement les MP3 de voix non couverts par catalogue/fr/transcriptions.json, transcrit par ElevenLabs speech-to-text. Écrit par _transcrire-manquants.mjs, lu par build-audit.mjs. Pas de verdict : la comparaison au texte attendu se fait dans les constats.';

  const vus = new Set();
  const aFaire = [];
  for (const [dossier, langue] of DOSSIERS) {
    for (const rel of lister(dossier)) {
      if (vus.has(rel)) continue;
      vus.add(rel);
      if (dejaCatalogue[rel] || sortie.fichiers[rel]) continue;
      aFaire.push([rel, langue]);
    }
  }
  console.log(`${aFaire.length} MP3 à transcrire`);
  if (!pourDeVrai) {
    aFaire.forEach(([r, l]) => console.log(`  ${l}  ${r}`));
    console.log('Dry-run. Relancer avec --pour-de-vrai pour appeler l’API.');
    return;
  }
  const cle = process.env.ELEVENLABS_API_KEY;
  if (!cle) throw new Error('ELEVENLABS_API_KEY absente de l’environnement.');
  let ok = 0;
  const echecs = [];
  for (const [rel, langue] of aFaire) {
    try {
      sortie.fichiers[rel] = { langue, transcription: await transcrire(rel, langue, cle), le: new Date().toISOString().slice(0, 10) };
      ok++;
      if (ok % 20 === 0) {
        fs.writeFileSync(SORTIE, JSON.stringify(sortie, null, 2));
        console.log(`  ${ok}/${aFaire.length}`);
      }
    } catch (e) {
      echecs.push(`${rel} : ${e.message}`);
    }
  }
  fs.writeFileSync(SORTIE, JSON.stringify(sortie, null, 2));
  console.log(`${ok} transcrits, ${echecs.length} échecs`);
  echecs.forEach((e) => console.log(`  ✗ ${e}`));
  if (echecs.length) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
