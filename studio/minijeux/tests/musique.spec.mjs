// musique.spec.mjs — la radio (site/musique.html), sur la vraie page et les vrais MP3.
//   moteur : enchaînement, mélanger, répéter, ma liste, saut ; vue : paroles, liste, tailles.
// Usage : node studio/minijeux/tests/musique.spec.mjs [dossier-captures]
import { chromium } from 'playwright';
import './_muet.mjs';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'site');
const PAGE = pathToFileURL(resolve(SITE, 'musique.html')).href;
const CAPTURES = process.argv[2];
if (CAPTURES) mkdirSync(CAPTURES, { recursive: true });
let fail = 0;
const ok = (nom, cond, detail = '') => { console.log(`  ${cond ? 'PASS' : 'FAIL'}  ${nom}${!cond && detail ? ' — ' + detail : ''}`); if (!cond) fail++; };
const nav = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const erreurs = [];

async function ouvrir(largeur, hauteur, script) {
  const ctx = await nav.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  if (script) await p.addInitScript(script);
  p.on('pageerror', e => erreurs.push(e.message));
  p.on('requestfailed', r => { if (r.url().startsWith('file:') && !/\.mp3/.test(r.url())) erreurs.push('absent : ' + r.url()); });
  await p.goto(PAGE);
  await p.waitForFunction(() => window.Lecteur);
  return p;
}
async function moteur() {
  const p = await ouvrir(360, 780);
  const chansons = await p.evaluate(() => Lecteur.chansons.map(c => ({ src: c.src, image: c.image, vers: c.paroles.length })));
  ok('chaque chanson a son MP3, sa pochette et ses paroles', chansons.every(c => existsSync(resolve(SITE, c.src)) && existsSync(resolve(SITE, c.image)) && c.vers > 10));
  const r = await p.evaluate(async () => {
    const L = window.Lecteur, att = ms => new Promise(f => setTimeout(f, ms)), id = () => L.etat().chanson.id, out = {}, n = L.chansons.length;
    const [A, B] = L.chansons.map(c => c.id), Z = L.chansons[n - 1].id;
    const quand = async f => { for (let i = 0; i < 80 && !f(); i++) await att(50); return !!f(); };
    const parti = () => quand(() => L.etat().joue && L.temps() > 0.05 && L.temps() < 60);
    const fin = async () => { L.aller(9999); await quand(() => L.temps() > 60); await parti(); };
    L.aller(100); await att(400); out['saut avant la première lecture'] = Math.abs(L.temps() - 100) < 1;
    L.jouer(Z); out['une chanson se lance'] = await parti();
    await fin(); out['fin de la dernière : repart à la première'] = id() === A && L.etat().joue;
    L.basculerRepeter(); await fin(); out['répéter : la même recommence'] = id() === A && L.temps() < 3; L.basculerRepeter();
    L.basculerAleatoire(); const f = L.etat().file; out['mélanger : toutes, une seule fois, celle en cours devant'] = new Set(f).size === n && f[0] === id();
    L.suivante(); out['mélanger : suit la file'] = id() === f[1]; L.basculerAleatoire();
    L.basculerDansMaListe(Z); L.basculerDansMaListe(B);
    L.jouer(Z, 'maliste'); await parti(); await fin(); out['ma liste : enchaîne seulement ses chansons'] = id() === B;
    L.suivante(); out['ma liste : boucle'] = id() === Z;
    L.basculerDansMaListe(Z); L.suivante(); out['ma liste : retirer celle en cours'] = id() === B;
    L.basculerDansMaListe(B); out['ma liste vidée : retour à toutes'] = L.etat().source === 'toutes' && L.etat().file.length === n;
    return out;
  });
  Object.entries(r).forEach(([nom, v]) => ok(nom, v));
  await p.context().close();
}
async function ecran(largeur, hauteur, racine) {
  const nom = `${largeur}x${hauteur}${racine ? ' police ' + racine : ''}`;
  const p = await ouvrir(largeur, hauteur, racine && `document.addEventListener('DOMContentLoaded',()=>{document.documentElement.style.fontSize='${racine}px'})`);
  const photo = n => CAPTURES && p.screenshot({ path: resolve(CAPTURES, `${largeur}x${hauteur}${racine ? '-police' + racine : ''}-${n}.png`) });
  const mesurer = async quoi => {
    const m = await p.evaluate(() => {
      const vus = [...document.querySelectorAll('button,input')].filter(n => n.checkVisibility());
      return { deborde: document.documentElement.scrollWidth - innerWidth, haut: document.documentElement.scrollHeight - innerHeight,
        petites: vus.filter(n => { const r = n.getBoundingClientRect(); return r.width < 47.5 || r.height < 47.5; }).map(n => n.id || n.textContent),
        sortent: vus.filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.id || n.textContent) };
    });
    ok(`${nom}, ${quoi} : rien ne déborde, boutons ≥ 48`, m.deborde <= 0 && !m.petites.length && !m.sortent.length, JSON.stringify(m));
    if (!racine && largeur < 640) ok(`${nom}, ${quoi} : tout tient sans défiler`, m.haut <= 0, m.haut + ' px');
  };
  await p.waitForTimeout(600);
  await photo('1-arret'); await mesurer('arrêt');
  await p.click('#lecture');
  await p.waitForFunction(() => Lecteur.etat().joue && Lecteur.temps() > 0.1);
  await p.click('#b-paroles');
  await p.click('.vers >> nth=6');
  await p.waitForFunction(() => Lecteur.ligneCourante() >= 6);
  await p.waitForTimeout(600);
  const vers = await p.evaluate(() => { const b = document.querySelector('.vers[aria-current=true]').getBoundingClientRect(), z = document.getElementById('paroles').getBoundingClientRect(); return b.top >= z.top - 1 && b.bottom <= z.bottom + 1; });
  ok(`${nom} : le vers chanté est visible`, vers);
  await photo('2-paroles'); await mesurer('paroles');
  await p.click('#b-paroles'); await p.click('#b-chansons'); await p.waitForTimeout(300);
  await photo('3-liste'); await mesurer('liste');
  await p.click('.coeur >> nth=1'); await p.click('#o-maliste');
  ok(`${nom} : le cœur range la chanson dans Ma liste`, await p.locator('.rang').count() === 1);
  await p.click('.choix >> nth=0');
  ok(`${nom} : choisir lance et referme`, await p.evaluate(() => document.getElementById('panneau').hidden && Lecteur.etat().source === 'maliste'));
  await p.click('#b-melanger'); await p.click('#b-repeter'); await p.waitForTimeout(500);
  await photo('4-joue');
  await p.evaluate(() => Lecteur.jouer([...Lecteur.chansons].sort((a, b) => b.titre.length - a.titre.length)[0].id));
  await p.waitForTimeout(250);
  await photo('5-titre-long'); await mesurer('titre le plus long');
  await p.click('#lecture');
  ok(`${nom} : pause`, await p.evaluate(() => !Lecteur.etat().joue));
  await p.context().close();
}
try {
  await Promise.all([moteur(), ecran(360, 780), ecran(360, 705), ecran(360, 640), ecran(320, 640), ecran(360, 780, 20), ecran(900, 800)]);
  ok('aucune erreur, aucun fichier absent', !erreurs.length, [...new Set(erreurs)].join(' | '));
} finally { await nav.close(); }
console.log(fail ? `\n✗ musique : ${fail} échec(s)` : '\n✓ musique OK');
process.exit(fail ? 1 : 0);
