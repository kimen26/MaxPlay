// _capture-mesures-mj30.mjs — liste les mesures que mj-30 (Range-les par taille) DIT,
// en FR et en EN : une phrase par valeur (« 9 mètres 50 ! »), tirée du code du jeu
// lui-même (window.MJ30_MESURES_DITES), pour que la liste des MP3 suive les données
// de l'encyclopédie sans copie à la main.
//
//   node studio/minijeux/tests/_capture-mesures-mj30.mjs <sortie.json>
//
// Navigateur MUET (_muet.mjs, L-180).
import './_muet.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const PAGE = path.resolve(ICI, '../../../site/mj-30.html');
const SORTIE = process.argv[2];
if (!SORTIE) { console.error('usage : node _capture-mesures-mj30.mjs <sortie.json>'); process.exit(1); }

const browser = await chromium.launch();
const fichiers = [];
for (const langue of ['fr', 'en']) {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  await page.goto(`${pathToFileURL(PAGE).href}?lang=${langue}`, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.MJ30_MESURES_DITES === 'function', null, { timeout: 10000 });
  const mesures = await page.evaluate(() => window.MJ30_MESURES_DITES());
  for (const m of mesures) {
    fichiers.push({
      chemin: `sounds/voix/${langue === 'fr' ? '' : langue + '/'}phrases/${m.slug}.mp3`,
      texte: m.texte, langue, role: 'narrateur_h', type: 'nombre',
      pourquoi: 'mj-30 mesure dite après le nom du dino (PY 2026-12-10)',
    });
  }
  await page.close();
}
await browser.close();
fs.writeFileSync(SORTIE, JSON.stringify({ fichiers }, null, 2) + '\n');
console.log(`${fichiers.length} mesures (FR ${fichiers.filter((f) => f.langue === 'fr').length}, EN ${fichiers.filter((f) => f.langue === 'en').length})`);
