// _capture-regles.mjs — capture le texte EXACT que le panneau règle de chaque
// mini-jeu dit quand on touche « Écoute toutes les règles », en FR et en EN.
// Sert à lister les MP3 regle-mj-XX : le texte du MP3 doit être celui que
// regle-info.js concatène (accroche + étapes + phrase étoile), jamais une copie
// faite à la main.
//
//   node studio/minijeux/tests/_capture-regles.mjs <sortie.json>
//
// Navigateur MUET (_muet.mjs, L-180) : aucune voix réelle.
import './_muet.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(ICI, '../../../site');
const SORTIE = process.argv[2];
if (!SORTIE) { console.error('usage : node _capture-regles.mjs <sortie.json>'); process.exit(1); }

const catalogue = fs.readFileSync(path.join(SITE, 'js/catalog.js'), 'utf8');
const ids = [...catalogue.matchAll(/id:\s*'(mj-[\w]+)'[^\n]*status:\s*'live'/g)].map((m) => m[1]);

// Le texte dit par regle-info.js joint accroche et étapes par « . » : on retire la
// ponctuation doublée (« !. », « . . ») et les symboles que la voix lirait mal.
function nettoyer(txt) {
  return txt
    .replace(/[✓✔✗→↩️➡️]/gu, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.!?,:;])/g, '$1')
    .replace(/([!?…])\s*\./g, '$1')
    .replace(/\.(\s*\.)+/g, '.')
    .replace(/([!?])\s*([!?])/g, '$1')
    .trim()
    .replace(/([^.!?»”])$/, '$1.');
}

const ESPION = () => {
  window.__regles = [];
  const brancher = () => {
    if (!window.SoundPool || window.SoundPool.__espion) return;
    window.SoundPool.__espion = true;
    window.SoundPool.repliCanonique = (slug, txt) => txt;
    const phrase = window.SoundPool.phrase;
    window.SoundPool.phrase = (slug, txt, ...r) => {
      if (/^regle-/.test(slug)) window.__regles.push({ slug, txt });
      return phrase && phrase.call(window.SoundPool, slug, txt, ...r);
    };
  };
  document.addEventListener('DOMContentLoaded', brancher);
  window.addEventListener('load', brancher);
};

const browser = await chromium.launch();
const resultats = [];
const absents = [];
for (const langue of ['fr', 'en']) {
  for (const id of ids) {
    const fichier = path.join(SITE, `${id}.html`);
    if (!fs.existsSync(fichier)) continue;
    const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
    await page.addInitScript(ESPION);
    try {
      await page.goto(`${pathToFileURL(fichier).href}?lang=${langue}`, { waitUntil: 'load' });
      await page.waitForTimeout(600);
      const ok = await page.evaluate(() => {
        const b = document.getElementById('ri-btn-son');
        if (!b) return false;
        b.click();
        return true;
      });
      await page.waitForTimeout(200);
      const r = await page.evaluate(() => window.__regles.slice(-1)[0] || null);
      if (!ok || !r) { absents.push(`${langue} ${id}`); continue; }
      const sous = langue === 'fr' ? '' : `${langue}/`;
      resultats.push({
        chemin: `sounds/voix/${sous}phrases/${r.slug}.mp3`,
        texte: nettoyer(r.txt),
        langue, role: 'narrateur_h', type: 'regle', pourquoi: 'capture automatique du panneau règle', regenerer: true,
      });
    } finally {
      await page.close();
    }
  }
}
await browser.close();
fs.writeFileSync(SORTIE, JSON.stringify(resultats, null, 2) + '\n');
console.log(`${resultats.length} règles capturées · sans panneau : ${absents.join(', ') || 'aucun'}`);
