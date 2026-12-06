# Dinomino arcade : les modes de jeu avec nos petits dinos

Demande de Papa Yann du 2026-11-30 : un écran de choix du personnage avec un mode hasard, deux ou trois
niveaux de logique façon troupe à faire passer (le pont, la pizza en version dino, un troisième), puis des
modes d'action de genres connus : plateforme et aventure, tir en courant, avion vu du dessus, plateforme
classique, course vue de derrière. Les maquettes se font une par une, chacune validée avant la suivante.

On reprend des genres et des mécaniques, jamais un jeu précis : pas de nom, de personnage, d'objet
emblématique, de niveau ni de décor copié. Tout est fait avec nos dinos et nos transports.

## Le moteur : celui de Dinomino, rien de plus

- **Canvas 2D maison, sans Phaser.** Nos dinos sont dessinés en direct par le moteur de `page.html`
  (tête, corps, jambes, transports). Pour un jeu, il suffit d'une boucle, d'une gravité et de boîtes
  de collision : quelques dizaines de lignes. Phaser obligerait à réemballer notre dessin dans des
  textures, sans rien apporter dont un jeu pour un enfant de 4 ans ait besoin.
- **Un seul moteur partagé.** `arcade/build_maquette.py` reprend le moteur du `dino-mix-demo.html`
  construit, donc aucune copie de code.
- **Performance.** Un héros dessiné en direct passe sans problème (48 à 59 images par seconde mesurées
  avec 7 dinos). Pour une troupe de 6 qui marche avec des ennemis, on pré-dessine chaque dino en
  6 images par allure au démarrage, puis on colle ces images.
- **Vue de côté = gratuit.** Tous nos dessins sont de profil : plateforme, tir en courant, avion
  horizontal et niveaux de logique s'en servent tels quels.
- **Deux vues à dessiner.** L'avion vu du dessus demande des dinos vus du dessus. La course vue de
  derrière demande des dinos vus de dos. Ça fait 8 images de plus par vue, dessinées par ChatGPT dans le
  projet « Dinosaure », avec la même méthode que la pose dans l'œuf (D-043).

## Règles communes pour 4-5 ans (STANDARD-MJ)

- **Un seul geste par mode.** Toucher, ou glisser le doigt. Jamais deux doigts, jamais d'appui long.
- **Zéro pénalité.** On ne meurt jamais. Un choc fait reculer, tomber quelques fruits ou donne un petit
  étourdissement, puis on repart. Le niveau se finit toujours.
- **Le jeu avance tout seul.** Défilement automatique pour l'action, et l'enfant ne s'occupe que de
  sauter, tirer ou changer de voie.
- **Retour en moins de 200 ms.** Un son et un mouvement à chaque toucher. La voix lit tout, puisque
  l'enfant ne lit pas encore.
- **Des niveaux courts** : 30 secondes pour commencer (PY 2026-12-03), avec une fête à la fin.
- **Pas de violence.** On ne tire jamais pour blesser : bulles, graines ou étoiles, et ce qu'elles
  touchent se transforme (nuage grognon qui sourit, robot qui devient fleur).

## Les modes

| # | Mode | Ce que fait l'enfant | Ce qu'il apprend | Ce qui manque |
|---|---|---|---|---|
| 1 | **Ma troupe** (choix du dino + hasard) | Change la tête, le corps, les pieds et la couleur avec ◀ ▶ ou en touchant le dino, lance le dé, ajoute jusqu'à 6 dinos, tout sur un écran | Combiner, nommer | Rien, maquette v2 faite (D-044) |
| 2 | **Le pont des dinos** | Fait passer chaque dino sur l'un des deux ponts. Chaque pont n'accepte qu'un trait caché (« seulement les rollers »). Un dino refusé revient en rebondissant | Trier, déduire une règle | Décor du ravin et des ponts |
| 3 | **Le gâteau du grand gourmand** | Un gros dino veut un gâteau de fougères. L'enfant pose des garnitures (baies, pommes de pin, champignons, fleurs) et le dino dit « miam » ou recrache ce qu'il n'aime pas | Déduire en éliminant | Dino gourmand, garnitures |
| 4 | **Le train des dominos** (mon choix) | Les dinos montent en file dans le train. Chacun doit avoir une pièce en commun avec celui qui le précède : même tête, même corps ou mêmes pieds. C'est la règle du domino, d'où « Dinomino » | Repérer un trait commun | Wagons |
| 5 | **Aventure** (plateforme et aventure) | Le dino marche tout seul. Toucher = sauter par-dessus les cailloux et les escargots, cueillir des fruits. Le skate trouvé en route le fait filer | Rythme, anticiper | Décor, fruits, obstacles |
| 6 | **Bulles en avant** (tir en courant) | Le dino court tout seul. Toucher = lancer une bulle. Les nuages grognons et les robots se changent en fleurs. La météorite sert de véhicule | Viser, cause et effet | Ennemis gentils, bulles |
| 7 | **Le ciel des fusées** (avion) | Le doigt glisse pour déplacer le dino volant (bottes-fusées ou parapluie). Les étoiles partent toutes seules | Suivre du doigt | En vue de côté, rien. En vue du dessus, 8 dessins |
| 8 | **Plateforme** (plateforme classique) | Toucher = sauter sur des blocs et des œufs mystère qui donnent un transport (ressorts = saut plus haut) | Coordination | Blocs, décor |
| 9 | **La course de derrière** (course vue de dos) | Le dino file vers le fond dans un wagonnet. Glisser à gauche ou à droite = changer de voie (3 voies) pour éviter les rochers qui roulent | Gauche et droite | 8 dinos vus de dos, route en fausse 3D |

Ordre proposé : 1, puis 2, 4 et 3 (ils réutilisent la troupe), puis 5, qui pose le moteur d'action
dont se servent 6, 8 et 7, et enfin 9.

## Ce que la troupe apporte aux niveaux de logique

Chaque dino porte trois traits : sa tête (8), son corps (8) et ses pieds (11). Un niveau de logique ne
joue que sur un trait à la fois, avec 2 ou 3 valeurs, pour qu'un enfant de 4 ans puisse déduire la
règle. Remarque : nos 8 dinos sont tous verts, donc les traits se distinguent par la forme et pas par la
couleur. C'est plus dur à cet âge. Pour les premiers niveaux, les pieds (rollers, skate, ressorts) sont
le trait le plus facile à repérer.

Le TODO du pôle a déjà EP-157 : rebrancher la recoloration en 5 couleurs et le troupeau devant le pont,
avec une règle cachée, qui existaient dans l'ancienne page. La couleur devient alors un quatrième trait,
le plus facile de tous, et le pont (mode 2) part de ce travail au lieu de repartir de zéro.

## Écran : paysage (D-044)

Toute l'arcade se joue en paysage. L'écran de choix tient aussi en portrait. On vérifie à 780 × 330 et
640 × 300 en paysage, et à 360 × 660 et 320 × 520 en portrait, sans aucun défilement.

## Manette et joystick à l'écran (réflexion, rien de décidé)

- **Une vraie manette** est facile : le navigateur lit une manette Bluetooth (la NES30 Pro de la maison) à
  chaque image. On branche ses boutons sur les mêmes actions que le toucher, et rien d'autre ne change.
- **Un joystick dessiné à l'écran** est une mauvaise idée à 4 ans : le pouce glisse hors du joystick, et
  l'enfant regarde son pouce au lieu du jeu. Mieux : **glisser le dino lui-même**, ou **toucher l'endroit
  où il doit aller**, plus un seul gros bouton d'action (sauter ou lancer une bulle).
- **Les 8 directions avec des dessins de profil, ça se contourne.** Le dino regarde à gauche ou à droite
  (le même dessin, retourné) et garde son dernier sens quand il monte ou descend. C'est la vue des jeux de
  bagarre qui défilent en largeur avec de la profondeur : on bouge dans les 8 directions avec des dessins de
  profil. Les dessins vus du dessus ou de dos ne sont nécessaires que pour une vraie vue du dessus et
  pour la course de derrière.
