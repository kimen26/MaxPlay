// Vérifie les règles du moteur commun sur de vrais MP3 : node _test-moteur.mjs
import { chromium } from 'playwright';
import { writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const page0 = join(dirname(fileURLToPath(import.meta.url)), '_vide-test.html');
writeFileSync(page0, '<!doctype html><body><script src="donnees.js"></script><script src="moteur.js"></script>');
const nav = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
try {
  const p = await nav.newPage();
  await p.goto(pathToFileURL(page0).href);
  const r = await p.evaluate(async () => {
    const L = window.Lecteur, att = ms => new Promise(r => setTimeout(r, ms)), id = () => L.etat().chanson.id, out = {};
    const quand = async f => { for (let i = 0; i < 80 && !f(); i++) await att(50); return !!f(); };
    const parti = () => quand(() => L.etat().joue && L.temps() > 0.05 && L.temps() < 60);
    const fin = async () => { L.aller(9999); await quand(() => L.temps() > 60); await parti(); };
    L.aller(100); await att(400); out['saut avant lecture'] = Math.abs(L.temps() - 100) < 1;
    L.jouer('dino-dinosaures'); out.joue = await parti();
    await fin(); out['fin de liste : repart au début'] = id() === 'les-familles-en-rang' && L.etat().joue;
    L.basculerRepeter(); await fin(); out['répéter : même chanson'] = id() === 'les-familles-en-rang' && L.temps() < 3; L.basculerRepeter();
    L.basculerAleatoire(); const f = L.etat().file; out['aléatoire : 7 uniques, en cours devant'] = new Set(f).size === 7 && f[0] === id();
    L.suivante(); await att(300); out['aléatoire : suit la file'] = id() === f[1]; L.basculerAleatoire();
    L.basculerDansMaListe('dino-dinosaures'); L.basculerDansMaListe('les-dinos-dansent-le-funk');
    L.jouer('dino-dinosaures', 'maliste'); await parti(); await fin(); out['ma liste : enchaîne'] = id() === 'les-dinos-dansent-le-funk';
    L.suivante(); await att(300); out['ma liste : boucle'] = id() === 'dino-dinosaures';
    L.basculerDansMaListe('dino-dinosaures'); L.suivante(); await att(300); out['retirer celle en cours'] = id() === 'les-dinos-dansent-le-funk';
    L.basculerDansMaListe('les-dinos-dansent-le-funk'); out['liste vidée : retour à toutes'] = L.etat().source === 'toutes' && L.etat().file.length === 7;
    L.basculer(); await att(200); out.pause = !L.etat().joue;
    return out;
  });
  console.log(r); process.exitCode = Object.values(r).every(Boolean) ? 0 : 1;
} finally { await nav.close(); rmSync(page0); }
