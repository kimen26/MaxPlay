// Preuve i18n audio — en ?lang=en, AUCUN fichier de voix française n'est demandé.
// Audit 2026-11 : victory-sounds (réactions « Bravo ! »), say-nombres (« sept »),
// mj-kit (phonèmes « èm ») jouaient des MP3 FR dans un jeu en anglais.
// On lit les REQUÊTES réseau réelles de Chromium (pas le code) + les textes TTS émis.
// Depuis le 2026-12-10 l'anglais a SES voix enregistrées (sounds/{voix,nombres,phonemes}/en/) :
// on vérifie donc que le MP3 anglais est demandé, que le TTS se tait quand il existe, et que
// le TTS de secours dit le bon texte anglais quand il manque (MP3 bloqués par le test).
// Témoin : la même action en ?lang=fr doit, elle, demander des fichiers FR (sinon le
// détecteur serait aveugle et le vert ne prouverait rien).
//
// Usage : node studio/minijeux/tests/i18n-hors-fr.spec.mjs
import { chromium } from 'playwright';
import './_muet.mjs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const SITE = path.resolve(import.meta.dirname, '../../../site');
// Dossiers de voix FRANÇAISE : voix/{f,h,wex,phrases}/, nombres/, phonemes/ (hors sous-dossier de langue :
// nombres/n-7.mp3 est français, nombres/en/n-7.mp3 ne l'est pas)
const FR = /sounds\/(voix\/(f|h|wex|phrases)\/|(nombres|phonemes)\/[^/]+\.mp3)/;

const checks = [];
const ok = (nom, cond, detail = '') => checks.push([!!cond, nom, detail]);

const browser = await chromium.launch({
  args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'],
});

async function ouvrir(jeu, lang, { sansMp3 = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  if (sansMp3) await page.route(/\.mp3(\?|$)/, r => r.abort()); // comme un fichier manquant
  const reqs = [];
  const erreurs = [];
  page.on('request', r => { if (/\.mp3(\?|$)/.test(r.url())) reqs.push(decodeURIComponent(r.url())); });
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(pathToFileURL(path.join(SITE, `${jeu}.html`)).href + `?lang=${lang}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    window.__tts = [];
    if (window.TTS && TTS.speak) {
      const o = TTS.speak.bind(TTS);
      TTS.speak = (t, opts) => { window.__tts.push(String(t)); return o(t, opts); };
    }
  });
  return { page, reqs, erreurs };
}
const laisserPartir = p => p.waitForTimeout(600); // les requêtes média partent après le retour de evaluate
// Appelle chaque étape [méthode, ...arguments] de `objet` en laissant chaque voix démarrer
// avant la suivante (ecart = 0 : rafale, chaque voix coupe la précédente), puis rend les textes TTS émis pendant la série.
async function enchainer(page, objet, etapes, ecart = 350) {
  await page.evaluate(() => { TTS.cancel(); window.__tts.length = 0; });
  await page.evaluate(async ([nom, liste, ms]) => {
    const o = nom === 'SoundPool' ? SoundPool : window[nom];
    for (const [m, ...args] of liste) { o[m](...args); await new Promise(r => setTimeout(r, ms)); }
  }, [objet, etapes, ecart]);
  await laisserPartir(page);
  return page.evaluate(() => window.__tts.slice());
}
const frVus = reqs => reqs.filter(u => FR.test(u));

// ── 1. Réactions vocales (victory-sounds) — mj-14 ────────────────────────────
{
  const en = await ouvrir('mj-14', 'en');
  await en.page.evaluate(async () => {
    const pause = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 8; i++) { SoundPool.voice('positif'); await pause(150); }
    playEndSound(8, 8); // chemin réel de fin de partie (voix à +1,4 s)
    await pause(4000);
  });
  await laisserPartir(en.page);
  const DOUX = ['Oops!', 'Almost!', 'Try again!', 'Not quite!', 'You’re so close!', 'Let’s look again!'];
  const ttsDoux = await enchainer(en.page, 'SoundPool', [['voice', 'doux'], ['voice', 'doux'], ['voice', 'doux']]);
  ok('EN réactions : aucun MP3 de voix FR demandé', frVus(en.reqs).length === 0, frVus(en.reqs).join(' | '));
  ok('EN réactions : les MP3 positifs sont ceux de la langue (sounds/voix/en/)',
    en.reqs.some(u => /sounds\/voix\/en\/(f|h|wex)\/(well-done|awesome|you-did-it|brilliant|way-to-go)\.mp3/.test(u)), en.reqs.join(' | '));
  const mp3Doux = en.reqs.filter(u => /sounds\/voix\/en\/(f|h|wex)\/(oops|almost|try-again|not-quite|youre-close|lets-look-again)\.mp3/.test(u));
  ok('EN réactions : « doux » = MP3 anglais, sans TTS par-dessus', mp3Doux.length === 3 && ttsDoux.length === 0,
    `${mp3Doux.length} MP3 · TTS ${JSON.stringify(ttsDoux)}`);
  ok('EN : aucune erreur JS', en.erreurs.length === 0, en.erreurs.join(' | '));
  await en.page.close();

  const muet = await ouvrir('mj-14', 'en', { sansMp3: true });
  const secours = await enchainer(muet.page, 'SoundPool', [['voice', 'doux']]);
  ok('EN réactions, MP3 absent : « doux » = TTS du même texte anglais', secours.length > 0 && secours.every(t => DOUX.includes(t)), JSON.stringify(secours));
  await muet.page.close();

  const fr = await ouvrir('mj-14', 'fr');
  await fr.page.evaluate(async () => {
    const pause = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 3; i++) { SoundPool.voice('positif'); await pause(150); }
  });
  await laisserPartir(fr.page);
  ok('TÉMOIN FR : le détecteur voit bien des MP3 FR (sinon le vert EN ne prouve rien)',
    frVus(fr.reqs).length > 0, fr.reqs.join(' | '));
  await fr.page.close();
}

// ── 2. Nombres (say-nombres) — mj-49 ─────────────────────────────────────────
{
  const ETAPES = [['say', 7], ['say', 3, { fete: true }], ['say', 25], ['manque', 3], ['faut', 5], ['oeufs', 1], ['oeufs', 4]];
  const en = await ouvrir('mj-49', 'en');
  const ttsMp3 = await enchainer(en.page, 'SayNombres', ETAPES);
  ok('EN nombres : aucun MP3 FR sounds/nombres/ demandé', frVus(en.reqs).length === 0, frVus(en.reqs).join(' | '));
  for (const f of ['n-7', 'n-3', 'n-25', 'you-need-3-more', 'you-need-5-in-all', '1-eggs', '4-eggs'])
    ok(`EN nombres : MP3 anglais ${f}.mp3 demandé`, en.reqs.some(u => u.endsWith(`sounds/nombres/en/${f}.mp3`)), en.reqs.join(' | '));
  ok('EN nombres : le MP3 existe → le TTS se tait', ttsMp3.length === 0, JSON.stringify(ttsMp3));
  await en.page.close();

  // Textes de secours = ce que disent les MP3 (transcriptions-audit.json : « You need five altogether »).
  const muet = await ouvrir('mj-49', 'en', { sansMp3: true });
  const tts = await enchainer(muet.page, 'SayNombres', ETAPES);
  for (const t of ['7', '3', '25', 'You need 3 more!', 'You need 5 altogether!', '1 egg!', '4 eggs!'])
    ok(`EN nombres, MP3 absent : TTS dit « ${t} »`, tts.includes(t), JSON.stringify(tts));
  ok('EN nombres : jamais de mot français (sept, trois, œufs…)', !tts.some(t => /sept|trois|œuf|manque|faut/i.test(t)), JSON.stringify(tts));
  await muet.page.close();

  const fr = await ouvrir('mj-49', 'fr');
  await fr.page.evaluate(() => { SayNombres.say(7); });
  await laisserPartir(fr.page);
  ok('TÉMOIN FR nombres : n-7.mp3 demandé et vu par le détecteur', frVus(fr.reqs).length > 0 && fr.reqs.some(u => /sounds\/nombres\/n-7\.mp3/.test(u)), fr.reqs.join(' | '));
  await fr.page.close();
}

// ── 3. Phonèmes (mj-kit) — mj-50 ─────────────────────────────────────────────
{
  const en = await ouvrir('mj-50', 'en');
  const lettres = await en.page.evaluate(() => Object.keys(MJKit.PHONEMES));
  const ttsMp3 = await enchainer(en.page, 'MJKit', lettres.map(l => ['sayPhoneme', l]));
  ok('EN phonèmes : aucun MP3 FR sounds/phonemes/ demandé', frVus(en.reqs).length === 0, frVus(en.reqs).join(' | '));
  ok('EN phonèmes : MP3 anglais demandés (son-me, son-be), sans TTS par-dessus',
    ['son-me', 'son-be'].every(s => en.reqs.some(u => u.endsWith(`sounds/phonemes/en/${s}.mp3`))) && ttsMp3.length === 0,
    JSON.stringify(ttsMp3));
  await en.page.close();

  const muet = await ouvrir('mj-50', 'en', { sansMp3: true });
  const tts = await enchainer(muet.page, 'MJKit', [['sayPhoneme', 'm'], ['sayPhoneme', 'b'], ['sayPhoneme', 'f'], ['sayPhoneme', 's']]);
  ok('EN phonèmes : TTS en sons anglais (« mmm », « buh »), pas les graphies FR (« èm », « eu »)',
    tts.includes('mmm') && tts.includes('buh') && !tts.some(t => /^(èm|èf|eu|ès)$/.test(t)), JSON.stringify(tts));
  await muet.page.close();

  const fr = await ouvrir('mj-50', 'fr');
  await fr.page.evaluate(() => { MJKit.sayPhoneme('m'); });
  await laisserPartir(fr.page);
  ok('TÉMOIN FR phonèmes : son-me.mp3 demandé et vu par le détecteur', frVus(fr.reqs).length > 0 && fr.reqs.some(u => /sounds\/phonemes\/son-me\.mp3/.test(u)), fr.reqs.join(' | '));
  await fr.page.close();
}

// ── 4. Jeux chargés en EN : consignes (mj-14, mj-48, mj-55) sans MP3 FR ──────
for (const jeu of ['mj-14', 'mj-48', 'mj-55']) {
  const en = await ouvrir(jeu, 'en');
  await en.page.waitForTimeout(1500);
  ok(`EN ${jeu} au chargement : aucun MP3 de voix FR`, frVus(en.reqs).length === 0, frVus(en.reqs).join(' | '));
  ok(`EN ${jeu} : aucune erreur JS`, en.erreurs.length === 0, en.erreurs.join(' | '));
  await en.page.close();
}

// ── 5. Voix COUPÉE avant d'avoir démarré (enfant qui tape vite) : play() rejette en
// AbortError, ce n'est PAS un fichier manquant → la voix robot ne doit pas se rallumer.
// Le repli sur MP3 vraiment absent est prouvé plus haut (sansMp3).
for (const [jeu, objet, etapes] of [
  ['mj-49', 'SayNombres', [['say', 7], ['say', 8], ['manque', 3]]],
  ['mj-49', 'SoundPool', [['phrase', 'compte-encore', 'Compte encore !'], ['voice', 'doux'], ['voiceLine', 'etoile-gagnee', 'Étoile !'], ['phrase', 'cherche-bien', 'Cherche bien !']]],
  ['mj-50', 'MJKit', [['sayPhoneme', 'm'], ['sayPhoneme', 'f'], ['sayPhoneme', 's']]],
]) for (const lang of ['fr', 'en']) {
  const { page, reqs } = await ouvrir(jeu, lang);
  const tts = await enchainer(page, objet, etapes, 0);
  ok(`${lang.toUpperCase()} voix coupées (${objet}) : la voix robot se tait`, tts.length === 0 && reqs.length > 0, JSON.stringify(tts));
  await page.close();
}

await browser.close();
let bad = 0;
for (const [c, n, d] of checks) { if (!c) bad++; console.log(`  ${c ? '\x1b[32mPASS\x1b[0m' : '\x1b[31mFAIL\x1b[0m'}  ${n}${!c && d ? `\n        → ${d}` : ''}`); }
console.log(bad ? `\n✗ ${bad} échec(s)` : `\n✓ i18n-hors-fr OK (${checks.length} contrôles)`);
process.exit(bad ? 1 : 0);
