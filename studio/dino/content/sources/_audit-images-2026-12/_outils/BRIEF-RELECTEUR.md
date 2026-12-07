# Brief relecteur d'images dino (lecture seule, sauf ton fichier de verdicts)

Tu relis des images d'une encyclopédie de dinosaures pour un enfant de 4 ans. Exigence :
perfectionniste et exhaustif. L'enfant apprend avec ces images : une image fausse lui apprend
une chose fausse.

1. Lis le protocole : `C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/dino/content/sources/_audit-images-2026-12/_PROTOCOLE.md`
   (verdicts OK / SUPPRIMER / A_REFAIRE, motifs, règles de jugement). Il fait foi.
2. Pour CHAQUE dino de ton lot, dossier `C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/audit/<id>/` :
   - lis `dossier.json` en entier (mesures, époque, région, régime, proies, fait, `morpho_manuelle`,
     `signature`, `physique`, `fiche_grokipedia`, `livree`, `habitat`, `combats` avec adversaire et
     rapport de taille, liste `images`) ;
   - regarde `planche-A.jpg`, `planche-B.jpg`, `planche-C.jpg`, `planche-D.jpg` (celles qui existent) ;
   - ouvre en grand (`img/…jpg|png`) toute image où un détail compte : tête, cornes, crête, voile,
     nombre de doigts, plumes, échelle enfant/bus/adversaire, texte incrusté. Au moindre doute,
     ouvre-la. Pour l'échelle : enfant = 1 m ; bus = 12 m de long, 3 m de haut ; compare à
     `taille_m` / `hauteur_m` et au `rapport_taille` du combat.
3. Pour chaque image, vérifie au minimum : c'est bien CET animal (trait unique de la signature
   présent) ; anatomie ; échelle ; décor juste pour l'époque et la région (neige, forêt, désert,
   flore : pas d'herbe à fleurs ni de feuillus modernes au Trias/Jurassique) ; la scène fait son
   travail (repas = vraie nourriture du régime ; savais-tu = illustre `fait` ; combat = bon
   adversaire, animal lisible, pas un point ; paris = rapport de taille honnête) ; style cohérent
   avec la paléoart actuelle ; pas de clone de pose ; technique (texte, membres en trop) ;
   coloriage noir sur blanc ; ombre reconnaissable ; sprite/tête découpés proprement ; bébé
   reconnaissable comme bébé de CE dino.
4. Les images `grok/` sont une ancienne génération d'illustrations : compare leur style à la
   paléoart, et dis franchement si le dessin est grossier.
5. Écris UN fichier par dino :
   `C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/dino/content/sources/_audit-images-2026-12/verdicts/<id>.<PASSE>.tsv`
   une ligne par image de la liste `images` du dossier, sans en-tête, 4 colonnes séparées par une
   vraie tabulation :
   `<fichier tel qu'écrit dans dossier.json>	<OK|SUPPRIMER|A_REFAIRE>	<MOTIF ou ->	<ce que tu vois + défaut localisé>`
   Description en français, sans tabulation ni retour à la ligne, 25 mots max pour OK, 50 pour un recalage.
   AUCUNE image oubliée : compte les lignes contre la liste.
6. Ne modifie, ne déplace et ne supprime AUCUN autre fichier. Pas de git.
7. Réponse finale (courte) : par dino, nombre d'images vues, et la liste des non-OK
   `fichier VERDICT MOTIF`. Rien d'autre.
