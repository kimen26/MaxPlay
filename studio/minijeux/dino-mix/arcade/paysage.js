// ----- Tout l'arcade en paysage (PY 2026-12-05) -----
// Sur un écran tactile, le premier toucher passe en plein écran puis verrouille le paysage (Android, Chrome).
// Là où le verrou n'existe pas (iPhone, iPad, navigateur qui refuse), un écran « Tourne l'écran » couvre le jeu
// tant que l'appareil est tenu en portrait ; son bouton retente le plein écran.
(function () {
  // Portrait (PY 2026-12-19 : « tu l'affiches penché, il va comprendre qu'il faut tourner ») : plus de voile. La page
  // entière est couchée de 90° dans le sens trigonométrique, le haut du jeu à GAUCHE de l'écran debout : il suffit de
  // tourner le téléphone d'un quart de tour vers la droite pour la lire droite. --pw / --ph = largeur et hauteur de
  // l'écran debout, posées en pixels (pas de dvh : la même valeur sert à la rotation et au calcul des touchers).
  var style = document.createElement('style');
  style.textContent =
    '@media (orientation:portrait){html,body{overflow:hidden}' +
    'body{position:fixed;top:0;left:0;margin:0;width:var(--ph);height:var(--pw);transform-origin:0 0;' +
    'transform:translateY(var(--ph)) rotate(-90deg)}' +
    'main{height:100% !important}}';
  document.head.appendChild(style);
  function mesure() {
    var d = document.documentElement.style;
    d.setProperty('--pw', window.innerWidth + 'px'); d.setProperty('--ph', window.innerHeight + 'px');
  }
  mesure();
  window.addEventListener('resize', mesure);
  window.addEventListener('orientationchange', mesure);

  // Un toucher (clientX/clientY, écran debout) -> pixels CSS locaux de l'élément, dans le repère du jeu : à utiliser
  // à la place de getBoundingClientRect(), dont la boîte est celle de l'élément couché.
  window.paysageLocal = function (ev, el) {
    if (!window.matchMedia('(orientation:portrait)').matches) {
      var r = el.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top };
    }
    var ox = 0, oy = 0, e = el;
    while (e && e !== document.body) { ox += e.offsetLeft; oy += e.offsetTop; e = e.offsetParent; }
    return { x: window.innerHeight - ev.clientY - ox, y: ev.clientX - oy };
  };

  // ----- Plein écran (PY 2026-12-19, vrai téléphone Android : la barre d'état restait affichée) -----
  // Cause : la demande partait sur `pointerdown`. Au doigt, Chrome Android ne compte PAS pointerdown comme un geste
  // de l'utilisateur (seuls pointerup, touchend et click le comptent) : requestFullscreen() était refusé, l'erreur
  // avalée par un console.info, et l'écouteur était déjà retiré après ce premier essai raté. De plus le plein écran
  // ne survit pas à un changement de page (« ma troupe » -> pont) : il faut le redemander à chaque page.
  // Ici : on retente à chaque lever de doigt / clic jusqu'à ce qu'il passe, sur CHAQUE page ; un refus (navigateur,
  // iPhone sans l'API) ne casse rien. Le jeu se remet en page tout seul (événement resize à chaque changement de hauteur).
  var plein = false;
  function enPlein() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function verrouPaysage() {
    try {
      var o = screen.orientation;
      if (o && o.lock) o.lock('landscape').catch(function (e) { console.info('verrou paysage refusé :', e.message); });
    } catch (e) { console.info('verrou paysage absent :', e.message); }
  }
  function demandePlein() {
    var root = document.documentElement, req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (plein || !req || enPlein()) return;
    try {
      var r = req.call(root, { navigationUI: 'hide' });
      if (r && r.then) r.then(function () { plein = true; verrouPaysage(); }).catch(function (e) { console.info('plein écran refusé :', e.message); });
      else plein = true;
    } catch (e) { console.info('plein écran impossible :', e.message); }
  }
  ['pointerup', 'touchend', 'click'].forEach(function (nom) {
    document.addEventListener(nom, function (ev) {
      if (plein || (nom === 'pointerup' && ev.pointerType === 'mouse')) return;
      if (window.matchMedia('(pointer: coarse)').matches) demandePlein();
    }, true);
  });
  // Sortie du plein écran (changement d'appli, geste retour) : la barre du téléphone est revenue pour de bon, le prochain
  // toucher le redemande (sinon `plein` resterait vrai et rien ne serait retenté).
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (nom) {
    document.addEventListener(nom, function () { if (!enPlein()) plein = false; mesure(); });
  });
  // Hors de la page, on rend l'écran comme avant (l'accueil n'a pas de verrou).
  window.addEventListener('pagehide', function () {
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { /* rien à rendre */ }
  });
  window.__paysage = { enPlein: enPlein };
})();
