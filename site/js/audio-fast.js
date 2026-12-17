// ─────────────────────────────────────────────────────────────────────────
//  audio-fast.js — Sons instantanés sur iPad (Web Audio derrière `new Audio`)
//
//  Problème (2026-12-17) : tout le site joue ses MP3 avec `new Audio(src).play()`.
//  Sur Safari iOS c'est le chemin le plus lent : iOS ignore le préchargement,
//  chaque `new Audio` re-télécharge/re-décode au moment du play() → 300 ms à 1 s
//  de blanc avant la consigne ou le bruitage, même depuis le cache du SW.
//
//  Solution SANS toucher aux jeux : ce script remplace `window.Audio` par une
//  version qui garde EXACTEMENT la même API (play/pause/volume/currentTime/
//  duration/paused/ended/loop/readyState + événements play/playing/pause/ended/
//  error/loadedmetadata, et les propriétés on<event>) :
//    • son court déjà DÉCODÉ en mémoire  → joué par Web Audio, départ immédiat ;
//    • sinon                              → vrai `Audio` natif, comme avant, et
//      le fichier est décodé en tâche de fond pour la fois suivante (si ≤ 15 s).
//  Chaque page RETIENT ses sons courts (localStorage) et les décode à
//  l'ouverture suivante : dès la 2e partie, tout part instantanément.
//
//  Filets (jamais pire qu'avant) :
//    • audio pas encore débloqué par un geste → bascule sur l'`Audio` natif ;
//    • fichiers longs (fiches dino 20-35 s, musiques) → toujours natifs ;
//    • budget mémoire plafonné (LRU) ; `?audiofast=0` dans l'URL coupe tout.
//
//  Inclus en <head> de toutes les pages, juste après js/sw-register.js.
//  API : AudioFast.ctx() · warm(urls) · prefetch(urls) · isReady(url) · stats()
// ─────────────────────────────────────────────────────────────────────────
(function (global) {
  'use strict';
  var NativeAudio = global.Audio;
  var AC = global.AudioContext || global.webkitAudioContext;
  if (!NativeAudio || !AC || !global.fetch || !global.Promise || !global.Map) return;
  if (NativeAudio.__audioFast) return; // déjà installé
  try { new EventTarget(); } catch (e) { return; } // Safari < 14 : on ne touche à rien
  if (/[?&]audiofast=0(&|$)/.test(global.location.search)) return;
  // file:// (harnais CI, ouverture locale) : fetch y est interdit → comportement d'origine.
  if (!/^https?:$/.test(global.location.protocol)) return;

  var MAX_DECODE_S = 15;                // au-delà : lecture native
  var MAX_BYTES = 900 * 1024;           // garde-fou avant décodage
  var BUDGET = 64 * 1024 * 1024;        // octets PCM gardés en mémoire (LRU)
  var LEARN_PAGE = 50, LEARN_SHARED = 40;
  var PARALLEL = 3;                     // décodages simultanés
  var RESUME_WAIT_MS = 350;             // attente max d'un contexte qui se réveille

  // ── Contexte unique (partagé avec sounds.js via AudioFast.ctx()) ──────────
  var ctx = null;
  function getCtx() {
    if (!ctx) { try { ctx = new AC(); } catch (e) { ctx = null; } }
    return ctx;
  }
  // iOS 16.4+ : catégorie « lecture » comme un <audio>, sinon Web Audio se tait
  // quand l'iPad est en mode silencieux alors que les MP3 natifs, eux, jouaient.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}

  // Déblocage : iOS n'autorise le son qu'APRÈS un geste, et peut rendormir le
  // contexte (appel, mise en veille). On le réveille à chaque geste (capture).
  var debloque = false;
  function unlock() {
    var c = getCtx();
    if (!c) return;
    if (c.state !== 'running') { try { c.resume(); } catch (e) {} }
    if (!debloque) {
      debloque = true;
      try {
        var s = c.createBufferSource();
        s.buffer = c.createBuffer(1, 1, 22050);
        s.connect(c.destination);
        s.start(0);
      } catch (e) {}
    }
  }
  ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'].forEach(function (t) {
    global.addEventListener(t, unlock, { capture: true, passive: true });
  });
  function aEuUnGeste() {
    var ua = navigator.userActivation;
    return ua ? !!ua.hasBeenActive : debloque;
  }

  // ── Cache de sons décodés ─────────────────────────────────────────────────
  var cache = new Map();  // href → { buf, size, t, p, bad }
  var used = 0;
  function abs(src) {
    try { return new URL(String(src), global.document.baseURI).href; } catch (e) { return null; }
  }
  function evict() {
    if (used <= BUDGET) return;
    var arr = [];
    cache.forEach(function (v, k) { if (v.buf) arr.push([k, v]); });
    arr.sort(function (a, b) { return a[1].t - b[1].t; });
    for (var i = 0; i < arr.length && used > BUDGET; i++) {
      used -= arr[i][1].size;
      cache.delete(arr[i][0]);
    }
  }
  function decode(c, ab) {
    // Forme à callbacks : seule forme sur les vieux webkitAudioContext.
    return new Promise(function (res, rej) {
      try {
        var p = c.decodeAudioData(ab, res, rej);
        if (p && typeof p.then === 'function') p.then(res, rej);
      } catch (e) { rej(e); }
    });
  }
  var file = [], actifs = 0;
  function pump() {
    while (actifs < PARALLEL && file.length) {
      actifs++;
      file.shift()().then(finJob, finJob);
    }
  }
  function finJob() { actifs--; pump(); }

  function warm(src) {
    var href = abs(src);
    if (!href) return Promise.resolve(null);
    var e = cache.get(href);
    if (e) { e.t = Date.now(); return e.p; }
    var c = getCtx();
    if (!c) return Promise.resolve(null);
    e = { buf: null, size: 0, t: Date.now(), p: null, bad: false };
    e.p = new Promise(function (res) {
      file.push(function () {
        return fetch(href).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.arrayBuffer();
        }).then(function (ab) {
          if (ab.byteLength > MAX_BYTES) throw new Error('trop gros');
          return decode(c, ab);
        }).then(function (buf) {
          if (!buf || buf.duration > MAX_DECODE_S) throw new Error('trop long');
          e.buf = buf;
          e.size = buf.length * buf.numberOfChannels * 4;
          e.t = Date.now();
          used += e.size;
          evict();
          retenir(href);
          res(buf);
        }).catch(function () {
          e.bad = true;
          oublier(href);
          res(null);
        });
      });
      pump();
    });
    cache.set(href, e);
    return e.p;
  }
  function pret(href) {
    var e = href && cache.get(href);
    if (e && e.buf) { e.t = Date.now(); return e.buf; }
    return null;
  }

  // ── Sons appris par page (rejoués décodés à l'ouverture suivante) ─────────
  var nomPage = global.location.pathname.replace(/^.*\//, '') || 'index.html';
  var CLE_PAGE = 'maxplay_audiofast:' + nomPage;
  var CLE_COMMUN = 'maxplay_audiofast:*';
  function lire(k) {
    try { var v = JSON.parse(global.localStorage.getItem(k)); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  var appris = { page: lire(CLE_PAGE), commun: lire(CLE_COMMUN) };
  var tEcriture = null;
  function ecrireBientot() {
    if (tEcriture) return;
    tEcriture = setTimeout(function () {
      tEcriture = null;
      try {
        global.localStorage.setItem(CLE_PAGE, JSON.stringify(appris.page));
        global.localStorage.setItem(CLE_COMMUN, JSON.stringify(appris.commun));
      } catch (e) {}
    }, 1000);
  }
  function enTete(liste, href, max) {
    var i = liste.indexOf(href);
    if (i === 0) return false;
    if (i > 0) liste.splice(i, 1);
    liste.unshift(href);
    if (liste.length > max) liste.length = max;
    return true;
  }
  function retenir(href) {
    var change = enTete(appris.page, href, LEARN_PAGE);
    // Bruitages et répliques partagés (sounds/…) : utiles sur toutes les pages.
    if (/\/sounds\/(fx|ui|voix)\//.test(href)) change = enTete(appris.commun, href, LEARN_SHARED) || change;
    if (change) ecrireBientot();
  }
  function oublier(href) {
    var i = appris.page.indexOf(href), j = appris.commun.indexOf(href);
    if (i >= 0) appris.page.splice(i, 1);
    if (j >= 0) appris.commun.splice(j, 1);
    if (i >= 0 || j >= 0) ecrireBientot();
  }
  function prechargerAppris() {
    appris.page.concat(appris.commun).forEach(function (h) {
      if (h.indexOf(global.location.origin) === 0) warm(h);
    });
  }
  function auRepos(fn) {
    if (global.requestIdleCallback) global.requestIdleCallback(fn, { timeout: 1500 });
    else setTimeout(fn, 200);
  }
  if (global.document.readyState === 'complete') auRepos(prechargerAppris);
  else global.addEventListener('load', function () { auRepos(prechargerAppris); }, { once: true });

  // ── FastAudio : un son décodé qui se comporte comme un HTMLAudioElement ───
  var EVTS_NATIFS = ['play', 'playing', 'pause', 'ended', 'error', 'timeupdate',
    'loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough', 'volumechange'];

  class FastAudio extends EventTarget {
    constructor(href, buf) {
      super();
      this._href = href;
      this._buf = buf;
      this._src = null;
      this._gain = null;
      this._vol = 1;
      this._muted = false;
      this._loop = false;
      this._offset = 0;
      this._startAt = 0;
      this._paused = true;
      this._ended = false;
      this._nat = null; // délégué natif (contexte non débloqué)
      this._attente = null; // play() en attente du réveil du contexte (annulable)
      this.preload = 'auto';
      this.crossOrigin = null;
      var me = this;
      setTimeout(function () {
        if (me._nat) return;
        me._emit('loadedmetadata'); me._emit('loadeddata');
        me._emit('canplay'); me._emit('canplaythrough');
      }, 0);
    }
    get src() { return this._href; }
    set src(v) {
      // Changement de source : on repasse par le natif pour ne rien casser.
      this.pause();
      this._href = abs(v) || String(v);
      this._versNatif();
    }
    get currentSrc() { return this._href; }
    get duration() { return this._nat ? this._nat.duration : this._buf.duration; }
    get readyState() { return this._nat ? this._nat.readyState : 4; }
    get networkState() { return this._nat ? this._nat.networkState : 1; }
    get error() { return this._nat ? this._nat.error : null; }
    get paused() { return this._nat ? this._nat.paused : this._paused; }
    get ended() { return this._nat ? this._nat.ended : this._ended; }
    get volume() { return this._nat ? this._nat.volume : this._vol; }
    set volume(v) {
      v = Number(v);
      if (!(v >= 0 && v <= 1)) throw new DOMException('volume hors de [0, 1]', 'IndexSizeError');
      this._vol = v;
      if (this._nat) this._nat.volume = v; else this._appliquerGain();
      this._emitAsync('volumechange');
    }
    get muted() { return this._nat ? this._nat.muted : this._muted; }
    set muted(m) { this._muted = !!m; if (this._nat) this._nat.muted = !!m; else this._appliquerGain(); }
    get loop() { return this._nat ? this._nat.loop : this._loop; }
    set loop(l) { this._loop = !!l; if (this._nat) this._nat.loop = !!l; else if (this._src) this._src.loop = !!l; }
    get currentTime() {
      if (this._nat) return this._nat.currentTime;
      if (this._paused || !this._src) return this._offset;
      var t = ctx.currentTime - this._startAt, d = this._buf.duration;
      if (this._loop && d > 0) t = t % d;
      return Math.min(Math.max(0, t), d);
    }
    set currentTime(v) {
      v = Math.max(0, Number(v) || 0);
      if (this._nat) { this._nat.currentTime = v; return; }
      this._ended = false;
      if (!this._paused) { this._stopSource(); this._offset = v; this._startSource(); }
      else this._offset = v;
    }
    load() { if (this._nat) this._nat.load(); }
    canPlayType(t) { return NativeAudio.prototype.canPlayType.call(new NativeAudio(), t); }

    play() {
      if (this._nat) return this._nat.play();
      if (this._attente) return this._attente.p;
      if (!this._paused) return Promise.resolve();
      var c = getCtx(), me = this;
      if (c && c.state === 'running') { this._go(); return Promise.resolve(); }
      // Aucun geste encore : Web Audio ne partira pas → natif, comme avant.
      if (!c || !aEuUnGeste()) return this._versNatif().play();
      // Réveil du contexte en cours : un pause() entre-temps (« une voix à la fois »)
      // ANNULE la lecture. On résout alors sans jouer — jamais de rejet, sinon
      // l'appelant relancerait sa voix de secours TTS après une coupure voulue.
      var att = { annule: false, p: null };
      this._attente = att;
      att.p = new Promise(function (res, rej) {
        var fini = false;
        var repli = function () {
          if (fini) return;
          fini = true;
          if (me._attente === att) me._attente = null;
          if (att.annule) { res(); return; }
          me._versNatif().play().then(res, rej);
        };
        var t = setTimeout(repli, RESUME_WAIT_MS);
        var p;
        try { p = c.resume(); } catch (e) { p = null; }
        if (!p || !p.then) { clearTimeout(t); repli(); return; }
        p.then(function () {
          if (fini) return;
          clearTimeout(t);
          if (c.state !== 'running' && !att.annule) { repli(); return; }
          fini = true;
          if (me._attente === att) me._attente = null;
          if (!att.annule) me._go();
          res();
        }, function () { clearTimeout(t); repli(); });
      });
      return att.p;
    }
    pause() {
      if (this._attente) { this._attente.annule = true; this._attente = null; }
      if (this._nat) { this._nat.pause(); return; }
      if (this._paused) return;
      this._offset = this.currentTime;
      this._stopSource();
      this._paused = true;
      this._emitAsync('pause');
    }

    // ── interne ──
    _go() {
      if (this._ended || this._offset >= this._buf.duration) this._offset = 0;
      this._ended = false;
      this._paused = false;
      this._startSource();
      this._emitAsync('play');
      this._emitAsync('playing');
    }
    _startSource() {
      var c = ctx, me = this;
      if (!this._gain) {
        this._gain = c.createGain();
        this._gain.connect(c.destination);
      }
      this._appliquerGain();
      var s = c.createBufferSource();
      s.buffer = this._buf;
      s.loop = this._loop;
      s.connect(this._gain);
      var finir = function () {
        if (me._src !== s) return; // arrêt volontaire ou source remplacée
        try { s.onended = null; s.stop(); } catch (e) {}
        me._src = null;
        me._paused = true;
        me._ended = true;
        me._offset = me._buf.duration;
        me._libererGain();
        // Ordre du standard HTML en fin de lecture : pause puis ended.
        me._emit('pause');
        me._emit('ended');
      };
      s.onended = finir;
      var d = this._buf.duration;
      var off = d > 0 ? this._offset % d : 0;
      s.start(0, off);
      this._startAt = c.currentTime - off;
      this._src = s;
      // Filet : iOS peut endormir le contexte (veille, appel) en plein son ; 'ended'
      // n'arriverait qu'au réveil, et la voix reprendrait par-dessus la suivante.
      // Passé la durée restante + 1,5 s, on termine le son comme s'il avait fini.
      if (!this._loop) setTimeout(function () { if (!me._loop) finir(); }, (d - off) * 1000 + 1500);
    }
    _stopSource() {
      var s = this._src;
      this._src = null;
      if (s) { try { s.onended = null; s.stop(); } catch (e) {} }
      this._libererGain();
    }
    _libererGain() {
      if (this._gain) { try { this._gain.disconnect(); } catch (e) {} this._gain = null; }
    }
    _appliquerGain() {
      if (this._gain) this._gain.gain.value = this._muted ? 0 : this._vol;
    }
    _versNatif() {
      if (this._nat) return this._nat;
      this._stopSource();
      var n = new NativeAudio(this._href), me = this;
      n.volume = this._vol;
      n.muted = this._muted;
      n.loop = this._loop;
      if (this._offset > 0 && !this._ended) { try { n.currentTime = this._offset; } catch (e) {} }
      EVTS_NATIFS.forEach(function (t) { n.addEventListener(t, function () { me._emit(t); }); });
      this._nat = n;
      return n;
    }
    _emit(type) {
      var ev = new Event(type);
      this.dispatchEvent(ev);
      var h = this['on' + type];
      if (typeof h === 'function') {
        try { h.call(this, ev); } catch (e) { setTimeout(function () { throw e; }, 0); }
      }
    }
    _emitAsync(type) {
      var me = this;
      setTimeout(function () { me._emit(type); }, 0);
    }
  }
  EVTS_NATIFS.forEach(function (t) { FastAudio.prototype['on' + t] = null; });

  // ── Remplacement de window.Audio ──────────────────────────────────────────
  function Audio(src) {
    if (arguments.length && src != null && src !== '') {
      var href = abs(src);
      var buf = pret(href);
      if (buf) return new FastAudio(href, buf);
      var a = new NativeAudio(src);
      // Son court joué en natif : on le décode pour la prochaine fois.
      if (href) {
        a.addEventListener('loadedmetadata', function () {
          var d = a.duration;
          if (typeof d === 'number' && isFinite(d) && d > 0 && d <= MAX_DECODE_S) warm(href);
        }, { once: true });
      }
      return a;
    }
    return new NativeAudio();
  }
  Audio.prototype = NativeAudio.prototype;
  Audio.__audioFast = true;
  global.Audio = Audio;

  global.AudioFast = {
    /** Le contexte Web Audio unique de la page (sounds.js le réutilise). */
    ctx: getCtx,
    /** Télécharge + décode des sons courts (≤ 15 s) pour un départ instantané. */
    warm: function (urls) {
      return Promise.all([].concat(urls || []).map(warm));
    },
    /** Met des fichiers LONGS (fiches, récits) dans le cache du SW sans les décoder :
     *  la lecture native qui suivra ne passera plus par le réseau. */
    prefetch: (function () {
      var vus = new Set();
      return function (urls) {
        [].concat(urls || []).forEach(function (u) {
          var href = abs(u);
          if (!href || vus.has(href) || pret(href)) return;
          vus.add(href);
          var opts = {};
          try { opts.priority = 'low'; } catch (e) {}
          fetch(href, opts).then(function (r) { return r.ok ? r.arrayBuffer() : null; })
            .catch(function () { vus.delete(href); });
        });
      };
    })(),
    isReady: function (u) { return !!pret(abs(u)); },
    /** Classe des sons décodés : titre-jeu.js verrouille aussi son play/pause. */
    FastAudio: FastAudio,
    stats: function () {
      var n = 0;
      cache.forEach(function (v) { if (v.buf) n++; });
      return { decodes: n, octets: used, appris: appris.page.length, communs: appris.commun.length,
        etat: ctx ? ctx.state : 'aucun' };
    },
    NativeAudio: NativeAudio,
  };
})(window);
