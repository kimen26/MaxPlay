// ----- Glisser-déposer (conception : CONCEPTION-PONT-FLUIDE.md, section C) -----
// Un seul chemin d'entrée : les pointer events du canvas (plus d'écouteur click). Doigt posé sur un dino : son nom est dit
// (une seule fois, à la prise) et il devient le dino en tête ; si le doigt bouge de plus de 12 px il est PORTÉ (grossi par
// `scale`, pieds 20 px au-dessus du doigt, dessiné devant tout) et les deux entrées de chemin s'éclairent de la même façon.
// Au-dessus d'une zone elle s'éclaire franchement et il s'y aimante ; lâché dedans il part, lâché ailleurs il rentre en
// trottinant. Sans déplacement c'est un toucher, comme avant : dino = nom + il devient `cur`, chemin = envoie `cur`.
// Un seul doigt compte (pointerId actif) ; pointercancel et perte de capture = le dino rentre. Un `resize` en plein
// geste ne change rien : le doigt est gardé en pixels d'écran et reconverti en coordonnées du monde à chaque image.
var DRAG_PX = 12, GRAB_PX = 40, LIFT_PX = 20, HOLD_K = 1.6, STICKY_PX = 12, REACH = 45, SKY = 1.6, BELOW = 1.2;
var geste = null;   // le geste en cours : { id, m (dino pris ou null), hit (a touché un dino), sx, sy, lx, ly (pixels locaux), drag, over }

function toWorld(lx, ly) { return { x: (lx - view.ox) / view.s, y: (ly - view.oy) / view.s }; }
// Monde -> clientX / clientY (réciproque de paysageLocal : page couchée de 90° en portrait)
function toScreen(x, y) {
  var lx = x * view.s + view.ox, ly = y * view.s + view.oy, cv = document.getElementById('stage');
  if (!window.matchMedia('(orientation:portrait)').matches) { var r = cv.getBoundingClientRect(); return { x: r.left + lx, y: r.top + ly }; }
  var ox = 0, oy = 0, e = cv;
  while (e && e !== document.body) { ox += e.offsetLeft; oy += e.offsetTop; e = e.offsetParent; }
  return { x: ly + oy, y: window.innerHeight - ox - lx };
}
// Les deux zones de dépôt (monde) : moitié haute ou basse, de 45 avant le point de départ (departX) jusqu'au bord ; ni le ciel ni la
// prairie de départ ne captent. (cx, cy) : le centre du halo, où le dino s'aimante.
function zones() {
  var mid = (G.y.haut + G.y.bas) / 2;
  return BRIDGES.map(function (b) {
    var r = G.bridge(b);
    return { b: b, x0: departX(b) - REACH, x1: G.W, y0: b === 'haut' ? r.y - G.base * SKY : mid, y1: b === 'haut' ? mid : r.y + G.base * BELOW, cx: departX(b), cy: r.y };
  });
}
// La zone sous les pieds (fx, fy) ; celle où il est déjà garde 12 px de marge (pas de clignotement au bord).
function zoneAt(fx, fy, prev) {
  var hit = null, mg = STICKY_PX / view.s;
  zones().forEach(function (z) {
    if (plein(z.b)) return;
    var k = z.b === prev ? mg : 0;
    if (fx >= z.x0 - k && fy >= z.y0 - k && fy <= z.y1 + k) hit = z;
  });
  return hit;
}
// Le dino disponible le plus proche du doigt, dans 40 px d'écran (autour du milieu de son corps)
function nearDispo(lx, ly) {
  var best = null, bd = GRAB_PX;
  dinos.forEach(function (m) {
    if (!dispo(m)) return;
    var d = Math.hypot(m.x * view.s + view.ox - lx, (m.y - startSize() * depth(m.y) * 0.5) * view.s + view.oy - ly);
    if (d <= bd) { bd = d; best = m; }
  });
  return best;
}
function touchName(m) { m.hop = gt; blip(300 + m.d.head * 70, 0.18); say(nameOf(m.d)); }

function onDown(ev) {
  if (geste || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
  ev.preventDefault();
  var cv = ev.currentTarget, pl = paysageLocal(ev, cv), p = toWorld(pl.x, pl.y), m = nearDispo(pl.x, pl.y), a = m ? null : parcs.haut.hit(p.x, p.y) || parcs.bas.hit(p.x, p.y);
  cv.setPointerCapture(ev.pointerId);
  geste = { id: ev.pointerId, m: m, hit: !!(m || a), sx: pl.x, sy: pl.y, lx: pl.x, ly: pl.y, drag: false, over: null };
  if (m || a) { talked = true; touchName(m || a); if (m) cur = m; }
  else if (!talked) { talked = true; say('Prends un dino et pose-le devant un chemin !'); }
}
function onMove(ev) {
  if (!geste || ev.pointerId !== geste.id) return;
  var pl = paysageLocal(ev, ev.currentTarget), m = geste.m;
  geste.lx = pl.x; geste.ly = pl.y;
  if (!geste.drag && m && !won && !lost && Math.hypot(pl.x - geste.sx, pl.y - geste.sy) > DRAG_PX) {
    geste.drag = true; m.state = 'porte'; m.back = false; m.mv = false; holdUpdate(1);   // la position du doigt vaut tout de suite, sans glissement
  }
}
function onUp(ev) {
  if (!geste || ev.pointerId !== geste.id) return;
  var g = geste; geste = null;
  if (g.drag) { drop(g); return; }
  if (g.hit || Math.hypot(g.lx - g.sx, g.ly - g.sy) > DRAG_PX) return;   // dino touché (déjà fait) ou doigt promené sans dino : rien
  var p = toWorld(g.lx, g.ly);
  if (won || lost || p.x < G.bridge('bas').x0 - G.W * 0.05) return;
  send(p.y < (G.y.haut + G.y.bas) / 2 ? 'haut' : 'bas');   // toute la moitié haute ou basse : un geste large
}
// pointercancel, perte de capture : le geste s'arrête, un dino porté rentre à sa place
function onAbort(ev) {
  if (!geste || ev.pointerId !== geste.id) return;
  var g = geste; geste = null;
  if (g.drag) retourne(g.m);
}
function drop(g) {
  var m = g.m, z = g.over && zones().filter(function (q) { return q.b === g.over; })[0];
  if (z && !lost) { m.x = z.cx; m.y = z.cy; if (send(z.b, m)) return; }   // il se pose sur le halo et part
  retourne(m);
}
// Le dino porté suit le doigt (pieds 20 px au-dessus) ; au-dessus d'une zone il glisse vers le centre de son halo.
function holdUpdate(dt) {
  if (!geste || !geste.drag) return;
  var m = geste.m, p = toWorld(geste.lx, geste.ly), fx = p.x, fy = p.y - LIFT_PX / view.s, z = zoneAt(fx, fy, geste.over), k;
  geste.over = z ? z.b : null;
  k = Math.min(1, dt * (z ? 14 : 40));
  m.x += ((z ? z.cx : fx) - m.x) * k; m.y += ((z ? z.cy : fy) - m.y) * k; m.dir = 1;
}
function bindGlisser(cv) {
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onAbort); cv.addEventListener('lostpointercapture', onAbort);
}

// ----- Dessin : halos à l'entrée des chemins, dino porté -----
// Même halo en haut et en bas (rien ne trahit la réponse), sauf l'indice : après deux refus du même dino, seul le bon brille.
// Ellipses pleines translucides, ni ombre floue ni dégradé recréé à chaque image (vieilles tablettes) ; contour sombre
// sous un contour blanc épais, pour rester net sur l'herbe claire comme sur le sable.
function drawHalos(c, t) {
  if (!geste || !geste.m || won || lost) return;
  var m = geste.m, hint = m.fails >= HINT_AFTER;
  zones().forEach(function (z) {
    var on = geste.over === z.b, good = accepts(z.b, m.d), k = on ? 1.15 : 1 + 0.05 * Math.sin(t * 4);
    if ((hint && !good) || plein(z.b)) return;   // un halo allumé dit toujours vrai : on peut poser ici
    var rx = G.base * 1.3 * k, ry = G.base * 0.45 * k;
    c.fillStyle = 'rgba(255,224,60,' + (on ? 0.85 : 0.45 + 0.1 * Math.sin(t * 4)) + ')'; c.beginPath(); c.ellipse(z.cx, z.cy, rx, ry, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(70,45,0,.55)'; c.lineWidth = 16; c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke();
    if (hint) { c.beginPath(); c.ellipse(z.cx, z.cy, rx * 1.2 + 5 * Math.sin(t * 6), ry * 1.3 + 3 * Math.sin(t * 6), 0, 0, 7); c.lineWidth = 6; c.stroke(); }   // l'indice : un second anneau qui bat
  });
}
function drawHeld(c, t) {
  if (!geste || !geste.drag) return;
  var m = geste.m, k = depth(m.y) * HOLD_K, lift = LIFT_PX / view.s;
  c.fillStyle = 'rgba(40,30,20,.3)'; c.beginPath(); c.ellipse(m.x, m.y + lift, startSize() * k * 0.5, startSize() * k * 0.12, 0, 0, 7); c.fill();   // l'ombre au sol, sous le doigt
  drawSmall(c, m, startSize(), k, Math.floor(t * 8) % FRAMES, 1, t);
}
