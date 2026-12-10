// _muet.mjs — tout navigateur de test reste MUET (L-180, 2026-12-06).
//
// Sous Windows, Chromium headless lit speechSynthesis avec les voix SAPI du
// système : le PC parle tout haut pendant les tests. Importer ce module en tête
// de chaque script qui lance un navigateur (`import './_muet.mjs';`) :
//   - ajoute --mute-audio au lancement ;
//   - remplace speechSynthesis.speak par une version silencieuse qui déclenche
//     quand même onstart/onend, pour que les jeux enchaînent normalement.
// Un spec qui espionne déjà speak (titre-jeu) garde son espion : son init script
// passe après celui-ci.
import { chromium } from 'playwright';

const SCRIPT_MUET = () => {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.speak = (u) => {
    setTimeout(() => {
      try { u.onstart && u.onstart(new Event('start')); } catch (e) { /* jeu */ }
      const mots = String(u.text || '').split(/\s+/).filter(Boolean).length;
      setTimeout(() => { try { u.onend && u.onend(new Event('end')); } catch (e) { /* jeu */ } }, Math.min(4000, 150 + mots * 60));
    }, 0);
  };
};

function rendreMuet(browser) {
  const newContext = browser.newContext.bind(browser);
  const newPage = browser.newPage.bind(browser);
  browser.newContext = async (...a) => { const ctx = await newContext(...a); await ctx.addInitScript(SCRIPT_MUET); return ctx; };
  browser.newPage = async (...a) => { const p = await newPage(...a); await p.addInitScript(SCRIPT_MUET); return p; };
  return browser;
}

if (!chromium.__muet) {
  const launch = chromium.launch.bind(chromium);
  chromium.launch = async (opts = {}) => {
    const args = [...(opts.args || [])];
    if (!args.includes('--mute-audio')) args.push('--mute-audio');
    return rendreMuet(await launch({ ...opts, args }));
  };
  chromium.__muet = true;
}
