// ----- Tout l'arcade en paysage (PY 2026-12-05) -----
// Sur un écran tactile, le premier toucher passe en plein écran puis verrouille le paysage (Android, Chrome).
// Là où le verrou n'existe pas (iPhone, iPad, navigateur qui refuse), un écran « Tourne l'écran » couvre le jeu
// tant que l'appareil est tenu en portrait ; son bouton retente le plein écran.
(function () {
  var style = document.createElement('style');
  style.textContent =
    '#tourne{position:fixed;inset:0;z-index:50;display:none;flex-direction:column;align-items:center;justify-content:center;' +
    'gap:16px;padding:24px;background:#f4efe6;color:#1f1d1a;font:700 1.5rem/1.3 system-ui,sans-serif;text-align:center}' +
    '#tourne .ico{font-size:4rem;animation:tourne 2.4s ease-in-out infinite}' +
    '@keyframes tourne{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(90deg)}}' +
    '#tourne button{min-width:48px;min-height:56px;padding:0 20px;font:inherit;font-size:1.1rem;border:2px solid #3b3a36;' +
    'border-radius:12px;background:#ffe07a;color:#1f1d1a;cursor:pointer}' +
    '@media (orientation:portrait){#tourne{display:flex}}';
  document.head.appendChild(style);
  var el = document.createElement('div');
  el.id = 'tourne';
  el.innerHTML = '<div class="ico" aria-hidden="true">📱</div><p>Tourne l’écran pour jouer</p>' +
    '<button type="button">Plein écran</button>';
  document.body.appendChild(el);

  function lockLandscape() {
    var root = document.documentElement;
    if (!root.requestFullscreen || document.fullscreenElement) return;
    root.requestFullscreen()
      .then(function () { return screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : null; })
      .catch(function (e) { console.info('paysage non verrouillé, l’écran « tourne » prend le relais :', e.message); });
  }
  el.querySelector('button').addEventListener('click', lockLandscape);
  if (window.matchMedia('(pointer: coarse)').matches) {
    document.addEventListener('pointerdown', function first() { document.removeEventListener('pointerdown', first); lockLandscape(); });
  }
})();
