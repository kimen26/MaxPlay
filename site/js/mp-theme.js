// ─────────────────────────────────────────────────────────────────────────
//  mp-theme.js — Applique le Design System MaxPlay v1 (mp-theme.css)
//  1. Ambiance : localStorage['maxplay_ambiance'] → <body data-ambiance="…">
//     (6 ambiances : nuit·jungle·ville·espace·arcade·musee — défaut : nuit)
//  2. Teinte avatar : --h-avatar = teinte (hue) de la couleur la PLUS SATURÉE
//     des 3 couleurs de l'avatar (maxplay_avatar_cfg via Avatar.getColors()
//     ou lecture directe du localStorage si avatar-picker.js absent).
//  Usage : <script src="js/mp-theme.js"></script> après mp-theme.css.
//  3. Mode léger : <html data-perf="leger|complet"> (animations allégées sur
//     vieux appareils) — API window.PerfMode, bloc « Perf » en bas de fichier.
//  API : window.MPTheme = { setAmbiance(a), refresh(), AMBIANCES }
// ─────────────────────────────────────────────────────────────────────────
(function (global) {
  var AMBIANCES = ['nuit', 'jungle', 'ville', 'espace', 'arcade', 'musee'];
  var KEY_AMB = 'maxplay_ambiance';

  function storedAmbiance() {
    try {
      var a = localStorage.getItem(KEY_AMB);
      return AMBIANCES.indexOf(a) >= 0 ? a : 'nuit';
    } catch (e) { return 'nuit'; }
  }

  function avatarColors() {
    // via avatar-picker.js si chargé, sinon lecture directe (même format)
    try {
      if (global.Avatar && global.Avatar.getColors) return global.Avatar.getColors();
      var c = JSON.parse(localStorage.getItem('maxplay_avatar_cfg') || 'null');
      return (c && c.targets && c.targets.length) ? c.targets : null;
    } catch (e) { return null; }
  }

  // hue (0-360) de la couleur la plus saturée d'une liste de couleurs
  // (hex "#rrggbb" OU triplets [r,g,b] — format stocké par avatar-picker)
  function dominantHue(colorList) {
    var best = null, bestSat = -1;
    (colorList || []).forEach(function (col) {
      var r, g, b;
      if (Array.isArray(col) && col.length >= 3) {
        r = col[0] / 255; g = col[1] / 255; b = col[2] / 255;
      } else {
        var m = /^#?([0-9a-f]{6})$/i.exec(col || '');
        if (!m) return;
        var n = parseInt(m[1], 16);
        r = ((n >> 16) & 255) / 255; g = ((n >> 8) & 255) / 255; b = (n & 255) / 255;
      }
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      var l = (mx + mn) / 2;
      var s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
      if (s <= bestSat) return;
      var h = 0;
      if (d > 0) {
        if (mx === r) h = ((g - b) / d) % 6;
        else if (mx === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h = Math.round(h * 60); if (h < 0) h += 360;
      }
      bestSat = s; best = h;
    });
    return best;
  }

  function refresh() {
    var body = document.body;
    if (body && !body.hasAttribute('data-ambiance-lock')) {
      body.setAttribute('data-ambiance', storedAmbiance());
    }
    var hue = dominantHue(avatarColors());
    if (hue !== null && hue !== undefined) {
      document.documentElement.style.setProperty('--h-avatar', String(hue));
    }
  }

  function setAmbiance(a) {
    if (AMBIANCES.indexOf(a) < 0) return;
    try { localStorage.setItem(KEY_AMB, a); } catch (e) {}
    refresh();
  }

  if (document.body) refresh();
  else document.addEventListener('DOMContentLoaded', refresh);

  global.MPTheme = { setAmbiance: setAmbiance, refresh: refresh, AMBIANCES: AMBIANCES, dominantHue: dominantHue };

  // ── Mode léger (perf) ────────────────────────────────────────────────
  // Réglage LOCAL à l'appareil (jamais synchronisé : absent de cloud.js STATE_KEYS).
  //   maxplay_perf_mode    : 'auto' (défaut) | 'complet' | 'leger'
  //   maxplay_perf_measure : {mode, ts, avg, slow} dernière mesure du mode auto
  var PERF_KEY = 'maxplay_perf_mode';
  var PERF_MEAS_KEY = 'maxplay_perf_measure';
  var PERF_VALUES = ['auto', 'complet', 'leger'];
  var PERF_ACC_KEY = 'maxplay_perf_acc';      // cumul en cours {n, sum, slow}, partagé entre pages
  var PERF_REMEASURE_MS = 7 * 24 * 3600 * 1000; // re-mesure au plus tous les 7 jours
  var PERF_MIN_SAMPLES = 120;                 // images à cumuler (sur plusieurs célébrations) avant de décider
  var PERF_MAX_DT_MS = 1000;                  // un écart > 1 s = onglet masqué : jeté
  var PERF_PERSIST_EVERY = 20;                // écriture du cumul dans localStorage tous les N échantillons
  var PERF_AVG_MS_MAX = 22;                   // moyenne > 22 ms/image (< ~45 i/s) => léger
  var PERF_SLOW_FRAME_MS = 50;                // une image > 50 ms est « lente »
  var PERF_SLOW_RATIO_MAX = 0.10;             // > 10 % d'images lentes => léger

  function perfGetSetting() {
    try {
      var v = localStorage.getItem(PERF_KEY);
      return PERF_VALUES.indexOf(v) >= 0 ? v : 'auto';
    } catch (e) { return 'auto'; }
  }
  function perfReadMeasure() {
    try {
      var m = JSON.parse(localStorage.getItem(PERF_MEAS_KEY) || 'null');
      if (m && (m.mode === 'leger' || m.mode === 'complet') && typeof m.ts === 'number') return m;
    } catch (e) {}
    return null;
  }
  function perfEffective() {
    var v = perfGetSetting();
    if (v !== 'auto') return v;
    var m = perfReadMeasure();
    return m ? m.mode : 'complet';
  }
  function perfApply() {
    var eff = perfEffective();
    document.documentElement.setAttribute('data-perf', eff);
    try { global.dispatchEvent(new CustomEvent('maxplay:perf', { detail: { mode: eff } })); } catch (e) {}
    return eff;
  }
  function perfSet(v) {
    if (PERF_VALUES.indexOf(v) < 0) return perfEffective();
    try { localStorage.setItem(PERF_KEY, v); } catch (e) {}
    var eff = perfApply();
    perfDue = perfComputeDue();
    return eff;
  }

  // Mesure PASSIVE : les vraies célébrations (MaxFX, boucle rAF de makeFx) envoient l'écart
  // entre images via PerfMode.sample(dt). Aucune charge synthétique. Seulement en mode 'auto',
  // tant qu'aucune mesure de moins de 7 jours n'existe. Une mesure 'leger' est définitive :
  // re-mesurer sous mode léger (charge réduite) ferait repasser l'appareil en 'complet', qui
  // saccaderait 7 jours avant de redescendre (yo-yo). Seuls les parents la lèvent (bouton).
  var perfDue = false;
  function perfComputeDue() {
    if (perfGetSetting() !== 'auto') return false;
    var m = perfReadMeasure();
    if (m && m.mode === 'leger') return false;
    return !m || Date.now() - m.ts >= PERF_REMEASURE_MS;
  }
  function perfReadAcc() {
    try {
      var a = JSON.parse(localStorage.getItem(PERF_ACC_KEY) || 'null');
      if (a && a.n >= 0 && a.sum >= 0 && a.slow >= 0) return a;
    } catch (e) {}
    return { n: 0, sum: 0, slow: 0 };
  }
  var perfAcc = perfReadAcc();
  function perfPersistAcc() {
    try { localStorage.setItem(PERF_ACC_KEY, JSON.stringify(perfAcc)); } catch (e) {}
  }
  function perfSample(dt) {
    if (!perfDue || !(dt > 0) || dt > PERF_MAX_DT_MS) return;
    perfAcc.n++; perfAcc.sum += dt;
    if (dt > PERF_SLOW_FRAME_MS) perfAcc.slow++;
    if (perfAcc.n < PERF_MIN_SAMPLES) { if (perfAcc.n % PERF_PERSIST_EVERY === 0) perfPersistAcc(); return; }
    var avg = perfAcc.sum / perfAcc.n;
    var res = {
      mode: (avg > PERF_AVG_MS_MAX || perfAcc.slow / perfAcc.n > PERF_SLOW_RATIO_MAX) ? 'leger' : 'complet',
      ts: Date.now(), avg: Math.round(avg * 10) / 10, slow: perfAcc.slow
    };
    try { localStorage.setItem(PERF_MEAS_KEY, JSON.stringify(res)); localStorage.removeItem(PERF_ACC_KEY); } catch (e) {}
    perfAcc = { n: 0, sum: 0, slow: 0 };
    perfDue = false;
    perfApply();
  }

  perfApply(); // dès l'exécution du script : l'attribut est posé avant le premier rendu des animations
  perfDue = perfComputeDue();

  global.PerfMode = {
    get: perfGetSetting,            // réglage choisi : 'auto' | 'complet' | 'leger'
    set: perfSet,                   // applique + mémorise ; retourne le mode effectif
    effective: perfEffective,       // 'complet' | 'leger' réellement appliqué
    measured: perfReadMeasure,      // dernière mesure auto ({mode, ts, avg, slow}) ou null
    sample: perfSample              // écart entre 2 images (ms), appelé par les célébrations (mode auto)
  };
})(window);
