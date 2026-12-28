# Brief commun : 3 maquettes du lecteur de musique

Page visée plus tard : `site/musique.html`, ouverte depuis la radio posée dans l'armoire en bois de l'accueil.
Public : un enfant de 4 ans qui ne lit pas encore bien, et ses grands-parents sur un téléphone de 360 px.

## Technique
- Un fichier HTML par maquette, CSS et JS dedans, sans bibliothèque. Il charge `donnees.js` puis `moteur.js` (lire l'en-tête de `moteur.js` : c'est tout l'API). Ne modifier NI l'un NI l'autre.
- Doit marcher en double-clic (`file://`) : pas de `fetch`, pas de module.
- Polices : lien Google Fonts `Fredoka+One` et `Nunito:wght@700;800;900`, comme `site/index.html`, avec repli système.
- Icônes : SVG en ligne dessinés proprement, jamais d'emoji.
- Textes injectés avec `textContent`. `aria-label` français sur chaque bouton, `aria-pressed` sur les bascules.

## Fonctions, toutes visibles et réellement branchées
1. Lecture / pause (72 px ou plus), précédente, suivante.
2. Barre d'avancement : `input type=range` stylé (zone tactile 48 px), temps écoulé et durée. Ne pas la faire sauter pendant que le doigt glisse.
3. Aléatoire et Répéter cette chanson : deux bascules. État allumé visible sans la couleur seule (enfoncé + voyant + mot sous l'icône).
4. Paroles : vers courant grand et surligné, suit la musique, toucher un vers y va. Le défilement automatique reste dans le bloc des paroles, jamais la page. S'il n'y a pas de paroles : le dino et le mot « Écoute bien ! », pas un bloc vide.
5. Toutes les chansons : tête de dino (l'enfant reconnaît l'image), titre, durée. Toucher lance.
6. Ma liste (lecture de plusieurs chansons choisies) : un bouton cœur par chanson l'ajoute ou la retire ; onglets « Toutes » et « Ma liste ». Lancer depuis « Ma liste » n'enchaîne que celle-ci. Liste vide : une phrase et un cœur qui montrent quoi faire.
7. Bouton retour (flèche) en haut à gauche, inerte dans la maquette.

## Règles d'écran
- Dessiné à 360 × 780 : lecteur entier (image, titre, avancement, commandes) visible sans défiler. Rien ne déborde à 320 px. Au-delà de 640 px : colonne centrée ou deux colonnes.
- Cibles 48 × 48 minimum, 8 px d'écart. Contraste texte 4.5:1 minimum, texte 16 px minimum.
- Jamais de hauteur fixe ni `overflow:hidden` sur du texte : un titre peut prendre 2 lignes. Zoom jamais bloqué.
- Focus visible. `prefers-reduced-motion` coupe les animations.
- Interdits : le prénom de l'enfant, « doudou », « peluche », « nounours », un sous-titre décoratif, un badge inventé.

## Style : la famille de l'armoire
Jouets 3D ronds et brillants, bois miel, lumière chaude : regarder `site/img/armoire/obj-radio.webp` (la radio corail, crème, bouton jaune), `site/img/armoire/obj-globe.webp`, et la capture `captures/_accueil.png`.
Volume par dégradés et ombres CSS soignés. Peu d'éléments, chacun lisible au premier regard.
