// ─────────────────────────────────────────────────────────────────────────
//  recette.js — Mode recette parent (PY 2026-12-06)
//
//  Papa Yann enchaîne TOUS les jeux d'un coup et note chacun : garder ou
//  pas, voix, difficulté, progression, graphisme, case de l'armoire, notes
//  libres. Le parcours se lance depuis recette.html (Espace parents).
//
//  Chargé dans chaque jeu par mj-shell.js. Ne fait RIEN tant que le mode
//  recette n'est pas actif (localStorage 'maxplay_recette'.actif) : Max ne
//  voit jamais le bouton.
//
//  Dans un jeu, en mode recette :
//    - bouton « 📝 Noter » en bas à droite, toujours là (arrêter quand on veut) ;
//    - la fiche s'ouvre toute seule 3 s après l'écran de fin (Golden.showEnd).
//  Enregistrer = fiche gardée dans 'maxplay_recette'.fiches ET copiée en
//  commentaire (Comments.add) : elle monte en base annotations par le circuit
//  existant (retry hors ligne compris) et apparaît dans Retours (suivi.html).
// ─────────────────────────────────────────────────────────────────────────
(function () {
  'use strict';

  var STORAGE_KEY = 'maxplay_recette';
  var DELAI_FICHE_APRES_FIN_MS = 3000;
  var PAGE_RECETTE = 'recette.html';

  // Questions de la fiche : id, libellé, choix [valeur, libellé affiché].
  var QUESTIONS = [
    { id: 'garder', label: 'On garde ce jeu ?', choix: [
      ['garder', '👍 On garde'], ['retravailler', '🔧 À retravailler'], ['retirer', '🗑️ On retire'] ] },
    { id: 'voix', label: 'Les voix', choix: [
      ['bien', '✅ Bien'], ['probleme', '⚠️ Un souci'], ['absente', '🔇 Pas de voix'] ] },
    { id: 'difficulte', label: 'La difficulté', choix: [
      ['facile', '😴 Trop facile'], ['juste', '👌 Juste bien'], ['dur', '😰 Trop dur'] ] },
    { id: 'progression', label: 'Ça devient plus dur au bon rythme ?', choix: [
      ['bien', '✅ Oui'], ['trop-vite', '⏩ Trop vite'], ['trop-lent', '🐢 Trop lent'], ['plat', '➖ Ça ne monte pas'] ] },
    { id: 'graphisme', label: 'Le graphisme', choix: [
      ['beau', '😍 Beau'], ['correct', '🙂 Correct'], ['refaire', '😕 À refaire'] ] },
  ];

  // ── État (partagé avec recette.html) ────────────────────────────────────
  function lireEtat() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; }
    catch (e) { console.warn('[recette] état illisible', e); return null; }
  }
  function ecrireEtat(etat) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(etat));
  }

  function idDuJeu() {
    return (location.pathname.split('/').pop() || '').replace('.html', '');
  }

  function entreeCatalogue(id) {
    return (window.MAXPLAY_CATALOG || []).filter(function (e) { return e.id === id; })[0] || null;
  }

  function libelleArmoire(caseId) {
    var c = (window.MAXPLAY_ARMOIRE || []).filter(function (a) { return a.id === caseId; })[0];
    return c ? c.label : (caseId || '—');
  }

  function libelleChoix(q, valeur) {
    var c = q.choix.filter(function (x) { return x[0] === valeur; })[0];
    return c ? c[1] : '—';
  }

  // ── Texte de la fiche (commentaire + bilan) ─────────────────────────────
  function ficheEnTexte(id, fiche) {
    var e = entreeCatalogue(id);
    var lignes = ['🧪 RECETTE ' + id + (e ? ' « ' + e.titre + ' »' : '')];
    QUESTIONS.forEach(function (q) { lignes.push(q.label + ' : ' + libelleChoix(q, fiche[q.id])); });
    var actuelle = e ? e.armoire : null;
    lignes.push('Case de l\'armoire : ' + libelleArmoire(fiche.armoire)
      + (fiche.armoire && fiche.armoire !== actuelle ? ' (à déplacer, aujourd\'hui ' + libelleArmoire(actuelle) + ')' : ''));
    if (fiche.notes) lignes.push('Notes : ' + fiche.notes);
    return lignes.join('\n');
  }
  window.RecetteTexte = { ficheEnTexte: ficheEnTexte, QUESTIONS: QUESTIONS, STORAGE_KEY: STORAGE_KEY };

  // Tout ce qui suit ne concerne que les pages de jeu.
  var etat = lireEtat();
  var ID = idDuJeu();
  if (!etat || !etat.actif || !Array.isArray(etat.ordre) || etat.ordre.indexOf(ID) < 0) return;

  // ── Styles ──────────────────────────────────────────────────────────────
  function poserStyles() {
    var s = document.createElement('style');
    s.id = 'recette-style';
    s.textContent = [
      '.rct-btn{position:fixed;right:12px;bottom:12px;z-index:99990;min-width:56px;min-height:56px;',
      'padding:8px 16px;border:none;border-radius:28px;background:#ffd166;color:#1a2a3d;',
      'font:900 1rem system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.45);cursor:pointer}',
      '.rct-btn small{display:block;font-weight:700;font-size:.72rem}',
      '.rct-btn.rct-hdr{position:static;flex-shrink:0;min-height:48px;padding:4px 10px;border-radius:14px;',
      'box-shadow:none;font-size:.85rem;line-height:1.1}',
      '.rct-ov{position:fixed;inset:0;z-index:99995;background:rgba(0,0,0,.72);display:none;',
      'overflow-y:auto;padding:12px;box-sizing:border-box}',
      '.rct-ov.show{display:block}',
      '.rct-box{max-width:560px;margin:0 auto;background:#1a2a3d;color:#fff;border-radius:18px;',
      'padding:16px;font:1rem/1.35 system-ui,sans-serif;box-sizing:border-box}',
      '.rct-box h3{margin:0 0 2px;font-size:1.15rem}',
      '.rct-sub{color:#c9d4e0;font-size:.9rem;margin-bottom:10px}',
      '.rct-q{margin:14px 0 6px;font-weight:800}',
      '.rct-ch{display:flex;flex-wrap:wrap;gap:8px}',
      '.rct-ch button{flex:1 1 auto;min-height:48px;min-width:48px;padding:8px 12px;border-radius:12px;',
      'border:2px solid #3b5675;background:#243a52;color:#fff;font:700 .95rem system-ui,sans-serif;cursor:pointer}',
      '.rct-ch button[aria-pressed="true"]{background:#ffd166;border-color:#ffd166;color:#1a2a3d}',
      '.rct-ch button .rct-act{display:block;font-size:.7rem;font-weight:600}',
      '.rct-box textarea{width:100%;min-height:110px;box-sizing:border-box;border-radius:12px;',
      'border:2px solid #3b5675;background:#0f1c2b;color:#fff;padding:10px;font:1rem system-ui,sans-serif}',
      '.rct-act-row{display:flex;flex-direction:column;gap:8px;margin-top:16px}',
      '.rct-act-row button{min-height:48px;border:none;border-radius:14px;font:900 1rem system-ui,sans-serif;cursor:pointer;padding:10px}',
      '.rct-go{min-height:56px!important;background:#2fbf8f;color:#08261b}',
      '.rct-rejouer{background:#3b5675;color:#fff}',
      '.rct-stop{background:transparent;color:#ffd166;border:2px solid #ffd166!important}',
      '.rct-msg{color:#ffb3a8;min-height:1.2em;margin-top:8px;font-weight:700}',
    ].join('');
    document.head.appendChild(s);
  }

  // ── Fiche ───────────────────────────────────────────────────────────────
  var overlay = null;
  var reponses = {};

  function boutonChoix(groupe, valeur, html, choisi) {
    return '<button type="button" data-g="' + groupe + '" data-v="' + valeur + '" aria-pressed="'
      + (choisi ? 'true' : 'false') + '">' + html + '</button>';
  }

  function construireFiche() {
    var e = entreeCatalogue(ID);
    var deja = (etat.fiches && etat.fiches[ID]) || {};
    reponses = {
      garder: deja.garder, voix: deja.voix, difficulte: deja.difficulte,
      progression: deja.progression, graphisme: deja.graphisme,
      armoire: deja.armoire || (e && e.armoire) || null,
    };
    var rang = etat.ordre.indexOf(ID) + 1;

    var html = '<div class="rct-box" role="dialog" aria-label="Fiche de recette">'
      + '<h3>📝 ' + (e ? e.titre : ID) + '</h3>'
      + '<div class="rct-sub">Jeu ' + rang + ' sur ' + etat.ordre.length + ' · ' + ID + '</div>';
    QUESTIONS.forEach(function (q) {
      html += '<div class="rct-q">' + q.label + '</div><div class="rct-ch">';
      q.choix.forEach(function (c) { html += boutonChoix(q.id, c[0], c[1], reponses[q.id] === c[0]); });
      html += '</div>';
    });
    html += '<div class="rct-q">Rangé dans quelle case de l\'armoire ?</div><div class="rct-ch">';
    (window.MAXPLAY_ARMOIRE || []).forEach(function (a) {
      var actuelle = e && e.armoire === a.id;
      html += boutonChoix('armoire', a.id, a.label + (actuelle ? '<span class="rct-act">(aujourd\'hui)</span>' : ''),
        reponses.armoire === a.id);
    });
    html += '</div>'
      + '<div class="rct-q">Bugs, oublis, idées</div>'
      + '<textarea placeholder="Ce qui cloche, ce qui manque, ce qu\'on pourrait améliorer…">'
      + '</textarea>'
      + '<div class="rct-msg" aria-live="polite"></div>'
      + '<div class="rct-act-row">'
      + '<button type="button" class="rct-go">✅ Enregistrer · jeu suivant</button>'
      + '<button type="button" class="rct-rejouer">▶ Rejouer encore</button>'
      + '<button type="button" class="rct-stop">⏹ Enregistrer et arrêter là</button>'
      + '</div></div>';

    overlay = document.createElement('div');
    overlay.className = 'rct-ov';
    overlay.innerHTML = html;
    overlay.querySelector('textarea').value = deja.notes || '';
    document.body.appendChild(overlay);

    overlay.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-g]');
      if (!b) return;
      var g = b.getAttribute('data-g');
      reponses[g] = b.getAttribute('data-v');
      overlay.querySelectorAll('button[data-g="' + g + '"]').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
    });
    overlay.querySelector('.rct-go').addEventListener('click', function () { enregistrerPuis(jeuSuivant); });
    overlay.querySelector('.rct-stop').addEventListener('click', function () {
      enregistrerPuis(function () { location.href = PAGE_RECETTE; });
    });
    overlay.querySelector('.rct-rejouer').addEventListener('click', fermer);
  }

  function ouvrir() {
    if (!overlay) construireFiche();
    overlay.classList.add('show');
    overlay.scrollTop = 0;
  }
  function fermer() { if (overlay) overlay.classList.remove('show'); }

  function enregistrerPuis(suite) {
    var notes = overlay.querySelector('textarea').value.trim();
    var vide = QUESTIONS.every(function (q) { return !reponses[q.id]; }) && !notes;
    if (vide) {
      overlay.querySelector('.rct-msg').textContent = 'Réponds au moins à une question, ou écris une note.';
      return;
    }
    var fiche = Object.assign({}, reponses, { notes: notes, date: new Date().toISOString() });
    var frais = lireEtat() || etat;
    frais.fiches = Object.assign({}, frais.fiches, (function () { var o = {}; o[ID] = fiche; return o; })());
    try {
      ecrireEtat(frais);
    } catch (e) {
      overlay.querySelector('.rct-msg').textContent = 'Impossible d\'enregistrer (mémoire du téléphone pleine ?).';
      console.error('[recette] écriture impossible', e);
      return;
    }
    etat = frais;
    if (window.Comments && typeof window.Comments.add === 'function') {
      window.Comments.add(ficheEnTexte(ID, fiche));
    } else {
      console.warn('[recette] comments.js absent : fiche gardée en local seulement');
    }
    suite();
  }

  function jeuSuivant() {
    var i = etat.ordre.indexOf(ID);
    var prochain = etat.ordre[i + 1];
    var e = prochain ? entreeCatalogue(prochain) : null;
    location.href = e ? e.url : PAGE_RECETTE;
  }

  // ── Bouton et accroche fin de partie ────────────────────────────────────
  function poserBouton() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'rct-btn';
    b.innerHTML = '📝 Noter<small>' + (etat.ordre.indexOf(ID) + 1) + ' / ' + etat.ordre.length + '</small>';
    b.setAttribute('aria-label', 'Noter ce jeu (recette)');
    b.addEventListener('click', ouvrir);
    // Dans l'en-tête, juste après la flèche retour : ne recouvre aucun bouton du
    // jeu (en bas d'écran, il cachait « J'ai compris ! » à 360 px). Sans en-tête,
    // repli flottant en bas à droite.
    var retour = document.querySelector('.hdr a, .hdr .mp-back-btn');
    if (retour && retour.parentNode) {
      b.classList.add('rct-hdr');
      retour.parentNode.insertBefore(b, retour.nextSibling);
    } else {
      document.body.appendChild(b);
    }
  }

  function accrocherFinDePartie() {
    var G = window.Golden;
    if (!G || typeof G.showEnd !== 'function' || G.__recetteAccroche) return;
    var original = G.showEnd;
    G.showEnd = function () {
      var r = original.apply(this, arguments);
      setTimeout(ouvrir, DELAI_FICHE_APRES_FIN_MS);
      return r;
    };
    G.__recetteAccroche = true;
  }

  function demarrer() {
    poserStyles();
    poserBouton();
    accrocherFinDePartie();
  }

  // Après MJ.init du jeu (son MJ.ready est inscrit avant le nôtre) : l'en-tête existe.
  if (window.MJ && typeof window.MJ.ready === 'function') window.MJ.ready(demarrer);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
