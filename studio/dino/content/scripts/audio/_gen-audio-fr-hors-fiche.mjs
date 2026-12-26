#!/usr/bin/env node
// _gen-audio-fr-hors-fiche.mjs — clips hors fiche FR (dico…) : 1 appel text-to-dialogue (eleven_v3) par clip,
// voix maison directes (pas de STS : le FR est la langue source). Même chaîne que le pipeline EN :
// loudnorm + silence de tête 250 ms (padTete). Source : content/i18n/fr/scripts-hors-fiche/json/_seg-<slug>.json
// (produit par _md2json-hors-fiche.cjs fr). Sortie : site/audio/dinos/fr/<slug>.mp3.
// Ledger : content/i18n/fiches-audio/fr-hors-fiche.json (empreinte du texte ; un clip sain est SKIPPÉ).
//   node _gen-audio-fr-hors-fiche.mjs --hors-fiche=dico-a,dico-b            → simulation
//   node _gen-audio-fr-hors-fiche.mjs --hors-fiche=dico-a,dico-b --pour-de-vrai [--force]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { padTete } from './_pad-tete.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..', '..');
const arg = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const POUR_DE_VRAI = process.argv.includes('--pour-de-vrai');
const FORCE = process.argv.includes('--force');
const SLUGS = arg('hors-fiche', '').split(',').filter(Boolean);
if (!SLUGS.length) { console.error('Usage : --hors-fiche=slug1,slug2 (liste obligatoire) [--pour-de-vrai] [--force]'); process.exit(2); }

const SRC = path.join(RACINE, 'studio/dino/content/i18n/fr/scripts-hors-fiche/json');
const OUT = path.join(RACINE, 'site/audio/dinos/fr');
const LEDGER = path.join(RACINE, 'studio/dino/content/i18n/fiches-audio/fr-hors-fiche.json');
const TMP = path.join(os.tmpdir(), 'maxplay-fr-hors-fiche');
const lireJson = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const empreinte = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
const voiceMap = lireJson(path.join(RACINE, 'studio/narration/personnages/voix-meta/voice-map.json'));
const roles = new Set(Object.values(voiceMap.voices));

fs.mkdirSync(TMP, { recursive: true });
const ledger = fs.existsSync(LEDGER) ? lireJson(LEDGER) : {};
const travaux = [];
let caracteres = 0;
for (const slug of SLUGS) {
  const j = path.join(SRC, `_seg-${slug}.json`);
  if (!fs.existsSync(j)) { console.log(`KO   ${slug} : JSON absent`); continue; }
  const payload = lireJson(j);
  payload.inputs.forEach(i => { if (!roles.has(i.voice_id)) { console.error(`voice_id inconnu : ${i.voice_id}`); process.exit(1); } });
  const texte = payload.inputs.map(i => i.text).join('\n');
  const emp = empreinte(texte);
  const dest = path.join(OUT, `${slug}.mp3`);
  if (!FORCE && ledger[slug] && ledger[slug].empreinte === emp && fs.existsSync(dest)) { console.log(`skip ${slug}`); continue; }
  travaux.push({ slug, payload, emp, dest }); caracteres += texte.length;
}
console.log(`[fr] ${travaux.length} clips à générer · ${caracteres} caractères`);
if (!POUR_DE_VRAI) { console.log('Simulation — relancer avec --pour-de-vrai.'); process.exit(0); }

const s = lireJson(path.join(process.env.USERPROFILE || process.env.HOME, '.claude', 'settings.json'));
const apiKey = s && s.env && s.env.ELEVENLABS_API_KEY;
if (!apiKey || /^\$\{/.test(apiKey)) { console.error('CLE ELEVENLABS INTROUVABLE (settings.json env)'); process.exit(1); }
const dormir = ms => new Promise(r => setTimeout(r, ms));
let ok = 0; const echecs = [];
for (const t of travaux) {
  try {
    const body = { ...t.payload, settings: { stability: 0.4 } };
    let buf;
    for (let essai = 1; ; essai++) {
      const r = await fetch('https://api.elevenlabs.io/v1/text-to-dialogue?output_format=mp3_44100_128', {
        method: 'POST', headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (r.ok) { buf = Buffer.from(await r.arrayBuffer()); break; }
      const txt = (await r.text()).slice(0, 200);
      if (r.status === 402) { console.error(`ARRÊT QUOTA — ${txt}`); fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 2) + '\n'); process.exit(3); }
      if ((r.status === 429 || r.status >= 500) && essai < 3) { await dormir(8000 * essai); continue; }
      throw new Error(`HTTP ${r.status} — ${txt}`);
    }
    const brut = path.join(TMP, `${t.slug}-brut.mp3`);
    fs.writeFileSync(brut, buf);
    execFileSync('ffmpeg', ['-y', '-i', brut, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-codec:a', 'libmp3lame', '-b:a', '128k', t.dest, '-loglevel', 'error']);
    fs.unlinkSync(brut);
    padTete(t.dest);
    const d = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', t.dest], { encoding: 'utf8' }));
    ledger[t.slug] = { empreinte: t.emp, repliques: t.payload.inputs.length, duree_s: Math.round(d * 10) / 10, pipeline: 'text-to-dialogue-v3', language_code: 'fr', date: new Date().toISOString() };
    fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 2) + '\n');
    ok++; console.log(`OK   ${t.slug}.mp3 (${d.toFixed(1)} s)`);
    await dormir(1000);
  } catch (e) { echecs.push(t.slug); console.log(`KO   ${t.slug} — ${e.message}`); }
}
console.log(`\n=== fr : OK=${ok} KO=${echecs.length} ===`);
console.log('Prononciation : node studio/referentiel/prononciation/verif-voix.mjs --mesurer (obligatoire, bloque l\'envoi sinon)');
process.exit(echecs.length ? 1 : 0);
