// ─── Sons victoire / fin / erreur — POOLS PAR THÈME (MP3 réels) ──────────────
// Nécessite que la page soit dans site/ (chemins relatifs).
//
// Refonte 2026-07-05 : pioche aléatoire dans des POOLS cohérents par événement
// (banque sounds/fx/ + sounds/voix/{f,h,wex}/ générée ElevenLabs, padding 250ms).
// API PUBLIQUE INCHANGÉE : playEndSound / playErrorSound / stopEndSound
// → tous les mj-XX en profitent sans être modifiés (fichiers figés intacts).
// Nouvelle API optionnelle pour les prochains jeux : SoundPool.play(theme).

// ── Pools par thème d'événement ──────────────────────────────────────────────
const SOUND_POOLS = {
  // Fin de partie gagnée (≥ 50%) — mix nouveaux + classiques que Max adore
  victory: [
    // Générées la semaine du 2026-09-05, ajoutées au pool à la demande de Papa Yann
    // (2,25 s à 5,29 s — le repli d'enchaînement de la voix se cale sur la durée réelle,
    // cf. FANFARE_FALLBACK_MARGE_MS plus bas).
    'sounds/music/victoire-v1.mp3',
    'sounds/music/victoire-v2.mp3',
    'sounds/music/victoire-v3.mp3',
    'sounds/music/victoire-v4.mp3',
    'sounds/fx/victoire-grande.mp3',
    'sounds/fx/tada.mp3',
    'sounds/fx/trophee.mp3',
    'sounds/fx/applaudissements.mp3',
    'sounds/fx/trompette-fanfare.mp3',
    'sounds/ui/fanfare-victoire.mp3',
  ],
  // Fin de partie < 50% — DOUX, jamais punitif (zéro son "perdu")
  'end-doux': [
    // trombone-oups retiré (audit 2026-12 : « trombone triste » = son d'échec).
    'sounds/fx/oups-doux.mp3',
    'sounds/fx/sifflet-glissant.mp3',
  ],
  // Bonne réponse en cours de partie
  success: [
    'sounds/fx/bonne-reponse.mp3',
    'sounds/fx/victoire-petite.mp3',
    'sounds/fx/piece.mp3',
    'sounds/fx/clochette.mp3',
    'sounds/fx/xylophone-monte.mp3',
    'sounds/fx/magie.mp3',
  ],
  // Mauvaise réponse — rigolo ou doux, on dédramatise
  // Audit 2026-12 : trombone-oups (son d'échec), prout-long (moquerie possible) et
  // klaxon (-5,7 LUFS, sursaute l'enfant) retirés du pool « erreur » ; prout-long reste
  // dans « rigolo » pour un usage explicitement comique.
  error: [
    'sounds/fx/oups-doux.mp3',
    'sounds/fx/boing.mp3',
  ],
  // Apparition d'un élément à l'écran
  apparition: [
    'sounds/fx/pop-apparition.mp3',
    'sounds/fx/bulle-pop.mp3',
    'sounds/fx/boing.mp3',
    'sounds/fx/whoosh.mp3',
  ],
  // Récompense / collecte (étoile, pièce, badge)
  collecte: [
    'sounds/fx/piece.mp3',
    'sounds/fx/pluie-pieces.mp3',
    'sounds/ui/etoile.mp3',
    'sounds/fx/magie.mp3',
  ],
  // Déblocage (nouveau jeu, nouveau dino)
  deblocage: [
    'sounds/ui/deblocage.mp3',
    'sounds/fx/roulement-tambour.mp3',
    'sounds/fx/waouh.mp3',
  ],
  // Reconstruction HO-N01 (2026-09-12, décision Q1/Q4) — pools par événement,
  // aucun mj ne les consomme encore, prêts pour un futur jeu/ambiance.
  // Bruit de pas dino (8, fx/dino/pas-*)
  pas: [
    'sounds/fx/dino/pas-lourd-un.mp3',
    'sounds/fx/dino/pas-lourd-marche.mp3',
    'sounds/fx/dino/pas-lourd-course.mp3',
    'sounds/fx/dino/pas-lourd-lointain.mp3',
    'sounds/fx/dino/pas-course-petit.mp3',
    'sounds/fx/dino/pas-course-moyen.mp3',
    'sounds/fx/dino/pas-marche-lente-petit.mp3',
    'sounds/fx/dino/pas-marche-lente-moyen.mp3',
  ],
  // Grognements/rugissements dino (8 fx/dino + 4 génériques legacy fx/)
  grognement: [
    'sounds/fx/dino/gros-rugissement-attaque-1.mp3',
    'sounds/fx/dino/gros-rugissement-attaque-2.mp3',
    'sounds/fx/dino/gros-rugissement-defense.mp3',
    'sounds/fx/dino/gros-grognement-sourd.mp3',
    'sounds/fx/dino/petit-cri-attaque.mp3',
    'sounds/fx/dino/petit-cri-defense.mp3',
    'sounds/fx/dino/petit-cri-curieux.mp3',
    'sounds/fx/dino/petit-sifflement.mp3',
    'sounds/fx/dino-raptor.mp3',
    'sounds/fx/dino-sauropode.mp3',
    'sounds/fx/dino-trex.mp3',
    'sounds/fx/dino-tricera.mp3',
  ],
  // Ambiance nature/météo dino (Parasaurolophus + météo, 13 fx/dino)
  'ambiance-nature': [
    'sounds/fx/dino/para-grave-long.mp3',
    'sounds/fx/dino/para-grave-court.mp3',
    'sounds/fx/dino/para-aigu-long.mp3',
    'sounds/fx/dino/para-aigu-court.mp3',
    'sounds/fx/dino/para-alerte.mp3',
    'sounds/fx/dino/para-fun.mp3',
    'sounds/fx/dino/tonnerre-lointain.mp3',
    'sounds/fx/dino/tonnerre-proche.mp3',
    'sounds/fx/dino/eclair-craquement.mp3',
    'sounds/fx/dino/pluie-loop.mp3',
    'sounds/fx/dino/pluie-forte-loop.mp3',
    'sounds/fx/dino/cascade-loop.mp3',
    'sounds/fx/dino/vent-jungle-loop.mp3',
  ],
  // Rigolo (prout, éclaboussure)
  rigolo: [
    'sounds/fx/prout-long.mp3',
    'sounds/fx/prout-petit.mp3',
    'sounds/fx/splash.mp3',
  ],
  // Petit bruit discret (mastication, clic photo, tic-tac)
  'petit-bruit': [
    'sounds/fx/dino-mange.mp3',
    'sounds/fx/photo.mp3',
    'sounds/fx/tic-tac.mp3',
  ],
  // Identité bus (démarrage, frein, recul)
  bus: [
    'sounds/fx/demarrage-bus.mp3',
    'sounds/fx/frein-bus.mp3',
    'sounds/fx/bip-recul.mp3',
  ],
  // Indice (curiosité, coup de pouce)
  indice: [
    'sounds/fx/indice.mp3',
  ],
  // Œuf qui éclot (legacy — les 12 variantes doublons HO-016 ont été supprimées
  // HO-N01, ce générique reste la seule source de ce pool)
  oeuf: [
    'sounds/fx/dino-oeuf-eclot.mp3',
  ],
  // Voix filler entre deux manches (4 phrases dormantes rattachées HO-N01,
  // décision orchestrateur — gardées, pas de jeu ne les appelle encore)
  blabla: [
    'sounds/voix/phrases/a-toi-de-jouer.mp3',
    'sounds/voix/phrases/cest-parti.mp3',
    'sounds/voix/phrases/encore-une-fois.mp3',
    'sounds/voix/phrases/ouvre-bien-les-yeux.mp3',
  ],
};

// Réactions vocales — 3 voix du casting × phrases (voir sounds/voix/)
const VOICE_DIRS = ['sounds/voix/f', 'sounds/voix/h', 'sounds/voix/wex'];
const VOICE_LINES = {
  // 'encore' retiré du pool positif (audit 2026-12 : « Encore ! » est ambigu pour un
  // enfant, félicitation ou ordre de rejouer ? Le MP3 reste sur disque).
  positif: ['super', 'bravo', 'ouiii', 'genial', 'trop-fort', 'champion',
            'parfait', 'waouh', 'bien-joue', 'incroyable', 'yes',
            'hourra', 'joli', 'quel-talent', 'oh-la-la'],
  // 'hmm-non' retiré (audit 2026-12 : négation sèche, doctrine zéro pénalité). Le remplaçant
  // « On regarde encore ? » (slug on-regarde-encore, 3 voix) ajouté 2026-12-10 ; MP3 listés dans
  // le lot de génération (tant qu'ils manquent, ce tirage reste muet, sans erreur).
  doux:    ['oups', 'presque', 'essaie-encore', 'pas-tout-a-fait',
            'tu-y-es-presque', 'on-regarde-encore'],
  // Fin de partie SANS étoile (écran de fin) : encouragement de l'effort, jamais un
  // superlatif (« Champion ! » serait faux après une partie avec erreurs).
  effort:  ['bien-joue', 'bravo', 'super', 'joli', 'genial'],
};

// ── Doublon multilingue (idée Papa Yann 2026-08-10) ─────────────────────────
// Après un encouragement français, la même voix félicite parfois dans une autre
// langue, drapeau affiché. Ce ne sont PAS des traductions : chaque langue a ses
// propres mots, ceux qu'un adulte de cette culture dit vraiment à un enfant.
// Catalogue : studio/referentiel/catalogue/fr/humeur.mjs § HUMEUR_INVITEE.
const LANGUES_INVITEES = [
  { code: 'pt-br', drapeau: '🇧🇷', mots: ['muito-bem', 'isso-ai', 'boa', 'arrasou', 'que-legal'] },
  { code: 'en', drapeau: '🇬🇧', mots: ['well-done', 'awesome', 'you-did-it', 'brilliant', 'way-to-go'] },
  { code: 'ja', drapeau: '🇯🇵', mots: ['sugoi', 'yatta-ne', 'jouzu', 'erai', 'dekita-ne'] },
  { code: 'zh', drapeau: '🇨🇳', mots: ['tai-bang-le', 'zhen-bang', 'zuo-de-hao', 'hao-lihai', 'ni-zhen-xing'] },
  { code: 'it', drapeau: '🇮🇹', mots: ['bravissimo', 'che-forte', 'benissimo', 'grande', 'ce-lhai-fatta'] },
  { code: 'es', drapeau: '🇪🇸', mots: ['muy-bien', 'genial', 'lo-lograste', 'eso-es', 'que-crack'] },
];

// Une fois sur deux : assez pour que ça surprenne, pas assez pour lasser.
const CHANCE_DOUBLON = 0.5;

function _afficherDrapeau(drapeau) {
  try {
    const el = document.createElement('div');
    el.textContent = drapeau;
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;right:14px;bottom:14px;font-size:44px;z-index:9999;'
      + 'pointer-events:none;opacity:0;transition:opacity .25s ease;'
      + 'filter:drop-shadow(0 2px 6px rgba(0,0,0,.45))';
    document.body.appendChild(el);
    requestAnimationFrame(() => { el.style.opacity = '1'; });
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 300);
    }, 1900);
  } catch (e) {}
}

function _doublonInvite(dir, volume) {
  if (Math.random() > CHANCE_DOUBLON) return;
  const langue = _pickRandom(LANGUES_INVITEES, 'langue-invitee');
  const mot = _pickRandom(langue.mots, 'mot-' + langue.code);
  // `dir` vaut « sounds/voix/h » → on garde la même voix, dans le dossier de langue.
  const voix = dir.split('/').pop();
  const src = `sounds/voix/${langue.code}/${voix}/${mot}.mp3`;
  // Décalé pour laisser finir le français, jamais superposé.
  // (HO-T01) attend la fin RÉELLE du français (registre SoundPool), au lieu d'un
  // délai fixe qui recouvrait les voix plus longues que 1,15 s.
  setTimeout(() => {
    SoundPool.quandLibre(() => {
      try {
        const a = new Audio(src);
        a.volume = volume;
        _commencerVoix(a);
        const fin = _suivre(a);
        // Le drapeau ne s'affiche QUE si le son part vraiment : pas de drapeau muet.
        a.play().then(() => _afficherDrapeau(langue.drapeau)).catch(fin);
      } catch (e) {}
    }, 4000);
  }, 300);
}

// ── Moteur de pioche (anti-répétition immédiate par pool) ────────────────────
const _lastPick = {};
function _pickRandom(arr, key) {
  if (arr.length === 1) return arr[0];
  let pick;
  do { pick = arr[Math.floor(Math.random() * arr.length)]; }
  while (key && pick === _lastPick[key]);
  if (key) _lastPick[key] = pick;
  return pick;
}

// ── Référentiel de contenu (Lot 3 allégé, 2026-08-10) ────────────────────────
// js/gen/textes-jeux.js (généré depuis studio/referentiel/) porte, par slug, le
// texte canonique FR. Un repli inline absent OU divergent est ignoré : la table
// gagne (le MP3 dit ce qu'elle dit, pas ce que le point d'appel imaginait —
// incident « Tu maîtrises ce jeu ! » du 2026-08-10). Divergence → log console,
// pour traquer les appels obsolètes sans casser les 56 pages.
//
// HO-MJ-06 : cette table n'a QU'UNE langue (FR). En langue non-FR, imposer le
// texte FR de la table ferait entendre du français en ?lang=en. Le canon FR ne
// s'applique donc qu'en FR (ou langue absente). En langue non-FR, on cherche
// plutôt le texte du pack i18n (studio/minijeux/i18n/<lang>/strings.json, exposé
// par MJi18n.voix — jeu puis _commun) : il gagne sur le fallback de l'appelant,
// même logique « la table gagne » que le canon FR mais sur le pack de la langue
// active — utile même si l'appelant (ex. regle-info.js) n'est pas encore mis à
// jour pour construire lui-même un fallback traduit. Pack absent pour ce slug ->
// le fallback de l'appelant est gardé tel quel (déjà traduit ou pas, on ne perd
// jamais le son : TTS parlera dans tous les cas).
function _normTxt(t) {
  return String(t || '')
    .replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
}
function _langActive() {
  return (typeof window !== 'undefined' && window.Lang && window.Lang.current)
    ? window.Lang.current() : 'fr';
}
function _repliCanonique(slug, fallbackText) {
  const lang = _langActive();
  if (lang !== 'fr') {
    const viaPack = (typeof window !== 'undefined' && window.MJi18n && window.MJi18n.voix)
      ? window.MJi18n.voix(undefined, slug, null) : null;
    return viaPack || fallbackText;
  }
  const t = (typeof window !== 'undefined' && window.TEXTES_JEUX)
    ? window.TEXTES_JEUX[slug] : null;
  if (!t || !t.tts) return fallbackText;
  if (fallbackText && _normTxt(fallbackText) !== _normTxt(t.tts)
      && typeof console !== 'undefined' && console.warn) {
    console.warn('[textes-jeux] repli divergent pour « ' + slug + ' » — table : « '
      + t.tts + ' », point d\'appel : « ' + fallbackText + ' » (la table gagne)');
  }
  return t.tts;
}

// Réactions vocales en langue non-FR (audit 2026-11 : ?lang=en jouait « Bravo ! » FR).
// Aucun fichier voix/{f,h,wex}/<slug>.mp3 FR n'est demandé. Positif : on pioche dans les
// MP3 de la langue (mêmes mots que LANGUES_INVITEES, dossier sounds/voix/<lang>/<voix>/) ;
// texte de repli TTS = le mot du MP3 (slug « well-done » -> « Well done! », identique au
// catalogue humeur.mjs pour l'EN). Doux : aucun MP3 dans la langue -> TTS du texte du pack
// (_commun.oupsReessaie), emoji retirés. Pas de doublon multilingue ni de drapeau ici.
function _texteDuSlug(slug) {
  const t = slug.replace(/-/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1) + '!';
}
function _ttsReaction(texte) {
  if (texte && window.TTS && TTS.speak) TTS.speak(texte, { pitch: 1.05, priority: true });
}
// Réactions DOUCES hors FR : slug -> texte (MP3 attendus sous sounds/voix/<lang>/{f,h,wex}/<slug>.mp3,
// repli TTS = ce texte). Absent pour une langue = TTS du pack (_commun.oupsReessaie).
const DOUX_HORS_FR = {
  en: { 'oops': 'Oops!', 'almost': 'Almost!', 'try-again': 'Try again!', 'not-quite': 'Not quite!',
        'youre-close': 'You\u2019re so close!', 'lets-look-again': 'Let\u2019s look again!' },
};
function _voixHorsFr(ton, volume) {
  const lang = _langActive();
  let slug = null, texte = null;
  if (ton === 'positif' || ton === 'effort') {
    const l = LANGUES_INVITEES.find(x => x.code === lang);
    if (l) { slug = _pickRandom(l.mots, 'mot-' + lang); texte = _texteDuSlug(slug); }
  } else if (DOUX_HORS_FR[lang]) {
    slug = _pickRandom(Object.keys(DOUX_HORS_FR[lang]), 'doux-' + lang);
    texte = DOUX_HORS_FR[lang][slug];
  } else {
    const pack = (window.MJi18n && window.MJi18n.t)
      ? window.MJi18n.t('_commun', 'oupsReessaie', '') : '';
    texte = String(pack || '').replace(/[^\p{L}\p{N}\s,.!?'’-]/gu, '').trim();
  }
  if (!slug) { _couperVoix(); _ttsReaction(texte); return null; }
  try {
    const voix = _pickRandom(VOICE_DIRS, 'voice-dir').split('/').pop();
    const a = new Audio(`sounds/voix/${lang}/${voix}/${slug}.mp3`);
    a.volume = volume;
    _commencerVoix(a);
    const fin = _suivre(a);
    a.play().catch((e) => { fin(); if (e && e.name === 'AbortError') return; _ttsReaction(texte); }); // coupé ≠ absent
    return a;
  } catch (e) { _ttsReaction(texte); return null; }
}

// Registre des sons de SoundPool en cours de lecture : source de vérité unique
// pour « une voix/un son à la fois » (HO-T01). Un son sort du registre à
// ended / pause / error, ou si play() est refusé.
const _enCours = new Set();
function _suivre(a) {
  _enCours.add(a);
  const fin = () => _enCours.delete(a);
  a.addEventListener('ended', fin, { once: true });
  a.addEventListener('pause', fin, { once: true });
  a.addEventListener('error', fin, { once: true });
  return fin;
}

// Voix MP3 en cours (phrase / voiceLine / voice) : une NOUVELLE voix coupe
// l'ancienne, comme TTS.speak(priority) coupe le TTS (contrat « une seule voix
// à la fois », HO-T01). Sans ça, consigne rejouée / enchaînement de manche =
// deux fois la même phrase l'une sur l'autre.
const _voixMp3 = new Set();
function _couperVoix() {
  for (const a of _voixMp3) { try { a.pause(); } catch (e) {} }
  _voixMp3.clear();
  try { if (window.TTS && TTS.cancel) TTS.cancel(); } catch (e) {}
}
function _commencerVoix(a) {
  _couperVoix();
  _voixMp3.add(a);
  a.addEventListener('ended', () => _voixMp3.delete(a), { once: true });
}

// Enregistre une voix MP3 créée HORS de SoundPool (SayNombres, `new Audio` d'un jeu) :
// elle sera coupée par TTS.speak(priority) / TTS.cancel / SoundPool.couperVoix, et
// SoundPool.occupe()/quandLibre() l'attendront. NE coupe PAS la voix en cours
// (contrairement à _commencerVoix) : à utiliser quand la voix précédente a déjà fini
// ou est volontairement enchaînée.
function _enregistrerVoixSansCouper(a) {
  _voixMp3.add(a);
  a.addEventListener('ended', () => _voixMp3.delete(a), { once: true });
  a.addEventListener('pause', () => _voixMp3.delete(a), { once: true });
  _suivre(a);
  return a;
}

function _playFile(src, volume, estVoix) {
  const a = new Audio(src);
  a.volume = volume;
  if (estVoix) _commencerVoix(a);
  const fin = _suivre(a);
  a.play().catch(fin);
  return a;
}

// ── API pools (pour les prochains jeux + réutilisable partout) ───────────────
const SoundPool = {
  /** Joue un son au hasard du thème. Thèmes : victory, end-doux, success,
   *  error, apparition, collecte, deblocage, pas, grognement, ambiance-nature,
   *  rigolo, petit-bruit, bus, indice, oeuf, blabla. */
  play(theme, volume = 0.8) {
    const pool = SOUND_POOLS[theme];
    if (!pool) return null;
    return _playFile(_pickRandom(pool, theme), volume);
  },
  /** Réaction vocale au hasard : voix (f/h/wex) × phrase du ton demandé.
   *  ton = 'positif' | 'doux'
   *
   *  Sur un « positif », la MÊME voix enchaîne parfois avec un encouragement
   *  dans une autre langue et le drapeau s'affiche — le même ami qui parle une
   *  deuxième langue, pas un inconnu. Jamais sur un « doux » : on n'allonge pas
   *  un moment de frustration (décision Papa Yann 2026-08-10). */
  voice(ton = 'positif', volume = 0.9) {
    // Langue non-FR : les MP3 de réaction FR ne jouent JAMAIS (cf. _voixHorsFr).
    if (_langActive() !== 'fr') return _voixHorsFr(ton, volume);
    const lines = VOICE_LINES[ton] || VOICE_LINES.positif;
    const dir = _pickRandom(VOICE_DIRS, 'voice-dir');
    const line = _pickRandom(lines, 'voice-' + ton);
    const audio = _playFile(`${dir}/${line}.mp3`, volume, true);
    if (ton === 'positif' || ton === 'effort') _doublonInvite(dir, volume);
    return audio;
  },
  /** Enregistre un Audio de voix créé hors SoundPool (cf. _enregistrerVoixSansCouper).
   *  Retourne l'Audio. À appeler AVANT audio.play(). */
  registerVoice: _enregistrerVoixSansCouper,
  /** Variante « une nouvelle voix coupe l'ancienne » : coupe TTS + voix MP3 en cours
   *  puis enregistre l'Audio. Pour les `new Audio` de voix d'un jeu. */
  startVoice(a) { _commencerVoix(a); _suivre(a); return a; },
  /** Coupe TOUT ce qui parle : voix MP3 SoundPool/enregistrées, TTS, SayNombres. */
  toutCouper() {
    SoundPool.couperVoix();
    try { if (window.TTS && TTS.cancel) TTS.cancel(); } catch (e) {}
    try { if (window.SayNombres && SayNombres.stop) SayNombres.stop(); } catch (e) {}
  },
  /** true si playEndSound() (fanfare + voix) a été appelé il y a moins de `ms` ms :
   *  Golden.showEnd l'utilise pour ne pas redire une 2e voix de fin de partie. */
  finRecente(ms = 30000) { return (Date.now() - _dernierEndSound) < ms; },
  /** Phrase d'instruction préenregistrée (sounds/voix/phrases/<slug>.mp3),
   *  fallback TTS navigateur si absent. Slugs : trouve-le-meme-dino,
   *  combien-de-dinos, compte-encore, regardons-ensemble, il-vivait-quand,
   *  cest-parti, a-toi-de-jouer, cherche-bien, encore-une-fois,
   *  ouvre-bien-les-yeux. */
  /** Ligne vocale nommée, tirée au hasard parmi les 3 voix du casting
   *  (sounds/voix/{f,h,wex}/<slug>.mp3), fallback TTS. Slugs : etoile-gagnee.
   *
   *  HO-MJ-06 : en langue non-FR, le MP3 FR ne doit JAMAIS jouer (l'enfant
   *  entendrait du français en ?lang=en) — on cherche le MP3 dans le pack de
   *  la langue active (sounds/voix/<lang>/{f,h,wex}/<slug>.mp3, même convention
   *  que le doublon multilingue _doublonInvite ci-dessus) ; absent -> TTS direct,
   *  jamais de repli sur le fichier FR. */
  voiceLine(slug, fallbackText, volume = 0.95) {
    fallbackText = _repliCanonique(slug, fallbackText);
    const lang = _langActive();
    try {
      const dir = _pickRandom(VOICE_DIRS, 'voice-dir');
      const src = (lang === 'fr') ? `${dir}/${slug}.mp3`
        : `sounds/voix/${lang}/${dir.split('/').pop()}/${slug}.mp3`;
      const a = new Audio(src);
      a.volume = volume;
      _commencerVoix(a);
      const fin = _suivre(a);
      a.play().catch((e) => {
        fin();
        if (e && e.name === 'AbortError') return; // coupé par une autre voix : pas de voix robot
        if (fallbackText && window.TTS) TTS.speak(fallbackText, { pitch: 1.05, priority: true });
      });
      return a;
    } catch (e) {
      if (fallbackText && window.TTS) TTS.speak(fallbackText, { pitch: 1.05, priority: true });
      return null;
    }
  },
  phrase(slug, fallbackText, volume = 0.95) {
    fallbackText = _repliCanonique(slug, fallbackText);
    const lang = _langActive();
    try {
      const src = (lang === 'fr') ? `sounds/voix/phrases/${slug}.mp3`
        : `sounds/voix/${lang}/phrases/${slug}.mp3`;
      const a = new Audio(src);
      a.volume = volume;
      _commencerVoix(a);
      const fin = _suivre(a);
      a.play().catch((e) => {
        fin();
        if (e && e.name === 'AbortError') return; // coupé par une autre voix : pas de voix robot
        if (fallbackText && window.TTS) TTS.speak(fallbackText, { pitch: 1.05, priority: true });
      });
      return a;
    } catch (e) {
      if (fallbackText && window.TTS) TTS.speak(fallbackText, { pitch: 1.05, priority: true });
      return null;
    }
  },
  /** Dit UNE phrase (comme phrase()) puis appelle suite() quand elle est finie, une seule
   *  fois : fin du MP3, ou durée estimée du TTS si le MP3 manque (le TTS n'a pas toujours
   *  de 'onend'), plafond de sécurité 7 s. Né dans mj-47, partagé au 2e usage (mj-30). */
  phrasePuis(slug, fallbackText, suite) {
    let fini = false;
    let t = null;
    const fin = () => { if (fini) return; fini = true; clearTimeout(t); if (suite) suite(); };
    const estime = 900 + String(fallbackText || '').length * 70;
    t = setTimeout(fin, 7000);
    let a = null;
    try { a = this.phrase(slug, fallbackText); } catch (e) { a = null; }
    if (a) {
      a.addEventListener('ended', fin);
      a.addEventListener('error', () => { clearTimeout(t); t = setTimeout(fin, estime); });
    } else { clearTimeout(t); t = setTimeout(fin, estime); }
    return a;
  },
  /** Repli canonique d'un slug selon la table textes-jeux (la table gagne,
   *  log console si divergence). Exposé pour les chemins TTS directs
   *  (mj-shell say, regle-info speak) qui ne passent pas par phrase(). */
  repliCanonique: _repliCanonique,
  /** Coupe la voix MP3 en cours (appelé par TTS.speak priority). */
  couperVoix: () => { for (const a of _voixMp3) { try { a.pause(); } catch (e) {} } _voixMp3.clear(); },
  /** true tant qu'un MP3 de SoundPool joue OU que le TTS parle encore.
   *  Les sons décoratifs (pop d'étoile…) attendent que ça passe à false. */
  file: (src, volume) => _playFile(src, volume),
  /** Son DÉCORATIF d'un thème : attend que plus rien ne joue (voix, fanfare,
   *  TTS), et saute si ça dure plus de maxMs — jamais superposé à une voix. */
  decorFile(src, volume = 0.8, maxMs = 2500) {
    SoundPool._apresVoixImminente(() => _playFile(src, volume), maxMs);
  },
  decor(theme, volume = 0.8, maxMs = 1500) {
    SoundPool._apresVoixImminente(() => SoundPool.play(theme, volume), maxMs);
  },
  /** Un son décoratif est presque toujours déclenché au même instant que la voix du jeu
   *  (bonne réponse -> pop + consigne suivante, 100-300 ms plus tard) : tester « libre ? »
   *  tout de suite le laisse démarrer AVANT cette voix, puis les deux se recouvrent
   *  (audit 2026-12, mj-54/55/56/57/59). On laisse donc 400 ms à une voix imminente de
   *  démarrer, PUIS on attend qu'elle ait fini (quandLibre). */
  _apresVoixImminente(cb, maxMs) {
    setTimeout(() => SoundPool.quandLibre(cb, maxMs), 400);
  },
  occupe() {
    if (_enCours.size > 0) return true;
    // bruitage synthétisé (sndDing/sndBravo, sounds.js) en cours : il se déclare ici
    if (Date.now() < (SoundPool._sfxJusqua || 0)) return true;
    return !!(window.TTS && TTS.isSpeaking && TTS.isSpeaking());
  },
  /** Appelle cb() dès que plus rien ne joue ; abandonne (sans appeler cb)
   *  après maxMs : un son décoratif tardif vaut moins qu'un chevauchement. */
  quandLibre(cb, maxMs = 8000) {
    const t0 = Date.now();
    const tick = () => {
      if (!SoundPool.occupe()) { cb(); return; }
      if (Date.now() - t0 < maxMs) setTimeout(tick, 100);
    };
    tick();
  },
};

// Un `const` top-level ne se publie PAS sur window (environnement lexical
// global ≠ propriété) — or mj-shell, mj-golden, regle-info et plusieurs pages
// gardent leurs appels par `window.SoundPool && …`. Sans cette ligne ces
// gardes sont mortes et ni les MP3 ni la table textes-jeux ne sont consultés.
if (typeof window !== 'undefined') window.SoundPool = SoundPool;

// ── API historique (inchangée — utilisée par tous les mj-XX) ─────────────────
let _currentVictoryAudio = null;
let _voiceTimer = null;

// Repli si l'événement `ended` ne vient jamais (fichier corrompu, décodeur muet
// sur certains navigateurs) — HO-MJ-08 : la voix suivante ne doit JAMAIS rester
// bloquée en attente indéfiniment d'un `ended` qui ne viendra pas.
const FANFARE_FALLBACK_MS = 4000;
// Marge ajoutée à la durée RÉELLE du son quand le navigateur la connaît (metadata
// chargée). Corrigé 2026-09-08 : le repli fixe de 4 s partait AVANT la fin des
// fanfares plus longues — `victoire-v4.mp3` dure 5,3 s — et relançait donc la voix
// par-dessus la musique, soit exactement la cacophonie corrigée en HO-MJ-08.
// Le repli fixe reste le plancher quand la durée est inconnue (metadata absente).
const FANFARE_FALLBACK_MARGE_MS = 400;

/**
 * Joue un son de fin selon le score, puis une petite voix en réaction.
 * @param {number} score    - points obtenus
 * @param {number} maxScore - points max possibles
 * @param {object} [opts]
 * @param {boolean} [opts.voice=true]   - false : pas de voix MP3 du pool par-dessus
 *   la fanfare (HO-MJ-08 : « jamais deux voix en même temps » — un jeu qui enchaîne
 *   sa propre phrase après la fanfare doit désactiver celle-ci). Défaut = comportement
 *   historique inchangé pour les appelants existants.
 * @param {function} [opts.onFanfareEnd] - callback appelé une fois la fanfare TERMINÉE
 *   (événement `ended` de l'Audio, ou repli setTimeout si `ended` ne vient pas). Permet
 *   d'enchaîner une voix (TTS ou MP3) sans jamais la superposer à la fanfare.
 */
let _dernierEndSound = -1e9;
function playEndSound(score, maxScore, opts) {
  opts = opts || {};
  _dernierEndSound = Date.now();
  const withVoice = opts.voice !== false; // défaut true = comportement historique
  const win = (score / maxScore) >= 0.5;
  _currentVictoryAudio = SoundPool.play(win ? 'victory' : 'end-doux', 0.85);

  // Réaction vocale du pool par-dessus, légèrement décalée (voix ≠ noyée dans la
  // fanfare) — comportement historique, inchangé sauf si l'appelant demande
  // explicitement opts.voice:false.
  clearTimeout(_voiceTimer);
  if (withVoice) {
    // (HO-T01) la voix attend la fin RÉELLE de la fanfare (registre SoundPool) :
    // le délai sert de plancher, plus de recouvrement des fanfares de 2 à 5 s.
    _voiceTimer = setTimeout(
      () => SoundPool.quandLibre(() => SoundPool.voice(win ? 'positif' : 'effort'), 8000),
      win ? 1400 : 900);
  }

  if (typeof opts.onFanfareEnd === 'function') {
    let fired = false;
    const fire = () => { if (fired) return; fired = true; opts.onFanfareEnd(); };
    if (_currentVictoryAudio) {
      _currentVictoryAudio.addEventListener('ended', fire, { once: true });
      _currentVictoryAudio.addEventListener('error', fire, { once: true });
      // Le repli se cale sur la durée RÉELLE dès que le navigateur la connaît, sinon
      // il garderait 4 s et couperait la parole aux fanfares plus longues.
      const armerRepli = () => {
        const d = _currentVictoryAudio && _currentVictoryAudio.duration;
        const ms = (typeof d === 'number' && isFinite(d) && d > 0)
          ? Math.max(FANFARE_FALLBACK_MS, d * 1000 + FANFARE_FALLBACK_MARGE_MS)
          : FANFARE_FALLBACK_MS;
        setTimeout(fire, ms);
      };
      if (_currentVictoryAudio.readyState >= 1) armerRepli();          // durée déjà connue
      else _currentVictoryAudio.addEventListener('loadedmetadata', armerRepli, { once: true });
      // Filet si la metadata n'arrive jamais (fichier injoignable, décodeur muet) :
      // sans lui, aucun repli ne serait armé et la voix ne partirait jamais.
      setTimeout(() => { if (!fired) fire(); }, FANFARE_FALLBACK_MS * 3);
    } else {
      // Pool vide/thème inconnu : aucune fanfare ne part, on enchaîne quand même.
      setTimeout(fire, 0);
    }
  }
}

/**
 * Joue un son d'erreur du pool (doux/rigolo — jamais punitif).
 */
function playErrorSound() {
  SoundPool.play('error', 0.7);
}

/**
 * Stoppe le son de fin en cours (ex: quand on rejoue).
 */
function stopEndSound() {
  clearTimeout(_voiceTimer);
  if (_currentVictoryAudio) {
    _currentVictoryAudio.pause();
    _currentVictoryAudio.currentTime = 0;
    _currentVictoryAudio = null;
  }
}
