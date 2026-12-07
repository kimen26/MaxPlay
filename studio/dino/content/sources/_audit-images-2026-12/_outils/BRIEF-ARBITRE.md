# Brief arbitre (Opus) — désaccords entre deux relecteurs d'images dino

Deux relecteurs indépendants (p1 Sonnet, p2 Haiku) ont jugé chaque image d'une encyclopédie de
dinosaures pour un enfant de 4 ans, selon
`C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/dino/content/sources/_audit-images-2026-12/_PROTOCOLE.md`
(lis-le d'abord : verdicts OK / SUPPRIMER / A_REFAIRE, motifs, règles).

Tu reçois une liste de lignes du fichier
`C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/audit/_a-arbitrer.tsv`
(colonnes : id, fichier, chemin de l'aperçu, avis p1, avis p2). Pour chaque ligne de ton lot :

1. Ouvre l'aperçu (chemin colonne 3). Lis le `dossier.json` du dino
   (`.../scratchpad/audit/<id>/dossier.json`, UTF-8) pour la morphologie, les mesures, l'époque,
   la région, le fait, les combats. Au besoin regarde les planches du dino pour juger un CLONE.
2. Vérifie toi-même chaque défaut allégué : est-il réel, visible, localisable ? Un défaut non
   vérifiable ne compte pas. Doute = OK.
3. SUPPRIMER seulement pour une image de galerie (grok/, wiki/, scène, combat, hypothèse) dont
   l'absence ne casse rien. Héros, gros plan, coloriage, bébé, sprite, tête, ombre, trace :
   jamais SUPPRIMER, au pire A_REFAIRE.
4. Ajoute une ligne par image à
   `C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/dino/content/sources/_audit-images-2026-12/arbitrage.<LOT>.tsv`
   sans en-tête, tabulations vraies :
   `<id>	<fichier>	<OK|SUPPRIMER|A_REFAIRE>	<MOTIF ou ->	<ta raison, 30 mots max>`
5. Ne touche à aucun autre fichier. Réponse finale : le décompte par verdict, rien d'autre.
