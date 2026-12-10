// mj-lecture.js — voix du groupe « lecture » (mj-50 à mj-53) : phonèmes FR/EN, mots, phrases chaînées.
// Pourquoi un fichier à part : ces 4 jeux ont le même besoin (dire LE SON d'une lettre, dire un mot
// court, enchaîner deux voix sans les superposer) et MJKit.sayPhoneme ne sait ni attendre la fin du
// son ni lire un MP3 de phonème anglais. mj-kit.js reste intact (partagé) ; ici on s'appuie dessus
// pour le repli.
//
//   MJLecture.lang()                       'fr' | 'en' …
//   MJLecture.phoneme(lettre, onEnd?)      le SON de la lettre = MJKit.sayPhoneme (MP3 de la banque de la
//                                          langue, repli TTS), déclaré au registre des voix. onEnd à la fin.
//   MJLecture.phrase(slug, repli, onEnd?)  SoundPool.phrase (MP3 de la langue, repli TTS) + onEnd quand
//                                          plus aucune voix ne joue (jamais deux voix à la fois).
//   MJLecture.mot(mot, onEnd?)             un mot court : phrase « mot-<slug> » (MP3 de la langue, repli TTS).
//   MJLecture.slug(texte)                  « fougère » -> « fougere »
(function (global) {
  'use strict';

  var DELAI_PHONEME_MS = 1100;   // durée max d'un son de lettre (~1 s) quand on ne peut pas l'écouter finir
  var PLAFOND_ATTENTE_MS = 9000; // une chaîne ne reste jamais bloquée si un événement audio ne vient pas

  function lang() { return (global.Lang && global.Lang.current) ? global.Lang.current() : 'fr'; }
  function bcp47() {
    if (lang() === 'fr') return 'fr-FR';
    return (global.Lang && global.Lang.bcp47) ? global.Lang.bcp47() : 'en-US';
  }

  function slug(texte) {
    return String(texte || '').toLowerCase()
      .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  // Appelle cb une seule fois quand plus aucune voix ne joue (ou au plafond).
  function quandSilence(cb, depart) {
    var t0 = Date.now(), fait = false;
    function fin() { if (fait) return; fait = true; if (cb) cb(); }
    (function tick() {
      var occupe = global.SoundPool && SoundPool.occupe && SoundPool.occupe();
      if (!occupe || Date.now() - t0 > PLAFOND_ATTENTE_MS) { fin(); return; }
      setTimeout(tick, 100);
    })();
    return fin;
  }

  function phrase(slugPhrase, repli, onEnd) {
    if (global.SoundPool && SoundPool.phrase) {
      try { SoundPool.phrase(slugPhrase, repli); } catch (e) { /* repli ci-dessous */ }
    } else if (global.TTS && TTS.speak) {
      TTS.speak(repli, { lang: bcp47() });
    }
    // laisse 150 ms au MP3 pour s'enregistrer (ou au repli TTS pour démarrer), puis attend le silence
    if (onEnd) setTimeout(function () { quandSilence(onEnd); }, 150);
  }

  // Le son d'une lettre = MJKit.sayPhoneme (MP3 de la banque, FR comme EN : sounds/phonemes[/en]/son-<slug>.mp3,
  // repli TTS). sayPhoneme retourne l'audio et le déclare lui-même au registre des voix.
  function phoneme(lettre, onEnd) {
    var fini = false;
    function fin() { if (fini) return; fini = true; if (onEnd) onEnd(); }
    if (!(global.MJKit && MJKit.sayPhoneme)) { setTimeout(fin, 0); return; }
    var a = MJKit.sayPhoneme(lettre, { onEnd: fin });
    if (a && a.addEventListener) a.addEventListener('ended', fin);
    setTimeout(fin, DELAI_PHONEME_MS + 400);   // plafond : repli TTS (sans fin fiable) ou muet
  }

  // Un mot court = une « phrase » de la banque : sounds/voix/phrases/mot-<slug>.mp3 (FR),
  // sounds/voix/<lang>/phrases/mot-<slug>.mp3 (autres langues), repli TTS dans la langue.
  function mot(texte, onEnd) {
    phrase('mot-' + slug(texte), texte, onEnd);
  }

  global.MJLecture = { lang: lang, bcp47: bcp47, slug: slug, phrase: phrase, phoneme: phoneme, mot: mot };
})(window);
