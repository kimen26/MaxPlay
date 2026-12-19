import pw from 'playwright';
import './_muet.mjs';
const OUT = process.argv[2];
const browser = await pw.chromium.launch({ args: ['--mute-audio'] }); const errs = [];
for (const [w, h] of [[780, 330], [640, 300]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); });
  await page.goto('file:///C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/minijeux/dino-mix/arcade/pont-demo.html'); await page.waitForFunction(() => window.__pont && window.__pont.ready);
  await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}/${w}-v2-1-depart.png` });
  for (let k = 0; k < 6; k++) {
    const side = await page.evaluate(() => { const P = window.__pont, m = P.cur; return P.accepts('haut', m.d) ? 'haut' : 'bas'; });
    if (!global.seen) global.seen = {};
    const n0 = await page.evaluate(() => window.__pont.dinos.length);
    await page.evaluate((s) => window.__pont.send(s), side);
    if (!global.seen[w + side]) { global.seen[w + side] = 1; await page.waitForTimeout(1000); await page.screenshot({ path: `${OUT}/${w}-v2-2-${side}-en-marche.png` }); }
    await page.waitForFunction((n) => window.__pont.dinos.length === n - 1, n0, { timeout: 15000 });
    if (global.seen[w + 'haut'] && global.seen[w + 'bas']) break;
  }
  await page.waitForTimeout(300);
  // capacité : 18 dinos par zone
  await page.evaluate(() => { const P = window.__pont, L = P.randomTroupe(6); for (let i = 0; i < 18; i++) { const d = L[i % 6]; P.parcs.haut.add(d, 1300, 420); P.parcs.bas.add(d, 1300, 660); } });
  await page.waitForTimeout(4000); await page.screenshot({ path: `${OUT}/${w}-v2-3-arrivees-pleines.png` });
  console.log(w, h, JSON.stringify(await page.evaluate(() => { const P = window.__pont; const f = (b) => P.parcs[b].dinos.map((m) => [Math.round(m.x), Math.round(m.y)]);
    const zh = P.parcs.haut.zone, zb = P.parcs.bas.zone; const ok = (b, z) => P.parcs[b].dinos.every((m) => m.x >= z.x0 - 2 && m.x <= z.x1 + 2 && m.y >= z.y0 - 2 && m.y <= z.y1 + 2);
    return { haut: P.parcs.haut.dinos.length, bas: P.parcs.bas.dinos.length, hautDansZone: ok('haut', zh), basDansZone: ok('bas', zb), restantsDepart: P.dinos.length }; })));
  await page.close();
}
console.log('erreurs', errs.length ? errs : 'aucune'); await browser.close();
