# Le pont fluide : conception (2026-12-26)

> **La section « Tranché après challenge » (en bas) fait foi** ; la proposition est gardée pour mémoire.

Demande PY : « rendre plus smooth, le dino avance, on voit que le volcan crache ou pas, le dino avance toujours, et le
météore arrive dans sa course, tout bouge, y'a pas on attend ou on passe ». Et : « gérer les petits dinos en drag & drop
pour les mettre devant le pont, avoir une zone surlignée pour dire qu'on peut poser notre prise à cet endroit ».

Joueur : enfant de 4 ans, téléphone (780 × 360 couché, dinos de 35 px environ) ou tablette ancienne.

## Aujourd'hui (`pont.html`)

- Un drapeau global `busy` : un seul dino à la fois, le jeu ignore tout toucher jusqu'à son arrivée ou son retour.
- Refus : le dino marche jusqu'à `px`, **s'arrête** 0,85 s le temps que la météorite tombe, puis repart en courant.
- Le volcan ne montre rien quand un dino part : la météorite apparaît en haut de l'écran sans lien avec lui.
- Geste : toucher un dino (il passe en tête), toucher un pont (il part). Pas de glisser.

## Ce qui ne change pas

Le secret et son tirage (D-045), les deux chemins, 8 erreurs = éruption et partie perdue, étapes peintes du volcan et du
terrain, météorite qui tombe à la verticale, indice après deux refus du même dino, le toucher actuel (il reste, en plus).

## Proposition

### A. La traversée, sans aucun arrêt

1. Le dino part et **ne s'arrête jamais** jusqu'à l'arrivée ou l'impact.
2. Dès qu'il entre sur le chemin, le volcan **gronde** (petit tremblement du cône, fumée qui gonfle), pareil que le
   chemin soit bon ou mauvais : c'est le suspense, environ 0,5 s, le dino marche.
3. Mauvais chemin : le volcan **crache** une boule de feu qui monte du cratère et sort par le haut de l'écran, puis
   retombe à la verticale. Point de chute calculé d'avance : là où sera le dino à l'instant de l'impact, juste devant son
   nez. L'ombre au sol grandit devant lui pendant qu'il marche.
4. Impact : dans la même image, il est projeté en arrière (petit arc), se retourne et rentre en courant. Pas de pause.
5. Bon chemin : le volcan souffle un petit rond de fumée blanche, le dino continue jusqu'à la prairie.

Repères : vitesse 0,32 largeur de scène par seconde, chemin parcouru en 1,5 s environ, impact vers 55 % du chemin.

### B. Plusieurs dinos en même temps

Plus de `busy` : chaque dino a son propre état (`attend`, `porté`, `marche`, `projeté`, `rentre`). On peut en lancer un
autre pendant que le premier traverse. Risque : un enfant qui envoie tout le monde d'un coup perd ses 8 essais sans rien
déduire. Garde-fou proposé : une seule réponse du volcan à la fois ; un dino lancé pendant ce temps marche quand même,
et le volcan gronde pour lui juste après. À challenger.

### C. Glisser-déposer

1. Doigt posé sur un dino : il se soulève (un peu plus gros, ombre dessous, pattes qui pédalent), son nom est dit.
2. Aussitôt, les **deux entrées de chemin** s'éclairent de la même façon (rien ne trahit la réponse) : un halo au sol.
3. Doigt au-dessus d'une zone (large, bien plus que le dessin) : elle s'éclaire franchement, le dino y est attiré.
4. Lâché dans une zone : il se pose et part. Lâché ailleurs : il retourne à sa place en trottinant, sans reproche.
5. Un appui sans déplacement garde le sens actuel (choisir le dino, puis toucher un chemin).
6. Un seul doigt compte. Doigt perdu, appel, rotation : le dino retourne à sa place.

### D. Au passage

Rotation du téléphone pendant une traversée : le monde est fixe (1536 × 1024), le dino en marche garde donc sa place au
lieu de revenir au départ (défaut connu).
Code : `pont.html` a 374 lignes, la traversée et le glisser vont chacun dans un fichier inclus.

## Tranché après challenge (Opus côté jeu, Sonnet côté technique, 2026-12-26)

Le minutage proposé ne tenait pas (calculé : grondement + montée + chute = 1,65 s, chemin parcouru en 1,42 s).

**Vitesse et horloge.** Prairie : 0,32 largeur/s. Sur le chemin : 0,24 (369 px/s). Chaque dino a sa propre horloge, en
temps de jeu (somme des `dt`), qui part à l'ENTRÉE du chemin (x0) :

| Temps | Volcan | Dino |
|---|---|---|
| 0 à 0,35 s | la fumée gonfle, même chose bon ou mauvais, sans tremblement ni son grave | marche |
| 0,35 s, bon | la fumée retombe | sautille EN MARCHANT, son clair : c'est lui qui dit oui |
| 0,35 à 0,65 s, mauvais | tremble, gronde, crache une boule qui monte et sort en haut | marche |
| 0,65 à 1,35 s | la météorite tombe à la verticale, ombre au sol | marche vers elle |
| 1,35 s | impact juste devant lui (0,9 × base), vers 71 % (haut) ou 59 % (bas) | projeté en arrière, puis rentre en courant |

**États d'un dino** : `attend`, `porte`, `approche`, `reserve`, `traverse`, `arrive`, `projete`, `rentre`. Plus de `busy`.
Un même dino ne peut pas partir deux fois.

**Plusieurs dinos.** Un seul dino sans réponse par chemin, donc deux en tout. Le chemin se libère à la réponse (0,35 s si
bon, à l'impact si mauvais). Un dino de plus par chemin en réserve : il trépigne à l'entrée et part seul dès que c'est
libre. Au-delà : le dino saute sur place et reste. Huit erreurs en rafale deviennent impossibles.

**Fin perdue.** À la 8e erreur : plus de départ, les autres météorites sont annulées et non comptées, les dinos déjà
acceptés finissent, les autres rentrent, puis le bouton. Victoire : quand le dernier est arrivé. Les minuteries en vol sont
annulées à chaque nouvelle partie.

**Glisser.** Seuil de 12 px à l'écran, sinon c'est un toucher (comportement actuel gardé). On prend le dino le plus proche
dans 40 px. Porté : grossi 1,6 fois par `scale` (pas de nouvelle vignette), pieds 20 px au-dessus du doigt, dessiné devant
tout, ombre au sol. Halo à l'entrée des deux chemins, identique ; il devient franc et le dino s'y aimante quand ses pieds
sont dans la zone de capture : x > début du chemin - 70, moitié haute ou basse, 12 px de marge contre le clignotement. Le
ciel et la prairie de départ ne captent pas. Après deux refus du même dino, seul le bon halo brille. Ailleurs : il rentre en
trottinant. Second doigt ignoré ; `pointercancel` = il rentre.

**Voix.** « Le volcan ne veut pas » aux deux premiers refus de la partie, ensuite les sons seulement.

**Rotation, plein écran.** Un `resize` ne remet au départ que ceux qui attendent ; les dinos en route gardent leur place et
leur chemin (points de prairie recalculés), un dino porté reste porté.

**Retiré** : rond de fumée blanche, file de réponses du volcan, pattes qui pédalent en l'air.
