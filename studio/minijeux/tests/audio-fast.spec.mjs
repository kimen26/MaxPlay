// audio-fast.spec.mjs — Contrat de site/js/audio-fast.js (sons instantanés iPad).
// Spec AUTONOME (serveur http local, pas file:// : fetch y échoue) :
//   node studio/minijeux/tests/audio-fast.spec.mjs
// Code de sortie ≠ 0 si un cas échoue.
// Si la page ne charge pas encore le module, il est injecté (addInitScript) ;
// sinon la balise <script> de la page est utilisée telle quelle.
import { chromium } from 'playwright';
import './_muet.mjs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, extname, join } from 'node:path';
import { readFileSync, existsSync, statSync } from 'node:fs';

const __dir = dirname(fileURLToPath(import.meta.url));
const SITE = resolve(__dir, '..', '..', '..', 'site');
const MODULE = join(SITE, 'js', 'audio-fast.js');
const PAGE = 'index.html';
const COURT = '/sounds/fx/bulle-pop.mp3';        // 0,76 s
const COURT2 = '/sounds/fx/clochette.mp3';       // 1,2 s
const LONG = '/sounds/music/calme-doux-loop.mp3'; // 50 s

const PASS = '\x1b[32mPASS\x1b[0m', FAIL = '\x1b[31mFAIL\x1b[0m';
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (!cond) fail++;
  console.log(`${cond ? PASS : FAIL}  ${name}${!cond && detail ? '  → ' + detail : ''}`);
};

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.mp3': 'audio/mpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = resolve(SITE, '.' + p);
  if (!f.startsWith(SITE) || !existsSync(f) || !statSync(f).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const htmlInclut = /audio-fast\.js/.test(readFileSync(join(SITE, PAGE), 'utf8'));
console.log(`page ${PAGE} : ${htmlInclut ? 'inclut' : "n'inclut PAS"} audio-fast.js (${htmlInclut ? 'pas d\'injection' : 'injection par init script'})`);

const browser = await chromium.launch();
async function nouvelleSession(extraQuery = '') {
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  if (!htmlInclut) await ctx.addInitScript({ path: MODULE });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(`${BASE}/${PAGE}${extraQuery}`, { waitUntil: 'load' });
  return { ctx, page, errs };
}
const attend = (page, fn, arg, timeout = 5000) =>
  page.waitForFunction(fn, arg, { timeout, polling: 50 }).then(() => true, () => false);

try {
  const { ctx, page, errs } = await nouvelleSession();
  ok('AudioFast présent', await page.evaluate(() => !!window.AudioFast));

  // 1 ── avant tout geste : natif
  const r1 = await page.evaluate((src) => {
    const a = new Audio(src);
    return { natif: a instanceof AudioFast.NativeAudio, ready: AudioFast.isReady(src) };
  }, COURT);
  ok('1. avant geste : new Audio() natif, isReady faux', r1.natif && !r1.ready, JSON.stringify(r1));

  // 2 ── warm
  const r2 = await page.evaluate(async (src) => {
    const [buf] = await AudioFast.warm([src]);
    const a = new Audio(src);
    return { buf: !!buf, ready: AudioFast.isReady(src), natif: a instanceof AudioFast.NativeAudio,
      dur: a.duration, rs: a.readyState, paused: a.paused };
  }, COURT);
  ok('2. warm : isReady vrai', r2.buf && r2.ready, JSON.stringify(r2));
  ok('2. new Audio non natif, duration>0, readyState 4, paused', !r2.natif && r2.dur > 0 && r2.rs === 4 && r2.paused, JSON.stringify(r2));

  // 3 ── lecture après vrai clic
  await page.mouse.click(5, 5);
  await page.waitForTimeout(150);
  const r3 = await page.evaluate((src) => new Promise((resolve) => {
    const a = new Audio(src);
    window.__a = a;
    const ordre = [];
    let onended = false;
    a.addEventListener('play', () => ordre.push('play'));
    a.addEventListener('pause', () => ordre.push('pause'));
    a.addEventListener('ended', () => ordre.push('ended'));
    a.onended = () => { onended = true; };
    let resolu = false, pausedApres = null;
    a.play().then(() => { resolu = true; pausedApres = a.paused; });
    setTimeout(() => resolve({ ordre, onended, resolu, pausedApres, ended: a.ended, paused: a.paused,
      natif: a instanceof AudioFast.NativeAudio }), 2200);
  }), COURT);
  ok('3. play() résout, paused faux pendant', r3.resolu && r3.pausedApres === false, JSON.stringify(r3));
  ok('3. événements play puis pause puis ended', r3.ordre.join() === 'play,pause,ended', r3.ordre.join());
  ok('3. onended appelé, ended vrai, paused vrai', r3.onended && r3.ended && r3.paused, JSON.stringify(r3));

  // 4 ── pause / reprise (son 1,2 s)
  await page.evaluate(async (src) => { await AudioFast.warm([src]); }, COURT2);
  const r4 = await page.evaluate((src) => new Promise((resolve) => {
    const a = new Audio(src), ev = [];
    a.addEventListener('pause', () => ev.push('pause'));
    a.play();
    setTimeout(() => {
      a.pause();
      const t = a.currentTime;
      setTimeout(() => {
        const garde = a.currentTime;
        const res = { ev: ev.slice(), paused: a.paused, t, garde, natif: a instanceof AudioFast.NativeAudio };
        a.play().then(() => setTimeout(() => {
          res.reprise = !a.paused; res.avance = a.currentTime > garde - 0.001;
          a.pause(); resolve(res);
        }, 150));
      }, 150);
    }, 300);
  }), COURT2);
  ok('4. pause : événement pause, paused vrai', !r4.natif && r4.ev[0] === 'pause' && r4.paused, JSON.stringify(r4));
  ok('4. currentTime > 0 conservé en pause', r4.t > 0 && Math.abs(r4.garde - r4.t) < 0.02, JSON.stringify(r4));
  ok('4. play() reprend', r4.reprise === true && r4.avance === true, JSON.stringify(r4));

  // 5 ── volume / muted
  const r5 = await page.evaluate((src) => {
    const a = new Audio(src), out = { natif: a instanceof AudioFast.NativeAudio };
    a.volume = 0.5; out.vol = a.volume;
    try { a.volume = 1.5; out.leve = false; } catch (e) { out.leve = true; out.nom = e.name; }
    out.volApres = a.volume;
    try { a.muted = true; out.muted = a.muted; a.muted = false; out.unmuted = a.muted === false; out.mutedOk = true; }
    catch (e) { out.mutedOk = false; }
    return out;
  }, COURT);
  ok('5. volume 0.5 accepté', !r5.natif && r5.vol === 0.5, JSON.stringify(r5));
  ok('5. volume 1.5 lève une erreur (IndexSizeError), valeur inchangée', r5.leve && r5.nom === 'IndexSizeError' && r5.volApres === 0.5, JSON.stringify(r5));
  ok('5. muted fonctionne sans erreur', r5.mutedOk && r5.muted === true && r5.unmuted, JSON.stringify(r5));

  // 6 ── SoundPool
  if (await page.evaluate(() => !!window.SoundPool)) {
    await page.evaluate(async (src) => { await AudioFast.warm([src]); }, COURT);
    const r6 = await page.evaluate((src) => new Promise((resolve) => {
      const a = SoundPool.file(src, 0.5);
      const pendant = SoundPool.occupe();
      setTimeout(() => resolve({ pendant, apres: SoundPool.occupe(), natif: a instanceof AudioFast.NativeAudio }), 1600);
    }), COURT);
    ok('6. SoundPool.file : son rapide (non natif)', !r6.natif, JSON.stringify(r6));
    ok('6. SoundPool.occupe() vrai pendant, faux après', r6.pendant === true && r6.apres === false, JSON.stringify(r6));
  } else ok('6. window.SoundPool absent de la page', false, `${PAGE} ne charge pas victory-sounds`);

  // 6b ── coupure PENDANT le réveil du contexte (audit audio CRITIQUE-01) : le son ne
  // doit jamais repartir après pause(), et play() résout sans rejeter (pas de TTS de secours).
  const r6b = await page.evaluate(async (src) => {
    await AudioFast.warm([src]);
    await AudioFast.ctx().suspend();
    const a = new Audio(src);
    let joue = false;
    a.addEventListener('play', () => { joue = true; });
    const p = a.play();
    a.pause(); // « une voix à la fois » coupe pendant l'attente
    let issue = 'attente';
    p.then(() => { issue = 'resolu'; }, (e) => { issue = 'rejete:' + (e && e.name); });
    await new Promise((r) => setTimeout(r, 700));
    await AudioFast.ctx().resume();
    return { joue, paused: a.paused, issue, natif: a instanceof AudioFast.NativeAudio };
  }, COURT);
  ok('6b. pause() pendant le réveil : le son ne repart pas, play() résout',
    !r6b.joue && r6b.paused && r6b.issue === 'resolu' && !r6b.natif, JSON.stringify(r6b));

  // 7 ── sons appris
  const cle = `maxplay_audiofast:${PAGE}`;
  await page.waitForTimeout(1300); // anti-rebond d'écriture = 1 s
  const appris = await page.evaluate((k) => localStorage.getItem(k), cle);
  const url = BASE + COURT;
  ok('7. localStorage contient la clé de page avec l\'URL', !!appris && JSON.parse(appris).includes(url), String(appris).slice(0, 200));
  await page.reload({ waitUntil: 'load' });
  const redevient = await attend(page, (u) => window.AudioFast && AudioFast.isReady(u), url, 4000);
  ok('7. après reload, son isReady sans warm explicite (≤ 4 s)', redevient);

  // 9 ── son long
  const r9 = await page.evaluate(async (src) => {
    const [buf] = await AudioFast.warm([src]);
    const a = new Audio(src);
    return { buf, natif: a instanceof AudioFast.NativeAudio, ready: AudioFast.isReady(src) };
  }, LONG);
  ok('9. son long : warm → null, isReady faux, new Audio natif', r9.buf === null && !r9.ready && r9.natif, JSON.stringify(r9));
  const dino = '/audio/dinos/fr/aenocyon-nom.mp3';
  const r9b = await page.evaluate(async (src) => {
    const [buf] = await AudioFast.warm([src]);
    return { buf, natif: new Audio(src) instanceof AudioFast.NativeAudio };
  }, dino);
  ok('9. fiche dino (à plat) jamais décodée si longue (sinon fiche courte tolérée)', r9b.buf === null ? r9b.natif : true, JSON.stringify(r9b));

  ok('aucune erreur JS non interceptée', errs.length === 0, errs.join(' | '));
  await ctx.close();

  // 8 ── ?audiofast=0
  const s8 = await nouvelleSession('?audiofast=0');
  const r8 = await s8.page.evaluate(() => ({ af: typeof window.AudioFast, natif: String(Audio).indexOf('native code') > -1 }));
  ok('8. ?audiofast=0 → AudioFast indéfini, Audio natif', r8.af === 'undefined' && r8.natif, JSON.stringify(r8));
  await s8.ctx.close();
} catch (e) {
  fail++;
  console.log(`${FAIL}  exception spec : ${e.stack || e}`);
} finally {
  await browser.close();
  server.close();
}
console.log(fail ? `\n${fail} échec(s)` : '\nTout est vert');
process.exit(fail ? 1 : 0);
