// _sonde-bonus-mj24.mjs — vérifie le bonus 3★ de mj-24 (consigne dans une autre langue) :
// les deux MP3 joués (amorce bonus-<pack> + nom du dino dans ce pack) existent, et aucune
// voix robot (speechSynthesis) ne part. Navigateur MUET (L-180).
//   node studio/minijeux/tests/_sonde-bonus-mj24.mjs
import './_muet.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(ICI, '../../../site');
let echecs = 0;
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
for (const langue of ['fr', 'en']) {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  await page.addInitScript(() => {
    localStorage.setItem('golden_stars_mj-24', '2');      // niveau 3★ (deux voies : golden + progression)
    localStorage.setItem('maxplay_progress', JSON.stringify({ games: { 'mj-24': { plays: 2, history: [{ questions: 4, correct: 4 }, { questions: 6, correct: 6 }] } } }));
    localStorage.setItem('golden_openlvl_mj-24', JSON.stringify({ lvl: 2, at: Date.now() }));
    localStorage.setItem('maxplay_regle_vue_mj-24', '1');
    Math.random = () => 0.01;                              // bonus tiré à chaque question
    window.__srcs = []; window.__tts = [];
    const A = window.Audio;
    window.Audio = function (src) { const a = new A(src); window.__srcs.push(String(src)); return a; };
    const speak = window.speechSynthesis.speak.bind(window.speechSynthesis);
    window.speechSynthesis.speak = (u) => { window.__tts.push(u.text); return speak(u); };
  });
  await page.goto(`${pathToFileURL(path.join(SITE, 'mj-24.html')).href}?lang=${langue}`, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  if (await page.locator('#ri-ok').isVisible().catch(() => false)) await page.click('#ri-ok');
  await page.waitForTimeout(6000);
  const { srcs, tts, consigne } = await page.evaluate(() => ({
    srcs: window.__srcs, tts: window.__tts,
    consigne: (document.querySelector('.mj-consigne, #consigne, .consigne') || {}).textContent || '',
  }));
  const bonus = srcs.filter((s) => /bonus-|\/noms\//.test(s));
  const absents = bonus.filter((s) => !fs.existsSync(path.join(SITE, s)));
  const amorce = bonus.find((s) => /bonus-/.test(s));
  const ok = !!amorce && bonus.some((s) => /\/noms\//.test(s)) && absents.length === 0 && tts.length === 0;
  if (!ok) echecs += 1;
  console.log(`${ok ? 'OK ' : 'KO '} ${langue} · consigne « ${consigne.trim()} » · ${bonus.join(' + ')}`
    + (absents.length ? ` · ABSENTS ${absents.join(', ')}` : '') + (tts.length ? ` · VOIX ROBOT ${JSON.stringify(tts)}` : ''));
  await page.close();
}
await browser.close();
process.exitCode = echecs ? 1 : 0;
