// Captures du refus « volcan » (météorite verticale, étapes peintes). node _pont-refus.mjs <dossier sortie> [préfixe]
import pw from 'playwright';
import './_muet.mjs';
const OUT = process.argv[2], PRE = process.argv[3] || 'v2-'; const errs = [];
const b = await pw.chromium.launch({ args: ['--mute-audio'] });
for (const [w, h] of [[780, 330], [640, 300]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); });
  await p.goto('file:///C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/minijeux/dino-mix/arcade/pont-demo.html'); await p.waitForFunction(() => window.__pont && window.__pont.ready);
  const shot = (n) => p.screenshot({ path: `${OUT}/${PRE}${w}-${n}.png` });
  await p.waitForTimeout(500); await shot('1-depart');
  const wrong = await p.evaluate(() => { const P = window.__pont; return P.accepts('haut', P.cur.d) ? 'bas' : 'haut'; });
  const idle = () => p.waitForFunction(() => { const P = window.__pont; return !P.meteor && P.cur && P.cur.path.length === 0 && (P.lost || P.dinos[0].x < 400); }, null, { timeout: 20000 });
  for (let n = 1; n <= 8; n++) {
    await p.evaluate((s) => window.__pont.send(s), wrong);
    if (n === 1) { await p.waitForFunction(() => window.__pont.meteor && window.__pont.meteor.e > 0.6, null, { timeout: 20000 }); await shot('2-chute'); }
    if (n === 8) { await p.waitForFunction(() => window.__pont.meteor && window.__pont.meteor.e > 0.6, null, { timeout: 20000 }); await shot('5a-chute-grosse'); }
    await p.waitForFunction((k) => window.__pont.total >= k, n, { timeout: 20000 });
    if (n === 1) { await p.waitForTimeout(200); await shot('2b-impact'); }
    await idle(); await p.waitForTimeout(800);
    if (n === 4) await shot('3-apres4');
    if (n === 6) await shot('4-apres6');
  }
  await p.waitForTimeout(1500); await shot('5-casse');
  console.log(w, JSON.stringify(await p.evaluate(() => { const P = window.__pont, e = document.getElementById('b-again'), r = e.getBoundingClientRect(); return { lost: P.lost, total: P.total, bouton: !e.hidden, bw: Math.round(r.width), bh: Math.round(r.height), dinoGauche: P.dinos[0].x < 400 }; })));
  await p.click('#b-again'); await p.waitForTimeout(1200); await shot('6-relance');
  console.log(' relance', JSON.stringify(await p.evaluate(() => ({ lost: window.__pont.lost, total: window.__pont.total, n: window.__pont.dinos.length }))));
  await p.close();
}
console.log('erreurs', errs.length ? errs : 'aucune'); await b.close();
