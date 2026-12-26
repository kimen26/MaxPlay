---
name: État pôle JEU MaxPlay
description: Où on en est — état déploiement, bugs actifs, journal des dernières sessions.
type: project
---

> Quintette mémoire pôle JEU (depuis 2026-09-03, HO-MJ-01) : `INVARIANTS` (chiffres) · `DECISIONS` (pourquoi) ·
> `TODO` (quoi ensuite) · `LESSONS` (erreur à ne pas refaire) · `MEMORY` (ce fichier, où on en est) · `CHANGELOG` (livré).

## Quelle question → quel fichier

| Question | Fichier |
|---|---|
| Un chiffre clé (zone tap, maxStars, count MJ) ? | `memory/INVARIANTS.md` |
| Pourquoi c'est comme ça ? | `memory/DECISIONS.md` (+ `archive/decisions-2026-H1.md` pour le détail) |
| Quoi faire ensuite ? | `memory/TODO.md` |
| Quelle erreur ne pas refaire ? | `memory/LESSONS.md` |
| Qu'est-ce qui est sorti ? | `memory/CHANGELOG.md` |
| Règles UX/audio/gabarit MJ ? | `docs/STANDARD-MJ.md` (source unique) |
| Mécaniques/libs réutilisables ? | `docs/MECANIQUES.md` |
| Stack technique ? | `docs/STACK.md` |

## État déploiement

**Jeux au menu enfant + 1 wip (encyclo dinos)** — liste = source unique `site/js/catalog.js` (ne jamais recopier de chiffre ailleurs).

**PURGE 2026-08-10** (décision PY « on garde l'idée, rien de codé pour rien ») : 23 jeux supprimés de `site/` (18 retirés tri C0 2026-07-28 + retraits PY 2026-07-21 + mj-58 + 4 orphelins hors catalogue). Trace : `memory/archive/backlog-fermes-2026.md` · figées archivées : `docs/jeux/_archive/figees-jeux-purges-2026-08-10/`.

**Production** : `https://kimen26.github.io/MaxPlay/` — CI via `.github/workflows/deploy.yml`.
**Artefact GitHub Pages** : 545 Mo / 1 Go limite (audio 191M + paleoart 122M). Ticket régime minceur à anticiper.

## Bugs critiques en cours

Recette complète 2026-09-19 (`memory/audits/2026-09-19-recette-complete.md`, lane REC-* de la TODO) : REC-C1 (crash mj-13a/13c 8ᵉ manche), REC-C3 (mj-22 fetch Wikimedia), REC-C4/C5 (écran de victoire/menu/pages en anglais), REC-C7 (mj-24/28/31 EN) soldés le 2026-09-25 (commit `970ec8b8` + suite). Reste ouvert : **REC-C2** — mj-40 tangram, figure 2 non chargée vue par un testeur, non reproduite avec un vrai drag Playwright, à rejouer sur le P30 Pro. Détail : `memory/TODO.md` § Lane recette.

Faux bugs vérifiés : EP-022 MJ-04 "boucle infinie" (code conforme) · L-068 11 dinos sans image (résolu commit 941faa30).

## Fichiers clés jeu

| Fichier | Rôle |
|---------|------|
| `site/js/bus-svg.js` | SVG bus — lire avant tout |
| `site/js/data.js` | LIGNES (26 actives), DESTINATIONS |
| `site/js/tracker.js` | Suivi progression localStorage |
| `site/js/mj-shell.js` | Gabarit unique tout MJ |
| `docs/ratp-colors.json` | Source de vérité couleurs IDFM |

## Journal (dernières sessions)

- 2026-12-21 · Livré mj-60 « Le code secret » (demande PY du 2026-12-20, photo d'un Mini Master Mind) : plateau d'acajou façon photo, pions-clous à dino en relief (8 couleurs), carré d'indices noir/blanc, code en haut, niveaux 3/5 · 4/6 · 5/8, défaite à 8/10/12 essais (D-050), montée après 3 parties sans faute cumulées (D-051), plaquette posée par terre à côté de la manette à l'accueil. Travail fait par sous-agents Sonnet/Haiku, images ChatGPT. Reste : ressenti PY, voix enregistrées, contournement des billes (TODO parking).
- 2026-12-10 (fin) · Publié (commit 1af15ec8). Puis go PY « retire, met une vraie voix » : bonus 3★ de mj-24 en MP3 (amorce `bonus-<pack>` × 8 langues + noms de dinos déjà enregistrés par langue), plus de voix robot dans les mini-jeux. Contrôle `tests/_sonde-bonus-mj24.mjs`. Audio EN manquant de l'encyclopédie dino confié à un agent (pôle dino).
- 2026-12-10 (suite) · Go PY : mj-57 fin de grille = « Bravo, cette grille est finie ! » (figée défigée, MP3 FR+EN). mj-30 dit chaque mesure après le nom du dino : une phrase par VALEUR (« 9,5 mètres ! », « 31 feet! »), liste tirée du jeu lui-même (`window.MJ30_MESURES_DITES` + `tests/_capture-mesures-mj30.mjs`), 168 MP3 contrôlés à 100 % par transcription. `SoundPool.phrasePuis` extrait de mj-47 (2e usage). Spec mj-30 : nouveau cas « mesures dites ». Rien commité.
- 2026-12-10 · Campagne de correction de l'audit son/voix/textes FR-EN terminée (registre 0 ouvert). 1 305 MP3 générés (eleven_v3 ; nombres hors FR et 3 phonèmes EN en eleven_turbo_v2_5 ou multilingual_v2 avec la langue imposée, car v3 prononçait mal les mots isolés). Bugs partagés réglés : la copie i18n de la règle perdait `sansEtoile` (`mj-i18n.js`), pop d'étoile ou de cadeau par-dessus une voix (`mj-golden.js`, `mj-cadeau.js`, `sounds.js`), noms de dinos EN (`playDinoNom` suit la langue). Tests rendus muets partout (`tests/_muet.mjs`). Rien commité.
- 2026-12-07 · Mode recette parent (D-046) : `site/recette.html` + `site/js/recette.js` chargé par `mj-shell.js`, tuile dans l'Espace parents. Vérifié 32/32 jeux à 360 et 320 px. Pas poussé : `index.html`, `mj-shell.js`, `sw.js` portent aussi des changements d'autres sessions, PY tranche.
- **2026-11-08 → 22 — Dinomino, lego ChatGPT (EP-155, D-038, D-039, L-167 à L-171)** : style n°3, un seul tronc, toutes les têtes au même œil (plafond ×1,15) ; trait unique 2,7 px ; bras dessinés dans le corps (poses surf, up, vol) pour les 8, après l'échec du bras en pièce ; Raptor en plumes et tête du Stégo redessinés sans modèle, dos Ankylo et Carno plus marqués, Para en rayures seules ; `gpt-gen.mjs` fiabilisé (envoi, image stable, chaînes par URL). Démo allégée à 736 Ko (ne s'ouvrait plus à 1,07 Mo). Consolidé le 2026-11-22 : spec réécrite (idée Zoombinis, bonhommes, principes, état), prompts dans `dino-mix/PROMPTS.md`. NON COMMITÉ, attend la validation téléphone et le « livre » de PY.
- **2026-11-04 — Audio dino EN hors fiches (GO PY « go anglais »)** : textes EN relus et recalés sur le canon FR (récits : Wex plus nommé, plus de relance Tritri, échelles honnêtes alignées sur les fiches ; dico et spéciaux : 2 faits faux corrigés), MP3 servis sous `site/audio/dinos/en/`, vérifiés par STT. Faits faux restants côté FR : `studio/dino/memory/TODO.md` § FAITS-FR-FAUX.

- **2026-10-09 → 25 — Dino-Mix (EP-153, D-031 à D-033, L-149 à L-156)** : concept Zoombinis né d'échanges PY/Grok/ChatGPT ; style chibi ; règle « le look trie » ; après 9 versions de jambes découpées, méthode corps sans pattes + jambes en pièces (marche validée) ; 11 transports animés sur le Tricératops, signes au sol. Consolidé dans `studio/minijeux/dino-mix/` (sources, pièces, build, contrôles) ; 86 Mo d'essais supprimés. Suite : EP-154/155.
- **2026-09-19/20 — Audit « inutile » + recette complète FR/EN (L-147)** : 6 agents d'audit (site, studio, racine/.claude/infra) → 13 fichiers morts supprimés (commit `chore(gc)`), refs `_archive/` corrigées, 111 Mo de langues retirées GARDÉS (PY réaffirme D-013 : réutilisation prévue), reste à trancher dans `memory/audits/2026-09-19-audit-inutile.md`. Recette : script générique 36×2 langues + 6 lots joués jusqu'à la victoire + dinos + transverse, ~300 captures jugées ; verdict : FR solide (0 crash chargement, 36/36 chaînages, HO-MJ-21 confirmé), EN pas livrable, 2 jeux plantent en fin de partie ; 13 tickets REC-* dans la TODO, rapport `memory/audits/2026-09-19-recette-complete.md`. Aucune correction appliquée (rapport seul, demande PY).
- **2026-09-21 — Armoire v8 VALIDÉE par PY** (« c'est bon ! et les étages sont bons aussi ») après les passes 5-7 (vantaux ouverts entiers, coins reconstruits, gonds fermé/ouvert identiques par remappage, images et scripts de dev versionnés contre le cache — L-146). Prochain : HO-MJ-22, remettre les 15 cases + 2 tiroirs sur ce meuble dans `index.html`.
- **2026-09-19 (soir) — L'Armoire v8 (HO-MJ-20 passe 4, D-030, L-145)** : la v7 assemblée depuis les 8 pièces GPT est rejetée par PY (lumière, portes, charnières, géométrie, croisements, tiroirs — tous fondés : pièces à points de vue et lumières incompatibles). Refait en découpant TOUT dans `ref-ouverte.png` (`tools/armoire-v8.py`, carcasse inpaintée, boîtes générées dans `js/gen/armoire-kit.js`), vantaux fermés dans `ref-fermee.png` avec charnières. Rendu = référence au pixel, spec vert 3/3, 170 Ko. Kit GPT supprimé. Serveur local `.claude/launch.json` (le volet navigateur n'exécute pas un `file://`).
- **2026-09-19 — L'Armoire v7, meuble vide en kit (HO-MJ-20, D-029, L-144)** : demande PY « fabrique cette armoire, déjà juste vide, ouvert/fermé, logique et modulable » avec les 8 pièces GPT du 17/09. Composant `site/js/armoire-meuble.js` (config = données, tout en fractions de l'ouverture avant de la carcasse) + `css/armoire-meuble.css` + page de dev `site/dev-armoire.html` (`?etat=ferme|haut|bas|ouvert`), 9 sprites v7 = 228 Ko, spec `tests/armoire-meuble.spec.mjs` vert 6 viewports, planches de comparaison `rapports/captures/HO-MJ-20-cmp-*.png`. Trois itérations Fable↔Sonnet, jugées sur les planches, pas sur le spec. `index.html` reste en v6 ; HO-MJ-22 (à ouvrir) = y remettre les 15 cases + 2 tiroirs. Recette PY à faire.
- **2026-09-17 — L'Armoire v3 carcasse en tuiles (HO-MJ-15, L-136)** : v2 rejetée visuellement par PY ; maquette statique `tools/armoire-compose.py` itérée avec lui jusqu'à validation (panneaux continus, étagères intérieures, portes entières, tiroirs à fleur, sans feuille), puis carcasse HTML/CSS générée par `--u` depuis 19 tuiles découpées dans LA référence (`img/armoire/carcasse/`, 64 Ko), objets en calque. 8 viewports sans ascenseur, écart rendu↔maquette ≤ 3 px, 232 Ko au premier affichage. En ligne, recette P30 Pro attendue.
- **2026-09-15 — L'Armoire v2 trois zones (HO-MJ-14)** : sur le modèle de l'armoire ouverte GPT — vitrine haute (Dinos, Monde, Œufs, Album) avec portes ouvertes, casiers de jeux au milieu, compartiment bas à tiroirs décoratifs, pièce autour (mur + tapis CSS, marges 3-5 %, safe-area), avatar derrière l'arche. 8 viewports sans ascenseur, 254 Ko à 360 px. Revue : avatar agrandi à ≥ 56 px, porte verrouillée en proportions conservées.
- **2026-09-15 — L'Armoire (HO-MJ-12 + HO-MJ-13, D-025)** : la Vallée animée est remplacée par une armoire en bois immobile (`site/js/armoire.js`, `css/armoire.css`, `img/armoire/` 27 pièces webp découpées par `tools/armoire-decoupe.py`). `mur-scene.js` supprimé, `mur.js`/`mur.css` élagués. Portes vertes : armoire.spec 7 viewports sans ascenseur, index, mur-nid, `npm run check`. Reste : recette PY sur GitHub Pages, globe/volcan animés déposés dans l'inbox (HO-MJ-14 à ouvrir), `nid-e2e.spec.mjs` à réécrire (bâti sur `.v-copain`).
- **2026-09-12 — HO-R02** : rotation mémoire du pôle (campagne refonte GED). `LESSONS.md` 70 Ko → 20 Ko (74 leçons datées/dupliquées/superseded déplacées verbatim dans `archive/lessons-2026-H1.md`, 18 gardées) ; `TODO.md` 39 Ko → 9 Ko (fait/obsolète retiré — 28 mj fantômes purgés le 2026-08-10 identifiés, lanes fermées condensées dans `CHANGELOG.md`).
- **2026-09-08/10 — Coloriage mj-32 (HO-MJ-08 à HO-MJ-12)** : décors, zoom, nom coloriable, damier/halo corrigés, harnais CI stabilisé (cause réelle : image d'ombre manquante, pas de l'instabilité). Détail `memory/TODO.md` § Coloriage mj-32.
- **2026-09-25/28 — Recette complète + armoire v8 posée (vagues 1-3)** : crashs mj-13a/13c à la 8ᵉ manche, écran de victoire et pages en anglais, mj-22 hors ligne, mobile 320 px, mj-18/mj-39 corrigés (REC-C1/C3/C4/C5/C7, REC-H1/H2/H3, REC-M1 soldés). Armoire v8 : 15 cases + 2 tiroirs posés sur le kit (HO-MJ-22), globe animé qui ouvre l'encyclo (HO-MJ-16), bouton retour unifié sur les 23 jeux qui l'avaient chacun à sa façon. HO-MJ-23 lot 1 : cloisons entre cases, une lampe par case, teinte par objet (recette PY sur P30 Pro restant à faire). Coloriage mj-32 : stickers de plantes posables + bouton Annuler. `nid-e2e.spec` réécrit, bundles i18n descendus dans `site/js/gen/i18n/`. Service worker : rechargement auto sur nouvelle version (L-148). CI vague 1 process militaire verte le 2026-09-29 après correctif des specs mj-22/mj-49 (sensibles à la lenteur de la machine GitHub, pas les jeux).

## Équipe agents (référence rapide)

Détail complet : [`../EQUIPE.md`](../EQUIPE.md).

## Commandes audit

`/game-pmo-audit` → `game-pmo` Mode AUDIT (FOND + FORME en un passage).
- 2026-12-17 (pôle DINO) : version du service worker relancée pour la fiche dino (bébé gagné en tête de galerie, dev-dinos.html charge collection.js). Aucun mini-jeu modifié.
- 2026-12-17 (pôle DINO) : fusion avec origin (audio-fast iPad) ; conflit sur le tampon de sw.js réglé en régénérant gen-sw-version. Modifs non commitées de mj-22.html (bravo-pays en MP3) et du CHANGELOG minijeux (Dinomino) mises de côté puis réappliquées, toujours non commitées.
- 2026-12-26 (pôle dino) : photos Wikimedia retirées de la fiche dino (`dinos-images-local.js` supprimé), `docs/STACK.md` mis à jour, version du service worker régénérée.
