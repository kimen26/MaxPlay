// ----- Les effets peints : fumée, éruption, explosion (planches ChatGPT, decors/effets/) -----
// PY 2026-12-26 sur les ronds dessinés au canvas : « c'est terrible ». Chaque effet est une planche de 6 images peintes
// (3 x 2 cases, pied du dessin au même point : 256, 480 sur 512), jouée une fois avec un fondu d'une image à la suivante.
// at : l'instant (s, temps de jeu) où chaque image est pleinement là ; fin : l'effet a disparu. h : hauteur de la case (× base).
var FX = {
  fumee: { src: '/*IMG:decors/effets/fumee.webp*/', at: [0, 0.1, 0.2, 0.32, 0.65, 0.95], fin: 1.25, h: 1.75 },
  eruption: { src: '/*IMG:decors/effets/eruption.webp*/', at: [0, 0.07, 0.15, 0.28, 0.65, 0.95], fin: 1.35, h: 2.9 },
  explosion: { src: '/*IMG:decors/effets/explosion.webp*/', at: [0, 0.06, 0.14, 0.36, 0.62, 0.88], fin: 1.15, h: 3 }
};
var FX_CASE = 320, FX_PIED = { x: 0.5, y: 480 / 512 };
var effets = [];   // en cours : { k, x, y, e (âge), s (grossissement) }

function loadFx() { return Promise.all(Object.keys(FX).map(function (k) { return loadImg(FX[k].src).then(function (im) {
  // copiée une fois dans un canvas : l'image est décodée au chargement, pas au premier coup de feu (à-coup)
  var cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0); FX[k].img = cv;
}); })); }
function joue(k, x, y, s) { effets.push({ k: k, x: x, y: y, e: 0, s: s || 1 }); }
function stepEffets(dt) { effets = effets.filter(function (f) { f.e += dt; return f.e < FX[f.k].fin; }); }
function drawCase(c, f, i, a) {
  if (a <= 0) return;
  var F = FX[f.k], h = G.base * F.h * f.s;
  c.globalAlpha = Math.min(1, a);
  c.drawImage(F.img, i % 3 * FX_CASE, Math.floor(i / 3) * FX_CASE, FX_CASE, FX_CASE, f.x - h * FX_PIED.x, f.y - h * FX_PIED.y, h, h);
  c.globalAlpha = 1;
}
// La suivante apparaît PAR-DESSUS, puis l'ancienne s'efface : jamais de creux de transparence entre deux images.
function drawEffets(c, sorte) {
  effets.forEach(function (f) {
    if ((f.k === 'explosion') !== (sorte === 'sol')) return;
    var F = FX[f.k], i = 0;
    while (i < 5 && f.e >= F.at[i + 1]) i++;
    var u = i < 5 ? (f.e - F.at[i]) / (F.at[i + 1] - F.at[i]) : (f.e - F.at[5]) / (F.fin - F.at[5]);
    if (i === 5) { drawCase(c, f, 5, 1 - u); return; }
    drawCase(c, f, i, u < 0.5 ? 1 : 2 - 2 * u);
    drawCase(c, f, i + 1, 2 * u);
  });
}
