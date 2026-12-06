// ----- Couleur des dinos (arcade Dinomino, D-044) -----
// 8 couleurs, autant que de têtes et de corps. Toutes sont des teintes (le vert aussi, plus pastel que le dessin). Elles ne changent que les pixels
// verts : ventre crème, joues, trait brun et accessoires gardent leur couleur. Copie teintée de chaque pièce faite
// à la première demande, puis gardée.
var COLORS = [
  // vert herbe-sapin et bleu roi pastel (PY 2026-12-05) : vert plus franc que le dessin, le bleu s'écarte du turquoise
  { id: 'vert', name: 'vert', swatch: '#36a840', hue: 125, sat: 1.0, val: 0.88 },
  { id: 'bleu', name: 'bleu', swatch: '#5774d6', hue: 225, sat: 0.95, val: 1.02 },
  { id: 'rose', name: 'rose', swatch: '#f07cb4', hue: 330, sat: 1.1 },
  { id: 'jaune', name: 'jaune', swatch: '#f5c518', hue: 46, sat: 1.5, val: 1.08 },
  { id: 'violet', name: 'violet', swatch: '#9a6bd6', hue: 272, sat: 1.1 },
  { id: 'orange', name: 'orange', swatch: '#f28c28', hue: 27, sat: 1.5 },
  { id: 'rouge', name: 'rouge', swatch: '#e0443e', hue: 2, sat: 1.6, val: 0.98 },
  // turquoise revenu (PY 2026-12-05 : le gris « fait triste ») ; le bleu roi le laisse à 50° de teinte
  { id: 'turquoise', name: 'turquoise', swatch: '#40c7be', hue: 176, sat: 1.0, val: 1.0 }
];

function rgb2hsv(r, g, b) {
  var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx / 255];
}
function hsv2rgb(h, s, v) {
  var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, i = Math.floor(h / 60) % 6;
  return [([c, x, 0, 0, x, c][i] + m) * 255, ([x, c, c, x, 0, 0][i] + m) * 255, ([0, 0, x, c, c, x][i] + m) * 255];
}
// Le vert du dino. Mesuré sur les pièces (2026-12-03) : vert franc 62-175° ; bord vert-crème 55-62° ; bord
// vert-trait olive 46-55° assombri. Le ventre crème (40-50°, très clair, peu saturé) n'est jamais pris : sans
// ces deux bords, chaque contour gardait un liseré vert (retour PY).
function isGreen(q) {
  var h = q[0], s = q[1], v = q[2];
  if (s < 0.12 || v < 0.06) return false;
  return (h >= 62 && h <= 175) || (h >= 55 && h < 62 && s > 0.18) || (h >= 46 && h < 55 && v < 0.8 && s > 0.25);
}
function tintRGB(p, C) {
  var q = rgb2hsv(p[0], p[1], p[2]);
  if (!isGreen(q)) return p;
  return hsv2rgb(C.hue, Math.min(1, q[1] * (C.sat || 1)), Math.min(1, q[2] * (C.val || 1)));
}
var TINT = new WeakMap();
function tinted(o, C) {
  var m = TINT.get(o); if (!m) TINT.set(o, m = {});
  if (m[C.id]) return m[C.id];
  var cv = document.createElement('canvas'); cv.width = o.img.width; cv.height = o.img.height;
  var c = cv.getContext('2d'); c.drawImage(o.img, 0, 0);
  var im = c.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for (var i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;
    var t = tintRGB([d[i], d[i + 1], d[i + 2]], C); d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2];
  }
  c.putImageData(im, 0, 0);
  var r = m[C.id] = { img: cv, skin: o.skin ? tintRGB(o.skin, C).map(Math.round) : null };
  // une image décodée se dessine bien plus vite qu'un canvas (queue en bandes : une centaine de copies par dino)
  if (window.createImageBitmap) createImageBitmap(cv).then(function (bm) { r.img = bm; });
  return r;
}
function values(o) { return Object.keys(o || {}).map(function (k) { return o[k]; }); }
// Dessine avec les pièces du dino d teintées, puis remet les pièces d'origine (rien n'est modifié durablement).
// Toutes les pièces vertes : tête, corps et ses poses, bras par-dessus (KIT.over, oubliés en v2 : bras restés verts),
// jambes nues et chaussées.
function withColor(d, fn) {
  var C = COLORS[d.color]; if (!C.hue) return fn();
  var B = KIT.bodies[d.body];
  var objs = [KIT.heads[d.head], B].concat(values(B.poses), values(KIT.over), KIT.legs, values(KIT.shod));
  var saved = objs.map(function (o) { return [o.img, o.skin]; });
  objs.forEach(function (o) { var t = tinted(o, C); o.img = t.img; if (o.skin) o.skin = t.skin; });
  try { fn(); } finally { objs.forEach(function (o, i) { o.img = saved[i][0]; o.skin = saved[i][1]; }); }
}
