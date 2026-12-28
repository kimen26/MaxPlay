// Usage : node _recette.mjs A   -> captures 360/320/900 + contrôles (débordement, cibles < 48, texte < 16, fonctions)
import { chromium } from 'playwright';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ICI = dirname(fileURLToPath(import.meta.url));
const lettre = process.argv[2];
const fichier = readdirSync(ICI).find(f => f.startsWith(lettre + '-') && f.endsWith('.html'));
const nav = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const erreurs = [];
async function tailles(largeur, hauteur) {
  const p = await nav.newPage({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: 2 });
  p.on('pageerror', e => erreurs.push(largeur + ' : ' + e.message));
  p.on('console', m => m.type() === 'error' && !/ERR_(INTERNET|NAME)/.test(m.text()) && erreurs.push(largeur + ' : ' + m.text()));
  await p.goto(pathToFileURL(join(ICI, fichier)).href);
  await p.waitForTimeout(700);
  const photo = n => p.screenshot({ path: join(ICI, 'captures', `${lettre}-${largeur}-${n}.png`) });
  await photo('1-arret');
  await p.evaluate(() => { Lecteur.jouer('les-dinos-dansent-la-samba'); Lecteur.aller(70); });
  await p.waitForTimeout(1500);
  await photo('2-joue');
  const mesures = await p.evaluate(() => {
    const vus = [...document.querySelectorAll('button,input,a')].filter(n => n.checkVisibility() && n.getBoundingClientRect().width);
    return {
      deborde: document.documentElement.scrollWidth - innerWidth,
      petites: vus.map(n => [n.getAttribute('aria-label') || n.textContent.trim().slice(0, 30), n.getBoundingClientRect()])
        .filter(([, r]) => r.width < 47.5 || r.height < 47.5).map(([t, r]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
      petitsTextes: [...new Set([...document.querySelectorAll('body *')].filter(n => n.checkVisibility() && [...n.childNodes].some(c => c.nodeType === 3 && c.data.trim()) && !['SCRIPT', 'STYLE'].includes(n.tagName) && parseFloat(getComputedStyle(n).fontSize) < 16).map(n => n.textContent.trim().slice(0, 25)))],
      joue: Lecteur.etat().joue, temps: Lecteur.temps(), vers: Lecteur.ligneCourante(),
    };
  });
  console.log(largeur, JSON.stringify(mesures));
  await p.evaluate(() => { Lecteur.basculerAleatoire(); Lecteur.basculerRepeter(); Lecteur.basculerDansMaListe('dino-dinosaures'); Lecteur.basculerDansMaListe('les-familles-en-rang'); Lecteur.jouer('dino-dinosaures', 'maliste'); });
  await p.waitForTimeout(900);
  await photo('3-options-sans-paroles');
  await p.screenshot({ path: join(ICI, 'captures', `${lettre}-${largeur}-4-page.png`), fullPage: true });
  await p.close();
}
await Promise.all([tailles(360, 780), tailles(320, 640), tailles(900, 700)]);
await nav.close();
console.log(erreurs.length ? 'ERREURS\n' + erreurs.join('\n') : 'aucune erreur console');
