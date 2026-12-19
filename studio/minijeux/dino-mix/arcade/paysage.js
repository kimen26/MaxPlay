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

  function lockLandscape() {
    var root = document.documentElement;
    if (!root.requestFullscreen || document.fullscreenElement) return;
    root.requestFullscreen()
      .then(function () { return screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : null; })
      .catch(function (e) { console.info('paysage non verrouillé, le jeu reste couché :', e.message); });
  }
  if (window.matchMedia('(pointer: coarse)').matches) {
    document.addEventListener('pointerdown', function first() { document.removeEventListener('pointerdown', first); lockLandscape(); });
  }
})();
