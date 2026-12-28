# Les familles en rang

- **Slug** : `les-familles-en-rang` (= nom du MP3 dans `site/sounds/music/chansons/`)
- **Sujet** : dinos, 82 noms rangés en 5 familles (recompté le 2026-11-08, l'autre chat disait 79)
- **Langue** : fr
- **Durée visée** : 4:30
- **Statut** : paroles (refrain R07 choisi le 2026-11-09 pour son rythme, paroles v3 à valider)

## En pause (2026-11-11) : à reprendre ici

Papa Yann n'avançait plus et a lancé une autre chanson. Rien n'est jeté. Pour repartir :

- **Version de travail** : « Paroles v3 » ci-dessous = couplets v2 inchangés, refrain R07, départ de course une seule fois en intro.
- **Son retenu** : `essais/01-les-familles-en-rang/e04-2026-11-08-refrains/r07-chantons-leurs-noms-B-course.mp3` et son `.prompt.txt` (texte de style à reprendre tel quel). Ce qui plaît : le rythme de la musique, pas l'idée de course (L-024). Moins breton que voulu, accepté.
- **Ce que Papa Yann a demandé en route** : style celtique et breton entraînant avec un débit rapide mais mélodieux ; des chœurs ; un français de France sans accent ; des paroles qu'on comprend (L-022) ; dire ce qu'on fait, des transitions qui racontent ; des passages mitraillette toujours articulés ; une idée et une énergie par couplet ; alterner les familles, finir par les théropodes, dire « marginocéphales » ; les dents pour les raptors, la taille sinon ; pas besoin de 100 % des noms.
- **Ce qui n'a pas marché** : plan de composition détaillé et outil `compose_music` (`music_v1`, L-022, L-023) ; « Ho-hé » comme seul cri ; la course étendue à toute la chanson (L-024).
- **Prochaine étape** : Papa Yann relit la v3 ; essai de 40 s (intro, refrain, un couplet rap) après son GO ; la durée (environ 5 min) reste à trancher.

Écrite dans un autre chat (chanson n°2, après la samba), relue par le conseiller dino : 6 erreurs corrigées.
Le fichier d'origine `CHANSON-FAMILLES.md` (classement chiffré, sources) est resté sur la branche
`claude/dinosaur-song-lyrics-flvlg0`, jamais poussée : il n'est pas dans ce dépôt.

## Structure v4 (2026-11-08, alternance des familles, à valider)

Source : fiches `studio/dino/content/dinos/*.json` (dont les 5 ajoutées le 2026-11-08 : Jobaria, Afrovénator,
Arcovénator, Calétodraco, Invictibellatrix) et `studio/dino/content/sources/flore/plantes.json`.
On ne met pas 100 % des noms : on choisit ceux qui riment et font une belle phrase.

| # | Couplet | Rangé par | Réservoir de noms (ordre) | Chute / matière à phrase |
|---|---|---|---|---|
| 1 | Plantes | hauteur | Mousses 0,05 m · Nénuphar 0,15 · Herbe 0,4 · Archaefructus 0,5 · Pleuroméia 1,5 · Williamsonia 2,5 · Cycas 3 · Voltzia 3 · Prêle géante 4 · Fougère arborescente 8 · Dicroïdium 10 · Palmier 15 · Magnolia 20 · Podocarpe 20 · Ginkgo 30 · Cyprès 30 · Platane 30 · Pin de Wollemi 35 · Araucaria 40 | Araucaria, 40 m |
| 2 | Marginocéphales (« tête à bordure ») | cornes | Pachycéphalosaure (dôme, 0) · Protocératops (collerette, 0) · Centrosaure (1) · Tricératops (3, cornes de plus d'un mètre) · Torosaure (3) · Pentacératops (« cinq cornes ») | Pentacératops |
| 3 | Raptors | taille, griffes | Archaeoptéryx 0,5 m · Microraptor 0,77 · Vélociraptor 2 · Oviraptor 2 · Troodon 2,2 (« odon », la dent) · Deinonychus 3,4 (griffe de 13 cm) · Gallimimus 6 · Utahraptor 6 (griffe de 24 cm) | Utahraptor, plus grande griffe des raptors |
| 4 | Armures | ancienneté | Scutellosaure 196 Ma · Scélidosaure 193 · Stégosaure 155 (cerveau gros comme une noix) · Kentrosaure 155 · Minmi 120 · Euoplocéphale 75 · Edmontonia 72 · Ankylosaure 66 | Ankylosaure, le dernier |
| 5 | Théropodes moyens | taille | Invictibellatrix 3,5 m (mégaraptor, longues griffes aux mains) · Arcovénator 5 (de Provence, dents en couteau) · Calétodraco 6 (de Normandie) · Cératosaure 6 · Cryolophosaure 6,5 · Afrovénator 7 · Dilophosaure 7 · Carnotaure 8 · Baryonyx 9 (griffe de 31 cm) | Baryonyx et sa griffe |
| 6 | Becs de canard | taille, chute sur les dents | Maiasaura 9 m · Saurolophe 9 · Corythosaure 9 · Iguanodon 10 (pique sur le pouce) · Parasaurolophus 10 · Edmontosaure 12 | Edmontosaure : jusqu'à 1000 dents qui repoussent |
| 7 | Longs cous | taille | Plateosaure 8 m · Amargasaure 10 · Camarasaure 15 · Jobaria 17 · Brachiosaure 22 · Apatosaure 22 · Diplodocus 26 · Titanosaure 31 | Titanosaure, 31 m |
| 8 | Théropodes géants, final | taille | Albertosaure 9,5 m · Allosaure 9,5 · Therizinosaure 10 · Tarbosaure 12 · Carcharodontosaure 13 (dents de requin) · Giganotosaure 13 · T-Rex 13 (60 dents de 20 cm) · Spinosaure 15 | Spinosaure, 15 m |

Alternance mangeurs de plantes / chasseurs (demande de Papa Yann, pour l'équilibre). Fin en face-à-face : les plus
grands mangeurs de plantes (longs cous), puis les plus grands chasseurs. Dents : pas de nombre de dents pour les
raptors dans les fiches (seulement le Troodon, « la dent qui blesse ») ; à fact-checker si on les veut.
Réservoir : 19 plantes, 53 dinos.

Pièges relevés, à tenir à l'écriture :
- Gallimimus et Utahraptor font tous deux 6 m. Gallimimus n'est pas un vrai raptor : la chute dit « le plus grand des raptors ».
- Therizinosaure est rangé chez les théropodes mais mange des plantes : pas de « tous féroces ».
- Tricératops et Torosaure font 3 cornes chacun, Stégosaure et Kentrosaure ont le même âge, Carcharodontosaure, Giganotosaure et T-Rex font 13 m : vers en paire, pas de « avant / après ».
- Titanosaure est le plus long de l'app, pas de tous les dinos connus.
- Marginocéphales = cératopsiens + pachycéphalosaures : le mot juste pour la famille « cornus » de l'app, Pachycéphalosaure compris.

Pas dans la chanson (pas des dinos) : mer (7), ciel (3), avant les dinos (5), mammifères (7), Titanis.

## Paroles v3 (2026-11-09, refrain R07, à valider)

Choix de Papa Yann le 2026-11-09 : R07 avec départ de course (`essais/01-les-familles-en-rang/e04-2026-11-08-refrains/r07-chantons-leurs-noms-B-course.mp3`).
Ce qui lui plaît, c'est le rythme de la musique, pas l'idée de course : le départ reste en intro, une seule
fois, et les couplets sont ceux de la v2 sans changement. Seuls l'intro et le refrain changent (L-024).

[Intro] (parlé, de plus en plus vite)
On est prêts ? Attention…
Le plus de cornes, les plus longues dents, le plus grand de tous…
À vos marques… Prêts… C'est parti !

[Refrain] (chanté, grand chœur)
Petits, adorables,
Grands et redoutables !
Dans la meute, dans le troupeau,
Qui est le plus fort ? Le plus beau ?
Chaque famille a son champion :
Chantons fort leurs noms !

[Couplet 1 — Les plantes] (chanté, doux, ça monte)
D'abord, tout en bas, la mousse sur la pierre,
Le nénuphar ouvre sa fleur sur la rivière !
Puis l'herbe fine, et le cycas,
Qui pousse déjà depuis le Trias !
La prêle géante monte, monte encore,
La fougère en arbre, plus haut, plus fort !
Le magnolia offre ses premières fleurs,
Le ginkgo : trente mètres de hauteur !
Et qui chatouille les nuages, alors ?
L'Araucaria : quarante mètres ! Record !

[Pont] (parlé) Toutes ces feuilles… Miam ! Qui vient les croquer ?

[Couplet 2 — Les marginocéphales] (parlé : « Les marginocéphales, les têtes à bordure… On compte les cornes ! »)
Pas de corne, un crâne épais : Pachycéphalosaure !
Une collerette : Protocératops… pas de corne encore !
Une corne en croissant sur le nez : Centrosaure !
Trois cornes : Tricératops, et Torosaure !
Cinq pointes ! Qui est le champion, alors ?
Pentacératops : « cinq cornes », c'est son nom ! Record !

[Refrain]

[Pont] (chuchoté) Chut… Ça bouge dans les fougères… Les raptors ! Du plus petit… au plus grand !

[Couplet 3 — Les raptors] (rap rapide, chaque nom bien articulé)
Archaeoptéryx : des plumes et des dents,
Le tout premier oiseau, cinquante centimètres seulement !
Microraptor : quatre ailes, c'est rigolo,
Vélociraptor, comme un dindon, au galop !
Oviraptor, papa poule, couve ses œufs,
Troodon, des dents qui coupent, attention les yeux !
Deinonychus, une griffe de treize centimètres,
Son nom veut dire « griffe terrible »… et ce n'est pas pour la fête !
Gallimimus court, court, à cinquante à l'heure,
Utahraptor, griffe de vingt-quatre : le plus grand ! N'aie pas peur !

[Pont] (parlé) Ouf… ils sont partis. Et maintenant ? Les armures ! Du plus ancien… au plus récent !

[Couplet 4 — Les armures] (chanté en rythme, lourd)
Scutellosaure, « petit bouclier »,
Scélidosaure, des os bien rangés !
Stégosaure et Kentrosaure, même époque,
Des plaques, des piques, quelle drôle de coque !
Minmi, le petit d'Australie,
Euoplocéphale, sa massue : boum ! Quel bruit !
Edmontonia, piquant comme un hérisson,
Et le dernier, blindé comme un char : Ankylosaure, champion !

[Refrain]

[Pont] (parlé, grondant mais drôle) Grrr… Les chasseurs reviennent. Les théropodes ! D'abord les moyens…

[Couplet 5 — Les théropodes moyens] (rap rapide, chaque nom bien articulé)
Invictibellatrix, c'est le premier ici :
Le mégaraptor d'Europe, c'est lui !
Arcovénator, de Provence, en France,
Calétodraco, de Normandie, quelle chance !
Cératosaure, une corne sur le nez,
Cryolophosaure, trouvé tout près du pôle gelé !
Afrovénator, du désert du Sahara,
Dilophosaure, deux crêtes, le voilà !
Carnotaure, des cornes de taureau,
Baryonyx pêche les poissons dans l'eau !

[Pont] (parlé) Splash ! Et là, dans le marais… des becs de canard !

[Couplet 6 — Les becs de canard] (chanté, joyeux)
Maiasaura, « bonne mère-lézard »,
Veille sur son nid, tôt et tard !
Saurolophe et Corythosaure, crête en l'air,
Iguanodon, un pique au pouce, quelle affaire !
Parasaurolophus souffle dans sa trompette,
Tou-tou-tou ! Sa crête fait la fête !
Et le plus grand, Edmontosaure, attention :
Jusqu'à mille dents ! Ça en fait, des dents, non ?

[Refrain]

[Pont] (parlé, la terre tremble) Boum… boum… Ça, ce sont les longs cous !

[Couplet 7 — Les longs cous] (chanté, ample)
Plateosaure, déjà là au Trias,
Amargasaure, des épines sur le cou, tu vois ça ?
Camarasaure croque des branches dures,
Jobaria du Sahara, quelle allure !
Brachiosaure, la tête à treize mètres de haut,
Comme un immeuble de quatre étages, c'est beau !
Apatosaure, qu'on appelait Brontosaure,
Diplodocus, sa queue claque comme un fouet : boum, encore !
Titanosaure : trente et un mètres, le plus long de nos géants,
Boum, boum, la terre tremble sous ses pas pesants !

[Pont] (parlé, tendu) Mais… qui arrive là-bas ? Les plus grands chasseurs… Les géants !

[Couplet 8 — Les théropodes géants] (rap mitraillette, de plus en plus fort, toujours articulé)
Albertosaure, Allosaure, neuf mètres et demi,
Therizinosaure, presque un mètre de griffes… et il mange des feuilles, lui !
Tarbosaure, le T-Rex d'Asie,
Carcharodontosaure, dents de requin, c'est parti !
Giganotosaure, treize mètres, aussi grand
Que le T-Rex et ses soixante dents !
Des dents plus longues que ta main… Mais le plus long, alors ?
Quinze mètres ! Le voilà : SPINOSAURE !

[Refrain final] (deux fois, la 2e plus fort, tout le monde chante)

[Outro] (parlé) Et toi… ta famille préférée, c'est laquelle ?

Style : le texte de style de R07-B tel quel (c'est lui qui a donné le rythme), y compris « Départ parlé comme
une course, puis le tempo accélère ».
Durée estimée : environ 5 minutes (déduit, non mesuré).

## Paroles v2 (2026-11-08, structure v4, à valider)

Consignes de Papa Yann : dire ce qu'on fait, des transitions qui racontent, des passages mitraillette mais
toujours articulés, une mélodie, une idée, une énergie par couplet. Tous les faits viennent des fiches.

[Intro] (parlé, voix de conteur, sur un bourdon de biniou)
Écoute… Il y a très, très longtemps,
dans la grande forêt des dinosaures,
chaque famille se met en rang.
On compte les cornes, on mesure les géants…
Prêts ? En avant !

[Refrain] (chanté, grand chœur)
Ho-hé ! Ho-hé ! Voici le clan,
Et les dinos marchent en rang !
Sous la fougère et sous le vent,
Ils sont forts et ils sont grands !
Ho-hé ! Ho-hé ! Tape du pied,
La légende va défiler !

[Couplet 1 — Les plantes] (chanté, doux, ça monte)
D'abord, tout en bas, la mousse sur la pierre,
Le nénuphar ouvre sa fleur sur la rivière !
Puis l'herbe fine, et le cycas,
Qui pousse déjà depuis le Trias !
La prêle géante monte, monte encore,
La fougère en arbre, plus haut, plus fort !
Le magnolia offre ses premières fleurs,
Le ginkgo : trente mètres de hauteur !
Et qui chatouille les nuages, alors ?
L'Araucaria : quarante mètres ! Record !

[Pont] (parlé) Toutes ces feuilles… Miam ! Qui vient les croquer ?

[Couplet 2 — Les marginocéphales] (parlé : « Les marginocéphales, les têtes à bordure… On compte les cornes ! »)
Pas de corne, un crâne épais : Pachycéphalosaure !
Une collerette : Protocératops… pas de corne encore !
Une corne en croissant sur le nez : Centrosaure !
Trois cornes : Tricératops, et Torosaure !
Cinq pointes ! Qui est le champion, alors ?
Pentacératops : « cinq cornes », c'est son nom ! Record !

[Refrain]

[Pont] (chuchoté) Chut… Ça bouge dans les fougères… Les raptors ! Du plus petit… au plus grand !

[Couplet 3 — Les raptors] (rap rapide, chaque nom bien articulé)
Archaeoptéryx : des plumes et des dents,
Le tout premier oiseau, cinquante centimètres seulement !
Microraptor : quatre ailes, c'est rigolo,
Vélociraptor, comme un dindon, au galop !
Oviraptor, papa poule, couve ses œufs,
Troodon, des dents qui coupent, attention les yeux !
Deinonychus, une griffe de treize centimètres,
Son nom veut dire « griffe terrible »… et ce n'est pas pour la fête !
Gallimimus court, court, à cinquante à l'heure,
Utahraptor, griffe de vingt-quatre : le plus grand ! N'aie pas peur !

[Pont] (parlé) Ouf… ils sont partis. Et maintenant ? Les armures ! Du plus ancien… au plus récent !

[Couplet 4 — Les armures] (chanté en rythme, lourd)
Scutellosaure, « petit bouclier »,
Scélidosaure, des os bien rangés !
Stégosaure et Kentrosaure, même époque,
Des plaques, des piques, quelle drôle de coque !
Minmi, le petit d'Australie,
Euoplocéphale, sa massue : boum ! Quel bruit !
Edmontonia, piquant comme un hérisson,
Et le dernier, blindé comme un char : Ankylosaure, champion !

[Refrain]

[Pont] (parlé, grondant mais drôle) Grrr… Les chasseurs reviennent. Les théropodes ! D'abord les moyens…

[Couplet 5 — Les théropodes moyens] (rap rapide, chaque nom bien articulé)
Invictibellatrix, c'est le premier ici :
Le mégaraptor d'Europe, c'est lui !
Arcovénator, de Provence, en France,
Calétodraco, de Normandie, quelle chance !
Cératosaure, une corne sur le nez,
Cryolophosaure, trouvé tout près du pôle gelé !
Afrovénator, du désert du Sahara,
Dilophosaure, deux crêtes, le voilà !
Carnotaure, des cornes de taureau,
Baryonyx pêche les poissons dans l'eau !

[Pont] (parlé) Splash ! Et là, dans le marais… des becs de canard !

[Couplet 6 — Les becs de canard] (chanté, joyeux)
Maiasaura, « bonne mère-lézard »,
Veille sur son nid, tôt et tard !
Saurolophe et Corythosaure, crête en l'air,
Iguanodon, un pique au pouce, quelle affaire !
Parasaurolophus souffle dans sa trompette,
Tou-tou-tou ! Sa crête fait la fête !
Et le plus grand, Edmontosaure, attention :
Jusqu'à mille dents ! Ça en fait, des dents, non ?

[Refrain]

[Pont] (parlé, la terre tremble) Boum… boum… Ça, ce sont les longs cous !

[Couplet 7 — Les longs cous] (chanté, ample)
Plateosaure, déjà là au Trias,
Amargasaure, des épines sur le cou, tu vois ça ?
Camarasaure croque des branches dures,
Jobaria du Sahara, quelle allure !
Brachiosaure, la tête à treize mètres de haut,
Comme un immeuble de quatre étages, c'est beau !
Apatosaure, qu'on appelait Brontosaure,
Diplodocus, sa queue claque comme un fouet : boum, encore !
Titanosaure : trente et un mètres, le plus long de nos géants,
Boum, boum, la terre tremble sous ses pas pesants !

[Pont] (parlé, tendu) Mais… qui arrive là-bas ? Les plus grands chasseurs… Les géants !

[Couplet 8 — Les théropodes géants] (rap mitraillette, de plus en plus fort, toujours articulé)
Albertosaure, Allosaure, neuf mètres et demi,
Therizinosaure, presque un mètre de griffes… et il mange des feuilles, lui !
Tarbosaure, le T-Rex d'Asie,
Carcharodontosaure, dents de requin, c'est parti !
Giganotosaure, treize mètres, aussi grand
Que le T-Rex et ses soixante dents !
Des dents plus longues que ta main… Mais le plus long, alors ?
Quinze mètres ! Le voilà : SPINOSAURE !

[Refrain final] (deux fois, la 2e plus fort, tout le monde chante)

[Outro] (parlé) Et toi… ta famille préférée, c'est laquelle ? Ho-hé !

Vérifié dans les fiches : tailles et ordres de chaque série, Trias du cycas et du Plateosaure, régions
(Australie, Provence, Normandie, Sahara, Antarctique, Asie), griffes (13, 24 cm, près d'un mètre), dents
(Archaeoptéryx, Troodon, 1000 pour l'Edmontosaure, 60 pour le T-Rex), tête du Brachiosaure à 13 m, Gallimimus
à 50 km/h, « griffe terrible » pour Deinonychus.
Durée estimée : environ 5 minutes (déduit du nombre de vers, non mesuré).

## Refrains, 2e série (2026-11-08)

Consigne de Papa Yann : le mot « famille », meute / troupeau, chasseurs / brouteurs, terrible / adorable, les
champions de chaque famille, d'autres sons que « Ho-hé » (boum boum, cha, « mais qui ? LES FAMILLES »).
Rimes dites à voix haute ; vers de 6 à 11 syllabes, faits pour être criés en chœur.

1. Les voilà
   Boum, boum ! Cha-cha ! Les voilà ! / Mais qui ? LES FAMILLES ! Tout le monde est là ! /
   Chasseurs en meute, brouteurs en troupeau, / Chacun son champion, chacun son drapeau !
2. Formidables
   Terribles ou adorables, / Les familles sont formidables ! /
   En meute ils chassent, en troupeau ils broutent, / Les champions arrivent : écoute, écoute !
3. Mon kiki
   C'est parti, mon kiki ! / Les familles, toutes ici ! /
   Qui mâche des feuilles ? Qui chasse au galop ? / Les champions sont là, levez le drapeau !
4. Grrr et miam
   Grrr pour les chasseurs, miam pour les brouteurs, / Chaque famille a son champion de cœur ! /
   En meute, en troupeau, en rang, en avant, / Les plus forts, les plus beaux, les plus grands !
5. Boum-tchak
   Boum, tchak ! Boum, tchak ! Qui arrive là ? / Les familles ! Les familles ! Les voilà ! /
   Terribles chasseurs, gentils brouteurs, / Un, deux, trois : qui est le meilleur ?
6. Question-réponse (soliste / chœur)
   — Qui chasse en meute ? — LES CHASSEURS ! / — Qui broute en troupeau ? — LES BROUTEURS ! /
   — Et qui est le champion de sa famille ? / — Le plus fort, le plus grand, celui qui brille !
7. Chantons son nom
   Petits, adorables, / Grands et redoutables ! / Dans la meute, dans le troupeau, /
   Qui est le plus fort ? Le plus beau ? / Chaque famille a son champion : / Chantons fort son nom !
8. Badaboum
   Le troupeau broute, la meute court, / Badaboum, badaboum, roulez tambours ! /
   Famille par famille, tous en rang, / Voici les champions, les plus grands !
9. À vos marques
   Qui a le plus de cornes ? Qui a les plus longues dents ? / Dans chaque famille, cherche le champion… maintenant ! /
   Brouteurs, chasseurs, / À vos marques… prêts… PARTEZ !
10. La parade
   Pam, pam, pam ! Voici la parade, / Les familles en rang, quelle cavalcade ! /
   Les gentils brouteurs, les chasseurs terribles, / Chacun son champion, c'est pas possible !

## Refrains proposés (2026-11-08)

Consigne de Papa Yann : celtique, proche de la nature, de la force, de la grandeur, du légendaire.
Syllabes comptées vers par vers (7 ou 8, sauf le n°9, en chant libre), rimes dites à voix haute.
Aucun ne dit l'ordre d'un couplet : ils marchent pour toutes les familles.

1. Le clan des géants
   Ho ! Hé ! Le clan des géants, / Marche au fond des bois, tout puissant ! /
   Fougères, tonnerre et rochers, / Les familles vont défiler ! /
   Ho ! Hé ! Plus fort, en avant, / Les dinos, légendes du temps !
2. Tambours de la Terre
   Boum, boum, tambours de la Terre, / Les dinos font trembler les pierres ! /
   Dans la forêt et dans le vent, / Chacun sa place et son rang !
3. Légendaires
   Ils sont grands, ils sont légendaires, / Gravés dans la roche et la terre ! /
   Ho-hisse, chante avec le clan : / Les dinos marchent en rang !
4. Éternels
   Écoute gronder les géants, / Plus forts que l'orage et le vent ! /
   Des racines jusqu'au ciel, / Les familles, c'est éternel !
5. La grande tribu
   Hé-ho ! La grande tribu, / Les plus forts qu'on ait jamais vus ! /
   Dans la vallée, dans la forêt, / Les dinos défilent au complet !
6. Rois des forêts
   Rois des forêts, rois des montagnes, / Le pas géant nous accompagne ! /
   Ho ! Ho ! Frappe dans tes mains, / Les dinos sont sur le chemin !
7. Le volcan chante
   Le volcan gronde, le vent chante, / Toute la légende est vivante ! /
   Et famille après famille, / Sous le soleil, tout scintille !
8. Le clan compte
   Un, deux, trois, le clan s'avance, / Quatre, cinq, six, la terre danse ! /
   Sept, huit, neuf, ils sont légendaires, / Dix ! Les géants de la Terre !
9. Forts comme la montagne
   Forts comme la montagne, / Libres comme le vent, /
   Ho ! Les dinos nous accompagnent, / Depuis la nuit des temps !
10. Les légendaires (choisi pour l'essai audio)
   Ho-hé, les légendaires ! / Ho-hé, les rois de la Terre ! /
   Corne, griffe, plaque ou dent, / Chacun sa force et son rang !

## Paroles v1 (autre chat, avant la structure v2)

[Intro] (parlé) On range les dinos, famille par famille ? C'est parti !

[Refrain]
Un, deux, trois, compte avec moi,
Range-les du bout des doigts !
Une famille, et tous en rang,
Chacun sa place, différent !
Dino, dino, on compte encore,
Dino, dino, plus fort, plus fort !

[Couplet 1 : Cératopsiens] (parlé : « Les cératopsiens… on compte les cornes ! »)
Juste un bec : Yinlong, Archaeocératops,
Leptocératops et Protocératops !
Des bosses : Pachyrhinosaure,
Achélousaure en a encore !
Une corne au nez : Centrosaure,
Corne en crochet : Einiosaure !
Deux au front : Zunicératops,
Et puis Albertacératops !
Trois cornes : Chasmosaure, Torosaure,
Titanocératops… et encore :
Le plus connu : Tricératops !
Cinq pointes : Pentacératops !
Plein de piques : Styracosaure,
Et le record, qui l'a, alors ?
Quinze cornes : Kosmocératops,
Le grand champion des cératops !

[Refrain]

[Couplet 2 : Raptors] (parlé : « Les raptors… du plus petit au plus grand ! »)
Moins d'un mètre : Mahakala,
Et Microraptor, le voilà !
Un mètre : Sinornithosaure,
Hespéronychus, Bambiraptor !
Plus d'un mètre : Buitreraptor,
Saurornitholestes, Linhéraptor,
Deux mètres : le Dromaeosaure,
Et le fameux Vélociraptor !
Plus de trois mètres : Deinonychus,
Son nom : « griffe terrible », en plus !
Cinq mètres : Austroraptor,
Dakotaraptor, Achillobator !
Six mètres ! Le plus grand, le record :
C'est l'Utahraptor !

[Refrain]

[Couplet 3 : Thyréophores] (parlé : « Les thyréophores, porteurs de boucliers… du plus ancien au plus récent ! »)
Scutellosaure, Scélidosaure,
Huayangosaure, Gigantspinosaure !
Tuojiangosaure, Kentrosaure,
Et des plaques : le Stégosaure !
Dacentrurus, Miragaia,
Au Crétacé, voici Gastonia !
Minmi, puis Sauropelta,
Et Borealopelta !
Euoplocéphale, à massue,
Edmontonia, piquante et bossue !
Et le dernier : Ankylosaure,
Blindé comme un char, il est fort !

[Refrain]

[Couplet 4 : Ornithopodes] (parlé : « Les ornithopodes… du plus petit au plus grand ! »)
Ornithopodes : pieds d'oiseau,
Et un bec au bout du museau !
Hypsilophodon, tout petit,
Dryosaure : c'est parti !
Thescélosaure, Camptosaure,
Tenontosaure, Ouranosaure !
Muttaburrasaure, Maiasaura,
Bonne mère-lézard, hip hip hourra !
Saurolophe et Corythosaure,
Lambéosaure, crête encore !
Iguanodon, et son pouce pointu,
Parasaurolophus, turlututu !
Douze mètres : Edmontosaure,
Quinze mètres : Shantungosaure !

[Refrain]

[Couplet 5 : Théropodes] (parlé : « Et pour finir… les théropodes ! Du plus petit… au plus géant ! »)
Théropodes, presque tous féroces,
Du tout petit jusqu'au colosse !
Compsognathus, petit, petit,
Cœlophysis, quel appétit !
Cératosaure, Cryolophosaure,
Dilophosaure, Majungasaure !
Carnotaure, Gorgosaure,
Baryonyx et Albertosaure !
Allosaure, Therizinosaure,
Torvosaure, Acrocanthosaure !
Tarbosaure, Carcharodontosaure,
Giganotosaure, et T-Rex encore !
Le plus long chasseur, c'est qui, alors ?
Quinze mètres : SPINOSAURE !

[Refrain final] (deux fois, la 2e plus fort)

[Outro] (parlé) Et toi, ton préféré, c'est lequel ?

## Prompt de style (ElevenLabs Music)

Piste de Papa Yann (2026-11-08) : rap sur musique celtique, rythme et texte en avant, refrain chanté en chœur, entraînant. Voix d'enfants ou d'adultes, peu importe, tant qu'il y a des chœurs.
Références en tête : Tri Yann, Manau. Elles ne vont jamais dans le prompt (droits) : on décrit le son
(cornemuse, flûte, violon, bodhrán, rap clair, chœur). Prompt à écrire ensemble.

Ancienne proposition de l'autre chat, écartée : hip-hop funk 98 BPM (trop proche de « Les dinos dansent le funk »).

## Plan de composition

<à faire une fois paroles et style validés>

## Génération

### Essai 1 — 2026-11-08, 30 s, refrain n°10 + 4 vers rappés

- Fichier : `studio/chansons/essais/01-les-familles-en-rang/e01-2026-11-08-refrain10-celtique-30s.mp3` (non publié)
- Plan envoyé tel quel à `compose_music` : styles globaux celtic folk rap, french lyrics, bagpipes, tin whistle,
  fiddle, bodhran frame drum, driving stomping beat, energetic and catchy, group chorus singing, epic legendary
  mood, clear diction, around 100 bpm (exclus : english lyrics, dark, aggressive, screaming, distorted guitars,
  slow ballad). Sections : Intro 4 s instrumentale · Refrain 12 s (n°10, chœur) · Couplet 14 s rappé :
  « Invictibellatrix, griffes aux mains, / Arcovénator, de Provence il vient ! /
  Calétodraco, cousin du Carnotaure, / Baryonyx harponne, griffe dehors ! »
- Mesures : 30,0 s, −11,4 LUFS, 0,1 s de silence en tête.
- Crédits : compteur à 99 894 avant et juste après (pas encore mis à jour, ou Music décompté à part : à revoir).
- Crédits : 412 (compteur 99 894 avant, 100 306 un peu après).
- Écoute de Papa Yann : rejeté. Accent québécois, son bof, peu mélodieux, paroles inaudibles (L-022).

### Essai 2 — 2026-11-08, 40 s, mode prompt (topo + paroles)

Mêmes paroles que l'essai 1 (refrain n°10 + les 4 vers), pour ne comparer que le style.
Topo (29 mots, méthode paroles + topo court, L-022) : « Folk-rock breton de fest-noz et rap français rapide mais
mélodieux, accent de France, voix claire devant, grand chœur enjoué au refrain, bombarde, biniou, harpe celtique,
violon, bodhrán, rythme d'an-dro. » Repères de Papa Yann hors prompt : Tri Yann, Manau, débit rapide, enjoué.
- GO de Papa Yann. `compose_music` en mode `prompt` : topo ci-dessus, puis « Paroles : » et refrain / couplet / refrain
  de l'essai 1, `music_length_ms` 40000.
- Fichier : `studio/chansons/essais/01-les-familles-en-rang/e02-2026-11-08-breton-40s.mp3` (non publié)
- Mesures : 40,1 s, −11,4 LUFS, 0,4 s de silence en tête.
- Crédits : compteur à 100 306 avant et juste après (mise à jour en retard, comme à l'essai 1).
- Écoute de Papa Yann : rejeté. « Incroyablement nul », paroles incompréhensibles, fouillis, accent bizarre.
  Cause trouvée dans le code : l'outil ne demande que l'ancien modèle `music_v1` (L-023).

### Essai 3 — 2026-11-08, 40 s, modèle music_v2_5 par appel direct

- GO de Papa Yann (« retente une passe, au moins on compare la même chose »). Mêmes paroles que les essais 1 et 2.
- Changements : modèle `music_v2_5` (au lieu de `music_v1` par défaut) et topo de 30 mots qui dit « français de France, sans accent ».
- Commande : `node studio/chansons/scripts/composer.mjs studio/chansons/essais/01-les-familles-en-rang/e03-2026-11-08-breton-v2_5-40s.prompt.txt studio/chansons/essais/01-les-familles-en-rang/e03-2026-11-08-breton-v2_5-40s.mp3 40000 music_v2_5`
- Mesures : 40,0 s, 48 kHz 192 kb/s, −10,4 LUFS, pas de silence en tête (padding 250 ms à ajouter avant publication).
- Crédits : compteur 100 306 puis 100 856 (+550, essai 2 et/ou 3, mise à jour en retard).
- Écoute de Papa Yann : attendue.


### Lot de refrains — 2026-11-08, 10 versions, music_v2_5

- GO de Papa Yann : refrains 1, 6, 7 (fin « Chantons fort leurs noms »), 8, 9, chacun en A (refrain seul ×2, 30 s)
  et B (départ de course parlé qui accélère, puis refrain ×2, 35 s). Même topo breton que l'essai 3.
- Fichiers et textes envoyés : `studio/chansons/essais/01-les-familles-en-rang/e04-2026-11-08-refrains/` (`.prompt.txt` à côté de chaque `.mp3`).
- Mesures : durées justes, volume entre −10,3 et −13,9 LUFS.
- Crédits : compteur 100 856 puis 105 871 (+5 015, essai 3 compris si son décompte était en retard).
- Écoute de Papa Yann : attendue.

### Essai 5 — 2026-11-21, chanson entière 4:42, raté (L-026)

- Généré depuis une session cloud, avec une **autre version** des paroles que cette fiche : refrain « Un, deux, trois,
  compte avec moi », style manouche + rap, noms réécrits phonétiquement (« Espéronikuss », « Daïnonikuss »…), plus
  Afrovénator, Arcovénator, Invictibellatrix, Tsintaosaure. Route proscrite : `compose_music` (music_v1) avec plan détaillé.
- Fichiers : `studio/chansons/essais/01-les-familles-en-rang/e05-2026-11-21-manouche-v1-plan-282s.mp3` (+ `.plan.json`).
- Crédits : ~3 900.
- Écoute de Papa Yann (2026-11-21) :
  - beaucoup de mots incompréhensibles, articulation mauvaise ;
  - enregistrement et orchestration « très passables » ;
  - refrain « pas ouf du tout » ;
  - environ un quart des dinos lui sont inconnus et absents de nos listes (quelques petits, d'accord, mais pas autant) ;
  - impression que « nos paroles » n'ont pas été données, ou pas de la bonne manière. C'est vrai : ce n'était pas cette fiche.

### Direction pour la reprise (Papa Yann, 2026-11-21)

- **Son de studio impeccable** : mixage propre, voix devant, diction nette, chaque nom compréhensible.
- **Plus rap** : rythme entraînant et entêtant.
- **Pas de guitare.**
- **Fond orchestral de conte musical pour enfants** : Papa Yann cite « Pierre et le loup ». Repère hors prompt uniquement
  (titre existant interdit dans le prompt) ; le traduire en sons : bois (hautbois, clarinette, basson, flûte), cordes, cors,
  timbales, en motifs légers sous le rap.
- **Refrain à réécrire** : « Un, deux, trois… » rejeté. Rappel : R07 B (`e04`) avait été retenu pour son rythme.
- **Noms** : recentrer sur les dinos de nos listes (encyclopédie de l'appli, `site/js/dinos-data.js`), garder quelques petits
  moins connus seulement. Garder Afrovénator, Arcovénator, Invictibellatrix, Tsintaosaure (demande du 2026-11-21).
  Noms obscurs de l'essai 5 à revoir en priorité : Mahakala, Espéronykus, Buitréraptor, Zunicératops, Akélousaure,
  Aïniosaure, Albertacératops, Titanocératops, Huayangosaure, Gigantspinosaure, Calétodraco.
- **Articulation** : deux causes probables, à séparer au prochain essai : la route proscrite (music_v1 + plan, L-026) et
  les respellings phonétiques à l'arrache. Prochain essai : paroles de cette fiche, topo de 20 à 30 mots,
  `composer.mjs` music_v2_5, **40 s d'abord**, après GO.
- Prononciation tranchée : Deinocheirus avec un « ch » (« Dé-i-no-ché-i-rus »), voir le TODO de reprise de branche.

## Paroles chantées (version publiée, e19)

Lues par le lecteur du site (`scripts/gen-musique-data.mjs`). Source : `essais/01-les-familles-en-rang/paroles-chantees-2026-12-10.txt`, noms en orthographe d'encyclopédie.

[Intro - spoken, showman voice]
Mesdames, messieurs, petits et grands, ce soir, les dinos défilent en rang !
Ouvre grand les yeux : les voilà !

[Chorus]
Petits, adorables,
Grands et redoutables !
Dans la meute, dans le troupeau,
Qui est le plus fort ? Le plus beau ?
Le rideau s'ouvre, le cœur bat fort :
Qui sont les prochains ? Encore, encore !

[Spoken]
Le grand concours des cornes va commencer !
On compte !
[Verse 1]
Premier en piste, toc, tête dure : Pachycéphalosaure,
Pas une corne… mais un crâne dur et fort !
Un bec qui croque, zéro corne : Protocératops,
Petit cornu sans corne, il salue, hop !
Une corne au nez, des milliers de copains : Centrosaure,
Tout le troupeau applaudit encore !
Trois cornes, le public crie : Tricératops !
Trois aussi, la collerette à trous : Torosaure !
Cinq pointes, quelle tête : Pentacératops !
Le jury hésite… qui gagne, alors ?
Quinze cornes et crochets : Kosmocératops !
Le champion des cornes, médaille d'or !

[Chorus]
Petits, adorables,
Grands et redoutables !
Dans la meute, dans le troupeau,
Qui est le plus fort ? Le plus beau ?
Le rideau s'ouvre, le cœur bat fort :
Qui sont les prochains ? Encore, encore !

[Spoken]
Chut… ça bouge dans les fougères !
Les raptors, du plus petit au plus grand !
[Verse 2]
Raptor, raptor, montre ton pied :
Une griffe tueuse, en crochet, relevée !
Un invité surprise descend du ciel :
Archéoptéryx, des dents, des plumes, des ailes !
D'arbre en arbre, quatre ailes : Microraptor,
Grand comme un dindon : Vélociraptor !
Gros cerveau, le malin : Troodon, encore !
Il bondit, griffe terrible : Deinonychus,
Il file comme une voiture : Gallimimus !
Six mètres, la plus grande griffe : Utahraptor !
Mais qui arrive, ses bras immenses tendus ?
Onze mètres, la main terrible : Deinocheirus !

[Chorus]
Petits, adorables,
Grands et redoutables !
Dans la meute, dans le troupeau,
Qui est le plus fort ? Le plus beau ?
Le rideau s'ouvre, le cœur bat fort :
Qui sont les prochains ? Encore, encore !

[Spoken]
Sonnez, trompettes !
Les chevaliers en armure, du plus ancien au plus récent !
[Verse 3]
Il y a très longtemps, les premiers sont petits :
Scutellosaure, Scélidosaure, en petite armure, les voici !
Puis le Jurassique sort ses piques et ses plaques :
Kentrosaure, Stégosaure, attention, ça claque !
Au Crétacé, un drôle de petit : Minmi,
On cherche encore sa tête… mais son armure est ici !
Euoplocéphale, même les yeux blindés,
Edmontonia, des épines aux épaules, bien pointées !
Et pour finir, le dernier des chevaliers : l'Ankylosaure,
Une forteresse sur pattes, sa massue frappe fort !

[Chorus]
Petits, adorables,
Grands et redoutables !
Dans la meute, dans le troupeau,
Qui est le plus fort ? Le plus beau ?
Le rideau s'ouvre, le cœur bat fort :
Qui sont les prochains ? Encore, encore !

[Spoken]
Tuuut !
L'orchestre des becs de canard, du plus petit au plus grand !
[Verse 4]
Pieds d'oiseau, bec au museau,
Ils broutent, ils veillent, en troupeau !
Tsintaosaure, sa crête ronde sur la tête,
Corythosaure, son casque chante peut-être : quelle fête !
Maïasaura, bonne mère, veille au nid,
Apporte à manger à ses petits !
Iguanodon, pouce pointu, ça pique !
Parasaurolophus : tuuut ! Une crête en musique !
Et le plus grand, jusqu'à mille dents, encore :
Douze mètres, c'est l'Edmontosaure !

[Chorus]
Petits, adorables,
Grands et redoutables !
Dans la meute, dans le troupeau,
Qui est le plus fort ? Le plus beau ?
Le rideau s'ouvre, le cœur bat fort :
Qui sont les prochains ? Encore, encore !

[Spoken]
Écoute ces pas !
Le grand final : les chasseurs, du plus petit au plus géant !
[Verse 5]
Tap, tap, tap, les petits pas d'abord :
Invictibellatrix, Arcovenator !
Tam, tam, ça grossit, ça vient, ça court :
Caletodraco, Cératosaure, à leur tour !
Cryolophosaure, crête au vent, Afrovenator,
Dilophosaure, deux crêtes, Carnotaure, cornes de taureau, encore !
Boum, boum, la terre tremble, voici les grands chasseurs :
Baryonyx le pêcheur, l'Allosaure, gueule ouverte, en chasseur !
Thérizinosaure, griffes immenses… lui, il broute, quelle douceur !
BOUM, BOUM ! Tarbosaure, Giganotosaure, T. rex, attention !
Mais le plus long chasseur… écoute bien son nom :
Quinze mètres : Spinosaure !

[Final chorus]
Petits, adorables,
Grands et redoutables !
Dans la meute, dans le troupeau,
Qui est le plus fort ? Le plus beau ?
Le rideau se ferme, on applaudit fort :
Quel spectacle ! Encore, encore !

[Outro - spoken]
Quel spectacle incroyable !
Et toi, ta famille préférée, c'est laquelle ?
