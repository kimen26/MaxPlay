# 📚 BIBLIOTHÈQUE DE MÉCANIQUES — le savoir-faire réutilisable MaxPlay

> **Décision Papa Yann 2026-07-14** : « avoir une bibliothèque de savoir-faire qu'on peut proposer et reproduire pour d'autres mini-jeux est une super pratique. Je veux un nouveau jeu → on propose par défaut des mécaniques actuelles si pas besoin de spécificité. »
>
> **Règle** : toute demande de NOUVEAU mini-jeu commence par un tour de cette bibliothèque. On propose 1-2 mécaniques existantes re-skinnées AVANT d'envisager du code neuf. Du neuf seulement si la notion pédagogique l'exige.
> Classification complète des 41 jeux (2026-07, historique) : [`_archive/2026-07/CLASSIFICATION-2026-07.md`](_archive/2026-07/CLASSIFICATION-2026-07.md). Jeux morts retirés des tableaux ci-dessous le 2026-09-12 (HO-R01), catalogue vivant = `site/js/catalog.js` (36 jeux).

## Le socle (obligatoire, tous jeux)

| Brique | Fichier | Rôle |
|--------|---------|------|
| Gabarit | `site/js/mj-shell.js` | 1 include = cadre complet (thème, header, consigne, règles, tracking, cloud, célébrations) |
| Golden | `site/js/mj-golden.js` | Piste de manches + étoiles ★★★ (3 niveaux via `Stars.get`) |
| QCM retry | `site/js/qcm-retry.js` | Retry sans pénalité + révélation |
| Célébrations | `site/js/celebrations.js` | MaxFX : jeton vers la piste, étoile finale (cinematic = sans-faute) |
| **Kit de dessin & d'actions** | `site/js/mj-kit.js` + `css/mj-kit.css` | Éléments de scène partagés (décision PY 2026-07-21) : œuf (teintable) · pastille de comptage · **QCM gros boutons-chiffres avec boucle QcmRetry complète** (`MJKit.qcm`) · phrase du calcul (`calcLine`) · pool avatars créatures (`avatarPool`) · décors low-poly `img/decor/` posés dans les coins (`decor`). Clients : mj-48/49/50/52/53. **Étendre = enrichir le kit, jamais de copie locale.** |

## Moteurs réutilisables (libs extraites)

| Lib | Fichier | Savoir-faire | Jeux clients |
|-----|---------|--------------|--------------|
| Dés & regroupement | `site/js/mj-dice.js` | Constellation de dé (subitizing), composition de groupes, **solveur anti-deadlock** (subset-sum : garantit que chaque coup laisse le round soluble) | (ex-mj-43, mj-45, supprimés) |
| Ombres dino | `site/js/dinos-ombres.js` | Pool d'ombres canon, tirage « cousin de la même famille » (difficulté), audio nom exclusif (MP3 ElevenLabs → fallback TTS, un son coupe l'autre) | mj-24, mj-28 |
| Bus SVG | `site/js/bus-svg.js` | `busSVG()` / `busSVGHiddenNum()` + couleurs `LIGNES` (data.js) — JAMAIS d'emoji 🚌 | tous les jeux bus |
| Comptage QCM | `site/js/mj-compte.js` | tirage quantité par palier (`nextValue`) + distracteurs proches ±1..±3 (`distractors`) + retry via `QcmRetry` — chaque jeu garde SA peau (scène, niveau, consigne) | (ex-mj-04, mj-26, supprimés) |

## Mécaniques éprouvées (à proposer par défaut pour un nouveau jeu)

| Mécanique | Référence(s) | Re-skinnable ? | Notes |
|-----------|--------------|----------------|-------|
| **QCM-tap** (question → N choix) | mj-06, mj-24 | ✅ facile | LA mécanique par défaut. Manche mixte 8 questions (4 niveau courant + 4 faciles) |
| **Compter/subitizing** | (ex-mj-04, mj-26, mj-43, mj-45, supprimés) | ✅ facile | même moteur, plusieurs peaux (pilote 1-moteur-N-peaux) |
| **Drag&drop tri vers bacs** | mj-09 | ✅ facile | Critère libre : couleur, famille, son… |
| **Tri-ordre** (séquence) | mj-30 (taille), mj-31 (temps) | ✅ moyen | Révélation « échelle honnête » réutilisable |
| **Lecture mot→image** | mj-06 (phrase à trou) | ✅ facile | Progression graphémique dans la banque de mots |
| **Puzzle plateau + niveaux précalculés** | mj-34 (Rush Hour, BFS), mj-38 (peg-solitaire, BFS), mj-37 (échecs) | ✅ moyen | Pattern : niveaux vérifiés par solveur AVANT d'être livrés |
| **Cherche l'objet mobile** | mj-19 | ✅ facile | requestAnimationFrame + zéro stress |
| **Révélation cachée** (lampe) | mj-28 | ✅ facile | Masque radial-gradient qui suit le doigt |
| **Suite logique / intrus** | mj-15 | ✅ moyen | Paliers par TYPE de critère, jamais de révélation |
| **Manipulation couleur** | mj-18 (water-sort), mj-21 (mélange), mj-32 (coloriage flood-fill) | ✅ moyen | Flood-fill canvas maison dans mj-32 |
| **Jeu contre IA à paliers** | mj-42 (Shisima) | ✅ moyen | IA : aléatoire → bloque 1/2 → bloque toujours |
| **Bac à sable** (0 étoile) | mj-32 | ✅ facile | `maxStars:0`, `access:'free'` |
| **Code caché à déduire** | mj-60 | ✅ facile | carré d'indices noir/blanc à côté de la rangée, code sans doublon |

## Boucle NID v4 — soin des œufs (méta-jeu transverse, 2026-07-30)

| Brique | Fichier | Contrat |
|--------|---------|---------|
| Moteur collection v2 | `site/js/collection.js` | PUR zéro DOM. Œufs INDIVIDUELS `{famille, golden, acc[], caresses}` + sac d'accessoires. Gain fin de partie (`grantReward`) : nid vide → œuf · 1-2 œufs → random complet · plein → accessoire · jeu 3★ → rien (anti-farm) · 3e étoile à l'instant (`mastered:true`) → accessoire ÉTOILE permanent (remplace le gain). Doré (série 3 parties/30 min) = dino TRÈS CONNU (`star:true`, toutes familles). Éclosion `hatchEgg` : seuil 3 accessoires (1er œuf de l'histoire : 1), accessoires consommés SAUF étoile (revient au sac, max 1/œuf). Caresse : jamais d'éclosion seule, mais à 2 accessoires + ≥2 caresses → 1 chance/3 (`loveWarm`). Zéro decay (D-002). |
| Chambre des œufs | `site/js/nid-ui.js` (`openChambre`) | Écran plein cadre (tap sur le nid du Mur), PAS un panneau de plus sur le Mur. Œufs en grand teintés FAMILLE (couleur `DINO_FAMILLES`), fissures = caresses (3 stades cosmétiques), sac latéral 🎒, soin = tap-tap OU drag accessoire → œuf. Éclosion jouée SUR PLACE au moment où l'œuf est au chaud (`MaxFX.hatch` + carte de gain). |
| Théâtre 1er œuf | `site/js/nid-ui.js` (`maybeNidIntro`) | One-shot par profil (`maxplay_nid_intro`), gestuel (démo animée accessoire+cœur, une phrase pour l'adulte), tap = passer, auto-fin 6 s, débouche sur la chambre. |
| Gain de fin annoncé | `site/js/mj-golden.js` `showEnd` + `MaxFX.eggEarned` (`opts.color/emoji`) | UN seul gain montré : œuf teinté famille OU accessoire (emoji + label). Étoiles : 1re/2e DISCRÈTES (`_discreetStar`), cinématique + Mario réservés à la 3e (« Tu maîtrises ce jeu ! »). |

⚠️ D-003 : jamais de texte « encore N et il éclot » — les 3 emplacements visibles sur l'œuf SONT la jauge, aucune récompense promise nommée.

## Contrats transverses (ne pas réinventer)

- **Difficulté = 2 régimes seulement** (décision 2026-07-14) : ① golden 3 niveaux `Math.min(2, Stars.get(id))` pour les jeux à manches · ② niveaux précalculés/jauge pour les puzzles. Plus jamais de « 5 paliers ».
- **Étoile = partie 100%** (stars.js, dérivé du tracker — aucun code étoile dans le jeu).
- **Anti-deadlock** : tout jeu où un coup peut bloquer le joueur DOIT avoir un solveur (mj-dice, mj-34/38) — jamais de partie perdable par malchance.
- **Audio** : un seul son à la fois · MP3 → fallback TTS · SFX paddés 250 ms.

---
_Créé 2026-07-14 (décision bibliothèque de savoir-faire). MAJ à chaque lib extraite ou mécanique nouvelle validée._
