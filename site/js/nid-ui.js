// ─────────────────────────────────────────────────────────────────────────
//  nid-ui.js — LE MONDE DINO (Mur v2 « La Vallée », spec 2026-07-29 §6)
//
//  Depuis 2026-07-30 le nid ne vit PLUS sur le menu : la vallée est un
//  terrain de jeu pur, la collection vit derrière le Roi T-Rex (« les œufs
//  de dinosaures sont gardés par le roi des dinosaures »). Ce module porte
//  les 2 salles du monde dino (la 3e, l'encyclopédie, est une page à part) :
//
//  · LA CHAMBRE DES ŒUFS (NID v4, contrat inchangé) : œufs individuels
//    teintés FAMILLE, fissures de caresse (cosmétique), sac d'accessoires
//    latéral, soin tap-tap/drag, éclosion individuelle jouée SUR PLACE.
//    Un œuf déjà au chaud à l'ouverture attend ~1,2 s AVANT d'éclore
//    (le doré doit se VOIR, bug PY 2026-07-28 — jamais « ouvert direct »).
//  · PADIDI : simple point d'entrée vers les fiches — grille d'ombres par
//    famille, possédé → fiche encyclo, ombre → réaction mystère.
//    Anti-spoiler gravé : jamais d'œuf à la place d'un dino non révélé.
//  · LE THÉÂTRE DU 1er ŒUF : one-shot par profil, gestuel, débouche sur la
//    chambre (la première occurrence d'une mécanique est MONTRÉE).
//
//  Code DÉFENSIF : moteur absent → rien ne s'affiche, zéro erreur console.
//  Dépendances chargées paresseusement (ordre figé, cf. DEPS).
//
//  API : window.NidUI = { init, refresh, openChambre, openPadidi, hatchNid }
//  NID v5 (HO-MJ-25) : openChambre() délègue à nid-v5.js quand le moteur est en v3.
// ─────────────────────────────────────────────────────────────────────────
(function (global) {
  'use strict';

  var OMBRE = 'img/dinos/ombres/';
  var DINO_BEBE_SFX = ['sounds/fx/dino-bebe.mp3', 'sounds/fx/dino-bebe-2.mp3', 'sounds/fx/dino-bebe-3.mp3'];

  // Cris de bébé PAR FAMILLE (banque 2026-07-27, sounds/_BANQUE-SONS.md).
  // Mapping défensif : famille inconnue OU fichier absent → fallback générique.
  var CRI_FAMILLE = {
    trex: 'cri-bebe-trex.mp3',
    cou_long: 'cri-bebe-cou_long.mp3',
    arme: 'cri-bebe-arme.mp3',
    cornu: 'cri-bebe-cornu.mp3',
    bec: 'cri-bebe-bec.mp3',
    raptor: 'cri-bebe-raptor.mp3',
    pterosaures: 'cri-bebe-pterosaures.mp3',
    enaliosaures: 'cri-bebe-enaliosaures.mp3',
    volant: 'cri-bebe-volant.mp3',
    mammiferes: 'cri-bebe-mammiferes.mp3',
    oiseaux: 'cri-bebe-oiseaux.mp3'
  };

  function playGenericBabyCry() {
    try {
      var pick = DINO_BEBE_SFX[(Math.random() * DINO_BEBE_SFX.length) | 0];
      new Audio(pick).play().catch(function () {});
    } catch (e) {}
  }
  function playBabyCry(dino) {
    var file = dino && dino.famille ? CRI_FAMILLE[dino.famille] : null;
    if (!file) { playGenericBabyCry(); return; }
    try {
      var a = new Audio('sounds/fx/' + file);
      var fellBack = false;
      a.addEventListener('error', function () {
        if (fellBack) return;
        fellBack = true;
        playGenericBabyCry();
      });
      a.play().catch(function () {
        if (fellBack) return;
        fellBack = true;
        playGenericBabyCry();
      });
    } catch (e) { playGenericBabyCry(); }
  }

  // ── chargement paresseux des dépendances ────────────────────────────
  // Ordre figé : dinos-data.js (DINOS) → dinos-assets.js → collection.js
  // (window.Collection) → collection-dinos.js (configure le catalogue).
  var DEPS = ['js/gen/dinos-data.js', 'js/gen/dinos-assets.js', 'js/collection-tirage.js', 'js/collection.js', 'js/collection-dinos.js', 'js/nid-v5-rendu.js', 'js/nid-v5.js'];
  function hasScript(src) {
    var tags = document.querySelectorAll('script[src]');
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].getAttribute('src').replace(/^\.\//, '') === src) return true;
    }
    return false;
  }
  // Un window.Collection déjà présent (mock de harnais, cf. mur-nid.spec.mjs)
  // ne doit JAMAIS être écrasé par notre chargement paresseux.
  function alreadySatisfied(src) {
    if (/collection-tirage\.js$/.test(src)) return !!global.CollectionTirage || !!global.Collection;
    if (/collection\.js$/.test(src)) return !!global.Collection;
    if (/nid-v5-rendu\.js$/.test(src)) return !!global.NidV5Rendu;
    if (/nid-v5\.js$/.test(src)) return !!global.NidV5;
    if (/collection-dinos\.js$/.test(src)) return !!global.Collection && typeof global.Collection.configure !== 'function';
    return false;
  }
  // 'idle' (init jamais appelé) → 'loading' → 'done' (succès ou erreur de script).
  var _depsState = 'idle';
  var _pendingOpen = false;
  function valleeVisible() {
    var mur = document.getElementById('mur-view');
    return !!mur && mur.style.display !== 'none' && !document.hidden;
  }
  function loadSeq(list, done) {
    if (!list.length) { done(); return; }
    var src = list[0];
    if (hasScript(src) || alreadySatisfied(src)) { loadSeq(list.slice(1), done); return; }
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () { loadSeq(list.slice(1), done); };
    s.onerror = function () { loadSeq(list.slice(1), done); }; // jamais bloquer le menu
    document.head.appendChild(s);
  }

  function $(id) { return document.getElementById(id); }

  // ── résolution dino par id (DINOS[].id, minuscule) ─────────────────
  // `const DINOS` top-level (dinos-data.js) vit dans l'environnement lexical
  // global, PAS sur window → identifiant nu obligatoire (piège documenté).
  function dinosArray() {
    try { return typeof DINOS !== 'undefined' ? DINOS : []; } catch (e) { return []; }
  }
  function dinoById(id) {
    var list = dinosArray();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  // Clé du manifeste DINO_ASSETS = nom LATIN capitalisé (id capitalisé).
  function assetKey(dino) {
    if (!dino || !dino.id || !global.DINO_ASSETS) return null;
    var k = dino.id.charAt(0).toUpperCase() + dino.id.slice(1);
    return global.DINO_ASSETS[k] ? k : null;
  }
  function assetsFor(dino) {
    var k = assetKey(dino);
    return k ? global.DINO_ASSETS[k] : null;
  }
  function teteSrc(dino) {
    var a = assetsFor(dino);
    if (a && (a.tete || a.sprite)) return a.tete || a.sprite;
    return ombreSrc(dino);
  }
  // Bébé dans sa coquille (collection BÉBÉ, demande PY 2026-09-25) : c'est
  // LUI qu'on voit sortir de l'œuf. L'album garde la tête (teteSrc).
  function bebeSrc(dino) {
    var a = assetsFor(dino);
    return (a && a.bebe) || teteSrc(dino);
  }
  function ombreSrc(dino) {
    var a = assetsFor(dino);
    if (a && a.ombre) return a.ombre;
    var k = assetKey(dino);
    return k ? OMBRE + k + '_ombre.png' : '';
  }

  // ── résolution famille (DINO_FAMILLES : label/emoji/color) ──────────
  function famillesArray() {
    try { return typeof DINO_FAMILLES !== 'undefined' ? DINO_FAMILLES : []; } catch (e) { return []; }
  }
  function familleInfo(id) {
    var list = famillesArray();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  // ── contenant de naissance (GO PY 2026-09-25) : œuf / aquarium / tanière.
  // Le look vit dans MaxFX (celebrations.js), source unique partagée avec
  // l'écran de fin de jeu.
  function naisClasse(mode) {
    return (global.MaxFX && global.MaxFX.contenantClasse) ? global.MaxFX.contenantClasse(mode) : '';
  }
  // Phrase du théâtre du 1er œuf (NID v5 : l'œuf arrive déjà dans son nid). Clés _commun, 4 langues.
  var INTRO_CLES = {
    oeuf: ['nidIntroOeuf', 'Un œuf ! Il a son nid.'],
    aquarium: ['nidIntroAquarium', 'Un petit aquarium ! Il a son nid.'],
    taniere: ['nidIntroTaniere', 'Une petite tanière ! Elle a son nid.']
  };
  // Texte fixe de l'interface du nid : pack _commun de la langue active, repli FR (audit 2026-12).
  function tc(cle, fr, params) {
    try { if (global.MJi18n && global.MJi18n.t) return global.MJi18n.t('_commun', cle, fr, params); } catch (e) {}
    return fr;
  }
  function introTxt(mode) {
    var c = INTRO_CLES[mode] || INTRO_CLES.oeuf;
    try { if (global.MJi18n && global.MJi18n.t) return global.MJi18n.t('_commun', c[0], c[1]); } catch (e) {}
    return c[1];
  }
  // Phrase vraie dite à la naissance d'un bébé qui ne sort pas d'un œuf.
  // Courte (audit 2026-12 : 15 mots, 2 idées) ; MP3 sounds/voix/phrases/naissance-sans-oeuf.mp3
  // (en : sounds/voix/en/phrases/), TTS en repli via SoundPool.phrase.
  var PHRASE_NAISSANCE = {
    fr: "Lui, il ne sort pas d'un œuf !",
    en: "This baby didn't hatch from an egg!"
  };
  function direNaissance(mode) {
    if (mode !== 'aquarium' && mode !== 'taniere') return;
    try {
      var lang = global.Lang ? global.Lang.current() : 'fr';
      var txt = PHRASE_NAISSANCE[lang] || PHRASE_NAISSANCE.fr;
      if (global.SoundPool && global.SoundPool.phrase) { global.SoundPool.phrase('naissance-sans-oeuf', txt); return; }
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = global.Lang ? global.Lang.bcp47() : 'fr-FR';
      u.rate = 0.9;
      global.speechSynthesis.cancel();
      global.speechSynthesis.speak(u);
    } catch (e) { /* pas de synthèse vocale sur ce navigateur : l'image suffit */ }
  }

  // ── helpers œufs (chambre) ──────────────────────────────────────────
  var ACC_EMOJI = { paille: '🌾', couverture: '🧶', bonnet: '🧢', echarpe: '🧣', etoile: '🌟', etoile2: '⭐' };
  function accEmoji(id) { return ACC_EMOJI[id] || '🎁'; }
  function crackSpans(stage) {
    var h = '';
    for (var i = 1; i <= stage; i++) h += '<span class="nid-crack c' + i + '"></span>';
    return h;
  }

  // ── clé de flag préfixée profil (même logique que collection.js) ─────
  function flagKey(name) {
    try {
      var raw = localStorage.getItem('maxplay_active_child');
      var c = raw ? JSON.parse(raw) : null;
      return name + (c && c.id ? '__' + c.id : '');
    } catch (e) { return name; }
  }

  // ── séquence d'éclosion (fête MaxFX + carte de gain) ────────────────
  var hatchInProgress = false;

  function runHatchSequence(eggEl, result, mode) {
    if (result.type === 'doublon') {
      var d = result.item && dinoById(result.item.id ? result.item.id : result.item);
      return showTapToContinue(
        '<div class="hatch-doublon">' +
          '<div class="hatch-doublon-emoji">🥚</div>' +
          '<div class="hatch-doublon-txt">' + tc('nidDoublon', 'Encore un {nom} !', { nom: d ? d.name : tc('nidCeDino', 'ce dino') }) + '</div>' +
        '</div>'
      );
    }
    var dino = dinoById(result.id);
    var imgSrc = bebeSrc(dino) || ombreSrc(dino);
    playBabyCry(dino);
    // Retour playtest PY : après la fête, une carte claire (NOM en grand + 2
    // actions ≥80px) — le gain doit se comprendre sans lire.
    return MaxFX.hatch(eggEl, { imgSrc: imgSrc, label: '', naissance: mode })
      .then(function (ov) {
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
        return showHatchGainCard(dino, imgSrc);
      });
  }

  function showHatchGainCard(dino, imgSrc) {
    return new Promise(function (resolve) {
      var ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(6,10,22,.75);padding:16px;';
      var name = dino ? dino.name : tc('nidNouveauDino', 'Un nouveau dino');
      ov.innerHTML =
        '<div class="hatch-gain">' +
          (imgSrc ? '<img class="hatch-gain-img" src="' + imgSrc + '" alt="">' : '') +
          '<div class="hatch-gain-txt">' + tc('nidTuAsGagne', 'Tu as gagné') + '</div>' +
          '<div class="hatch-gain-nom">' + name + '</div>' +
          '<div class="hatch-gain-sub">' + tc('nidRejointCollection', 'Il rejoint ta collection&nbsp;!') + '</div>' +
          '<div class="hatch-gain-btns">' +
            (dino ? '<button type="button" class="hatch-btn hatch-btn-fiche" data-act="fiche">' + tc('nidVoirFiche', 'Voir sa fiche') + '</button>' : '') +
            '<button type="button" class="hatch-btn hatch-btn-continuer" data-act="continuer">' + tc('nidContinuer', 'Continuer') + '</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(ov);
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        ov.style.transition = 'opacity .25s';
        ov.style.opacity = '0';
        setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); resolve(); }, 260);
      }
      ov.addEventListener('click', function (ev) {
        var btn = ev.target.closest('.hatch-btn');
        if (!btn) return;
        if (btn.dataset.act === 'fiche' && dino) {
          location.href = 'dev-dinos.html?v=7&open=' + encodeURIComponent(dino.id);
          return;
        }
        finish();
      });
    });
  }

  // tap n'importe où pour continuer — jamais bloquant plus de ~4s
  function showTapToContinue(innerHtml) {
    return new Promise(function (resolve) {
      var ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(6,10,22,.7);';
      ov.innerHTML = innerHtml || '';
      document.body.appendChild(ov);
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        ov.removeEventListener('click', finish);
        clearTimeout(timer);
        ov.style.transition = 'opacity .25s';
        ov.style.opacity = '0';
        setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); resolve(); }, 260);
      }
      ov.addEventListener('click', finish);
      var timer = setTimeout(finish, 4000);
    });
  }

  // ── réactions tendres (jamais de tap mort) ──────────────────────────
  function reactOeuf(el) {
    if (!el || el.dataset.reacting) return;
    el.dataset.reacting = '1';
    var heart = document.createElement('span');
    heart.className = 'nid-oeuf-coeur';
    heart.textContent = '💛';
    el.appendChild(heart);
    el.classList.add('coucou');
    try { var s = new Audio('sounds/fx/pop-apparition.mp3'); s.volume = 0.35; s.play().catch(function () {}); } catch (e) {}
    setTimeout(function () {
      el.classList.remove('coucou');
      if (heart.parentNode) heart.parentNode.removeChild(heart);
      delete el.dataset.reacting;
    }, 700);
  }

  function reactMystere(el) {
    if (!el || el.dataset.reacting) return;
    el.dataset.reacting = '1';
    var mark = document.createElement('span');
    mark.className = 'nid-vig-mystere';
    mark.textContent = '?';
    el.appendChild(mark);
    el.classList.add('wobble');
    try { var s = new Audio('sounds/fx/pop-apparition.mp3'); s.volume = 0.4; s.play().catch(function () {}); } catch (e) {}
    setTimeout(function () {
      el.classList.remove('wobble');
      if (mark.parentNode) mark.parentNode.removeChild(mark);
      delete el.dataset.reacting;
    }, 650);
  }

  // ─────────────────────────────────────────────────────────────────────
  //  LA CHAMBRE DES ŒUFS (NID v4 — contrat moteur inchangé)
  // ─────────────────────────────────────────────────────────────────────
  var _chambreSel = null;

  function chambreSupported() {
    return !!(global.Collection && typeof global.Collection.eggs === 'function'
      && typeof global.Collection.warmEgg === 'function');
  }

  function chambreEggHtml(egg, sacGarni) {
    var col = egg.familleMeta && egg.familleMeta.color ? egg.familleMeta.color : '';
    var th = egg.needed || 3;
    var slots = '';
    for (var i = 0; i < th; i++) {
      var accId = egg.acc[i];
      slots += '<span class="ch-slot' + (accId ? ' rempli' : '') + '">' + (accId ? accEmoji(accId) : '') + '</span>';
    }
    // affordance « il a froid » (spec v0.7, sac sans cap) : un œuf NU alors
    // que le sac est garni FRISSONNE — zéro règle, zéro pénalité, la
    // suggestion fait le travail.
    var frisson = sacGarni && egg.acc.length === 0 && !egg.ready;
    return '<div class="ch-oeuf" data-egg="' + egg.index + '">' +
      '<div class="ch-oeuf-visu' + naisClasse(egg.naissance) + (egg.golden ? ' dore' : '') + (egg.ready ? ' pret' : '') +
        (frisson ? ' frisson' : '') +
        (egg.stage ? ' stage-' + egg.stage : '') + '"' +
        (col && !egg.golden ? ' style="--oeuf-c:' + col + ';"' : '') + '>' +
        crackSpans(egg.stage) +
      '</div>' +
      '<div class="ch-slots">' + slots + '</div>' +
    '</div>';
  }

  function chambreSacHtml() {
    var items = [];
    try { items = global.Collection.sac(); } catch (e) { items = []; }
    var rows = items.map(function (a) {
      return '<button type="button" class="ch-acc' + (_chambreSel === a.id ? ' sel' : '') + '" data-acc="' + a.id + '">' +
        '<span class="ch-acc-e">' + a.emoji + '</span>' +
        (a.count > 1 ? '<span class="ch-acc-n">' + a.count + '</span>' : '') +
      '</button>';
    }).join('');
    // Sac vide : on ne remet PAS un 🎒 ici — la tete du sac (.ch-sac-tete) en
    // affiche deja un en permanence, et les deux se cumulaient a l'ecran
    // (bug signale par PY 2026-09-03 : « y a toujours 2 sacs a dos »).
    // C'est la tete qui devient discrete, via .ch-sac.vide.
    return rows;
  }

  function renderChambre() {
    var ov = $('chambre-ov');
    if (!ov || !ov.querySelector('.ch-oeufs')) return; // overlay v5 : rendu par NidV5.rendre()
    var eggs = [];
    try { eggs = global.Collection.eggs(); } catch (e) { eggs = []; }
    var sacGarni = 0;
    try { global.Collection.sac().forEach(function (a) { sacGarni += a.count; }); } catch (e) {}
    var eggsHtml = eggs.length
      ? eggs.map(function (e) { return chambreEggHtml(e, sacGarni > 0); }).join('')
      : '<div class="ch-vide"><div class="ch-vide-oeuf"></div></div>';
    ov.querySelector('.ch-oeufs').innerHTML = eggsHtml;
    var sacHtml = chambreSacHtml();
    ov.querySelector('.ch-sac-items').innerHTML = sacHtml;
    // Sac vide : la tete s'estompe au lieu d'ajouter un 2e emoji (cf. chambreSacHtml).
    ov.querySelector('.ch-sac').classList.toggle('vide', !sacHtml);
  }

  function openChambre() {
    // Dépendances encore en cours de chargement (iPad lent) : on retient UNE demande
    // (les doubles taps se fondent en une) et on rejoue à la fin de loadSeq. Sans ça,
    // Collection arrive avant nid-v5.js et l'ancienne chambre s'ouvrait à tort.
    if (_depsState === 'loading') { _pendingOpen = true; return; }
    // NID v5 (HO-MJ-25) : l'écran des 3 nids prend la main dès que le moteur expose l'API v3.
    // Sans elle (moteur v2 ou mock de harnais), on garde la chambre historique ci-dessous.
    if (global.NidV5 && global.NidV5.supporte()) { global.NidV5.ouvrir(); return; }
    if (!chambreSupported()) return;
    if ($('chambre-ov')) return;
    _chambreSel = null;
    // le gain est « vu » dès qu'on entre dans le monde dino → le Roi cesse
    // de pulser (source unique du signal : la scène)
    if (global.MurScene && global.MurScene.markGainSeen) global.MurScene.markGainSeen();
    var ov = document.createElement('div');
    ov.id = 'chambre-ov';
    ov.innerHTML =
      '<div class="chambre">' +
        '<div class="ch-hdr">' +
          '<button type="button" class="ch-back" aria-label="' + tc('nidRetour', 'Retour') + '">←</button>' +
          '<span class="ch-titre">🥚 La chambre des œufs</span>' +
        '</div>' +
        '<div class="ch-oeufs"></div>' +
        '<div class="ch-sac"><div class="ch-sac-tete">🎒</div><div class="ch-sac-items"></div></div>' +
      '</div>';
    document.body.appendChild(ov);
    renderChambre();

    // Un œuf déjà au chaud (revenu d'un jeu, œuf migré, amour d'hier) éclot
    // ICI, après une vraie pause — il doit se VOIR avant de craquer (le doré
    // surtout, bug PY 2026-07-28 « il s'est ouvert direct »).
    var ready = -1;
    try { ready = global.Collection.readyEggIndex(); } catch (e) {}
    if (ready !== -1) setTimeout(function () { hatchInChambre(ready); }, 1300);

    ov.addEventListener('click', function (ev) {
      if (ev.target.closest('.ch-back')) { closeChambre(); return; }
      var accBtn = ev.target.closest('.ch-acc');
      if (accBtn) {
        _chambreSel = (_chambreSel === accBtn.dataset.acc) ? null : accBtn.dataset.acc;
        renderChambre();
        return;
      }
      var eggEl = ev.target.closest('.ch-oeuf');
      if (eggEl) {
        var idx = parseInt(eggEl.dataset.egg, 10);
        if (_chambreSel !== null) placeAcc(idx, _chambreSel, eggEl);
        else caressEgg(idx, eggEl);
      }
    });
    // drag naturel : pointerdown sur un accessoire → fantôme qui suit le
    // doigt → relâché sur un œuf = posé.
    ov.addEventListener('pointerdown', function (ev) {
      var accBtn = ev.target.closest('.ch-acc');
      if (!accBtn) return;
      var accId = accBtn.dataset.acc;
      var ghost = null;
      var moved = false;
      function onMove(e) {
        if (!ghost) {
          ghost = document.createElement('div');
          ghost.className = 'ch-ghost';
          ghost.textContent = accEmoji(accId);
          document.body.appendChild(ghost);
        }
        moved = true;
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';
      }
      function onUp(e) {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
        if (!moved) return; // simple tap : géré par le click (sélection)
        var under = document.elementFromPoint(e.clientX, e.clientY);
        var eggEl = under && under.closest ? under.closest('.ch-oeuf') : null;
        if (eggEl) placeAcc(parseInt(eggEl.dataset.egg, 10), accId, eggEl);
      }
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
    });
  }

  function closeChambre() {
    var ov = $('chambre-ov');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    _chambreSel = null;
    refresh();
  }

  function placeAcc(eggIndex, accId, eggEl) {
    var res = null;
    try { res = global.Collection.warmEgg(eggIndex, accId); } catch (e) { return; }
    if (!res || !res.ok) {
      if (eggEl) reactOeuf(eggEl.querySelector('.ch-oeuf-visu') || eggEl);
      return;
    }
    _chambreSel = null;
    try { var s = new Audio('sounds/fx/pop-apparition.mp3'); s.volume = 0.5; s.play().catch(function () {}); } catch (e) {}
    renderChambre();
    var visu = document.querySelector('.ch-oeuf[data-egg="' + eggIndex + '"] .ch-oeuf-visu');
    if (visu) reactOeuf(visu);
    if (res.ready) setTimeout(function () { hatchInChambre(eggIndex); }, 900);
  }

  function caressEgg(eggIndex, eggEl) {
    var res = null;
    try { res = global.Collection.caress(eggIndex); } catch (e) { return; }
    var visu = eggEl.querySelector('.ch-oeuf-visu') || eggEl;
    reactOeuf(visu);
    if (res && res.stage) {
      visu.classList.remove('stage-1', 'stage-2', 'stage-3');
      visu.classList.add('stage-' + res.stage);
      visu.innerHTML = crackSpans(res.stage);
    }
    if (res && (res.loveJustWarmed || res.ready)) setTimeout(function () { hatchInChambre(eggIndex); }, 900);
  }

  // ── THÉÂTRE D'ÉCLOSION (spec v0.7 §6.1, séquence VALIDÉE PY) ─────────
  //  1. l'œuf prêt s'agite + sparkle (« il va éclore ! », pur visuel)
  //  2. l'avatar du joueur vient le chercher (transform-only)
  //  3. transition LATÉRALE chambre → album Padidi (glissement, pas de popup),
  //     l'avatar traverse avec l'œuf qui suit en petit rebond
  //  4. arrêt devant l'OMBRE de la case cible (suspense — la case est MASQUÉE
  //     en ombre pendant le rituel, l'anti-spoiler reste gravé partout ailleurs)
  //  5. révélation : l'œuf s'ouvre, le sprite prend sa place
  //  6. « Voir sa fiche » PROPOSÉE, jamais forcée + applaudissements, retour libre.
  //  Fallback (doublon / données absentes) : séquence historique.
  function transporterSrc(imgEl) {
    // l'avatar du joueur transporte ; s'il EST un copain fixe, ce copain
    // assure le transport (même asset — pas de clone dans la vallée, mais
    // ici on est DANS le monde dino). Sans avatar choisi : Tritri.
    try {
      var id = global.Avatar && Avatar.get();
      if (id && Avatar.file && Avatar.paintInto) {
        var f = Avatar.file(id, 'joyeux');
        if (f) { Avatar.paintInto(imgEl, f); return true; }
      }
    } catch (e) {}
    try {
      if (global.MUR && MUR.avatarMood) { imgEl.src = MUR.avatarMood('tritri', 'joyeux'); return true; }
    } catch (e) {}
    return false;
  }

  function hatchInChambre(eggIndex) {
    if (hatchInProgress) return;
    var visu = document.querySelector('.ch-oeuf[data-egg="' + eggIndex + '"] .ch-oeuf-visu') ||
      document.querySelector('.n5-oeuf[data-nid="' + eggIndex + '"]'); // NID v5
    if (!visu || !global.MaxFX) return;
    var eggMeta = null;
    try {
      eggMeta = global.Collection.eggs().filter(function (e) { return e.index === eggIndex; })[0] || null;
    } catch (e) {}
    var result = null;
    try { result = global.Collection.hatchEgg(eggIndex); } catch (e) { return; }
    if (!result) return;
    hatchInProgress = true;

    var dino = result.id ? dinoById(result.id) : null;
    if (result.type === 'doublon' || !dino) {
      // fallback : fête historique sur place (doublon-cadeau, données absentes)
      runHatchSequence(visu, result, eggMeta && eggMeta.naissance).then(function () {
        hatchInProgress = false;
        apresEclosion();
      });
      return;
    }
    hatchTheatre(visu, eggMeta, dino).then(function () {
      hatchInProgress = false;
      apresEclosion();
    });
  }

  // Après l'éclosion : on redessine l'écran qui est resté (nid v5 ou chambre v2).
  function apresEclosion() {
    if (global.NidV5 && $('chambre-ov')) global.NidV5.rendre(); else renderChambre();
    refresh();
  }

  function hatchTheatre(visu, eggMeta, dino) {
    var col = eggMeta && eggMeta.familleMeta && eggMeta.familleMeta.color ? eggMeta.familleMeta.color : '#f5e3c2';
    var golden = !!(eggMeta && eggMeta.golden);

    // 1. « il va éclore ! » : agitation + sparkle (~1.4 s)
    visu.classList.add('va-eclore');
    var spark = document.createElement('span');
    spark.className = 'ch-oeuf-spark';
    spark.textContent = '✨';
    visu.appendChild(spark);

    // couche de transport (au-dessus de la chambre ET du Padidi)
    var carry = document.createElement('div');
    carry.className = 'th-carry';
    var porteur = document.createElement('img');
    porteur.className = 'th-porteur';
    porteur.alt = '';
    transporterSrc(porteur);
    var oeuf = document.createElement('div');
    oeuf.className = 'th-oeuf' + (golden ? ' dore' : '');
    oeuf.style.setProperty('--oeuf-c', col);
    var mode = eggMeta && eggMeta.naissance;
    if (global.MaxFX && global.MaxFX.contenant) global.MaxFX.contenant(oeuf, mode);
    carry.appendChild(porteur);
    carry.appendChild(oeuf);
    document.body.appendChild(carry);

    // UN SEUL système de coordonnées (fix EP-121) : moveCarry anime toujours
    // depuis la position CSS RÉELLE courante (left/top, lus en live) vers une
    // position CSS ABSOLUE cible — jamais de transform cumulé. Chaque appel
    // FIGE la nouvelle position en left/top à la fin, pour que l'étape
    // suivante reparte d'une géométrie vraie (plus de dérive additive).
    function moveCarry(toLeft, toTop, dur, easing) {
      var fromLeft = parseFloat(carry.style.left) || 0;
      var fromTop = parseFloat(carry.style.top) || 0;
      var dx = toLeft - fromLeft, dy = toTop - fromTop;
      var animObj = carry.animate([
        { transform: 'translate(0,0)' },
        { transform: 'translate(' + dx + 'px,' + dy + 'px)' }
      ], { duration: dur, easing: easing || 'ease-in-out', fill: 'forwards' });
      return animObj.finished.catch(function () {})
        .then(function () {
          // on fige la vraie position atteinte en left/top PUIS on annule
          // l'animation Web Animations API (cancel(), pas juste réassigner
          // style.transform) — avec fill:'forwards' l'anim garde la main sur
          // le transform et écraserait sinon le style inline qu'on pose ici,
          // provoquant un saut au prochain moveCarry (cause racine EP-121).
          carry.style.left = toLeft + 'px';
          carry.style.top = toTop + 'px';
          animObj.cancel();
        });
    }

    // position de départ : hors-champ à gauche, dérivée de la largeur réelle
    // de la fenêtre (jamais de -90px en dur) — à hauteur de l'œuf source,
    // recalculée juste avant l'affichage (pas 1400 ms avant, cf. étape 2).
    var r0 = visu.getBoundingClientRect();
    var startLeft = -(porteur.offsetWidth || 64) - 26; // largeur avatar + marge, hors écran
    carry.style.left = startLeft + 'px';
    carry.style.top = (r0.top + r0.height / 2 - 40) + 'px';

    return wait_(1400).then(function () {
      // 2. l'avatar arrive jusqu'à l'œuf — géométrie RE-lue ici (pas celle
      // capturée 1400 ms plus tôt : la chambre a pu re-layouter entretemps).
      var r = visu.getBoundingClientRect();
      var eggX = r.left + r.width / 2, eggY = r.top + r.height / 2;
      return moveCarry(eggX + 50, eggY - 40, 1100, 'ease-in-out');
    }).then(function () {
      // l'œuf de la chambre « passe » dans les bras du transporteur
      visu.style.opacity = '0';
      oeuf.classList.add('porte');
      // 3. glissement latéral chambre → Padidi
      var ch = $('chambre-ov');
      if (ch) ch.classList.add('slide-out');
      openPadidi({ mask: dino.id, noClose: true });
      var pad = $('padidi-ov');
      if (pad) pad.classList.add('slide-in');
      return wait_(650);
    }).then(function () {
      if ($('chambre-ov')) $('chambre-ov').remove(); // la chambre est partie avec le glissement
      // 4. cap sur l'OMBRE de la case cible (suspense)
      var cible = document.querySelector('#padidi-ov .nid-vig[data-dino="' + dino.id + '"]');
      if (!cible) return null; // Padidi indisponible → révélation sur place
      cible.scrollIntoView({ block: 'center', behavior: 'auto' });
      cible.classList.add('th-cible');
      // position CIBLE absolue re-lue APRÈS le scrollIntoView, sur la frame
      // suivante (le scroll instantané peut ne pas être repaint tant qu'on
      // n'a pas laissé le navigateur produire une frame — lire le rect tout
      // de suite après scrollIntoView donne parfois encore l'ancien scroll).
      // Même repère que carry (fixed, donc viewport) ; moveCarry attend des
      // coordonnées left/top absolues.
      return new Promise(function (resolve) { requestAnimationFrame(function () { requestAnimationFrame(resolve); }); }).then(function () {
        var cr = cible.getBoundingClientRect();
        var base = carry.getBoundingClientRect();
        var toLeft = cr.left + cr.width / 2 - base.width / 2;
        var toTop = cr.top + cr.height + 34 - base.height / 2;
        return moveCarry(toLeft, toTop, 1400, 'ease-in-out');
      }).then(function () { return cible; });
    }).then(function (cible) {
      return wait_(700).then(function () { return cible; }); // le court instant face à la silhouette
    }).then(function (cible) {
      // 5. révélation : l'œuf s'ouvre, le sprite prend sa place
      var imgSrc = bebeSrc(dino) || ombreSrc(dino);
      var albumSrc = teteSrc(dino) || ombreSrc(dino);
      playBabyCry(dino);
      // L'ancre de l'éclosion est la CASE CIBLE de l'album, pas `oeuf` : la
      // chambre a été retirée du DOM à l'étape 4 (chambre-ov.remove()), donc
      // le rect de `oeuf` est celui d'un élément détaché — MaxFX.hatch posait
      // halo et sprite sur des coordonnées orphelines, loin de la case (le
      // dino apparaissait décalé, et le halo n'éclairait pas la bonne zone).
      // Repli sur `oeuf` seulement si Padidi est indisponible (cible null).
      return MaxFX.hatch(cible || oeuf, { imgSrc: imgSrc, label: '', naissance: mode }).then(function (ov) {
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
        oeuf.style.display = 'none'; // ouvert : il ne reste plus dans les bras du porteur
        return cible ? presenterBebe(imgSrc, cible, dino, mode) : null;
      }).then(function () {
        if (cible) {
          // MaxFX.hatch masque son ancre (pensée pour un œuf qui disparaît) :
          // ici l'ancre est la case d'album, qui doit réapparaître avec sa tête.
          cible.style.opacity = '';
          cible.classList.remove('ombre-only', 'th-cible');
          cible.classList.add('possede', 'th-revele');
          cible.dataset.owned = '1';
          var im = cible.querySelector('img');
          if (im) im.src = albumSrc;
        }
        oeuf.style.display = 'none';
        // 6. applaudissements + « Voir sa fiche » proposée, jamais forcée
        try { var a = new Audio('sounds/fx/applaudissements.mp3'); a.volume = 0.7; a.play().catch(function () {}); } catch (e) {}
        if (cible) {
          var prop = document.createElement('button');
          prop.type = 'button';
          prop.className = 'th-fiche';
          prop.textContent = '📖 Voir sa fiche';
          prop.addEventListener('click', function () {
            location.href = 'dev-dinos.html?v=7&open=' + encodeURIComponent(dino.id);
          });
          document.body.appendChild(prop);
          var pr = cible.getBoundingClientRect();
          prop.style.left = Math.max(12, Math.min(innerWidth - 172, pr.left + pr.width / 2 - 80)) + 'px';
          prop.style.top = Math.min(innerHeight - 70, pr.bottom + 10) + 'px';
          setTimeout(function () { if (prop.parentNode) prop.parentNode.removeChild(prop); }, 7000);
        }
        return wait_(600);
      });
    }).then(function () {
      // retour libre : le transporteur repart, le Padidi reste ouvert
      var pad = $('padidi-ov');
      if (pad) {
        var back = pad.querySelector('.ch-back');
        if (back) back.style.display = '';
      }
      return carry.animate([
        { opacity: 1 }, { opacity: 0 }
      ], { duration: 500, fill: 'forwards' }).finished.catch(function () {});
    }).then(function () {
      if (carry.parentNode) carry.parentNode.removeChild(carry);
    });
  }

  // 5bis. Le bébé en GRAND au centre avec son nom (la case d'album ne fait
  // que ~80 px à 360 px : trop petit pour le moment de la naissance, demande
  // PY 2026-09-25), puis il s'envole se ranger dans sa case. Tap = on abrège.
  var PRESENTATION_MS = 2600;
  var ENVOL_MS = 750;
  function presenterBebe(src, cible, dino, mode) {
    var ov = document.createElement('div');
    ov.className = 'th-presente';
    var img = document.createElement('img');
    img.className = 'th-presente-img';
    img.src = src;
    img.alt = '';
    var nom = document.createElement('div');
    nom.className = 'th-presente-nom';
    nom.textContent = dino ? dino.name : '';
    ov.appendChild(img);
    ov.appendChild(nom);
    document.body.appendChild(ov);
    // Après le cri de bébé (1,5-2 s, audit 2026-12 : 700 ms recouvrait le cri) : le NOM du
    // dino, puis la phrase de naissance — une seule voix à la fois, jamais superposées.
    setTimeout(function () {
      var suite = function () { direNaissance(mode); };
      try {
        if (dino && global.playDinoNom) { global.playDinoNom(dino.id, dino.name, { then: suite }); return; }
      } catch (e) {}
      suite();
    }, 2200);
    var calme = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calme) {
      img.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: 550, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    }
    return new Promise(function (resolve) {
      var t = setTimeout(resolve, PRESENTATION_MS);
      ov.addEventListener('click', function () { clearTimeout(t); resolve(); }, { once: true });
    }).then(function () {
      var fin = [{ opacity: 1 }, { opacity: 0 }];
      nom.animate(fin, { duration: 250, fill: 'forwards' });
      ov.animate([{ backgroundColor: getComputedStyle(ov).backgroundColor }, { backgroundColor: 'rgba(0,0,0,0)' }],
        { duration: ENVOL_MS, fill: 'forwards' });
      var a = img.getBoundingClientRect();
      var c = cible.getBoundingClientRect();
      var envol = calme ? fin : [
        { transform: 'translate(0,0) scale(1)' },
        { transform: 'translate(' + (c.left + c.width / 2 - (a.left + a.width / 2)) + 'px,'
          + (c.top + c.height / 2 - (a.top + a.height / 2)) + 'px) scale(' + (c.width / a.width) + ')' }
      ];
      return img.animate(envol, { duration: ENVOL_MS, easing: 'ease-in', fill: 'forwards' })
        .finished.catch(function () {});
    }).then(function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    });
  }

  function wait_(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // ─────────────────────────────────────────────────────────────────────
  //  PADIDI — point d'entrée vers les fiches (spec §6.3) : grille d'ombres
  //  par famille, possédé → fiche encyclo, ombre → réaction mystère.
  //  Anti-spoiler GRAVÉ : jamais d'œuf à la place d'un dino non révélé.
  // ─────────────────────────────────────────────────────────────────────
  function padidiVigHtml(d, has) {
    var src = has ? teteSrc(d) : ombreSrc(d);
    return '<div class="nid-vig ' + (has ? 'possede' : 'ombre-only') + '" data-dino="' + d.id + '" data-owned="' + (has ? '1' : '0') + '" role="button" aria-label="' + (has ? d.name : tc('nidDinoADecouvrir', 'Dino à découvrir')) + '">' +
      '<img src="' + src + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' +
    '</div>';
  }

  // maskId (théâtre d'éclosion §6.1) : cette case reste en OMBRE pendant le
  // rituel même si l'espèce vient d'être commitée — la révélation la remplit.
  function padidiContentHtml(maskId) {
    var dinos = dinosArray().filter(function (d) { return !!assetKey(d); });
    if (!global.Collection || !dinos.length) return '';
    var state;
    try { state = Collection.state(); } catch (e) { return ''; }
    var owned = {};
    (state.owned || []).forEach(function (id) { owned[id] = 1; });
    if (maskId) delete owned[maskId];

    var familles = famillesArray();
    var order = familles.length ? familles.map(function (f) { return f.id; }) : [];
    var byFam = {};
    dinos.forEach(function (d) {
      var f = d.famille || '_sans';
      if (!byFam[f]) byFam[f] = [];
      byFam[f].push(d);
    });
    var famIds = order.length ? order.filter(function (f) { return byFam[f]; }) : Object.keys(byFam);
    Object.keys(byFam).forEach(function (f) { if (famIds.indexOf(f) === -1) famIds.push(f); });

    // MUR D'OMBRES (décision PY 2026-07-31) : TOUS les dinos en UN écran —
    // grille wrap plate, ordonnée par famille (teinte famille sur chaque
    // case, plus de rangées à défilement horizontal). « C'est ça qui est
    // marrant » — pour l'enfant ET pour l'avatar qui vient déposer l'œuf.
    var wallHtml = famIds.map(function (fid) {
      var info = familleInfo(fid);
      var tint = info && info.color ? ' style="--fam-c:' + info.color + ';"' : '';
      return byFam[fid].map(function (d) {
        return padidiVigHtml(d, !!owned[d.id]).replace('class="nid-vig', tint + ' class="nid-vig fam-tint');
      }).join('');
    }).join('');

    var got = state.owned ? state.owned.length : 0;
    return '<div class="ch-hdr">' +
        '<button type="button" class="ch-back" aria-label="' + tc('nidRetour', 'Retour') + '">←</button>' +
        '<span class="ch-titre">🏞 Padidi</span>' +
        '<span class="nid-compteur">' + got + ' / ' + dinos.length + '</span>' +
      '</div>' +
      '<div class="padidi-mur">' + wallHtml + '</div>';
  }

  function openPadidi(opts) {
    opts = opts || {};
    if ($('padidi-ov')) return;
    var ov = document.createElement('div');
    ov.id = 'padidi-ov';
    ov.innerHTML = padidiContentHtml(opts.mask || null);
    if (!ov.innerHTML) return; // moteur/données absents : pas d'écran vide
    if (global.MurScene && global.MurScene.markGainSeen) global.MurScene.markGainSeen();
    if (opts.noClose) { // pendant le théâtre : pas de sortie en plein rituel
      var b = ov.querySelector('.ch-back');
      if (b) b.style.display = 'none';
    }
    document.body.appendChild(ov);
    ov.addEventListener('click', function (ev) {
      if (ev.target.closest('.ch-back')) { if (ov.parentNode) ov.parentNode.removeChild(ov); return; }
      var vig = ev.target.closest('.nid-vig');
      if (!vig) return;
      if (vig.classList.contains('possede') && vig.dataset.dino) {
        // EP-122 : navigation depuis le mur d'ombres (page séparée de dev-dinos.html,
        // pas de showGrid() possible en retour). Le deep-link ?open= renseigne
        // maintenant currentMode/currentCatId côté dev-dinos.html (voir son handler
        // de deep-link) sur la FAMILLE du dino tapé : au retour, on retombe sur la
        // grille famille de l'encyclopédie, cohérent avec les 2 autres points d'appel
        // (fin d'éclosion) — pas besoin d'uniformiser vers le Padidi ici, il vit hors
        // de dev-dinos.html.
        location.href = 'dev-dinos.html?v=7&open=' + encodeURIComponent(vig.dataset.dino);
      } else {
        reactMystere(vig); // jamais de tap mort, jamais de spoiler
      }
    });
  }

  // ─────────────────────────────────────────────────────────────────────
  //  THÉÂTRE DU 1er ŒUF — one-shot par profil, gestuel, → chambre
  // ─────────────────────────────────────────────────────────────────────
  function maybeNidIntro() {
    if (!chambreSupported()) return;
    var KEY = flagKey('maxplay_nid_intro');
    try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }
    var eggs = [];
    try { eggs = global.Collection.eggs(); } catch (e) { return; }
    if (!eggs.length) return;
    try { localStorage.setItem(KEY, '1'); } catch (e) {}

    var egg = eggs[0];
    var col = egg.familleMeta && egg.familleMeta.color ? egg.familleMeta.color : '#f5e3c2';
    var ov = document.createElement('div');
    ov.id = 'nid-intro-ov';
    ov.innerHTML =
      '<div class="ni-scene">' +
        '<div class="ni-nid">🪺</div>' +
        '<div class="ni-oeuf' + naisClasse(egg.naissance) + '" style="--oeuf-c:' + col + ';"></div>' +
        '<div class="ni-acc">🧶</div>' +
        '<div class="ni-coeur">💛</div>' +
        '<div class="ni-txt">' + introTxt(egg.naissance) + '</div>' +
      '</div>';
    document.body.appendChild(ov);
    // Dit la phrase d'accueil (Max ne lit pas) : MP3 nid-intro-<contenant>, repli TTS (audit 2026-12).
    try {
      var modeIntro = (egg.naissance === 'aquarium' || egg.naissance === 'taniere') ? egg.naissance : 'oeuf';
      if (global.SoundPool && global.SoundPool.phrase) {
        global.SoundPool.phrase('nid-intro-' + modeIntro, String(introTxt(egg.naissance)).replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ''));
      }
    } catch (e) {}
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      ov.style.transition = 'opacity .3s';
      ov.style.opacity = '0';
      setTimeout(function () {
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        openChambre(); // la routine de soin commence LÀ
      }, 310);
    }
    ov.addEventListener('click', finish);
    setTimeout(finish, 6000);
  }

  // ── init / refresh ───────────────────────────────────────────────────
  function refresh() {
    // la vallée porte les signaux (pulse du Roi) — on la laisse se resynchroniser
    if (global.MurScene && typeof global.MurScene.refresh === 'function') global.MurScene.refresh();
  }

  function init() {
    // Seul le 1er init pilote l'état (un init rappelé pendant le chargement verrait
    // les scripts en vol comme déjà présents et finirait trop tôt).
    var owner = (_depsState === 'idle');
    if (owner) _depsState = 'loading';
    loadSeq(DEPS, function () {
      if (owner) {
        _depsState = 'done';
        // Rejoué seulement si l'enfant est encore dans la vallée (armoire visible) : parti
        // ailleurs (espace parents…), le nid s'ouvrirait par-dessus un autre écran → on jette.
        if (_pendingOpen) { _pendingOpen = false; if (valleeVisible()) openChambre(); }
      }
      // théâtre du 1er œuf au retour dans la vallée (one-shot)
      setTimeout(maybeNidIntro, 700);
      if (global.MurScene && typeof global.MurScene.refresh === 'function') global.MurScene.refresh();
    });
  }

  global.NidUI = { init: init, refresh: refresh, openChambre: openChambre, openPadidi: openPadidi, hatchNid: hatchInChambre };
})(window);
