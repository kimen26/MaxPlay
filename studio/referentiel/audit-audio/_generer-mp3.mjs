#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// _generer-mp3.mjs — ⚠️ APPELLE ElevenLabs text-to-speech (payant)
//
//   node studio/referentiel/audit-audio/_generer-mp3.mjs                # simulation
//   node studio/referentiel/audit-audio/_generer-mp3.mjs --pour-de-vrai
//
// Génère les MP3 que la campagne de correction de l'audit a listés dans
// a-generer.json (un objet par fichier : chemin relatif à site/, texte exact,
// langue, rôle de voix, type, pourquoi, regenerer). Un fichier qui existe déjà
// est sauté, sauf `"regenerer": true` (MP3 dont le texte a changé ou qui
// divergeait : l'ancienne version reste dans l'historique git).
//
// Règles appliquées (site/sounds/_BANQUE-SONS.md, .claude/rules/sons.md) :
// voix résolue par rôle via voice-map.json, modèle eleven_v3, padding 250 ms
// en tête + loudnorm, jamais de prénom de l'enfant dans un texte narré.
// Clé : variable d'environnement ELEVENLABS_API_KEY (jamais écrite nulle part).
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SITE, RACINE, existe, lireJson } from '../lib/socle.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
// --liste <fichier> : rejouer un sous-ensemble (ex. échecs) sans toucher a-generer.json.
const iListe = process.argv.indexOf('--liste');
const LISTE = iListe > 0 ? path.resolve(process.argv[iListe + 1]) : path.join(ICI, 'a-generer.json');
const VOICE_MAP = path.join(RACINE, 'studio', 'narration', 'personnages', 'voix-meta', 'voice-map.json');
const POUR_DE_VRAI = process.argv.includes('--pour-de-vrai');
const PAUSE_MS = 800;
const INTERDITS = /\b(max|doudou|peluche)\b/i;
// Raccourcis de rôle employés par les dossiers de voix du site.
const ALIAS_ROLE = { f: 'narrateur_f', h: 'narrateur_h', narratrice_f: 'narrateur_f', narrateur: 'narrateur_h' };
// Réglages par type : les réactions sont plus vivantes, le reste posé.
const REGLAGES = {
  victoire: { tag: '[excited]', stability: 0.35 },
  encouragement: { tag: '[excited]', stability: 0.35 },
  phoneme: { tag: '', stability: 0.5 },
  nombre: { tag: '', stability: 0.5 },
  defaut: { tag: '[warmly]', stability: 0.4 },
};

function cleApi() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  const s = lireJson(path.join(process.env.USERPROFILE || process.env.HOME, '.claude', 'settings.json'));
  const k = s?.env?.ELEVENLABS_API_KEY;
  if (!k || /^\$\{/.test(k)) throw new Error('ELEVENLABS_API_KEY introuvable.');
  return k;
}

function resoudreVoix(role, map) {
  const cle = ALIAS_ROLE[role] || map._alias?.[role] || role;
  const id = map.voices?.[cle];
  if (!id) throw new Error(`rôle de voix inconnu : ${role}`);
  return id;
}

function valider(item, i) {
  const ou = `a-generer.json[${i}]`;
  if (!/^[\w\-./]+\.mp3$/.test(item.chemin || '')) throw new Error(`${ou} : chemin invalide « ${item.chemin} »`);
  if (!item.texte || !item.texte.trim()) throw new Error(`${ou} : texte vide`);
  if (INTERDITS.test(item.texte)) throw new Error(`${ou} : mot interdit dans « ${item.texte} »`);
  if (!['fr', 'en', 'es', 'pt-br', 'de', 'ru', 'zh', 'ja', 'it'].includes(item.langue)) throw new Error(`${ou} : langue « ${item.langue} »`);
}

async function genererUn(item, voiceId, apiKey) {
  const dest = path.join(SITE, item.chemin);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const brut = `${dest}.brut.mp3`;
  const r = REGLAGES[item.type] || REGLAGES.defaut;
  // Les balises d'intonation ([warmly]…) n'existent qu'en eleven_v3 : les autres modèles les lisent tout haut.
  const v3 = !item.modele || item.modele === 'eleven_v3';
  // `lire` : texte DIT quand il diffère du texte écrit (nombres en toutes lettres : une voix lit mal « 51.7 tons »).
  const source = item.lire || item.texte;
  const brutTexte = v3 ? source : source.replace(/\[[a-z ]+\]\s*/gi, '');
  const texte = r.tag && v3 ? `${r.tag} ${brutTexte}` : brutTexte;
  const rep = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: texte, model_id: item.modele || 'eleven_v3', ...(item.code_langue ? { language_code: item.code_langue } : {}), voice_settings: { stability: r.stability, similarity_boost: 0.8 } }),
  });
  if (!rep.ok) throw new Error(`HTTP ${rep.status} — ${(await rep.text()).slice(0, 160)}`);
  fs.writeFileSync(brut, Buffer.from(await rep.arrayBuffer()));
  try {
    execFileSync('ffmpeg', ['-y', '-i', brut, '-af', 'adelay=250:all=1,loudnorm', '-codec:a', 'libmp3lame', '-b:a', '128k', dest, '-loglevel', 'error']);
  } finally {
    fs.rmSync(brut, { force: true });
  }
  return fs.statSync(dest).size;
}

async function main() {
  if (!existe(LISTE)) throw new Error('a-generer.json absent.');
  const items = lireJson(LISTE).fichiers || [];
  items.forEach(valider);
  const vus = new Map();
  for (const it of items) {
    if (vus.has(it.chemin) && vus.get(it.chemin) !== it.texte) throw new Error(`deux textes pour ${it.chemin}`);
    vus.set(it.chemin, it.texte);
  }
  const uniques = [...new Map(items.map((it) => [it.chemin, it])).values()];
  const aFaire = uniques.filter((it) => it.regenerer || !existe(path.join(SITE, it.chemin)));
  const caracteres = aFaire.reduce((s, it) => s + it.texte.length + 12, 0);
  console.log(`${uniques.length} fichiers listés · ${aFaire.length} à générer · ~${caracteres} caractères`);
  if (!POUR_DE_VRAI) {
    aFaire.forEach((it) => console.log(`  [simulation] ${it.langue} ${it.role} ${it.chemin} ← « ${it.texte.slice(0, 80)} »`));
    console.log('Simulation. Relancer avec --pour-de-vrai pour appeler l’API.');
    return;
  }
  const map = lireJson(VOICE_MAP);
  const apiKey = cleApi();
  const echecs = [];
  let ok = 0;
  for (const it of aFaire) {
    try {
      const taille = await genererUn(it, resoudreVoix(it.role || 'narrateur_h', map), apiKey);
      ok += 1;
      console.log(`OK  ${it.chemin} (${taille} o)`);
    } catch (e) {
      echecs.push(`${it.chemin} : ${e.message}`);
      console.log(`KO  ${it.chemin} — ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, PAUSE_MS));
  }
  console.log(`${ok} générés · ${echecs.length} échecs`);
  if (echecs.length) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
