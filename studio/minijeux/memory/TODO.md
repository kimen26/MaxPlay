# TODO — Pôle JEU

> Tickets ouverts uniquement, 1 ligne + DoD par lane. Détail complet et tickets fermés : `archive/backlog-fermes-2026.md` (avant 2026-09-03) et `git log`. Rotation 2026-09-12 (HO-R02) : les tickets clos ont été condensés en capacités livrées dans `CHANGELOG.md`, le fait/l'obsolète (28 mj fantômes purgés le 2026-08-10) a été supprimé.
> Revue 2026-09-25 (chaque ticket confronté au code) : fermés car faits — EP-109 (36/36 figées), EP-073 (`regle-info` via `mj-shell`), EP-072 (88 avatars), EP-042 (check 404 dans `run.mjs`), EP-038 (36/36 specs), EP-035/036/037 (0 mojibake), asset `Scelidosaurus_coloriage.webp`, bandeau REMPLACÉE de la spec Mur v2. Retirés car caducs — EP-079/080 (mj-01/08 supprimés), EP-078 (mj-43/44/45 supprimés), EP-050 (`voices-manifest.js` supprimé), EP-005 (remplacé par armoire + nid), EP-143 (écarts actés dans le dossier brainstorm), REC-D1 (doublon, suivi côté DINO).
> Vagues de correction 2026-09-25 (commits `970ec8b8` + suivant) : soldés REC-C1/C3/C4/C5/C7, REC-H1/H2/H3, REC-M1, HO-MJ-22 (cases dans l'armoire v8), HO-MJ-16 (globe animé), bouton retour unifié (23 jeux), EP-134 (`nid-e2e.spec` réécrit), EP-074, noms de lignes/accessoires traduits.
> Statuts : `[ ]` à faire · `[~]` en cours · `[!]` bloqué · `[?]` question ouverte pour Papa Yann.

## Lane — Mode recette parent (D-046, demande PY 2026-12-06)

**DoD** : PY a parcouru les jeux avec la fiche, le bilan est trié en tickets par jeu.

- [x] Mode recette publié 2026-12-10 (commit `1af15ec8`, avec l’audit son) ; vérifié en ligne le 2026-12-10 : page, tuile, bouton 📝 servis, voix manquantes du test désormais présentes.
- [ ] Passe de PY sur téléphone, puis tri du bilan collé (📋 Copier le bilan) en tickets par jeu.

## Lane — Audit intégral son et texte FR/EN (demande PY 2026-12-05 : « tout remettre au carré »)

**DoD** : chaque jeu au menu, le socle partagé et le menu ont leur constat dans `studio/referentiel/audit-audio/constats/` ; `_AUDIT-AUDIO.md` liste tout ce qui manque ou est mal fait en FR et en EN, avec la correction ; puis les corrections passent par lots (P1 d'abord).

- [x] Registre complet 2026-12-06 : 34 portées, 392 moments, 699 problèmes (P1 63 · P2 310 · P3 326) → `studio/referentiel/audit-audio/_AUDIT-AUDIO.md`. 229 MP3 transcrits en plus (`transcriptions-audit.json`).
- [x] Revue indépendante des 61 P1 par Opus en low (`audit-audio/revue-p1-2026-12-06.json`) : 50 confirmés, 0 faux, 8 rétrogradés en P2, 3 invérifiables → P1 = 55.
- [x] Corrections 2026-12-06 → 10 (go PY « corrige et dépense les crédits ») : 32 jeux + socle + menu corrigés par 9 agents. Registre : 0 ouvert, 576 corrigés, 119 acceptés (raison écrite). 1 305 MP3 FR/EN listés dans `studio/referentiel/audit-audio/a-generer.json` puis générés (`_generer-mp3.mjs`), règles captées automatiquement dans le jeu (`studio/minijeux/tests/_capture-regles.mjs`), échantillon vérifié par transcription. Tests muets (`tests/_muet.mjs`, L-180). NON COMMITÉ : attend le « livre » de PY.
- [x] (2026-12-10 : faite, 0 ouvert sur 695) Transcription complète des nouveaux MP3 (`_transcrire-manquants.mjs`) puis `build-audit.mjs` : contrôle « dit = écrit » sur tout.
- [ ] Décisions PY en attente, nées de l'audit :
  - mj-57 : message de fin « Tous les œufs ont éclos ! » (figé mais faux) → « Bravo, cette grille est finie ! » ?
  - titres à renommer ou non : mj-34 « Le dépôt bloqué », mj-35 (graines), mj-49 « barquette », mj-19 « Trouve le bus ! » ;
  - figées à mettre à jour : mj-30 (tri par poids au niveau 3), mj-39 (grille 9×9 devenue 8×8), mj-18 (`#levelbar` absent) ;
  - ~~mj-24 : bonus multilingue en voix du navigateur~~ fait 2026-12-10 (PY : « met une vraie voix ») : 8 amorces MP3 + noms par langue.
  - ~~mj-30 : mesures plus dites~~ fait 2026-12-10 (go PY) : 168 MP3 (FR 89, EN 79), une phrase par valeur. ~~mj-57 message de fin~~ fait 2026-12-10 (go PY) : « Bravo, cette grille est finie ! ».
- [~] Idée PY 2026-12-05 : générique / jingle de 1 à 10 s aux couleurs du jeu, plusieurs dizaines de propositions à écouter (sous-session, `studio/chansons/jingles/`), choix à l'oreille avant tout branchement.

## Lane — Service worker (2026-11-09, retour PY : nouveaux dinos invisibles sur la tablette)

- [x] `sw.js` porte désormais la version (ligne `// SW_STAMP:` recopiée par `gen-sw-version.mjs`) et précache en `cache: 'reload'` : les navigateurs qui ignorent un changement d'`importScripts` voient enfin la mise à jour (commit ad992be2, leçon DINO L-D-90).
- [ ] Porte : faire échouer `npm run check` si `sw-version.js` ne correspond pas au hash recalculé (suivi côté DINO, TODO § Vague 2026-11-08).
- [ ] `site/mj-30.html` garde une copie figée et périmée des données dino (Patagotitan « Titanosaure », 37 m, 70 t) : la lire depuis `dinos-data.js` (suivi DINO § Patagotitan reliquats).
- [x] Polices Google gardées par le service worker (leur feuille CSS bloquait le premier affichage : 2 s de serveur lent = 2,1 s d'écran blanc) ; réseau network-first plafonné à 1,5 s puis repli cache (2026-11-12).
- [x] Titre du jeu dit au DÉBUT du jeu, plus avant l'ouverture (D-040, 2026-11-12) : le jeu part aussitôt, ses autres sons attendent la fin du titre.
- [ ] `gen-sw-version.mjs` calcule la version sur le dossier de travail. Quand d'autres sessions y ont des fichiers non commités, la version poussée ne correspond plus au commit. Vécu le 2026-12-13 : la version ne bougeait plus avec l'arrivée du Maxakalisaure. Elle a été recalculée sur une copie propre (`git worktree`), ce qui est noté en leçon DINO L-D-100. Correctif à faire : lire le contenu indexé (`git show :<chemin>`) quand il existe.
- [ ] Parking : une page `mj-XX.html` est servie cache-first dans le cache coquille ; si SEULE elle change (aucun fichier précaché modifié), `SW_VERSION` ne bouge pas et la tablette garde l'ancienne page.

## Lane — Recette complète FR/EN 2026-09-19 (rapport `memory/audits/2026-09-19-recette-complete.md`)

**DoD** : les 3 crashs corrigés + specs étendues jusqu'à la fin de partie ; l'EN ne montre plus de français à l'écran (victoire, menu, pages, 7 titres).

- [x] **REC-C2** — caduc : mj-40 tangram supprimé le 2026-10-27 (PY « ne marche pas »).
- [!] **REC-H4** — mj-31 : titre corrigé (retour à la ligne, `mp-theme.css`) ; reste `audio/dinos/en/periodes/` inexistant (13 × 404) — bloqué crédits ElevenLabs.
- [!] **REC-M2** — reste mj-55 MP3 consigne FR manquant — bloqué crédits ElevenLabs (mj-18, mj-39 et `mur-nid.spec` corrigés le 2026-09-25).

## Lane — L'Armoire : nouvel accueil enfant (HO-MJ-12 assets + HO-MJ-13 page, 2026-09-15)

**Décision Papa Yann 2026-09-15** : « VIRE le menu actuel avec les perso qui bougent, ça a toujours été un échec, je ne veux plus le voir. » L'accueil devient une armoire en bois (fronton / grille de casiers / socle à tiroirs), structure en HTML/CSS, images GPT découpées en pièces répétables (`studio/minijeux/inbox/decoupe/`). Contrainte : **jamais d'ascenseur** sur ce menu, quel que soit le téléphone ; poids et perfs maximaux (tuiles/pattern qui se répètent).
**DoD** : `index.html` = armoire plein écran sans scroll de 320×568 à 1280×720, objets reliés aux jeux (mapping simple, aléatoire assumé), portes vertes, recette Papa Yann sur GitHub Pages.
**2026-09-18** : la lane repart sur HO-MJ-19 (v6). Les v2 à v5 ont échoué sur la même cause racine — chaque pièce rendue responsive séparément (D-027, L-138).

- [~] HO-MJ-12 — découpe des pièces (`site/img/armoire/*.webp` ≤ 350 Ko, script `tools/armoire-decoupe.py`, planche-contact)
- [x] HO-MJ-13 — page armoire (v1 en ligne 2026-09-15, commit b17b525e) (`armoire.js` / `armoire.css`, suppression `mur-scene.js`, élagage `mur.js`/`mur.css`, spec 7 viewports « jamais d'ascenseur », SW precache)
- [?] Retour PY 2026-09-28 (réf. GPT « Dino & Bus ») : l'armoire « flotte » (ombre 50 px sous les pieds, fond uni, marges latérales). Piste proposée : sol + tapis sous les pieds et mur derrière, 3 ancrages de déco DANS le repère 911×1480 (pot gauche, pot droit, guirlande sur la corniche) pilotés par un seul fichier saisons (mois → images). Les marges latérales viennent en partie des vantaux ouverts, qui débordent de la carcasse : à garder.
- [?] Retour PY 2026-09-28 : les cases de la réf. ont un « univers ». Écarts relevés : objet qui remplit ~80 % de la case (chez nous ~50 %), sol/décor propre à chaque case (nid de feuilles, nuit étoilée de la météorite), lumière par case + coins sombres (profondeur), accent de couleur par case, portes fermées qui cachent 12 cases sur 15. Proposition : lot 1 en CSS seul (objets ×1,4, spot + vignettage par case, teinte de fond par case), sans toucher au meuble.
- [x] HO-MJ-23 lot 1 (2026-09-28, décision PY) : cloisons entre cases (sprites montant du kit), une ampoule + halo par case (les 2 spots peints dans `shell.webp` masqués par un calque découpé dans la même image, `tools/armoire-patch-plafond.mjs`), teinte 25 % par objet (`OBJ_TINTE` dans `armoire.js`), météorite en nuit étoilée. Recette PY sur P30 Pro à faire.
- [!] Assets à générer par PY (dépôt `studio/minijeux/inbox/armoire-deco/`) : 2 planches de décors de case (9 + 6, sans l'objet), vase-plante, jouet, tapis/paillasson SANS texte (prénom posé en CSS, légèrement de travers). Ensuite : intégration + sol/mur.
- [ ] Recette Papa Yann sur P30 Pro de l'accueil en v8 (HO-MJ-22 livré 2026-09-25 : 15 cases + 2 tiroirs posés sur les planches du kit, globe qui fait un tour au tap puis ouvre l'encyclo).
- [ ] CI : `npm test` lance maintenant `run-full.mjs` (36 jeux + 12 specs autonomes, 2026-09-25) mais `.github/workflows/deploy.yml` ne lance que `npm run check`. Ajouter `npm test` à la CI si le temps d'exécution le permet.
- [ ] Après recette : brancher la chaîne 2★ (`repaireState`) sur les casiers ou l'abandonner explicitement ; décider si les objets tournent au hasard à chaque chargement (v1) ou restent fixes
- [x] **EP-156** (PY 2026-10-27/28) — armoire par thèmes livrée le 2026-10-28 : une case = un thème, le jeu tourne dans la case, Dessin direct, Surprise seul hasard, case Musique (5 chansons ElevenLabs récupérées depuis le site, la v1 de septembre de « Cératopsiens contre Théropodes » n'a pas pu être téléchargée), 4 objets GPT (dessin, couleurs, grilles, cherche), pions supprimés. D-035, figée `armoire.md`, test `tests/armoire-cases.spec.mjs`. Reste à trancher : la case Dino doit-elle aussi ouvrir l'encyclopédie ?
- [ ] Objet non placé : `obj-dino.webp` (mascotte) — à réserver pour l'écran dino (étagère encyclo, voir `studio/dino/memory/TODO.md`). `obj-livres-jeux.webp` est posé depuis HO-MJ-19 (tiroir droit).
- [x] Portes et lumière : réglés par HO-MJ-19 (portes en rotation 3D CSS à tous les écrans, halo en `radial-gradient`).
- [x] HO-MJ-14 — Armoire v2 « trois zones » (livrée 2026-09-15, recette PY à faire sur le P30 Pro) sur le modèle de `inbox/decoupe/…00_25_01.png` (décision PY 2026-09-15 après la v1) : vitrine haute à 2 étagères (Dinos, Monde, Œufs, Album) avec portes ouvertes, casiers de jeux au milieu, compartiment bas à portes avec 2 tiroirs décoratifs. Marges de pièce 3-5 % (mur + tapis CSS), safe-area, avatar derrière le fronton mordu à 15 %, juste le prénom en haut. « L'important c'est le visuel de l'armoire : propre, modulable, modulaire, léger. »
- [!] HO-MJ-14 REJETÉE visuellement par PY 2026-09-16 (« t'en es très loin, pas fluide ») : cause = tuiles venues d'images différentes + proportions de la v1. Leçon : maquette statique validée AVANT le code (L-à graver en clôture).
- [x] HO-MJ-15 — Carcasse v3 en tuiles (livrée 2026-09-17, recette PY sur P30 Pro à faire ; reliquats : avatar posé au-dessus de l'arche plutôt que mordu, tiroirs décoratifs, ménage des tuiles v1 inutilisées) découpées dans LA référence (`tools/armoire-compose.py` = spec, maquettes validées par PY le 2026-09-17 : panneaux latéraux continus, étagères DANS l'armoire, portes entières en calque, tiroirs à fleur, sans feuille, prénom seul, étoiles hors de l'arche). Objets = calque au-dessus. ~65 Ko de tuiles.
- [!] HO-MJ-15 recettée par PY le 2026-09-17 : vingt points (corps trop étroit et trop vertical, raccords visibles entre tuiles = « effet puzzle », côtés « mécaniques », portes plates, fronton mince, planches trop fines, tiroirs trop petits, socle disparu, pieds perdus, bois incohérent, lumière trop dure). Architecture imposée : kit de sprites (fond, fronton, 1 planche, 1 montant, 1 porte, 1 tiroir, 1 spot) + ombres/halos/profondeur en CSS.
- [x] HO-MJ-17 (v4) et HO-MJ-18 (v5) ABANDONNÉS 2026-09-18 : le prototype v4 n'a jamais été validé, la v5 (kit de 10 images GPT) est sortie cassée. Briefs, rapports, captures, sprites et outils supprimés — pas archivés, ils ne documentaient qu'une impasse.
- [x] HO-MJ-19 — **Armoire v6, livrée 2026-09-18** : repère de design fixe 911 × 1480, scène mise à l'échelle d'un bloc par une ligne de CSS, zéro handler de resize (D-027, L-138). 3 sprites (`img/armoire/v6/`), halo des spots en CSS, portes en `rotateY` 3D à 116°, 17 cases (12 jeux derrière les portes + Dinos/Monde/Œufs en niche + Album et un 13e jeu dans les tiroirs). `armoire.spec.mjs` vert sur 8 viewports, dont un test de proportions identiques entre 320 px et 1280 px. **Recette PY sur le P30 Pro à faire.**
- [x] HO-MJ-19 passe 2 (2026-09-18, recette du designer) : plancher tactile sorti de la géométrie (calque `.tap`, L-140), vantaux ramenés sous 90° avec charnière sur le montant extérieur (L-141), plus d'ouverture automatique, 12 jeux, tiroirs nus qui sont leurs propres boutons, masse visuelle des objets égalisée par la mesure (`tools/armoire-objets.py`), étiquettes en bois, objets posés sur les planches, avatar sans médaillon (D-028).
- [x] HO-MJ-20 — **Armoire v8, kit découpé dans la référence, livrée 2026-09-19** (la v7 assemblée depuis les pièces GPT a été rejetée par PY le soir même : six défauts fondés, D-030/L-145 ; v8 = `ref-ouverte.png` au pixel, fermé = `ref-fermee.png` avec charnières ; passes 5-6 : vantaux ouverts entiers (bord extérieur mesuré sur toutes les colonnes), coins de carcasse reconstruits, charnières fermé/ouvert alignées par remappage, images versionnées `?v=` contre le cache (L-146) ; **VALIDÉE par PY le 2026-09-21** (« c'est bon ! et les étages sont bons aussi ») sur `dev-armoire.html` en ligne, passe 7 = gonds identiques fermé/ouvert ; passe 8 = montant entre les tiroirs + tiroirs qui se tirent au tap, demande PY 2026-09-21) (ouvert 2026-09-19, demande PY « fabrique cette armoire, déjà juste vide, ouvert/fermé, logique et modulable » à partir des 8 pièces GPT du 17/09 : carcasse vide, planche, montant, porte fermée, porte ouverte, tiroir, spot, halo). Meuble vide sur `site/dev-armoire.html`, composant `ArmoireMeuble` (config = données), repère 911 × 1480 conservé, `index.html` reste en v6 jusqu'à validation. Brief : `docs/handoffs/HO-MJ-20-armoire-v7-kit-modulaire.md`. Suite : HO-MJ-22 = y remettre les 15 cases + 2 tiroirs.
- [!] Volcan animé : **le fichier `inbox/tSg9A.webp` a été supprimé par erreur le 2026-09-18** pendant le ménage HO-MJ-19 (pris pour un reliquat de test). Papa Yann doit le redéposer s'il veut la piste ; sinon on garde le volcan statique `obj-volcan.webp`.
- [x] inbox : les 20 PNG racine et `decoupe/` supprimés le 2026-09-18 (consommés par HO-MJ-12, plus rien à en tirer). Les trois seules images qui comptaient sont promues en références stables : `docs/refs/armoire/ref-ouverte.png`, `ref-fermee.png`, `ref-casiers-12.png`.

## Lane — Mur piloté par le catalogue : validations Papa Yann (HO-R09, 2026-09-12)

- [ ] Zonage des 9 jeux réapparus au Mur (mj-06, 09, 13c, 35, 37, 38, 39, 40, 42) : suivi la catégorie catalogue, en fin de chaîne de zone ; à challenger (ex. mj-42 chez Troudi plutôt que Volta ?).
- [ ] Vignettes CSS/SVG des 9 jeux : dessinées a minima, non revues à l'œil au-delà d'une capture 360 px.
- [ ] `check-mj-coherence` vérifie la présence d'une entrée référentiel par jeu, pas la complétude des clés : chantier séparé si voulu.
- [ ] EP-165 mj-60 « Le code secret » (Mastermind simple, zone Troudi, murOrder 12) : livré 2026-12-21 ; reste l'avis de Papa Yann sur le ressenti, et les voix enregistrées FR/EN à générer (repli voix du navigateur en attendant) ; maquettes A et B grand angle refusées 2026-12-20 ; modèle = la photo. PY 2026-12-20 : « le call a GPT si tu as besoin pour que ce soit pas MOCHE ! » (images ChatGPT autorisées pour ce jeu). Retour PY 2026-12-20 : dinos « jolis », mais plateau difficile à visualiser, voir « en vue du dessus » ou « grand angle » → maquette façon photo (pions-clous, carré d'indices) faite le 2026-12-20, pose dans le jeu en cours ; niveaux 3/5, 4/6, 5/8 et montée de niveau décidés 2026-12-20 ; défaite décidée PY 2026-12-20 (façon Dinomino, parent à côté) ; pas de chrono (PY). PY 2026-12-20 : « on commence en bas de l'image et le truc à découvrir est en haut » (plateau retourné) ; question ouverte sur 6 couleurs et niveaux « 2, 4 et ??? ».
- [ ] mj-60 parking : la bille verte d'une partie sans faute sans montée est déclarée « après essai » à notePip puis repeinte (contournement, pas de jeton MaxFX, Tracker la note non réussie du premier coup). Propre = option « ne compte pas pour l'étoile » dans notePip de site/js/mj-golden.js, avec non-régression des autres jeux.
- [x] mj-60 options (PY 2026-12-21, livré 2026-12-26) : facile (indice sous chaque dino) / difficile (carré mélangé), choix du nombre de trous parmi ceux débloqués, remise à zéro du jeu par le parent.
- [x] mj-60 indices dans l'ordre des colonnes (PY 2026-12-26, livré 2026-12-26) : « on va dans un 1er temps avoir les pion positionné dans le bon ordre ! si le 1er est mal placé, mettre le blanc sur la 1ere case, le 2e n'existe pas ien dans le 2e trou etc etc... pour max ca sera plus facile comme ca indique clairmeent les colonnes dans le jeu principale et dans le jeu à coté » ; maquettes faites, B choisie par PY le 2026-12-26 (sous les pastilles et sur le côté ; difficile = côté seul, sans ordre).

## Lane — Coloriage mj-32 : reste ouvert

**DoD** : stickers posables livrés et branchés, recette faite sur le vrai P30 Pro de Max, plus aucune spec instable connue.

- [x] STICKERS de plantes posables au tap dans le dessin (`{type:'sticker'}` dans l'historique) — livré 2026-09-25 (geste unique choisir→taper, bouton Annuler ajouté, glyphes emoji `DINO_PLANTES` dédupliqués, zéro image générée), spec étendue verte ; NON figé, recette P30 Pro restant à faire (cf. figée mj-32.md § Stickers)
- [ ] Recette sur le VRAI P30 Pro : tout le chantier coloriage n'a été vu qu'en navigateur (360/320 px), jamais sur l'appareil de Max
- [ ] Dette perf : remplissage du fond entier ~400 ms (calcul JS pur) — à traiter si le 1er tap paraît lent sur P30 Pro
- [ ] Patcher les linearts à brèche côté pôle dino (Cryolophosaure #6389) pour pouvoir baisser le rayon anti-fuite
- [ ] Dette assumée (pas de correction spéculative ; `run-all` 36/36 vert deux fois de suite le 2026-09-25) : `waitForTimeout` fixe dans une boucle de progression, présent dans 47 fichiers de `studio/minijeux/tests/` (recompté 2026-09-25, dont mj-09, 30, 31, 48-54, 56) — à corriger au cas par cas si l'un tombe (méthode : L-133 dans LESSONS.md, attendre le fait pas la durée)

## Lane — EPIC i18n mini-jeux (décision PY 2026-09-05 : tout traduire — règles, menus, actions)

**DoD** : 36/36 jeux jouables en fr/en/es-es/pt-br, consignes parlées EN en MP3 (pas seulement repli TTS).

- [!] **VOIX-MJ-EN-AUDIO** — Générer les 81 MP3 anglais des consignes (voix maison STS) dans `site/sounds/voix/en/…`, ≈ 23k crédits EL (3/81 présents au 2026-09-25, bloqué crédits). Outillage prêt : `node studio/dino/content/scripts/audio/_md2json-hors-fiche.cjs en studio/minijeux/i18n/en/scripts-voix.md --out=studio/minijeux/i18n/en/json`
- [~] **LANG-MINI-JEUX** — `lang.js` est désormais injecté par `mj-shell.js` (plus aucun `mj-*.html` ne le charge en dur, cf. REC-C7 pour l'ordre de chargement) ; reste es-es/pt-br des chaînes de jeu (hors panneau règle, déjà livré) et audio es/pt (repli TTS navigateur pour l'instant)
- [ ] **REGLES-SIMPLIFIER** — Les règles ❓ durent ≈ 40 s par jeu (500 à 700 car., FR et EN). Papa Yann 2026-11-03 : « on fera plus simple quand on aura défini qui et quoi » (qui écoute la règle, quoi dire). Le texte EN actuel est fidèle au FR (`strings.json` = `scripts-voix.md`, 0 écart) ; ne générer les MP3 des règles qu'après cette simplification, FR et EN ensemble.
- [ ] Contenu FR conservé par décision PY 2026-09-05 : mj-50/51/52/53 (lecture/phonétique, refonte péda par langue trop lourde pour l'instant)

## Lane — Montée de niveau par compétence (EP-112)

**DoD** : les 13 figées restantes propagées OU explicitement abandonnées après ressenti Max sur le pilote mj-04.

- [~] Pilote mj-04 livré (2026-07-29), propagation aux 13 autres figées attend validation ressenti Max
- [?] SPEC montée de niveau (défigeage `niveau = Stars+1`) attend 7 décisions Papa Yann (D1..D7) — détail `../docs/_archive/2026-07/2026-07-28-spec-montee-niveau.md` (archivée par HO-R01 alors que les décisions restent ouvertes)

## Lane — Design System v1 : validations en attente Papa Yann (EP-079..083)

**DoD** : chaque question tranchée par Papa Yann, ticket fermé ou converti en chantier.

- [?] EP-081/082/083 — finalStar cinematic mj-34/38/39 (mj-36 supprimé), ambiances hardcodées (arbitrage L-094, à confirmer clos), bus-défilé header index — jamais explicitement clos

## Lane — Gouvernance figées / dette (EP-109/110/074/076)

**DoD** : chaque figée sourcée (phrase Papa Yann ou code), zéro figée inventée.

- [ ] EP-110 — Famille « quiz legacy » (mj-13a/14/15 — mj-01 et mj-16 supprimés) : victoire score-% vs standard 3★, modernisation non urgente
- [!] EP-076 — Revoir le process PMO figeage (checklist mini-audit) + appliquer aux figées ouvertes restantes, suite à l'incident L-072/L-073/L-074 (figées inventées 2026-07-05, déjà corrigées)

## Lane — Fusion bibliothèque savoir-faire (EP-101)

**DoD** : décision Papa Yann tranchée (fusionner mj-13a+mj-13c ou non).

- [?] EP-101 — Fusion F1 (mj-13a+mj-13c) remise à décision Papa Yann — friction refonte menu vs gains maintenance x2 long-terme

## Lane — Gouvernance process/qualité (EP-043)

**DoD** : zéro figée non sourcée, vérifié par script.

- [~] EP-043 — `check-mj-coherence.mjs` signale (avertissement) les lignes 🔒 sans source : 319/620 au 2026-09-25. Reste : sourcer ou retirer ces lignes figée par figée (Papa Yann), puis passer le contrôle en bloquant.

## Lane — Narration audio dinos (EP-039)

**DoD** : les 5 fiches phares en ping-pong Wex livrées, ou décision explicite de rester en TTS live.

- [~] Pilote Parasaurolophus V2 clôturé (2026-05-30), 22/60 dinos en audio EL premium — reste généraliser à 5 fiches phares + option compléter le reste (TTS live navigateur en attendant, non bloquant)

## Lane — Renouvellement thématique (EP-041/047)

**DoD** : décision Papa Yann sur la priorisation, dépend du retour Max.

- [?] EP-041 — Piste thème dino (tri-couleur/quiz/duel) pour lutter contre la lassitude bus — dépend retour Max sur prototype
- [?] EP-047 — Shortlist 7 candidats jeux addictifs (Simon, Block Blast, Tangram dino, Mahjong dino, MJ-18 Expert, Shisima, Picross) — priorisation Papa Yann à trancher

## Lane — Cloud/compte (EP-048/049/069/075)

**DoD** : parcours compte→sync recetté par Papa Yann en conditions réelles avant usage enfants.

- [ ] EP-048 — Recette réelle parcours compte→sync (login → partie → sync → récup profil autre appareil) — BLOQUANTE avant usage réel enfants
- [ ] EP-049 — Resend SMTP + `{{ .Token }}` dans template Magic Link (domaine custom)
- [~] EP-069/075 — Phase 1 cloud déployée (`compte.html` + `cloud.js`), reste test e2e réel puis Phase 2 (codes cadeaux, voix premium, RGPD) + dettes Supabase (storage `mj32_galerie`, RLS tables 001, validation client)

## Lane — Récompenses : le nid perd les gains (retour Papa Yann 2026-09-19) → HO-MJ-21

**DoD** : sur un jeu de calcul, un œuf gagné a une famille et son éclosion donne un dino ; recette Papa Yann avec Max.

- [x] EP-130 — **CAUSE RACINE** : `mj-shell.js` ne charge pas `dinos-data.js`, donc sur 29 jeux sur 36 le nid tourne sans catalogue. Œufs gris (`famille:"_sans"`) ET éclosion qui DÉTRUIT l'œuf sans rien donner (`doublon`). C'est ce qui a vidé le nid et le sac de Max — L-143. Brief HO-MJ-21.
- [x] EP-133 — Pertes silencieuses : `load()`/`save()` avalent tout ; profil enfant activé ou resynchronisé après des gains = nid orphelin (clé `__<childId>`), quota plein = écran qui célèbre un gain non écrit. Dans HO-MJ-21.
- [?] EP-129 — Anti-farm 3 étoiles : Papa Yann a tranché le principe (« il a le droit de farm, c'est s'entraîner », 2026-09-19) mais pas la règle de remplacement. N'était PAS la cause de l'incident. À arbitrer : supprimer, ou seulement freiner la répétition du MÊME jeu 3× de suite.
- [ ] EP-131 — Nid plein à 3 œufs (`MAX_EGGS = 3`) : au-delà, tout gain devient accessoire. Pas la cause ici, mais à remonter (5-6 ?). Hors HO-MJ-21.
- [ ] EP-132 — Message « déjà toutes les étoiles ici » (`mj-golden.js:395`) : plus en cursive, mais toujours deux phrases de texte, illisible à 4 ans. Signal visuel à la place. Hors HO-MJ-21.

## Lane — Nid v5 : nid qu'on construit, œufs habillés, gains plus fréquents (retour Papa Yann 2026-11-22)

Constat PY : Max revient après 3 semaines, fait des sans-faute, 3 parties sans cadeau, cadeau à la 4e seulement. Cause déduite du code : anti-farm EP-129 toujours actif (jeu à 3 étoiles = rien) + pile ou face œuf/accessoire. Concepts ChatGPT : `docs/handoffs/nid-v5/`.

- [ ] EP-158 — Gains (PY 2026-11-22, 2e tour) : PAS un cadeau à chaque partie, il faut alterner, le cadeau n'est pas obligatoire. Proposé : ~1 partie sur 2, jamais 3 de suite sans rien ; sans-faute = plus de chance + plus beau ; jeu à 3 étoiles garde la même règle (EP-129) ; **rarement 2 cadeaux d'un coup**. Ordre imposé : un œuf éclot avec son lit (matériau du nid dessous) + 2 habits, le tirage donne ce qui manque (jamais que des bonnets) ; max 2 fois le même habit par œuf ; sac 3 places (PY voulait « on jette » ; contre-avis : sac plein = pas de cadeau, rien jeté, à trancher).
- [ ] EP-159 — Nids construits, 3 emplacements côte à côte (PY 2026-11-24, remplace le nid unique) : au début rien ; 1er cadeau = tas de cailloux = nid 1 complet ; puis cailloux un par un pour les nids 2 et 3 ; un œuf n'arrive que dans un nid libre ; lit (brindilles, fougère, mousse, plumes ; pas de paille) glissé dessous ; le nid reste après l'éclosion ; 3 nids finis = cailloux peints de décoration (cadeau « pas utile »). Paysage voulu par PY ; proposé : rangée de 3 qui tient aussi téléphone droit. Concept `docs/handoffs/nid-v5/concept-3nids-01.png`.
- [x] EP-161 — **Mise en ligne du nid v5 ratée deux fois** (2026-11-25, résolu 2026-11-26) : l'envoi du site réussissait, c'est l'étape de publication de GitHub qui ne le retrouvait pas (« Found 0 artifact(s) », puis « Multiple artifacts » sur la relance). Une mise en ligne neuve (`gh workflow run deploy.yml`) est passée, nid v5 en ligne. La taille (1 048 Mo) n'était pas la cause (L-172). Le poids des sons reste tel quel (décision PY : petits sons répartis à l'usage) ; alléger les images seulement si un vrai refus de taille apparaît.
- [ ] EP-162 — Galets à peindre soi-même (idée PY 2026-11-26) : les cailloux peints du nid (planche ChatGPT jugée « classe ») deviennent un dessin que Max colorie dans l'atelier coloriage (mj-32), puis le galet part décorer un de ses nids. Validé (D-042) : le cadeau donne un galet blanc à peindre, au lieu d'un galet déjà peint ; Max le peint dans l'atelier, puis le galet part décorer son nid. Lire `docs/jeux/figees/mj-32.md` avant de toucher l'atelier.
- [ ] EP-160 — Habits posés SUR l'œuf (idée PY 2026-11-22) : bonnet sur le haut, écharpe enroulée, cape/couverture ; couleurs et motifs différents pour un même objet (drapeau Brésil, France, pois, rayures, bus) ; empiler 2 fois le même objet (2 bonnets = tour rigolote, 2 tours d'écharpe). Plus d'emoji dans des petites boîtes.

## Lane — Retours Papa Yann 2026-09-08 (nid, œufs, MJ-28) : reste ouvert

**DoD** : EP-123 tranché (bug réel ou non), EP-128 statué.

- [!] EP-123 — Un MJ terminé n'a déclenché ni célébration ni écran de fin (Troodon/Spinosaure signalés) — 18 parties jouées en enquête (L-119), non reproduit, cause non identifiée : throttling CPU réel du P30 Pro et TTS réel jamais testés en headless
- [ ] EP-128 — mj-32 (atelier coloriage) n'appelle aucun `G.showEnd()` — choix assumé pour un atelier libre, mais à trancher explicitement : pas de Tracker, pas de capsule/œuf, pas d'écran replay

## Autres tickets isolés anciens (jamais avancés, statut à confirmer avec Papa Yann)

- [ ] EP-026 — TTS ElevenLabs pré-générés (MP3 statiques noms de jeux) — reporté, speechSynthesis natif en fallback

## Lane — Brainstorm 2026-09-19 : péage, récompenses, capteurs, écran de fin (dossier `docs/research/2026-09-19-brainstorm-mj-dino.md`)

**DoD** : Papa Yann a tranché les 3 décisions du dossier ; les tickets retenus passent en briefs HO.

- [ ] EP-135 — Écran de fin normé (les 4 boutons existent déjà dans `showEnd()`, leurs positions varient) : 4 emplacements FIXES `[Encore vert] [Au nid] [La suite BLEU #4d9de0] [Armoire]`, un bouton absent laisse un trou ; pictogramme armoire à la place de la maison ; audio au tap-down par bouton (pas de consigne lue). 1 fichier `mj-golden.js showEnd()`, 36 jeux d'un coup. À graver STANDARD-MJ Pilier 5.
- [ ] EP-136 — Micro-jeu « tourniquet » avant fiche dino : question 6-10 s, 2 réponses, la fiche s'ouvre QUOI QU'IL ARRIVE (bonne = tout de suite, mauvaise = on montre la bonne puis ouverture 1 s après, silence 8 s = ouverture seule). Jamais sur une fiche jamais vue, 1 fiche sur 3, jamais 2 de suite, exemption 60 premières s. Interrupteur parent dans compte.html. Formats : son initial du nom (son, jamais nom de lettre) > compter le concret (cornes) > addition dessinée. Arbitrage DINO requis (code dans dev-dinos.html).
- [ ] EP-137 — MJ « L'appel des noms » : 3 ombres dino, voix dit le son initial, taper la bonne ; assets ombres + MP3 `*-nom` existent. MÊME moteur que EP-136 → faire en premier. Brief prêt : `docs/handoffs/HO-MJ-24-appel-des-noms.md`, attend le feu vert Papa Yann.
- [ ] EP-138 — Capsules attachées au dino (vidéo/berceuse/histoire) : UNE seule monnaie = l'œuf, la capsule arrive AVEC le dino qui éclot, jamais tirée au sort, jamais promise (D-003), rejouable depuis l'album (tiroir gauche armoire, D-028). Bloqué par recette HO-MJ-21 avec Max. Ordre prod : berceuses par famille (6-8, EL compose) > 4 vidéos existantes (câblage) > histoire (pilote narration).
- [ ] EP-139 — Règle capteurs à graver : « un capteur est un raccourci joyeux, jamais une condition de réussite » (toute action capteur reste déclenchable au tap, cf. mj-21 shake + bouton). Interrupteur vibration/capteurs dans compte.html.
- [ ] EP-140 — Vibration `navigator.vibrate` comme indice « tu chauffes » dans mj-28 (lampe du dino), liée au doigt, jamais surprise. Coût S.
- [ ] EP-141 — Easter egg « retourner la tablette = le dino dort » (deviceorientation, écran noir + berceuse, on retourne = réveil). Coût S.
- [ ] EP-142 — Prototype « souffler sur la poussière du fossile » (getUserMedia + AnalyserNode, filtre énergie < 500 Hz, permission micro donnée 1 fois par le parent) : révèle plus ou moins vite, ne peut pas rater. Prototype AVANT engagement.
- [ ] EP-144 — Idées MJ neuves : Depann2000 bus en panne (appariement pièce/trou, S) · compteur de la ligne 185 (passage 9→10, 99→100, 999→1000, S-M) · le terminus (garer le bus sur la place numérotée, S) · le loup compte les moutons (SOUSTRACTION, seul trou du catalogue, M) · drapeau à finir (S) · ligne de bus à reconstituer (ordinal, tap-tap pas drag, M) · nid qui chante (répond à Simon EP-047, S-M).

## Sonde « nouveau mini-jeu » réelle (2026-09-26, mj-60 « le loup compte les moutons » dans un worktree, agent Sonnet) — trous de pipeline vérifiés

- [!] EP-145 — `studio/minijeux/scripts/_extract-mj-regles.mjs` est DANGEREUX : importe Playwright via `studio/minijeux/tests/node_modules/...` (chemin mort depuis HO-R08, crash), et s'il tournait, construit `const resultat = {}` (l.76) sans relire l'existant puis `writeFileSync(OUT…)` (l.125) : filtré sur un id, il efface le FR canon des 36 autres jeux. À corriger (merge + sauvegarde + chemin racine) ou à retirer de la doc.
- [!] EP-146 — Le bundle runtime i18n `site/js/gen/i18n/mj-strings.<lang>.js` (ce que le jeu LIT) n'est régénéré par aucun `npm run build`, `check`, ni la CI ; `check-mj-coherence` ne vérifie que la clé dans `strings.json` source. Un jeu peut passer toutes les portes et parler français en EN/ES/PT. Câbler `_gen-mj-strings-bundle.cjs` dans build + un check bundle==source. `_check-mj-traduction.cjs` existe et n'est câblé nulle part.
- [ ] EP-147 — `site/_template/mj-template.html` n'a ni `<link rel="manifest">` ni `sw-register.js`, que `audit-gabarit.mjs` exige en BLOQUANT (HO-R11) : copier le gabarit casse sa propre porte. Mettre le gabarit à jour + test « le gabarit passe l'audit ».
- [ ] EP-148 — Aucune source de vérité pour le prochain id : `docs/specs/BUILD-MUR-COPAINS.md:49` dit « mj-54 », la réalité est mj-60. Script `mj:next-id` (0 token) et retirer le chiffre de la doc (D-012).
- [ ] EP-149 — `zone`/`murOrder` documentés « optionnels » mais un jeu sans zone est invisible du Mur (36/36 en ont une) ; les 6 zones sont des copains dinos : un jeu loup/mouton n'a pas d'hôte. Décision Papa Yann : zone « hors dino » ou règle d'attribution.
- [ ] EP-150 — Le sous-bloc `voix.regle-mj-XX` des strings n'a pas de générateur identifié ; structure i18n réelle (`titre/regle/ui/voix`) plus riche que « ajouter la clé » du STANDARD. Documenter ou générer.
- [ ] EP-151 — Ce que les 3 portes ne voient pas : une animation d'intro jouée derrière le panneau règle (ouvert à retardement) reste invisible ; trouvé seulement en ouvrant une capture chronométrée. Porte visuelle = captures 360/320 + lecture par un agent vision, à rendre obligatoire dans la DoD.
- [ ] EP-152 — `npm run check` racine rouge sur une porte DINO bloque un chantier JEU : découper `check` par pôle (`check:mj`, `check:dino`) + global en CI.
- [ ] Prototype mj-60 laissé dans le worktree `.claude/worktrees/agent-a57ceb7f1ee5ddf08` (branche `worktree-agent-a57ceb7f1ee5ddf08`) : jeu + spec 13/13 + figée PROVISOIRE + i18n 4 langues, idée E4 NON validée par Papa Yann. Ne pas merger sans cadrage ; sert de pièce à conviction pour EP-145..152.

## Lane — Dinomino (ex-Dino-Mix) : troupeau de bébés dinos à composer, façon Zoombinis (idée PY 2026-10-09)

**DoD** : un dino jouable par tête, avec ses 11 transports, dans un mini-jeu `mj-shell` (troupeau devant le pont, règle cachée sur le look).
Référence : spec `docs/specs/2026-10-09-dino-mix.md` (idée de fond, bonhommes, principes, état au 2026-11-22) · atelier `studio/minijeux/dino-mix/README.md` · prompts `dino-mix/PROMPTS.md` · D-031 à D-039.

- [?] EP-153 — PY valide en mouvement les 11 transports du Tricératops (`studio/minijeux/dino-mix/dino-mix-demo.html`). À trancher : le Diplodocus reste-t-il ?
- [ ] EP-155 — Dinomino en lego ChatGPT (D-037, L-165, L-166) : 8 espèces, tête et corps dessinés par ChatGPT sur un corps de base, recalés par `assemble.py`, 64 mélanges vérifiés. Fait aussi (D-038, L-167) : style n°3, têtes à la même échelle, un seul tronc, bras en pièce animés (marche, skate, parapluie). Retours 2026-11-08/09 (D-039, L-169, L-170) : trait unique 2,7 px, bras dessinés dans le corps (poses surf, up, vol), bras en pièce abandonné ; Raptor et tête du Stégo redessinés sans modèle, dos Ankylo et Carno plus marqués, Parasaurolophus sans son trait de dos. Reste : PY valide sur téléphone ; supprimer après accord PY `corps.py`, `cou.py` et les anciennes pièces (`dino-*`, `corps-r1c*`, `dos-*`, `queue-*`).
  Ajouté 2026-11-11 : la démo à 1,07 Mo ne s'ouvrait plus sur le téléphone de PY (cause probable : la taille, non prouvée) ; images à `WEBP_Q = 75` dans `build.py`, démo à 736 Ko, ouverture non confirmée par PY. Défauts connus : bout de bras derrière la tête en skate, passage brusque entre poses de bras, pas de balancement des bras en marchant, tête du Stégo un peu grosse ; `page.html` : `load()` sans `onerror`, une image qui échoue laisse la page vide sans message. Tout le chantier est NON COMMITÉ (attend « livre »). Suppressions en attente d'accord PY : `pieces/lego/bras*.webp` (bras en pièce, plus lus), `sources/lego/bras.webp`, `corps.py`, `cou.py`, anciennes pièces.
- [x] EP-154 (remplacé par EP-155, méthode lego D-037) — Têtes et corps à échanger (D-034, amendements 2026-10-28 et 2026-10-29) : 8 corps distinctifs dessinés entiers (dos et queue intégrés, bas), têtes coupées au cou sur ces mêmes dessins (`NECKS`, contrôle `cou.py` puis `combos.mjs`), les 64 mélanges vérifiés. Reste : bras en pièces (surfeur, bras levés, vol) pour que les 7 autres corps aient aussi ces poses ; PY valide les mélanges sur téléphone ; supprimer les anciennes pièces de dos (`dos-*`, `queue-*`) et les têtes au corps lisse (`corps-r1c1..6`, `corps-carno`, `corps-stego`, plus lues) après accord de PY.
- [x] EP-163 — Queues dans la coquille d'œuf (retour PY 2026-11-29 : coupées, puis Diplodocus et Parasaurolophus ratés) : queue qui repose sur le bord et retombe dehors, dessinée par ChatGPT pour les 8 espèces (D-043, L-174). Reste : PY valide sur téléphone ; léger flou à la couture de l'éventail du Raptor.
- [~] EP-164 — Dinomino arcade (demande PY 2026-11-30) : écran « ma troupe » avec hasard, 3 niveaux de logique (pont, gâteau du gourmand, train des dominos) et 6 modes d'action (aventure, bulles en avant, ciel des fusées, plateforme, course de derrière). Plan et ordre dans `dino-mix/arcade/PLAN-MODES.md`. Maquettes une par une. Maquette 1 v2 (`arcade/choix-demo.html`, D-044) : un écran en paysage, 8 couleurs, niveaux de 30 s. Maquette 1 v3 : parc où la troupe se promène, 3 propositions de pupitre (flèches, onglets + cases, matrice). Maquette 1 v5 : matrice en colonnes en paysage, en lignes en portrait ; 8 pieds actifs (cendre, baskets, bottes-fusées de côté) ; gris au lieu de turquoise ; jamais deux fois le même dino (D-044). Maquette 2 v2 `arcade/pont-demo.html` : secret parmi les 5 valeurs les plus partagées, toujours en haut, rives séparées où les dinos se promènent, 4 décors peints par ChatGPT sur un plan de référence (D-045). Refus : le croco est rejeté par PY (« sort de nulle part »). Il veut un gardien original et surprenant qui fait partie du monde, comme la falaise de Zoombinis sans la copier : 5 idées peintes proposées (brachiosaure-pont, tortue-manège, bulle, arc-en-ciel guimauve, nuage boudeur), tous rejetés aussi. Le 2026-12-06, une barrière rayée a été codée sans accord (L-179) : elle est provisoire, rien n'est validé. Vision PY 2026-12-14 : un volcan voisin crache une météorite qui secoue le pont et le fragilise ; il casse vraiment après 5 à 10 erreurs (ou variante : coulée de lave qui bloque). Décor Ghibli, dinos réalistes animés, place pour 15 à 20 mini dinos de chaque côté. 4 propositions peintes (`arcade/decors/propositions-volcan/`, plan vue de dessus) : toutes rejetées (L-184). PY veut UN volcan au centre, deux chemins qui le contournent (un par le haut, un par le bas), les deux visibles, vue semi-3D en dessin 2D ; propositions ChatGPT `propositions-volcan-2/` : toutes rejetées. 2026-12-17 PY apporte 3 images de référence (`propositions-volcan-3/refs-py/`) : vue de face légèrement plongeante, deux chemins en terrasses de pierre empilés qui vont de gauche à droite, une vraie grande zone de départ à gauche et de fin à droite où toute la troupe tient, volcan au fond. Il veut de la verdure. Le volcan crache une météorite sur aucun chemin, l'un ou l'autre : animée par le jeu, pas peinte. Propositions dans `propositions-volcan-3/`. 2026-12-18 PY choisit le n° 2 (printemps fleuri, « pas ouf mais c'est le 2 ») ; exigence : les dinos passés en haut restent séparés de ceux passés en bas dans la prairie d'arrivée. **Refus codé 2026-12-18 (D-045, 5e amendement)** : météorite du volcan, chemins abîmés, volcan de plus en plus énervé, chemin cassé au 5e coup = partie perdue + « On recommence ». Idée PY 2026-12-18 (en cours) : remplacer les dégâts dessinés à la main par des images ChatGPT : volcan en 5 étapes jusqu'à l'éruption, usure des chemins en 4 étapes, météorite seule qui tombe à la verticale du haut de l'écran, déplacée et agrandie par le jeu (`arcade/decors/volcan-etapes/`). Choix PY 2026-12-18 : seul le volcan s'énerve (compteur global : étapes à 2, 4, 6 erreurs, éruption à 8 = les deux chemins cassés, partie perdue), terrain seulement fissuré à 3 et 6 erreurs, jamais de trous ; météorite qui tombe à la verticale à chaque erreur ; dinos plus petits (75 %). Ouvert : cases 35 px à juger sur téléphone ; ressenti PY sur le refus en vrai ; puis maquette 3 (le train des dominos). Validé à garder : choix de la troupe, affichage des dinos, secret, rives, paysage. Couleurs revues et arcade en paysage forcé (D-044). Idée PY 2026-12-19 : jouer à l'arcade avec une manette Bluetooth style SNES (8BitDo), à cadrer (quels modes, quels boutons) avant tout code. PY 2026-12-19 : Dinomino sur l'accueil tout de suite, porte d'entrée = une manette peinte (ChatGPT) posée au sol devant l'armoire, qui ouvre `site/dinomino/` (« ma troupe » puis le pont), construit par `build_maquette.py --site`. PY 2026-12-19 : en portrait, plus de voile « Tourne l'écran » : le jeu s'affiche tourné de 90°, Max comprend qu'il faut tourner (livré). Retours PY 2026-12-20 sur son téléphone : plein écran réparé dans le code (à confirmer sur son téléphone), troupe jusqu'à 15 dinos (livré, D-045 7e amendement). PY 2026-12-26 : traversée fluide et glisser-déposer (livré, D-052) ; à juger sur son téléphone : vitesse sur le chemin (0,24), prise d'un dino de 35 px au doigt. Reste : pont lourd (3,3 Mo). Idée PY 2026-12-03 : un jeu rien qu'avec les bottes-fusées (mode « le ciel des fusées » de PLAN-MODES).
- [ ] EP-157 — Rebrancher la recoloration (5 couleurs) et le troupeau devant le pont (règle cachée) dans la nouvelle page, puis en faire un mini-jeu (`mj-shell`, QCM-tap + `QcmRetry` au niveau 2).

