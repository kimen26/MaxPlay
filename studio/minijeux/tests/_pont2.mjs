import pw from 'playwright';
import './_muet.mjs';
const [, , BASE, OUT] = process.argv;
const browser = await pw.chromium.launch(); const errs = [];
const watch = (page) => { page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); }); };
for (const [w, h] of [[780, 330], [640, 300], [1024, 700]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); watch(page);
  await page.goto(BASE + 'pont-demo.html'); await page.waitForFunction(() => window.__pont && window.__pont.ready);
  const r = await page.evaluate(() => { const P = window.__pont; return { secret: P.rule.trait + '=' + P.rule.value + ' (' + P.rule.n + ' dinos)', haut: P.dinos.filter((m) => P.accepts('haut', m.d)).length }; });
  const wrong = await page.evaluate(() => { const P = window.__pont, m = P.dinos[0]; return P.accepts('haut', m.d) ? 'bas' : 'haut'; });
  for (let k = 0; k < 2; k++) { await page.evaluate((b) => window.__pont.send(b), wrong); await page.waitForFunction(() => window.__pont.dinos[0].path.length === 0, null, { timeout: 15000 }); await page.waitForTimeout(100); }
  await page.waitForTimeout(300);
  if (w === 780) await page.screenshot({ path: `${OUT}/pont2-indice.png` });
  for (let i = 0; i < 6; i++) {
    await page.evaluate(() => { const P = window.__pont, m = P.dinos[0]; P.send(P.accepts('haut', m.d) ? 'haut' : 'bas'); });
    await page.waitForFunction((n) => window.__pont.dinos.length === n, 5 - i, { timeout: 15000 });
  }
  await page.waitForTimeout(2500);
  const end = await page.evaluate(() => { const P = window.__pont;
    const inZone = (b) => P.parcs[b].dinos.every((m) => { const z = P.parcs[b].zone; return m.x >= z.x0 - 1 && m.x <= z.x1 + 1 && m.y >= z.y0 - 1 && m.y <= z.y1 + 1; });
    return { haut: P.parcs.haut.dinos.length, bas: P.parcs.bas.dinos.length, hautJuste: P.parcs.haut.dinos.every((m) => P.accepts('haut', m.d)), dansLeurZone: inZone('haut') && inZone('bas'),
      again: !document.getElementById('b-again').hidden, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }; });
  console.log(w, h, JSON.stringify(r), 'fin', JSON.stringify(end));
  if (w === 780) for (let d = 0; d < 4; d++) { await page.evaluate((d) => window.__pont.setDecor(d), d); await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/pont2-decor${d + 1}.png` }); }
  await page.close();
}
{ const page = await browser.newPage(); watch(page);
  await page.goto(BASE + 'pont-demo.html'); await page.waitForFunction(() => window.__pont && window.__pont.ready);
  console.log('2000 troupes :', JSON.stringify(await page.evaluate(() => {
    const P = window.__pont, hist = {}; let bad = 0;
    for (let i = 0; i < 2000; i++) { const n = 2 + (i % 5), list = P.randomTroupe(n), r = P.pickRule(list, ''); const hit = list.filter((d) => P.traitIndex(d, r.trait) === r.value).length;
      if (hit < 1 || hit > n - 1) bad++; if (n === 6) hist[hit] = (hist[hit] || 0) + 1; }
    return { pontInutile: bad, troupesDe6_nbEnHaut: hist }; })));
  await page.close(); }
// paysage : en portrait l'écran « tourne » couvre le jeu
{ const page = await browser.newPage({ viewport: { width: 360, height: 660 } }); watch(page);
  await page.goto(BASE + 'choix-demo.html'); await page.waitForFunction(() => window.__choix && window.__choix.ready);
  console.log('portrait :', await page.evaluate(() => getComputedStyle(document.getElementById('tourne')).display));
  await page.screenshot({ path: `${OUT}/tourne-360.png` }); await page.close(); }
console.log('erreurs', errs.length ? errs : 'aucune'); await browser.close();
