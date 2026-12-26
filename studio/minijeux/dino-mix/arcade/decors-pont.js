// ----- Décors du pont des dinos (PY 2026-12-05) -----
// Les décors du jeu sont des peintures faites par ChatGPT (PEINTS, en bas de ce fichier). Chacune repeint un PLAN
// dessiné ici en formes simples (DECORS, page ?plan=N) : même rivière qui descend au milieu puis se divise vers la
// droite, mêmes ponts. L'île du haut et la rive du bas sont séparées par l'eau : on voit d'un coup d'œil qui est
// passé en haut et qui en bas. Chaque peinture a son calage (ponts mesurés sur l'image).

// Plan commun, dans un « monde » fixe de 1536 × 1024 (le format des décors peints, 3:2). L'écran en montre la partie
// centrale (recadrage « cover ») : sur un téléphone en paysage, la bande de 19 % à 81 % de la hauteur. Tout ce qui
// sert au jeu (ponts, rives, file d'attente) tient dans cette bande ; ciel et premier plan débordent.
var WORLD = { W: 1536, H: 1024 };
// viewW, viewH : la part du monde visible à l'écran (pour garder des dinos de taille constante à l'écran)
// cal : le calage d'une peinture (ponts mesurés sur l'image), sinon le plan dessiné
function pontGeo(viewW, viewH, cal) {
  var W = WORLD.W, H = WORLD.H, hz = H * 0.24, cx = W * 0.48, half = W * 0.075;
  var G = { W: W, H: H, hz: hz, base: Math.min(viewH * 0.14, viewW * 0.09) * (cal && cal.dinoScale || 1), branch: [H * 0.54, H * 0.6], y: { haut: H * 0.4, bas: H * 0.735 } };
  // bords de la rivière à la hauteur y : plus étroite vers l'horizon (perspective), un peu sinueuse
  G.edge = function (y) {
    var f = 0.45 + 0.55 * (y - hz) / (H - hz), w = Math.sin(y / H * 9) * W * 0.008;
    return [cx - half * f + w, cx + half * f + w];
  };
  G.bridge = function (b) { var e = G.edge(G.y[b]); return { x0: e[0] - W * 0.035, x1: e[1] + W * 0.035, y: G.y[b] }; };
  if (cal) {
    G.y = { haut: cal.bridge.haut.y, bas: cal.bridge.bas.y };
    G.bridge = function (b) { var r = cal.bridge[b]; return { x0: r.x0, x1: r.x1, y: r.y }; };
  }
  G.zone = {
    haut: { x0: W * 0.66, x1: W * 0.92, y0: H * 0.34, y1: H * 0.49 },
    bas: { x0: W * 0.66, x1: W * 0.92, y0: H * 0.67, y1: H * 0.79 }
  };
  if (cal && cal.zone) G.zone = cal.zone;   // prairie d'arrivée : haut et bas séparés
  G.slot = cal && cal.slot ? function (i) { var q = cal.slot; return { x: q.x + (i % q.cols) * q.dx, y: q.y + Math.floor(i / q.cols) * q.dy }; } : function (i) { return { x: W * (0.08 + (i % 3) * 0.09), y: H * (0.58 + Math.floor(i / 3) * 0.15) }; };
  G.water = riverPath(G);
  return G;
}
function riverPath(G) {
  var p = new Path2D(), y, e, by0 = G.branch[0], by1 = G.branch[1], step = 6, wav = function (x) { return Math.sin(x / G.W * 11) * G.H * 0.008; };
  p.moveTo(G.edge(G.hz)[0], G.hz);
  for (y = G.hz; y <= G.H; y += step) p.lineTo(G.edge(y)[0], y);
  for (y = G.H; y >= by1; y -= step) p.lineTo(G.edge(y)[1], y);
  for (var x = G.edge(by1)[1]; x <= G.W; x += step) p.lineTo(x, by1 + wav(x));
  for (x = G.W; x >= G.edge(by0)[1]; x -= step) p.lineTo(x, by0 + wav(x));
  for (y = by0; y >= G.hz; y -= step) { e = G.edge(y); p.lineTo(e[1], y); }
  p.closePath();
  return p;
}

// ----- Petits outils de peinture -----
function seeded(s) {
  return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function lin(c, x0, y0, x1, y1, stops) { var g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s, i) { g.addColorStop(i / (stops.length - 1), s); }); return g; }
function disc(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function ridge(c, G, y, amp, col, seed) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, G.H);
  for (var x = 0; x <= G.W; x += 6) c.lineTo(x, y - amp * (0.5 + 0.3 * Math.sin(x / G.W * 5 + seed) + 0.2 * Math.sin(x / G.W * 13 + seed * 2)));
  c.lineTo(G.W, G.H); c.closePath(); c.fill();
}
function cloud(c, x, y, s) {
  c.fillStyle = 'rgba(255,255,255,.95)';
  [[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.2, 0.75], [-0.35, -0.45, 0.75], [0.45, -0.35, 0.65]].forEach(function (b) { disc(c, x + b[0] * s, y + b[1] * s, b[2] * s); });
  c.fillStyle = 'rgba(160,185,210,.28)';
  [[-0.6, 0.45, 0.6], [0.4, 0.5, 0.65]].forEach(function (b) { disc(c, x + b[0] * s, y + b[1] * s, b[2] * s); });
}
// Arbre rond (camphrier) : ombre dessous, lumière en haut à gauche
function tree(c, x, y, s, dark, light, trunk) {
  c.fillStyle = 'rgba(40,60,30,.18)'; c.beginPath(); c.ellipse(x, y, s * 0.9, s * 0.18, 0, 0, 7); c.fill();
  c.fillStyle = trunk; c.fillRect(x - s * 0.09, y - s * 0.9, s * 0.18, s * 0.9);
  c.fillStyle = dark; [[0, -1.35, 0.75], [-0.6, -1.0, 0.55], [0.6, -1.0, 0.58], [0, -0.85, 0.6]].forEach(function (b) { disc(c, x + b[0] * s, y + b[1] * s, b[2] * s); });
  c.fillStyle = light; [[-0.15, -1.5, 0.5], [-0.6, -1.12, 0.36], [0.4, -1.25, 0.4]].forEach(function (b) { disc(c, x + b[0] * s, y + b[1] * s, b[2] * s); });
}
// Fougère arborescente : tronc courbe et palmes qui retombent
function fern(c, x, y, s, col, trunk) {
  c.strokeStyle = trunk; c.lineWidth = s * 0.1; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.15, y - s * 0.6, x, y - s * 1.2); c.stroke();
  c.strokeStyle = col; c.lineWidth = s * 0.05;
  for (var i = 0; i < 8; i++) {
    var a = -Math.PI / 2 + (i - 3.5) * 0.42, ex = x + Math.cos(a) * s * 0.95, ey = y - s * 1.2 + Math.sin(a) * s * 0.5 + s * 0.35;
    c.beginPath(); c.moveTo(x, y - s * 1.2); c.quadraticCurveTo(x + Math.cos(a) * s * 0.6, y - s * 1.2 + Math.sin(a) * s * 0.55, ex, ey); c.stroke();
    for (var k = 1; k < 6; k++) {
      var t = k / 6, px = x + (ex - x) * t, py = y - s * 1.2 + (ey - (y - s * 1.2)) * t - Math.sin(t * Math.PI) * s * 0.2;
      c.beginPath(); c.moveTo(px, py); c.lineTo(px + s * 0.08, py + s * 0.1); c.moveTo(px, py); c.lineTo(px - s * 0.08, py + s * 0.1); c.stroke();
    }
  }
}
function tuft(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = Math.max(1, s * 0.08); c.lineCap = 'round';
  for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * s * 0.12, y); c.quadraticCurveTo(x + i * s * 0.2, y - s * 0.5, x + i * s * 0.35, y - s * (0.8 - Math.abs(i) * 0.12)); c.stroke(); }
}
function flower(c, x, y, r, col) {
  c.fillStyle = col; for (var i = 0; i < 5; i++) { var a = i * 1.2566; disc(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75); }
  c.fillStyle = '#ffd84d'; disc(c, x, y, r * 0.6);
}
function rock(c, x, y, s, col, light) {
  c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(x, y + s * 0.15, s, s * 0.25, 0, 0, 7); c.fill();
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, s, s * 0.55, 0, Math.PI, 0); c.lineTo(x + s, y + s * 0.1); c.lineTo(x - s, y + s * 0.1); c.fill();
  c.fillStyle = light; c.beginPath(); c.ellipse(x - s * 0.3, y - s * 0.25, s * 0.4, s * 0.15, -0.3, 0, 7); c.fill();
}
// Semis d'éléments sur la terre, hors de l'eau et hors des zones de jeu
function scatter(c, G, R, n, fn, area) {
  for (var i = 0, tries = 0; i < n && tries < n * 30; tries++) {
    var x = area.x0 + R() * (area.x1 - area.x0), y = area.y0 + R() * (area.y1 - area.y0);
    if (c.isPointInPath(G.water, x * c.getTransform().a, y * c.getTransform().d) || inPlay(G, x, y)) continue;
    fn(x, y, R); i++;
  }
}
function inPlay(G, x, y) {
  var near = function (z) { return x > z.x0 - G.base * 0.6 && x < z.x1 + G.base * 0.6 && y > z.y0 - G.base * 1.3 && y < z.y1 + 6; };
  return near(G.zone.haut) || near(G.zone.bas) || near({ x0: G.W * 0.03, x1: G.W * 0.3, y0: G.H * 0.56, y1: G.H * 0.75 }) ||
    ['haut', 'bas'].some(function (b) { var r = G.bridge(b); return x > r.x0 - G.base && x < r.x1 + G.base && Math.abs(y - r.y) < G.base * 1.2; });
}

// ----- Socle commun : ciel, lointains, terre, rivière avec sa berge -----
function paintBase(c, G, D) {
  c.fillStyle = lin(c, 0, 0, 0, G.hz * 1.6, D.sky); c.fillRect(0, 0, G.W, G.H);
  if (D.far) { ridge(c, G, G.hz + G.H * 0.01, G.H * 0.09, D.far[0], 1.3); ridge(c, G, G.hz + G.H * 0.03, G.H * 0.05, D.far[1], 4.1); }
  c.fillStyle = lin(c, 0, G.hz, 0, G.H, D.land); c.fillRect(0, G.hz + G.H * 0.02, G.W, G.H);
  c.save(); c.strokeStyle = D.bank; c.lineWidth = G.H * 0.025; c.lineJoin = 'round'; c.stroke(G.water);
  c.fillStyle = lin(c, 0, G.hz, 0, G.H, D.water); c.fill(G.water);
  c.clip(G.water); c.strokeStyle = D.edgeLight || 'rgba(255,255,255,.35)'; c.lineWidth = G.H * 0.012; c.stroke(G.water); c.restore();
}

// ----- Les ponts : quatre façons de le construire -----
function deckRect(G, b, dx) { var r = G.bridge(b), h = G.base * (b === 'haut' ? 0.3 : 0.36); return { x0: r.x0 + dx, x1: r.x1 + dx, y0: r.y - h * 0.6, y1: r.y + h * 0.4, y: r.y }; }
var BRIDGE_DRAW = {
  planches: function (c, r, G) {
    c.fillStyle = 'rgba(20,40,60,.25)'; c.beginPath(); c.ellipse((r.x0 + r.x1) / 2, r.y1 + G.base * 0.12, (r.x1 - r.x0) * 0.45, G.base * 0.08, 0, 0, 7); c.fill();
    var w = (r.x1 - r.x0) / Math.round((r.x1 - r.x0) / 11);
    for (var x = r.x0, i = 0; x < r.x1 - 1; x += w, i++) { c.fillStyle = i % 2 ? '#b07f52' : '#a37148'; c.fillRect(x, r.y0, w - 1.5, r.y1 - r.y0); }
    c.fillStyle = '#7d5434'; c.fillRect(r.x0, r.y1 - 3, r.x1 - r.x0, 3);
    ropes(c, r, G, '#6b4526', 0.35);
  },
  rondins: function (c, r, G) {
    c.fillStyle = 'rgba(10,40,30,.25)'; c.beginPath(); c.ellipse((r.x0 + r.x1) / 2, r.y1 + G.base * 0.12, (r.x1 - r.x0) * 0.45, G.base * 0.08, 0, 0, 7); c.fill();
    var h = r.y1 - r.y0;
    for (var k = 0; k < 2; k++) {
      var y = r.y0 + h * (0.28 + k * 0.45);
      c.fillStyle = lin(c, 0, y - h * 0.25, 0, y + h * 0.25, ['#9a6a3e', '#7a5030']); c.fillRect(r.x0, y - h * 0.25, r.x1 - r.x0, h * 0.5);
      c.fillStyle = '#c9a074'; c.beginPath(); c.ellipse(r.x0, y, h * 0.12, h * 0.25, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(r.x1, y, h * 0.12, h * 0.25, 0, 0, 7); c.fill();
    }
    c.strokeStyle = '#3f7a3a'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(r.x0, r.y0 - G.base * 0.3); c.quadraticCurveTo((r.x0 + r.x1) / 2, r.y0 - G.base * 0.05, r.x1, r.y0 - G.base * 0.3); c.stroke();
    c.fillStyle = '#5fa34f'; for (var t = 0.1; t < 0.95; t += 0.14) { var x = r.x0 + (r.x1 - r.x0) * t, yy = r.y0 - G.base * (0.3 - 0.25 * Math.sin(t * Math.PI)); c.beginPath(); c.ellipse(x, yy + 3, 3.5, 6, 0.5, 0, 7); c.fill(); }
    [r.x0, r.x1].forEach(function (x) { c.fillStyle = '#6b4a2e'; c.fillRect(x - 4, r.y0 - G.base * 0.35, 8, G.base * 0.35 + h); });
  },
  suspendu: function (c, r, G) {
    c.fillStyle = 'rgba(30,20,10,.3)'; c.beginPath(); c.ellipse((r.x0 + r.x1) / 2, r.y1 + G.base * 0.2, (r.x1 - r.x0) * 0.45, G.base * 0.07, 0, 0, 7); c.fill();
    var w = (r.x1 - r.x0) / Math.round((r.x1 - r.x0) / 9), mid = (r.x0 + r.x1) / 2, sag = G.base * 0.08;
    for (var x = r.x0, i = 0; x < r.x1 - 1; x += w, i++) {
      var s = sag * Math.sin((x + w / 2 - r.x0) / (r.x1 - r.x0) * Math.PI);
      c.fillStyle = i % 2 ? '#c49a62' : '#b48955'; c.fillRect(x, r.y0 + s, w - 2, r.y1 - r.y0);
    }
    var top = r.y0 - G.base * 0.7;
    c.strokeStyle = '#5a3a1e'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(r.x0, top); c.quadraticCurveTo(mid, r.y0 - G.base * 0.05, r.x1, top); c.stroke();
    c.lineWidth = 1.2; for (var t = 0.12; t < 0.9; t += 0.12) { var px = r.x0 + (r.x1 - r.x0) * t, ry = top + (r.y0 - G.base * 0.05 - top) * 2 * t * (1 - t) * 2; c.beginPath(); c.moveTo(px, ry); c.lineTo(px, r.y0 + sag * Math.sin(t * Math.PI)); c.stroke(); }
    [r.x0, r.x1].forEach(function (x) { c.fillStyle = '#4a2f18'; c.fillRect(x - 5, top - 4, 10, r.y1 - top + 4); c.fillStyle = '#7a5332'; c.fillRect(x - 7, top - 8, 14, 6); });
  },
  pierre: function (c, r, G) {
    var h = r.y1 - r.y0, mid = (r.x0 + r.x1) / 2, arch = G.base * 0.42;
    c.fillStyle = 'rgba(60,30,60,.25)'; c.beginPath(); c.ellipse(mid, r.y1 + arch * 0.9, (r.x1 - r.x0) * 0.4, G.base * 0.07, 0, 0, 7); c.fill();
    c.fillStyle = lin(c, 0, r.y0, 0, r.y1 + arch, ['#d8c8b4', '#a89580']);
    c.beginPath(); c.moveTo(r.x0 - 4, r.y0); c.lineTo(r.x1 + 4, r.y0); c.lineTo(r.x1 + 4, r.y1 + arch);
    c.lineTo(r.x1 - h * 0.6, r.y1 + arch); c.quadraticCurveTo(mid, r.y1 - arch * 0.3, r.x0 + h * 0.6, r.y1 + arch); c.lineTo(r.x0 - 4, r.y1 + arch); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(90,70,55,.45)'; c.lineWidth = 1;
    for (var x = r.x0 + 6, i = 0; x < r.x1; x += 14, i++) { c.beginPath(); c.moveTo(x, r.y0 + (i % 2 ? 0 : h * 0.5)); c.lineTo(x, r.y0 + (i % 2 ? h * 0.5 : h)); c.stroke(); }
    c.beginPath(); c.moveTo(r.x0, r.y0 + h * 0.5); c.lineTo(r.x1, r.y0 + h * 0.5); c.stroke();
    c.fillStyle = '#c3b29d'; c.fillRect(r.x0 - 4, r.y0 - G.base * 0.16, r.x1 - r.x0 + 8, G.base * 0.12);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(r.x0 - 4, r.y0 - G.base * 0.16, r.x1 - r.x0 + 8, 2);
  }
};
function ropes(c, r, G, col, high) {
  c.strokeStyle = col; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(r.x0, r.y0 - G.base * high); c.quadraticCurveTo((r.x0 + r.x1) / 2, r.y0 - G.base * 0.12, r.x1, r.y0 - G.base * high); c.stroke();
  [r.x0, r.x1].forEach(function (x) { c.fillStyle = '#6b4526'; c.fillRect(x - 4, r.y0 - G.base * (high + 0.05), 8, G.base * (high + 0.05) + (r.y1 - r.y0)); });
}

// ----- Les quatre décors -----
var DECORS = [
  { id: 'vallee', nom: 'La vallée verte', bridge: 'planches',
    sky: ['#9fd3f0', '#d8eef2', '#f3f1dc'], far: ['#8fbfa8', '#74ab8c'], land: ['#a6d37c', '#8cc36a', '#7ab35c'], bank: '#8a7350', water: ['#8fd0ea', '#5aaed6'],
    props: function (c, G, R) {
      ridgeTrees(c, G, R, '#4f8a5a', '#6aa56e');
      tree(c, G.W * 0.13, G.H * 0.47, G.H * 0.16, '#3f7c47', '#5c9e5a', '#6b4a2e');
      tree(c, G.W * 0.3, G.H * 0.4, G.H * 0.08, '#4a874f', '#68a862', '#6b4a2e');
      tree(c, G.W * 0.96, G.H * 0.27, G.H * 0.07, '#4a874f', '#68a862', '#6b4a2e');
      scatter(c, G, R, 26, function (x, y, R) { tuft(c, x, y, G.H * 0.03, R() < 0.5 ? '#5f9f4c' : '#76b55a'); }, { x0: 0, x1: G.W, y0: G.hz + 10, y1: G.H });
      scatter(c, G, R, 16, function (x, y, R) { flower(c, x, y, G.H * 0.006, ['#fff6f0', '#ffd1e0', '#fff2a6'][Math.floor(R() * 3)]); }, { x0: 0, x1: G.W, y0: G.hz + 20, y1: G.H });
      rock(c, G.edge(G.H * 0.66)[0] - 10, G.H * 0.66, G.H * 0.025, '#9aa39a', '#c3cbc2');
    },
    anim: function (c, G, t) { for (var i = 0; i < 3; i++) cloud(c, ((t * 6 + i * G.W * 0.4) % (G.W * 1.3)) - G.W * 0.15, G.hz * (0.35 + i * 0.12), G.hz * (0.18 + i * 0.03)); }
  },
  { id: 'jungle', nom: 'La jungle des fougères', bridge: 'rondins',
    sky: ['#f7c9a0', '#fbe3c4', '#f4f0d6'], far: ['#7aa58a', '#5e8f71'], land: ['#7fbf6a', '#62a557', '#4f934a'], bank: '#6b5536', water: ['#7fd1c3', '#3fa79a'],
    props: function (c, G, R) {
      volcano(c, G);
      fern(c, G.W * 0.1, G.H * 0.5, G.H * 0.22, '#3e7f3f', '#6b4a2e');
      fern(c, G.W * 0.28, G.H * 0.42, G.H * 0.12, '#4b8d45', '#6b4a2e');
      fern(c, G.W * 0.95, G.H * 0.28, G.H * 0.1, '#4b8d45', '#6b4a2e');
      fern(c, G.W * 0.62, G.H * 0.28, G.H * 0.08, '#4b8d45', '#6b4a2e');
      scatter(c, G, R, 30, function (x, y, R) { tuft(c, x, y, G.H * 0.035, R() < 0.5 ? '#3f8a3e' : '#5aa04a'); }, { x0: 0, x1: G.W, y0: G.hz + 10, y1: G.H });
      scatter(c, G, R, 8, function (x, y) { rock(c, x, y, G.H * 0.02, '#7d8a7a', '#a9b5a4'); }, { x0: 0, x1: G.W, y0: G.hz + 20, y1: G.H });
    },
    anim: function (c, G, t) {   // la fumée du volcan monte doucement
      c.fillStyle = 'rgba(255,255,255,.55)';
      for (var i = 0; i < 5; i++) { var k = ((t * 0.15 + i / 5) % 1); disc(c, G.W * 0.62 + Math.sin(k * 6 + i) * G.H * 0.02, G.hz - G.H * 0.1 - k * G.hz * 0.6, G.H * (0.015 + k * 0.03)); }
    }
  },
  { id: 'gorge', nom: 'La gorge aux falaises', bridge: 'suspendu',
    sky: ['#cfe6f2', '#f2ead2', '#f6e6c2'], far: ['#d9a877', '#c48f60'], land: ['#d8c07a', '#c9a865', '#b8955a'], bank: '#8a5a32', water: ['#5d9cc4', '#2f6f99'],
    edgeLight: 'rgba(255,255,255,.7)',
    props: function (c, G, R) {
      mesas(c, G);
      scatter(c, G, R, 22, function (x, y, R) { tuft(c, x, y, G.H * 0.028, R() < 0.5 ? '#8aa04a' : '#a5b45a'); }, { x0: 0, x1: G.W, y0: G.hz + 10, y1: G.H });
      scatter(c, G, R, 10, function (x, y) { rock(c, x, y, G.H * 0.025, '#b38558', '#d8ae80'); }, { x0: 0, x1: G.W, y0: G.hz + 20, y1: G.H });
      cycad(c, G.W * 0.12, G.H * 0.47, G.H * 0.12); cycad(c, G.W * 0.95, G.H * 0.28, G.H * 0.08); cycad(c, G.W * 0.3, G.H * 0.38, G.H * 0.07);
    },
    anim: function (c, G, t) { for (var i = 0; i < 2; i++) cloud(c, ((t * 4 + i * G.W * 0.55) % (G.W * 1.3)) - G.W * 0.15, G.hz * (0.4 + i * 0.15), G.hz * 0.16); }
  },
  { id: 'soir', nom: 'Le soir aux nénuphars', bridge: 'pierre',
    sky: ['#f6b48f', '#f7cfa6', '#f3dcc0'], far: ['#b49ab8', '#9a82a6'], land: ['#9cc77a', '#86b56a', '#74a35e'], bank: '#7c6450', water: ['#f2b8a8', '#a7a8d8'],
    edgeLight: 'rgba(255,236,210,.6)',
    props: function (c, G, R) {
      c.fillStyle = 'rgba(255,240,200,.9)'; disc(c, G.W * 0.22, G.hz * 0.78, G.hz * 0.32);
      ridgeTrees(c, G, R, '#6a8a6a', '#82a07a');
      willow(c, G.W * 0.12, G.H * 0.48, G.H * 0.18); willow(c, G.W * 0.95, G.H * 0.29, G.H * 0.08);
      c.save(); c.clip(G.water);
      for (var i = 0; i < 14; i++) { var y = G.hz + R() * (G.H - G.hz), e = G.edge(y), x = e[0] + R() * (e[1] - e[0]); if (inPlay(G, x, y)) continue; lily(c, x, y, G.H * 0.018, R() < 0.4); }
      c.restore();
      scatter(c, G, R, 20, function (x, y, R) { tuft(c, x, y, G.H * 0.028, '#5f8f4c'); }, { x0: 0, x1: G.W, y0: G.hz + 10, y1: G.H });
    },
    anim: function (c, G, t) {   // des lucioles
      for (var i = 0; i < 12; i++) {
        var a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)), x = (i * 0.137 % 1) * G.W + Math.sin(t * 0.7 + i) * 12, y = G.hz + ((i * 0.29) % 1) * (G.H - G.hz) + Math.cos(t * 0.6 + i) * 8;
        c.fillStyle = 'rgba(255,240,150,' + a * 0.35 + ')'; disc(c, x, y, 6); c.fillStyle = 'rgba(255,250,200,' + a + ')'; disc(c, x, y, 2);
      }
    }
  }
];
function ridgeTrees(c, G, R, dark, light) {
  for (var x = 0; x < G.W; x += G.W * 0.035) {
    if (R() < 0.35) continue;
    var y = G.hz + G.H * 0.02 - R() * G.H * 0.03, s = G.H * (0.02 + R() * 0.015);
    c.fillStyle = dark; disc(c, x, y - s, s); c.fillStyle = light; disc(c, x - s * 0.3, y - s * 1.3, s * 0.6);
  }
}
function volcano(c, G) {
  var x = G.W * 0.62, y = G.hz + G.H * 0.02, w = G.W * 0.16, h = G.hz * 0.75;
  c.fillStyle = lin(c, 0, y - h, 0, y, ['#8a7a86', '#6f6a78']);
  c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.3, y - h * 0.7, x - w * 0.12, y - h); c.lineTo(x + w * 0.12, y - h); c.quadraticCurveTo(x + w * 0.3, y - h * 0.7, x + w, y); c.closePath(); c.fill();
  c.fillStyle = '#e88a5a'; c.beginPath(); c.ellipse(x, y - h, w * 0.12, h * 0.05, 0, 0, 7); c.fill();
}
function mesas(c, G) {
  c.fillStyle = '#e2b98e';
  [[0.08, 0.18, 0.09], [0.55, 0.22, 0.12], [0.82, 0.12, 0.07]].forEach(function (m) {
    var x = G.W * m[0], w = G.W * m[1], h = G.hz * m[2] * 6, y = G.hz + G.H * 0.02;
    c.beginPath(); c.moveTo(x - w * 0.1, y); c.lineTo(x + w * 0.08, y - h); c.lineTo(x + w * 0.92, y - h); c.lineTo(x + w * 1.1, y); c.closePath(); c.fill();
    c.fillStyle = 'rgba(160,100,60,.35)'; c.fillRect(x + w * 0.05, y - h * 0.55, w * 0.9, 2); c.fillStyle = '#e2b98e';
  });
}
function cycad(c, x, y, s) {
  c.fillStyle = '#7a5432'; c.fillRect(x - s * 0.08, y - s * 0.6, s * 0.16, s * 0.6);
  c.strokeStyle = '#4f7f35'; c.lineWidth = s * 0.07; c.lineCap = 'round';
  for (var i = 0; i < 7; i++) { var a = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(x, y - s * 0.6); c.quadraticCurveTo(x + Math.cos(a) * s * 0.4, y - s * 0.6 + Math.sin(a) * s * 0.5, x + Math.cos(a) * s * 0.65, y - s * 0.45 + Math.sin(a) * s * 0.2); c.stroke(); }
}
function willow(c, x, y, s) {
  c.fillStyle = '#6b4a2e'; c.fillRect(x - s * 0.07, y - s * 0.9, s * 0.14, s * 0.9);
  c.fillStyle = '#5f8a55'; disc(c, x, y - s * 1.1, s * 0.5);
  c.strokeStyle = '#7aa66a'; c.lineWidth = Math.max(1.5, s * 0.03);
  for (var i = -6; i <= 6; i++) { var px = x + i * s * 0.08; c.beginPath(); c.moveTo(px, y - s * 1.2); c.quadraticCurveTo(px + i * s * 0.04, y - s * 0.7, px + i * s * 0.06, y - s * (0.25 + Math.abs(i) * 0.03)); c.stroke(); }
}
function lily(c, x, y, s, bloom) {
  c.fillStyle = '#5f9a5a'; c.beginPath(); c.ellipse(x, y, s * 1.4, s * 0.6, 0, 0.3, Math.PI * 2); c.lineTo(x, y); c.fill();
  if (bloom) { c.fillStyle = '#f7b9cf'; disc(c, x + s * 0.2, y - s * 0.3, s * 0.45); c.fillStyle = '#fff1a8'; disc(c, x + s * 0.2, y - s * 0.3, s * 0.18); }
}

// Peint le décor fixe d'un thème dans un canvas caché, à la résolution de l'écran
function paintDecor(G, D, dpr) {
  var cv = document.createElement('canvas'); cv.width = Math.round(G.W * dpr); cv.height = Math.round(G.H * dpr);
  var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  paintBase(c, G, D); D.props(c, G, seeded(7));
  return cv;
}
// L'eau qui coule : des reflets qui descendent la rivière puis filent vers la droite dans le bras
function animWater(c, G, t) {
  c.save(); c.clip(G.water); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.lineCap = 'round';
  for (var i = 0; i < 10; i++) {
    var y = G.hz + ((t * 30 + i * 61) % (G.H - G.hz)), e = G.edge(y), x = e[0] + (e[1] - e[0]) * (0.2 + (i * 0.37 % 0.6));
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y + 9); c.stroke();
    var bx = G.edge(G.branch[0])[1] + ((t * 40 + i * 83) % (G.W - G.edge(G.branch[0])[1])), by = G.branch[0] + (G.branch[1] - G.branch[0]) * (0.3 + (i % 3) * 0.2);
    c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 10, by + 1); c.stroke();
  }
  c.restore();
}

// ----- Les peintures (ChatGPT, 2026-12-05) : image 1536 × 1024 et ponts mesurés dessus (x0, x1 : bouts du tablier ;
// y : là où marchent les dinos). plan : le plan DECORS qui a servi de référence.
var PEINTS = [
  { nom: 'La vallée verte', img: '/*IMG:decors/pont-vallee.webp*/', plan: 0,
    bridge: { haut: { x0: 610, x1: 850, y: 410 }, bas: { x0: 590, x1: 895, y: 750 } } },
  { nom: 'La jungle des fougères', img: '/*IMG:decors/pont-jungle.webp*/', plan: 1,
    bridge: { haut: { x0: 605, x1: 860, y: 408 }, bas: { x0: 565, x1: 905, y: 750 } } },
  { nom: 'La gorge aux falaises', img: '/*IMG:decors/pont-gorge.webp*/', plan: 2,
    bridge: { haut: { x0: 605, x1: 850, y: 410 }, bas: { x0: 590, x1: 900, y: 755 } } },
  { nom: 'Le soir aux nénuphars', img: '/*IMG:decors/pont-soir.webp*/', plan: 3,
    bridge: { haut: { x0: 605, x1: 855, y: 402 }, bas: { x0: 572, x1: 888, y: 738 } } },
  // Le volcan (ChatGPT, 2026-12-18) : deux chemins de terre empilés, haut = le secret, bas = tous les autres. Départ :
  // grande prairie à gauche (slot : grille de 4 colonnes x 5 rangées = 20 places). Arrivée : prairie à droite, moitié
  // haute pour ceux du haut, moitié basse pour ceux du bas (15 à 20 dinos par zone : zones de 300 x 150 environ).
  { nom: 'Le volcan et ses deux chemins', img: '/*IMG:decors/pont-volcan.webp*/', plan: 1, defaut: true, cy: 395, dinoScale: 0.75, cratere: { x: 1040, y: 157 },   // cratere : bouche du volcan (monde) ; cy : recadrage remonté pour voir le cône du volcan ; dinoScale : dinos à 75 % dans ce décor
    // étapes peintes sur le décor (rectangles repeints, box = x, y, largeur, hauteur) : volcan e1..e5, terrain u1, u2 ; casse : la brèche de chaque chemin (u4)
    etapes: {
      volcan: { box: [740, 16, 600, 290], imgs: ['/*IMG:decors/volcan-etapes/rec/v1.webp*/', '/*IMG:decors/volcan-etapes/rec/v2.webp*/', '/*IMG:decors/volcan-etapes/rec/v3.webp*/', '/*IMG:decors/volcan-etapes/rec/v4.webp*/', '/*IMG:decors/volcan-etapes/rec/v5.webp*/'] },
      chemins: { box: [350, 330, 820, 380], imgs: ['/*IMG:decors/volcan-etapes/rec/c1.webp*/', '/*IMG:decors/volcan-etapes/rec/c2.webp*/'] },
      casse: { haut: { box: [765, 380, 215, 185], img: '/*IMG:decors/volcan-etapes/rec/casse-haut.webp*/' }, bas: { box: [760, 572, 215, 218], img: '/*IMG:decors/volcan-etapes/rec/casse-bas.webp*/' } },
      meteore: '/*IMG:decors/volcan-etapes/rec/meteore.webp*/' },
    bridge: { haut: { x0: 490, x1: 1040, y: 428 }, bas: { x0: 440, x1: 1070, y: 618 } },
    casse: { haut: 871, bas: 867 },   // milieu de la brèche peinte : c'est là que tombe chaque météorite
    // Prairies d'arrivée : TOUTE la hauteur de l'herbe à droite, coupée en deux entre les deux chemins (haut et bas restent
    // séparés). Prairie de départ (depart) : toute l'herbe à gauche ; les dinos y sont rangés en quinconce (slot : l'ancienne
    // grille, gardée pour les autres décors).
    zone: { haut: { x0: 1085, x1: 1510, y0: 340, y1: 505 }, bas: { x0: 1120, x1: 1510, y0: 545, y1: 748 } },
    depart: { x0: 50, x1: 345, y0: 400, y1: 745 },
    slot: { x: 50, y: 430, dx: 68, dy: 56, cols: 5 } }
];
