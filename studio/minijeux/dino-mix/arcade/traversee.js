// ----- La traversée fluide (conception : CONCEPTION-PONT-FLUIDE.md, « Tranché après challenge ») -----
// Un dino envoyé ne s'arrête jamais : il marche jusqu'au chemin, le traverse à vitesse constante et, si le chemin est
// mauvais, la météorite tombe juste devant lui pendant qu'il avance. Plus de drapeau global : chaque dino a son état
// (m.state) et sa propre horloge (m.clock). Tout le minutage est en TEMPS DE JEU (gt, somme des dt plafonnés) : jamais
// NOW() ni setTimeout pour la mécanique, donc un test peut avancer le jeu image par image (step) et obtenir toujours
// la même chose.
//   attend -> porte (au doigt) -> approche (marche jusqu'à l'entrée) | reserve (le chemin est pris : il trépigne)
//   approche -> traverse -> arrive (bon chemin) | projete -> rentre -> attend (mauvais chemin)
// Un seul dino sans réponse par chemin (lane) et un de plus en réserve ; le chemin se libère à la réponse : à 0,35 s
// si bon, à l'impact si mauvais. Au-delà, un dino de plus saute sur place et reste.
var PATH_SPEED = 0.24;                    // sur le chemin : largeurs de scène par seconde (la prairie va à SPEED)
var T_SMOKE = 0.35, T_SPIT = 0.65, T_HIT = 1.35;   // horloge du dino (s) : fumée gonfle / crachat / impact. Multipliée par m.k sur un pont court
var PROJ_T = 0.3, ANTE = 0.9, MAX_AT = 0.75, HIT_MIN = 0.3;   // arc en arrière (s) ; impact à 0,9 × base devant le dino ; au plus à 75 % du pont ; durée minimale avant l'impact
var gt = 100, paused = false, timers = [], meteors = [], impacts = [], lostShown = false;   // gt part de 100 : un dino neuf (hop = 0) ne saute pas au premier appel
var lane = { haut: null, bas: null }, reserve = { haut: null, bas: null };

function resetTraversee() {
  timers = []; meteors = []; impacts = []; lostShown = false;
  lane = { haut: null, bas: null }; reserve = { haut: null, bas: null };
}
// Minuterie en temps de jeu : annulée d'un coup par resetTraversee() quand une partie recommence.
function after(s, f) { timers.push({ at: gt + s, f: f }); }
function runTimers() {
  var due = timers.filter(function (t) { return gt >= t.at; });
  timers = timers.filter(function (t) { return gt < t.at; });
  due.forEach(function (t) { t.f(); });
}
function firstAttend() { return dinos.filter(function (m) { return m.state === 'attend'; })[0] || null; }

// Un dino qu'on peut prendre ou envoyer : il attend, ou il rentre après un refus (on le rattrape en route, sans attendre).
function dispo(m) { return m.state === 'attend' || m.state === 'rentre'; }
// Envoie le dino m (par défaut celui en tête) sur le pont. Rend vrai s'il part (ou attend en réserve), faux sinon.
function send(bridge, m) {
  m = m || cur;
  if (!m || lost || (!dispo(m) && m.state !== 'porte')) return false;
  if (plein(bridge)) { m.hop = gt; blip(200, 0.12); return false; }   // chemin et réserve pleins : il saute sur place
  m.bridge = bridge; m.good = accepts(bridge, m.d); m.back = false; m.fast = 0; m.clock = 0; blip(520, 0.1);
  if (lane[bridge]) { m.state = 'reserve'; reserve[bridge] = m; m.wait = 0; }
  else { m.state = 'approche'; lane[bridge] = m; }
  if (m === cur) cur = firstAttend();
  return true;
}
// Chemin et réserve pris : rien ne peut s'y poser pour l'instant (son halo s'éteint).
function plein(b) { return !!(lane[b] && reserve[b]); }
// Le chemin est libre : le dino en réserve repart seul.
function free(b, m) {
  if (lane[b] !== m) return;
  lane[b] = null;
  var r = reserve[b];
  if (!r || lost) return;
  reserve[b] = null; lane[b] = r; r.state = 'approche';
}
// Retour à sa place en trottinant, sans reproche : il reste `attend` (donc reprenable et envoyable en route).
function retourne(m) { m.state = 'attend'; m.back = true; m.fast = 0; m.mv = true; }

// Avance m vers (tx, ty) à la vitesse de prairie × mul. Rend le temps de jeu qu'il reste une fois arrivé (>= 0), ou -1 s'il marche encore.
function goTo(m, tx, ty, dt, mul) {
  var dx = tx - m.x, dy = ty - m.y, dist = Math.hypot(dx, dy), v = G.W * SPEED * mul * dt;
  if (Math.abs(dx) > 1) m.dir = dx > 0 ? 1 : -1;
  m.ph += dt * 1.6; m.mv = true;
  if (dist > v) { m.x += dx / dist * v; m.y += dy / dist * v; return -1; }
  m.x = tx; m.y = ty;
  return v > 0 ? dt * (1 - dist / v) : dt;
}
function stepAttend(m, dt) {
  m.mv = false;
  if (!m.back) return;
  var s = G.slot(m.slot);
  if (goTo(m, s.x, s.y, dt, 1) >= 0) { m.back = false; m.mv = false; m.dir = 1; }
}
function stepApproche(m, dt) {
  var r = G.bridge(m.bridge), left = goTo(m, r.x0, r.y, dt, 1);
  if (left < 0) return;
  startTraverse(m); stepTraverse(m, left);   // le temps qui reste de l'image sert déjà à la traversée : jamais d'image perdue
}
function stepReserve(m, dt) {
  var r = G.bridge(m.bridge);
  if (goTo(m, r.x0 - G.base * 0.9, r.y, dt, 1) < 0) return;
  m.mv = false; m.dir = 1; m.wait -= dt;
  if (m.wait <= 0) { m.hop = gt; m.wait = 0.6; }   // il trépigne en attendant son tour
}
// L'horloge d'un dino qui traverse part à l'ENTRÉE du chemin. Le point d'impact se déduit de la vitesse constante : là où
// il sera à l'instant de l'impact, plus 0,9 × base devant lui. Sur un pont court l'impact vient au plus tard à 75 % du pont.
function startTraverse(m) {
  var r = G.bridge(m.bridge), v = PATH_SPEED * G.W, xi = Math.min(v * T_HIT, MAX_AT * (r.x1 - r.x0));
  m.state = 'traverse'; m.clock = 0; m.said = false; m.tHit = Math.max(HIT_MIN, xi / v); m.k = m.tHit / T_HIT;
  if (m.good) return;
  m.mt = { m: m, x: r.x0 + v * m.tHit + ANTE * G.base, y: r.y, big: total + meteors.length + 1 >= MAX_ERR };
  meteors.push(m.mt);
}
function stepTraverse(m, dt) {
  var r = G.bridge(m.bridge);
  m.clock += dt; m.ph += dt * 1.6; m.mv = true; m.dir = 1;
  m.x = r.x0 + PATH_SPEED * G.W * m.clock; m.y = r.y;   // avance à CHAQUE image : la position vient de l'horloge, rien ne la retient
  if (!m.said && m.clock >= T_SMOKE * m.k) {
    m.said = true;
    if (m.good) { m.hop = gt; blip(880, 0.15); free(m.bridge, m); }   // c'est lui qui dit oui : il sautille en marchant
    else blip(m.mt.big ? 90 : 130, 0.4);                              // le volcan crache
  }
  if (m.good) { if (m.x >= r.x1 + G.W * 0.02) arrive(m); }
  else if (m.clock >= m.tHit) impact(m);   // l'impact projette le dino dans la même image
}
function arrive(m) {
  free(m.bridge, m);
  dinos.splice(dinos.indexOf(m), 1); m.state = 'arrive';
  parcs[m.bridge].add(m.d, m.x, m.y).hop = gt;   // il rejoint sa rive et s'y promène
  if (!dinos.length && !lost) victory();
}
function victory() {
  won = gt;
  say('Bravo ! Le pont du haut aime les dinos ' + ruleWords() + '. Tous les autres passent en bas.');
  after(1.2, function () { showAgain(true); });
}
function impact(m) {
  var mt = m.mt, b = m.bridge;
  meteors.splice(meteors.indexOf(mt), 1); m.mt = null;
  impacts.push({ b: b, dx: mt.x - m.x, base: G.base });
  m.fails++; m.state = 'projete'; m.pt = 0; m.px = m.x; m.mv = false;
  total++; shakeE = 0; burst(mt.x, mt.y);
  blip(70, 0.35); after(0.09, function () { blip(95, 0.2); });
  lost = total >= MAX_ERR;
  setFx('vol', stageOf(VOL_AT, total)); setFx('chem', lost ? 2 : stageOf(CHEM_AT, total));
  if (lost) { say('Oh non, le chemin est cassé !'); abandon(); return; }
  free(b, m);
  if (total <= 2) say('Le volcan ne veut pas ! Essaie l’autre chemin.');   // ensuite les sons seuls : la voix ne radote pas
}
// Huitième erreur : plus de départ. Les météorites en vol sont annulées (jamais comptées), les dinos déjà acceptés
// finissent leur traversée, les autres rentrent.
function abandon() {
  lane = { haut: null, bas: null }; reserve = { haut: null, bas: null };
  dinos.forEach(function (m) {
    if (!(m.state === 'reserve' || ((m.state === 'approche' || m.state === 'traverse') && !m.good))) return;
    if (m.mt) { meteors.splice(meteors.indexOf(m.mt), 1); m.mt = null; }
    m.state = 'rentre'; m.fast = 1;
  });
}
// Projeté : petit arc en arrière d'environ 0,3 s (il recule vraiment et saute), puis il rentre en courant.
function stepProjete(m, dt) {
  m.pt += dt;
  var u = Math.min(1, m.pt / PROJ_T);
  m.x = m.px - G.base * u; m.lift = Math.sin(u * Math.PI) * G.base * 0.5;
  if (u >= 1) { m.lift = 0; m.state = 'rentre'; m.fast = 1; }
}
function stepRentre(m, dt) {
  var s = G.slot(m.slot);
  if (goTo(m, s.x, s.y, dt, m.fast ? 1.8 : 1) < 0) return;
  m.state = 'attend'; m.fast = 0; m.mv = false; m.dir = 1; m.hop = gt;
  if (!cur) cur = m;
}
var STEP = { attend: stepAttend, approche: stepApproche, reserve: stepReserve, traverse: stepTraverse, projete: stepProjete, rentre: stepRentre };
function stepDinos(dt) { dinos.slice().forEach(function (m) { if (STEP[m.state]) STEP[m.state](m, dt); }); }
// Partie perdue : le bouton vient quand plus personne ne bouge encore (ni en route, ni projeté, ni qui rentre).
function tickLost() {
  if (!lost || lostShown) return;
  if (dinos.some(function (m) { return m.state !== 'attend' && m.state !== 'porte'; })) return;
  lostShown = true; after(0.9, function () { showAgain(true, true); });
}

// Éclair, flammes, poussière et éclats à l'impact (peu de particules : vieilles tablettes)
function burst(x, y) {
  var i, a;
  parts.push({ k: 'flash', x: x, y: y - G.base * 0.25, vx: 0, vy: 0, e: 0, life: 0.28, r: G.base * 0.55 });
  for (i = 0; i < 6; i++) { a = -Math.PI * (0.1 + 0.8 * i / 5); parts.push({ k: 'flame', x: x, y: y - G.base * 0.15, vx: Math.cos(a) * 120, vy: Math.sin(a) * 110, e: 0, life: 0.5, r: G.base * 0.16 }); }
  for (i = 0; i < 7; i++) parts.push({ k: 'dust', x: x + (i - 3) * G.base * 0.06, y: y, vx: (i - 3) * 14, vy: -22 - (i % 3) * 8, e: 0, life: 0.9, r: G.base * 0.1 });
  for (i = 0; i < 9; i++) { a = -Math.PI * (0.15 + 0.7 * i / 8); parts.push({ k: 'chip', x: x, y: y - 6, vx: Math.cos(a) * 150, vy: Math.sin(a) * 190, e: 0, life: 0.8, r: G.base * (0.025 + 0.02 * (i % 3)) }); }
}

// ----- Le volcan : fumée et tremblement lus sur l'horloge de chaque dino qui traverse -----
// Avant 0,35 s la fumée gonfle pareil que le chemin soit bon ou mauvais (c'est le suspense). Ensuite : bon = elle retombe ;
// mauvais = elle reste, le cône tremble et la boule part (jusqu'à 0,65 s), puis elle retombe.
function volcan() {
  var s = 0, tr = 0, noire = false;
  dinos.forEach(function (m) {
    if (m.state !== 'traverse') return;
    var a = T_SMOKE * m.k, b = T_SPIT * m.k, c = m.clock, f = c < a ? c / a : m.good ? 1 - (c - a) / 0.4 : c < b ? 1 : 1 - (c - b) / 0.5;
    if (f > s) { s = f; noire = !m.good && c >= a; }
    if (!m.good && c >= a && c < b) tr = 1;
  });
  return { fumee: Math.max(0, s), tremble: tr, noire: noire };
}
function drawSmoke(c, v) {
  var cr = !PLAN && PEINTS[decor].cratere;   // les autres décors n'ont pas de volcan : rien à faire
  if (!cr || v.fumee < 0.03) return;
  // Un nuage en cinq boules qui gonfle au-dessus du cratère, en deux passes : un bord foncé puis le remplissage. Sans ce
  // bord, le blanc se perdait dans le ciel et les nuages peints.
  var B = [[0, 0.05, 0.24], [-0.3, 0.3, 0.27], [0.28, 0.34, 0.29], [-0.05, 0.6, 0.34], [0.42, 0.68, 0.24]], k = 0.35 + 0.65 * v.fumee, a = Math.min(1, v.fumee * 2.5);
  [[4, v.noire ? 'rgba(45,32,40,' : 'rgba(112,104,128,'], [0, v.noire ? 'rgba(104,84,92,' : 'rgba(250,248,252,']].forEach(function (pass) {
    c.fillStyle = pass[1] + a + ')';
    B.forEach(function (b, i) { disc(c, cr.x + b[0] * G.base * k + Math.sin(gt * 5 + i) * 1.5, cr.y - b[1] * G.base * k, b[2] * G.base * k + pass[0]); });
  });
}

// ----- Les dinos qui marchent -----
function drawWalkers(c, t) {
  dinos.filter(function (m) { return m.state !== 'porte'; }).sort(function (a, b) { return a.y - b.y; }).forEach(function (m) {
    var p = m.lift ? { d: m.d, x: m.x, y: m.y - m.lift, dir: m.dir, hop: m.hop } : m;   // projeté : décollé du sol
    drawSmall(c, p, startSize(), depth(m.y), m.mv ? Math.floor(m.ph * FRAMES) % FRAMES : 1, m.mv ? 1 : 0, t);
  });
}

// ----- Les météorites : l'ombre au sol d'abord (sous les dinos), la roche ensuite (DEVANT tous les dinos) -----
// Une météorite du chemin du bas traverse le ciel du haut : dessinée devant, elle ne semble pas frapper le dino du haut,
// et son ombre reste sur le chemin visé. Sa position vient de l'horloge du dino : montée (0,35 à 0,65 s), puis chute.
function fallOf(mt) { var a = T_SPIT * mt.m.k; return Math.max(0, Math.min(1, (mt.m.clock - a) / (mt.m.tHit - a))); }
function riseOf(mt) { var a = T_SMOKE * mt.m.k; return (mt.m.clock - a) / ((T_SPIT - T_SMOKE) * mt.m.k); }
function rockBox(mt, f) { var h = G.base * 1.9 * (mt.big ? 1.6 : 1) * (0.65 + 0.35 * f); return { h: h, w: h * 138 / 256 }; }
function drawShadows(c) {
  meteors.forEach(function (mt) {
    var f = fallOf(mt);
    if (f <= 0) return;
    c.fillStyle = 'rgba(40,30,20,' + (0.1 + 0.25 * f) + ')'; c.beginPath();
    c.ellipse(mt.x, mt.y, rockBox(mt, f).w * (0.2 + 0.4 * f), G.base * 0.09 * (mt.big ? 1.6 : 1), 0, 0, 7); c.fill();
  });
}
function drawRocks(c) {
  var P = !PLAN && PEINTS[decor], im = P && P.layers && P.layers.meteore, cr = P && P.cratere, top = -view.oy / view.s;
  meteors.forEach(function (mt) {
    var f = fallOf(mt), u = riseOf(mt), b;
    if (f > 0) {
      b = rockBox(mt, f); var yb = top + (mt.y - top) * f * f;   // yb : le bas de la roche
      if (im) c.drawImage(im, mt.x - b.w / 2, yb - b.h * 0.94, b.w, b.h);
      else { c.fillStyle = '#5b4640'; c.beginPath(); c.arc(mt.x, yb - b.h * 0.3, b.h * 0.2, 0, 7); c.fill(); c.fillStyle = '#ff8a2a'; c.beginPath(); c.arc(mt.x, yb - b.h * 0.45, b.h * 0.1, 0, 7); c.fill(); }
    } else if (u > 0 && u < 1 && cr && im) {   // la boule qui monte du cratère : la même image en plus petit, flamme vers le bas
      var h = G.base, w = h * 138 / 256, y = cr.y + (top - h - cr.y) * u;
      c.save(); c.translate(cr.x, y); c.scale(1, -1); c.drawImage(im, -w / 2, -h * 0.94, w, h); c.restore();
    }
  });
}
