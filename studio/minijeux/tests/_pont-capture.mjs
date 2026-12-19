// Capture muette du pont des dinos : node _pont-capture.mjs <sortie.png> [largeur] [hauteur] [?query]
import pw from 'playwright';
import './_muet.mjs';
const [, , out, w = '780', h = '330', q = ''] = process.argv;
const b = await pw.chromium.launch({ args: ['--mute-audio'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2 });
await p.goto('file:///C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/minijeux/dino-mix/arcade/pont-demo.html' + q);
await p.waitForFunction(() => window.__pont && window.__pont.ready);
await p.waitForTimeout(500);
console.log('boutons de décor :', await p.evaluate(() => getComputedStyle(document.querySelector('.decors')).display));
await p.screenshot({ path: out });
await b.close();
