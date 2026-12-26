#!/usr/bin/env node
// verif-voix.mjs — garde-fou de prononciation : aucun MP3 qui dit un nom en « -us » ne part sans avoir été mesuré.
//   node studio/referentiel/prononciation/verif-voix.mjs --check            gratuit, hors ligne, dans `npm run check`
//   node studio/referentiel/prononciation/verif-voix.mjs --mesurer [mp3…]   transcrit (ElevenLabs, payant) puis mesure
//                                                                           les clips sans mesure à jour, ou ceux listés
//   node studio/referentiel/prononciation/verif-voix.mjs --ecoute <mp3> "Papa Yann AAAA-MM-JJ : …"
//                                                                           note une écoute humaine (seule voie pour une chanson)
//   node studio/referentiel/prononciation/verif-voix.mjs --texte <fichier>  paroles à relire avant de les coller dans ElevenLabs
// Registre : mesures.json, une entrée par MP3, liée au contenu exact du fichier (sha1). MP3 refait = à remesurer.
// `dette` = clip d'avant ce garde-fou, sans mesure franche : rappelé à chaque passage, jamais ajouté à un MP3 neuf.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { RACINE, clipsParles, chansonsPubliees } from './sources.mjs';
import { motsEnUs, fautes, exigerPrononciation } from './regles.mjs';
import { cle, mesurerClip, detail } from './mesurer.mjs';

const REGISTRE = path.join(RACINE, 'studio/referentiel/prononciation/mesures.json');
const PARALLELE = 4;
const registre = fs.existsSync(REGISTRE) ? JSON.parse(fs.readFileSync(REGISTRE, 'utf8')) : {};
const abs = (p) => path.join(RACINE, p);
const sha = (p) => crypto.createHash('sha1').update(fs.readFileSync(abs(p))).digest('hex').slice(0, 16);
const enregistrer = () => {
  const suivis = new Set([...aRisque().map((c) => c.mp3), ...chansonsPubliees()]);
  const garde = Object.entries(registre).filter(([mp3]) => suivis.has(mp3)).sort();
  fs.writeFileSync(REGISTRE, JSON.stringify(Object.fromEntries(garde), null, 1) + '\n');
};
const aRisque = () => clipsParles().map((c) => ({ ...c, mots: motsEnUs(c.texte) })).filter((c) => c.mots.length);
const aJour = (mp3) => registre[mp3] && registre[mp3].sha === sha(mp3);

async function commandeMesurer(liste) {
  const file = aRisque().filter((c) => (liste.length ? liste.includes(c.mp3) : !aJour(c.mp3)));
  const k = cle();
  const ouvrier = async () => {
    for (let c; (c = file.shift());) {
      registre[c.mp3] = { sha: sha(c.mp3), ...(await mesurerClip(c, k)) };
      enregistrer();
      console.log(`${registre[c.mp3].verdict.padEnd(8)} ${c.mp3}  ${detail(registre[c.mp3].mots)}`);
    }
  };
  await Promise.all(Array.from({ length: PARALLELE }, ouvrier));
}

function commandeEcoute(mp3, note) {
  if (!mp3 || !fs.existsSync(abs(mp3)) || !/^Papa Yann \d{4}-\d{2}-\d{2} : \S/.test(note || '')) {
    console.error('usage : --ecoute <mp3> "Papa Yann AAAA-MM-JJ : ce qui a été dit"'); process.exit(2);
  }
  registre[mp3] = { ...(aJour(mp3) ? registre[mp3] : {}), sha: sha(mp3), ecoute: note };
  enregistrer();
}

function commandeTexte(fichier) {
  try { exigerPrononciation(fs.readFileSync(fichier, 'utf8')); } catch (e) { console.error(e.message); process.exit(1); }
  console.log('prononciation : texte OK');
}

function commandeCheck() {
  const manques = [], dettes = [];
  const conseil = (texte) => { const f = fautes(texte); return f.length ? ` (texte à corriger : ${f.map((x) => `${x.mot}, ${x.regle}`).join(' ; ')})` : ''; };
  for (const { mp3, texte } of aRisque()) {
    const r = registre[mp3];
    if (aJour(mp3) && r.dette && !r.ecoute) dettes.push(`${mp3} : ${r.dette}`);
    else if (!aJour(mp3)) manques.push(`${mp3} : ${r ? 'refait depuis la dernière mesure' : 'jamais mesuré'} → --mesurer ${mp3}${conseil(texte)}`);
    else if (!r.ecoute && r.verdict !== 'OK') manques.push(`${mp3} : ${r.verdict} (${detail(r.mots)}) → refaire.mjs <slug>, ou écoute de Papa Yann${conseil(texte)}`);
  }
  for (const mp3 of chansonsPubliees()) {
    const r = aJour(mp3) ? registre[mp3] : {};
    if (r.dette && !r.ecoute) dettes.push(`${mp3} : ${r.dette}`);
    else if (!r.ecoute) manques.push(`${mp3} : chanson publiée sans écoute notée → --ecoute`);
  }
  dettes.forEach((d) => console.log(`  à écouter : ${d}`));
  manques.forEach((m) => console.error(`  ✖ ${m}`));
  console.log(`prononciation : ${aRisque().length} clips à finale « -us », ${chansonsPubliees().length} chansons, ${dettes.length} à écouter, ${manques.length} manque(s)`);
  process.exit(manques.length ? 1 : 0);
}

const [commande, ...reste] = process.argv.slice(2);
if (commande === '--check') commandeCheck();
else if (commande === '--mesurer') await commandeMesurer(reste.map((p) => p.replace(/\\/g, '/')));
else if (commande === '--ecoute') commandeEcoute(...reste);
else if (commande === '--texte') commandeTexte(reste[0]);
else { console.error('usage : --texte <fichier> | --check | --mesurer [mp3…] | --ecoute <mp3> "Papa Yann AAAA-MM-JJ : …"'); process.exit(2); }
