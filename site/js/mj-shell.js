// ─────────────────────────────────────────────────────────────────────────
//  mj-shell.js — LE GABARIT MINIJEU MaxPlay (décision Papa Yann 2026-07-14)
//
//  UNE seule inclusion charge tout le cadre standard, dans le bon ordre :
//    mp-theme.css (si absent) puis : sounds → victory-sounds → feedback →
//    catalog → stars → qcm-retry → mj-golden → tracker → cloud → comments →
//    back-button → regle-info → mp-theme → celebrations.
//  (cloud.js TOUJOURS après tracker.js et avant l'usage de comments —
//   règle 🚨 2026-07-14 : sans lui les avis ne montent JAMAIS à Supabase.)
//
//  Usage type d'un minijeu :
//    <body>
//    <div id="app"></div>
//    <script src="js/bus-svg.js"></script>   <!-- libs SPÉCIFIQUES au jeu (optionnel) -->
//    <script src="js/data.js"></script>
//    <script src="js/mj-shell.js"></script>  <!-- LE gabarit -->
//    <script>
//    MJ.ready(function () {
//      const shell = MJ.init({
//        id: 'mj-24', emoji: '🦕', titre: 'Trouve le dino',
//        golden: true,          // piste 4/6/8 + étoiles + fin de partie standard
//        consigne: true,        // barre consigne (texte centré, tap = réécouter)
//        regle: {               // panneau savant fou 🧑‍🔬 (regle-info v3)
//          picto: '🦕❓', texte: 'Trouve le bon dino !',
//          etapes: [ { t: '…', d: '…' }, … ]
//        }
//      });
//      shell.setConsigne('Tape le bon dino !');   // + audio auto
//      // … jeu … shell.G.notePip(i, attempts, el) … shell.G.showEnd({replayUrl})
//    });
//    </script>
//
//  API : window.MJ = { ready(fn), init(cfg) → { G, say(t), setConsigne(t, say?) } }
//  Le CONTENU du jeu reste spécifique (⚠ réflexion cohérente par jeu) — le
//  gabarit ne norme QUE le cadre : en-tête, piste, consigne, panneau ?, thème,
//  célébrations, tracking, sync cloud.
// ─────────────────────────────────────────────────────────────────────────
(function () {
  'use strict';

  // Langue active, calculée AVANT la file de scripts (même logique que lang.js — dupliquée
  // ici à dessein : SCRIPTS est une liste statique construite au parse, mj-shell.js ne peut
  // pas attendre que lang.js soit chargé pour savoir s'il doit ajouter un pack de langue).
  // lang.js (plus bas dans SCRIPTS) refait exactement ce calcul et pose window.Lang — les
  // deux ne peuvent pas diverger, ce sont la même whitelist et la même résolution qs/storage.
  function langActive() {
    var SUPPORTED = ['fr', 'en'];
    var qs = null;
    try { qs = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    var stored = null;
    try { stored = localStorage.getItem('maxplay_lang'); } catch (e) {}
    var cur = qs || stored || 'fr';
    return SUPPORTED.indexOf(cur) >= 0 ? cur : 'fr';
  }
  var LANG = langActive();

  var SCRIPTS = [
    // EN PREMIER : le titre du jeu, noté par l'accueil, est dit dès l'arrivée
    // et retient les autres sons du jeu jusqu'à sa fin (PY 2026-11-12).
    'js/titre-jeu.js',
    // Langue active + surcouche i18n panneau règle (HO-MJ-02) : chargés en tête, avant
    // tout écran, pour que RegleInfo.init (plus bas) trouve MJi18n déjà posé.
    // hasScript() déduplique : les 8 jeux qui chargeaient déjà js/lang.js à la main
    // (mj-14/15/19/24/28/30/31/32, dino) ne le rechargent pas une 2e fois.
    'js/lang.js',
    'js/mj-i18n.js',
  ];
  // Pack de chaînes de la langue active, seulement s'il y en a une (FR = canon, jamais de
  // pack) — un pack absent (langue sans traduction encore prête, ex. es-mx/it) donne un
  // 404 silencieux : loadSeq() ignore l'erreur (onerror -> continue), MJi18n reste sans
  // MJ_STRINGS et RegleInfo retombe sur le FR (repli assumé, jamais de trou).
  if (LANG !== 'fr') SCRIPTS.push('js/gen/i18n/mj-strings.' + LANG + '.js');
  SCRIPTS = SCRIPTS.concat([
    'js/sounds.js',
    'js/gen/lexique-fr.js',
    'js/tts.js',
    // Table des textes canoniques (référentiel) : avant victory-sounds, dont
    // les replis TTS la consultent (la table gagne sur tout repli divergent).
    'js/gen/textes-jeux.js',
    'js/victory-sounds.js',
    'js/feedback.js',
    'js/catalog.js',
    'js/stars.js',
    'js/qcm-retry.js',
    'js/mj-cadeau.js',
    'js/mj-golden.js',
    'js/mj-kit.js',
    'js/tracker.js',
    'js/cloud.js',
    'js/comments.js',
    // Mode recette parent (PY 2026-12-06) : inerte hors recette, après comments.js
    // (la fiche est copiée en commentaire) et mj-golden.js (accroche à showEnd).
    'js/recette.js',
    'js/back-button.js',
    'js/regle-info.js',
    'js/mp-theme.js',
    'js/celebrations.js',
    // Chantier NID (2026-07-26) : catalogue DINOS, puis collection.js (moteur pur),
    // puis son skin dino. HO-MJ-21 (2026-09-19) : dinos-data.js manquait ici — sur
    // 29 jeux/36, collection-dinos.js sortait en silence (DINOS jamais défini), le
    // moteur tournait sans catalogue, et hatchEgg() détruisait l'œuf sans rien
    // donner (famille "_sans" → doublon systématique). Ordre figé (documenté dans
    // nid-ui.js DEPS) : DINOS → moteur → skin. Pas de dinos-assets.js ici (c'est le
    // manifeste d'illustration du Mur/Padidi, pas du gain en mini-jeu) —
    // collection-dinos.js reste défensif : sans DINO_ASSETS il ne filtre pas.
    // hasScript() déduplique déjà pour les 7 jeux qui chargent dinos-data.js à la
    // main (mj-14/24/28/etc). Défensifs : si absent (404), le shell continue sans capsule.
    'js/gen/dinos-data.js',
    'js/collection-tirage.js',
    'js/collection.js',
    'js/collection-dinos.js',
  ]);

  // mp-theme.css si la page ne l'a pas déjà
  if (!document.querySelector('link[href*="mp-theme.css"]')) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'css/mp-theme.css';
    document.head.appendChild(l);
  }

  var readyFns = [];
  var loaded = false;

  function hasScript(src) {
    var tags = document.querySelectorAll('script[src]');
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].getAttribute('src').replace(/^\.\//, '') === src) return true;
    }
    return false;
  }

  function loadSeq(list, done) {
    if (!list.length) { done(); return; }
    var src = list[0];
    if (hasScript(src)) { loadSeq(list.slice(1), done); return; }
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () { loadSeq(list.slice(1), done); };
    s.onerror = function () { loadSeq(list.slice(1), done); }; // jamais bloquer le jeu
    document.head.appendChild(s);
  }

  function whenDom(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  // REC-H2 (recette 2026-09-19) : mémorise, pour chaque texte traduit rendu par
  // MJi18n.t(), le texte FR (frFallback) qui l'a produit. slugConsigne() (plus
  // bas) DOIT toujours slugifier le FR canonique, jamais le texte affiché : la
  // banque de voix (sounds/voix/<lang>/phrases/<slug>.mp3) range tous les MP3
  // — quelle que soit la langue jouée — sous le SLUG FR, et la table
  // _commun.voix/<jeu>.voix du pack i18n est elle aussi clée par ce même slug
  // FR (studio/minijeux/i18n/<lang>/strings.json). Avant ce correctif, un jeu
  // qui appelait shell.setConsigne(MJi18n.t('mj-28','consigne', frText)) en EN
  // recevait le texte ANGLAIS et le slugifiait tel quel (« how-many-eggs »),
  // qui ne matche ni un MP3 ni une entrée de la table : ~40 phrases traduites
  // ne jouaient jamais. Fait ici (pas dans mj-i18n.js, hors périmètre de ce
  // correctif) par un simple enrobage de MJi18n.t : aucune traduction dupliquée,
  // juste une mémoire {texte affiché -> texte FR}.
  var _frOfTexte = {};
  function _applyParamsLite(txt, params) {
    if (!params) return txt;
    return String(txt).replace(/\{([a-zA-Z0-9_]+)\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(params, k) ? params[k] : m;
    });
  }
  function wrapMJi18nT() {
    if (!window.MJi18n || !MJi18n.t || MJi18n.__mjShellFrOfWrapped) return;
    var origT = MJi18n.t;
    MJi18n.t = function (id, cle, frFallback, params) {
      var out = origT(id, cle, frFallback, params);
      if (typeof out === 'string' && typeof frFallback === 'string') {
        _frOfTexte[out] = _applyParamsLite(frFallback, params);
      }
      return out;
    };
    MJi18n.__mjShellFrOfWrapped = true;
  }

  loadSeq(SCRIPTS, function () {
    whenDom(function () {
      loaded = true;
      wrapMJi18nT();
      readyFns.forEach(function (fn) { try { fn(); } catch (e) { console.error('[mj-shell]', e); } });
      readyFns = [];
    });
  });

  // ── construction du cadre standard ─────────────────────────────────────
  function init(cfg) {
    cfg = cfg || {};
    var app = document.getElementById('app') || document.body;

    // 1. En-tête .hdr (créé s'il manque) : ← fantôme · emoji+titre · (savant fou via regle-info)
    var hdr = document.querySelector('.hdr');
    if (!hdr) {
      hdr = document.createElement('div');
      hdr.className = 'hdr';
      app.insertBefore(hdr, app.firstChild);
    }
    if (!hdr.querySelector('a, .mp-back-btn')) {
      hdr.insertBefore(window.MaxPlayBackButton
        ? MaxPlayBackButton.create('index.html')
        : Object.assign(document.createElement('a'), { href: 'index.html', textContent: '←' }), hdr.firstChild);
    }
    if (!hdr.querySelector('.htitle')) {
      var t = document.createElement('span');
      t.className = 'htitle';
      t.textContent = (cfg.emoji ? cfg.emoji + ' ' : '') + (cfg.titre || document.title);
      hdr.appendChild(t);
    }

    // 2. Piste golden (si demandée) : #pips créé s'il manque, sous l'en-tête
    var G = null;
    if (cfg.golden && window.Golden) {
      var pips = document.getElementById('pips');
      if (!pips) {
        pips = document.createElement('div');
        pips.className = 'pips';
        pips.id = 'pips';
        hdr.parentNode.insertBefore(pips, hdr.nextSibling);
      }
      // EP-124/D-023 : `cfg.questions` (3 entiers croissants) permet a un jeu de
      // declarer sa propre table de manches. Le shell doit la RELAYER : il rappelle
      // Golden.setup apres le jeu et ecraserait sinon la table declaree par lui.
      G = Golden.setup(cfg.id || gameIdFromUrl(), { questions: cfg.questions });
      G.buildPips();
    }

    // 3. Consigne standard (texte centré, tap = réécouter — jamais de gros bouton 🔊)
    var say = function (txt) {
      if (!txt) return;
      try {
        // TTS.speak = cancel-then-speak, rate 0.9 par défaut (+ respell lexique FR)
        if (window.TTS && TTS.speak) TTS.speak(txt, { priority: true });
      } catch (e) {}
    };

    // Slug d'une consigne = son texte slugifié. Ce n'est pas une invention : c'est
    // déjà la convention de la banque (« Il vivait quand ? » → il-vivait-quand.mp3).
    // La formaliser permet de brancher la vraie voix SANS toucher aux 60 jeux :
    // si le MP3 existe on le joue, sinon on retombe sur le TTS comme avant.
    // Une consigne dont le texte change perd son MP3 et repasse en TTS — dégradation
    // douce, et le référentiel la signale comme manquante.
    var slugConsigne = function (txt) {
      return String(txt || '')
        .toLowerCase()
        // Ligatures AVANT le dépouillement des accents : sinon « œufs » donne
        // « ufs » et le fichier ne se retrouve jamais.
        .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/[’']/g, ' ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    };

    // Dit la consigne en VRAIE VOIX si elle a été enregistrée, en TTS sinon.
    // Les consignes dynamiques (« Trouve le » + nom tiré au hasard) ne matchent
    // évidemment aucun fichier : elles restent en TTS, c'est le comportement juste.
    // Repli TTS : le texte canonique de la table textes-jeux gagne sur le texte
    // inline quand les deux divergent (référentiel, Lot 3 — log console).
    // REC-H2 : le SLUG se calcule TOUJOURS sur le texte FR canonique (via
    // _frOfTexte, alimenté par wrapMJi18nT ci-dessus), jamais sur `txt` tel
    // qu'affiché — sinon en langue non-FR le slug ne matche ni un MP3 ni la
    // table _commun.voix/<jeu>.voix (toutes deux clées par le slug FR).
    // `txt` lui-même reste utilisé pour le repli TTS (il doit parler la
    // langue affichée, jamais du français en ?lang=en).
    var direConsigne = function (txt) {
      if (!txt) return;
      var frTxt = _frOfTexte[txt] || txt;
      var slug = slugConsigne(frTxt);
      var repli = (slug && window.SoundPool && SoundPool.repliCanonique)
        ? SoundPool.repliCanonique(slug, txt) : txt;
      if (slug && window.SoundPool && SoundPool.phrase) {
        try { SoundPool.phrase(slug, repli); return; } catch (e) {}
      }
      say(repli);
    };
    var consigneTxt = '';
    var setConsigne = function () {};
    if (cfg.consigne !== false) {
      var box = document.getElementById('consigne');
      if (!box) {
        box = document.createElement('div');
        box.className = 'mp-consigne';
        box.id = 'consigne';
        box.style.cssText = 'justify-content:center;text-align:center;cursor:pointer';
        box.setAttribute('role', 'button');
        box.setAttribute('aria-label', (window.MJi18n && MJi18n.t) ? MJi18n.t('_commun', 'ariaReecouterConsigne', 'Réécouter la consigne') : 'Réécouter la consigne');
        box.innerHTML = '<b id="instruction">…</b>';
        var anchor = document.getElementById('pips') || hdr;
        anchor.parentNode.insertBefore(box, anchor.nextSibling);
      }
      // tap = réécouter : audio custom du jeu (cfg.onRepeat) ou TTS de la consigne
      box.addEventListener('click', function () {
        if (cfg.onRepeat) cfg.onRepeat();
        else direConsigne(consigneTxt);
      });
      setConsigne = function (txt, sayIt) {
        consigneTxt = txt;
        var el = document.getElementById('instruction');
        if (el) el.textContent = txt;
        if (sayIt !== false) direConsigne(txt); // l'audio se lance TOUT SEUL (design v3)
      };
    }

    // 4. Panneau savant fou 🧑‍🔬 (règle + avis parent → Comments + cloud)
    if (cfg.regle && window.RegleInfo) RegleInfo.init(cfg.regle);

    return { G: G, say: say, setConsigne: setConsigne };
  }

  function gameIdFromUrl() {
    return (location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
  }

  window.MJ = {
    ready: function (fn) { if (loaded) fn(); else readyFns.push(fn); },
    init: init,
  };
})();
