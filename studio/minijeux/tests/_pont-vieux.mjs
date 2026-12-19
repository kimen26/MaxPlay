// Les anciens décors (?d=1..4) et le plan dessiné (?plan=1) ne plantent pas avec le refus volcan.
import pw from 'playwright';
import './_muet.mjs';
const b = await pw.chromium.launch({ args: ['--mute-audio'] }); const errs = [];
for (const q of ['?d=1', '?d=4', '?plan=2']) {
  const p = await b.newPage({ viewport: { width: 780, height: 330 } });
  p.on('pageerror', (e) => errs.push(q + ' ' + e)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(q + ' ' + m.text()); });
  await p.goto('file:///C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/minijeux/dino-mix/arcade/pont-demo.html' + q); await p.waitForFunction(() => window.__pont && window.__pont.ready);
  await p.evaluate(() => { const P = window.__pont; P.send(P.accepts('haut', P.cur.d) ? 'bas' : 'haut'); });
  await p.waitForFunction(() => window.__pont.total === 1, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  console.log(q, 'coups', await p.evaluate(() => window.__pont.total)); await p.close();
}
console.log('erreurs', errs.length ? errs : 'aucune'); await b.close();
