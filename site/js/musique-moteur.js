/* Musique, le moteur : tout l'état et toutes les règles du lecteur, sans rien afficher.
   La vue (musique-vue.js) appelle les actions et redessine dans surChangement / surTemps.

   Lecteur.etat() -> { chanson, joue, aleatoire, repeter, maListe:[ids], source, file:[ids], index }
     source : 'toutes' | 'maliste' (ce qui s'enchaîne)
   Actions : jouer(id, source?) · basculer() · suivante() · precedente() · aller(secondes)
             basculerAleatoire() · basculerRepeter() · basculerDansMaListe(id)
   Lecture : temps() · duree() · ligneCourante() (index du vers, -1 si aucun)
   Test    : node studio/minijeux/tests/musique.spec.mjs */
(function () {
  'use strict';
  const RETOUR_DEBUT_S = 3;
  const CLE = 'maxplay_musique_maliste';
  const chansons = window.MUSIQUE_CHANSONS;
  const parId = new Map(chansons.map(c => [c.id, c]));
  const audio = document.createElement('audio'); // pas new Audio() : audio-fast.js le remplace, pour les sons courts
  audio.preload = 'metadata';
  const ecouteurs = { change: [], temps: [] };
  let e = { chanson: chansons[0], aleatoire: false, repeter: false, maListe: lire(), source: 'toutes', file: [] };
  let sautEnAttente = null;

  function lire() {
    try { return JSON.parse(localStorage.getItem(CLE) || '[]').filter(id => parId.has(id)); }
    catch (err) { console.warn('ma liste illisible, repart à vide', err); return []; }
  }
  function garder() {
    try { localStorage.setItem(CLE, JSON.stringify(e.maListe)); }
    catch (err) { console.warn('ma liste non enregistrée', err); }
  }
  function melanger(ids) {
    const r = ids.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  }
  function construireFile(source, aleatoire, courant) {
    const ids = source === 'maliste' ? e.maListe : chansons.map(c => c.id);
    if (!aleatoire) return ids.slice();
    const reste = melanger(ids.filter(id => id !== courant));
    return ids.includes(courant) ? [courant, ...reste] : reste;
  }
  function changer(partiel) { e = { ...e, ...partiel }; ecouteurs.change.forEach(f => f(etat())); ecouteurs.temps.forEach(f => f()); }
  function etat() { return { ...e, joue: !audio.paused, index: e.file.indexOf(e.chanson.id) }; }
  function lancer() { audio.play().catch(err => { console.warn('lecture refusée', err); changer({}); }); }
  function charger(id) { sautEnAttente = null; audio.src = parId.get(id).src; changer({ chanson: parId.get(id) }); }

  function jouer(id, source) {
    const s = source || e.source;
    changer({ source: s, file: construireFile(s, e.aleatoire, id) });
    charger(id); lancer();
  }
  function decaler(pas) {
    const f = e.file;
    if (!f.length) return;
    const i = f.indexOf(e.chanson.id);
    const cible = i < 0 ? f[0] : f[(i + pas + f.length) % f.length];
    charger(cible); lancer();
  }
  function aller(s) {
    const t = Math.max(0, Math.min(duree() - 0.5, s));
    if (audio.readyState >= 1) audio.currentTime = t; else sautEnAttente = t; // jamais load() ici : il annulerait une lecture qui démarre
    ecouteurs.temps.forEach(f => f());
  }
  function basculerDansMaListe(id) {
    const maListe = e.maListe.includes(id) ? e.maListe.filter(x => x !== id) : [...e.maListe, id];
    e = { ...e, maListe }; garder();
    const source = maListe.length ? e.source : 'toutes';
    changer({ source, file: construireFile(source, e.aleatoire, e.chanson.id) });
  }
  function temps() { return sautEnAttente !== null ? sautEnAttente : audio.currentTime; }
  function duree() { return Number.isFinite(audio.duration) ? audio.duration : e.chanson.duree; }
  function ligneCourante() {
    const p = e.chanson.paroles, t = temps();
    let i = -1;
    while (i + 1 < p.length && p[i + 1].t <= t) i++;
    return i;
  }

  audio.addEventListener('loadedmetadata', () => { if (sautEnAttente !== null) { audio.currentTime = sautEnAttente; sautEnAttente = null; } });
  ['play', 'pause'].forEach(n => audio.addEventListener(n, () => changer({})));
  ['timeupdate', 'seeked', 'durationchange'].forEach(n => audio.addEventListener(n, () => ecouteurs.temps.forEach(f => f())));
  audio.addEventListener('ended', () => { if (e.repeter) { audio.currentTime = 0; lancer(); } else decaler(1); });
  audio.addEventListener('error', () => { console.warn('fichier illisible', audio.src); changer({}); });

  e.file = construireFile('toutes', false, e.chanson.id);
  audio.src = e.chanson.src;

  window.Lecteur = {
    chansons, audio, etat, temps, duree, ligneCourante, jouer, aller, basculerDansMaListe,
    basculer: () => (audio.paused ? lancer() : audio.pause()),
    suivante: () => decaler(1),
    precedente: () => (audio.currentTime > RETOUR_DEBUT_S ? aller(0) : decaler(-1)),
    basculerAleatoire: () => changer({ aleatoire: !e.aleatoire, file: construireFile(e.source, !e.aleatoire, e.chanson.id) }),
    basculerRepeter: () => changer({ repeter: !e.repeter }),
    surChangement: f => { ecouteurs.change.push(f); f(etat()); },
    surTemps: f => { ecouteurs.temps.push(f); f(); },
    mmss: s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'),
  };
})();
