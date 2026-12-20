// ----- La troupe (arcade Dinomino) : ce que partagent l'écran « ma troupe » et les niveaux -----
// Un dino = { head, body, feet, color } : head, body et color sont des numéros, feet un nom de FEET.
// Deux dinos de la troupe ne sont jamais identiques sur les quatre caractères (retour PY 2026-12-03).
var MAX_TROUPE = 15, TRAITS = ['head', 'body', 'feet', 'color'];
var PRE = ['Tricé', 'Paraso', 'Spino', 'Diplo', 'Ankylo', 'Rapto', 'Carno', 'Stégo'];
var END = ['ratops', 'lophus', 'nosaure', 'docus', 'losaure', 'raptor', 'notaure', 'gosaure'];
// Transports mis de côté pour l'arcade (D-044) : retirés du choix, jamais supprimés du kit.
// Remettre un transport = l'enlever de cette liste. Bottes-fusées : gardées pour un jeu à elles seules.
var PIEDS_INACTIFS = { cendre: 1, baskets: 1, fusees: 1 };
var PIEDS = FEET.filter(function (f) { return !PIEDS_INACTIFS[f]; });

function rnd(n) { return Math.floor(Math.random() * n); }
function count(p) { return p === 'head' ? KIT.heads.length : p === 'body' ? KIT.bodies.length : p === 'feet' ? PIEDS.length : COLORS.length; }
// Valeur d'un caractère en numéro (les pieds sont rangés dans PIEDS)
function traitIndex(d, p) { return p === 'feet' ? PIEDS.indexOf(d.feet) : d[p]; }
function nameOf(d) { return (d.head === d.body ? KIT.heads[d.head].name : PRE[d.head] + END[d.body]) + ' ' + COLORS[d.color].name; }
function dinoKey(d) { return [d.head, d.body, d.feet, d.color].join('.'); }
function inTroupe(d, list) { var k = dinoKey(d); return list.some(function (o) { return dinoKey(o) === k; }); }
// Un dino au hasard qui n'est pas déjà dans la liste (8 × 8 × 8 × 8 combinaisons : on en trouve toujours un)
function randomDino(list) {
  var d;
  do { d = { head: rnd(count('head')), body: rnd(count('body')), feet: PIEDS[rnd(PIEDS.length)], color: rnd(count('color')) }; }
  while (inTroupe(d, list || []));
  return d;
}
function randomTroupe(n) { var list = []; while (list.length < n) list.push(randomDino(list)); return list; }

// Passage de la troupe d'un écran à l'autre, dans l'adresse : #t=tête.corps.pieds.couleur,...
function encodeTroupe(list) { return list.map(dinoKey).join(','); }
// Rend la troupe lue, ou null si l'adresse ne contient pas une troupe valide (jamais un dino inventé à moitié).
function decodeTroupe(s) {
  if (!s) return null;
  var list = [], ok = s.split(',').every(function (part) {
    var v = part.split('.'), d = { head: +v[0], body: +v[1], feet: v[2], color: +v[3] };
    var valid = v.length === 4 && d.head >= 0 && d.head < count('head') && d.body >= 0 && d.body < count('body') &&
      PIEDS.indexOf(d.feet) >= 0 && d.color >= 0 && d.color < count('color') && !inTroupe(d, list);
    if (valid) list.push(d);
    return valid;
  });
  if (!ok || !list.length || list.length > MAX_TROUPE) { console.warn('troupe illisible dans l’adresse :', s); return null; }
  return list;
}

function say(text) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; u.rate = 0.95; speechSynthesis.speak(u);
}
var AC = null;
function blip(f, d) {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  var o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(0.15, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + (d || 0.12));
  o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + (d || 0.12));
}
// Toutes les images du kit chargées
function loadKit() {
  return Promise.all(KIT.heads.concat(KIT.bodies, values(KIT.over), [].concat.apply([], KIT.bodies.map(function (b) { return values(b.poses); })),
    KIT.prop ? [KIT.prop] : [], KIT.legs, values(KIT.shod), values(KIT.acc)).map(load));
}
function fitBox(cv) {
  var dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return { c: c, w: w, h: h };
}

// Le cadre utile d'une pièce (sans le transparent autour), pour la dessiner en vignette
var BOX = new Map();
function pieceBox(img) {
  if (BOX.has(img)) return BOX.get(img);
  var cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  var c = cv.getContext('2d'); c.drawImage(img, 0, 0);
  var d = c.getImageData(0, 0, cv.width, cv.height).data, x0 = cv.width, y0 = cv.height, x1 = 0, y1 = 0;
  for (var y = 0; y < cv.height; y += 2) for (var x = 0; x < cv.width; x += 2) if (d[(y * cv.width + x) * 4 + 3] > 40) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  var b = x1 > x0 ? [x0, y0, x1 - x0 + 2, y1 - y0 + 2] : [0, 0, cv.width, cv.height];
  BOX.set(img, b); return b;
}
function feetPiece(f) {
  var A = KIT.acc, S = KIT.shod;
  return { skate: A.skate, oeuf: A.oeuf, meteorite: A.meteorite, nuage: A.nuage, cendre: A.cendre, helice: A.parapluie }[f] || S[f] || S.nus;
}
