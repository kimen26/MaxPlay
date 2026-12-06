// ----- Le parc : la troupe se promène toute seule (arcade Dinomino) -----
// Chaque petit dino choisit un point, y va, s'arrête un moment AU SOL (transport posé, go = 0), puis repart
// (transport en marche). Il regarde à gauche ou à droite selon son sens : le même dessin, retourné. Il bouge
// aussi en profondeur (plus haut = plus loin = plus petit) : les 8 directions avec des dessins de profil.
// Toucher un dino : il saute, dit son nom et fait son petit son.
// Dessinés une fois par image d'allure à la taille de base, puis recollés à l'échelle (7 dinos en direct :
// 8 images par seconde mesurées le 2026-12-03).
var FRAMES = 8, SPRITES = new Map();
function sprite(d, H, frame, go) {
  var dpr = window.devicePixelRatio || 1, key = [d.head, d.body, d.feet, d.color, Math.round(H), frame, go].join('|');
  if (SPRITES.has(key)) return SPRITES.get(key);
  var cv = document.createElement('canvas'), w = H * 3, h = H * 2.6;
  cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr);
  var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  withColor(d, function () { state.head = d.head; state.body = d.body; drawDino(c, w / 2, h - H * 0.15, H, frame / FRAMES, d.feet, go); });
  var s = { cv: cv, w: w, h: h, dy: H * 0.15 };
  SPRITES.set(key, s); return s;
}

function Parc(zone, baseH) {
  this.zone = zone; this.baseH = baseH; this.dinos = []; this.exit = false;
}
Parc.prototype.resize = function (zone, baseH) { this.zone = zone; this.baseH = baseH; SPRITES.clear(); };
Parc.prototype.target = function (m) {
  var z = this.zone; m.tx = z.x0 + Math.random() * (z.x1 - z.x0); m.ty = z.y0 + Math.random() * (z.y1 - z.y0);
};
Parc.prototype.add = function (d, x, y) {
  var m = { d: d, x: x, y: y, dir: 1, wait: 0.6 + Math.random(), ph: Math.random(), hop: 0 };
  this.target(m); this.dinos.push(m); return m;
};
Parc.prototype.scaleAt = function (y) { var z = this.zone; return 0.78 + 0.22 * Math.max(0, Math.min(1, (y - z.y0) / (z.y1 - z.y0))); };
Parc.prototype.update = function (dt, W) {
  var self = this;
  this.dinos.forEach(function (m) {
    if (self.exit) { m.tx = W * 1.3; m.ty = m.y; m.wait = 0; }
    if (m.wait > 0) { m.wait -= dt; return; }
    var dx = m.tx - m.x, dy = m.ty - m.y, dist = Math.hypot(dx, dy), v = self.baseH * (self.exit ? 2.4 : 0.9) * dt;
    if (dist <= v) {
      m.x = m.tx; m.y = m.ty; m.wait = 1 + Math.random() * 2.5; self.target(m); return;
    }
    m.x += dx / dist * v; m.y += dy / dist * v; m.ph += dt * 1.4;
    if (Math.abs(dx) > 2) m.dir = dx > 0 ? 1 : -1;
  });
};
Parc.prototype.draw = function (c, t) {
  var self = this;
  this.dinos.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (m) {
    var moving = m.wait <= 0, go = moving ? 1 : 0, frame = moving ? Math.floor(m.ph * FRAMES) % FRAMES : 1;
    drawSmall(c, m, self.baseH, self.scaleAt(m.y), frame, go, t);
  });
};
// Un petit dino m ({ d, x, y, dir, hop }) recollé depuis sa vignette, à l'échelle k, avec son saut s'il vient d'être touché.
function drawSmall(c, m, baseH, k, frame, go, t) {
  var s = sprite(m.d, baseH, frame, go);
  var hp = Math.max(0, 1 - (t - m.hop) / 0.4), jump = Math.sin(hp * Math.PI) * baseH * 0.5 * k;
  c.save(); c.translate(m.x, m.y - jump); c.scale(m.dir * k, k);
  c.drawImage(s.cv, -s.w / 2, -s.h + s.dy, s.w, s.h);
  c.restore();
}
// Le dino touché (le plus proche devant), ou rien.
Parc.prototype.hit = function (x, y) {
  var self = this, best = null;
  this.dinos.forEach(function (m) {
    var H = self.baseH * self.scaleAt(m.y);
    if (Math.abs(x - m.x) < H * 0.7 && y > m.y - H * 1.4 && y < m.y + 8 && (!best || m.y > best.y)) best = m;
  });
  return best;
};
