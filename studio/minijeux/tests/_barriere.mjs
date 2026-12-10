// Captures de la barrière du pont des dinos : refus (le dino se cogne) et passage (barrière levée), par décor.
// node _barriere.mjs "<url du dossier arcade/>" "<dossier de sortie>"
import pw from 'playwright';
import './_muet.mjs';
const [, , BASE, OUT] = process.argv;
const browser = await pw.chromium.launch(); const errs = [];
const page = await browser.newPage({ viewport: { width: 780, height: 360 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); });
for (let d = 1; d <= 4; d++) {
  await page.goto(BASE + 'pont-demo.html?d=' + d); await page.waitForFunction(() => window.__pont && window.__pont.ready);
  const wrong = await page.evaluate(() => { const P = window.__pont, m = P.dinos[0]; const b = P.accepts('haut', m.d) ? 'bas' : 'haut'; P.send(b); return b; });
  await page.waitForFunction((b) => window.__pont.gate[b].bump > 0, wrong, { timeout: 8000 });
  await page.waitForTimeout(120);
  await page.screenshot({ path: `${OUT}/barriere-d${d}-refus.png` });
  await page.waitForFunction(() => window.__pont.dinos[0].path.length === 0, null, { timeout: 8000 });
  const right = await page.evaluate(() => { const P = window.__pont, m = P.dinos[0]; const b = P.accepts('haut', m.d) ? 'haut' : 'bas'; P.send(b); return b; });
  await page.waitForFunction((b) => window.__pont.gate[b].a >= 1, right, { timeout: 8000 });
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}/barriere-d${d}-passe.png` });
}
console.log('erreurs', errs.length ? errs : 'aucune'); await browser.close();
