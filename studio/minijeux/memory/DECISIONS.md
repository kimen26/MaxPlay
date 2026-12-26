# Décisions — Pôle JEU

> Une décision ici est DÉFINITIVE jusqu'à nouvelle décision explicite datée. En cas de doute, la dernière décision sur un sujet écrase les précédentes.

## Décisions structurantes toujours en vigueur

- **Gabarit unique `mj-shell.js`** (2026-07-14, commit 392d59d0) — tout MJ HTML charge UNIQUEMENT mj-shell.js (+ libs spécifiques), zéro variation manuelle tolérée — voir `archive/decisions-2026-H1.md`
- **maxStars catalog 5→3** (2026-07-14, commit 68284858) — système étoiles global recalibré à 3 paliers pour tous les jeux — voir `archive/decisions-2026-H1.md`
- **Système figeage obligatoire** (origine 2026-05-11/2026-05-21, consolidé 2026-05-21 "Processus décisions figées") — `studio/minijeux/docs/jeux/figees/mj-XX.md` = LOI protection régression — voir `archive/decisions-2026-H1.md`
- **`catalog.js` = source unique de vérité menu** (référencé en continu depuis EP-070/2026-07-07, ex. ligne 293 decisions.md « via champ `status` catalog.js ») — voir `archive/decisions-2026-H1.md`
- **Vocab lieux Max** (2026-05-08, équivalent D-021 de l'ancien dossier pmo, fichier backlog) — dodo = Centre bus · garage = Réparation · terminus = Village des bus (réservé) — voir `archive/decisions-2026-H1.md`
- **Mutualisation UI (composants partagés mp-theme.css)** (2026-07-13/07-18, EP-074) — composants UI communs (.mp-pill, .mp-dots, célébrations, frise) centralisés dans mp-theme.css, zéro variante locale — voir `archive/decisions-2026-H1.md`

---

*Aucune entrée datée ≥ 2026-08-01 dans l'ancien dossier pmo (fichier decisions.md) à la date de cette migration (2026-09-03) — toutes les décisions du fichier source sont antérieures et vivent dans `archive/decisions-2026-H1.md`.*

## Designs validés (déplacés verbatim depuis `memory/rules.md`, daté d'origine indéterminé — antérieur à 2026-07)

> ⚠️ Vision produit ancienne (Hub Ville / École des Chiffres / Core Loop Garage) non appliquée dans le menu actuel (accordéon catégories, `catalog.js`). Conservée comme design validé historique, pas comme état courant — voir `memory/state.md` pour l'état réel du menu.

### Profil Max (3.5-4 ans)

| Domaine | Niveau | Prochaine étape |
|---------|--------|-----------------|
| Maths | **Additions dans les milliers** (confirmé maîtresse) | Problèmes contextuels, patterns grands nombres |
| Lecture | **Phase alphabétique partielle (Ehri)** — lit 2-3 premières lettres + infère | Lettres manquantes milieu/fin, rimes |
| Logique | Avancé (séquences, patterns) | Déduction par élimination (Guess Who style) |
| Langue | Français natif, origines brésiliennes | Bain sonore anglais possible (Numberblocks EN) |

- Tablet tactile uniquement (pas de manette avant 5-6 ans — coordination bilatérale pas développée)
- École Montessori 101, Kremlin-Bicêtre
- Passions : bus Villejuif, dépanneuse "Depann2000", dinosaures, drapeaux, Tayo, Totoro, Stitch
- Réaction forte aux sons inattendus · aime trier · sessions courtes

### Mécaniques de lecture (pour Max)

Phase alphabétique partielle = lit les premières lettres, infère le reste. **Exploiter sans bloquer :**

| Mécanique | Description |
|-----------|-------------|
| **Lettre manquante milieu/fin** | "TR_IN" → force à traiter le mot entier |
| **Mot qui disparaît** | "TRAIN" → cache les lettres de droite une par une → jusqu'où lit-il ? |
| **Son-first** | Taper une lettre = entendre son son (pas son nom — "sss" pas "S") |
| **Rimes** | "Bus" rime avec ___ → étend l'attention aux sons finaux |
| **Mot à compléter** | "BU__" + audio — lettres apparaissent avec leur son |

**Règle pédagogique :** Jamais de quiz formel. Environnement qui invite, Max choisit. Montessori-aligné.
**Phonique française :** son d'abord (phonème → graphème), PAS le nom de la lettre (A, B, C).

### Maths contextuelles (niveau milliers)

Ne jamais présenter les maths comme des maths. Toujours dans le contexte :

| Contexte | Calcul caché |
|----------|-------------|
| "Le bus 21 coûte 2 tickets, le 14 coûte 3 — combien pour les deux ?" | Addition simple |
| "La dépanneuse a remorqué 1200 voitures cette année et 1500 l'an dernier" | Addition milliers |
| "Le train a 1000, __, 3000 passagers — quel est le suivant ?" | Suite numérique |
| "30 passagers montent, 12 descendent — combien reste-t-il ?" | Soustraction contextuelle |

### Core Loop : Le Garage (progression centrale)

- Chaque mini-jeu complété → nouveau véhicule gagné → visible dans le Garage
- Véhicules non-débloqués = **silhouettes vides** → motivation intrinsèque (compléter la collection)
- Tap sur véhicule débloqué → joue son son + affiche info
- **Pas de score, pas de classement, pas de vies** — seulement l'accumulation
- **La Dépanneuse "Depann2000"** = dernier unlock (boss final) → mini-jeu exclusif remorquage

Véhicules cibles : lignes métro 1→14, trams T1→T13, bus iconiques (21, 91, 183...), RER A/B/C

### Architecture cible : La Ville de Max

```
🏙️ Hub Ville (carte scrollable simple)
├── 🚌 Dépôt de Bus       → Tri, Quel bus manque ?, Devine le bus (déduction audio)
├── 🦕 Musée des Dinos     → Mémoire paires, Tri herbivore/carnivore, Galerie
├── 🏁 Mur des Drapeaux    → Montre-moi le drapeau, Tri, Carte du monde
├── 🔢 École des Chiffres  → Train des nombres, Billets de bus, Dépanneuse (milliers)
└── 🔒 Déblocables         → Piscine, Gare, Aéroport...
```

**Règle hub :** 4-6 destinations max. Nouvelles zones = collection débloquée. Pas ouvert total (surcharge) ni purement linéaire (pas d'agentivité).

### Quick Win validé : Trie les Bus

```
6 bus SVG arrivent de gauche en file
3 garages colorés sur la droite
→ Drag chaque bus vers le bon garage
→ Correct : porte s'ouvre + klaxon + animation parking
→ Faux : bus rebondit doucement (pas de son négatif)
→ Tous placés : Dépanneuse bonus arrive !
Variantes : trier par numéro, taille, jour/nuit, ligne RATP
```

### Mécanique déduction audio-first

```
Afficher 3 bus → jouer audio "C'est un bus rouge" → Max élimine
→ jouer audio "Il a le numéro 21" → Max tape le bon
→ Fanfare + bus qui entre au garage
```
Fonctionne identiquement pour drapeaux et dinosaures. Même code, contenu différent.

### 10 Règles d'or pédagogiques

1. **Physique d'abord** — les manipulatifs concrets > abstraction digitale ou symbolique
2. **Son du succès, pas de l'échec** — finir sur une réussite, jamais en pleine frustration
3. **Complimenter le processus** — "Tu as essayé une nouvelle façon !" pas "Tu es tellement fort"
4. **Suivre Max, pas le programme** — la limite = son attention, pas un niveau arbitraire
5. **Narration pour tout** — même la drill la plus ennuyeuse devient engageante avec un cadre narratif
6. **Espacement, pas bachotage** — court + fréquent + varié > long + unique + identique
7. **Co-apprentissage** — présence active de l'adulte = prédicteur d'apprentissage le plus fort
8. **Choix dans la structure** — toujours offrir un choix structuré pour nourrir l'autonomie
9. **Sécurité émotionnelle d'abord** — un enfant dysrégulé n'apprend pas
10. **La progression visible** — Max doit voir sa propre croissance (pas juste qu'on lui dise)

### Gamification : ce qui marche vs ce qui ne marche pas

| Mécanique | ✅/❌ | Raison |
|-----------|------|--------|
| Narration + personnages | ✅ Fort | Augmente le buy-in dès 2 ans |
| Barre de progression visible | ✅ | Max voit sa croissance |
| Récompenses surprises | ✅ | Sans promesse = ne détruit pas la motivation |
| Cadrage coopératif | ✅ | Développement prosocial |
| Étoiles / autocollants | ⚠️ | OK si lié à la narration |
| Streaks | ⚠️ | **Pas avant 7 ans** — anxiété si cassé |
| Classements | ❌ | **Jamais < 6 ans** — provoque pleurs, compétition néfaste |
| Récompenses promises | ❌ | **Danger** — tue la motivation intrinsèque |

### Design validés (bus stop)

- **Fiche bus stop** : voir `memory/design_bus_stop.md`
  - Couleur block haut + bas noir 2/3 cases LED + 1/3 texte "min"
  - 3 cases identiques : bar/bar/digit (1 chiffre) ou bar/digit/digit (2 chiffres)
- **Poteau** : cercle gris #6a6a6a, liseré blanc, bande turquoise #00c5a0, texte "BUS"
- **Style global** : flat cartoon arrondi (Toca Boca / Tayo) — **PAS pixel art**
- **Font** : Fredoka One (Google Fonts, gratuit, arrondie)
- **Palette** : 6-8 couleurs max, contours gras, couleurs saturées (pas de pastel), contraste élevé
- **Personnages** : anthropomorphisés (bus avec yeux = plus engageant pour < 5 ans)

- **D-022** (2026-09-05, HO-MJ-02, décision PY « tous les mini-jeux devront être traduits ») — **Plomberie i18n mini-jeux = miroir du dino** : le FR reste le canon en dur dans chaque `mj-XX.html` ; la traduction est une SURCOUCHE (`site/js/mj-i18n.js`, appliquée dans `RegleInfo.init` sur une copie), pack par langue GÉNÉRÉ depuis `studio/minijeux/i18n/<lang>/strings.json`, chargé par la file `SCRIPTS` de `mj-shell.js` (pas de `document.write` : le shell est asynchrone). Langue sans pack = repli FR, jamais de trou. Registre 4 ans, charte de traduction dino.

- **D-023** (2026-09-09, retour PY « des jeux trop longs pour le modèle 4/6/8 », ticket EP-124) — **Le nombre de manches devient paramétrable par jeu ; 4/6/8 passe de LOI à DÉFAUT.** `QS_PER_LEVEL = [4, 6, 8]` (`mj-golden.js:42`) restait appliqué à tous les jeux Golden quelle que soit la durée d'une manche. Or le nombre de manches est fixe et la durée d'une manche ne l'est pas : sur MJ-28, une manche coûte 10-15 s de recherche à la lampe plus un funfact audio de 15-20 s, soit ~4 min à 8 manches, dont la moitié en écoute passive — « Max sort direct quand il voit ça ». Décision : `Golden.setup(id, { questions: [a,b,c] })` permet à un jeu de déclarer sa propre progression ; sans déclaration le défaut `[4,6,8]` s'applique, donc aucun jeu existant ne bouge. Les jeux à manche longue prennent MOINS de manches et une difficulté qui monte PLUS VITE — l'exigence de PY est « augmenter la difficulté sans faire 8 parties », pas « rendre le jeu plus facile ». Amende la règle du 2026-06-11 (niveau = min(2, étoiles) → 4/6/8) documentée en tête de `mj-golden.js` : la formule de niveau est conservée, seule la table des manches devient locale au jeu. Portée : 3 jeux utilisent Golden (mj-24, mj-28, mj-46). **Point laissé ouvert** : à 3 manches l'étoile sans-faute devient bien plus facile qu'à 8 — arbitrage PY requis avant d'implémenter (accepter, ou réserver l'étoile au niveau max).

- **D-024** (2026-09-09, arbitrage PY « oui accepte », suite de D-023) — **L'étoile reste le SANS-FAUTE, quel que soit le nombre de manches.** D-023 laissait ouvert le fait qu'à 3 manches l'étoile devient mécaniquement plus facile qu'à 8 (moins d'occasions de se tromper). Deux issues étaient possibles : accepter, ou réserver l'étoile au niveau max. **Papa Yann accepte.** La règle « ÉTOILE = toutes les questions réussies du 1er coup » reste donc unique et inchangée pour tous les jeux : `isPerfect()` continue de comparer `_firstTry` à `totalQ`, sans plancher de manches ni condition de niveau. Motif : l'étoile récompense la maîtrise d'une partie, pas l'endurance ; un jeu à manche longue compense déjà par une difficulté qui monte plus vite (D-023), et ajouter une condition de niveau rendrait l'étoile inexplicable à un enfant de 4 ans — il verrait des billes toutes vertes sans étoile. Conséquence assumée : les jeux à peu de manches donnent leur première étoile plus vite, donc montent de niveau plus vite, donc reviennent plus vite vers un nombre de manches supérieur. C'est cohérent avec la boucle voulue.
- **D-025** (2026-09-15, décision PY « VIRE le menu actuel avec les perso qui bougent, ça a toujours été un échec, je ne veux plus le voir ») — **L'accueil enfant est une ARMOIRE immobile, plus une scène animée.** La Vallée (spec Mur v2, copains qui se baladent, bulles, bus qui passe) est abandonnée après six semaines : le mouvement permanent n'a jamais aidé Max à choisir, il parasitait. Forme retenue : fronton (avatar, pseudo, étoiles) / grille de casiers en bois, un objet par casier, une étiquette d'un mot / socle à deux tiroirs (œufs, album). Trois règles qui en découlent : (1) **jamais d'ascenseur** sur ce menu, sur aucun téléphone — la grille est en `1fr`, les casiers rétrécissent, ils ne poussent jamais la page, et le nombre de rangées est calculé pour tenir dans la hauteur (test `armoire.spec.mjs`, 7 viewports) ; (2) **structure en HTML/CSS, images uniquement pour la texture** — les PNG GPT sont découpés en tuiles répétables (fond bois miroir 2×2, montant repeat-y, planche étirée) et objets détourés, 344 Ko pour le dossier entier, 240 Ko chargés au premier affichage à 360 px ; (3) **on ne montre qu'une poignée de jeux** (3×4 sur téléphone, jusqu'à 6×2 sur grand écran), tirés au hasard par objet à chaque ouverture — les 36 restent dans le catalogue et l'espace parents, PY : « je tente absolument pas de tout rentrer ». Ce qui a survécu de la Vallée : `mur.js` (chaîne 2★ `repaireState`, espace parents, `openEncyclo`), les modales, la porte parents, le deep-link `?open=nid`, le contrat `MurScene.refresh/markGainSeen` attendu par `nid-ui.js` (stub dans `armoire.js`). Briefs : `docs/handoffs/HO-MJ-12` (pièces) et `HO-MJ-13` (page).

### D-026 – 2026-09-17 · L'armoire v4 est un kit de 7 sprites + lumière CSS, validée en prototype statique avant intégration
Papa Yann, après recette de la v3 (HO-MJ-15) : « fond + fronton/cadre principal, 1 planche horizontale réutilisable, 1 montant vertical, 1 modèle de porte gauche/droite, 1 tiroir, 1 spot. Les ombres, halos lumineux et petites variations de profondeur en CSS. » Conséquences : (1) les portes ne comptent plus dans la largeur du meuble, elles débordent en `overflow: visible` et peuvent sortir de l'écran sur téléphone, le corps prend ≥ 80 % de la largeur ; (2) une seule porte flat, ouverte par `rotateY` 55-65° en CSS, réutilisée en haut, en bas, à gauche (miroir) ; (3) toutes les pièces passent par la même harmonisation (moyenne/écart-type de luminance et saturation sur un échantillon de bois de la référence) ; (4) le visuel se valide sur un prototype HTML statique (`tools/armoire-proto/`, HO-MJ-17) capturé aux 8 viewports, puis seulement on intègre (HO-MJ-18). La v3 (`carcasse/`, `armoire-compose.py`) reste en ligne jusqu'à validation du prototype.

### D-027 – 2026-09-18 · L'armoire est dessinée une fois dans un repère fixe, puis la scène entière est mise à l'échelle
Consigne du designer, après l'échec des v3 à v5 : « ne cherche plus à fabriquer une armoire responsive, fabrique une armoire parfaite à une taille virtuelle fixe puis fais scaler uniformément cette scène HTML complète ». Le repère est **911 × 1480** (le cadrage de `docs/refs/armoire/ref-ouverte.png`, marges des vantaux ouverts comprises) ; tout y est en pourcentage ; la mise à l'échelle tient en une ligne CSS, `--cab-w: min(100vw - safe-x, (100svh - safe-y - 18px) * 0.61554)`, et **il n'y a plus aucun handler de resize dans `armoire.js`**. Ce qui est interdit par cette décision : recalculer en JS la hauteur d'une planche, l'épaisseur d'un montant, le nombre de rangées ou un ratio d'étirement par bande selon l'écran — c'était le modèle des v2 à v5 (`--u`, `computeGeometry`, `softPx`) et la cause racine des planches d'épaisseurs différentes, des raccords faux et des proportions qui changeaient d'un téléphone à l'autre. Corollaires : (1) **trois sprites** et pas vingt-cinq — la carcasse entière en un seul morceau (arche, côtés, fond, planches, montants, tiroirs, socle, pieds, spots), un vantail haut, un vantail bas, les portes de droite étant le même sprite en miroir ; (2) **toute la lumière en CSS**, le halo des spots est un `radial-gradient`, plus un PNG à bords durs ; (3) **les portes s'ouvrent par `rotateY` 3D**, à 116° mesurés sur la référence (le vantail ouvert y fait 43,5 % de sa largeur fermée), le wrapper tournant et le sprite miroité vivant dedans ; (4) les tailles qui ne peuvent pas être en pourcentage (police, objets, ombres) s'expriment en fraction de `--cab-w`. Le test qui tient la décision : `armoire.spec.mjs` mesure chaque case en fraction de la boîte de l'armoire et compare ces fractions entre 320 px et 1280 px. Amende D-026 (kit de 7 sprites, prototype statique préalable) : le kit est réduit à 3 sprites et le prototype statique séparé est abandonné — on valide directement sur `index.html` capturé aux 8 viewports, un prototype sans objets ni page réelle n'a rien prouvé (HO-MJ-17). Brief : `docs/handoffs/HO-MJ-19-armoire-v6-repere-fixe.md`.

### D-028 – 2026-09-18 · L'armoire arrive FERMÉE, montre douze jeux, et ses tiroirs sont leurs propres boutons
Recette du designer sur la v6 de passe 1. Quatre arbitrages de forme, définitifs. **(1) Portes fermées à l'arrivée, et elles le restent.** La passe 1 les ouvrait toutes seules après 420 ms « pour ne pas demander deux gestes à l'enfant à chaque retour » : ça tuait l'idée même du meuble. On découvre ce qu'il y a dedans en le touchant. **(2) Exactement douze jeux affichés**, six derrière les portes hautes, six derrière les basses — pas treize, pas quinze. Au-delà, l'accueil vire au launcher d'icônes et cesse d'être un meuble. Dinos, Monde et Œufs ne comptent pas dans les douze : ce sont les trois fonctions permanentes, posées dans la niche centrale toujours ouverte. Les 36 jeux du catalogue restent dans l'espace parents. **(3) Les tiroirs SONT les boutons.** Aucune icône flottante par-dessus : la poignée dessinée dans la carcasse dit déjà « ouvre-moi », et les deux icônes posées dessus en passe 1 alourdissaient tout le bas du meuble. Tiroir gauche = l'album Padidi, tiroir droit = « encore », qui retire douze nouveaux jeux au sort sans quitter l'armoire. **(4) Les vantaux s'ouvrent SOUS 90°** (80°), jamais au-delà : passé 90° on regarde le dos de la texture 2D. Pour que l'ouverture reste dégagée malgré cet angle, les charnières sont reportées sur le montant extérieur du meuble (`transform-origin: -23.19%`, mesuré sur la référence) — c'est d'ailleurs ainsi qu'est monté le meuble. Conséquence de forme assumée : un vantail ouvert se voit presque de chant, sa face est assombrie pour qu'il ne se lise pas comme un montant de plus. Complète D-027 (repère fixe), qui reste la décision d'architecture. Brief : `docs/handoffs/HO-MJ-19-armoire-v6-repere-fixe.md` § 4.

### D-029 – 2026-09-19 · L'armoire v7 est recomposée depuis un KIT de pièces (une par nature), toujours dans le repère fixe
Demande Papa Yann : « fabrique cette armoire, déjà juste vide, ouvert / fermé, logique et modulable », avec le kit que ChatGPT a livré le 17/09 (carcasse vide, planche, montant, porte fermée, porte ouverte, tiroir, spot, halo — un seul bois, une seule lumière). Amende le corollaire (1) de D-027 (« trois sprites, pas vingt-cinq ») : on repasse à **une pièce par NATURE, réutilisée** (5 planches = 1 sprite, 2 montants = 1 sprite, 4 vantaux = 2 sprites miroités, 2 tiroirs = 1 sprite), ce que L-137 prescrivait déjà — ce que L-137 interdit, c'est une bande par POSITION, et ça reste interdit. Ce que D-027 garde intact : repère 911 × 1480, tout en pourcentage, mise à l'échelle d'un bloc, zéro handler de resize, zéro contrainte en pixels sur la géométrie, halo en CSS, portes de droite = miroir des gauches, portes fermées à l'arrivée (D-028). Trois règles propres au kit : **(1) la carcasse définit l'ouverture** — sa boîte « ouverture » est mesurée dans le sprite et tout le reste en dérive (largeur et haut/bas des vantaux, bornes des planches), les y des niveaux restant ceux de la référence ; **(2) la configuration est une donnée** (`ArmoireMeuble.DEFAUT`, surchargeable), le JS ne calcule aucune dimension ; **(3) le meuble vit d'abord VIDE sur `site/dev-armoire.html`**, `index.html` reste en v6 jusqu'à validation de Papa Yann — l'intégration des cases est un brief à part (HO-MJ-22). Le sprite « porte ouverte » du kit est peint à un angle plus faible que la référence (≈ 28 % de largeur apparente contre 13,6 %) : il est posé dans une boîte de 13,6 % du repère, compression horizontale assumée, sinon il sort du cadre à 360 px. Brief : `docs/handoffs/HO-MJ-20-armoire-v7-kit-modulaire.md`.

### D-030 – 2026-09-19 · Le kit de l'armoire se découpe dans LA référence, jamais dans des pièces générées séparément
Amende D-029 le jour même. Papa Yann, sur la v7 assemblée depuis les 8 pièces GPT : « les lumières trop visibles en haut et absentes partout ailleurs, les portes ouvertes problématiques, le métal des portes trop de côté, gros problème de profondeur / angle / épaisseur / géométrie, les croisements planches verticales / horizontales n'importe quoi, les tiroirs ne fittent pas ». Tout est vrai et tout a la même cause : chaque pièce GPT est rendue de son propre point de vue avec sa propre lumière (la planche est une dalle vue de dessus, le montant un bâton, le tiroir tiré, le vantail ouvert à un autre angle), donc aucune pose ne peut les faire tenir ensemble — c'est exactement ce que L-136 interdisait déjà. Décision : **le résultat voulu existe, c'est `docs/refs/armoire/ref-ouverte.png` ; le kit en sort par découpe** (`tools/armoire-v8.py`) — carcasse inpaintée (planches, montants, tiroirs et vantaux effacés par miroir des bandes voisines), 5 planches, 2 montants, 1 tiroir, 2 vantaux ouverts (droite = miroir), 2 vantaux fermés découpés dans `ref-fermee.png` AVEC leurs charnières (v6 les coupait à x=195, sans charnière, porte trop étroite). À la configuration par défaut le rendu EST la référence, au pixel ; la modularité vient de ce que chaque pièce est un élément DOM à boîte propre (`js/gen/armoire-kit.js`, généré par le script), qu'on peut masquer, déplacer ou dupliquer. Ce qui reste de D-029 : repère fixe, config = données, tout en pourcentage, zéro pixel, meuble vide validé sur `dev-armoire.html` avant `index.html`. Ce qui est abandonné : le kit GPT (`site/img/armoire/v7/`, `docs/refs/armoire/kit/`, `tools/armoire-kit.py`, supprimés), l'ouverture « avant » mesurée par luminance, l'épaisseur de planche en config, le halo CSS (la lumière est peinte dans la carcasse, dans chaque compartiment, comme sur la référence). Un vantail fermé pivote autour de l'axe réel de ses charnières (2,5 % de sa largeur, mesuré), plus autour d'un point hors boîte.

### D-031 – 2026-10-11 · Dino-Mix : le look décide du chemin, pas le pouvoir des pièces
Papa Yann, après les grilles de dos et de pieds : « tous les dinos peuvent aller sur les mêmes chemins (boue, eau…) ; on détermine par un choix de look : tous les bleus passent à gauche, ou tous ceux qui ont des rollers, ou une tête de Tricératops ». Le jeu passe donc du clé-serrure (une pièce ouvre un obstacle) à la règle cachée façon Zoombinis : chaque épreuve trie le troupeau selon UNE caractéristique visible, et l'enfant la devine.
Conséquences figées par PY le même jour : quatre zones de 5 sans pouvoir propre — tête (Tricératops, Parasaurolophus, Spinosaure, Diplodocus, Vélociraptor à plumes ; Ptéranodon en réserve), dos avec queue (Lisse, Plaques, Voile, Armure, Plumes, validés sur `dos-grille.png`), pieds (Baskets, Rollers, Ressorts, Skate, Vélo : palmes et bottes retirées, elles ne servent plus), couleur principale. Les pieds donnent seulement l'allure d'animation. Style : chibi aux proportions de la scène du pont (deux têtes de haut). Détail et images : `docs/specs/2026-10-09-dino-mix.md`.
Point à surveiller (avis Claude) : à 4 ans, commencer par des règles d'une seule caractéristique très visible (couleur, puis tête), la déduction croisée plus tard.
Amendement 2026-10-12 (PY) : la draisienne sort (« galère de tourner »), la petite voiture entre. Pieds actuels : Baskets, Rollers, Ressorts, Skate, Petite voiture ; le skate reste en sursis (jugé disproportionné, réduit). Nouveaux transports originaux proposés, en attente de choix.
Amendement 2026-10-12 bis (PY) : la coquille d'œuf à roulettes remplace la petite voiture (« trop bien ! »). Baskets, rollers et skate validés en l'état. Pieds : Baskets, Rollers, Ressorts, Skate, Coquille d'œuf.

### D-032 – 2026-10-17 · Dino-Mix : un dino = corps sans pattes + jambes en pièces, marche à cycle continu (validé PY)
Après neuf versions de jambes découpées dans un dessin figé (raccord « recousu »), Papa Yann valide la marche du Tricératops : « super la marche, on consolide en mémoire, c'est ça le corps + jambes avec animation ».
La méthode figée : (1) corps dessiné SANS pattes, ventre rond fermé (`inbox/_traite/2026-10-09-dino-mix/kit/sans-pattes.png`), ombre beige coupée sous le trait du ventre ; (2) jambe dessinée à part (`kit/jambes-pieces.png`), UN SEUL dessin pour tout le cycle (deux dessins = taches et cuisse qui changent) ; (3) jambe du fond derrière le corps, cuisse cachée ; jambe proche DEVANT, sa cuisse ronde posée sur le bas du ventre ; pivot à la hanche ; hauteur de jambe 0,40 × corps (au-delà, elle cache les bras) ; (4) cycle continu, sans saut d'angle : appui (pied posé devant qui glisse vers l'arrière à vitesse constante), lever (jambe raccourcie qui remonte), tendre (plus loin devant, en l'air), poser (redescend un peu en arrière) ; le sol défile à la vitesse du pied. Code : `studio/minijeux/tools/dino-mix-jambes.py/.html`, vérification `dino-mix-walk16.mjs` (16 images, la 16e rejoint la 1re). Critique d'origine : `kit/critique-gpt.txt`.
Suite : les accessoires de pied se dessinent PORTÉS par la jambe (une pièce jambe+accessoire qui tourne d'un bloc), jamais posés par-dessus.

### D-033 – 2026-10-25 · Dino-Mix : les transports se lisent au sol, à l'arrêt comme au départ
Après une semaine d'essais (fusées twist, jetpack, hélice tenue ou chapeau, pluie de météorites, volcan, médaillon, bâtons, colliers, anneaux), Papa Yann tranche : « ce sont des moyens de transport, visuellement c'est plutôt en bas ». À l'arrêt, chaque dino est à la même hauteur que ses copains et son pouvoir se lit au sol ou à la main ; au départ l'objet naît de ce signe, en mouvement (jamais en simple fondu).
Retenus : pieds nus, baskets, rollers, ressorts, skate (bras de surfeur), bottes-fusées futuristes (décollage droit, fumée sous les semelles), parapluie-hélice (tenu comme une canne, il monte au-dessus de la tête et s'ouvre en hélice), coquille d'œuf à roulettes, météorite (sol de gravier volcanique, pieds noirs de suie, graviers qui se rassemblent, il monte dessus), nuage magique et nuage de cendre (petits nuages presque opaques autour des pieds qui se réunissent). Tout ce qui vole prend la pose de super-héros. Pièces et règles d'animation : `studio/minijeux/dino-mix/README.md`.

### D-034 – 2026-10-27 · Le jeu s'appelle Dinomino ; toutes les têtes ont le même visage
Nom choisi par Papa Yann : **Dinomino** (dino + domino : des pièces qu'on assemble). « Dino-Mix » n'était qu'un nom de travail ; le dossier `studio/minijeux/dino-mix/` et les fichiers gardent leur nom (chemins cités partout, rien à gagner à les renommer).
Visage commun : chaque tête change de FORME (collerette, crête, mâchoire carrée, cornes…) mais garde le même visage que les autres : grand œil rond noir avec reflet, joue rose, sourire ouvert. Le caractère se donne par la forme, jamais par un regard (sourcil lourd, paupière mi-close = air méchant, refusé par PY sur le Carnotaure).
Amendement 2026-10-27 (test demandé par PY : « ajoute et teste ») : on garde le Carnotaure (cornes un peu allongées), le T-rex sort, le Stégosaure entre (8 têtes). Échanger tête et corps d'un dessin complet coupe la voile et les plaques en deux (une partie part avec la tête) : le corps distinctif devient donc une **pièce de dos** posée derrière le dos d'un corps lisse, comme les jambes. Tête, dos et pieds se combinent librement ; tous les dessins sont ramenés à la même échelle sur la taille de l'œil.
Amendement 2026-10-28 (PY : « rien ne va, tout est trop haut et pas distinctif ») : les pièces de dos sont abandonnées. Un ornement collé sur un corps identique pour tous ne change pas la silhouette. Chaque dino a maintenant **son corps dessiné entier**, dos et queue intégrés, posés bas le long de la colonne, jamais plus haut que la tête (Diplodocus : queue longue en fouet ; Stégosaure : plaques et pointes ; Ankylosaure : carapace et massue ; Spinosaure : voile basse ; Raptor : éventail de plumes au bout de la queue, dos lisse ; Carnotaure : bosses ; Parasaurolophus : festons ; Tricératops : tonneau trapu, queue courte). Échange : la tête d'un autre dino vient de son dessin au corps lisse commun (sinon elle emporte des plaques ou la carapace), le corps vient du dessin distinctif. Les poses surfeur, bras levés et vol n'existent que pour le Tricératops : les autres corps y restent bras au repos, en attendant les bras en pièces.
Amendement 2026-10-29 (PY : « rien n'est raccord, tout peut se combiner avec tout, c'est le but de zoombiniser ») : la tête se coupe **au cou**, plus par un grand secteur fixe qui tranchait le dos en diagonale. Chaque dessin distinctif a sa coupe réglée à l'œil (`NECKS` dans `build.py` : nuque, gorge, arrière de la tête quand une plaque le chevauche). La tête d'un dino est prise sur SON dessin distinctif (les dessins au corps lisse ne servent plus), posée nuque sur nuque à la même échelle (l'œil), son bas fondu sur le poitrail du corps sans jamais en déborder ; quand son cou est plus étroit que celui du corps, un trait d'épaule ferme la coupe. Plaques, carapace, voile et éventail restent entiers sur le corps.
Second amendement 2026-10-29 (PY : « rien ne va, regarde et valide toi-même ») : le trait d'épaule seul laissait des bords tranchés, un poitrail en languette et des voiles. Le corps sans tête est maintenant **refermé au build** par une épaule dessinée (quart d'ellipse du dos au poitrail, rempli de la couleur voisine, cerné), et la tête posée ne fond que la largeur de son cou. Même un dino non mélangé passe par là : une seule mécanique pour les 64 paires.

Troisième amendement 2026-10-30 (PY : « les largeurs de cou et de corps sont différentes, ça ne marche pas », puis « regarde, les corps sont tous pareils, la spécificité est mise dessus, ni trop ni trop peu ») : **un seul corps, celui du Tricératops**, pour les huit espèces. Il était déjà validé par tous, et les pieds et transports y sont réglés. Un seul corps donne un seul cou : toute tête s'y pose pareil. Chaque espèce y ajoute sa queue allongée (Diplodocus, Parasaurolophus, Spinosaure, Carnotaure) et son ornement, pris sur son propre dessin et couché derrière le dos commun (plaques et pointes, voile, festons, bosses) ou posé entier (carapace, massue, éventail de plumes). Les têtes restent coupées au cou de leur dessin. Ce qu'on perd : la silhouette entière propre à chaque espèce (L-158) ; la longueur de queue et l'ornement la portent désormais. Rejeté : continuer à recoudre des dessins aux cous différents (L-161).
Retours PY du 2026-10-31 sur téléphone : queues étirées du Diplodocus et du Parasaurolophus « grosses et moches », carapace « terrible, une boule dans le dos ». Retenu : Parasaurolophus = corps du Tricératops avec des rayures de tigre sur le dos, Diplodocus = queue-fouet fine dessinée, Ankylosaure = bosses semées sur tout le haut du corps (plus de carapace) avec sa massue. Carnotaure, Stégosaure, Tricératops validés tels quels.

### D-035 – 2026-10-28 · L'armoire : une case = un thème, le jeu tourne dans la case (amende D-025 point 3)
Papa Yann : « on peut pas avoir du random total sur toutes les pages », puis « il clique une case il y a un jeu du thème de l'image qui s'ouvre, si y'en a 3 dans ce thème un s'ouvre aléatoirement (et ça tourne) ». Le tirage au hasard de 12 jeux à chaque ouverture (D-025 point 3) mettait un jeu aimé à un endroit différent à chaque fois, faisait puiser deux cases dans le même tas et laissait le coloriage sans place.
Retenu : 9 cases à thème classées par ce que l'enfant FAIT (Dessin, Couleurs, Chiffres, Lettres, Dino, Puzzle, Grilles, Cherche, Pays), plus Musique, Histoires et Surprise (seul hasard pur). Le toucher ouvre directement un jeu du thème ; à l'intérieur d'une case, un sac mélangé par case (localStorage `maxplay_armoire_tour`) fait passer tous les jeux avant qu'un revienne. Le thème de chaque jeu est le champ `armoire` de `catalog.js`, vérifié par `check-mj-coherence`. Rejeté : l'étagère de vignettes (un écran de plus, PY préfère que le jeu s'ouvre). Le tiroir « encore » n'a plus rien à tirer et redevient un tiroir du meuble. Figée : `docs/jeux/figees/armoire.md`.

### D-036 – 2026-11-03 · L'accueil dit le titre du jeu au toucher, puis l'ouvre (réversible, amende D-024)
Papa Yann : Max a 4 ans et ne lit pas. Au toucher d'une case, `js/titre-jeu.js` dit le titre du jeu (MP3 `sounds/voix/<lang>/titres/<id>.mp3`, sinon TTS navigateur) avec la carte animée, puis ouvre le jeu à la fin du titre (plafond 2 s) : une voix à la fois, la consigne démarre après. Rejeté : dire le titre PENDANT le chargement (l'audio meurt avec la page). Remplace `tracker._announceTitle` (supprimé, désactivé par D-024). Retour arrière : retirer l'appel `TitreJeu.ouvrir` d'`armoire.js`.

### D-037 – 2026-11-03 · Dinomino en lego dessiné par ChatGPT (remplace le corps commun fabriqué de D-034, troisième amendement)
Retour PY du 2026-11-01 : « tu dessines les pixels toi-même », queues et ornements fabriqués par le code jugés moches, têtes trop en arrière. Retenu : un corps de base (Tricératops sans tête) dessiné par ChatGPT ; pour chaque espèce, dans une conversation du projet « Dinosaure », le dino entier sur ce corps, sa tête seule, son corps sans tête. `assemble.py` recale (échelle + translation) et écrit les pièces dans un cadre commun : toute tête va sur tout corps, à la place où ChatGPT l'a dessinée. Le code ne dessine plus rien (`corps.py`, `cou.py`, coupe au cou `NECKS` et épaule fabriquée abandonnés). La queue fléchit au lieu de tourner (un secteur tourné dédoublait les plaques). Poses surfeur, bras levés, vol mises de côté (ancien style) en attendant des bras en pièces. Retour arrière : `git checkout` de `build.py` et `page.html` avant ce commit.

### D-038 – 2026-11-05 · Dinomino : style n°3, un seul tronc, des bras en pièce (amende D-037)
Retours PY du 2026-11-04 et 05 : dinos trop gros, trait trop fin ; têtes de tailles disproportionnées ; jambes au trait différent ; « des corps pas à la même place », mains toutes différentes et immobiles (rien pour le skate ni le parapluie). Retenu : (1) style n°3 choisi par PY parmi trois dessins ChatGPT (bébé fin, trait brun presque noir), les 8 espèces redessinées ; (2) toutes les têtes ramenées au même rayon d'œil (médiane), autour de leur point de cou ; (3) jambes réencrées au trait du corps (même épaisseur à l'écran, même couleur) ; (4) un seul tronc pour toutes les espèces, le corps de base SANS bras dessiné par ChatGPT : le corps d'une espèce = ce tronc + ce que son dessin a de différent (dos orné, rayures, queue), et sa tête suit son épaule jusque sur celle du tronc ; (5) un bras dessiné seul par ChatGPT, recoloré au vert du corps, qui tourne à l'épaule dans la page : balancé en marchant, tendus en skate, crosse du parapluie dans la main puis manche tenu bras levés. Le code ne dessine toujours aucun pixel de dino (D-037) : il compare, masque et recale. Retour arrière : `git checkout` de `assemble.py`, `build.py`, `page.html` et `pieces/lego/` avant ce commit.


### D-039 – 2026-11-09 · Dinomino : bras dessinés dans le corps, une pose par geste ; un seul trait de 2,7 px (amende D-038)
Retours PY du 2026-11-08 et 09 : « les traits gras ne rendent pas bien », puis « plus fin, descends à 2,7 » ; « les bras c'est toujours une catastrophe… ils étaient bien quand ils étaient dans le corps ». Retenu : (1) le bras en pièce qui tourne à l'épaule (D-038, point 5) est abandonné ; (2) comme les poses validées du 2026-10-28 (Tricératops seul), les bras sont dessinés par ChatGPT dans le corps de base, une pose par geste : surf (skate), up (parapluie ouvert, manche rouge), vol (fusées, montures), et au repos les bras d'origine du corps de base ; chaque espèce reçoit ces poses par le même calque d'espèce que le tronc, donc les 8 dinos les ont ; (3) ce qui de ces bras sort du tronc est redessiné par-dessus la tête ; (4) un seul trait, 2,7 px de pièce, pour têtes, corps et jambes (le bord du dessin est rogné, rien n'est repeint sur un dino). Perdu : le balancement des bras en marchant (absent aussi le 2026-10-28). Retour arrière : revenir au commit d'avant, ou reprendre D-038 point 5 (code dans l'historique git).


### D-040 – 2026-11-12 · Le titre du jeu est dit au début du jeu, plus avant l'ouverture (amende D-036)
Mesuré : D-036 faisait attendre 2,3 s entre le toucher d'une case et le départ du jeu (le titre était dit sur l'accueil, puis la page changeait). Papa Yann a choisi, parmi « dire le titre au début du jeu / le supprimer / garder », de le dire au début du jeu. Retenu : l'accueil note le titre dans `sessionStorage` et ouvre le jeu aussitôt ; `js/titre-jeu.js`, chargé en premier par `mj-shell.js`, le dit à l'arrivée pendant que le jeu s'affiche, et retient jusqu'à sa fin (plafond 4 s) tout autre son du jeu en interceptant `play()` et `speechSynthesis.speak()`, seul point commun aux 32 jeux qui lancent leur consigne chacun à leur façon. Rejeté : retarder `MJ.ready` (le jeu resterait vide pendant le titre). Preuve : `titre-jeu.spec.mjs` rejoue les 32 jeux. Retour arrière : retirer `js/titre-jeu.js` de `SCRIPTS` dans `mj-shell.js` et revenir à la version D-036 de `titre-jeu.js`.

### D-041 – 2026-11-25 · Nid v5 : trois nids construits caillou par caillou, des cadeaux qui alternent (remplace le modèle NID v4 du 2026-07-30)
Constat de Papa Yann (2026-11-22) : Max, après 3 semaines sans jouer, enchaîne des sans-faute et ne reçoit rien pendant 3 parties ; cadeau à la 4e seulement, une icône dans une petite boîte. Cause déduite du code : l'anti-farm « jeu à 3 étoiles = rien » (EP-129, que PY avait déjà désavoué en septembre sans que la règle soit retirée) plus un pile ou face œuf/accessoire. Trois tours de proposition (`docs/handoffs/nid-v5/proposition-nid-v5.html`), « Go » de PY le 2026-11-25 sur la version 3. Retenu : (1) **trois nids côte à côte** dans un même décor, un œuf par nid ; au départ rien, le premier cadeau est un tas de cailloux qui fait le nid 1, puis les cailloux arrivent par petites poignées pour les nids 2 et 3 ; un œuf n'arrive que dans un nid libre. (2) **Ordre imposé par le tirage** : cailloux, œuf, lit (brindilles, fougère, mousse, plumes ; pas de paille, « ça ne fait pas dino »), puis 2 habits (bonnet, écharpe, cape) ; un œuf éclot avec son lit et 2 habits ; jamais 3 fois le même habit sur un œuf. Le nid et son lit restent après l'éclosion. (3) **Cadeaux pas obligatoires** (PY : « cadeau tout le temps c'est pas une bonne idée ») : environ une partie sur deux, jamais 3 parties de suite sans rien, le sans-faute augmente la chance et donne une variante rare (drapeau Brésil ou France, bonnet loup ou bus, plume dorée, caillou peint) ; rarement deux cadeaux d'un coup, jamais deux fois de suite. Fin de l'anti-farm. (4) **Sac de 3 places, on ne jette rien** : PY proposait de jeter, contre-avis accepté (une perte vécue comme une punition à 4 ans, D-002) ; sac plein, le cadeau devient un caillou posé directement. (5) Les 3 nids finis, les cailloux deviennent des cailloux peints de décoration. (6) Scène en rangée de 3 qui tient téléphone tenu droit (360 px) et s'élargit en paysage, jamais de rotation forcée. Brief : `docs/handoffs/HO-MJ-25-nid-v5.md`. Tickets EP-158 à EP-160.

### D-042
2026-11-26, Papa Yann (« ok pour ta proposition ») : les cailloux peints du nid deviennent des galets que Max peint lui-même. Le cadeau apporte un galet blanc ; Max le peint dans l'atelier coloriage (mj-32) ; le galet peint part décorer un de ses nids. Écarté : galets à peindre à volonté dans l'atelier, qui retirait au galet peint sa valeur de cadeau. Les 5 galets déjà peints (planche ChatGPT) restent en place jusqu'à la livraison. Ticket EP-162.

### D-043 – 2026-11-29 · Dinomino : dans la coquille d'œuf, la queue repose sur le bord et retombe dehors, dessinée par espèce

Retour PY : queues coupées net au bord de l'œuf, puis « n'importe quoi » sur le Diplodocus et le Parasaurolophus après deux corrections par le code. Avis demandé à ChatGPT (sur la demande de PY) : la queue part du corps, passe par-dessus le bord arrière de la coquille et retombe doucement le long de l'extérieur, sans toucher les roues ; courbure propre à chaque espèce. Retenu. Méthode : une pose d'espèce `sources/lego/<espèce>-corps-oeuf.webp`, le corps de l'espèce redessiné par ChatGPT (projet « Dinosaure ») avec seulement la queue changée, d'après sa propre planche modèle. `assemble.py` en garde l'arrière (à gauche de `POSE_CUT`) cousu en fondu sur le corps au repos, recalé sur la bande de couture ; `page.html` laisse voir sous le bord tout ce qui est derrière le flanc arrière de l'œuf. Prompt : `dino-mix/PROMPTS.md` § Pose dans l'œuf. Reste imparfait : léger flou à la couture de l'éventail du Raptor.

### D-044 – 2026-12-03 · Dinomino arcade : un seul écran en paysage, 8 couleurs, troupe en vignettes recollées

Retour PY sur la maquette 1 : il manque les couleurs, l'écran doit être plus compact (« tout tient en 1 écran,
les dinos arrivent tout petits »), et une question sur le sens du téléphone. Retenu :
(1) **Paysage par défaut** pour toute l'arcade : les genres d'action demandés défilent en largeur. L'écran de choix
tient aussi en portrait (scène en haut, pupitre dessous), sans défilement dans les deux sens. La hauteur utile
devient la contrainte : elle se vérifie à 300 px en paysage (téléphone avec la barre du navigateur).
(2) **Quatre traits avec le même pupitre** ◀ vignette ▶ : tête, corps, pieds, couleur. **8 couleurs, autant que de
têtes et de corps** (demande PY) : vert, bleu, rose, jaune, violet, orange, rouge, turquoise. La couleur ne
change que la teinte des pixels verts du dessin (ventre crème, joues, trait et accessoires intacts).
(3) La troupe attend en petit sur la colline. Chaque petit dino est dessiné une fois par image d'allure puis
recollé : le dessin en direct de 7 dinos tombait à 8 images par seconde, recollé on remonte à 38-61.
(4) Les premiers niveaux durent 30 secondes (PY).
Ouvert : nombre de pieds (11, à ramener à 8 ?) et le sens de « playgroup ».
Amendement du même jour (retour PY) : au repos, les petits dinos sont posés au sol (transport arrêté) ; ils ne
l'utilisent qu'en se déplaçant. La scène devient le « parc » (le playground demandé par PY) : la troupe s'y
promène seule, toucher un dino le fait sauter, dire son nom et faire son son. Trois propositions de pupitre sont
dans la maquette (boutons 1, 2, 3), à trancher par PY : flèches, onglets + cases, matrice.
Second amendement du même jour (PY : « on met de côté, on ne supprime pas, actif ou pas ») : l'arcade garde
8 transports, autant que de têtes, de corps et de couleurs. Les autres sont **mis de côté**, pas supprimés : ils
restent dans le kit et dans Dinomino ; l'arcade les saute via `PIEDS_INACTIFS` dans `arcade/choix.html` (remettre
un transport = l'enlever de la liste). Mis de côté : nuage de cendre (même nuage que le nuage magique, en gris),
baskets et rollers. Pourquoi ces trois : la planche des 11 transports dessinés à 45 px (taille d'un petit dino)
montre qu'à l'arrêt baskets, rollers, ressorts et bottes-fusées sont quatre petits pieds colorés quasi
identiques ; ressorts et fusées se distinguent en mouvement (rebond, flammes et vol), baskets et rollers non.
Skate et parapluie-hélice, proposés au retrait par PY, sont parmi les plus lisibles en petit (planche, roues,
parapluie au poing) : ils restent. Avec 8 pieds, la matrice tient en 8 × 4 cases sans défilement.
Troisième amendement du même jour (PY : « le 3 sans hésiter », « bottes-fusées désactivées, on fera un jeu avec
que ça ») : le pupitre est la **matrice** (flèches et onglets retirés de la maquette). Elle forme un bloc d'une
moitié d'écran en paysage et d'un quart de hauteur en portrait ; ses cases sont carrées, les plus grandes qui
tiennent dans le bloc. Les quatre boutons d'action (dé, ajouter, troupe au hasard, c'est parti) passent dans la
scène, en haut à droite. Les bottes-fusées sont mises de côté elles aussi (7 transports actifs), réservées à leur
propre jeu (mode « le ciel des fusées »). Écart assumé à la règle des 48 px, à juger sur l'appareil : mesuré à
43 px en paysage 780 × 330, 38 px en portrait 360 × 660, 29 px à 320 × 520, mais 59 à 61 px sur tablette.
Quatrième amendement du même jour (retours PY) : les rollers reviennent (8 transports actifs, la ligne des pieds
avait un trou). Le turquoise, trop proche du bleu, devient **gris** : un enfant de 4 ans dit « gris », pas
« turquoise », et les niveaux de logique annonceront les couleurs à voix haute. En paysage, la matrice passe **en
colonnes** (une colonne par caractère, 8 cases de haut) : le pupitre ne prend plus que 150 px de large et la scène
gagne la place ; les cases font 35 px en 780 × 330 (43 px en lignes), le prix de ce gain. Le portrait garde les
lignes. Une troupe n'a **jamais deux fois le même dino** : ajouter un dino identique est refusé (celui de la
troupe saute pour se montrer), et le dé tire toujours un dino absent de la troupe.

Cinquième amendement (PY 2026-12-05) : palette revue. Le gris « fait triste » : le turquoise revient, et le bleu
devient un bleu roi pastel (teinte 225°, à 50° du turquoise), le vert un vert herbe-sapin plus franc que le vert du
dessin (teinte 125°). **Tout l'arcade est en paysage** : sur écran tactile, le premier toucher passe en plein écran
et verrouille le paysage (Android) ; là où le verrou n'existe pas, un écran « Tourne l'écran » couvre le jeu tant
que l'appareil est en portrait (`arcade/paysage.js`). Le pupitre en portrait est retiré.

### D-045 – 2026-12-03 · Le pont des dinos : un secret qui ne bloque jamais

Deux ponts au-dessus de la rivière. Un pont aime une valeur d'un seul caractère (« les dinos rouges »), l'autre
prend **tous les autres** : chaque dino passe toujours par exactement un pont, on ne peut jamais rester bloqué,
quelle que soit la troupe. Le secret est tiré **dans la troupe elle-même**, parmi les valeurs que portent certains
dinos mais pas tous, pour que les deux ponts servent (vérifié sur 2000 troupes au hasard de 2 à 6 dinos : jamais
un pont inutile). Comme deux dinos de la troupe diffèrent toujours d'au moins un caractère, un tel secret existe
toujours. Ordre des secrets d'une partie à l'autre : couleur, tête, pieds, corps ; si le caractère prévu est le
même chez tous, on prend le suivant. Un geste : toucher un pont (toute sa moitié de rivière), le dino en tête y
va ; toucher un dino le met en tête. Refusé : le pont tremble, le dino revient en rebondissant, aucune pénalité ni
limite (différence voulue avec le jeu de référence, zéro pénalité du standard MJ). Deux refus pour le même dino :
le bon pont brille pour lui. À la fin, le secret est dit à voix haute et affiché à l'entrée du pont. La troupe
vient de l'écran « ma troupe » par l'adresse (`#t=`) ; sans troupe valide, une troupe au hasard.

Amendement 2026-12-05 (PY : « t'as juste interdit le premier passage », un secret tiré au hasard parmi toutes les
valeurs tombait souvent sur une valeur portée par un seul dino). Nouveau tirage : pour chaque caractère et chaque
valeur, on compte les dinos de la troupe qui la portent (en gardant celles que certains portent mais pas tous), on
garde les **5 plus partagées** et on en tire une ; une valeur portée par un seul dino ne sert que s'il n'y a rien de
mieux. Le secret de la partie d'avant est écarté au « ↻ ». Le pont qui aime le secret est **toujours celui du haut**,
tous les autres passent en bas. Mesuré sur 2000 troupes tirées au hasard : jamais de pont inutile ; troupe de 6 :
2 dinos en haut dans 78 % des cas, 3 dans 19 %, 4 dans 3 %. La rivière se divise vers la droite : les dinos passés
en haut restent sur l'île du haut, ceux du bas sur la rive du bas, et s'y promènent sans en sortir (le parc de
l'écran « ma troupe », un par rive). Quatre décors proposés, même plan (`arcade/decors-pont.js`, boutons 1 à 4) :
la vallée verte (pont de planches), la jungle des fougères et son volcan (pont de rondins et lianes), la gorge aux
falaises (pont suspendu), le soir aux nénuphars (pont de pierre), à trancher par PY.

Second amendement 2026-12-05 (PY : « génère avec ChatGPT, c'est quoi cette merde ») : les décors dessinés au canvas
sont abandonnés pour le jeu. Les quatre décors sont des **peintures ChatGPT** (outil `gpt-gen.mjs` du skill
`dino-images-lunii`, avec une référence) : on dessine d'abord le PLAN de la scène en formes simples (page
`pont-demo.html?plan=N`), ChatGPT le repeint en décor peint à la main en gardant la composition, puis on mesure les
ponts sur l'image (calage dans `PEINTS`, `decors-pont.js`). La scène vit dans un monde fixe de 1536 × 1024 (le
format des peintures), recadré « cover » dans l'écran : un téléphone en paysage en montre la bande centrale (19 %
à 81 % de la hauteur), où tient tout le jeu. Le pont peint ne tremble plus : un refus fait des ronds dans l'eau
sous le pont, l'indice entoure le bon pont d'un halo. Les images (webp, environ 280 Ko chacune) sont intégrées dans
la maquette, qui reste un seul fichier.

Troisième amendement 2026-12-05 (PY : « le pont doit rejeter, ça peut être lui-même avec le vent ou des crocos ») :
un refus se voit. Un **croco gardien** (peint par ChatGPT dans le style des dinos, `arcade/decors/croco.webp`) surgit
de l'eau sous le pont avec une éclaboussure, tourné vers le dino, fait non du doigt et de la tête, puis replonge
(1,5 s). Le dino s'arrête net 0,6 s face à lui, puis revient à sa place. Voix : « Le croco dit non ! Essaie l'autre
pont. » Le croco reste gentil : il sourit, jamais de dents ni de morsure. Choisi plutôt que le vent : un personnage
qui dit non se comprend sans mot, et il marche sur les quatre décors.

Quatrième amendement 2026-12-05 (PY : « un croco moche qui sort de nulle part, c'est horrible ») : le croco est
rejeté. Le refus doit venir d'un gardien original et surprenant qui fait partie du monde (le pont lui-même ou le
décor). Cinq idées peintes sont proposées, PY choisit ; le croco reste dans le code en attendant (L-178).

Cinquième amendement 2026-12-18 (PY, vision donnée en texte après L-179) : le décor et le refus sont tranchés.
**Décor** : un cinquième décor peint, « le volcan et ses deux chemins » (`arcade/decors/pont-volcan.webp`, n° 2 des
propositions faites par ChatGPT sur trois images de référence apportées par PY), devient le décor par défaut. Deux
chemins de pierre empilés traversent de gauche à droite, une grande prairie de départ à gauche, une grande prairie
d'arrivée à droite, le volcan au fond. Les dinos passés en haut restent dans la partie haute de la prairie d'arrivée,
ceux du bas dans la partie basse, sans jamais se mélanger (exigence PY). Le recadrage de ce décor est remonté (`cy`)
pour que le volcan se voie sur un téléphone en paysage ; les boutons de décor 1 à 5 ne s'affichent plus qu'avec
`?decors=1`. **Refus** : un dino envoyé sur le mauvais chemin fait cracher au volcan une boule de lave qui tombe
devant lui sur ce chemin ; il retourne en courant à sa place. Chaque coup abîme le chemin touché (fissures, trous,
morceau manquant) et le volcan s'énerve avec le total des coups (fumée, lueur, coulées de lave). Un chemin tient
5 coups : au 5e il casse et **la partie est perdue**, avec un bouton « On recommence » qui relance la même troupe
avec un nouveau secret. C'est une exception voulue par PY à la règle « zéro pénalité » du standard MJ (tension,
défaite tardive : entre 5 et 9 erreurs) ; l'indice après deux refus du même dino reste. La barrière rayée provisoire
(L-179) et le croco sont retirés du code.

Sixième amendement 2026-12-18 (PY : « seul le volcan s'énerve, on peut affaiblir le terrain mais pas de trous, et
les dinos doivent être plus petits ») : le refus du cinquième amendement est remplacé le jour même. Les dégâts ne sont
plus dessinés à la main : ChatGPT a repeint le décor volcan par étapes (`arcade/decors/volcan-etapes/`, même cadrage,
décalage mesuré 0 px), et le jeu fond la zone du volcan ou des chemins de l'image d'étape sur le décor avec un masque à
bord flou. Compteur **global** d'erreurs : volcan calme, puis fumée (2 erreurs), lueur (4), coulées de lave (6),
éruption (8) ; chemins fissurés à 3 et 6 erreurs, jamais troués. À chaque erreur, une météorite peinte tombe **à la
verticale** du haut de l'écran devant le dino, qui retourne à sa place. À la 8e, l'éruption coupe les deux chemins et
la partie est perdue (« On recommence », même troupe, nouveau secret). Dinos à 75 % dans ce décor (`dinoScale`).

Septième amendement 2026-12-20 (retours PY sur son téléphone) : Dinomino est en ligne (`site/dinomino/`), ouvert par
une manette peinte posée par terre devant l'armoire, hors catalogue. Téléphone debout, plus de voile « Tourne l'écran »
(D-044) : le jeu s'affiche couché d'un quart de tour et reste jouable, l'enfant tourne le téléphone de lui-même. La troupe
va jusqu'à **15 dinos** (6 avant), toujours tous différents ; sur le pont ils gardent la taille validée à 6 et occupent
toute la prairie, en haut comme en bas. La casse reste à 8 erreurs quel que soit le nombre de dinos. Le plein écran est
demandé au lever du doigt, sur chaque page, et redemandé s'il est perdu : la barre d'état mangeait 12 % de la hauteur.

### D-046 – 2026-12-07 · Mode recette : noter tous les jeux à la suite, depuis l'application

Demande PY 2026-12-06 : passer dans tous les jeux d'un coup et laisser, pour chacun, un avis sur les voix, la
difficulté, la progression, le graphisme, garder ou non, la case de l'armoire, et les bugs ou idées.
- **Entrée derrière la porte parents** (tuile « Recette des jeux » de l'Espace parents, page `site/recette.html`),
  pas sur l'armoire : Max ne doit jamais tomber dessus.
- **Un seul script `site/js/recette.js`, chargé par `mj-shell.js`** : inerte tant que le mode n'est pas actif
  (`localStorage.maxplay_recette.actif`). Actif, il pose « 📝 Noter n / 32 » dans l'en-tête du jeu (en bas
  d'écran il cachait « J'ai compris ! » à 360 px) et ouvre la fiche 3 s après l'écran de fin (`Golden.showEnd`).
- **Ordre** = `catalogVisible()` des jeux `type:'html'`, figé au démarrage ; l'encyclopédie dino n'en fait pas partie.
- **Les fiches partent par le circuit des commentaires** (`Comments.add`, texte « 🧪 RECETTE … ») : elles montent en
  table `annotations` avec la reprise hors ligne existante et se lisent dans Retours. La page offre aussi « Copier
  le bilan » pour le coller à Claude. Aucun nouveau circuit de synchro.
- Pas de dictée dans la fiche : le micro du clavier Android suffit (pas de 2e copie de celle de `comments.js`).


### D-047 – 2026-12-13 · Mode léger des animations : propre à l'appareil, automatique par défaut

Demande PY 2026-12-13 : sur l'iPad mini 4, la pastille de bonne réponse, les confettis et les bus saccadent.
- **Réglage de l'appareil, pas du profil** : il dépend du matériel, il n'est donc jamais synchronisé (clés `maxplay_perf_*`, absentes de `cloud.js`). Le même compte peut tourner en « complètes » sur une tablette récente et en « allégées » sur le vieil iPad.
- **Trois choix dans Espace parents › Paramètres › Animations** : Automatique (défaut), Complètes (ordinateur, tablette ou téléphone récent), Allégées (appareil de plus de 5 ans). Pas de question au premier lancement : les parents ne connaissent pas toujours l'âge de l'appareil.
- **La mesure automatique est passive** : elle cumule les vraies images des célébrations (120 au moins, sur plusieurs pages). Si la moyenne dépasse 22 ms par image, ou si plus de 10 % des images dépassent 50 ms, l'appareil passe en « allégées ». Une charge synthétique a été écartée après la relecture Opus, pour deux raisons :
  - elle faisait saccader l'appareil pendant que l'enfant jouait ;
  - elle ne mesurait pas les vraies animations.
- **Une mesure « allégées » est définitive** : re-mesurer sous charge allégée ferait remonter l'appareil en « complètes », il saccaderait de nouveau 7 jours, puis redescendrait. Seul le bouton parents la lève. Une mesure « complètes » est refaite tous les 7 jours.
- **Allégé** :
  - particules divisées par 3, sans traînées ;
  - pas de `box-shadow` ni de `filter` dans les célébrations ;
  - pas de `backdrop-filter` ;
  - pas de `drop-shadow` en ligne.

  Les `filter` qui portent du sens (verrous en gris, recoloration des bus) restent. Les ombres propres à chaque mini-jeu sont traitées jeu par jeu, si un jeu saccade encore.


### D-048 – 2026-12-17 · Sons instantanés sur iPad : Web Audio derrière `new Audio`, sans toucher aux jeux

Demande PY 2026-12-17 : sur iPad, délai avant que les sons des mini-jeux et des fiches dino démarrent. L'hébergeur n'y est pour rien (Vercel écarté : CDN équivalent, le SW sert déjà depuis le cache) ; la cause est `new Audio(src).play()` sur Safari iOS, qui ignore le préchargement et re-décode à chaque lecture.
- **Un seul module, [`site/js/audio-fast.js`](../../../site/js/audio-fast.js)**, inclus en `<head>` de toutes les pages juste après `sw-register.js` et précaché. Il remplace `window.Audio` en gardant l'API `HTMLAudioElement` : aucun des ~30 appels existants (SoundPool, voice.js, say-nombres, mj-kit, jeux) n'est réécrit.
- **Son court (≤ 15 s) déjà décodé → Web Audio**, départ immédiat ; sinon `Audio` natif comme avant, et décodage en tâche de fond pour la fois suivante. Chaque page **retient** ses sons courts (`localStorage maxplay_audiofast:<page>` + liste commune `sounds/fx|ui|voix`) et les décode à l'ouverture suivante. Budget mémoire 64 Mo (LRU).
- **Jamais pire qu'avant** : pas encore de geste → natif ; contexte qui ne se réveille pas en 350 ms → natif ; fichiers longs (fiches 20-35 s, musiques) → toujours natifs, mais préchargés dans le cache du SW (`AudioFast.prefetch`, branché dans `dev-dinos.html`) ; `?audiofast=0` coupe tout.
- **« Une voix à la fois » préservé** : `pause()` pendant le réveil du contexte annule la lecture et résout sans rejeter (pas de TTS de secours parasite) ; filet de fin si `ended` ne vient pas (iPad en veille) ; le verrou du titre (`titre-jeu.js`) couvre aussi les sons décodés. `sounds.js` partage le même `AudioContext`.
- **Effet audible assumé** : iOS ignorait `audio.volume` (tout à fond) ; Web Audio applique les volumes écrits dans le code, certains bruitages sont donc plus doux sur iPad.
- Test : `node studio/minijeux/tests/audio-fast.spec.mjs`.

### D-049 – 2026-12-20 · L'appli installée s'ouvre en plein écran, sans la barre du téléphone

- **Décision** (Papa Yann, 2026-12-20) : `site/manifest.json` passe de `standalone` à `fullscreen`. L'heure, le réseau et la batterie disparaissent dans tous les jeux.
- **Pourquoi** : en paysage la barre mange une grande part de l'écran, et la demande de plein écran faite au toucher dans Dinomino n'a pas suffi sur son téléphone.
- **Repli** : un navigateur qui ne connaît pas `fullscreen` retombe de lui-même sur `standalone` (règle de la norme), rien à écrire en plus.
- **Limite** : ne vaut que pour l'appli installée. Un téléphone déjà équipé reçoit le réglage par la mise à jour automatique de Chrome, pas dans l'instant.
- **Non prouvé** : l'effet reste à confirmer sur le vrai téléphone.

### D-050 – 2026-12-20 · mj-60 « Le code secret » : la défaite existe, exception voulue à D-002 (zéro pénalité)

- **Décision** (Papa Yann, 2026-12-20) : « Nan mais il fuat perdre comme a dinomino on va commencer a perdre maybe c'est un autre niveau mais saoivr perdre, géerer la frustration et recommancer... on peut expliqué ce qu'il aurai du voir avec une ia ou je sais pas quoi ? » Une partie peut être perdue : bouton « On recommence » avec un nouveau code, comme Dinomino.
- **Exception** : mj-60 est une exception voulue par PY à D-002 (zéro pénalité), comme Dinomino (défaite tardive, « On recommence », cinquième et sixième amendements).
- **Explication** : Papa Yann (2026-12-20) : « ok pas de time. t'embete pas pour le fait d'expliquer la défaite y'aura papa ou maman a coté ». Pas d'explication automatique, pas d'IA : un parent est à côté.
- **Ce qui ne change pas** : la défaite ne retire ni niveau ni étoile. Essais max = rangées du plateau (valeurs à fixer par simulation).
- **Chrono** : pas de chrono (PY, 2026-12-20).

### D-051 – 2026-12-20 · mj-60 : trous du plateau à 48 px, réserve à 80 px

- **Décision** (orchestrateur, technique, réversible) : les trous de la rangée en cours font au moins 48 px, pas 80. On pose un pion en touchant la réserve (80 px, 64 px sous 360 px de large) ; toucher un trou sert seulement à retirer un pion, une action secondaire, donc soumise au plancher 48 px des boutons (D-015).
- **Pourquoi** : 5 colonnes et un carré d'indices ne tiennent pas en 320 px à 80 px chacune (5 × 80 = 400 px). Relevé par game-mj-reviewer (CRITIQUE-01) le 2026-12-20.
- **Montée de niveau** : 3 parties sans faute cumulées depuis le dernier niveau franchi, sans remise à zéro, conformément aux mots de PY « plusieurs sans faute » (le « de suite » venait d'une proposition provisoire, refusé par la relecture : effet de série).


### D-052 – 2026-12-26 · Dinomino, le pont fluide : rien ne s'arrête, et on pose le dino au doigt

Demande PY 2026-12-26 : le dino avance toujours, on voit si le volcan crache ou pas, le météore arrive dans sa course,
« y'a pas on attend ou on passe » ; glisser-déposer avec une zone surlignée. Conception challengée par Opus (jeu) et
Sonnet (technique) : `dino-mix/arcade/CONCEPTION-PONT-FLUIDE.md`. Remplace le déroulé du refus de D-045 (secret, 8
erreurs, étapes du volcan et météorite verticale inchangés).
- **Une horloge par dino, qui part à l'entrée du chemin** : nuage blanc identique que le chemin soit bon ou mauvais
  (0,35 s), puis nuage noir et boule crachée, impact à 1,35 s juste devant le dino, qui marche toujours. Le chemin se
  parcourt à 0,24 largeur/s au lieu de 0,32 : à 0,32 la météorite arrivait après lui (calculé).
- **Le « oui » vient du dino** (il sautille en marchant), pas du volcan : à deux dinos on ne saurait pas à qui il répond.
- **Un dino sans réponse par chemin, plus un en réserve** : tout le monde bouge, mais 8 erreurs en rafale sont impossibles.
- **Glisser en plus du toucher**, jamais à la place. Halo identique aux deux entrées (rien ne trahit la réponse), sauf
  l'indice après deux refus ; éteint quand le chemin est complet, donc un halo allumé dit toujours vrai.
- Test : `tests/pont-fluide.mjs`. Connu : avec les boutons de décor (`?decors=1`, réservés à la maquette), changer de
  décor en pleine traversée fait tomber la météorite à côté.

Amendement du même jour (PY : « fais l'explosion éruption avec ChatGPT, c'est terrible ce que tu m'as fait là ») : fumée,
éruption et explosion ne sont plus dessinées au canvas. Trois planches peintes par ChatGPT (`arcade/decors/effets/`, 6
images chacune, recalées par `decoupe.py`), jouées en fondu par `arcade/effets.js`. À la 8e erreur, l'éruption repart en
grand et en continu jusqu'à la partie suivante. Cadrage remonté (`cy` 395 au lieu de 430) pour laisser le ciel à l'éruption.

Second amendement, 2026-12-27 (PY : « le pont un peu plus court, plus de place gauche et droite ; là où la météorite tombe
c'est là où ça casse à la fin, pas à côté ») : décor repeint par ChatGPT avec des ponts un quart plus courts (550 et 630 px
au lieu de 700 et 840), le reste au pixel près. Chaque météorite tombe au milieu de la brèche peinte (`casse` dans `PEINTS`) :
l'horloge du dino part donc un peu avant le pont, dans l'herbe (`departX`), où se trouve aussi le halo. À la 8e erreur, **seul
le chemin touché casse** (avant : les deux). Minutage : fumée 0,33 s, crachat 0,58 s, impact 1,2 s, marche à 0,22.
