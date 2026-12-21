// ─────────────────────────────────────────────────────────────────────────
//  mur.js — MODULE LOGIQUE du menu enfant (accueil « L'Armoire », HO-MJ-13,
//  remplace La Vallée / Mur v2 le 2026-09-15).
//
//  Depuis HO-MJ-13 ce fichier ne rend PLUS aucune scène (l'armoire vit dans
//  js/armoire.js, immobile). Ici : les DONNÉES et CONTRATS réutilisés —
//  repaireState (séquence 2★, réutilisée plus tard pour une éventuelle chaîne
//  de déblocage sur l'armoire), jeuxDeZone, étoiles, et l'espace parents
//  (gate + catalogue complet). avatarMood reste : nid-ui.js l'utilise en
//  repli quand aucun avatar n'est choisi.
//
//  HO-R09 (2026-09-12, D-012) : plus AUCUN id `mj-*` en dur ici. La liste des
//  jeux d'une zone, leur ordre de déblocage, leur libellé et leur vignette
//  viennent de `site/js/catalog.js` (champs zone/murOrder/libelleMur/
//  vignette/libre) — voir jeuxDeZone() plus bas.
//
//  API : window.MUR = { init, refresh, showParents, showMur, entry, starsOf,
//    repaireState, playsOf, lastPlayedOf, unlockStars, avatarMood,
//    openEncyclo }
// ─────────────────────────────────────────────────────────────────────────
(function (global) {
  'use strict';

  var LOCAL_META = {};

  // ── Résolution avatars (assets low-poly, décision PY 2026-07-21) ────
  // Repli : humeur demandée absente → mood 'joyeux' → chaîne vide.
  function avatarMood(id, mood) {
    var a = (global.MAXPLAY_AVATARS || []).find(function (x) { return x.id === id; });
    var f = (a && a.moods && a.moods[mood] && a.moods[mood][0]) ||
            (a && a.moods && a.moods.joyeux && a.moods.joyeux[0]);
    return f ? (global.MAXPLAY_AVATARS_BASE || 'img/avatars/') + f : '';
  }

  // Jeux d'une zone (copain), triés par murOrder croissant — source unique :
  // catalog.js. `MAXPLAY_CATALOG` brut (pas catalogVisible()) : le filtrage
  // retire:true se fait dans visibleIds(), appelé par repaireState().
  function jeuxDeZone(zoneId) {
    return (global.MAXPLAY_CATALOG || [])
      .filter(function (e) { return e.zone === zoneId; })
      .sort(function (a, b) { return (a.murOrder || 0) - (b.murOrder || 0); })
      .map(function (e) { return e.id; });
  }

  // ── Titres EN (audit 2026-12 : le Mur et la liste parents affichaient le FR en mode EN) ──
  // [titre du jeu, libellé de la bulle du Mur — absent = même texte]. Même texte que la table
  // _mur.json livrée pour le pack i18n ; le pack (MJ_STRINGS[id].libelleMur / .titre), s'il est
  // chargé, GAGNE (index.html ne charge pas mj-strings : cette table est le repli autonome).
  var EN_TITRES = {
    'dinos': ['Dino Encyclopedia'],
    'mj-24': ['Find the Dino', 'Dino hide-and-seek'], 'mj-57': ['Surprise Eggs'],
    'mj-28': ['The Dino’s Flashlight'], 'mj-30': ['Sort Them by Size', 'Smallest to biggest'],
    'mj-31': ['The Time Journey', 'The time machine'], 'mj-32': ['The Coloring Studio'],
    'mj-09': ['Sort the Buses!'], 'mj-21': ['Paint the Buses!', 'The paint studio'], 'mj-18': ['Color Tubes'],
    'mj-13c': ['How Many Before?'], 'mj-35': ['The Seed Game'], 'mj-46': ['Count the Eggs'],
    'mj-47': ['The Constellations'], 'mj-49': ['Egg Boxes of 10'], 'mj-48': ['Everybody On Board'],
    'mj-53': ['Read and Do'], 'mj-52': ['The Word Box'], 'mj-51': ['Sort the Letters'], 'mj-50': ['Find the Letter'],
    'mj-06': ['Read the Sentence'], 'mj-54': ['Dino Sudoku'], 'mj-55': ['Balance'], 'mj-56': ['The Dino Pens'],
    'mj-59': ['Territories'], 'mj-60': ['The Secret Code'], 'mj-13a': ['The First Bus'], 'mj-14': ['Mystery Squares'],
    'mj-15': ['The Odd One Out'], 'mj-34': ['The Blocked Depot'], 'mj-39': ['Magic Blocks'], 'mj-19': ['Find the Bus!', 'Find it!'],
    'mj-22': ['Find the Country!', 'Where is the country?'], 'mj-20': ['Count around the world', 'Count with the world']
  };
  var EN_CATEGORIES = { dinos: 'Dinos', couleurs: 'Colors', compter: 'Counting & reading', casse: 'Puzzles', monde: 'The world & free play' };
  function catLabel(c) { return (langue() === 'en' && EN_CATEGORIES[c.id]) || c.label; }
  function langue() { return (global.Lang && Lang.current) ? Lang.current() : 'fr'; }
  // kind : 'mur' (bulle de la Vallée) ou 'titre' (liste du catalogue). FR/langue sans table -> fr.
  function titreLoc(id, fr, kind) {
    if (langue() === 'fr') return fr;
    var pk = global.MJ_STRINGS && global.MJ_STRINGS[id];
    if (pk) {
      if (kind === 'mur' && typeof pk.libelleMur === 'string' && pk.libelleMur) return pk.libelleMur;
      if (typeof pk.titre === 'string' && pk.titre && kind !== 'mur') return pk.titre;
    }
    var t = langue() === 'en' ? EN_TITRES[id] : null;
    if (!t) return (pk && typeof pk.titre === 'string' && pk.titre) ? pk.titre : fr;
    return kind === 'mur' ? (t[1] || t[0]) : t[0];
  }

  // ── Entrées catalogue + locale ─────────────────────────────────────
  // Titre/vignette : catalog.js fait foi (libelleMur/vignette), avec repli
  // sur titre/vignette générique quand un jeu n'a pas encore les siens.
  function entry(id) {
    if (LOCAL_META[id]) return LOCAL_META[id];
    var e = (global.MAXPLAY_CATALOG || []).find(function (x) { return x.id === id; });
    if (!e) return null;
    return { id: e.id, titre: titreLoc(e.id, e.libelleMur || e.titre, 'mur'), titreCat: titreLoc(e.id, e.titre, 'titre'), url: e.url, maxStars: e.maxStars || 0, retire: !!e.retire };
  }

  function maxStarsOf(id) { var e = entry(id); return e ? e.maxStars : 0; }

  function starsOf(id) {
    if (global.Stars && Stars.max(id) > 0) return Stars.get(id);
    var max = maxStarsOf(id);
    if (!max || !global.Tracker) return 0;
    try {
      var g = Tracker.getStats().games[id];
      if (!g || !Array.isArray(g.history)) return 0;
      var n = g.history.filter(function (h) {
        return (h.questions > 0 && h.correct >= h.questions) ||
               (h.maxScore > 0 && h.score >= h.maxScore);
      }).length;
      return Math.min(max, n);
    } catch (e) { return 0; }
  }

  function playsOf(id) {
    try {
      var g = Tracker.getStats().games[id];
      return g ? (g.plays || 0) : 0;
    } catch (e) { return 0; }
  }
  function lastPlayedOf(id) {
    try {
      var g = Tracker.getStats().games[id];
      return g && g.lastPlayed ? Date.parse(g.lastPlayed) || 0 : 0;
    } catch (e) { return 0; }
  }

  // ── Séquence 2★ LOCALE au copain (contrat INCHANGÉ, spec §5) ────────
  function adminUnlockAll() { return !!(global.Unlock && Unlock.isAdminUnlockAll()); }
  function unlockStars() { return (global.Unlock && Unlock.UNLOCK_STARS) || 2; }
  function visibleIds() {
    var vis = global.catalogVisible ? global.catalogVisible() : (global.MAXPLAY_CATALOG || []);
    var set = {};
    vis.forEach(function (e) { set[e.id] = 1; });
    return set;
  }

  function repaireState(copain) {
    var vis = visibleIds();
    var zoneJeux = jeuxDeZone(copain.id);
    // libre:true (catalog.js) = toujours visible, hors chaîne 2★ (ex. coloriage)
    var isLibre = {};
    zoneJeux.forEach(function (id) {
      var e = (global.MAXPLAY_CATALOG || []).find(function (x) { return x.id === id; });
      if (e && e.libre) isLibre[id] = 1;
    });
    var chain = zoneJeux.filter(function (id) { return !isLibre[id] && vis[id]; });
    var visibleChain = [];
    for (var i = 0; i < chain.length; i++) {
      if (adminUnlockAll() || i === 0 || starsOf(chain[i - 1]) >= unlockStars()) visibleChain.push(chain[i]);
      else break;
    }
    var libres = zoneJeux.filter(function (id) { return isLibre[id] && vis[id]; });
    var hasNext = visibleChain.length < chain.length;
    return {
      games: visibleChain.concat(libres).map(entry).filter(Boolean),
      lastChain: visibleChain.length ? entry(visibleChain[visibleChain.length - 1]) : null,
      hasNext: hasNext
    };
  }

  // ── Rendu helpers partagés ──────────────────────────────────────────
  function $(id) { return document.getElementById(id); }

  // ── Navigation armoire ↔ parents ─────────────────────────────────────
  function show(view) {
    var mur = $('mur-view'), par = $('parents-view');
    if (mur) mur.style.display = view === 'mur' ? '' : 'none';
    if (par) par.style.display = view === 'parents' ? '' : 'none';
    window.scrollTo(0, 0);
  }
  function showMur() { refresh(); show('mur'); }
  function showParents() { renderParents(); show('parents'); }

  // ── Espace parents : catalogue complet (inchangé) ───────────────────
  function gameRowHtml(e) {
    var unlocked = Unlock.isUnlocked(e.id);
    var reason = Unlock.lockedReason(e.id);
    var lockTxt = reason === 'code' ? '🔑 Code' : '🔒 ' + Unlock.UNLOCK_STARS + '★ au jeu d\'avant';
    var stars = '';
    if (unlocked && e.maxStars && global.Stars) {
      var got = Stars.get(e.id);
      for (var i = 0; i < e.maxStars; i++) stars += i < got ? '★' : '<span class="off">★</span>';
    }
    var foot = unlocked
      ? (e.maxStars ? '<span class="mp-g-stars">' + stars + '</span>' : '<span class="g-lock">🎮 ' + (langue() === 'en' ? 'Free' : 'Libre') + '</span>')
      : '<span class="g-lock">' + lockTxt + '</span>';
    return '<div class="game ' + (unlocked ? '' : 'locked') + '" data-parent-id="' + e.id + '" data-url="' + e.url + '" data-reason="' + (reason || '') + '" role="button">' +
      '<span class="g-emoji">' + e.emoji + '</span>' +
      '<span class="g-title grow">' + titreLoc(e.id, e.titre, 'titre') + '</span>' + foot + '</div>';
  }

  // Langues proposées aux parents = celles dont TOUT le contenu dino est traduit et narré.
  // Réduit à fr/en le 2026-09-13 (PY) : es-es et pt-br n'ont que 13 fiches sur 71.
  // Source de vérité de la langue active : js/lang.js (localStorage maxplay_lang, ?lang=).
  var LANGUES = [
    { code: 'fr', label: 'Français' }, { code: 'en', label: 'English' }
  ];
  function renderLangs() {
    var row = $('lang-row');
    if (!row) return;
    var cur = (global.Lang && global.Lang.current()) || 'fr';
    row.innerHTML = LANGUES.map(function (l) {
      return '<button type="button" class="lang-btn' + (l.code === cur ? ' active' : '') + '" data-lang="' + l.code + '">' + l.label + '</button>';
    }).join('');
  }

  // Animations (mode léger) : réglage LOCAL à l'appareil, voir PerfMode dans mp-theme.js.
  function renderPerf() {
    var row = $('perf-row');
    if (!row || !global.PerfMode) return;
    var T = global.HUB_T || function (x) { return x; };
    var cur = global.PerfMode.get(), eff = global.PerfMode.effective();
    var OPTS = [
      { v: 'auto', t: 'Automatique', d: 'S\'adapte à l\'appareil', d2: eff === 'leger' ? 'actuellement : allégées' : 'actuellement : complètes' },
      { v: 'complet', t: 'Complètes', d: 'Ordinateur, tablette ou téléphone récent' },
      { v: 'leger', t: 'Allégées', d: 'Appareil de plus de 5 ans' }
    ];
    row.innerHTML = OPTS.map(function (o) {
      return '<button type="button" class="perf-btn' + (o.v === cur ? ' active' : '') + '" data-perf="' + o.v +
        '" aria-pressed="' + (o.v === cur) + '"><b>' + T(o.t) + '</b><span>' + T(o.d) + '</span>' + (o.d2 ? '<span>' + T(o.d2) + '</span>' : '') + '</button>';
    }).join('');
  }

  var parentsRendered = false;
  function renderParents() {
    renderLangs();
    renderPerf();
    if (parentsRendered) return;
    parentsRendered = true;
    var cats = global.MAXPLAY_CATEGORIES || [];
    var CAT = (global.catalogVisible ? global.catalogVisible() : global.MAXPLAY_CATALOG) || [];
    var board = $('parents-board');
    if (!board) return;
    board.innerHTML = cats.map(function (c) {
      var items = CAT.filter(function (e) { return e.category === c.id && e.id !== 'dinos'; });
      if (!items.length) return '';
      var got = 0, max = 0;
      items.forEach(function (e) { if (e.maxStars && global.Stars) { max += e.maxStars; got += Stars.get(e.id); } });
      return '<div class="mp-drawer" data-cat="' + c.id + '">' +
        '<div class="mp-drawer-head" data-toggle="' + c.id + '">' +
          '<span style="font-size:26px">' + c.emoji + '</span>' +
          '<b class="grow" style="font-size:16.5px">' + catLabel(c) + '</b>' +
          (max ? '<span class="cat-stars">⭐ ' + got + ' / ' + max + '</span>' : '') +
          '<span class="mp-chevron">›</span>' +
        '</div>' +
        '<div class="col drawer-body" style="padding:0 10px 12px; gap:6px; display:none">' +
          items.map(gameRowHtml).join('') +
        '</div></div>';
    }).join('');
  }

  function injectParentStyles() {
    var css = '.cat-stars{color:var(--gold);font-weight:900;font-size:13px;flex-shrink:0}' +
      '.game{display:flex;align-items:center;gap:10px;background:var(--card-2);border-radius:12px;padding:12px 13px;cursor:pointer}' +
      '.game .g-emoji{font-size:22px;flex-shrink:0}' +
      '.game .g-title{font-weight:900;font-size:13.5px}' +
      '.game.locked{opacity:.5}' +
      '.game .g-lock{font-size:11px;font-weight:900;color:var(--ink-3);flex-shrink:0}';
    var s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
  }

  // ── Init ───────────────────────────────────────────────────────────
  // L'armoire (js/armoire.js) se rend et se recalcule elle-même (DOMContentLoaded
  // + resize) : mur.js n'a plus besoin de la piloter, il se contente de la
  // rafraîchir (déverrouillage encyclo, retour de jeu) via window.Armoire.
  var _hooks = null;
  function refresh() {
    if (global.Armoire && typeof global.Armoire.refresh === 'function') global.Armoire.refresh();
    if (global.NidUI && typeof global.NidUI.refresh === 'function') global.NidUI.refresh();
  }

  function init(hooks) {
    _hooks = hooks || null;
    injectParentStyles();
    loadNidUi();
    show('mur');

    document.addEventListener('click', function (ev) {
      // retour depuis l'espace parents
      if (ev.target.closest('.rep-back')) { showMur(); return; }
      // tuile Paramètres : déplie langue + jeux cachés
      var pbtn = ev.target.closest('#parents-params');
      if (pbtn) {
        var panel = $('parents-params-panel');
        if (panel) { panel.hidden = !panel.hidden; pbtn.classList.toggle('active', !panel.hidden); }
        return;
      }
      // choix de langue : lang.js persiste puis recharge la page
      var lbtn = ev.target.closest('.lang-btn[data-lang]');
      if (lbtn) { if (global.Lang) global.Lang.set(lbtn.dataset.lang); return; }
      // choix du mode d'animations : appliqué tout de suite, mémorisé sur l'appareil
      var pfbtn = ev.target.closest('.perf-btn[data-perf]');
      if (pfbtn) { if (global.PerfMode) { global.PerfMode.set(pfbtn.dataset.perf); renderPerf(); } return; }
      // tiroir parents : un seul ouvert à la fois
      var head = ev.target.closest('.mp-drawer-head');
      if (head && head.closest('#parents-board')) {
        var d = head.parentElement, was = d.classList.contains('open');
        document.querySelectorAll('#parents-board .mp-drawer').forEach(function (x) {
          x.classList.remove('open');
          var b = x.querySelector('.drawer-body'); if (b) b.style.display = 'none';
        });
        if (!was) {
          d.classList.add('open');
          var b = d.querySelector('.drawer-body'); if (b) b.style.display = '';
        }
        return;
      }
      // jeu du catalogue parents (logique unlock.js complète)
      var prow = ev.target.closest('.game[data-parent-id]');
      if (prow) {
        if (Unlock.isUnlocked(prow.dataset.parentId)) { location.href = prow.dataset.url; return; }
        if (prow.dataset.reason === 'code') { if (_hooks && _hooks.onCodeNeeded) _hooks.onCodeNeeded(); return; }
        prow.classList.remove('shake'); void prow.offsetWidth; prow.classList.add('shake');
        if (_hooks && _hooks.onLocked) _hooks.onLocked();
        return;
      }
    });

    global.addEventListener('pageshow', function (ev) { if (ev.persisted) refresh(); });
    global.addEventListener('storage', function (ev) {
      if (ev.key === 'maxplay_admin' || ev.key === 'maxplay_unlocks' || ev.key === null) refresh();
    });
  }

  // encyclopédie : flux code TRITRI inchangé (unlock.js). La scène appelle
  // MUR.openEncyclo() depuis la bulle du Roi T-Rex.
  function openEncyclo() {
    var unlocked = false;
    try { unlocked = global.Unlock && Unlock.isUnlocked('dinos'); } catch (e) {}
    if (unlocked) { location.href = 'dev-dinos.html?v=7'; return; }
    if (_hooks && _hooks.onCodeNeeded) _hooks.onCodeNeeded();
  }

  function loadNidUi() {
    if (global.NidUI || document.querySelector('script[src$="js/nid-ui.js"]')) { startNid(); return; }
    var s = document.createElement('script');
    s.src = 'js/nid-ui.js';
    s.onload = startNid;
    s.onerror = function () {}; // jamais bloquer le menu
    document.head.appendChild(s);
  }
  function startNid() {
    if (global.NidUI && typeof global.NidUI.init === 'function') global.NidUI.init();
  }

  global.MUR = {
    init: init, refresh: refresh,
    showMur: showMur, showParents: showParents,
    entry: entry, starsOf: starsOf,
    repaireState: repaireState, playsOf: playsOf, lastPlayedOf: lastPlayedOf,
    unlockStars: unlockStars, avatarMood: avatarMood,
    openEncyclo: openEncyclo
  };
})(window);
