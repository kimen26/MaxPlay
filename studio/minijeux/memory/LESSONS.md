# Leçons — Pôle JEU

> Convention de numérotation (fixée 2026-05-21) : **L-000..L-049** sont réservées aux leçons tile (skill `maxplay-tiles/LESSONS.md`) ; **L-050+** = leçons mini-jeux (process, REX, patterns). Contenu VERBATIM déplacé depuis l'ancien dossier pmo (§ « Leçons du pôle MJ ») le 2026-09-03 (HO-MJ-01). Numéros L-NNN jamais renumérotés.

> **Rotation 2026-09-12 (HO-R02)** : les leçons datées, dupliquées ou couvertes par une correction plus récente sont passées verbatim dans [`archive/lessons-2026-H1.md`](archive/lessons-2026-H1.md). Ce fichier garde les leçons encore générales — méthodo de diagnostic récente + règles fondatrices en vigueur.

Synthèse REX MJ-21 « Peins les bus! » — 33 commits, 5 causes racines (2026-05-16). Détail complet : [`archive/PIPELINE-MEMORY-MJ.md`](archive/PIPELINE-MEMORY-MJ.md).

### L-050 – Figeage par mini-jeu = protection régression
**Constat** : MJ-21 saga "bus en haut/bas" — 10 répétitions Papa Yann sans enregistrement → régression structurelle à chaque `/compact`. **Cause** : aucune décision figée dans code source, pas de priorité mécanique.
**Fix** : système figeage (commit 565f98cb) — `studio/minijeux/docs/jeux/figees/mj-XX.md` + hook PreToolUse `figees-injector.ps1` + game-mj-reviewer Section 0. État : ✅ déployé, mj-21 protégé.

### L-058 – Audio multi-voix = figeage texte amont obligatoire
**Dinos audio (2026-05-17)** : chantier DUO Narrateur H + Wex sur 50 fiches, coût itération ElevenLabs important (loudness + timing + clarté entre voix = 2-3 tries min).
**Processus figé** : figeage script (3-passes validation) + challenge Papa Yann AVANT envoi ElevenLabs. Validation 1 fiche test (Tricératops) avant généraliser (49 autres). Application réussie : 44 MP3 top 11 en 1 pass, zéro itération post-prod.

### L-059 – Découpage agents parallèles efficace → RE-GREP anti-patterns après
**Dinos (2026-05-17)** : 9-11 agents parallèles (étymo fact-check, game-conseiller, narration-conseiller, panel lecteur) = efficace pour grosse tâche d'écriture/correction. **Piège** : un agent oublie Gallimimus, un autre n'écrase pas le bon Bloc Coelophysis (éditions en conflit).
**Leçon** : après découpage agents parallèles, toujours RE-GREP anti-patterns + count blocs/dinos avant merge. Outil : `grep -c "Bloc A" _ETYMO-RACINES-50.md` → doit = 50, `grep "Gallimimus"` → doit être présent.

### L-092 – Design System Unique = source de vérité CSS centralisée refonte cohérence (2026-07-13)
**Design System v1 (2026-07-13)** : 40 MJ convertis v1 (CSS .hdr locals) → v2 (styles mp-theme.css). **Leçon** : gabarit header MJ **v1 REMPLACÉ** v2 DÉFINITIF. Impact futur : tout nouveau MJ doit respecter `site/css/mp-theme.css` obligation structurelle + `site/js/mp-theme.js` chargement localStorage ambiance. Zéro CSS local .hdr tolérés à partir de ce commit (91ef327b). **Bénéfice** : refonte design = 1 fichier CSS (mp-theme.css) vs 40 fichiers MJ · cohérence enfant max (pas jeu multicolore disparate) · maintenance future 80% plus rapide. **Validation** : tout MJ nouveau passe par game-mj-reviewer section 4 (Design).

### L-080 – Banque sons = doc maître unique, API centralisée immuable
**Audio (2026-07-06)** : refonte système sonore complet. **Leçon** : source de vérité = `site/sounds/_BANQUE-SONS.md` (lire AVANT générer/brancher audio — carte des dossiers + API + process + reste). API statique : `victory-sounds.js` (SoundPool.play/voice/phrase, chargé par tous les MJ → 1 fichier upgrade tout) + `dinos-audio-manifest.js` (playDinoNom). Tout branchement MJ utilise ces 2 fichiers + garde un fallback TTS. Zéro chiffre audio en dur ailleurs.
**MJ-28..33 (2026-07-05)** : 2 agents piégés (mj-29 fabrique noms étymo, mj-32 coloriage flood fill) par erreur `DINOS is not defined`. Root cause : script utilise `const DINOS` en scope module, pas `window.DINOS`. **Leçon** : pour partage données inter-scripts vanilla, hoister constante à niveau global AVANT premier usage (ou assigner explicite `window.DINOS = {...}`). Valider avec `console.log(window.DINOS)` au démarrage.

### L-109 – Jamais nommer Max dans le contenu livré — profil = calibrage interne, pas personnalisation
**Audit audio 2026-07-17** : détecté 2 violations (mj-22 « Bravo Max ! Tu as trouvé tous les pays ! » + catalog.js mj-34 « libère celui de Max »). **Leçon critique** : profil Max (3.5-4 ans, passions dino/bus, brésilien, literie, doigts) = DATA INTERNE CALIBRAGE, JAMAIS listé/adressé dans contenu produit livré. Anti-pattern établi MEMORY.md 2026-05-11 (incident cœur menu), réactivé cette session audit. **Processus** : avant toute production audio/texte MJ, grep "Max" dans briefs + code → vérifier zéro mention nominative enfant. **Fix appliqué** : mj-22.html l.254 réécriture « Bravo ! Tu connais l'Europe par cœur ! », catalog.js mj-34 reformulation « libère le tien ! ». **Raison pédago** : la parole doit adresser TOUS les enfants qui jouent (Max n'est pas seul), jamais nommer une personne particulière dans le jeu (rupture contrat confiance : jeu = pour toi, pas toi en particulier). Règle gravée : `game-mj-reviewer` Section 5 (vocab pédago) = checklist « aucune mention "Max" » · `game-conseiller` briefs = relecture systématique mention enfants nominatifs · audit tex audio préproduction = grep "Max" obligatoire.

### L-111 – Jamais deux voix en même temps, la victoire n'est pas une exception
2026-09-08, coloriage mj-32 (HO-MJ-08). À la sauvegarde d'un dessin partaient ensemble : la fanfare, une voix MP3 du casting français (`SoundPool.voice`, via `playEndSound`), et une phrase TTS dans la langue du site. Retour Papa Yann : « le son de la victoire plus 2 audios dans 2 langues, absolument pas clair ». Cause : deux couches écrites à des moments différents (la voix du pool est dans `playEndSound`, partagée par 36 jeux ; le TTS nominatif est propre au jeu) sans que personne ne vérifie ce que ça donne à l'oreille une fois réunies. Règle : une seule voix à la fois, y compris à la victoire — soit une voix, soit un enchaînement strict via la fin de l'audio précédent. Quand un jeu ajoute sa propre phrase, il coupe explicitement celle du pool (`playEndSound(..., {voice:false, onFanfareEnd})`).

### L-118 – Une animation WAAPI en fill:forwards ecrase tout style.left/top reassigne ensuite
2026-09-08, theatre d'eclosion du nid (EP-121, « le dino qui sort est totalement decalle »).
`moveCarry()` animait la couche de transport avec `Element.animate(..., {fill:'forwards'})`
puis reassignait `carry.style.left/top` pour figer la position. Or `fill:'forwards'` garde la
priorite sur le style inline : le transform anime restait applique par-dessus. A l'etape
suivante, le nouveau `translate(dx,dy)` — calcule comme un delta relatif a la position
supposee courante — s'empilait sur l'ancien transform fantome, cumulant le decalage. Mesure
qui a tranche : `carry.style.left` a -4 px pendant que `getBoundingClientRect().x` valait
-193 px sur un ecran de 360 — le dino sortait de l'ecran. Regle : apres une animation WAAPI
en `fill:'forwards'`, figer la position ET appeler `anim.cancel()` ; `style.transform='none'`
ne suffit pas. Et ne jamais faire coexister deux systemes de coordonnees (un `center()`
relatif a un overlay, un `left/top` calcule a la main) sur le meme element.
Corollaire : une geometrie lue avant un `await` de 1400 ms est perimee au moment de servir.

### L-120 – Un element retire du DOM garde un rect fantome : toute animation ancree dessus part ailleurs
2026-09-08, theatre d'eclosion (EP-121, deuxieme couche du meme bug). Apres avoir tue le
transform fantome WAAPI (L-118), le dino sortait toujours au mauvais endroit. Cause reelle :
`hatchTheatre` appelait `MaxFX.hatch(oeuf, ...)` en passant l'oeuf de la CHAMBRE, alors que
la chambre entiere venait d'etre retiree du DOM une etape plus tot (`chambre-ov.remove()`).
`MaxFX.hatch` positionne halo et sprite avec `p = center(el, ov)` : sur un element detache,
`getBoundingClientRect()` ne leve aucune erreur, il rend des coordonnees orphelines. Halo et
dino se posaient donc loin de la case cible, qui restait vide et sombre — exactement le
symptome rapporte. Correctif : ancrer sur `cible || oeuf`, la case de l'album etant deja
transmise de promesse en promesse. **Regle** : quand une sequence retire un conteneur puis
anime quelque chose, verifier que l'ancre de l'animation vit encore dans le DOM ; un rect
d'element detache est silencieux, jamais une exception. Corollaire : une meme plainte
utilisateur peut cacher DEUX bugs empiles — corriger le premier et voir le symptome persister
ne veut pas dire que le premier correctif etait faux.

### L-121 – Mesurer a un instant et capturer a un autre produit une conclusion fausse
2026-09-08, verification d'EP-121. Un agent a rendu un rect (`x≈194, y≈155`) « centre sur la
tuile cible » alors que la capture jointe montrait le halo en bas a droite et la case cerclee
VIDE : la mesure et l'image venaient d'instants differents, et la mascotte Triceratops fixe
de l'ecran avait ete prise pour le dino revele. Sur une animation, un rect n'a de sens que
lu dans le MEME tour d'evenement que le screenshot. **Regle** : pour prouver la position d'un
element anime, echantillonner a chaque frame et rendre rect + capture du meme instant, puis
OUVRIR l'image et la decrire. Un chiffre seul se trompe de cible, une capture seule ne se
mesure pas — il faut les deux, solidaires. Parent : la regle projet « ouvrir la capture ».

### L-124 – Un style INLINE en JS bat la feuille : corriger le CSS ne sert à rien
**Constat** : `.mp-ghost-back` passé à 48px dans `mp-theme.css`, mesure après coup : toujours 42. **Cause** : `back-button.js` pose `width:42px` en `style.cssText` à la création du bouton — spécificité inline > feuille, le CSS n'avait aucun effet. Le savant fou, lui, n'a pas de style inline et a obéi tout de suite : c'est l'écart entre les deux qui a mis sur la piste.
**Fix** : corriger là où la valeur est réellement posée (le JS), et mettre à jour le commentaire d'en-tête du fichier qui annonçait encore « 42px ». **Règle** : une correction de dimension se VÉRIFIE par `getBoundingClientRect()` sur la page réelle, jamais en relisant le CSS — un composant injecté par JS peut se styler lui-même.

### L-125 – Une sonde d'image ratée n'est pas une panne : le smoke doit distinguer les deux
**Constat** : mj-32 rouge sur 41 `ERR_FILE_NOT_FOUND` alors que les 33 assertions métier passaient. **Cause** : le catalogue de coloriage sonde `<base>_coloriage.webp` pour les 71 dinos et les 19 plantes et retire de la grille celles qui manquent (`img.onerror`) — c'est du contrôle de flux VOULU, et 13 plantes sur 19 n'ont pas encore de lineart. Le smoke de `run.mjs` comptait chacune de ces sondes comme erreur console.
**Fix** : liste `ASSET_OPTIONNEL` dans `run.mjs`, qui tolérait déjà les consignes MP3 pour la même raison ; seul le suffixe `_coloriage.webp` est ajouté, tout autre asset manquant reste bloquant. **Règle** : avant de « réparer » un smoke rouge, lister les URL réellement en échec — la TODO annonçait 1 cause (Scelidosaurus), il y en avait 14, dont 13 par conception.

### L-127 – Le damier d'un coloriage n'était visible qu'une fois le décor derrière
**Constat** : recette de l'atelier avec décor — le dino apparaît sur un rectangle de damier gris au milieu du désert. Premiers réflexes tous faux : canal alpha du WebP (aucun, `yuv420p`), motif dessiné par le jeu (aucun `createPattern`), élément superposé (le canvas est seul), transparence du canvas (mesurée : 0 %).
**Cause** : le damier de transparence de l'éditeur a été APLATI dans le fichier source à la génération — des pixels gris 235-251 alternés avec du blanc sur 34 à 42 % de l'image, sur 6 coloriages. Sur fond blanc il est invisible ; c'est la composition sur décor qui l'a révélé, des mois après.
**Fix** : `blanchit-damier.py` ramène les pixels clairs ET neutres au blanc pur, laisse le trait noir, vérifie l'étanchéité après coup. **Règle** : un défaut d'asset peut dormir jusqu'à ce qu'une nouvelle fonctionnalité change le contexte d'affichage — et une mesure qui dit « 0 % de transparence » ne contredit pas un damier VISIBLE, elle dit seulement qu'on mesure la mauvaise chose.

### L-129 – « CI instable » était un diagnostic paresseux : une seule image manquante
**Constat** : correction de L-128, gravée quelques heures plus tôt le même jour. J'y concluais que le harnais était flaky parce que quatre passages donnaient quatre listes de coupables différentes (mj-19+mj-46, aucun, mj-21+mj-55, mj-24), tous verts relancés seuls. Le raisonnement « coupables tournants = instabilité » était faux.
**Cause réelle** : `img/dinos/ombres/Scelidosaurus_ombre.png` n'existe pas. `DinoOmbres.pool()` construisait la liste depuis `DINOS` en supposant qu'un dino déclarant un `png` a forcément son ombre. Les jeux d'ombres tirent au hasard : quand le tirage tombait sur ce dino-là, l'image manquait. D'où des coupables différents à chaque passage — le hasard du tirage, pas la charge machine. **Et l'enfant pouvait tomber sur une carte d'ombre VIDE en jouant.**
**Ce qui a débloqué** : écouter `requestfailed` ET `console` en même temps sur dix lancements successifs, au lieu de raisonner sur la forme des symptômes. L'URL est apparue au 8e.
**Règle** : « intermittent » ne veut pas dire « instable ». Un tirage aléatoire produit exactement la même signature qu'une flakiness de timing. Avant d'accuser l'environnement — le plus commode des coupables, parce qu'il n'oblige à corriger personne — il faut faire apparaître l'URL, la ligne ou l'assertion exacte. `SANS_OMBRE` (dans `dinos-ombres.js`) exclut le dino du tirage, et `_check-ombres-dino.mjs` garde la liste honnête dans les deux sens : entrée à retirer dès que l'ombre existe, id à ajouter si un dino arrive sans la sienne.

### L-130 – Une contrainte géométrique doit se vérifier sur ce que l'enfant VOIT
**Constat** : mj-46 échouait par intermittence sur `maxOverlap=0.71` alors que la limite est 0,70. Simulation du placement hors navigateur : zéro dépassement sur 2800 tirages, pire cas 0,667. Les deux mesures étaient justes et se contredisaient.
**Cause** : le placement évaluait le chevauchement sur l'œuf DROIT, et la rotation (±15°) était tirée juste APRÈS. Or la spec mesure `getBoundingClientRect()`, donc la boîte englobante de l'œuf PENCHÉ — qui vaut jusqu'à 1,52× l'aire de l'œuf droit. Deux œufs « assez visibles » selon le calcul se recouvraient réellement au-delà de la limite. Le test avait raison ; c'est le code qui vérifiait la mauvaise géométrie.
**Fix** : tirer la rotation avant le placement et comparer les boîtes tournées (`boiteTournee()`). 3600 tirages simulés sans dépassement, 5 passages du test au vert, rendu inchangé (capture relue).
**Règle** : quand une contrainte porte sur ce que l'utilisateur perçoit (visible, cliquable, lisible), la vérifier sur la géométrie FINALE — après rotation, échelle, transformation. Vérifier avant la transformation, c'est garantir une propriété que personne ne voit. Et deux mesures contradictoires ne signifient pas qu'une des deux est boguée : le plus souvent elles ne mesurent pas le même objet.

### L-132 – Une recette de test recopiée depuis le jeu peut être injouable
**Constat** : mj-21 échouait 1 fois sur 8, toujours sur le défi « brun », sans aucune erreur JS. Quatre hypothèses écartées avant d'y arriver : la charge machine, mj-55 (sain, 0/8), la couleur (20 lancements sans échec — mon échantillon ne tirait jamais le brun), puis enfin la bonne.
**Cause** : la spec recopiait les proportions nominales de `DEFIS` — brun = 2 rouge + 2 jaune + 1 bleu, soit 5 doses. Or le tube est plafonné à `TUBE_CAP = 4` (🔒). Le 5e clic est refusé, et la victoire se juge sur la PROPORTION obtenue (`findBestDefi`, distance < 0,55), jamais sur le compte exact. Le test attendait donc une victoire structurellement impossible. Le brun était le seul des 13 défis au-dessus de la capacité.
**Fix** : verser 1+1+1, la meilleure des 3 combinaisons qui tombent sur le brun à 4 doses ou moins (distance 0,267). Ce n'est pas un contournement : c'est ce que fait l'enfant, qui n'a lui non plus que 4 doses. 14 + 6 lancements au vert, capture relue.
**Règle** : une donnée recopiée d'un fichier à l'autre perd ses contraintes d'usage. Avant de recopier une table de référence dans un test, vérifier que chaque entrée reste ATTEIGNABLE — plafond, bornes, capacité. Et un échantillon aléatoire qui ne fait apparaître aucun défaut ne prouve rien tant qu'on n'a pas vérifié qu'il couvre le cas suspect.

### L-133 – Un test SANS aléa qui échoue par intermittence ne peut dépendre que du temps
**Constat** : mj-55 tombait ~1 passage de suite complète sur 2, mais **0 fois sur 20 lancé seul** (8 + 12 mesures). J'avais d'abord conclu « mj-55 est sain » sur la foi des lancements isolés — conclusion prématurée, corrigée par la suite complète.
**Ce qui a orienté le diagnostic** : contrairement à mj-21 (couleur tirée au hasard) et mj-46 (placement aléatoire), cette spec est DÉTERMINISTE — `setTestMode`, `setDifficulty`, chemin gagnant scripté, aucun tirage. Un test sans aléa qui varie ne peut varier que par le temps. C'est ce raisonnement qui a évité de chercher une cause de données pendant des heures.
**Cause** : la boucle de résolution attendait `waitForTimeout(80)` entre deux puzzles. Sous charge, `solveCurrent()` repartait avant que le puzzle suivant soit prêt, et les 8 tours s'épuisaient sans atteindre `.end-wrap`. Le commentaire affirmait que `testMode` ramène le délai à 0 — vrai côté jeu, mais 80 ms restait un pari sur la vitesse de la machine.
**Fix** : attendre le FAIT (`state.qCount` a progressé, ou l'écran de fin existe) au lieu d'une durée.
**Règle** : avant d'enquêter sur un test intermittent, se demander s'il contient un aléa. Avec aléa → chercher le cas de données non couvert (cf. L-132, le défi « brun »). Sans aléa → c'est une attente fixe, chercher `waitForTimeout` dans une boucle. Et ne jamais conclure « sain » depuis des lancements isolés quand l'échec n'a été observé qu'en suite : reproduire dans la CONDITION où le défaut apparaît, pas dans la plus commode.

### L-135 – Corrige L-133 : mj-55 n'était pas une histoire de temps, mais un `findIndex` à -1
**Constat** : L-133 concluait que mj-55 échouait sur une attente fixe de 80 ms, « un test sans aléa ne peut varier que par le temps ». Le raisonnement était séduisant et FAUX sur sa prémisse : cette spec contient bien un aléa — la grille de départ est tirée au hasard. Après le correctif d'attente, elle tombait encore 1 passage sur 4.
**Cause réelle** : `s0.given[0].findIndex(v => v === 0)` cherchait une case vide sur la PREMIÈRE LIGNE seulement. Quand les indices tirés la remplissaient entièrement, `findIndex` rendait -1 ; l'assertion `emptyIdx !== -1` le constatait mais le test CONTINUAIT, puis se bloquait 30 s sur `.eq-cell[data-c="-1"]`, un sélecteur qui ne peut pas exister. Même motif un peu plus bas, ligne 49, sur le bloc « conflit trio » — qui ne testait alors rien, en silence.
**Fix** : chercher la case vide dans toute la grille, sortir immédiatement s'il n'y en a aucune, et viser la ligne la plus libre pour le conflit trio. 10/10 sous charge artificielle, là où il tombait avant.
**Règle** : une assertion qui CONSTATE une précondition doit aussi ARRÊTER le test quand elle échoue — sinon l'échec réel est masqué par un timeout à 30 s trois lignes plus loin, et le diagnostic part vers le temps. Et avant d'affirmer « ce test n'a pas d'aléa », vérifier la génération des données, pas seulement les appels de test : `setDifficulty` forçait le niveau, pas le tirage de la grille.

### L-136 – Un visuel se valide en maquette statique AVANT d'être codé, et se découpe dans UNE seule image
**Constat** : deux versions de l'accueil « armoire » (HO-MJ-13, HO-MJ-14) ont été codées, testées sur 8 viewports, commitées et poussées, puis rejetées par Papa Yann en une phrase : « t'en es très loin, les portes, les hauteurs, le positionnement des étagères, c'est pas fluide ». Les portes vertes ne mesuraient que l'absence d'ascenseur et la taille des cibles, pas la ressemblance avec la cible visuelle.
**Cause** : (1) les tuiles venaient d'images GPT différentes (porte d'une image, planche d'une autre, fronton d'une troisième), chacune avec sa perspective et sa lumière — l'assemblage ne pouvait pas être fluide ; (2) la référence à reproduire (l'armoire ouverte, fond déjà transparent) avait été classée « visuel seulement, rien à découper » ; (3) le brief disait « aucune nouvelle image nécessaire », faux.
**Ce qui a marché** : une maquette statique (`tools/armoire-compose.py`, PIL) tirée de LA référence par bandes fixes/souples, itérée avec Papa Yann en cinq allers-retours de quelques minutes chacun (largeur, feuille, alignement des montants, panneaux continus, tiroirs à fleur) jusqu'à validation, PUIS le brief de code avec le script comme spec et un test qui mesure l'écart rendu↔maquette.
**Règle** : pour un écran dont le VISUEL est l'enjeu, ne jamais coder avant qu'une maquette statique soit validée par Papa Yann ; toute tuile d'un même meuble/décor vient d'une seule image source ; et une porte de vérification visuelle compare à la cible (profils, positions), pas seulement à des contraintes techniques.

### L-137 – Un meuble découpé en 19 tuiles fait « puzzle » ; un kit de pièces répétées + lumière CSS fait « un seul meuble »
**Constat** : la v3 de l'armoire (HO-MJ-15) reproduisait la maquette validée à 3 px près, portes vertes sur 8 viewports, et Papa Yann l'a recettée en vingt points le 2026-09-17. Le défaut principal : « les jonctions entre les composants sont beaucoup trop visibles… sur le modèle, tout semble être un seul meuble ». Et : bois incohérent entre tuiles, spots pré-rendus en deux colonnes dures, côtés « mécaniques » (les tranches de porte découpées par bande ressemblaient à des rails).
**Cause** : découper la référence en bandes horizontales garde la fidélité de position mais casse la continuité : chaque bande a son propre bord, sa propre lumière pré-rendue, et l'étirement des bandes souples déforme la lumière. La maquette PIL validée avait le même défaut, en plus petit : on l'a validée pour ses proportions, pas pour sa matière.
**Règle** : pour un décor, peu de sprites (un par NATURE de pièce : planche, montant, porte, tiroir, spot, fond, fronton), chacun réutilisé partout, qui se chevauchent de quelques pixels (la pièce du dessus recouvre la jonction), et toute la lumière (halos, ombres portées, vignettes, tranches claires) en CSS pour qu'elle suive la taille. Une maquette statique reste obligatoire (L-136) mais elle se fait en HTML/CSS statique capturé par Playwright, pas en PIL : c'est la matière qu'on valide, pas seulement les positions.

### L-138 – Un décor ne se rend pas responsive pièce par pièce : on le dessine à taille fixe et on met la scène entière à l'échelle
**Constat** : quatre versions de l'armoire (v2 à v5) ont été rejetées pour la même famille de défauts — planches d'épaisseurs incohérentes, raccords qui ne tombent pas juste, proportions différentes d'un écran à l'autre, meuble « tordu ». À chaque fois le correctif tenté portait sur les IMAGES (redécouper plus fin, regénérer le kit, harmoniser le bois), et à chaque fois le défaut revenait.
**Cause** : ce n'était pas la découpe, c'était l'architecture. `armoire.js` recalculait à chaque resize un pixel-par-unité, un nombre de rangées, un ratio d'étirement par bande, et posait la hauteur de chaque pièce en style inline. Chaque morceau était rendu responsive INDÉPENDAMMENT : rien ne garantissait qu'ils restent d'accord entre eux.
**Règle** : un décor se dessine une seule fois dans un repère de design fixe (ici 911 × 1480), tout y est positionné en pourcentage de ce repère, et l'écran ne fait varier qu'UNE chose — l'échelle globale de la scène (`width: min(100vw, 100svh * ratio)` + `aspect-ratio`). Les tailles qui ne peuvent pas être en pourcentage s'expriment en fraction de cette largeur. Zéro handler de resize. Et le test qui protège la règle ne mesure pas des pixels mais des FRACTIONS : chaque élément en proportion de la scène, comparé entre le plus petit et le plus grand viewport. Corollaire de découpe : moins de sprites vaut mieux que plus — la carcasse entière en un morceau ne peut pas avoir de raccord visible.

### L-139 – Une `url()` posée dans une propriété personnalisée est résolue depuis la feuille de style, pas depuis le document
**Constat** : les quatre vantaux de l'armoire étaient invisibles au premier rendu. Le DOM était correct, les éléments positionnés, la rotation appliquée, aucune erreur JS. Le JS posait `el.style.setProperty('--feuille', 'url("img/armoire/v6/porte-haut.webp")')` et le CSS faisait `background-image: var(--feuille)`.
**Cause** : le navigateur a résolu le chemin relatif depuis `css/armoire.css`, pas depuis `index.html` — il a demandé `site/css/img/armoire/v6/porte-haut.webp`, 404. Un fond CSS manquant ne déclenche ni `onerror` ni trace dans le DOM : à l'œil, c'est simplement du vide.
**Règle** : l'URL d'une image de fond vit dans le CSS, jamais passée depuis le JS — une classe par variante suffit. Et tout spec qui vérifie « les images sont chargées » doit RECHARGER les fonds CSS pour de vrai (`new Image().src = getComputedStyle(el).backgroundImage`), parce que `img.complete` ne couvre que les balises `<img>`.

### L-140 – Un plancher en PIXELS sur un élément placé en POURCENTAGE détruit le repère proportionnel
**Constat** : l'armoire v6 était construite dans un repère fixe, tout en pourcentage — et le rendu à 360 px paraissait quand même entassé, les objets flottants, les cases se marchant dessus. Les tests étaient pourtant verts : ils vérifiaient « chaque case ≥ 96 × 96 ».
**Cause** : c'est le test lui-même qui cassait le rendu. Pour le satisfaire, les cases portaient `min-width:96px; min-height:96px`. Or à 360 px une colonne du meuble fait 72 px et une case de niche 54 px : chaque case se gonflait à 96 et débordait sur ses voisines. Le plancher tactile, exprimé dans une unité que le repère ne connaît pas, écrasait le repère.
**Règle** : dans une scène à échelle unique, la géométrie visuelle n'accepte AUCUNE contrainte en pixels. Le confort tactile se règle par un calque dédié (`.tap`), enfant du bouton donc cliquable, dimensionné en unités de la scène avec un plancher de 48 px — et c'est LUI que le spec mesure. Corollaire de méthode : quand un test vert coexiste avec un rendu qu'on juge mauvais, suspecter le test avant les assets. Ici la correction du test (mesurer la zone tactile réelle, pas la boîte du bouton) ET celle du rendu étaient la même correction.

### L-141 – Une largeur apparente donne |cos|, jamais l'angle
**Constat** : les vantaux de l'armoire, ouverts, avaient l'air inversés et pas naturels. L'angle venait pourtant d'une mesure sur la référence — le vantail ouvert y fait 43,5 % de sa largeur fermée, donc |cos| = 0,435, donc 116°. Le raisonnement était faux à moitié : 0,435 admet 64° ET 116°, et au-delà de 90° une texture 2D montre son DOS.
**Règle** : une largeur apparente donne |cos|, jamais l'angle — il faut une seconde information (de quel côté part le vantail) pour lever l'ambiguïté. Et pour une rotation 3D de sprite plat, rester sous 90° n'est pas une préférence, c'est une contrainte : passé 90° on affiche le verso. Quand l'angle ainsi contraint ne dégage pas assez l'ouverture, ce n'est pas l'angle qu'il faut pousser mais la CHARNIÈRE qu'il faut déplacer (ici sur le montant extérieur, `transform-origin` hors de la boîte) — et le vérifier par une mesure dans le spec, pas à l'œil : l'angle et la charnière se compensent, on ne devine pas le résultat.

### L-142 – Un anti-farm calé sur la maîtrise punit exactement l'enfant qui réussit
**Constat** : Papa Yann joue 5-6 parties de calcul avec Max, très bonnes parties, et aucun œuf ni objet n'est gagné. Le réflexe était de chercher une panne du process de récompense. Il n'y en avait aucune : chaîne vérifiée de bout en bout sur profil neuf (gain accordé, théâtre de l'œuf, bouton « Au nid ! », badge armoire à 1, zéro erreur JS).
**Cause** : la garde anti-farm de `collection.js` coupe tout gain dès que le jeu atteint 3 étoiles, et 3 étoiles = 3 parties sans faute. Un enfant qui enchaîne les sans-faute sur son jeu préféré passe donc en zone morte à la 3e partie — reproduit : parties 1-2 œuf, parties 3 à 6 AUCUN gain. La règle visait le farm mécanique ; elle frappe d'abord la maîtrise réelle.
**Règle** : une règle anti-abus se valide sur le parcours de l'enfant le plus FORT, pas seulement sur celui qui triche — sinon le meilleur joueur est celui qu'on prive. Et quand un gain est refusé, le refus doit se voir à 4 ans (une icône, un état) : ici l'explication existait en trois phrases cursives illisibles pour Max, donc invisible pour lui ET pour le parent qui ne lit pas l'écran de fin. Corollaire : « le process ne marche plus » remonté par Papa Yann peut désigner une règle qui marche trop bien, pas un bug — le reproduire chiffré avant de toucher au code.

### L-143 – Un skin qui sort en silence laisse un moteur tourner à vide
**Constat** : sur les jeux de calcul, les œufs gagnés naissaient sans couleur de famille (`famille:"_sans"`), alors que sur mj-24 ils sortaient correctement teintés (`famille:"pterosaures"`). Aucune erreur, aucun 404 bloquant, tests verts.
**Cause** : `collection-dinos.js` (le skin qui donne familles et couleurs au moteur neutre) commence par un `return` muet si `DINOS` n'est pas chargé — et `mj-shell.js` ne charge jamais `dinos-data.js`. Seuls les 8 jeux qui incluent `dinos-data.js` à la main avaient des œufs colorés. Le moteur tournait, produisait des œufs, mais gris.
**Règle** : un garde de dépendance qui sort en silence doit au minimum laisser une trace (`console.warn`) — sinon la fonctionnalité dégrade sans que rien ne le signale, et le symptôme apparaît des mois plus tard côté utilisateur. Et une dépendance dont dépend une récompense se charge dans le shell commun, pas jeu par jeu.

### L-144 – Dans un kit, la carcasse définit l'ouverture ; deux sources de mesure ne se mélangent jamais
**Constat** : l'armoire v7 (HO-MJ-20) a demandé trois itérations pour un meuble vide. Itération 1 : les portes ouvertes posées À L'INTÉRIEUR du corps (miroir inversé, charnière au bord du vantail) et une bande de fond sombre entre chaque vantail fermé et le côté du meuble. Itération 2 : l'« ouverture » mesurée par luminance était le panneau de fond au bout de la perspective (138→832 px), pas l'ouverture AVANT du cadre (85→912) — et les y des planches, gardés de la référence, tombaient sur une carcasse qui n'a pas ses proportions : la boîte des tiroirs faisait 0,235 % de haut, invisibles, avec un spec vert.
**Cause** : (1) une carcasse GPT a un intérieur en perspective (plafond, parois, plancher) — le seuil de luminance trouve le fond, pas le cadre ; (2) l'affine qui fait coïncider les boîtes de CORPS de deux images ne fait pas coïncider leurs détails intérieurs ; poser des y venus de l'image A sur la carcasse de l'image B produit des pièces mathématiquement placées et visuellement fausses ; (3) le brief disait « charnière sur le montant à 11,3 % » et « vantail dans [0 ; 13,5] », incompatibles avec 13,6 % de large — un brief qui contient sa propre contradiction fait choisir l'exécutant au hasard.
**Règle** : dans un kit, UNE seule pièce porte la géométrie — la carcasse — et on mesure son ouverture AVANT (bord intérieur des faces avant des montants et traverses, vérifié en superposant une ligne sur l'image). Tout le reste s'exprime en FRACTIONS de cette ouverture (zones, planches, montants, tiroirs, spots), jamais en % venus d'une autre image. L'épaisseur d'une pièce répétée est une donnée de config, pas le ratio de son sprite (la planche GPT est une dalle vue de dessus : 6,3 % à cette largeur, la référence en fait 2). Et le juge relit les planches [référence | rendu] côte à côte : trois défauts sur quatre étaient invisibles au spec et évidents à l'œil.

### L-145 – Un kit de pièces fourni ne dispense pas de L-136 : le résultat validé est la seule source de découpe
**Constat** : Papa Yann a fait générer par ChatGPT un kit de 8 pièces (carcasse vide, planche, montant, portes, tiroir, spot, halo) et a demandé l'armoire recomposée avec. Trois itérations plus tard (HO-MJ-20 v7, spec vert, planches de comparaison relues), il a listé six défauts en une phrase — lumière, portes, charnières, profondeur, croisements planche/montant, tiroirs — et demandé « à quel moment tu trouves que tu as fait le même job ». Il avait raison : le rendu n'était pas la première image, et je le voyais aussi.
**Cause** : (1) j'ai traité le kit fourni comme une consigne d'entrée (« recompose avec ces pièces ») alors que L-136 dit déjà que toute tuile d'un même meuble vient d'UNE image source — un kit de pièces générées séparément a autant de points de vue et de lumières que de pièces, aucune pose ne les fait tenir ensemble ; (2) j'ai jugé « proche » sur des planches de comparaison en cherchant ce qui allait, au lieu de lister ce qui n'allait pas — Papa Yann l'a fait en dix secondes ; (3) le résultat voulu existait déjà (`ref-ouverte.png`), et la v6 en tirait déjà un shell fidèle : la seule chose à faire était de découper CE fichier en pièces (avec inpainting de la carcasse), pas d'assembler autre chose.
**Règle** : quand le résultat visuel voulu existe en image, le kit se DÉCOUPE dedans (`tools/armoire-v8.py`), même si l'utilisateur a fourni des pièces à côté — les pièces fournies servent au mieux de référence de matière. Et avant de rendre la main sur un visuel, écrire la liste de ce qui DIFFÈRE de la cible (pas de ce qui ressemble) ; si la liste n'est pas vide, on n'a pas fini. Un spec vert ne dit rien du rendu (L-140 déjà) : c'est la planche [référence | rendu] relue défaut par défaut qui juge.

### L-146 – Un sprite régénéré sous le même nom est un sprite pas livré ; et deux rendus GPT ne partagent pas leurs charnières
**Constat** : Papa Yann voyait les vantaux fermés SANS charnières dans un navigateur et AVEC dans un autre ; il voyait aussi les charnières sauter de hauteur à l'ouverture, et le bas du vantail ouvert tronqué alors que je venais de « corriger » la troncature.
**Cause** : (1) `porte-haut.webp` avait changé de contenu sans changer de nom : cache navigateur (et service worker de l'accueil sur la même origine) ; un fond CSS n'a même pas de mécanisme pour le dire. (2) Les charnières de `ref-fermee.png` et de `ref-ouverte.png` ne sont pas à la même hauteur (7 à 31 px à l'échelle) — deux images générées séparément ne partagent que leurs grandes lignes, jamais leurs détails. (3) J'avais mesuré le bas du vantail sur deux colonnes (x=230, 300) ; son bord extérieur, en perspective, descend 40 px plus bas à x=50.
**Règle** : toute image générée par script porte une empreinte dans son URL (`?v=sha1`), servie par le fichier généré, et le spec l'exige — sinon une correction peut être invisible chez l'utilisateur et on débat d'un rendu qu'il ne voit pas. Un bord se mesure sur TOUTES les colonnes de la pièce (min/max de l'alpha), pas sur deux. Et quand deux états d'un même objet viennent de deux images, aligner leurs points d'attache (ici les charnières) par un remappage mesuré, au lieu d'espérer que le fondu le cache.

### L-147 – Une spec qui s'arrête à la 1ʳᵉ manche est un vert trompeur ; un automate sans timeout pend pour toujours
**Constat** : recette complète du 2026-09-19 : mj-13a et mj-13c passent `npm test` mais plantent à la 8ᵉ manche (`#app` absent, `mj-golden.js` fait `innerHTML` sur `null`) — aucune étoile, aucun œuf, pas de « suite ». Les 2 specs vérifient une manche puis s'arrêtent. Même session : un agent de lot a attendu 21 h un sélecteur qui n'apparaissait jamais (mj-57 EN) faute de timeout dur.
**Cause** : (1) le harnais prouve qu'une partie DÉMARRE, pas qu'elle FINIT ; l'écran de fin (golden) est pourtant la seule chose que Max attend. (2) `waitForSelector` sans timeout + boucle « tant que pas gagné » = attente infinie.
**Règle** : toute spec `mj-XX.spec.mjs` va jusqu'à l'écran de fin golden et vérifie étoile + œuf sauvegardés (même via le hook `__mjTest`) ; tout script Playwright de recette a un timeout dur par jeu×langue (≤ 90 s) et par attente (≤ 10 s) — un jeu qui ne finit pas est un FAIL, pas une attente.


### L-148 – Une coquille servie cache-first montre l'ANCIENNE version à la visite qui découvre la nouvelle
**Constat** : 2026-09-28, Papa Yann ouvre l'accueil après la bascule en armoire v8 (commit 49395157) et voit l'armoire v6 rejetée (« tu m'as de nouveau niqué l'armoire »). La page en ligne, capturée à neuf, était bien en v8 ; sa copie à lui venait du cache du service worker.
**Cause** : `sw.js` sert la navigation et la coquille CACHE-FIRST. La visite qui déclenche l'installation du nouveau service worker reçoit encore l'ancienne coquille entière ; `skipWaiting` + `clients.claim` changent le contrôleur mais ne rechargent pas la page. J'avais vérifié le rendu par une capture fraîche (sans service worker), jamais le parcours de mise à jour d'un appareil qui a déjà l'ancienne version.
**Règle** : `sw-register.js` recharge la page UNE fois sur `controllerchange` quand un contrôleur existait déjà (jamais à la 1ʳᵉ installation, jamais dans un `mj-*.html` pour ne pas couper une partie). Tout changement de coquille (index, armoire, css/js précachés) se vérifie aussi en « visite 1 ancienne version → déploiement → visite 2 » (script de scénario SW), pas seulement en capture fraîche.

### L-149 – ChatGPT (UI 2026-10) a deux éditeurs dans la page, le premier est caché
**Constat** : 2026-10-09, un lot de 6 images Dino-Mix via `gpt-gen.mjs` échoue en entier : « element is not visible » sur le champ de saisie, 30 s par image, aucun prompt envoyé.
**Cause** : la page ChatGPT contient désormais deux `div[contenteditable="true"]` ; le premier est masqué, le second est le vrai composer. Le script prenait `.first()` sans filtre.
**Règle** : tout sélecteur d'un site piloté filtre sur le visible (`:visible` dans Playwright), jamais `.first()` seul. Corrigé dans `.claude/skills/dino-images-lunii/scripts/gpt-gen.mjs` ; les autres scripts batch qui visent le composer sont à vérifier au prochain usage. Diagnostic en une commande : lister les éditeurs avec leur visibilité avant de conclure à un problème de login ou de quota.

### L-150 – Un prompt d'image qui nomme l'animal sans nommer ses traits rend un personnage générique
**Constat** : 2026-10-09, Dino-Mix. Premiers prompts « tête de Spinosaure, museau de crocodile façon Baryonyx » : ChatGPT rend un dino chibi lambda au museau rond. Papa Yann : « pas dino lambda avec un pseudo bec de canard ». Avant cela, des têtes en gros plan jugées « trop stylisées » face aux petits chibis entiers de la référence.
**Cause** : en style mignon, le générateur arrondit tout ce qu'on ne décrit pas ; le nom d'une espèce ne suffit pas à garder ses signes. Et changer de cadrage (gros plan au lieu du personnage entier) change le style.
**Règle** : un prompt de personnage nomme les traits qui font reconnaître l'animal (pour un crocodile : museau plat plus long que le crâne, mâchoire en S, dents visibles en haut et en bas, yeux et narines en bosse, plaques). Il garde le cadrage de la référence validée (planche de personnages entiers) et se lance dans la conversation où le style est né.
**Complément (même jour)** : relancer une correction dans la conversation qui a produit la mauvaise tête redonne la même tête, même avec une photo jointe. Pour une espèce précise : conversation neuve, planche de référence du style ET photo de l'espèce jointes (`gpt-gen.mjs --new --ref style.png,espece.jpg`), et le prompt dit quelle image donne quoi.
**Complément (2026-10-10)** : PY trouve les planches de 20 « trop élancées, pas mignonnes ». La planche de référence elle-même dérivait déjà vers trois têtes de haut ; les vrais modèles sont les petits dinos de la scène du pont : tête ronde aussi grosse que le corps (deux têtes de haut), corps en haricot, pattes très courtes. Une référence de style se choisit sur l'image que PY a aimée, recadrée et agrandie, et le prompt chiffre la proportion (« deux têtes de haut »).

### L-151 – Joindre une image à ChatGPT par script (UI 2026-10) : quatre pièges
**Constat** : 2026-10-10, sept générations Dino-Mix perdues ou fausses : ChatGPT répond « joins les images », le script attend 5 min, ou il récupère la photo de référence au lieu de l'image générée.
**Cause** : (1) le raccourci « nouveau chat » ouvre le mode « Work », pas « Chat » ; (2) les `input[type=file]` cachés ne joignent rien de façon fiable ; (3) les pièces jointes d'un brouillon survivent au nouveau chat et la vignette est un `data:` pleine taille, invisible à un filtre « petite image » ; (4) après l'envoi, les images jointes réapparaissent en grand dans le message et passent pour une image générée.
**Règle** (appliquée dans `.claude/skills/dino-images-lunii/scripts/gpt-gen.mjs --ref`) : repasser en mode « Chat » ; joindre par le menu « + » puis « Ajouter des photos et fichiers » avec l'événement `filechooser` ; compter les pièces jointes par leurs boutons « Supprimer <fichier> » et vider le brouillon avant ; ignorer les images apparues dans les 8 s après l'envoi. Et toujours ouvrir l'image récupérée avant de la livrer : un fichier écrit ne prouve pas que c'est la bonne image.
**Complément (2026-10-11)** : deux pièges de plus. (5) Une invitation « Autoriser ChatGPT à utiliser Gmail ? » recouvre le champ de saisie : le script clique toujours « Pas maintenant », jamais « Connecter ». (6) `connectOverCDP` peut rester bloqué alors que Brave répond : deux onglets Google vides du profil de pilotage (avec leur iframe de cookies) en étaient la cause ; les fermer par `http://127.0.0.1:9222/json/close/<id>` a débloqué la connexion. Diagnostic sans Playwright : capture de l'onglet par le websocket CDP brut.

### L-152 – Personnages modulaires : une seule échelle, et l'accessoire remplace la pièce au lieu de s'y coller
**Constat** : 2026-10-11, Dino-Mix v3. Papa Yann : « avant les accessoires étaient les pieds, là les pieds sont à côté ou en dessous, l'animation est moins bonne » et « le corps grossit ou rapetisse selon le dino ».
**Cause** : (1) chaque sprite était mis à la même hauteur TOTALE, donc une grande crête ou un long cou rapetissait le corps ; (2) les baskets étaient posées par-dessus des pieds nus dessinés, avec l'ombre beige collée au personnage ; (3) le dino entier était un seul bloc, donc aucune jambe ne bougeait (les v1/v2, dessinées en pièces, animaient les jambes).
**Règle** : des sprites issus d'une même planche gardent l'échelle de la planche (un seul facteur pour tous). Une pièce interchangeable REMPLACE la partie du dessin (on coupe le sprite et on redessine la partie), elle ne s'y superpose jamais. Ce qui doit bouger est une pièce séparée, avec sa couleur lue sur le sprite recoloré.
**Complément (2026-10-12)** : même avec de vraies jambes, PY trouve la v4 moins vivante que les v1/v2 dessinées en code. Ce qui faisait la vie : plusieurs parties qui bougent chacune à son rythme (queue, tête, yeux, bassin qui descend avec le pas). Sur un sprite unique, on l'obtient en le découpant en secteurs autour de chaque articulation (la pièce tournée est élargie de quelques degrés pour couvrir la jointure), et en dessinant le clignement sur l'œil repéré à la fabrication.
**Complément L-152 (2026-10-12)** : des jambes redessinées en code (couleur échantillonnée, contour tracé) et un ventre recousu à plat se voient : PY y lit « un bloc net, pas fluide, qui ne fait pas partie du corps ». Ce qui marche : découper les VRAIES jambes dans le dessin (avec quelques rangées de cuisse au-dessus de l'entrejambe), les recolorer comme le corps et les faire pivoter DERRIÈRE le corps, dont le ventre dessiné cache la jointure. On ne redessine en code que ce qui n'existe pas dans le dessin (flamme, hélice).

### L-153 – Vérifier une animation sur le cycle entier, image par image, et sur plusieurs personnages
**Constat** : 2026-10-12, Dino-Mix v7. Papa Yann voit des défauts que mes captures (3 instants, un seul dino) ne montraient pas : blanc entre les roues du skate, cuisses avec du ventre crème, pied dessiné sous la chaussure, bout blanc sur la queue ; et demande « tu peux visualiser tous les mouvements et pas juste 3 ? ».
**Cause** : trois captures au hasard d'une boucle tombent sur les poses neutres ; les défauts de découpe n'apparaissent qu'aux angles extrêmes ou sur certaines combinaisons (le raptor « plumes » perdait son ventre : le suivi des jambes remontait dans les plumes des bras).
**Règle** : toute animation se vérifie sur une planche « toutes les poses » (chaque allure, N images réparties sur le cycle, rendues par les fonctions de la page elle-même) pour au moins trois personnages différents, et cette planche est livrée avec la page. Outil : `frames.mjs` du jour (page qui expose `__dinoMix.draw` et `__dinoMix.pose`), et la section « Toutes les poses » de `site/dev-dino-mix.html`.
**Complément L-152 (2026-10-14)** : retirer les jambes en effaçant toute la BANDE sous l'entrejambe, sur toute la largeur, emporte aussi le bas de la queue et l'arrondi du ventre (PY : « il n'y a pas de bas du corps »). On n'efface que la boîte de chaque jambe, puis l'ombre au sol et les îlots détachés. Et une monture (roche, nuage) remplace les jambes au lieu de les recouvrir, à une hauteur calée sur le corps de chaque personnage, pas sur une valeur fixe.

### L-154 – ChatGPT pour MaxPlay : toujours dans le projet « Dinosaure », jamais dans l'historique général
**Constat** : 2026-10-16, Papa Yann : « il faut être dans le projet DINOSAURE dans GPT ! ne pollue pas ! ». Les générations Dino-Mix ouvraient des chats hors projet (raccourci « nouveau chat »).
**Règle** : `gpt-gen.mjs --new` ouvre désormais la page du projet `g-p-6a2c67ebc22c8191971eecf695ec5fec-dinosaure/project` et y crée le chat. Ne jamais créer de conversation hors projet pour MaxPlay.

### L-155 – Quand on tourne en rond sur un rendu, demander un œil extérieur et changer de méthode, pas de réglage
**Constat** : 2026-10-16, après neuf versions de jambes découpées dans un dessin figé, PY : « comment faire pour que tu voies que ça ne va pas ? ». La critique demandée à ChatGPT (`inbox/_traite/2026-10-09-dino-mix/kit/critique-gpt.txt`) nomme le défaut de méthode en une page : cuisses qui commencent trop bas avec leur contour visible, pivot au pied au lieu de la hanche.
**Règle** : après deux retours « toujours pas » sur le même défaut visuel, arrêter les réglages ; faire critiquer la planche de poses par un autre modèle, et refaire la matière à la source (ici : corps au ventre fermé sans pattes + jambes dessinées en pièces qui entrent de 20 à 30 % sous le ventre, jambes derrière le corps).

### L-156 – Un prototype n'existe que s'il se reconstruit depuis le dépôt
**Constat** : 2026-10-25, au moment de clore la session Dino-Mix, l'inventaire montre que les pièces découpées dont dépendait le prototype ne vivaient que dans le dossier temporaire de session (scratchpad), et que 86 Mo d'essais (183 fichiers non suivis) traînaient dans `site/` et l'inbox. Fermer le chat aurait perdu le seul chemin pour refaire la page.
**Règle** : tout ce qu'un outil lit vit dans le dépôt, à côté de lui (ici `studio/minijeux/dino-mix/` : sources, pieces, build, gabarit, contrôles), et on le prouve en reconstruisant la page à partir du dépôt seul. Les essais intermédiaires ne s'entassent pas dans `site/` (dossier déployé) : une page de test vit dans l'atelier et part à la fin du chantier. Un outil ne réécrit jamais ses entrées (le nettoyage se fait en mémoire).

### L-157 – Donner du caractère à une tête de dino : par la forme, jamais par les yeux
**Constat** : 2026-10-27, PY trouve le Carnotaure « trop mignon et rond » et demande du charisme. Le prompt « confiant, petit dur » rend un sourcil lourd et une paupière mi-close : PY répond « il ne peut pas avoir un air démoniaque, il garde la même tête, yeux et compagnie, que les autres ».
**Règle** : dans Dinomino le visage (œil, reflet, joue, sourire) est commun à tous ; le prompt le demande explicitement (« EXACTLY the same face as sheet 1 ») et ne fait varier que la forme du crâne, de la mâchoire et des ornements (D-034).

### L-158 – Un corps se distingue par sa silhouette entière, pas par un ornement collé
**Constat** : 2026-10-28, cinq pièces de dos (voile, plaques, armure, plumes, bosses) posées sur le même corps en haricot pour les 8 dinos. PY : « rien ne va, tout est trop haut et pas distinctif ». Les ornements s'empilaient sur l'épaule, au-dessus d'un corps identique, et ressemblaient à des ailes ou à des cheveux.
**Cause** : on a choisi la découpe qui arrangeait le moteur (une pièce de plus, comme les jambes) au lieu de ce qui se voit : à 4 ans, on reconnaît une espèce à sa silhouette (longueur de queue, dos bombé, carapace), pas à un accessoire posé dessus.
**Règle** : faire dessiner le corps entier de chaque espèce, dos et queue intégrés et bas le long de la colonne, puis adapter le moteur (ventre repéré sous l'œil, taille des objets sur une unité commune, balancement réduit pour les longues queues). Montrer la planche de silhouettes à PY AVANT de brancher quoi que ce soit.

### L-159 – Une pièce se coupe à son articulation, pas par une forme fixe
**Constat** : 2026-10-29, têtes échangées avec un secteur d'angle fixe autour du cou, le même pour les 8 dessins. PY : « rien n'est raccord ». La coupe traversait le dos en diagonale : plaques et carapace tranchées, contour du dos et du ventre interrompu, bras fantôme sous le menton.
**Cause** : une découpe géométrique commune posée sur des dessins qui n'ont pas de gabarit commun ; elle tombe là où les dessins diffèrent le plus (épaule, poitrail) au lieu de l'articulation.
**Règle** : couper chaque dessin à son articulation, réglée dessin par dessin (nuque, gorge, arrière de la tête quand un ornement le chevauche), décalée hors du trait de contour ; la pièce posée recouvre la coupe par une languette fondue, limitée à la silhouette de l'autre pièce. Contrôler AVANT de regarder les mélanges : planche `cou.py` (corps sans tête et tête seule, aucun bout de trait isolé).

### L-160 – Ce qu'une pièce cachait n'a jamais été dessiné : le refermer, puis regarder chaque mélange en grand
**Constat** : 2026-10-29, après la coupe au cou (L-159), annoncé « 64 mélanges vérifiés ». PY : « t'as testé les combinaisons ? rien ne va ». En grand : carapace tranchée net derrière un cou fin, poitrail de l'autre dino en languette, voile clair, et même une raie sur l'Ankylosaure non mélangé.
**Cause** : retirer une tête découvre une zone que l'illustrateur n'a jamais peinte ; un trait ou un fondu posé dessus ne la remplace pas. Et la vérification s'est faite sur des vignettes de 200 px, où ces défauts disparaissent.
**Règle** : une pièce retirée laisse une forme fermée et cernée (ici l'épaule de `shoulder_trunk`), jamais un bord coupé. Avant de dire « vérifié » : chaque mélange regardé à 360 px de haut au moins, et le dino non mélangé comparé à son dessin d'origine.


### L-161 – Des pièces sans raccord commun ne s'emboîtent pas : changer de méthode, pas de rustine
**Constat** : 2026-10-30, après L-159 et L-160, PY : « les largeurs de cou et de corps sont différentes, ça ne marche pas », dix messages d'essais. Chaque dessin a son cou à lui (fin chez le Raptor, large chez l'Ankylosaure, haut chez le Stégosaure) ; aucune coupe, épaule ou fondu ne rend deux largeurs égales.
**Cause** : les dessins n'ont pas été faits pour s'emboîter. Façon Zoombinis, les pièces partagent un raccord identique dessiné d'avance. Ici on a cherché à le fabriquer après coup par calcul, et on a jugé chaque rustine sur sa propre réussite au lieu du défaut d'origine.
**Règle** : un jeu de pièces interchangeables exige un raccord commun (même largeur, même angle, même place), dessiné dans le gabarit, ou une pièce qui couvre la jonction (col, foulard). Tester d'abord la paire extrême (cou le plus fin sur le corps le plus large). Deux rustines ratées sur le même symptôme : s'arrêter et changer de méthode avec PY.

### L-162 – Une case posée avec des chiffres « tunés à la main » ne tombe ni entre les cloisons ni entre les planches (2026-10-30)
Symptôme : PY sur P30 Pro, « les planches ne sont plus bonnes, superpositions chelou du bois, lumières mal positionnées, objets mal centrés ou flottants ». Cause : le lot HO-MJ-23 (2026-09-28) avait posé les cases avec des centres de colonnes (28,58/49,75/70,92 %) et des hauteurs (ROWS_H) choisis à la main, alors que les cloisons sont à 36,4 et 63,5 % et que l'écart entre planches n'a pas ces hauteurs. Les objets étaient décentrés, l'ampoule « en haut de la case » tombait sur l'étagère du dessus, et les cloisons, posées au-dessus des planches (z-index 39), recouvraient le bois. La recette du 28/09 n'a jamais été faite sur le téléphone, et les captures n'avaient pas été zoomées.
Règle : une case de meuble est un COMPARTIMENT, calculé depuis les pièces du kit (planche du dessus ou plafond mesuré, planche du dessous, cloisons). Jamais un centre ni une hauteur recopiés (même cause que L-138). Une cloison passe derrière les étagères, comme sur `docs/refs/armoire/ref-casiers-12.png`. Avant de livrer, zoomer la capture à 360 px sur une rangée et la comparer à la référence.
Porte : `buildRows`/`buildCols` dans `site/js/armoire.js` ; captures zoomées 360 × 780 et 320 × 568 ; `armoire.spec.mjs`, `armoire-cases.spec.mjs` et `armoire-meuble.spec.mjs` verts.

### L-163 – Un trait de caractère se dessine simple, il ne s'obtient pas en déformant une pièce
**Constat** : 2026-10-31, sur le corps commun (L-161), queues allongées en étirant celle du Tricératops et carapace plaquée sur le dos. PY : « queues grosses et moches », « terrible cette boule dans le dos ».
**Cause** : étirer garde l'épaisseur et le volume de la pièce d'origine (une queue de Tricératops longue reste une queue de Tricératops) ; une pièce posée sur le dos se lit comme un objet à part, pas comme la peau de la bête.
**Règle** : pour distinguer une espèce sur le corps commun, dessiner un signe simple aux couleurs du corps (queue-fouet fine, rayures, bosses semées partout) plutôt qu'étirer ou plaquer une pièce. Demander à PY comment l'espèce est représentée d'habitude (« le Parasaurolophus a souvent des rayures »).

### L-164 – Un sprite découpé dans une référence porte ses voisins : le mesurer avant de le poser
**Constat** : 2026-11-01, sur P30 (PY) : cloisons au contact raté sous et sur les étagères, tiroir de droite tronqué, tiroir tiré « pas propre », ronds sombres au plafond. Le calage du 2026-10-30 alignait les boîtes du kit, pas leur contenu.
**Cause** : chaque planche du kit embarque des bandes d'ombre autour de son chant ; le tiroir est rogné à droite par le montant de la référence et embarque un bout de cadre à gauche ; le patch rond du plafond couvrait la douille peinte mais pas son cône de lumière. Poser la boîte entière, c'est poser aussi ce qu'il y avait autour dans la référence.
**Règle** : avant de caler une pièce sur une autre, mesurer ce que le sprite contient vraiment (chant clair, bois de la façade, axe de la poignée) et générer la mesure (tools/armoire-retouches.py), jamais la deviner. Regarder chaque raccord en gros plan (DPR 4-5), état ouvert ET tiré compris.

### L-165 – Celui qui fabrique ne valide pas : relecture par un autre œil, et des pièces faites par l'outil de dessin
**Constat** : 2026-11-01, PY sur téléphone : queue du Diplodocus « horrible », double voile, plaques du Stégosaure, massue tronquée, toutes les têtes trop en arrière. Tout avait été annoncé « vérifié en grand ». Cinq tours de suite sur Dinomino, chaque fois des défauts visibles au premier regard.
**Cause** : le code redessinait lui-même les pixels (queue étirée puis tracée, bosses dessinées, ornements recouchés) au lieu de faire dessiner les pièces ; et celui qui les fabriquait jugeait son propre rendu, avec indulgence (« acceptable », « discret »). Les têtes posées nuque sur nuque reculaient derrière la nuque du Tricératops : personne n'a comparé à un dino dessiné entier.
**Règle** : une pièce de dessin se fait dessiner (ChatGPT, projet « Dinosaure »), jamais fabriquer au pixel par le code. Pièces en lego, raccords fixes (cou, queue), une espèce à la fois, la base d'abord. Chaque planche passe par un relecteur visuel indépendant (agent visual-reviewer, image de référence à l'appui) avant d'être montrée à PY ; un seul défaut visible = pas fini.

### L-166 – Un lego ChatGPT se recale, il ne se retouche pas : trois pièges payés
**Constat** : 2026-11-03, Dinomino refait en pièces ChatGPT. Trois défauts vus sur les planches avant PY : le bas du cou de la tête seule passait par-dessus le poitrail et coupait le bras ; la queue qui balance dédoublait les plaques du Stégosaure ; le Raptor est revenu sur SON corps d'origine (petit), pas sur le corps de base, et la demande suivante est partie pendant que l'image se dessinait encore.
**Cause** : (1) pour être « seule », ChatGPT referme le cou par un trait qui n'existe pas sur le dino entier ; (2) une pièce tournée en secteur tranche tout ce qui chevauche la jointure ; (3) avec deux images jointes, ChatGPT peut prendre le corps de la mauvaise, et le script prend une image encore floue pour finie.
**Règle** : (1) garder de la tête seule ce que le dessin entier montre (pixels qui concordent, à 3 px près) ; (2) faire fléchir une queue ornée, jamais tourner un secteur ; (3) écrire « le corps est celui de l'image 1, PAS de l'image 2 », ouvrir chaque dessin avant de l'assembler, et attendre la fin du rendu entre deux demandes.

### L-167 – ChatGPT ne garde pas un corps : ce qui doit être commun se partage par construction
**Constat** : 2026-11-04 et 05, PY : têtes de tailles disproportionnées (Tricératops énorme, Spinosaure petit), puis « des corps pas à la même place », mains toutes différentes. Chaque prompt disait pourtant « garde EXACTEMENT le corps de l'image 1 ».
**Cause** : à chaque espèce ChatGPT redessine tout : la tête à sa guise, l'épaule déplacée de 10 à 20 px, un bras neuf. Le recalage par le ventre aligne les ventres, pas les épaules ni les visages.
**Règle** : ce qui doit être identique pour tous (tronc, épaule, bras, échelle du visage) est UNE pièce partagée ou une mesure imposée par le code (même rayon d'œil, épaule du tronc), jamais une consigne au dessinateur. Le dessin de l'espèce ne fournit que ce qui la distingue.

### L-168 – Une épaisseur de trait se mesure à l'aire, pas aux colonnes
**Constat** : 2026-11-04, jambes réencrées au « trait du corps » : contour deux fois trop épais (7 px au lieu de 4,8), vu au zoom.
**Cause** : la mesure comptait les pixels sombres consécutifs par colonne ; un trait pris en biais paraît bien plus épais qu'il n'est.
**Règle** : épaisseur = aire des pixels sombres près du bord / longueur du bord (`build.py`, `body_line`), et toujours comparer en gros plan corps et pièce réencrée côte à côte.

### L-169 – Le trait de référence est celui que l'œil compare, et une petite pièce se dimensionne à son trait
**Constat** : 2026-11-08, PY : « les traits gras ne rendent pas bien, et c'est pas mis partout… les têtes sont sans » et « les bras semblent démembrés ». Corps 4,9 px de trait, têtes 3,7 px ; jambes et bras réencrés à 4,9 ; le bras faisait 25 px de large, trait compris.
**Cause** : la référence de trait était prise sur le corps, la pièce la plus grasse, alors que les têtes (réduites au même rayon d'œil) avaient maigri ; et le bras était taillé au bras d'origine du dessin sans regarder ce que son trait laissait de vert.
**Règle** : un trait commun se prend sur la pièce la plus fine que l'œil voit à côté (ici la médiane des têtes) et les autres s'y ramènent (`build.py`, `thin`, `ink`). Une pièce rapportée se dimensionne pour que son trait reste une bordure : regarder en gros plan, et monter la taille (`ARM_K`) jusqu'à ce que la couleur domine.

### L-170 – Un bras rapporté ne remplace pas un bras dessiné dans le corps
**Constat** : 2026-11-08, PY : « les bras c'est toujours une catastrophe… ils étaient bien il y a 10-15 sessions, c'est quand on a voulu tout séparer en objets que ça ne va plus ». Bras en pièce qui tourne à l'épaule : refusé deux fois (tige collée, puis bras grossi 1,7x). Les bras validés (2026-10-28) étaient dessinés par ChatGPT dans le corps, une pose par allure (`surf`, `up`, `vol`).
**Cause** : un bras posé sur le corps n'a ni l'épaule, ni l'ombre, ni le trait ouvert qui le lient au corps ; un dessinateur les met, un calque tournant ne les a pas. La séparation servait le code (un bras, toutes les poses), pas le rendu.
**Règle** : une partie du corps qui doit paraître attachée se dessine dans le corps, une pose par geste ; on ne sépare en pièce que ce qui se détache vraiment (objets, jambes sous le ventre). Avant de remplacer un rendu validé par une mécanique plus générique, la comparer côte à côte avec la version validée.

### L-171 – Une suite de prompts ChatGPT vise l'adresse du chat, jamais « l'onglet courant »
**Constat** : 2026-11-09, génération Dinomino en trois étapes par espèce (`gpt-gen.mjs`) : l'étape 1 n'est pas partie (prompt resté dans le champ de la page projet), les étapes 2 et 3 sont parties quand même, dans le premier onglet ChatGPT de Brave, et ont rapporté des paléo-arts d'une autre conversation (une autre session travaillait sur l'encyclopédie dans le même Brave).
**Cause** : sans `--new` ni `--url`, `gpt-gen.mjs` prend le premier onglet chatgpt.com ; le script enchaînait les étapes sans vérifier que la précédente avait produit son image. Et Entrée ne part pas toujours tant que le téléversement de la référence traîne.
**Règle** : étape 1 avec `--new`, puis lire l'adresse de CE chat et passer `--url` aux étapes suivantes ; arrêter l'espèce dès qu'une étape n'a pas d'image. `gpt-gen.mjs` clique « Envoyer » tant que le champ n'est pas vide, et attend 8 s après `--url` (images déjà là). Regarder chaque image rapportée avant de l'installer.

### L-172 – Un déploiement raté se diagnostique dans son journal, pas dans la taille du site
**Constat** : 2026-11-25, mise en ligne du nid v5 refusée deux fois ; j'ai conclu à la limite de taille de GitHub Pages (site à 1 048 Mo) et proposé de réencoder les sons des dinos. PY a refusé. Le journal disait autre chose : envoi réussi (« successfully uploaded »), puis la publication ne trouvait pas l'envoi (« Found 0 artifact(s) »). Une mise en ligne neuve est passée sans rien changer.
**Cause** : j'ai lu le message d'erreur final et comparé deux tailles, sans lire l'étape d'envoi ligne à ligne ; une coïncidence de chiffres a fait office de preuve.
**Règle** : avant d'attribuer un échec de déploiement à une cause, lire le journal de chaque étape et citer la ligne qui la prouve. « Found 0 artifact(s) » ou « Multiple artifacts » après un envoi réussi = raté côté GitHub : relancer une exécution neuve (`gh workflow run deploy.yml`), pas `gh run rerun` (qui garde l'ancien envoi et donne « Multiple artifacts »).

### L-173 – `git commit -- chemins` enregistre le fichier de travail, pas l'index
**Constat** : 2026-11-26, deux lignes indexées à la main (`update-index --cacheinfo`) pour ne pas prendre le travail d'une autre session ; `git commit -m … -- TODO.md LESSONS.md` a quand même embarqué les leçons L-167 à L-171 de l'autre session. Rattrapé par un commit correctif avant tout envoi (le retour en arrière de branche est bloqué par `garde-git-add`).
**Cause** : avec des chemins, `git commit` prend leur contenu sur le disque et ignore ce qui a été indexé.
**Règle** : après une indexation partielle, `git commit -m …` SANS chemins, et `git show --stat HEAD` avant d'envoyer.

### L-174 – Dinomino : un rognage droit au bord d'un objet coupe la queue de tous les dinos qui dépassent
**Constat** : 2026-11-29, PY : « beaucoup de queues sont tronquées, c'est pas beau ». Dans la coquille d'œuf, la queue du Raptor, du Spinosaure, de l'Ankylosaure et du Stégosaure s'arrêtait net sur une ligne verticale. Les pièces dessinées étaient entières (vérifié par planche dessin entier / tête + corps) ; la coupe venait d'un `clip` rectangulaire posé exprès au bord gauche de la coquille, pour « qu'une longue queue ne dépasse pas en l'air derrière ».
**Cause** : on a réglé le cas d'un seul dino (la longue queue) par une coupe géométrique au lieu de donner à la queue une place dans la scène ; la planche de contrôle n'a jamais été faite pour la coquille sur les 8 corps.
**Règle** : ne jamais cacher une partie du dessin par un rognage droit hors d'un objet qui la recouvre vraiment. Toute modification d'un transport se vérifie sur `oeuf.mjs` / `combos.mjs` (8 corps + mélanges).
**Suite (même jour, PY : « t'as fait n'importe quoi le diplo et le parasaurolophus »)** : soulever la queue d'un bloc la laissait flotter à l'horizontale ; la plier en décalant des bandes du dessin l'étirait en aiguille et striait massue et pointes. Un dessin fixe ne se plie pas de 90° par le code. ChatGPT, consulté avec la planche, a proposé la bonne image (la queue repose sur le bord arrière et retombe le long de l'œuf) et l'a dessinée. Règle : quand une pose change la forme d'une partie, la faire DESSINER (pose d'espèce `<espèce>-corps-oeuf`, D-043), le code ne fait que recaler. Recaler une pose sur la bande où on la coud, jamais par le ventre (une queue qui pend devient le point le plus bas).

### L-175 – 2026-12-03 · Dinomino : recolorer un dessin aquarelle, c'est aussi ses bords et toutes ses pièces

**Constat** : PY, sur la maquette arcade en couleurs : « des traces vertes sur tous les contours, et certains bras qui
bougent sont tout verts ».
**Cause** : la teinte ne prenait que le vert franc (62-175°). Les pixels de bord, mélange de vert avec le trait brun
(olive sombre, 46-55°) ou avec le ventre crème (55-62°), restaient verts. Et les bras dessinés par-dessus la tête
(`KIT.over`, poses skate, parapluie, vol) ne figuraient pas dans la liste des pièces à teinter.
**Règle** : avant de recolorer, mesurer les teintes réellement présentes sur une pièce (histogramme des pixels non
pris) et prendre les bords de mélange. La liste des pièces à teinter se fait depuis TOUT ce que `drawDino` dessine
(tête, corps et poses, `over`, jambes, chaussées), jamais de mémoire. Contrôle : un dino recoloré en gros plan,
dans une pose à bras (skate, parapluie).

### L-176 – 2026-12-05 · Dinomino : un secret de pont tiré parmi toutes les valeurs tombe sur un seul dino
**Symptôme** : au pont des dinos, PY a cru que le jeu « interdisait juste le premier passage ». **Cause** : le
secret était tiré au hasard parmi toutes les valeurs présentes dans la troupe ; une troupe variée en a beaucoup qui
ne concernent qu'un dino, donc le plus souvent un seul dino passait en haut et la règle ne se voyait pas.
**Règle** : une règle à deviner doit concerner un groupe : tirer parmi les valeurs les plus partagées, mesurer la
répartition sur un grand nombre de tirages avant de livrer, pas seulement « aucun blocage ».

### L-177 – 2026-12-05 · Un décor « soigné, beau » se peint avec ChatGPT, pas au canvas
**Symptôme** : quatre décors du pont dessinés en code (dégradés, ronds, sinus) ; PY : « génère avec ChatGPT, c'est
quoi cette merde ». **Cause** : demande d'un rendu « beau, Ghibli, soigné » traitée avec l'outil du code, alors que
le projet a déjà une chaîne d'images ChatGPT pilotée (`gpt-gen.mjs`, Brave sur le port 9222) qui fait ce rendu.
**Règle** : pour une illustration (décor, fond, ambiance), chercher d'abord la chaîne d'images existante. Le code
dessine le plan (géométrie du jeu), ChatGPT le repeint avec ce plan en référence, puis on cale le jeu sur l'image.


### L-178
**Symptôme** : refus du pont montré par un croco qui surgit de l'eau ; PY : « un croco moche qui sort de nulle part,
c'est horrible ». **Cause** : un personnage plaqué par-dessus le décor, sans lien avec la scène, pris comme premier
gardien venu, sans proposer plusieurs pistes. **Règle** : ce qui bloque un passage fait partie du monde (le pont
lui-même, un élément du décor) et doit surprendre ; proposer plusieurs idées peintes avant d'en coder une. Original :
jamais la mécanique d'un jeu existant recopiée (la falaise allergique de Zoombinis est la référence, pas le modèle).

## L-179 — Idée pas actée = pas de code (2026-12-06)
- **Symptôme** : PY demande « un truc simple, pas méchant, ça passe pas » ; je code une barrière, je rebuild, je teste sans qu'il ait choisi. Colère : « je veux des idées, on valide le plan d'abord ».
- **Cause** : j'ai pris une description de besoin pour un feu vert.
- **Règle** : tant que PY n'a pas dit « go » sur UNE idée, on reste en texte (idées courtes, une reco). Zéro code, zéro build, zéro image générée avant validation.

## L-180 — Les tests font parler le PC tout haut (2026-12-06)
- **Symptôme** : pendant la campagne de correction de l'audit son, 8 agents lançaient les tests des jeux en parallèle ; PY entend des voix Windows lire tous les textes des jeux, sans arrêt. Colère, arrêt de tous les agents.
- **Cause** : le harnais `studio/minijeux/tests/run.mjs` espionnait `speechSynthesis.speak` puis appelait quand même la vraie fonction, en supposant que Chromium headless n'a aucune voix. Sous Windows, Chromium headless passe par les voix SAPI du système : le PC parle.
- **Règle** : un test ne produit jamais de son réel. `run.mjs` n'appelle plus la vraie synthèse et lance Chromium avec `--mute-audio`. Tout nouveau spec qui ouvre son propre navigateur remplace `speechSynthesis.speak` par un espion muet (modèle : `titre-jeu.spec.mjs`). Avant de lancer des tests en masse sur le poste de PY, prévenir.
- **Complément (2026-12-10)** : la règle est désormais un module, `studio/minijeux/tests/_muet.mjs`. Il ajoute `--mute-audio` à tout `chromium.launch` et installe un `speak` silencieux sur chaque page. Il est importé en tête des 16 scripts qui ouvrent un navigateur. Tout nouveau script de test commence par `import './_muet.mjs';`.

## L-181 — Un mot isolé mal dit, une balise lue tout haut (2026-12-10)
- **Symptôme** : à la génération des 1 305 MP3 de l'audit, la transcription de contrôle entend « passt » pour « acht », « nein » pour « neun », « Et c'est encore » pour « Essaie encore », et « Excité. Allez, essaie encore ».
- **Cause** : eleven_v3 devine mal la langue d'un mot seul (nombres, interjections) ; la balise d'intonation `[excited]` ajoutée par le générateur n'existe qu'en eleven_v3, un autre modèle la prononce.
- **Règle** : tout lot de MP3 se contrôle par transcription AVANT de le dire fini (échantillon par famille, et 100 % des mots isolés). Un mot seul hors FR/EN se génère en `eleven_turbo_v2_5` avec `language_code`. `_generer-mp3.mjs` retire les balises quand le modèle n'est pas v3.
- **Complément (même jour, mesures mj-30)** : en EN, la voix narrateur lisait « 7 feet! » avec l'accent français (« Set feet », « Setzepton ») : 31 sur 79 faux. Correctif : champ `lire` (nombres en toutes lettres, « seven point seven tons ») + `code_langue` en : 79/79 justes. Règle : un nombre dit en langue étrangère par une voix française passe TOUJOURS par `lire` en lettres + `code_langue`.

## L-182 — Le jeu se casse sur un vieil iPad (2026-12-13)
- **Symptôme** : sur l'iPad mini 4 d'une proche (iOS 13.5), l'accueil s'affiche écrasé : l'armoire est vide, le meuble tassé en bas de l'écran.
- **Cause** : le site utilise des fonctions de navigateur récentes sans solution de repli. Côté mise en page, `aspect-ratio` (iOS 15) et `inset` (iOS 14.1). Côté voix, `tts.js` utilisait un lookbehind de regex (`(?<!…)`), connu seulement à partir d'iOS 16.4 : construire la regex lève une erreur, donc pas de voix sur tout iPad plus ancien. L'iPad mini 4 ne dépasse pas iPadOS 15.8.
- **Règle** : le plancher réel des appareils de la famille est iPadOS 15.8. Jamais de lookbehind dans une regex. Toute fonction CSS ou JS plus récente qu'iOS 15 doit avoir un repli (`@supports`, comme pour `svh` dans armoire.css). Corrigé : lookbehind remplacé par une capture du caractère d'avant, résultat identique sur les 56 entrées du lexique.

## L-183 — Sur l'iPad, il faut taper trois fois pour entendre un son (2026-12-13)
- **Symptôme** : sur l'iPad mini 4 (iPadOS 15.8), les voix et les sons, souvent les noms de dinos, ne partent qu'au 2e ou 3e appui. Les mêmes iPad montrent aussi l'ancien écran des œufs (sac à dos) au lieu des nids dehors.
- **Cause** :
  - Sons : Safari demande les médias par morceaux (en-tête `Range`). Le service worker répondait par le fichier entier en 200 (Safari le refuse) ou laissait passer un 206 réseau, que `cache.put` rejette : l'audio n'était jamais en cache et ratait au hasard.
  - Œufs : `openChambre` retombait sur l'ancienne chambre dès que `collection.js` était chargé, alors que `nid-v5.js`, plus loin dans la même file de chargement, ne l'était pas encore. Sur une tablette lente, l'enfant tape avant la fin.
- **Règle** :
  - Un service worker qui sert de l'audio ou de la vidéo doit gérer `Range` : garder la copie entière en cache et fabriquer le 206 lui-même (`serveRange` dans `sw.js`).
  - Ne jamais mettre en cache un 206.
  - Un repli vers un ancien écran ne se décide qu'une fois les dépendances chargées : jamais pendant le chargement.

## L-184 — Le volcan plaqué sur l'ancien plan (2026-12-14)
- **Symptôme** : PY demande un pont défendu par un volcan ; je fais peindre 4 décors qui reprennent le plan de la vallée vue de dessus (rivière, deux ponts) avec un volcan posé à côté. PY : « Mais aucun !!! Je veux un volcan avec 2 chemins pour le contourner, on doit voir les 2, en semi 3D mais 2D. »
- **Cause** : le brief de peinture a figé l'ancienne composition comme « non négociable » au lieu de partir de l'image que PY décrivait. Le volcan devient un accessoire au lieu d'être le centre de la scène.
- **Règle** : quand PY décrit une nouvelle scène, le brief part de SA scène (le sujet au centre, sa vue), et l'ancien plan n'impose que les contraintes de jeu (deux chemins visibles, place pour la troupe, bande du téléphone). Avant de lancer les images, redire la scène en une phrase.

## L-185 — Le menu du bonhomme passe derrière l'armoire (2026-12-15)
- **Symptôme** : sur l'iPad, le tap sur le bonhomme ouvre un panneau vert à moitié caché derrière les portes de l'armoire.
- **Cause** : `.armoire` ne crée pas de contexte d'empilement, donc ses vantaux (z-index 55-60) se battent avec tout le reste de la page ; le menu était à 50.
- **Règle** : un menu ou une bulle posé sur l'armoire est en `position:fixed` avec un z-index au-dessus de 60 (sous les modales à 100), et se vérifie avec `elementFromPoint` sur chaque bouton, pas seulement à l'œil sur desktop.

## L-186 — L'explosion en ronds de couleur (2026-12-26)
**Symptôme** : fumée et explosion du volcan faites de cercles dessinés en code ; PY : « c'est terrible ». **Cause** : L-177
lue comme une règle sur les décors seulement ; un effet animé m'a paru relever du code. **Règle** : tout ce qui se VOIT à
côté d'une peinture est peint aussi, effets compris (fumée, feu, poussière, éclat). Demander à ChatGPT une planche de 6
images sur fond transparent, avec le décor en référence de style, puis la jouer en fondu. Le code anime, il ne dessine pas.

## L-187 — Trois semaines de vérification hebdomadaire rouge, personne ne l'a vue (2026-12-28)
- **Symptôme** : `i18n-hors-fr` et `mj-49-nid` rouges à chaque passage planifié depuis le 14/12, alors que `npm run gate` était vert.
- **Cause** : le chantier voix du 10/12 a changé deux comportements partagés (l'anglais a ses MP3 ; le panneau de règle attend la fin de la voix) sans rejouer les specs autonomes, que le gate ne lance pas. Le panneau ouvert par surprise a révélé un vrai défaut : ✕ de 28 px et « J'ai compris » de 42 px dans tous les jeux, jamais mesurés parce que les specs le ferment avant la mesure.
- **Règle** : après toute modification d'un fichier partagé (`mj-shell`, `regle-info`, `victory-sounds`, `say-nombres`, `mj-kit`, `mp-theme.css`), lancer aussi `node studio/minijeux/tests/run-autonomes.mjs`. Dans une spec, attendre l'état (panneau ouvert, bouton actif), jamais un délai fixe ni un `count()` pris une seule fois.

## L-188 — La voix robot se rallume quand l'enfant tape vite (2026-12-28)
- **Symptôme** : deux voix à moins de ~300 ms d'écart (premier chargement d'un son) : le navigateur dit les deux phrases en voix robot à la place des enregistrements. Dans l'encyclopédie dino, la fiche qu'on vient d'ouvrir était même coupée.
- **Cause** : `play()` rejette aussi (`AbortError`) quand le son est mis en pause avant d'avoir démarré ; le `.catch` le prenait pour un fichier manquant. La voix robot coupait alors la bonne voix, qui rejetait à son tour.
- **Règle** : tout `play().catch(...)` qui déclenche un repli commence par `if (e && e.name === 'AbortError') return;`. Preuve : section 5 de `i18n-hors-fr.spec.mjs`.
