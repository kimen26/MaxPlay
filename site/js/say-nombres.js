// say-nombres.js — LA voix des nombres (banque C6, décision PY 2026-07-28).
// UNE seule implémentation partagée : les jeux appellent SayNombres.*, JAMAIS
// leur propre new Audio('sounds/nombres/…') ni un assemblage mot-à-mot (effet robot).
// Banque : site/sounds/nombres/ — n-<n>.mp3 (0-30, 40, 50, 100, 1000, neutre chaleureux),
// n-<n>-fete.mp3 (1-10, réussite), phrases-gabarits COMPLÈTES il-en-manque-<n> /
// il-en-faut-<n> / <n>-oeufs (1-10). Voix narrateur_h, eleven_v3, padding 250 ms.
// Règle anti-lassitude : le neutre est le défaut, la fête réservée aux fins/gains.
// Repli TTS navigateur OBLIGATOIRE si le MP3 manque (règle d'or banque de sons).
(function (global) {
  'use strict';

  var BASE = 'sounds/nombres/';
  var MOTS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
    'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt',
    'vingt-et-un', 'vingt-deux', 'vingt-trois', 'vingt-quatre', 'vingt-cinq', 'vingt-six', 'vingt-sept',
    'vingt-huit', 'vingt-neuf', 'trente'];
  MOTS[40] = 'quarante'; MOTS[50] = 'cinquante'; MOTS[100] = 'cent'; MOTS[1000] = 'mille';

  var current = null;

  function ttsFallback(text) {
    if (global.TTS && TTS.speak) TTS.speak(text, { rate: 0.9, priority: true });
  }

  // Langue non-FR : la banque sounds/nombres/ est 100 % française (audit 2026-11 : ?lang=en
  // jouait « sept » FR). On ne la demande JAMAIS hors FR : TTS navigateur de la langue,
  // texte du pack (_commun.nombre*) ou chiffre (le TTS EN lit « 7 » = « seven »).
  function langue() { return (global.Lang && global.Lang.current) ? global.Lang.current() : 'fr'; }
  function hors() { return langue() !== 'fr'; }
  function pack(cle, n, frTexte) {
    return (global.MJi18n && global.MJi18n.t)
      ? global.MJi18n.t('_commun', cle, frTexte, { n: n }) : frTexte;
  }
  function stopCourant() {
    try { if (current) { current.pause(); current.currentTime = 0; } } catch (e) { /* noop */ }
    current = null;
  }

  // Joue BASE+slug.mp3 (exclusif : coupe le nombre en cours), repli TTS sur fallbackText.
  // Hors FR : banque sounds/nombres/<lang>/ (EN : n-<n>.mp3, you-need-<n>-more.mp3,
  // you-need-<n>-in-all.mp3, <n>-eggs.mp3 — à générer, cf. audit 2026-12) ; MP3 absent ->
  // TTS de la langue (repli ci-dessous), jamais la banque FR.
  var LANGUES_BANQUE = { en: true };
  function base() { return hors() ? BASE + langue() + '/' : BASE; }
  function play(slug, fallbackText, vol) {
    stopCourant();
    if (hors() && !(LANGUES_BANQUE[langue()] && slug)) { ttsFallback(fallbackText); return null; }
    try {
      var a = new Audio(base() + slug + '.mp3');
      a.volume = vol || 0.95;
      // enregistré dans le registre de voix : TTS.speak/TTS.cancel le coupent, et
      // SoundPool.occupe()/quandLibre() l'attendent (sans couper la voix en cours).
      if (global.SoundPool && SoundPool.registerVoice) SoundPool.registerVoice(a);
      a.onerror = function () { ttsFallback(fallbackText); };
      // AbortError = coupé par une autre voix avant d'avoir démarré : ce n'est pas un fichier
      // manquant, la voix robot ne doit pas parler par-dessus la nouvelle (2026-12-28).
      a.play().catch(function (e) { if (e && e.name === 'AbortError') return; ttsFallback(fallbackText); });
      current = a;
      return a;
    } catch (e) { ttsFallback(fallbackText); return null; }
  }

  function mot(n) { return MOTS[n] || String(n); }
  function known(n) { return MOTS[n] !== undefined; }

  global.SayNombres = {
    // Le nombre seul. opts.fete = variante réussite (1-10 seulement, sinon neutre).
    say: function (n, opts) {
      var fete = opts && opts.fete && n >= 1 && n <= 10;
      if (hors()) {
        if (LANGUES_BANQUE[langue()] && known(n)) return play('n-' + n, String(n));
        stopCourant(); ttsFallback(String(n)); return null;
      }
      if (!known(n)) { ttsFallback(mot(n)); return null; }
      return play('n-' + n + (fete ? '-fete' : ''), mot(n));
    },
    // Phrases-gabarits complètes (1-10) — repli TTS phrase entière au-delà.
    manque: function (n) {
      if (hors()) return play((n >= 1 && n <= 10) ? 'you-need-' + n + '-more' : '', pack('nombreManque', n, 'Il en manque ' + n + ' !'));
      if (n >= 1 && n <= 10) return play('il-en-manque-' + n, 'Il en manque ' + mot(n) + ' !');
      ttsFallback('Il en manque ' + mot(n) + ' !'); return null;
    },
    faut: function (n) {
      if (hors()) return play((n >= 1 && n <= 10) ? 'you-need-' + n + '-in-all' : '', pack('nombreFaut', n, 'Il en faut ' + n + ' en tout !'));
      if (n >= 1 && n <= 10) return play('il-en-faut-' + n, 'Il en faut ' + mot(n) + ' en tout !');
      ttsFallback('Il en faut ' + mot(n) + ' en tout !'); return null;
    },
    oeufs: function (n) {
      if (hors()) return play((n >= 1 && n <= 10) ? n + '-eggs' : '', pack(n === 1 ? 'nombreOeuf' : 'nombreOeufs', n, n + (n === 1 ? ' œuf !' : ' œufs !')));
      if (n >= 1 && n <= 10) return play(n + '-oeufs', mot(n) + (n === 1 ? ' œuf !' : ' œufs !'));
      ttsFallback(mot(n) + ' œufs !'); return null;
    },
    // Coupe le nombre en cours (appelé par TTS.speak(priority) / TTS.cancel).
    stop: stopCourant,
    mot: mot,
  };
})(window);
