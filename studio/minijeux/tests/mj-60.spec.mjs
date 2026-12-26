// MJ-60 — Le code secret (code de dinos caché ; carré d'indices à côté de chaque rangée)
// UNE partie = UN code à trouver = 1 victoire. 3 parties « sans faute » (au plus N essais, sans aide) CUMULÉES depuis le
// dernier niveau franchi = niveau franchi = 1 étoile (une partie ratée ou une défaite ne remet pas le compte à zéro). Niveaux : 3 trous/5 couleurs, 4/6, 5/8. Essais illimités par défaut.
// Défaite douce : au dernier essai du plateau (pire cas du joueur logique + 3) le code s'ouvre, explication courte, puis
// « On recommence » au même niveau (compte « sans faute » intact, aucune descente, aucune étoile retirée).
// Indices : pion noir = bon dino bon trou · pion blanc = bon dino autre trou · trou vide = dino absent,
// toujours rangés noirs, blancs, vides (jamais de position révélée). Pas de verrouillage après un essai :
// seule l'aide douce pose et bloque un bon pion. Un seul plateau : code en haut, rangée 1 en bas.
import { readFileSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const NIVEAUX = [
  { trous: 3, couleurs: 5, pari: 5, max: 8 },
  { trous: 4, couleurs: 6, pari: 7, max: 10 },
  { trous: 5, couleurs: 8, pari: 9, max: 12 }
];

// Générateur déterministe (la spec doit rendre les mêmes chiffres à chaque exécution).
let graine = 424242;
const alea = () => { graine = (graine * 1664525 + 1013904223) >>> 0; return graine / 4294967296; };
const tirer = (a) => a[Math.floor(alea() * a.length)];

// Toutes les rangées de N couleurs distinctes parmi K.
function arrangements(K, N) {
  const out = [];
  const rec = (cur) => {
    if (cur.length === N) { out.push(cur.slice()); return; }
    for (let c = 0; c < K; c++) { if (cur.includes(c)) continue; cur.push(c); rec(cur); cur.pop(); }
  };
  rec([]);
  return out;
}
// Définition de référence des indices (indépendante du jeu) : noirs, puis blancs, puis vides.
function cle(sec, g) {
  let b = 0, w = 0;
  for (let i = 0; i < g.length; i++) { if (g[i] === sec[i]) b++; else if (sec.includes(g[i])) w++; }
  return b * 10 + w;
}
// Joueur logique, pire cas exact (l'adversaire choisit l'essai compatible le plus défavorable).
function pireCas(sec, cands) {
  let w = 0;
  for (const g of cands) {
    if (g.join() === sec.join()) { w = Math.max(w, 1); continue; }
    const f = cle(sec, g);
    w = Math.max(w, 1 + pireCas(sec, cands.filter((h) => cle(h, g) === f)));
  }
  return w;
}
// Joueur logique, adversaire glouton (échantillonné, pour les espaces trop grands pour l'exhaustif).
function adversaire(sec, all, k = 12) {
  let c = all, att = 0;
  const key = sec.join();
  for (;;) {
    att++;
    if (c.length === 1) return att;
    let best = null, bs = -1;
    for (let t = 0; t < k; t++) {
      const g = tirer(c);
      if (g.join() === key) continue;
      const reste = c.filter((h) => cle(h, g) === cle(sec, g)).length;
      if (reste > bs) { bs = reste; best = g; }
    }
    if (!best) return att + 1;
    const f = cle(sec, best);
    c = c.filter((h) => cle(h, best) === f);
  }
}
function auHasard(sec, all) {
  let c = all, att = 0;
  for (;;) {
    att++;
    const g = tirer(c);
    if (g.join() === sec.join()) return att;
    const f = cle(sec, g);
    c = c.filter((h) => cle(h, g) === f);
  }
}

export async function run({ page, ok }) {
  await page.waitForSelector('#ri-panneau.on', { timeout: 6000 });
  ok('panneau règle ouvert automatiquement', (await page.locator('#ri-panneau.on').count()) === 1);
  await page.click('#ri-ok');
  await page.waitForTimeout(200);
  ok('panneau règle fermé via #ri-ok', (await page.locator('#ri-panneau.on').count()) === 0);
  await page.evaluate(() => { window.__mjTest.setTestMode(true); window.__mjTest.gelerFin(true); window.__mjTest.setCompte(0); window.__mjTest.setMode('difficile'); });   // les contrôles historiques portent sur le carré d'indices ; le mode facile a sa section plus bas

  // ── Clés i18n : chaque T('clé', …) du HTML existe dans mj-60.ui (en) ──
  const dir = dirname(fileURLToPath(import.meta.url));
  const html = readFileSync(resolve(dir, '..', '..', '..', 'site', 'mj-60.html'), 'utf8');
  const cles = [...new Set([...html.matchAll(/\bT\('([A-Za-z0-9_]+)'/g)].map((m) => m[1]))];
  const en = JSON.parse(readFileSync(resolve(dir, '..', 'i18n', 'en', 'strings.json'), 'utf8'));
  const ui = (en['mj-60'] && en['mj-60'].ui) || {};
  const manquantes = cles.filter((c) => !(c in ui));
  ok(`clés i18n : les ${cles.length} clés T() du HTML existent toutes dans en/mj-60.ui`,
    cles.length >= 20 && manquantes.length === 0, 'manquantes=' + manquantes.join(','));
  ok('textes du contrat : « Un pion blanc ? » et « Un trou vide ? »', html.includes('Un pion blanc ? Un dino doit changer de place !') && html.includes('Un trou vide ? Un dino n’est pas dans le code !'));
  ok('essais max = 8 / 10 / 12 en un seul endroit ; aucun chrono, aucune explication de défaite dans le code', /ESSAIS_MAX = \[8, 10, 12\]/.test(html) && !/CHRONO|chrono|explic|EXPLIQUE/.test(html));

  const st = () => page.evaluate(() => window.__mjTest.state);
  // Joue un essai par de vrais clics : pose chaque couleur dans les trous libres de la rangée en cours.
  const jouer = async (g) => {
    const s = await st();
    for (let i = 0; i < g.length; i++) {
      if (s.locked[i]) continue;
      await page.click(`.pal[data-i="${g[i]}"]`);
    }
    await page.click('#btn-ok');
  };
  // Essai faux garanti sans noir : le code décalé d'un cran (que des blancs).
  const faux = (sec) => sec.map((_, i) => sec[(i + 1) % sec.length]);
  // Essai faux sans noir : pour chaque trou libre, une couleur absente de la rangée et différente du bon dino
  // (les pions de l'aide, bloqués, restent en place).
  const jouerFaux = async () => {
    const s = await st();
    const utilises = new Set(s.current.filter((c) => c !== null));
    for (let i = 0; i < s.trous; i++) {
      if (s.locked[i]) continue;
      let c = 0;
      while (utilises.has(c) || c === s.secret[i]) c++;
      utilises.add(c);
      await page.click(`.pal[data-i="${c}"]`);
    }
    await page.click('#btn-ok');
  };
  const clueClasses = (row) => page.evaluate((r) => [...document.querySelectorAll(`.rrow[data-r="${r}"] .clue`)].map((c) => c.className.replace('clue', '').trim() || 'e'), row);
  const SECS = NIVEAUX.map((n) => Array.from({ length: n.trous }, (_, i) => i));

  // ── Niveaux : trous, couleurs, boîte au code, pari ; une partie = un code ──
  for (let lv = 0; lv < 3; lv++) {
    await page.evaluate((l) => window.__mjTest.setLevel(l), lv);
    const s = await st();
    const n = NIVEAUX[lv];
    ok(`N${lv + 1} : ${n.trous} trous dans la rangée en cours`, (await page.locator('.hole').count()) === n.trous && s.trous === n.trous);
    ok(`N${lv + 1} : ${n.couleurs} couleurs dans la réserve`, (await page.locator('.pal').count()) === n.couleurs);
    ok(`N${lv + 1} : ${n.trous} couvercles dans la boîte au code`, (await page.locator('.cache').count()) === n.trous);
    ok(`N${lv + 1} : carré de ${n.trous} petits trous par rangée`, (await page.locator('#rows .rrow:first-child .clue').count()) === n.trous);
    ok(`N${lv + 1} : « sans faute » = au plus ${n.pari} essais ; une partie = un code (1 bille)`, s.pari === n.pari && s.totalQ === 1 && (await page.locator('.pip').count()) === 1);
  }

  // ── Images : 8 dinos distincts chargés ; trou, cache, bois ; poids ──
  await page.evaluate(() => window.__mjTest.setLevel(2));
  const imgs = await page.evaluate(() => window.__mjTest.images);
  ok('8 images de pion distinctes chargées (naturalWidth > 0)',
    imgs.filter((i) => /pion-/.test(i.src) && i.w > 0).length === 8 && new Set(imgs.filter((i) => /pion-/.test(i.src)).map((i) => i.src)).size === 8, JSON.stringify(imgs));
  ok('trou grand/petit, cache et bois chargés', ['trou-grand', 'trou-petit', 'cache', 'bois'].every((n) => imgs.some((i) => i.src.includes(n) && i.w > 0)), JSON.stringify(imgs));
  const dirImg = resolve(dir, '..', '..', '..', 'site', 'img', 'mj-60');
  const noms = ['pion-rouge', 'pion-jaune', 'pion-bleu', 'pion-vert', 'pion-rose', 'pion-orange', 'pion-marron', 'pion-violet', 'cache', 'trou-grand', 'trou-petit', 'bois'].filter((n) => existsSync(resolve(dirImg, n + '.webp')));
  const poids = noms.reduce((t, n) => t + statSync(resolve(dirImg, n + '.webp')).size, 0);
  ok(`poids total des ${noms.length} images du jeu : ${Math.round(poids / 1024)} Ko (≤ 400 Ko)`, poids <= 400 * 1024, String(poids));
  ok('plus aucune référence aux anciennes images (dino-*, trou.webp, coffret)', !/dino-|coffret|trou\.webp/.test(html));
  const palImgs = await page.evaluate(() => [...document.querySelectorAll('.pal img')].map((i) => ({ src: i.getAttribute('src'), w: i.naturalWidth, alt: i.getAttribute('alt') })));
  ok('N3 : 8 pions distincts dans la réserve, affichés (alt vide)', palImgs.length === 8 && new Set(palImgs.map((i) => i.src)).size === 8 && palImgs.every((i) => i.w > 0 && i.alt === ''), JSON.stringify(palImgs));
  await page.evaluate(() => window.__mjTest.setSecret([3, 0, 4, 1, 2]));
  const fuite = await page.evaluate(() => {
    const cb = document.getElementById('codebox');
    return { dinos: cb.querySelectorAll('.pion, img[src*="pion-"]').length, html: cb.innerHTML.includes('pion-'), caches: cb.querySelectorAll('.cache').length };
  });
  ok('avant la victoire : aucun pion dans la boîte au code, seulement des couvercles', fuite.dinos === 0 && !fuite.html && fuite.caches === 5, JSON.stringify(fuite));

  // ── Code sans doublon, jamais identique deux parties de suite ──
  let doublon = false, memeDeSuite = false, prev = '';
  for (let lv = 0; lv < 3; lv++) {
    await page.evaluate((l) => window.__mjTest.setLevel(l), lv);
    prev = '';
    for (let k = 0; k < 40; k++) {
      const sec = await page.evaluate(() => { window.__mjTest.newRound(); return window.__mjTest.secret; });
      if (new Set(sec).size !== sec.length) doublon = true;
      if (sec.join() === prev) memeDeSuite = true;
      prev = sec.join();
    }
  }
  ok('code sans couleur en double (120 tirages)', !doublon);
  ok('jamais le même code deux parties de suite', !memeDeSuite);

  // ── Indices corrects : tout l'espace aux niveaux 1-2, échantillon déterministe au niveau 3 ──
  for (let lv = 0; lv < 3; lv++) {
    const all = arrangements(NIVEAUX[lv].couleurs, NIVEAUX[lv].trous);
    const echS = all.length > 400 ? Array.from({ length: 300 }, () => tirer(all)) : all;
    const echG = all.length > 400 ? Array.from({ length: 300 }, () => tirer(all)) : all;
    const bad = await page.evaluate(({ S, G }) => {
      let n = 0, first = null;
      for (const s of S) for (const g of G) {
        const got = window.__mjTest.feedback(s, g).join();
        let b = 0, w = 0;
        g.forEach((c, i) => { if (c === s[i]) b++; else if (s.includes(c)) w++; });
        const exp = g.map((_, i) => (i < b ? 'b' : (i < b + w ? 'w' : 'e'))).join();
        if (got !== exp) { n++; if (!first) first = { s, g, got, exp }; }
      }
      return { n, first };
    }, { S: echS, G: echG });
    ok(`N${lv + 1} : indices corrects (noirs, blancs, vides) sur ${echS.length}×${echG.length} couples${all.length > 400 ? ' (échantillon)' : ' (tout l’espace)'}`, bad.n === 0, JSON.stringify(bad.first));
  }
  const fb = (s, g) => page.evaluate(({ s, g }) => window.__mjTest.feedback(s, g).join(), { s, g });
  ok('[0,1,2] / [0,2,3] → 1 noir, 1 blanc, 1 vide', (await fb([0, 1, 2], [0, 2, 3])) === 'b,w,e');
  ok('[0,1,2] / [1,0,2] → 1 noir, 2 blancs', (await fb([0, 1, 2], [1, 0, 2])) === 'b,w,w');
  ok('[0,1,2,3,4] / [0,1,2,3,4] → 5 noirs', (await fb([0, 1, 2, 3, 4], [0, 1, 2, 3, 4])) === 'b,b,b,b,b');
  ok('[0,1,2,3,4] / [1,0,5,2,6] → 3 blancs, 2 vides', (await fb([0, 1, 2, 3, 4], [1, 0, 5, 2, 6])) === 'w,w,w,e,e');
  ok('[0,1,2,3] / [4,1,2,3] → 3 noirs, 1 vide', (await fb([0, 1, 2, 3], [4, 1, 2, 3])) === 'b,b,b,e');

  // ── Simulation du joueur logique : N = pire cas arrondi ; le « sans faute » reste toujours à sa portée ──
  {
    const a1 = arrangements(5, 3);
    let pire = 0, somme = 0;
    for (const s of a1) { pire = Math.max(pire, pireCas(s, a1)); somme += auHasard(s, a1); }
    ok(`simulation N1 (3/5, ${a1.length} codes, exhaustif) : pire cas exact ${pire} ≤ N ${NIVEAUX[0].pari}, moyenne ≈ ${(somme / a1.length).toFixed(2)}`, pire <= NIVEAUX[0].pari, `pire=${pire}`);
    for (const lv of [1, 2]) {
      const all = arrangements(NIVEAUX[lv].couleurs, NIVEAUX[lv].trous);
      const g = lv === 1 ? 250 : 40;
      const A = Array.from({ length: g }, () => adversaire(tirer(all), all));
      const R = Array.from({ length: lv === 1 ? 600 : 150 }, () => auHasard(tirer(all), all));
      const maxA = Math.max(...A), maxR = Math.max(...R), moy = (R.reduce((a, b) => a + b, 0) / R.length).toFixed(2);
      ok(`simulation N${lv + 1} (${NIVEAUX[lv].trous}/${NIVEAUX[lv].couleurs}, ${all.length} codes, échantillon) : adversaire glouton max ${maxA}, hasard-logique max ${maxR}, moyenne ${moy} ≤ N ${NIVEAUX[lv].pari}`,
        maxA <= NIVEAUX[lv].pari && maxR <= NIVEAUX[lv].pari, `A=${maxA} R=${maxR}`);
    }
  }

  // ── Pas de fuite de position : mêmes comptes, bonnes cases différentes → carrés identiques ──
  await page.evaluate(() => { window.__mjTest.setLevel(1); window.__mjTest.setSecret([0, 1, 2, 3]); });
  await jouer([0, 4, 2, 3]);                   // 3 noirs (cases 1,3,4), 1 vide
  const carreA = await clueClasses(0);
  await page.evaluate(() => { window.__mjTest.newRound(); window.__mjTest.setSecret([0, 1, 2, 3]); });
  await jouer([4, 1, 2, 3]);                   // 3 noirs (cases 2,3,4), 1 vide
  const carreB = await clueClasses(0);
  ok('pas de fuite de position : mêmes comptes → même carré, quelles que soient les cases justes',
    carreA.join() === 'b,b,b,e' && carreB.join() === 'b,b,b,e', `${carreA} | ${carreB}`);

  // ── Interactions réelles (N1 : 3 trous / 5 couleurs), code fixé [0,1,2] ──
  await page.evaluate(() => { window.__mjTest.setLevel(0); window.__mjTest.setSecret([0, 1, 2]); });
  ok('bouton inactif au départ (rangée vide)', (await page.locator('#btn-ok').isDisabled()) === true);
  await page.click('.pal[data-i="3"]');
  ok('une couleur posée dans le premier trou vide', (await st()).current.join() === '3,,');
  await page.click('.pal[data-i="0"]');
  ok('bouton toujours inactif si la rangée est incomplète', (await page.locator('#btn-ok').isDisabled()) === true);
  const usedBefore = await page.locator('.pal.used').count();
  await page.click('.pal[data-i="3"]', { force: true }); // déjà posée : frémissement, rien ne change
  ok('couleur déjà posée atténuée, la toucher ne change rien', usedBefore === 2 && (await st()).current.join() === '3,0,');
  await page.click('.hole[data-h="0"]');   // retire le pion du trou 0
  ok('toucher un pion posé le retire', (await st()).current.join() === ',0,');
  ok('la couleur retirée redevient disponible', (await page.locator('.pal.used').count()) === 1);
  await page.click('.hole[data-h="2"]');   // trou vide → devient actif
  await page.click('.pal[data-i="2"]');
  ok('toucher un trou vide le rend actif (la couleur y va)', (await st()).current.join() === ',0,2');
  await page.click('.pal[data-i="3"]');
  ok('rangée pleine', (await st()).current.join() === '3,0,2');
  ok('bouton actif seulement quand la rangée est pleine', (await page.locator('#btn-ok').isDisabled()) === false);

  // Essai [3,0,2] contre [0,1,2] : 2 est bien placé (noir), 0 est ailleurs (blanc), 3 absent (vide)
  await page.click('#btn-ok');
  const a1 = await st();
  ok('essai enregistré, rangée suivante ouverte', a1.historyLen === 1 && a1.attempts === 1 && (await page.locator('.rrow.active').getAttribute('data-r')) === '1');
  ok('indices exacts : 1 noir, 1 blanc, 1 trou vide (dans cet ordre)', (await clueClasses(0)).join() === 'b,w,e', (await clueClasses(0)).join());
  const aria = await page.locator('.rrow[data-r="0"] .rclues').getAttribute('aria-label');
  ok('aria-label du carré avec les nombres', /^1 \S.*, 1 \S/.test(aria || ''), aria);
  ok('aucun verrouillage : la rangée suivante est entièrement vide', a1.current.join() === ',,' && a1.locked.every((x) => x === false), JSON.stringify(a1));
  ok('aucune coche sur les pions après un essai', (await page.locator('.hole.locked').count()) === 0);
  ok('les 3 trous de la nouvelle rangée sont jouables (boutons)', (await page.locator('.rrow.active .hole').count()) === 3);
  ok('consigne « pion blanc » après un essai avec un blanc', /pion blanc/i.test(await page.locator('#instruction').textContent()));
  // Essai sans blanc (code [0,1,2], essai [0,3,4] : 1 noir, 2 vides) → consigne « trou vide »
  await page.evaluate(() => { window.__mjTest.setLevel(0); window.__mjTest.setSecret([0, 1, 2]); });
  await jouer([0, 3, 4]);
  ok('consigne « trou vide » après un essai sans blanc', /trou vide/i.test(await page.locator('#instruction').textContent()));

  // ── Absence de mot punitif après plusieurs essais ratés ──
  await page.evaluate(() => { window.__mjTest.setLevel(2); window.__mjTest.setSecret([0, 1, 2, 3, 4]); });
  for (let k = 0; k < 3; k++) await jouer(faux(SECS[2]));
  const punitif = await page.evaluate(() => /perdu|raté|échec|echec|game over|défaite|faux|erreur|mauvais|nul/i.test(document.getElementById('app').innerText));
  ok('zéro mot punitif à l\'écran', punitif === false);

  // ── Série « sans faute » et bille (N1 : N = 5) ; aide douce après N+1 essais ratés ──
  const N1 = NIVEAUX[0].pari;
  const cas = [
    { compte: 0, ratés: 0, note: 1, compteApres: 1, montee: false, nom: 'sans faute, compte 0 → bille verte (1), compte 1/3' },
    { compte: 1, ratés: N1 - 1, note: 1, compteApres: 2, montee: false, nom: `trouvé au ${N1}e essai (= N) → sans faute, bille verte, compte 2/3` },
    { compte: 2, ratés: 0, note: 1, compteApres: 0, montee: true, nom: '3e sans-faute cumulée → bille verte, montée, compte remis à 0' },
    { compte: 2, ratés: N1, note: 2, compteApres: 2, montee: false, nom: `trouvé au ${N1 + 1}e essai (> N) → bille orange (2), compte intact` },
    { compte: 2, ratés: N1 + 1, note: 4, compteApres: 2, montee: false, nom: 'aide utilisée → bille « aidé » (4), compte intact' }
  ];
  for (const c of cas) {
    await page.evaluate(([s]) => { window.__mjTest.setLevel(0); window.__mjTest.setCompte(s); }, [c.compte]);
    const sec = [0, 1, 2];
    await page.evaluate((s) => window.__mjTest.setSecret(s), sec);
    for (let k = 0; k < c.ratés; k++) await jouerFaux();
    const avant = await st();
    if (c.ratés === N1 + 1) {
      ok('l\'aide a posé un bon pion bloqué après N+1 essais ratés',
        avant.locked.filter(Boolean).length === 1 && avant.helpUsed === true && (await page.locator('.hole.locked').count()) === 1, JSON.stringify(avant.locked));
      const i = avant.locked.indexOf(true);
      ok('le pion de l\'aide est le bon dino, déjà posé dans la rangée', avant.current[i] === sec[i]);
      await page.click(`.hole[data-h="${i}"]`);
      ok('le pion de l\'aide ne se retire pas', (await st()).current[i] === sec[i]);
    }
    await jouer(sec);
    const apres = await st();
    ok(`compte : ${c.nom}`, apres.lastNote === c.note && apres.compte === c.compteApres && apres.montee === c.montee, JSON.stringify({ n: apres.lastNote, s: apres.compte, m: apres.montee }));
    // L'étoile ne vient que de la montée : isPerfect de la brique golden suit `montee`, jamais la couleur de la bille
    ok(`compte : étoile (isPerfect) ${c.montee ? 'donnée' : 'refusée'} pour cette partie`, (await page.evaluate(() => window.__mjTest.perfect())) === c.montee);
    const cls = await page.evaluate(() => document.getElementById('pip0').className);
    ok(`compte : bille de la piste v${c.note}`, new RegExp('\\bv' + c.note + '\\b').test(cls), cls);
  }

  // ── Défaite douce : au dernier essai du plateau, ni avant ni après ──
  const MAX1 = NIVEAUX[0].max;
  await page.evaluate(() => { window.__mjTest.setLevel(0); window.__mjTest.setCompte(2); window.__mjTest.setSecret([0, 1, 2]); });
  const etoilesAvant = await page.evaluate(() => Stars.get('mj-60'));
  const lignes = await page.evaluate(() => [...document.querySelectorAll('#rows .rrow .rnum')].map((e) => +e.textContent));
  ok(`le plateau a ${MAX1} rangées numérotées (essais max du niveau 1 = pire cas 5 + 3)`, lignes.length === MAX1 && Math.max(...lignes) === MAX1 && Math.min(...lignes) === 1, JSON.stringify(lignes));
  for (let k = 0; k < MAX1 - 1; k++) await jouerFaux();
  let d = await st();
  ok(`${MAX1 - 1} essais ratés : la partie continue (pas de défaite avant le dernier essai), aide en place`, !d.perdu && !d.busy && d.attempts === MAX1 - 1 && d.helpUsed, JSON.stringify(d));
  await jouerFaux();
  d = await st();
  ok(`défaite exactement au ${MAX1}e essai raté`, d.perdu && d.busy && d.attempts === MAX1, JSON.stringify(d));
  const df = await page.evaluate(() => ({ pions: document.querySelectorAll('#codebox .pion').length, caches: document.querySelectorAll('.cache').length, fin: !!document.querySelector('.end-wrap'),
    mots: /perdu|raté|échec|game over|défaite/i.test(document.getElementById('app').innerText), instr: document.getElementById('instruction').textContent }));
  ok('défaite : le code est ouvert, aucun écran de fin golden, aucun mot de défaite', df.pions === 3 && df.caches === 0 && !df.fin && !df.mots, JSON.stringify(df));
  ok('défaite : compte « sans faute » intact (2), niveau inchangé, aucune étoile retirée', d.compte === 2 && d.level === 0 && (await page.evaluate(() => Stars.get('mj-60'))) === etoilesAvant);

  // Défaite avec les vraies durées : le code s'ouvre, puis le bouton « On recommence » arrive tout seul (aucune explication)
  await page.evaluate(() => { window.__mjTest.gelerFin(false); window.__mjTest.setTestMode(false); window.__mjTest.setLevel(0); window.__mjTest.setSecret([0, 1, 2]); window.__mjTest.setEssaisMax(3); });
  for (const g of [[0, 3, 4], [0, 1, 3], [4, 3, 0]]) await jouer(g);
  const tDef = Date.now();
  await page.waitForTimeout(400);
  ok('défaite : les couvercles s\u2019ouvrent sur le code, avant le bouton', (await page.locator('.codebox .pion').count()) === 3 && (await page.locator('#btn-encore').isHidden()) && (await page.locator('.explic, .exp-chip').count()) === 0);
  await page.waitForSelector('#btn-encore:not([hidden])', { timeout: 8000 });   // la phrase « Oh non » dure ~5 s avec la voix du navigateur
  const duree = Date.now() - tDef;
  ok(`défaite : le bouton « On recommence » arrive tout seul, après la phrase, en ${(duree / 1000).toFixed(1)} s (≤ 7 s : garde-fou 1,5 + 5 s)`, duree <= 7000, String(duree));
  const bt = await page.evaluate(() => { const b = document.getElementById('btn-encore'), r = b.getBoundingClientRect(); return { h: r.height, w: r.width, txt: b.textContent, dedans: r.top >= 0 && r.bottom <= innerHeight, pal: getComputedStyle(document.getElementById('pal')).display, ok: getComputedStyle(document.getElementById('btn-ok')).display }; });
  ok('bouton « On recommence » : ≥ 56 px, dans l’écran, réserve masquée', /On recommence/.test(bt.txt) && bt.h >= 56 && bt.dedans && bt.pal === 'none' && bt.ok === 'none', JSON.stringify(bt));
  // « On recommence » : même niveau, nouveau code, partie neuve
  const codeAvant = (await st()).secret.join();
  await page.click('#btn-encore');
  const r1 = await st();
  ok('« On recommence » : même niveau, nouveau code, rangée 1 prête', !r1.perdu && r1.level === 0 && r1.historyLen === 0 && r1.secret.join() !== codeAvant && (await page.locator('.hole').count()) === 3 && (await page.locator('#btn-encore').isHidden()), JSON.stringify(r1));
  ok('« On recommence » : la réserve est de retour, le plateau est de nouveau jouable', (await page.locator('.pal').first().isVisible()) && (await page.locator('#rows .rrow.active').count()) === 1);
  await page.evaluate(() => { window.__mjTest.restaurerEssaisMax(); window.__mjTest.setTestMode(true); window.__mjTest.gelerFin(true); });

  // ── Vraie défaite au niveau 3 (12 essais, aucun forçage) : le plateau garde sa disposition, pas de vide en bois ──
  for (const [w, h] of [[360, 640], [320, 568]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => { window.__mjTest.gelerFin(false); window.__mjTest.setLevel(2); window.__mjTest.setSecret([0, 1, 2, 3, 4]); });
    for (let k = 0; k < NIVEAUX[2].max; k++) await jouerFaux();
    await page.waitForSelector('#btn-encore:not([hidden])', { timeout: 4000 });
    await page.waitForTimeout(300);
    const dg = await page.evaluate(() => {
      const R = (e) => e.getBoundingClientRect();
      const rowsR = R(document.getElementById('rows')), codeR = R(document.getElementById('codebox')), boardR = R(document.querySelector('.board'));
      const rows = [...document.querySelectorAll('#rows .rrow')];
      const vis = rows.filter((r) => R(r).top >= rowsR.top - 1 && R(r).bottom <= rowsR.bottom + 1).map((r) => +r.dataset.r + 1);
      const part = rows.filter((r) => { const q = R(r); return !(q.top >= rowsR.top - 1 && q.bottom <= rowsR.bottom + 1) && !(q.bottom <= rowsR.top + 1 || q.top >= rowsR.bottom - 1); }).length;
      return { videHaut: rowsR.top - codeR.bottom, videBas: boardR.bottom - 5 - rowsR.bottom, vis, part, max: window.__mjTest.state.essaisMax, att: window.__mjTest.state.attempts };
    });
    ok(`vraie défaite N3 ${w}×${h} : ${dg.att}/${dg.max} essais, rangées collées sous le code (vide ≤ 8 px), dernières rangées jouées visibles, aucune demi-rangée`,
      dg.att === 12 && dg.max === 12 && dg.videHaut <= 8 && dg.videBas <= 8 && dg.part === 0 && dg.vis.includes(12) && dg.vis.includes(11) && dg.vis.length >= 4, JSON.stringify(dg));
    await page.evaluate(() => { window.__mjTest.gelerFin(true); });
    await page.click('#btn-encore');
  }
  await page.setViewportSize({ width: 360, height: 740 });

  // ── Victoire : les couvercles du haut laissent place au code (animation réelle, suite en attente) ──
  await page.evaluate(() => { window.__mjTest.setTestMode(false); window.__mjTest.setLevel(0); window.__mjTest.setSecret([2, 0, 1]); });
  await jouer([2, 0, 1]);
  await page.waitForTimeout(700);
  ok('victoire : les couvercles sont partis, les pions du code sont plantés', (await page.locator('.codebox .pion').count()) === 3 && (await page.locator('.cache').count()) === 0);
  ok('victoire : plus de rangée en cours', (await page.locator('#rows .rrow.active').count()) === 0);
  ok('victoire : toute la réserve au même état neutre (aucun pion éteint, aucun mis en avant)', await page.evaluate(() => {
    const o = [...document.querySelectorAll('.pal .pion')].map((p) => getComputedStyle(p).opacity);
    return document.querySelectorAll('.pal.used').length === 0 && new Set(o).size === 1;
  }));
  await page.waitForTimeout(600);
  const couvert = await page.evaluate(() => [...document.querySelectorAll('#codebox .pion')].map((p) => {
    const r = p.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.4;
    const top = document.elementFromPoint(x, y);
    return !!top && !!top.closest('#codebox');
  }));
  ok('victoire : ni la pastille verte ni les confettis ne couvrent les pions du code', couvert.length === 3 && couvert.every(Boolean), JSON.stringify(couvert));
  await page.evaluate(() => { window.__mjTest.annulerSuite(); window.__mjTest.setTestMode(true); });

  // ── Joueur au hasard (ignore les indices) : toujours fini grâce à l'aide ; moyenne et pire cas par niveau ──
  for (let lv = 0; lv < 3; lv++) {
    const res = await page.evaluate((lv) => {
      const T = window.__mjTest;
      T.setLevel(lv);
      const out = { max: 0, bloque: 0, n: 0, somme: 0, vals: [], pertes: 0 };
      for (let m = 0; m < 200; m++) {
        T.newRound();
        let guard = 0;
        while (guard++ < 80) {
          const s0 = T.state;
          if (s0.busy) break;
          for (let i = 0; i < s0.trous; i++) {
            if (T.state.current[i] !== null) continue;
            const libres = [...Array(s0.couleurs).keys()].filter((c) => !T.state.current.includes(c));
            T.place(libres[Math.floor(Math.random() * libres.length)]);
          }
          T.validate();
        }
        const f = T.state;
        out.n++; out.somme += f.attempts; out.vals.push(f.attempts);
        out.max = Math.max(out.max, f.attempts);
        if (!f.busy) out.bloque++;
        if (f.perdu) out.pertes++;
      }
      out.vals.sort((a, b) => a - b);
      out.p90 = out.vals[Math.floor(out.vals.length * 0.9)];
      delete out.vals;
      return out;
    }, lv);
    const borne = NIVEAUX[lv].max;
    ok(`joueur au hasard N${lv + 1} : 200 parties toutes finies (${res.n - res.pertes} gagnées, ${res.pertes} sans trouver ; essais : moyenne ${(res.somme / res.n).toFixed(1)}, 90e centile ${res.p90}, pire ${res.max} ≤ max ${borne})`, res.bloque === 0 && res.max <= borne, JSON.stringify(res));
    await page.evaluate(() => window.__mjTest.setLevel(0));
  }

  // ── Avant le 4e essai : rangées 1 à 4 depuis le bas (360×640, niveau 1) ──
  await page.setViewportSize({ width: 360, height: 640 });
  await page.evaluate(() => { window.__mjTest.setLevel(0); window.__mjTest.setSecret([0, 1, 2]); });
  await jouer(faux(SECS[0])); await jouer(faux(SECS[0]));
  await page.waitForTimeout(150);
  const nums = await page.evaluate(() => { const r = document.getElementById('rows').getBoundingClientRect(); return [...document.querySelectorAll('#rows .rrow')].filter((e) => { const q = e.getBoundingClientRect(); return q.top >= r.top - 1 && q.bottom <= r.bottom + 1; }).map((e) => e.querySelector('.rnum').textContent).join(); });
  ok('360×640 après 2 essais : rangées 1 à 4 visibles depuis le bas (4,3,2,1 de haut en bas)', nums === '4,3,2,1', nums);
  await page.setViewportSize({ width: 360, height: 740 });

  // ── Mesure de la géométrie (rangées entières, tailles, tout dans l'écran) ──
  const mesurer = (palMin, holeMin) => page.evaluate(({ palMin, holeMin }) => {
    const vh = innerHeight, vw = innerWidth;
    const R = (e) => e.getBoundingClientRect();
    const dedans = (r) => r.top >= -0.5 && r.bottom <= vh + 0.5 && r.left >= -0.5 && r.right <= vw + 0.5;
    const stage = document.querySelector('.stage'), rowsR = R(document.getElementById('rows'));
    const rows = [...document.querySelectorAll('#rows .rrow')];
    const dansZone = (q) => q.top >= rowsR.top - 1 && q.bottom <= rowsR.bottom + 1;
    const horsZone = (q) => q.bottom <= rowsR.top + 1 || q.top >= rowsR.bottom - 1;
    const visibles = rows.filter((r) => dansZone(R(r)));
    const partielles = rows.filter((r) => !dansZone(R(r)) && !horsZone(R(r))).length;
    const act = document.querySelector('.rrow.active');
    const holes = [...document.querySelectorAll('.hole')].map(R), pals = [...document.querySelectorAll('.pal')].map(R);
    const clueOk = rows.filter((r) => r.classList.contains('done')).every((r) => (r.querySelector('.rclues').getAttribute('aria-label') || '').length > 3);
    const tray = document.querySelector('.tray');
    return {
      pageScroll: document.documentElement.scrollHeight > vh + 1 || document.documentElement.scrollWidth > vw + 1,
      stageScroll: stage.scrollHeight > stage.clientHeight + 1,
      nbVisibles: visibles.length, nbVides: visibles.filter((r) => r.classList.contains('empty')).length,
      actVisible: !!act && dansZone(R(act)),
      actHaut: !!act && visibles.length > 0 && visibles[0] === act,
      premiereVisible: rows.length > 0 && dansZone(R(rows[rows.length - 1])),
      codeEnHaut: R(document.getElementById('codebox')).bottom <= rowsR.top + 2,
      basProcheReserve: rows.length > 0 && R(rows[rows.length - 1]).bottom <= R(tray).top + 1,
      nbFaites: visibles.filter((r) => r.classList.contains('done')).length, nbFaitesTotal: rows.filter((r) => r.classList.contains('done')).length,
      partielles,
      holes: holes.length > 0 && holes.every((q) => dedans(q) && q.width >= holeMin - 0.5 && q.height >= holeMin - 0.5),
      holeMinMesure: Math.min(...holes.map((q) => Math.min(q.width, q.height))),
      btn: dedans(R(document.getElementById('btn-ok'))) && R(document.getElementById('btn-ok')).height >= 55.5,
      pals: pals.every((q) => dedans(q) && q.width >= palMin - 0.5 && q.height >= palMin - 0.5),
      tiges: [...document.querySelectorAll('.rrow .pion')].every((p) => { const r = R(p), c = R(p.parentElement), cs = getComputedStyle(p).clipPath; const mm = /inset\([^)]*?([\d.]+)(px|%)\)/.exec(cs); const bas = mm ? (mm[2] === '%' ? parseFloat(mm[1]) * r.height / 100 : parseFloat(mm[1])) : 0; return r.bottom - bas <= c.bottom + 0.6; }),
      code: dedans(R(document.getElementById('codebox'))), tray: dedans(R(tray)), clueOk
    };
  }, { palMin, holeMin });
  const NBESSAIS = [5, 6, 8];
  // [largeur, hauteur, réserve mini, rangées mini par niveau]
  for (const [w, h, palMin, rowsMin] of [[360, 640, 80, [4, 4, 4]], [360, 740, 80, [4, 4, 4]], [320, 568, 64, [3, 2, 2]], [1024, 768, 80, [4, 4, 4]]]) {
    for (const lv of [0, 1, 2]) {
      await page.setViewportSize({ width: w, height: h });
      const sec = SECS[lv], K = NIVEAUX[lv].couleurs;
      await page.evaluate(([l, s]) => { window.__mjTest.setLevel(l); window.__mjTest.setSecret(s); }, [lv, sec]);
      const t0 = `${w}×${h} N${lv + 1}`;
      const holeMin = 47.5;     // 48 px partout, y compris 5 trous à 320 px
      await page.waitForTimeout(150);
      const g0 = await mesurer(palMin, holeMin);
      ok(`${t0} au départ : ≥ ${rowsMin[lv]} rangées entières visibles dont des rangées vides, rangée en cours visible`, g0.nbVisibles >= rowsMin[lv] && g0.nbVides >= 1 && g0.actVisible, JSON.stringify(g0));
      const nb = NBESSAIS[lv];
      for (let k = 0; k < nb; k++) await jouer(faux(sec));
      await page.click(`.pal[data-i="${K - 1}"]`);
      await page.waitForTimeout(200);
      const g = await mesurer(palMin, holeMin);
      const t = `${t0} après ${nb} essais`;
      const defileOk = !g.pageScroll && (!g.stageScroll || (w === 320 && lv === 2));   // niveau 3 à 320×568 : la zone de jeu défile
      ok(`${t} : la page ne défile pas${w === 320 && lv === 2 ? ' (la zone de jeu peut défiler)' : ' (ni la zone de jeu)'}`, defileOk, JSON.stringify(g));
      ok(`${t} : ≥ ${rowsMin[lv]} rangées entières, rangée en cours visible, aucune demi-rangée`, g.nbVisibles >= rowsMin[lv] && g.actVisible && g.partielles === 0, JSON.stringify(g));
      ok(`${t} : code en haut, rangée en cours en haut de la fenêtre, un maximum d'essais passés au-dessous`, g.codeEnHaut && (!g.premiereVisible || g.basProcheReserve) && (g.actHaut || g.premiereVisible) && g.nbFaites >= Math.min(g.nbFaitesTotal, g.nbVisibles - 1), JSON.stringify(g));
      ok(`${t} : trous de la rangée ≥ ${holeMin + 0.5 | 0} px (mesuré ${Math.round(g.holeMinMesure)}), réserve (${palMin} px), bouton ≥ 56, code, tout dans l'écran`, g.holes && g.btn && g.pals && g.code && g.tray, JSON.stringify(g));
      ok(`${t} : chaque carré d'indices a son aria-label ; tiges coupées dans leur cartouche`, g.clueOk && g.tiges, JSON.stringify(g));
      // Couvercles : chacun centré au-dessus de sa colonne de trous, jamais plus large qu'elle, sans chevauchement
      const cv = await page.evaluate(() => {
        const R = (e) => e.getBoundingClientRect();
        const caches = [...document.querySelectorAll('#codebox .cache')].map(R);
        const holes = [...document.querySelectorAll('.rrow.active .hole')].map(R);
        const decal = caches.map((c, i) => Math.abs((c.left + c.right) / 2 - (holes[i].left + holes[i].right) / 2));
        const chevauche = caches.some((c, i) => i > 0 && c.left < caches[i - 1].right - 0.5);
        const trop = caches.some((c, i) => c.width > holes[i].width + 0.5);
        return { n: caches.length, nh: holes.length, decalMax: Math.max(...decal), chevauche, trop };
      });
      ok(`${t} : ${cv.n} couvercles centrés sur leurs colonnes, sans chevauchement, pas plus larges que la colonne`, cv.n === cv.nh && cv.decalMax <= 1 && !cv.chevauche && !cv.trop, JSON.stringify(cv));
    }
  }
  await page.setViewportSize({ width: 360, height: 740 });

  // ── Finitions : numéros lisibles, indices un par un, pose animée, réserve en casier ──
  await page.evaluate(() => { window.__mjTest.setLevel(1); window.__mjTest.setSecret([0, 1, 2, 3]); });
  await page.click('.pal[data-i="1"]');
  ok('pose d\'un pion : animation d\'enfoncement sur le pion posé', (await page.locator('.hole .pion.plant').count()) === 1);
  await page.click('.hole[data-h="0"]');
  await page.click('.pal[data-i="4"]'); await page.click('.pal[data-i="3"]'); await page.click('.pal[data-i="2"]'); await page.click('.pal[data-i="0"]');
  await page.click('#btn-ok');   // [4,3,2,0] vs [0,1,2,3] : 1 noir, 2 blancs, 1 vide
  const fi = await page.evaluate(() => {
    const pegs = [...document.querySelectorAll('.rclues.fresh .clue.b, .rclues.fresh .clue.w')];
    const ms = (v) => parseFloat(v) * (/ms/.test(v) ? 1 : 1000);
    const ends = pegs.map((p) => { const cs = getComputedStyle(p); return ms(cs.animationDelay) + ms(cs.animationDuration); });
    const delays = pegs.map((p) => ms(getComputedStyle(p).animationDelay));
    const num = document.querySelector('.rnum'), cs = getComputedStyle(num);
    const lum = (c) => { const v = c.match(/\d+/g).slice(0, 3).map(Number).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const fond = lum('rgb(90,58,38)'), txt = lum(cs.color);
    return { n: pegs.length, delays, fin: Math.max(...ends), taille: parseFloat(cs.fontSize), contraste: (Math.max(fond, txt) + 0.05) / (Math.min(fond, txt) + 0.05),
      reserveTrou: getComputedStyle(document.querySelector('.pal')).backgroundImage.includes('trou-grand'), reserveBois: getComputedStyle(document.querySelector('.tray')).backgroundImage.includes('bois') };
  });
  await page.waitForTimeout(900);
  // Un indice affiché est noir, blanc ou trou vide : rien d'autre, et plus aucun pion translucide une fois l'animation finie
  const etats = await page.evaluate(() => [...document.querySelectorAll('.rclues .clue')].map((c) => {
    const k = c.className.replace('clue', '').trim() || 'e';
    return { k, op: parseFloat(getComputedStyle(c).opacity) };
  }));
  ok(`indices : ${etats.length} affichés, chacun noir, blanc ou trou vide, tous opaques après l'animation (pas de gris intermédiaire)`,
    etats.length > 0 && etats.every((e) => ['b', 'w', 'e'].includes(e.k) && e.op === 1), JSON.stringify(etats.filter((e) => e.op !== 1 || !['b', 'w', 'e'].includes(e.k))));
  ok('indices : un par un (retards croissants), terminés en moins de 800 ms', fi.n === 3 && fi.delays.every((d, i) => i === 0 || d > fi.delays[i - 1]) && fi.fin < 800, JSON.stringify(fi));
  ok('numéros de rangée : ≥ 16 px et contraste ≥ 4,5:1', fi.taille >= 16 && fi.contraste >= 4.5, JSON.stringify(fi));
  const ctr = await page.evaluate(() => {
    const st2 = getComputedStyle(document.querySelector('.stage'));
    const hex = (v) => { v = v.trim(); return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)); };
    const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const C = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const trou = [6, 1, 0], boisClair = [110, 60, 40];
    const noirB = hex(st2.getPropertyValue('--peg-noir-bord')), noir = hex(st2.getPropertyValue('--peg-noir')), blanc = hex(st2.getPropertyValue('--peg-blanc'));
    const okb = document.getElementById('btn-ok'), cs = getComputedStyle(okb);
    const rgb = (v) => v.match(/\d+/g).slice(0, 3).map(Number);
    return {
      noirLiseTrou: C(noirB, trou), noirLiseBois: C(noirB, boisClair), noirCorpsLise: C(noir, noirB),
      blancTrou: C(blanc, trou), blancBois: C(blanc, boisClair),
      bouton: okb.disabled ? C(rgb(cs.color), rgb(cs.backgroundColor)) : -1, actif: !okb.disabled
    };
  });
  ok('indice noir : liseré clair ≥ 3:1 contre le petit trou et le bois ; blanc ≥ 3:1',
    ctr.noirLiseTrou >= 3 && ctr.noirLiseBois >= 3 && ctr.noirCorpsLise >= 3 && ctr.blancTrou >= 3 && ctr.blancBois >= 3, JSON.stringify(ctr));
  ok('bouton inactif : texte/fond ≥ 4,5:1 (et rangée incomplète → inactif)', ctr.actif === false && ctr.bouton >= 4.5, JSON.stringify(ctr));
  ok('réserve = casier en bois avec un trou par couleur', fi.reserveTrou && fi.reserveBois);
  await page.click('.pal[data-i="2"]');
  ok('pion déjà posé : très atténué, trou visible', (await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.pal.used .pion')).opacity))) < 0.3);

  // ── Montée de niveau : 3 parties sans faute CUMULÉES = 1 étoile ; une partie trop longue ne remet rien à zéro ──
  const url = page.url();
  const rouvrir = async () => {
    await page.goto(url, { waitUntil: 'networkidle' });
    if (await page.locator('#ri-panneau.on').count()) await page.click('#ri-ok');
    await page.evaluate(() => window.__mjTest.setTestMode(true));
  };
  await page.evaluate(() => { window.__mjTest.setCompte(0); });
  const notes = [], comptes = [], etoiles = [];
  // partie 1 sans faute · partie 2 trop longue (N+1 essais) · partie 3 sans faute · partie 4 sans faute (3e cumulée → montée)
  for (const longue of [false, true, false, false]) {
    await rouvrir();
    const s0 = await st();
    if (notes.length === 0) ok('départ : niveau 1 (3 trous / 5 couleurs), 0 étoile', s0.level === 0 && s0.trous === 3 && (await page.evaluate(() => Stars.get('mj-60'))) === 0, JSON.stringify(s0));
    const sec = await page.evaluate(() => window.__mjTest.secret);
    if (longue) for (let k = 0; k < NIVEAUX[0].pari; k++) await jouer(faux(sec));   // N essais ratés : le suivant dépasse N
    await jouer(sec);
    await page.waitForSelector('.end-wrap', { timeout: 8000 });
    const f = await st();
    notes.push(f.lastNote); comptes.push(f.compte);
    etoiles.push(await page.evaluate(() => Stars.get('mj-60')));
  }
  ok('billes : verte, orange (partie trop longue), verte, verte', notes.join() === '1,2,1,1', notes.join());
  ok('compte cumulé : 1, 1 (la partie trop longue ne remet rien à zéro), 2, puis 0 à la montée', comptes.join() === '1,1,2,0', comptes.join());
  ok('l\'étoile ne vient que de la montée (0, 0, 0 puis 1), jamais d\'une partie sans faute seule', etoiles.join() === '0,0,0,1', etoiles.join());
  const finTxt = await page.evaluate(() => document.querySelector('.end-wrap').innerText);
  ok('écran de montée de niveau : l\'étoile est annoncée', /étoile/i.test(finTxt), finTxt);
  await rouvrir();
  const s1 = await st();
  ok('partie suivante : niveau 2 (4 trous / 6 couleurs), compte reparti à 0', s1.level === 1 && s1.trous === 4 && s1.couleurs === 6 && s1.compte === 0, JSON.stringify(s1));
  const punitifFin = await page.evaluate(() => /perdu|raté|échec|game over|défaite/i.test(document.getElementById('app').innerText));
  ok('zéro mot punitif en fin de partie', punitifFin === false);

  // ── Audio : le « Bravo » ne démarre pas sur le ding, l'écran de fin attend la fin réelle de la voix (garde-fou 8 s) ──
  const occupe = (v) => page.evaluate((x) => { window.__occ = x; if (!window.__occOrig) { window.__occOrig = SoundPool.occupe; SoundPool.occupe = () => window.__occ; } }, v);   // voix simulée : seule la valeur posée ici compte
  const gagnerReel = async () => {
    await page.evaluate(() => { window.__mjTest.setTestMode(false); window.__mjTest.gelerFin(false); window.__mjTest.setLevel(0); window.__mjTest.setCompte(0); });
    const sec = await page.evaluate(() => window.__mjTest.secret);
    await jouer(sec);
  };
  const consigne = () => page.locator('#instruction').textContent();
  await rouvrir();
  await occupe(true);                                    // un son/une voix « n'en finit pas »
  await gagnerReel();
  await page.waitForTimeout(900);
  ok('victoire : tant que le ding joue, la phrase « Bravo » n\'est pas encore dite', !/Bravo/.test(await consigne()));
  await page.waitForTimeout(1500);                       // t ≈ 2,4 s : garde-fou du ding (1,5 s) passé
  ok('victoire : la phrase « Bravo » part au plus tard après le garde-fou du ding, l\'écran de fin attend toujours', /Bravo/.test(await consigne()) && (await page.locator('.end-wrap').count()) === 0);
  await occupe(false);                                   // la voix finit
  await page.waitForSelector('.end-wrap', { timeout: 2500 });
  ok('victoire : l\'écran de fin arrive dès la fin de la voix (bien avant le garde-fou de 8 s)', true);
  await rouvrir();
  await occupe(true);                                    // la voix ne finit jamais : le garde-fou affiche la fin quand même
  await gagnerReel();
  const t0 = Date.now();
  await page.waitForSelector('.end-wrap', { timeout: 12000 });
  const dFin = Date.now() - t0;
  ok(`victoire : voix qui ne finit jamais → écran de fin tout de même après le garde-fou (${(dFin / 1000).toFixed(1)} s, entre 6 et 11 s)`, dFin >= 6000 && dFin <= 11000, String(dFin));
  await page.evaluate(() => { SoundPool.occupe = window.__occOrig; });

  // ════════════════════════════════════════════════════════════════════════════════════════════
  // Réglages : mode FACILE / DIFFICILE, nombre de trous débloqués, panneau, remise à zéro (parent)
  // ════════════════════════════════════════════════════════════════════════════════════════════
  await page.evaluate(() => { SoundPool.occupe = window.__occOrig; localStorage.clear(); });
  await rouvrir();
  const regl = () => page.evaluate(() => JSON.parse(localStorage.getItem('maxplay_reglages_mj-60') || 'null'));
  const rect = (sel) => page.evaluate((q) => [...document.querySelectorAll(q)].map((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, l: r.left, r: r.right, t: r.top, b: r.bottom }; }), sel);
  const d0 = await st();
  ok('réglages : départ en FACILE, 3 trous, rien de débloqué', d0.mode === 'facile' && d0.trous === 3 && d0.debloque === 0 && (await regl()) === null, JSON.stringify(d0));
  ok('le panneau ne s\'ouvre pas tout seul (rien entre l\'enfant et le jeu)', (await page.locator('#rg-panneau.on').count()) === 0);
  ok('facile : pas de carré mélangé, une petite rangée d\'indices à droite de chaque rangée', (await page.locator('.rclues').count()) === 0 && (await page.locator('.rline').count()) > 0 && (await page.locator('.stage.facile').count()) === 1);

  // Bouton réglages et panneau : cibles ≥ 48 px
  const btnR = (await rect("#btn-reglages"))[0];
  ok("bouton réglages dans la barre du haut : ≥ 48×48 px", btnR && btnR.w >= 48 && btnR.h >= 48 && btnR.t < 80, JSON.stringify(btnR));
  await page.click('#btn-reglages');
  await page.waitForTimeout(450);   // fin de l'animation d'ouverture (0,3 s) avant de mesurer
  ok('toucher le bouton ouvre le panneau', (await page.locator('#rg-panneau.on').count()) === 1);
  const cibles = await rect('#rg-panneau button');
  ok(`panneau : ${cibles.length} boutons, tous ≥ 48×48 px`, cibles.length === 7 && cibles.every((c) => c.w >= 47.5 && c.h >= 47.5), JSON.stringify(cibles));
  const verr = await page.evaluate(() => [4, 5].map((n) => { const b = document.querySelector(`#rg-panneau .rg-opt[data-n="${n}"]`); return { off: b.disabled, cadenas: !!b.querySelector('svg') }; }));
  ok('4 et 5 trous verrouillés : cadenas, non cliquables', verr.every((v) => v.off && v.cadenas), JSON.stringify(verr));
  await page.evaluate(() => { document.querySelector('#rg-panneau .rg-opt[data-n="5"]').click(); window.__mjTest.setTrous(4); });
  ok('un niveau verrouillé ne se choisit pas (clic et appel direct sans effet)', (await st()).trous === 3 && (await regl()) === null);
  await page.click('#rg-panneau .rg-opt:has-text("Difficile")');
  const dd = await st();
  ok('choisir DIFFICILE relance une partie avec le carré d\'indices, gardé en mémoire', dd.mode === 'difficile' && (await page.locator('.rclues').count()) > 0 && (await regl()).mode === 'difficile' && dd.historyLen === 0, JSON.stringify(dd));
  await page.click('#rg-fermer');
  ok('✕ ferme le panneau', (await page.locator('#rg-panneau.on').count()) === 0);
  await rouvrir();
  ok('réglage gardé après rechargement (difficile)', (await st()).mode === 'difficile' && (await page.locator('.rclues').count()) > 0);
  await page.evaluate(() => window.__mjTest.setMode('facile'));

  // Les deux modes comptent pour les parties sans faute ; la 3e franchit le niveau : débloque 4 trous ET bascule dessus
  await page.evaluate(() => window.__mjTest.setCompte(0));
  const modesJoues = [];
  for (const m of ['facile', 'difficile', 'facile']) {
    await rouvrir();
    await page.evaluate((x) => window.__mjTest.setMode(x), m);
    modesJoues.push((await st()).mode);
    await jouer(await page.evaluate(() => window.__mjTest.secret));
    await page.waitForSelector('.end-wrap', { timeout: 8000 });
  }
  const apres = await st();
  ok('les deux modes comptent : facile, difficile, facile = 3 parties sans faute → montée', modesJoues.join() === 'facile,difficile,facile' && apres.montee === true && apres.compte === 0, JSON.stringify(apres));
  ok('la montée bascule une fois sur 4 trous (réglage gardé)', (await regl()).trous === 4, JSON.stringify(await regl()));
  ok('après la montée, le niveau débloqué est à jour tout de suite (4 trous, sans recharger)', apres.debloque === 1, JSON.stringify(apres));
  await rouvrir();
  const d1 = await st();
  ok('rouvert : 4 trous, mode facile gardé, 4 débloqué', d1.trous === 4 && d1.mode === 'facile' && d1.debloque === 1, JSON.stringify(d1));
  await page.click('#btn-reglages');
  const verr2 = await page.evaluate(() => [3, 4, 5].map((n) => { const b = document.querySelector(`#rg-panneau .rg-opt[data-n="${n}"]`); return { n, off: b.disabled, cadenas: !!b.querySelector('svg'), on: b.getAttribute('aria-pressed') }; }));
  ok('panneau : 3 et 4 libres (4 choisi), 5 encore verrouillé', JSON.stringify(verr2.map((v) => [v.n, v.off, v.cadenas, v.on])) === JSON.stringify([[3, false, false, 'false'], [4, false, false, 'true'], [5, true, true, 'false']]), JSON.stringify(verr2));
  await page.click('#rg-panneau .rg-opt[data-n="3"]');
  ok('choisir 3 trous : nouvelle partie à 3 trous / 5 couleurs, gardé', (await st()).trous === 3 && (await st()).couleurs === 5 && (await regl()).trous === 3);
  const sec3 = await page.evaluate(() => window.__mjTest.secret);
  await page.click('#rg-fermer');
  await jouer(sec3);
  await page.waitForSelector('.end-wrap', { timeout: 8000 });
  ok('s\'entraîner sur un niveau plus bas que le dernier débloqué ne compte pas pour monter', (await st()).compte === 0 && (await st()).montee === false);
  await rouvrir();
  ok('rechargé : le choix de 3 trous est gardé (4 reste débloqué)', (await st()).trous === 3 && (await st()).debloque === 1);

  // Réglages fermés pendant la fin d'une partie gagnée (ding, voix, montée) : un choix relancerait une partie et l'écran de fin ne viendrait jamais
  await page.evaluate(() => window.__mjTest.gelerFin(true));
  await jouer(await page.evaluate(() => window.__mjTest.secret));
  const avantDing = await st();
  const tente = await page.evaluate(() => ({ m: window.__mjTest.setMode('difficile'), t: window.__mjTest.setTrous(4) }));
  await page.click('#btn-reglages');
  await page.waitForTimeout(400);
  const pendant = await st();
  ok('réglage tenté pendant le ding de victoire : refusé (mode, trous, panneau, réglages gardés, partie intacte)',
    avantDing.busy && tente.m === false && tente.t === false && (await page.locator('#rg-panneau.on').count()) === 0 && pendant.mode === avantDing.mode && pendant.trous === avantDing.trous && pendant.busy && pendant.historyLen === avantDing.historyLen && (await regl()).mode !== 'difficile',
    JSON.stringify({ avantDing, tente, pendant }));
  await rouvrir();

  // Indices positionnels (facile) : un cas par état — bon, ailleurs, absent — dans les trous du niveau 2
  await page.click('#btn-reglages'); await page.click('#rg-panneau .rg-opt[data-n="4"]'); await page.click('#rg-fermer');
  await page.evaluate(() => window.__mjTest.setSecret([0, 1, 2, 3]));
  await page.click('.pal[data-i="0"]');
  await page.evaluate(() => window.__mjTest.place(0));   // même dino une 2e fois : refusé (le pion déjà posé est grisé)
  ok('jamais deux fois le même dino dans une rangée (donc jamais de doublon à indicer)', (await st()).current.filter((c) => c === 0).length === 1);
  await page.click('.hole[data-h="0"]');
  for (const c of [0, 2, 4, 5]) await page.click(`.pal[data-i="${c}"]`);
  await page.click('#btn-ok');   // code 0,1,2,3 · essai 0,2,4,5 : trou 1 bon, trou 2 ailleurs, trous 3 et 4 absents
  await page.waitForTimeout(800);
  const marques = await page.evaluate(() => [...document.querySelectorAll('.rrow[data-r="0"] .slot')].map((sl) => (sl.querySelector('.mk') ? sl.querySelector('.mk').className.replace('mk', '').replace('fresh', '').trim() : 'rien')));
  ok('facile : marque noire sous le bon dino, blanche sous celui qui est ailleurs, petit trou vide sous les absents', marques.join() === 'b,w,e,e', marques.join());
  await page.evaluate(() => window.__mjTest.setSecret([2, 3, 0, 5]));
  await jouer([0, 1, 2, 3]);   // 0 et 2 présents mais ailleurs, 3 aussi, 1 absent
  const marques2 = await page.evaluate(() => [...document.querySelectorAll('.rrow[data-r="1"] .slot')].map((sl) => (sl.querySelector('.mk') ? sl.querySelector('.mk').className.replace('mk', '').replace('fresh', '').trim() : 'rien')));
  ok('facile : seconde rangée (code 2,3,0,5 ; essai 0,1,2,3) → w,e,w,w', marques2.join() === 'w,e,w,w', marques2.join());
  const forme = await page.evaluate(() => { const b = getComputedStyle(document.querySelector('.mk.b')), w = getComputedStyle(document.querySelector('.mk.w')); return { b: b.backgroundImage !== 'none' && b.borderTopWidth === '0px', w: parseFloat(w.borderTopWidth) >= 3 && w.backgroundImage === 'none' }; });
  ok('formes différentes (disque plein / anneau), pas seulement la couleur', forme.b && forme.w, JSON.stringify(forme));
  const geo = await page.evaluate(() => {
    const sl = document.querySelector('.rrow[data-r="0"] .slot'), mk = sl.querySelector('.mk').getBoundingClientRect(), s = sl.getBoundingClientRect(), p = sl.querySelector('.pion').getBoundingClientRect();
    return { mkTop: mk.top, slotBas: s.bottom, pionBas: p.bottom, dansLigne: mk.bottom <= document.querySelector('.rrow[data-r="0"]').getBoundingClientRect().bottom + 0.5, horizontal: mk.left >= s.left - 0.5 && mk.right <= s.right + 0.5 };
  });
  ok('la marque est SOUS le trou : ne couvre pas la tête du dino, reste dans sa rangée', geo.mkTop >= geo.slotBas - 1 && geo.dansLigne && geo.horizontal, JSON.stringify(geo));
  const ctr2 = await page.evaluate(() => {
    const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const C = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const cs = getComputedStyle(document.querySelector('.stage'));
    const hex = (v) => { v = v.trim(); return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)); };
    const bois = [110, 60, 40];
    return { anneauBlanc: C(hex(cs.getPropertyValue('--peg-blanc')), bois), liseréNoir: C(hex(cs.getPropertyValue('--peg-noir-bord')), bois), noirSurLiseré: C(hex(cs.getPropertyValue('--peg-noir')), hex(cs.getPropertyValue('--peg-noir-bord'))) };
  });
  ok('marques : contraste ≥ 3:1 sur le bois (anneau blanc, liseré du disque noir, disque contre son liseré)', Object.values(ctr2).every((v) => v >= 3), JSON.stringify(ctr2));
  const ariaMk = await page.evaluate(() => [...document.querySelectorAll('.slot .mk')].every((m) => m.getAttribute('role') === 'img' && m.getAttribute('aria-label')));
  ok('chaque marque a son libellé (aria-label)', ariaMk);

  // Difficile = comportement actuel : carré mélangé noirs, blancs, vides ; aucune marque sous les trous
  await page.evaluate(() => window.__mjTest.setMode('difficile'));
  await page.evaluate(() => window.__mjTest.setSecret([0, 1, 2, 3]));
  await jouer([0, 2, 4, 5]);
  const cl = await clueClasses(0);
  ok('difficile : carré mélangé b,w,e,e (jamais la position) et aucune marque sous les trous', cl.join() === 'b,w,e,e' && (await page.locator('.mk').count()) === 0, cl.join());

  // Mise en page : 360 et 320, facile et difficile, 3 / 4 / 5 trous, une rangée validée
  for (const [w, h] of [[360, 740], [320, 568]]) {
    for (const m of ['facile', 'difficile']) {
      for (let lv = 0; lv < 3; lv++) {
        await page.setViewportSize({ width: w, height: h });
        await page.evaluate(([mm, l, sec]) => { window.__mjTest.setMode(mm); window.__mjTest.setLevel(l); window.__mjTest.setSecret(sec); }, [m, lv, SECS[lv]]);   // code connu : l'essai « décalé » ne peut jamais gagner par hasard
        await jouer(faux(SECS[lv]));
        await page.waitForTimeout(750);
        const g = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth, R = (e) => e.getBoundingClientRect();
          const holes = [...document.querySelectorAll('.rrow.active .hole')].map(R);
          const done = document.querySelector('.rrow.done'), slots = R(done.querySelector('.rslots'));
          const row = R(done), gear = R(document.getElementById('btn-reglages'));
          return { vw, scrollW: document.documentElement.scrollWidth, holes: holes.length, holeMin: Math.min(...holes.map((x) => Math.min(x.width, x.height))), rowDans: row.left >= -0.5 && row.right <= vw + 0.5, slotsDans: slots.left >= -0.5 && slots.right <= vw + 0.5, gear: Math.min(gear.width, gear.height), clue: !!done.querySelector('.rclues'), mk: done.querySelectorAll('.slot .mk').length, mkMin: Math.min(...[...done.querySelectorAll('.slot .mk')].map((e) => Math.min(R(e).width, R(e).height)), 99), ligne: [...done.querySelectorAll('.rl .mk')].map((e) => e.className.replace('mk', '').replace('fresh', '').trim()).join(), dessous: [...done.querySelectorAll('.slot .mk')].map((e) => e.className.replace('mk', '').replace('fresh', '').trim()).join(), ligneMin: Math.min(...[...done.querySelectorAll('.rl .mk')].map((e) => R(e).width), 99), ligneDans: done.querySelector('.rline') ? (R(done.querySelector('.rl')).right <= row.right + 0.5 && R(done.querySelector('.rl')).left >= slots.right - 0.5) : null, mkDans: [...done.querySelectorAll('.slot .mk')].every((e) => R(e).bottom <= row.bottom + 0.5 && R(e).top >= R(e.parentElement).bottom - 1) };
        });
        ok(`${w}px ${m} ${NIVEAUX[lv].trous} trous : aucun débordement, trous ≥ 48 px, bouton réglages ≥ 48 px`,
          g.scrollW <= g.vw && g.rowDans && g.slotsDans && g.holes === NIVEAUX[lv].trous && g.holeMin >= 47.5 && g.gear >= 48, JSON.stringify(g));
        if (m === 'facile') ok(`${w}px facile ${NIVEAUX[lv].trous} trous : rangée de droite identique, case par case, aux marques du dessous (${g.ligne}), à droite des trous, sans chevaucher`, g.ligne === g.dessous && g.ligne.split(',').length === NIVEAUX[lv].trous && g.ligneDans === true && g.ligneMin >= 6, JSON.stringify(g));
        if (m === 'facile') ok(`${w}px facile ${NIVEAUX[lv].trous} trous : marques ≥ 20 px (mesuré ${Math.round(g.mkMin)}), dans la bande sous le trou et dans leur rangée`, g.mkMin >= 20 && g.mkDans, JSON.stringify(g));
        ok(`${w}px ${m} ${NIVEAUX[lv].trous} trous : ${m === 'facile' ? 'marques sous les trous, pas de carré' : 'carré d\'indices, pas de marques'}`, m === 'facile' ? (g.clue === false && g.mk > 0) : (g.clue === true && g.mk === 0), JSON.stringify(g));
      }
    }
  }
  // Caches « ? » du code : chacun ENTIER dans la zone visible du plateau, facile comme difficile, au départ et après 2 rangées validées
  for (const [w, h] of [[360, 740], [360, 640], [320, 568]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const m of ['facile', 'difficile']) {
      for (let lv = 0; lv < 3; lv++) {
        await page.evaluate(([mm, l, sec]) => { window.__mjTest.setMode(mm); window.__mjTest.setLevel(l); window.__mjTest.setSecret(sec); }, [m, lv, SECS[lv]]);   // code connu : l'essai « décalé » ne peut jamais gagner par hasard
        for (const apres of [0, 2]) {
          if (apres) { await jouer(faux(SECS[lv])); await jouer(faux(SECS[lv])); }
          await page.waitForTimeout(apres ? 700 : 150);
          const c = await page.evaluate(() => {
            const R = (e) => e.getBoundingClientRect(), bd = R(document.querySelector('.board')), st = document.querySelector('.stage');
            const cs = [...document.querySelectorAll('#codebox .cache')].map(R);
            return { n: cs.length, hautDehors: Math.max(...cs.map((x) => bd.top - x.top)), basDehors: Math.max(...cs.map((x) => x.bottom - bd.bottom)), plateauCoupe: bd.top < R(st).top - 0.5, defile: st.scrollTop };
          });
          ok(`${w}×${h} ${m} ${NIVEAUX[lv].trous} trous ${apres ? 'après 2 rangées' : 'au départ'} : ${c.n} caches « ? » entiers dans le plateau, plateau non coupé`,
            c.n === NIVEAUX[lv].trous && c.hautDehors <= 0.5 && c.basDehors <= 0.5 && !c.plateauCoupe && c.defile === 0, JSON.stringify(c));
        }
      }
    }
  }

  // Consigne qui passe de 1 à 2 lignes pendant un vrai essai, SANS redimensionner ni recharger : la zone de jeu rétrécit, le plateau
  // doit suivre (bas du bouton dans l'écran, rien ne déborde). Le contrôle « aucun défilement » d'avant ne voyait pas ce cas : il
  // mesurait après un redimensionnement ou un rechargement, et en navigateur de bureau la barre de défilement qui apparaît change
  // la largeur du plateau et relance le calcul à elle seule — sur téléphone (barre superposée) rien ne le relançait. Ici on coupe
  // donc l'observation du plateau (comme sur téléphone) : seule l'observation de la zone de jeu peut corriger.
  await page.addInitScript(() => {
    const O = window.ResizeObserver;
    window.ResizeObserver = class extends O {
      observe(t, o) { if (sessionStorage.getItem('mj60SansPlateau') && t.classList && t.classList.contains('board')) return; super.observe(t, o); }
    };
  });
  await page.evaluate(() => sessionStorage.setItem('mj60SansPlateau', '1'));
  const mesureZone = () => page.evaluate(() => {
    const R = (e) => e.getBoundingClientRect(), st = document.querySelector('.stage');
    return { consigne: Math.round(R(document.getElementById('instruction').closest('.mp-consigne') || document.getElementById('instruction')).height), deborde: st.scrollHeight - st.clientHeight, btnBas: Math.round(R(document.getElementById('btn-ok')).bottom), traiBas: Math.round(R(document.querySelector('.tray')).bottom), vh: window.innerHeight, scroll: st.scrollTop };
  });
  for (const [w, h] of [[360, 740], [360, 640], [320, 568]]) {
    for (const m of ['facile', 'difficile']) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate((mm) => window.__mjTest.setMode(mm), m);
      await rouvrir();                       // rechargement AVANT le cas, pour partir d'un état propre ; le cas lui-même ne recharge ni ne redimensionne
      await page.evaluate((mm) => window.__mjTest.setMode(mm), m);
      await page.evaluate(() => window.__mjTest.setLevel(0));
      const av = await mesureZone();
      await jouer(faux(await page.evaluate(() => window.__mjTest.secret)));          // vrai essai : « Un pion blanc ? / Un rond blanc ? Un dino doit changer de place ! » = 2 lignes
      await page.waitForTimeout(700);
      const ap = await mesureZone();
      ok(`${w}×${h} ${m} : vrai essai, consigne ${av.consigne} → ${ap.consigne} px (1 → 2 lignes), sans redimensionner : zone de jeu sans débordement (${ap.deborde} px), bas du bouton ${ap.btnBas} ≤ ${ap.vh}`,
        ap.consigne > av.consigne && ap.deborde <= 1 && ap.btnBas <= ap.vh && ap.traiBas <= ap.vh && ap.scroll === 0, JSON.stringify({ av, ap }));
    }
  }
  await page.evaluate(() => sessionStorage.removeItem('mj60SansPlateau'));
  await page.setViewportSize({ width: 360, height: 740 });

  // Panneau de réglages à 320×568 : tout visible sans défiler, ligne « Maintiens 2 secondes » comprise, cibles ≥ 48 px
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => window.__mjTest.setLevel(2));
  await page.click('#btn-reglages');
  await page.waitForTimeout(450);
  const pan = await page.evaluate(() => {
    const R = (e) => e.getBoundingClientRect(), box = document.getElementById('rg-panneau'), h = R(document.querySelector('.rg-aide'));
    const bs = [...box.querySelectorAll('button')].map(R);
    return { defile: box.scrollHeight > box.clientHeight + 1, aideBas: h.bottom, vh: window.innerHeight, aideHaut: h.top, boxHaut: R(box).top, min: Math.min(...bs.map((b) => Math.min(b.width, b.height))), horiz: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  });
  ok('320×568 : le panneau ne défile pas, « Maintiens 2 secondes » visible, cibles ≥ 48 px, pas de débordement', !pan.defile && pan.aideBas <= pan.vh && pan.aideHaut >= pan.boxHaut && pan.min >= 47.5 && !pan.horiz, JSON.stringify(pan));
  await page.click('#rg-fermer');
  // Règle (savant fou) : suit le mode — marques sous chaque dino en facile, carré mélangé en difficile
  await page.setViewportSize({ width: 360, height: 740 });
  const regleTxt = () => page.evaluate(() => [...document.querySelectorAll('#ri-panneau .etape')].map((e) => e.textContent).join(' | '));
  await page.evaluate(() => window.__mjTest.setMode('facile'));
  const rf = await regleTxt();
  await page.evaluate(() => window.__mjTest.setMode('difficile'));
  const rd = await regleTxt();
  await page.evaluate(() => window.__mjTest.setMode('facile'));
  const rf2 = await regleTxt();
  ok('règle : facile = ronds sous chaque dino (pas de carré) ; difficile = carré ; retour en facile', /sous chaque dino/.test(rf) && !/carré/.test(rf) && /carré/.test(rd) && !/sous chaque dino/.test(rd) && rf2 === rf, rf + ' // ' + rd);
  await page.setViewportSize({ width: 360, height: 740 });

  // Remise à zéro : appui long 2 s dans le panneau, puis confirmation ; n'efface que mj-60
  await rouvrir();
  await page.evaluate(() => {
    localStorage.setItem('maxplay_autre_jeu_test', 'garde');
    localStorage.setItem('golden_stars_mj-99', '2');
    const d = JSON.parse(localStorage.getItem('maxplay_progress') || '{"version":1,"games":{},"sessions":[]}');
    d.games['mj-99'] = { plays: 3, history: [{ questions: 4, correct: 4, score: 0, maxScore: 0 }] };
    d.sessions.push({ gameId: 'mj-99', score: 1, maxScore: 1 });
    localStorage.setItem('maxplay_progress', JSON.stringify(d));
    window.__mjTest.setCompte(2);
  });
  const avant = await page.evaluate(() => ({ stars: Stars.get('mj-60'), compte: localStorage.getItem('maxplay_sansfaute_mj-60'), reg: localStorage.getItem('maxplay_reglages_mj-60') }));
  ok('avant la remise à zéro : étoile, compte et réglages de mj-60 présents', avant.stars === 1 && avant.compte === '2' && !!avant.reg, JSON.stringify(avant));
  await page.click('#btn-reglages');
  const messages = [];
  let reponse = 'dismiss';
  page.on('dialog', (dlg) => { messages.push(dlg.message()); return reponse === 'accept' ? dlg.accept() : dlg.dismiss(); });
  const maintenir = async (ms) => {
    const b = (await rect('#rg-raz'))[0];
    await page.mouse.move(b.l + b.w / 2, b.t + b.h / 2); await page.mouse.down(); await page.waitForTimeout(ms); await page.mouse.up();
  };
  await maintenir(500);
  ok('appui court sur « Remettre à zéro » : rien ne se passe, aucune question', messages.length === 0 && (await page.evaluate(() => Stars.get('mj-60'))) === 1);
  await maintenir(2300);
  ok('appui long 2 s : une confirmation en texte est demandée', messages.length === 1 && /zéro/.test(messages[0]), messages.join('|'));
  ok('confirmation refusée : rien n\'est effacé', (await page.evaluate(() => Stars.get('mj-60'))) === 1 && (await page.evaluate(() => localStorage.getItem('maxplay_sansfaute_mj-60'))) === '2');
  reponse = 'accept';
  await maintenir(2300);
  // la page se recharge (en-tête, piste et étoiles repartent propres) ; la clé « règle déjà vue » est effacée : la règle se remontre toute seule
  await page.waitForLoadState('load');
  await page.waitForSelector('#ri-panneau.on', { timeout: 8000 });
  await page.click('#ri-ok');
  await page.evaluate(() => window.__mjTest.setTestMode(true));
  const apres0 = await page.evaluate(() => ({
    st: window.__mjTest.state, stars: Stars.get('mj-60'),
    cles: ['maxplay_sansfaute_mj-60', 'maxplay_reglages_mj-60', 'golden_stars_mj-60', 'golden_openlvl_mj-60', 'maxplay_resume_mj-60'].map((k) => localStorage.getItem(k)),
    autre: localStorage.getItem('maxplay_autre_jeu_test'), autreEtoiles: localStorage.getItem('golden_stars_mj-99'),
    prog: JSON.parse(localStorage.getItem('maxplay_progress')), pressed: [...document.querySelectorAll('#rg-panneau .rg-opt[aria-pressed="true"]')].map((b) => b.dataset.n || b.textContent.slice(0, 6))
  }));
  ok('remise à zéro : repart à 3 trous, facile, 0 étoile, plus rien de débloqué', apres0.st.trous === 3 && apres0.st.mode === 'facile' && apres0.st.debloque === 0 && apres0.stars === 0 && apres0.st.historyLen === 0, JSON.stringify(apres0.st));
  ok('remise à zéro : compte, réglages, clés golden et progression de mj-60 effacés', apres0.cles.every((v) => v === null) && !('mj-60' in apres0.prog.games) && !apres0.prog.sessions.some((x) => x.gameId === 'mj-60'), JSON.stringify(apres0.cles));
  ok('remise à zéro : les autres jeux et clés étrangères survivent', apres0.autre === 'garde' && apres0.autreEtoiles === '2' && apres0.prog.games['mj-99'] && apres0.prog.games['mj-99'].plays === 3 && apres0.prog.sessions.some((x) => x.gameId === 'mj-99'), JSON.stringify(apres0.prog));
  await page.click('#btn-reglages');
  ok('remise à zéro : le panneau montre 3 trous choisis, 4 et 5 verrouillés', await page.evaluate(() => document.querySelector('#rg-panneau .rg-opt[data-n="3"]').getAttribute('aria-pressed') === 'true' && document.querySelector('#rg-panneau .rg-opt[data-n="4"]').disabled));
  ok('remise à zéro : étoiles de l\'en-tête vides (3 vides, aucune pleine)', await page.evaluate(() => document.querySelectorAll('#track-stars .off').length === 3));
  // Fin de spec sur l'écran de fin standard (contrôle du harnais) : une partie gagnée après la remise à zéro
  await page.click('#rg-fermer');
  await jouer(await page.evaluate(() => window.__mjTest.secret));
  await page.waitForSelector('.end-wrap', { timeout: 8000 });
}
