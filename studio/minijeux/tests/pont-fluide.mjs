// pont-fluide.mjs : le pont fluide de Dinomino (traversee.js + glisser.js), page file:// de pont-demo.html.
// Jeu mis en pause et avancé image par image (__pont.step) : le minutage est du temps de jeu, donc rejouable à l'identique.
// Les glissers sont de vrais touchers (CDP Input.dispatchTouchEvent) en 780x360 et en portrait 360x780 (page couchée).
// Lancer : node pont-fluide.mjs (après python dino-mix/arcade/build_maquette.py dino-mix/arcade/pont.html).
// PONT_CAPTURES=<dossier> : enregistre aussi des captures 780x360 (deviceScaleFactor 2) pour la relecture à l'œil.
import './_muet.mjs';
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const URL = pathToFileURL(resolve(dirname(fileURLToPath(import.meta.url)), '../dino-mix/arcade/pont-demo.html')).href;
const CAP = process.env.PONT_CAPTURES;
const browser = await chromium.launch();
const errs = [];
let fails = 0;
const check = (cond, msg) => { if (!cond) { fails++; console.log('  ECHEC :', msg); } };

// Outils dans la page : avancer le jeu, choisir un dino, attendre le calme.
const OUTILS = () => {
  const P = () => window.__pont;
  window.T = {
    attend: () => P().dinos.filter((m) => m.state === 'attend'),
    // un dino qui attend et que le chemin `b` accepte (good = true) ou refuse (good = false)
    pick: (b, good, skip = []) => P().dinos.find((m) => m.state === 'attend' && !skip.includes(m) && P().accepts(b, m.d) === good),
    until(pred, max = 3000) { let i = 0; while (!pred() && i < max) { P().step(1 / 60); i++; } return i < max; },
    calme: () => P().dinos.every((m) => m.state === 'attend' && !m.back),
    settle() { return window.T.until(window.T.calme); },
    // Envoie un dino et suit sa route : x doit croître strictement à chaque pas, en marche comme en traversée
    trace(b, good) {
      const p = P(), m = window.T.pick(b, good);
      if (!m || !p.send(b, m)) return { err: 'pas de dino ou refus' };
      const bad = []; let prev = null, i = 0, n = 0;
      while (i++ < 1500) {
        const imp0 = p.impacts.length, tot0 = p.total;
        p.step(1 / 60);
        if (m.state === 'approche' || m.state === 'traverse') { if (prev !== null && !(m.x > prev)) bad.push([prev, m.x, m.state]); prev = m.x; n++; continue; }
        const imp = p.impacts[p.impacts.length - 1];
        return { bad, n, end: m.state, meme: p.impacts.length === imp0 + 1 && p.total === tot0 + 1, imp, arrive: p.parcs[b].dinos.some((q) => q.d === m.d) };
      }
      return { err: 'jamais fini' };
    },
  };
};

async function open(w, h, { n = 0, touch = false, dpr = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.addInitScript(OUTILS);
  // pas de vrai plein écran en test : il redimensionne la page au beau milieu d'un geste (le resize est testé à part, exprès)
  await page.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.reject(new Error('plein écran coupé en test')); });
  let url = URL;
  if (n) {
    await page.goto(URL); await page.waitForFunction(() => window.__pont && window.__pont.ready);
    url += '#t=' + await page.evaluate((k) => window.__pont.randomTroupe(k).map((d) => [d.head, d.body, d.feet, d.color].join('.')).join(','), n);
    await page.goto('about:blank');
  }
  await page.goto(url); await page.waitForFunction(() => window.__pont && window.__pont.ready);
  await page.evaluate(() => window.__pont.pause(true));
  return { page, ctx, cdp: touch ? await ctx.newCDPSession(page) : null };
}
const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const shot = async (page, nom) => { if (CAP) { await frames(page); await page.screenshot({ path: `${CAP}/${nom}.png` }); } };
const scenario = async (nom, f) => { if (process.env.ONLY && !nom.includes(process.env.ONLY)) return; console.log(nom); try { await f(); } catch (e) { fails++; console.log('  EXCEPTION :', e.message); } };

// Toucher au doigt (CDP) : points = [{x, y, id}]
const touch = (cdp, type, pts = []) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p) => ({ x: p.x, y: p.y, id: p.id || 0 })) });
const lerp = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
// Positions utiles en pixels d'écran : le milieu du i-ème dino qui attend, le doigt « posé sur la zone b », un point du ciel
const geo = (page, i, b) => page.evaluate(([i, b]) => {
  const p = window.__pont, m = i === 'bon' ? window.T.pick(b, true) : window.T.attend()[i], z = p.zones().find((q) => q.b === b), s = p.measure().s;
  return { a: p.toScreen(m.x, m.y - p.measure().H * 0.4), zone: p.toScreen(z.cx, z.cy + 20 / s), ciel: p.toScreen(700, 150), z: z, idx: p.dinos.indexOf(m) };
}, [i, b]);
async function glisse(page, cdp, from, to, pas = 6, id = 0) {
  for (let k = 1; k <= pas; k++) { await touch(cdp, 'touchMove', [{ ...lerp(from, to, k / pas), id }]); await frames(page); await page.evaluate(() => window.__pont.step(1 / 30)); }
}
const etat = (page, idx) => page.evaluate((i) => { const m = window.__pont.dinos[i]; return m && { state: m.state, bridge: m.bridge, back: m.back }; }, idx);

// 1. Traversée : x croît à chaque pas, bon et mauvais chemin, haut et bas ; impact devant lui ; fumée identique avant 0,33 s
await scenario('traversée continue', async () => {
  const { page, ctx } = await open(780, 360, { n: 15 });
  for (const [b, good] of [['haut', false], ['bas', false], ['haut', true], ['bas', true]]) {
    const r = await page.evaluate(([b, g]) => { const t = window.T.trace(b, g); window.T.settle(); return t; }, [b, good]);
    const nom = `${b} ${good ? 'bon' : 'mauvais'}`;
    check(!r.err && r.n > 20, `${nom} : trace (${JSON.stringify(r.err)})`);
    check(r.bad && r.bad.length === 0, `${nom} : x non croissant ${JSON.stringify(r.bad && r.bad[0])}`);
    if (good) check(r.arrive, `${nom} : arrivé sur sa rive`);
    else {
      check(r.end === 'projete' && r.meme, `${nom} : projeté et compté dans la même image (${r.end})`);
      check(r.imp && r.imp.dx > 0 && r.imp.dx <= 1.2 * r.imp.base, `${nom} : impact devant lui (${r.imp && (r.imp.dx / r.imp.base).toFixed(2)} base)`);
    }
  }
  // fumée seule, sans tremblement, avant 0,33 s que le chemin soit bon ou mauvais
  const f = await page.evaluate(() => {
    const p = window.__pont, out = [];
    for (const [b, good] of [['haut', true], ['haut', false]]) {
      const m = window.T.pick(b, good); if (!m) continue;
      p.send(b, m); window.T.until(() => m.state === 'traverse' && m.clock >= 0.2);
      out.push({ c: m.clock, f: p.effets.join(), tr: p.tremble() }); window.T.settle();
    }
    return out;
  });
  check(f.length === 2 && f.every((o) => o.f === 'fumee' && o.tr === 0), `fumée avant 0,33 s : ${JSON.stringify(f)}`);
  await ctx.close();
});

// 1 bis. La météorite tombe au milieu de la brèche peinte, et à la 8e erreur c'est le chemin touché qui casse
await scenario('la cassure est sous la météorite', async () => {
  for (const [w, h] of [[780, 360], [640, 300], [1024, 768]]) for (const b of ['haut', 'bas']) {
    const { page, ctx } = await open(w, h, { n: 15 });
    const r = await page.evaluate((b) => {
      const p = window.__pont; let g = 0;
      while (!p.lost && g++ < 30000) { const m = p.dinos.find((d) => d.state === 'attend' && !p.accepts(b, d.d)); if (m && !p.meteors.length) p.send(b, m); p.step(1 / 60); }
      return { n: p.impacts.length, ecart: Math.max(...p.impacts.map((i) => Math.abs(i.x - p.casse[b]))), brise: p.brise };
    }, b);
    check(r.n === 8 && r.ecart < 1 && r.brise === b, `${w}x${h} ${b} : impact sur la brèche ${JSON.stringify(r)}`);
    await ctx.close();
  }
});

// 2. Plusieurs dinos : un par chemin, la réserve, le refus du 3e, le double envoi
await scenario('plusieurs dinos', async () => {
  const { page, ctx } = await open(780, 360, { n: 15 });
  const r = await page.evaluate(() => {
    const p = window.__pont, T = window.T, o = {};
    const a = T.pick('haut', true), b = T.pick('bas', true);
    o.deux = p.send('haut', a) && p.send('bas', b);
    o.double = p.send('haut', a) || p.send('bas', a);
    let both = false;
    for (let i = 0; i < 40; i++) { p.step(1 / 60); if (['approche', 'traverse'].includes(a.state) && ['approche', 'traverse'].includes(b.state)) both = true; }
    o.both = both; T.settle();
    o.arrives = p.parcs.haut.dinos.length === 1 && p.parcs.bas.dinos.length === 1;
    // réserve : trois dinos sur le même chemin
    const br = p.dinos.filter((m) => p.accepts('haut', m.d)).length >= 3 ? 'haut' : 'bas';
    const A = T.pick(br, true), B = T.pick(br, true, [A]), C = T.pick(br, true, [A, B]);
    o.a = p.send(br, A); o.b = p.send(br, B); o.bEtat = B.state; o.c = p.send(br, C); o.cEtat = C.state;
    T.until(() => B.state === 'approche'); o.bPart = B.state === 'approche' && A.clock >= 0.33 * A.k - 0.02;
    o.c2 = p.send(br, C); o.c2Etat = C.state;
    T.settle(); o.tous = [A, B, C].every((m) => p.parcs[br].dinos.some((q) => q.d === m.d));
    return o;
  });
  check(r.deux && !r.double, `deux envois (un par chemin) ${r.deux}, double envoi refusé ${!r.double}`);
  check(r.both && r.arrives, `deux dinos en même temps puis arrivés (${r.both}, ${r.arrives})`);
  check(r.a && r.b && r.bEtat === 'reserve', `le 2e du même chemin attend en réserve (${r.bEtat})`);
  check(!r.c && r.cEtat === 'attend', `le 3e est refusé (${r.c}, ${r.cEtat})`);
  check(r.bPart && r.c2 && r.c2Etat === 'reserve' && r.tous, `la réserve part seule à la réponse, le 3e prend la suivante (${JSON.stringify(r)})`);
  await ctx.close();
});

// 3. Troupe de 15 jouée jusqu'à la victoire, sans doublon ; bouton prêt à la fin ; aucune minuterie fantôme après un redémarrage
await scenario('victoire à 15', async () => {
  const { page, ctx } = await open(780, 360, { n: 15 });
  const jouer = () => { const p = window.__pont, T = window.T; let g = 0; while (p.dinos.length && g++ < 9000) { const m = T.attend()[0]; if (m) for (const b of ['haut', 'bas']) if (p.accepts(b, m.d) && p.send(b, m)) break; p.step(1 / 60); } };
  await page.evaluate(jouer);
  const r = await page.evaluate(() => { const p = window.__pont, ks = [...p.parcs.haut.dinos, ...p.parcs.bas.dinos].map((m) => [m.d.head, m.d.body, m.d.feet, m.d.color].join('.'));
    return { n: ks.length, uniq: new Set(ks).size, juste: p.parcs.haut.dinos.every((m) => p.accepts('haut', m.d)) && p.parcs.bas.dinos.every((m) => p.accepts('bas', m.d)), total: p.total, caché: document.getElementById('b-again').hidden }; });
  check(r.n === 15 && r.uniq === 15 && r.juste && r.total === 0, `15 arrivés sans doublon, chacun sur son chemin : ${JSON.stringify(r)}`);
  check(r.caché, 'le bouton « encore » ne vient pas avant 1,2 s');
  await page.evaluate(() => window.T.until(() => !document.getElementById('b-again').hidden, 200));
  check(await page.evaluate(() => !document.getElementById('b-again').hidden), 'le bouton « encore » apparaît après la victoire');
  // redémarrage pendant qu'une minuterie de victoire court : rien ne doit réapparaître
  await page.evaluate(() => document.getElementById('b-again').click());
  await page.evaluate(jouer);   // nouvelle partie jouée jusqu'au bout : la minuterie de victoire court
  await page.evaluate(() => { document.getElementById('b-again').click(); for (let i = 0; i < 300; i++) window.__pont.step(1 / 60); });
  const fant = await page.evaluate(() => ({ cache: document.getElementById('b-again').hidden, dinos: window.__pont.dinos.length, tot: window.__pont.total }));
  check(fant.cache && fant.dinos === 15 && fant.tot === 0, `pas de bouton fantôme après redémarrage : ${JSON.stringify(fant)}`);
  await ctx.close();
});

// 4. Huit erreurs : perdu une seule fois, avec un autre dino en route (bon : il finit ; mauvais : annulé, rentre), puis relance propre
for (const autre of ['bon', 'mauvais']) await scenario(`huit erreurs, l'autre dino est ${autre}`, async () => {
  const { page, ctx } = await open(780, 360, { n: 15 });
  const r = await page.evaluate((autre) => {
    const p = window.__pont, T = window.T, o = {};
    while (p.total < 7) { const m = T.attend()[0], b = p.accepts('haut', m.d) ? 'bas' : 'haut'; p.send(b, m); T.until(() => p.dinos.every((d) => d.state === 'attend')); }
    const A = T.pick('bas', false);   // un dino du haut, envoyé en bas : la 8e erreur
    p.send('bas', A); T.until(() => A.state === 'traverse' && A.clock > 0.3, 300);
    const B = autre === 'bon' ? T.pick('haut', true, [A]) : T.pick('haut', false, [A]);
    p.send('haut', B); let flips = 0, was = false;
    for (let i = 0; i < 4000; i++) { p.step(1 / 60); if (p.lost && !was) { flips++; o.autreEtat = B.state; o.meteors = p.meteors.length; } was = p.lost; if (!document.getElementById('b-again').hidden) break; }
    o.flips = flips; o.total = p.total; o.bouton = !document.getElementById('b-again').hidden;
    o.finit = p.parcs.haut.dinos.some((q) => q.d === B.d); o.rentre = B.state === 'attend';
    o.calme = p.dinos.filter((m) => m.state === 'attend').length + p.parcs.haut.dinos.length + p.parcs.bas.dinos.length;
    document.getElementById('b-again').click();
    for (let i = 0; i < 300; i++) p.step(1 / 60);
    o.rep = { total: p.total, lost: p.lost, attend: p.dinos.every((m) => m.state === 'attend'), n: p.dinos.length, cache: document.getElementById('b-again').hidden, meteors: p.meteors.length };
    const x = T.attend()[0]; o.repart = p.send(p.accepts('haut', x.d) ? 'haut' : 'bas', x);
    return o;
  }, autre);
  check(r.flips === 1 && r.total === 8 && r.meteors === 0, `perdu une seule fois, 8 erreurs, aucune météorite en vol : ${JSON.stringify({ f: r.flips, t: r.total, m: r.meteors })}`);
  if (autre === 'bon') check(r.autreEtat === 'traverse' && r.finit, `le dino accepté finit sa traversée (${r.autreEtat}, arrivé ${r.finit})`);
  else check(r.autreEtat === 'rentre' && r.rentre, `l'autre dino rentre, sans être compté (${r.autreEtat}, ${r.rentre})`);
  check(r.bouton && r.calme === 15, `le bouton vient quand tout est calme (${r.bouton}, ${r.calme})`);
  check(r.rep && r.rep.total === 0 && !r.rep.lost && r.rep.attend && r.rep.n === 15 && r.rep.cache && r.rep.meteors === 0 && r.repart, `relance propre : ${JSON.stringify(r.rep)} repart ${r.repart}`);
  await ctx.close();
});

// 5. Glisser au doigt vers chaque zone, en paysage et en portrait ; lâcher hors zone ; annulation ; second doigt
for (const [w, h, nom] of [[780, 360, 'paysage 780x360'], [360, 780, 'portrait 360x780']]) await scenario(`glisser ${nom}`, async () => {
  const { page, ctx, cdp } = await open(w, h, { touch: true });
  for (const b of ['haut', 'bas']) {
    const g = await geo(page, 0, b);
    await touch(cdp, 'touchStart', [{ ...g.a }]); await frames(page);
    check((await etat(page, g.idx)).state === 'attend', `${b} : doigt posé, pas encore porté`);
    await glisse(page, cdp, g.a, g.ciel, 3);
    const ciel = await page.evaluate(() => window.__pont.geste);
    check(ciel && ciel.drag && ciel.over === null && (await etat(page, g.idx)).state === 'porte', `${b} : porté hors zone (${JSON.stringify(ciel)})`);
    await glisse(page, cdp, g.ciel, g.zone, 5);
    const sur = await page.evaluate(() => window.__pont.geste);
    check(sur && sur.over === b, `${b} : sur la zone (${JSON.stringify(sur)})`);
    await page.evaluate(() => { for (let i = 0; i < 12; i++) window.__pont.step(1 / 60); });
    if (nom.startsWith('paysage')) await shot(page, `glisser-${b}`);
    await touch(cdp, 'touchEnd'); await frames(page);
    const e = await etat(page, g.idx);
    check(['approche', 'reserve'].includes(e.state) && e.bridge === b, `${b} : lâché dans la zone, il part (${JSON.stringify(e)})`);
    await page.evaluate(() => window.T.until(() => window.T.calme() && window.__pont.dinos.every((m) => m.state === 'attend'), 4000));
  }
  // lâcher hors zone : il rentre à sa place, sans erreur comptée
  const g = await geo(page, 0, 'haut'), tot = await page.evaluate(() => window.__pont.total);
  await touch(cdp, 'touchStart', [{ ...g.a }]); await glisse(page, cdp, g.a, g.ciel, 5); await touch(cdp, 'touchEnd'); await frames(page);
  const out = await etat(page, g.idx);
  check(out.state === 'attend' && out.back, `lâché hors zone : il rentre en trottinant (${JSON.stringify(out)})`);
  await page.evaluate(() => window.T.settle());
  check((await page.evaluate(() => window.__pont.total)) === tot && (await page.evaluate((i) => { const m = window.__pont.dinos[i]; return m.state === 'attend' && !m.back; }, g.idx)), 'rentré à sa place, aucune erreur');
  // touchCancel : il rentre, rien n'est envoyé
  await touch(cdp, 'touchStart', [{ ...g.a }]); await glisse(page, cdp, g.a, g.zone, 5); await touch(cdp, 'touchCancel'); await frames(page);
  const ca = await etat(page, g.idx);
  check(ca.state === 'attend' && ca.back && (await page.evaluate(() => window.__pont.geste)) === null, `touchCancel : il rentre (${JSON.stringify(ca)})`);
  await page.evaluate(() => window.T.settle());
  // second doigt : ignoré, un seul dino part
  const g2 = await page.evaluate(() => { const p = window.__pont, H = p.measure().H, m = window.T.attend()[3]; return p.toScreen(m.x, m.y - H * 0.4); });
  await touch(cdp, 'touchStart', [{ ...g.a, id: 0 }]); await touch(cdp, 'touchStart', [{ ...g.a, id: 0 }, { ...g2, id: 1 }]); await frames(page);
  for (let k = 1; k <= 5; k++) { await touch(cdp, 'touchMove', [{ ...lerp(g.a, g.zone, k / 5), id: 0 }, { ...lerp(g2, g.ciel, k / 5), id: 1 }]); await frames(page); await page.evaluate(() => window.__pont.step(1 / 30)); }
  await touch(cdp, 'touchEnd', [{ ...g.zone, id: 1 }]); await touch(cdp, 'touchEnd'); await frames(page);
  const parti = await page.evaluate(() => window.__pont.dinos.filter((m) => m.state !== 'attend').length);
  check(parti === 1, `second doigt ignoré : un seul dino part (${parti})`);
  await ctx.close();
});

// 6. Redimensionnement en plein glisser (le dino reste porté) et en pleine traversée (il garde sa place) ; toucher simple conservé
await scenario('resize et toucher simple', async () => {
  const { page, ctx, cdp } = await open(780, 360, { touch: true });
  const g = await geo(page, 'bon', 'bas');
  await touch(cdp, 'touchStart', [{ ...g.a }]); await glisse(page, cdp, g.a, g.zone, 4);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 700, height: 330, deviceScaleFactor: 1, mobile: false });   // pas setViewportSize : le premier toucher passe en plein écran
  await page.waitForTimeout(150); await frames(page);
  await page.evaluate(() => window.__pont.step(1 / 60));
  check((await etat(page, g.idx)).state === 'porte', 'resize en plein glisser : le dino reste porté');
  const zone = await page.evaluate(() => { const p = window.__pont, z = p.zones().find((q) => q.b === 'bas'); return p.toScreen(z.cx, z.cy + 20 / p.measure().s); });
  await glisse(page, cdp, g.zone, zone, 3); await touch(cdp, 'touchEnd'); await frames(page);
  const e = await etat(page, g.idx);
  check(['approche', 'reserve'].includes(e.state) && e.bridge === 'bas', `après resize, déposé dans la zone : il part (${JSON.stringify(e)})`);
  // en pleine traversée
  const av = await page.evaluate((i) => { const p = window.__pont, m = p.dinos[i]; window.T.until(() => m.state === 'traverse' && m.clock > 0.5); return { x: m.x, y: m.y, b: m.bridge, st: m.state }; }, g.idx);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 640, height: 300, deviceScaleFactor: 1, mobile: false });   // pas setViewportSize : le premier toucher passe en plein écran
  await page.waitForTimeout(150); await frames(page);
  const ap = await page.evaluate((i) => { const m = window.__pont.dinos[i]; return { x: m.x, y: m.y, b: m.bridge, st: m.state }; }, g.idx);
  check(ap.st === 'traverse' && ap.b === av.b && Math.abs(ap.x - av.x) < 0.01 && Math.abs(ap.y - av.y) < 0.01, `resize en pleine traversée : même place (${JSON.stringify(av)} -> ${JSON.stringify(ap)})`);
  await page.evaluate(() => window.T.settle());
  check(await page.evaluate((i) => window.__pont.parcs.bas.dinos.length + window.__pont.parcs.haut.dinos.length === 1, g.idx), 'il arrive quand même');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 780, height: 360, deviceScaleFactor: 1, mobile: false });   // pas setViewportSize : le premier toucher passe en plein écran
  await page.waitForTimeout(150);
  // toucher simple : toucher un dino le choisit ; toucher un chemin envoie le dino en tête
  const t = await page.evaluate(() => { const p = window.__pont, H = p.measure().H, as = window.T.attend(), z = p.zones().find((q) => q.b === 'haut'), vu = (m) => Math.min(...as.filter((o) => o !== m).map((o) => Math.hypot(o.x - m.x, o.y - m.y))),
    m = as.reduce((u, v) => (vu(v) > vu(u) ? v : u));   // le dino le plus isolé : le doigt ne peut pas en prendre un autre
    return { d: p.toScreen(m.x, m.y - H * 0.4), ch: p.toScreen(z.cx + 200, z.cy), idx: p.dinos.indexOf(m) }; });
  await touch(cdp, 'touchStart', [{ ...t.d }]); await frames(page); await touch(cdp, 'touchEnd'); await frames(page);
  const tc = await page.evaluate((i) => { const p = window.__pont; return { cur: p.dinos.indexOf(p.cur), idx: i, st: p.dinos[i].state, n: p.dinos.map((m) => m.state).join() }; }, t.idx);
  check(tc.cur === tc.idx && tc.st === 'attend', `toucher un dino : il devient le dino en tête ${JSON.stringify(tc)}`);
  await touch(cdp, 'touchStart', [{ ...t.ch }]); await touch(cdp, 'touchEnd'); await frames(page);
  const env = await etat(page, t.idx);
  check(['approche', 'reserve'].includes(env.state) && env.bridge === 'haut', `toucher un chemin : le dino en tête part (${JSON.stringify(env)})`);
  await ctx.close();
});

// 7. Captures pour l'œil (seulement avec PONT_CAPTURES)
if (CAP) await scenario('captures', async () => {
  const { page, ctx } = await open(780, 360, { dpr: 2 });
  const aller = (c) => page.evaluate((c) => { window.T.until(() => { const m = window.__pont.dinos.find((d) => d.state === 'traverse'); return m && m.clock >= c; }, 600); }, c);
  await page.evaluate(() => { const p = window.__pont, m = window.T.pick('haut', false); p.send('haut', m); });
  await aller(0.28); await shot(page, 'fumee'); await aller(0.5); await shot(page, 'crachat'); await aller(1.05); await shot(page, 'chute');
  await page.evaluate(() => window.T.until(() => window.__pont.impacts.length > 0, 600)); await page.evaluate(() => window.__pont.step(1 / 20)); await shot(page, 'impact');
  await page.evaluate(() => window.T.settle());
  await page.evaluate(() => { const p = window.__pont; p.send('haut', window.T.pick('haut', true)); p.send('bas', window.T.pick('bas', false)); });
  await aller(0.95); await shot(page, 'deux-dinos');
  await ctx.close();
});

await browser.close();
console.log('erreurs console :', errs.length ? errs : 'aucune');
if (errs.length) fails++;
console.log(fails ? `ROUGE : ${fails} échec(s)` : 'VERT');
process.exit(fails ? 1 : 0);
