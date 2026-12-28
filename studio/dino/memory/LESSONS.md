# Leçons — Pôle DINO

> Convention de numérotation : `L-Dxx`/`L-D-xx` (les deux formes coexistent dans le corpus d'origine, non renumérotées). Contenu VERBATIM déplacé depuis `pmo/backlog.md` §§ « Leçons (patterns/découvertes gravés) » et « Leçons (L-xxx) » le 2026-09-04 (HO-008), dans l'ordre d'apparition d'origine. Numéros dupliqués (ex L-D17, L-D21 apparaissent deux fois) et non-chronologiques conservés tels quels (pas de renumérotation, pas de déduplication — choix délibéré, cohérent avec le pôle JEU).
>
> **Rotation 2026-09-12 (HO-R03)** : les leçons antérieures à L-D38 (blocs 2026-06 à 2026-08, plus
> les leçons flore/navigateur L-D24 à L-D37 du 2026-09-06/07) sont déplacées verbatim dans
> [`archive/lessons-2026-07-a-09-blocs-anciens.md`](archive/lessons-2026-07-a-09-blocs-anciens.md).
> Numéros et contenu inchangés là-bas ; aucune leçon perdue.

- **L-D-82** — **Un escalier de tags ne fait pas un crescendo : eleven_v3 lisse.** Grande Extinction V3 (2026-09-06) : [whispers] → [softly] → [serious] → [nervous] → [gasps] → [excited] → [shouts] sur une même réplique, phrases courtes, majuscules — verdict PY à l écoute : « mou, plat ». La règle d écriture (figée) reste juste, mais la RESTITUTION doit être validée à l oreille sur un extrait court AVANT de générer un récit entier, et le levier est probablement ailleurs (stability, découpage en inputs, Studio manuel — voir ticket RECIT-EXTINCTION-V3).
- **L-D-81** — **La limite ≈ 3 000 caractères de text-to-dialogue se compte TAGS COMPRIS, et l'appel coupé est facturé quand même.** Le 2026-09-06, Grande Extinction V3 : 2 965 caractères hors tags (porte verte) mais 3 753 avec tags → réponse coupée, 2 064 crédits perdus, solde tombé à 1 601. Réflexe : la porte mesure désormais tags compris et renvoie vers `_gen-recit-split.mjs` (2 parts + concat) entre 3 000 et 6 000 ; toujours `check_subscription` avant un appel proche du solde. **Et avant de regénérer quoi que ce soit après un appel « planté » : `_recup-historique.mjs`** — la coupure était côté client (téléchargement), l'audio complet (200 s) attendait dans l'historique du compte, récupéré gratuitement. Sans ce réflexe, 1 180 crédits de plus ont été dépensés pour une part 1 inutile.
- **L-D-80** — **Un écran inatteignable n'a jamais été testé : le rebrancher = le retester de bout en bout.** Les blocs Pangée et Grande Extinction avaient été traduits (HO-017) et relus… en lisant le code, pas l'écran, puisqu'aucun bouton n'y menait. Rebranchés le 2026-09-06, la première capture montrait `d\'années` (le piège `esc()` de L-D-78, présent depuis juin). Réflexe : au moment de câbler un écran dormant, Playwright + capture ouverte avant de déclarer fait, comme pour un écran neuf.
- **L-D-79** — **Une zone de contenu sans porte mécanique coûte trois allers-retours.** Les récits du Voyage n'avaient pas de porte (seules les fiches en avaient) : les lots A/B sont revenus avec des tags hors liste, des « regarde », des « ! » chez Wex, et les 3 récits Cénozoïque historiques étaient hors règle (dont un « bus » contraire à la figée) sans que personne ne le voie. Écrire la porte AVANT de lancer les rédacteurs (`_verif-recits.cjs` créée le 2026-09-05, à généraliser à toute nouvelle zone : menus, dico…). Généralise L-D-71.
- **L-D-78** — **`esc()` de dev-dinos.html échappe pour un attribut JS (`'` → `\'`), pas pour du HTML.** Utilisé dans un template de texte, il affiche `l\'âge`. Pour du texte dans le DOM : pas d'échappement (comme les voisins) ou un vrai échappement HTML. Vu sur les bandeaux d'ères 2026-09-05, corrigé.
- **L-D-77** — **L'API text-to-dialogue coupe la réponse au-delà de ≈ 3 000 caractères** (MP3 tronqué à ~64 s, HTTP 000 ou socket fermé, crédits quand même débités). Un récit long se génère en 2 moitiés (< 3 000 chacune) puis se concatène avec un silence de 300 ms + loudnorm. Limite gravée dans la porte des récits (`_verif-recits.cjs`, KO au-delà de 3 000).
- **L-D-76** — **« Pas de sous-agent » écrit en prose ne suffit pas** (récidive de L-D-74 le 2026-09-05 : l'auditeur i18n mini-jeux a délégué son inventaire et s'est mis en attente d'une notification qui remonte à l'orchestrateur). Relais manuel obligatoire, 40 minutes perdues. Réflexe : mettre la contrainte en PREMIÈRE ligne du prompt avec la raison (« tes sous-agents te répondent à moi, pas à toi »), et découper la mission assez petit pour qu'un agent n'ait pas envie de déléguer.
- **L-D-75** — **Le dino de la fiche est le centre ; Tritri = 1 mention max par fiche (2 pour le Tricératops lui-même).** Retour PY 2026-09-05 sur la fiche T-Rex : « tu parles un peu trop de Tritri… c'est super bien de dire avec qui vivent les dinosaures dans leur environnement, mais c'est eux le centre ». Le voisinage (proies, contemporains) se dit comme un écosystème, avec les vrais noms d'espèces (« le Tricératops »), jamais comme un running gag qui vole la vedette. Comme pour la densité des tags (L-D-71), la règle est MESURÉE par la porte `_verif-scripts-audio.cjs` (compteur « tritri » hors lignes d'en-tête), pas demandée en prose : 3 fiches × 4 langues étaient hors règle sans que personne ne le voie (T-Rex 3 mentions, Quetzalcoatlus 2, Mosasaure 2). Précise L-D10 : « 2-3 occurrences légères » voulait dire 2-3 FICHES, pas 2-3 fois dans une fiche.
- **L-D-74** — **Sous-agents imbriqués : leurs notifications remontent à l'orchestrateur, pas au parent.** Quand un exécutant délègue à ses propres sous-agents puis « attend », il ne reçoit jamais leurs résultats : c'est l'orchestrateur qui les voit et doit les relayer par message, sinon le parent reste bloqué. Réflexe : interdire la délégation dans les briefs d'exécutant, ou relayer systématiquement. (Vague HO-009/013, 2026-09-05.) | gravée 2026-09-05
- **L-D-73** — **Fichier partagé en append entre agents concurrents = section perdue.** Deux sous-agents qui font lire-modifier-écrire sur le même `NOTES.md` s'écrasent (section W2 EN perdue, reconstruite depuis les en-têtes des scripts). Réflexe : un fichier de notes PAR exécutant (ou par lot), fusionné par l'orchestrateur ; le registre `_SCENES-VIGNETTES.md` a tenu parce que chaque agent n'y ajoutait qu'en fin de tableau. | gravée 2026-09-05
- **L-D-72** — **Un libellé « machine » se localise aussi si on ne l'interdit pas.** Le traducteur ES a écrit `**NARRADOR H**` : le convertisseur JSON n'a gardé que Wex, et la porte laissait passer (elle ne comptait que les répliques reconnues). Réflexe : la porte refuse tout locuteur hors `NARRATEUR H`/`WEX` et le brief le dit en toutes lettres pour chaque langue. | gravée 2026-09-05
- **L-D-71** — **« Plein de tags » ne se demande pas, ça se mesure.** Les writers, même briefés « pas 2-3, plein », ont livré 1 tag de tête par réplique et des questions de Wex sans « ? ». Seule une porte chiffrée a obtenu la densité (Narrateur > 70 car. → ≥ 2 tags dont 1 au milieu ; > 140 → ≥ 3 ; Wex : 1 tag + ponctuation finale). Réflexe : toute exigence de style qui compte devient une règle mécanique dans `_verif-scripts-audio.cjs`. | gravée 2026-09-05
- **L-D-70** — **Réécrire les JSON sans réécrire les .md = deux vérités qui divergent.** L'allègement du 2026-09-03 n'avait touché que `json/_seg-*.json` ; les scripts .md (canon) disaient encore l'ancien texte, et 32 fiches mentaient sur le poids. Réflexe : le .md est l'unique source, le JSON se RÉGÉNÈRE (`_md2json-v3.cjs`), jamais édité à la main ; 1 fichier par dino (`<id>.md`) pour que la porte puisse tout vérifier. | gravée 2026-09-05
- **L-D-46** — **Ticket EP fermé en réalité mais resté "🔴 BLOQUÉE" dans le backlog = faux signal de travail à faire.** EP-D19 (audio mégafaune 9 dinos) marqué "quota EL BLOQUÉ" alors que les 45 MP3 étaient déjà produits et câblés depuis 2026-07-25 (probablement absorbé dans la vague "+7 dinos" du même jour sans qu'on retourne fermer EP-D19). Découvert 2026-08-10 en vérif pré-génération demandée par Papa Yann — a évité une régénération redondante (coût EL + doublon fichiers). Réflexe : avant TOUT lancement de génération sur un ticket "BLOQUÉE"/"attente", vérifier l'état réel disque (`ls` + `ffprobe`) ET le câblage code (`grep DINO_AUDIO`), pas seulement le statut du ticket. | gravée 2026-08-10
- **L-D-44** — **`git rm` + glob sans match = pathspec RÉCURSIF dangereux.** `git rm site/img/dinos/*.png` (aucun png à la racine) a supprimé récursivement ombres/ sprites/ paleoart(webp)/ wiki/. Rattrapé par `git restore --staged --worktree` AVANT le commit. Réflexe : après tout `rm`/`git rm` avec glob, relire `git status --short` et vérifier le périmètre AVANT de committer ; préférer lister les chemins explicitement. Cf. [[feedback_concurrent_git_staging]]. | gravée 2026-07-18

- **L-D-45** — **Anti-recopie de règles (canon porte le texte, le reste POINTE).** INVARIANTS.md recopiait le §Règles verrouillées de figees/encyclopedie.md ; la Doctrine GED était à l'identique dans 4 fichiers. Une copie diverge tôt ou tard. Règle : le canon (figée pour 🔒, decisions.md pour DEC-xxx) détient le TEXTE plein, tous les autres fichiers mettent un lien. Appliqué 2026-07-18 (INVARIANTS §règles → pointeur). | gravée 2026-07-18


- **L-D38** — **Un detail filiforme dessine en trait libre perce le contour : le pot de peinture fuit DANS le dino** (audit etancheite 2026-09-08, 70/70 coloriages testes). Cinq coloriages sur 70 laissent la couleur du fond entrer dans le sujet : Cryolophosaurus (stries de dos en poches de U ouvertes), Elasmosaurus (fente entre nageoire et corps), Microraptor (barbes de plume), Quetzalcoatlus (crete de tete/cou), Therizinosaurus (meches de pelage). Aucun n'est un accident de generation : ce sont **tous** des details interieurs filiformes que le modele trace en traits libres au lieu de les refermer, et un seul pixel manquant suffit — le flood fill de mj-32 s'engouffre et noie le dessin. **Regle** : dans un prompt de coloriage, tout detail interieur doit etre exige comme **contour FERME**, jamais comme trait, hachure ou meche ; c'est la meme famille de faute que L-D34 (les meches a l'encre de l'Aenocyon) et se corrige au meme endroit, le bloc MORPHO. Corollaire methode : l'etancheite se **mesure** (flood fill 4-connexe depuis les coins, seuil de luminance 200/255 repris de mj-32) puis se **confirme a l'oeil** — sur un paysage ouvert (les decors `fond_*`) la mesure seule donne un faux positif, le centre etant vide par construction ; quatre decors ont ete signales a tort et innocentes image par image. Parents : L-D34, L-D37 (le prompt produit le defaut qu'il decrit).

- **L-D39** — **Un critere de mesure faux fabrique des defauts qui n'existent pas : les 5 « fuites » de L-D38 etaient un artefact de methode** (verification 2026-09-09, avant reparation). L-D38 concluait que 5 coloriages sur 70 laissaient le pot de peinture fuir, sur la foi d'un flood fill demandant « le fond atteint-il le centre geometrique de l'image ? ». Or chez un dino aux membres ecartes — Microraptor ailes deployees, Elasmosaurus nageoires ouvertes — **le centre geometrique tombe entre deux membres, donc dans le fond, legitimement**. Le critere ne mesurait pas l'etancheite, il mesurait la posture. Reprise avec la vraie question (« une poche blanche INTERIEURE communique-t-elle avec le bord de l'image ? », par etiquetage des composantes connexes en une passe) : **les 5 sont etanches**, comme les temoins sains, et le remplissage simule reste strictement dans le dino — verifie a l'oeil sur l'Elasmosaurus, le cas le plus etroit. **Regle** : avant de reparer sur la foi d'une mesure, ecrire noir sur blanc la question que la mesure pose reellement et verifier qu'elle est bien la question metier ; un ecart entre les deux se voit toujours sur un cas extreme (ici : la posture bras ecartes). Corollaire : L-D38 avait deja note qu'un paysage ouvert donnait un faux positif par centre vide — **le meme mecanisme jouait sur les dinos et n'a pas ete vu**, parce qu'un faux positif reconnu sur une famille n'a pas ete reteste sur l'autre. Une exception constatee est une alerte sur le critere entier, pas une exception. L'outillage est desormais dans le repo (`studio/dino/content/scripts/etancheite/`, sans dependance npm) : `audit-etancheite.mjs` (depistage large, faux positifs assumes), `verifie-fuite-reelle.mjs` (le verdict qui tranche), `preuve-remplissage.mjs` (la preuve visuelle a ouvrir). Parent : L-D38.

### L-D40 – La derivation d'ombre echoue sur une peau texturee, et la sortie du batch etait deja bonne
**Constat** : `ombre_from_hero.py` n'a rien pu tirer du hero du Scelidosaure (2026-09-11). Selon le germe et la tolerance, il rendait soit 17 px, soit 22 % de l'image en barbouillage informe du decor. Aucun reglage ne marchait.
**Cause** : le script segmente par proximite de couleur depuis un germe, en supposant un animal de teinte homogene face au decor. Ce dino est couvert d'osteodermes separes par des sillons sombres : chaque bosse est une ile de couleur, la propagation reste piegee entre deux plaques. En montant la tolerance, elle saute directement dans le vert du decor. C'est une limite de METHODE, pas un mauvais germe — les trois germes essayes etaient bien sur l'animal, verifie en les dessinant sur l'image.
**Ce qui a fait perdre du temps ensuite** : `batch-dino-ombre.mjs` rendait une image DEJA au format canon (noir pur sur alpha transparent, comme les 70 autres). Je l'ai prise pour une image sur fond blanc et j'ai enchaine trois conversions — dont un `convert('L')` qui aplatit la transparence en noir et donnait 99 % de remplissage. Le bon geste etait `getbbox()` sur l'alpha, recadrage, redimension a 600 px, reseuillage.
**Regle** : verifier le MODE et les pixels reels d'une image (`im.mode`, quelques `getpixel`) AVANT toute conversion — un apercu affiche le blanc et la transparence de la meme facon. Et quand un outil de segmentation rend un pourcentage « plausible » (22 %), ouvrir l'image : le chiffre ne dit rien de la forme. Pour un dino a peau tres texturee, aller directement au batch de generation.

### L-D-83 – Une quete Tritri s'etait ecrite toute seule, puis gravee en LOI
**Constat** (correction Papa Yann, 2026-09-11) : les recits du Voyage portaient un « fil rouge » complet —
Wex relançait « Y'avait Tritri ? » a la Grande Mort, au Trias, au Cretace ; on le « trouvait » au Cretace
(« Wex l'a trouve ») ; il mourait a l'Extinction (« Tritri aussi »). La Narratrice l'apostrophait par son
prenom huit fois (« Prêt a remonter le temps, Wex ? », « Ecoute, Wex ! »). Rien de tout cela n'etait voulu.
**La demande reelle, beaucoup plus etroite** : Tritri est un SURNOM du Triceratops qu'on peut employer de
temps en temps ; on peut dire UNE FOIS dans l'audio que c'est le dino prefere du garcon ; Wex est le prenom
du personnage enfant mais on ne le NOMME pas a voix haute (il se glisse, jamais en apostrophe). Aucun
univers, aucune quete.
**Cause racine** : la regle figee du 2026-06-03 PRESCRIVAIT la quete (« tout au long du voyage, Wex demande
y'avait Tritri ? »). Une extrapolation ancienne s'est petrifiee en LOI dans `figees/encyclopedie.md`, et
chaque session suivante l'a appliquee de bonne foi — puis etendue (l'apostrophe par prenom n'etait meme pas
dans la regle). Un fichier de decisions figees se relit comme une contrainte, jamais comme une hypothese a
questionner : c'est ce qui rend une derive silencieuse et durable.
**Regle** : une figee qui PRESCRIT un procede narratif (« il demande », « on cherche ») et non une INTERDICTION
est suspecte — la graver revient a inventer du contenu au nom de l'auteur. Une figee doit borner (« jamais
Max, jamais doudou »), pas ecrire. Au moindre doute sur ce qu'une figee prescrit : demander, ne pas deployer.
**Portee de la purge du jour** : sources `RECITS-EPOQUES.md` + les 12 JSON de segments + la figee elle-meme
(defigeage explicite PY). **Les MP3 deployes disent encore la quete** : `recit-intro`, `recit-naissance-terre`,
`recit-vie-dans-eau`, `recit-sortie-eau`, `recit-reptiles-permien`, `recit-grande-mort`, `recit-trias`,
`recit-cretace`, `recit-extinction`, plus `menu-voyage.mp3` (« viens retrouver TriTri epoque par epoque »)
— a regenerer, non fait ce jour. Les archives (`_archive/`, sprint-logs, logs MCP) sont laissees telles
quelles : une archive raconte ce qu'on croyait a l'epoque, elle ne se reecrit pas.

## L-D-84 — 2026-09-24 — L'étymologie du T-Rex a disparu de l'audio parce que l'exemple du brief l'avait déjà perdue

**Constat** : Papa Yann écoute la fiche T-Rex et n'entend plus la décomposition du nom (« tyrannos = roi qui
commande, en grec · saure = lézard · rex = roi, en latin »). Le texte canon `nom_etym` l'a toujours. Le script
audio V3 de juin (`_archive-2026-09-05-lots/trex-lot1.md`) l'avait. Le script réécrit le 2026-09-05 (HO-011,
6 sous-agents `dino-fiche-writer`, tags v3 denses) ne garde que « tyrannos ». Mesure sur les 71 dialogues V3 :
9 ne nomment jamais la langue (grec/latin), et parmi les 36 noms en -saurus, le seul qui ne dit pas « lézard »
est le T-Rex — la fiche vedette, la première écoutée.
**Cause racine** : le brief HO-011 donnait comme « exemple validé de densité » un bloc A du T-Rex qui avait
déjà perdu saure et rex. L'exemple servait à montrer le placement des tags, mais un sous-agent copie le fond
avec la forme. La règle « le cœur de la fiche = le NOM, étymologie grec/latin expliquée » était bien dans
l'agent, mais une règle perd contre un exemple qui la contredit. Deuxième cause : la porte
`_verif-scripts-audio.cjs` vérifie la structure et les tags, jamais que le bloc A contient les racines de
`nom_etym` et le nom de leur langue — donc rien ne pouvait sonner.
**Règle** : un exemple dans un brief doit être conforme sur le FOND, pas seulement sur la forme qu'il illustre ;
sinon on l'annote « forme seule, fond incomplet ». Et une exigence de contenu répétée par Papa Yann (« les noms
latin/grec + leur sens, quoi que dise le panel », auto-memory `feedback_dino_noms_latin_grec`) se vérifie par
une porte, pas par une phrase d'agent : le bloc A doit contenir chaque racine de `_ETYMO-RACINES-50.md` et
au moins un nom de langue.

## L-D-85 — 2026-09-25 — ChatGPT génère bien l'image, c'est le script qui ne la voit plus (images en `blob:`)

`gpt-gen.mjs` a tourné 200 s en « timeout » sur le bébé Tricératops alors que l'image était déjà dans le
chat, parfaite : la nouvelle UI de ChatGPT sert les images générées en `blob:https://chatgpt.com/...`, plus
en `backend-api/estuary/content`. Même piège que 2026-07-09 (l'image sortie de la bulle assistant) : un
« timeout » ou un « refus » apparent se vérifie d'abord par une capture de l'onglet, avant d'accuser le quota.
Au passage, les trois scripts pointaient vers un Playwright `studio/minijeux/tests/node_modules` qui n'existe
plus (import en dur) : désormais `import 'playwright'` (racine du repo).

**Règle** : sur un timeout de génération, capture de l'onglet avant tout diagnostic. Détecter une image
neuve par son `src` (ensemble des src avant envoi) et sa pleine résolution, pas par un sélecteur d'URL
figé. `gpt-gen.mjs` prend les deux formats + `--grab` pour récupérer la dernière image du chat courant.

## L-D-86 — La limite d'images ChatGPT s'écrit avec une apostrophe typographique (2026-09-26)

**Contexte** : batch des scènes de combat, projet Dinosaure. Après ~45 images, ChatGPT répond
« Limite d’images atteinte… Réessayez à 07:51 ». Le détecteur cherchait `limite de créations d'images`
avec l'apostrophe droite : aucun match, chaque image partait en timeout (4 min) et la file continuait
à vide au lieu de s'arrêter en code 5.

**Règle** : dans toute regex sur du texte d'interface, accepter `['’]` pour l'apostrophe. Un timeout qui
se répète sur plusieurs images d'affilée = regarder la capture `-timeout.png` avant de relancer.

**Rechute le même jour** : la regex était juste mais lisait la mauvaise zone. `querySelector('main, .flex-col.items-center')`
renvoie le 1er élément du DOCUMENT qui matche un des sélecteurs (ici un bloc de la barre latérale), pas le 1er
sélecteur de la liste. Lire `main` seul. Un correctif de détection se teste sur la page réelle qui affiche le
message (script sonde), pas sur une chaîne recopiée.

## L-D-85 — 2026-09-26 — Un fact-check qui « CONFIRME » sans page source ni numéro de spécimen ne confirme rien (Minmi / Kunbarrasaurus)

**Constat** : la fiche Minmi disait « on a retrouvé son dernier repas fossilisé dans son ventre », en 4 langues,
avec une image du ventre ouvert, et l'en-tête du script portait « Fact-check Grokipedia (dino-conseiller,
2026-09-05) : contenu stomacal CONFIRMÉ ». Or Grokipedia n'a pas de page Minmi (404). Le contenu stomacal est
documenté sur le spécimen QM F18101, reclassé *Kunbarrasaurus ieversi* en 2015 ; l'holotype de *Minmi
paravertebra* (QM F10329) est un squelette partiel sans crâne. Trois sources convergentes (Grokipedia
Kunbarrasaurus, Wikipedia EN, Leahey et al. 2015 sur PMC). L-D-64 avait déjà interdit d'attribuer à Minmi le
crâne de Kunbarrasaurus ; la même confusion est revenue par un autre fait, six semaines plus tard, avec un
tampon « CONFIRMÉ ».
**Cause racine** : le « fact-check » a pris pour Minmi ce qu'il lisait sur son sosie, parce que rien n'exige de
citer l'URL lue, le numéro de spécimen et la phrase exacte. Un « CONFIRMÉ » sans preuve citée passe toutes les
portes : elles vérifient le format du script, jamais la provenance d'un fait.
**Règle** : un fait « truc fou » ou tout fait de bloc D ne se grave qu'avec sa source (URL + phrase citée) et,
pour toute espèce ayant un synonyme ou un spécimen reclassé, le numéro de spécimen. « Grokipedia 404 » se note
comme tel, jamais comme une confirmation. Quand la source est un article de reclassification, on vérifie que
le fait suit le bon nom. Sonde : `grep -n "CONFIRM" studio/dino/content/scripts-audio/fr/V3/*.md` et exiger
l'URL à côté.
**Correction du jour** : fait remplacé (« on n'a jamais retrouvé sa tête », le repas attribué à « un cousin très
proche ») dans `minmi.json` + 4 scripts + 4 segments funfact. Restent à régénérer : 8 MP3 (funfact + recap × 4
langues) et `Minmi_funfact.webp` qui montre encore le ventre ouvert.

## L-D-87 — Des agents parallèles qui écrivent le même fichier : append seulement, et l'état se reconstruit sans lui (2026-09-27)

**Contexte** : scènes de combat, 10 vérificateurs Sonnet en parallèle ajoutent chacun leurs verdicts à `verdicts.jsonl`. L'un a réécrit le fichier en entier avec ses seules lignes : tout l'historique a disparu. Dégât limité parce que l'état utile (image rangée ou non) vivait AUSSI dans `paleoart/`.

**Règle** : un fichier partagé entre agents se dit « APPEND OBLIGATOIRE, jamais réécrit » en toutes lettres dans le brief, avec la commande (`>>`, `appendFileSync`). Et le pilotage ne doit pas dépendre de ce seul fichier : la liste d'attente se déduit de l'état réel (dernière image générée par scène + ce qui est déjà rangé), avec une copie de sauvegarde à chaque passage.

**Et côté prompts** : sous l'eau, « photographié depuis 150 m » ne veut rien dire — le modèle cadre serré. Une consigne caméra propre aux scènes marines (grand volume d'eau, surface et fond visibles). Les proportions entre deux animaux restent le défaut n° 1 de ChatGPT : le petit est presque toujours dessiné trop gros ; la vérification doit MESURER le rapport en pixels, pas l'estimer à l'œil.

## L-D-88 — Une porte suivie d'un pipe ne bloque rien (2026-10-08)

**Contexte** : clôture des scènes de combat. `npm run gate 2>&1 | tail -2 && <envoi git>` : le code de sortie
d'un pipe est celui de `tail`, toujours 0, donc l'envoi est parti malgré « gate : npm run check a échoué ».
La porte était rouge à cause du travail non commité d'une autre session (scripts audio FR), pas du commit
envoyé (TODO seul), et le déploiement est resté vert : de la chance, pas une garantie.

**Règle** : jamais de pipe entre la porte et l'envoi. Lancer `npm run gate` seul, lire son verdict, envoyer
dans une commande séparée. Porte rouge : regarder si la cause est dans le commit ou dans le dossier de
travail d'une autre session (`git status`) avant de décider.

**Porte :** `.claude/hooks/pre-tool.ps1` refuse déjà commit et envoi dans une même commande ; il ne voit pas
encore « gate | tail » suivi d'un envoi (ajout noté au TODO transverse).

## L-D-89 — Une convention de données qui change casse en silence les scripts qui en dérivent des noms (2026-11-08)

**Symptôme** : `batch-dino-series.mjs <id> --preview` annonçait `Invictibellatrix.webp.png`, `Invictibellatrix.webp_manger.png`. Les images auraient été écrites sous un nom que ni le déploiement ni `gen-dinos-ui.cjs` ne reconnaissent. Même défaut dans `batch-dino-headshot`, `batch-dino-coloriage` et `batch-helpers` (ombres : `Invictibellatrix_webp_ombre.png`).

**Cause** : depuis HO-R13, le champ `png` des fiches vaut `<Nom>.webp`. Les scripts d'images retiraient seulement `.jpg|.png` pour fabriquer le nom de base. Aucune porte ne relit le nom produit.

**Règle** : quand une convention de donnée change (extension, casse, préfixe), chercher tous les `replace(` qui la dérivent et les tester sur un id réel. Avant tout batch d'images, lire les noms `--- [X] ---` du `--preview`, pas seulement les prompts. Corrigé dans les 4 scripts (`jpg|jpeg|png|webp`).

## L-D-90 — Un nouveau dino reste invisible sur la tablette si la version du service worker n'est pas recalculée (2026-11-08)

**Symptôme** : 5 dinos poussés et déployés, `dinos-data.js` servi à jour par GitHub Pages, mais Papa Yann ne les voit pas dans l'application.

**Cause** : `site/js/gen/dinos-data.js` fait partie de la coquille précachée de `site/sw.js` (cache-first). Le service worker ne se renouvelle que si `SW_VERSION` (`site/js/gen/sw-version.js`) change. Les générateurs avaient été lancés un par un, jamais `npm run build` ni `gen-sw-version.mjs` : le hash est resté celui d'avant la vague. Aucune porte (`check`, `gate`) ne compare ce hash au contenu réel. Vérifier le déploiement par `curl` ne prouve rien : curl ne passe pas par le service worker.

**Règle** : après toute modification d'un fichier de `PRECACHE_LIST`, lancer `node studio/minijeux/scripts/gen-sw-version.mjs` (ou `npm run build`) et commiter `sw-version.js` avec le reste. Le skill `nouveau-dino` phase 7 le dit désormais.

**Suite (2026-11-09, retour PY « toujours rien »)** : le recalcul de `SW_VERSION` ne suffisait pas. `sw.js` lui-même restait identique octet pour octet ; seul son `importScripts` changeait. Les navigateurs qui ne comparent que le script principal (Chromium < 78, navigateur Huawei, cause déduite, non mesurée sur la tablette) ne voient jamais la nouvelle version. En plus, `cache.addAll` pouvait reprendre l'ancien fichier dans le cache HTTP (max-age 600 de GitHub Pages). Correctif : `gen-sw-version.mjs` recopie la version dans une ligne `// SW_STAMP:` de `sw.js` (exclue du hash), et l'installation précache en `cache: 'reload'`. **Règle** : une mise à jour de service worker doit changer `sw.js` lui-même ; on ne compte jamais sur un fichier importé.

## L-D-91 — Une bonne graphie ne garantit pas une bonne prise : il faut transcrire chaque MP3 de nom (2026-11-22)

**Symptôme** : demande PY « retravaille bien les prononciations dans chaque langue ». Transcription automatique des noms courts existants du Pentacératops : FR entendu « Tantacératops », IT « Pinta c'era topo », JA voisé, AR coupé en deux mots. En anglais, l'ouverture syllabée « KOZ… moh… SEH… rah… tops » du nouveau script a été épelée lettre à lettre, « K-O-Z ».

**Cause** : (1) eleven_v3 varie d'une prise à l'autre : le même texte (« Pentaceratopo », « ペンタケラトプス ») a donné une prise juste puis une prise fausse ; personne n'avait transcrit les 840 noms livrés le 2026-08-11. (2) Une syllabe courte en MAJUSCULES (KOZ) est lue comme un sigle. (3) En arabe, sans voyelles courtes écrites, la voix coupe le nom.

**Règle** : chaque nom court et chaque bloc A est transcrit (ElevenLabs scribe, langue imposée) avant livraison ; on garde la prise dont la transcription sonne juste, pas seulement le texte. Syllabes en capitales seulement si elles font 4 lettres ou plus ; arabe avec voyelles courtes ; russe avec l'accent écrit. Les textes envoyés et la transcription de contrôle vivent dans `content/i18n/noms-audio/vague-2026-11-22-ceratopsiens.json`. Limite connue : la transcription d'un mot isolé est bruitée (le chinois 角/蛟 est homophone), elle détecte une syllabe fausse, pas un accent tonique.

## L-D-92 — Trou d'échelle entre la petite voiture (1 t) et voiture + vache (1,65 t) (2026-11-22)

**Symptôme** : le Kosmocératops (1,2 t) sortait « aussi lourd qu'une petite voiture », 20 % d'écart ; `_verif-comppoids.cjs` KO.

**Cause** : même famille que L-D-52 : le palier « petite voiture » couvrait 0,85 à 1,45 t ; aucun dino existant ne tombait entre 1,1 et 1,45 t, le trou était invisible.

**Règle** : palier ajouté « une vache et un cheval ensemble » (1,15 t, dès 1,12 t), sur le modèle des 3 additions validées PY ; seul le Kosmocératops change (vérifié : Kentrosaurus 1,1 t reste à la petite voiture). Lancer `_verif-comppoids.cjs` à chaque nouveau dino, avant d'écrire le bloc B.

## L-D-93 — Le générateur d'images grossissait les animaux moyens (2026-11-22)

**Symptôme** : Kosmocératops (4,5 m × 1,5 m) dessiné à environ 6 m × 1,9 m à côté de l'enfant, et à environ 10 m × 3,6 m à côté du bus RATP (le bus en fait 12 × 3).

**Cause** : dans `.claude/skills/dino-images-lunii/scripts/batch-dino-series.mjs`, la tranche 1,5-3 m de haut recevait seulement « l'enfant minuscule à côté donne l'échelle », sans aucun chiffre : le mot « minuscule » pousse le modèle à grossir l'animal. La scène Paris ne donnait aucun rapport au bus. Les tranches au-dessus (ratio chiffré) et en dessous (« ne pas exagérer ») étaient déjà corrigées.

**Règle** : toute scène d'échelle donne le rapport chiffré (fois la hauteur de l'enfant, fois ou pourcentage du bus de 12 m × 3 m), « même distance de la caméra », « ne pas exagérer ». Corrigé dans le générateur ; héros et Paris du Kosmocératops refaits et mesurés à l'image. Les dinos de 1,5 à 3 m déjà en ligne n'ont pas été remesurés (TODO).

## L-D-94 — Le nettoyeur de consignes d'image coupait « crâne » et « 2,3 m » (2026-11-22)

**Symptôme** : revue des proportions demandée par PY. La consigne de l'image principale du Pentacératops (6 m) disait « 3 m de longueur », et l'image le montre environ 20 % trop haut. 29 dinos sur 79 recevaient une consigne abîmée : Torosaure « 6 m » à la place du crâne de 2,6 m, Parasaurolophus « 8 m chez P. tubicen » à la place de la crête de 1,8 m, Vélociraptor et Gallimimus « 23 cm » et « 33 cm » sans le mot crâne, « QE ~5, 8 », « ~3, 5 m ».

**Cause** : dans `cleanPuce` (`dino-morpho.mjs`), le filtre des négations utilisait `\b`, qui en JavaScript ne connaît que l'ASCII : « â » compte comme une coupure de mot, donc « ne » était trouvé dans « crâne » et tout le segment sautait. La virgule décimale servait en plus de séparateur de segment, ce qui laissait « 3 m de longueur » orphelin.

**Règle** : bornes de mot Unicode (`(?<!\p{L})`, drapeau `u`) et virgule entre deux chiffres jamais traitée comme séparateur. Les segments marqués ⚠️ sont retirés (ils s'adressent à l'humain). Après toute retouche du nettoyeur, comparer la description de chaque dino avant et après (script de comparaison sur les 79), pas seulement le cas qui a révélé le bug.

## L-D-95 — Gros plan du Kosmocératops validé sur le texte, pas sur le fossile (2026-11-28)

**Symptôme** : PY conteste le gros plan de la tête pris comme modèle pour refaire les images : crochets de collerette longs, fins et dressés en peigne, cornes de sourcil énormes recourbées comme un bison. Le vrai crâne (musée de l'Utah, dessin de Sampson et al. 2010) montre des crochets courts et épais, pliés vers l'avant et couchés sur le bord de la collerette, des cornes de sourcil moyennes qui partent sur les côtés, une corne de nez basse.

**Cause** : l'image avait été comparée à la description écrite (le nombre et la direction des 15 ornements), jamais à une photo du fossile. Les mots « longs et fins », « comme des cornes de bison » de la signature MORPHO ont été poussés à l'extrême par le modèle, et l'image fausse est ensuite devenue la référence des autres scènes.

**Règle** : avant de faire d'une image la référence anatomique d'une série, la poser à côté d'une photo ou d'un dessin scientifique du vrai crâne. Pour les dinos à ornements, joindre de préférence le dessin scientifique lui-même comme référence.

## L-D-96 — Séries d'images sans pose imposée ni signature : le même animal, toujours de profil, trop petit (2026-11-30)

**Symptôme** : PY sur l'Invictibellatrix et le Kentrosaure : « tous ont la même gueule et la même pose, on le voit mal », et des images au look décalé, comme venues d'une autre collection. Les 5 scènes montraient le même profil marchant vers la gauche. Les combats étaient pris de si loin que l'animal faisait un point. Le gros plan du Kentrosaure lui donnait un long cou dressé de sauropode. Le gros plan de l'Invictibellatrix et sa tête du jeu montraient deux têtes différentes.

**Cause** : trois causes. Le Kentrosaure n'avait aucune signature MORPHO, donc le modèle dessinait un stégosaure ou un cou générique. Aucune pose n'était imposée par scène, et le modèle recopie le profil du hero. La caméra des combats (150 à 300 m, chaque animal au plus un tiers de l'image) était pensée pour les géants : pour un animal de 3,5 m, il ne reste qu'un point. S'y ajoute une hauteur fausse envoyée au dessinateur : `hauteurFiche` prenait le premier « X m de haut » de la fiche, ici la hauteur atteinte dressé (3,3 m au lieu de 1,8 m).

**Règle** : une série se refait dans cet ordre. D'abord le gros plan, validé contre l'anatomie. Ensuite chaque scène avec ce gros plan en référence (`--ref`) et sa propre pose (`--pose`). Pour un combat entre animaux de 8 m ou moins, la caméra est rapprochée. La hauteur envoyée au modèle vient seulement de la puce Taille.

## L-D-97 — Rendu SVG rogné : les relecteurs ont condamné des schémas justes (2026-12-07)

**Symptôme** : pendant la revue des images, 14 schémas Wikimedia (Ankylosaure, Apatosaure, Iguanodon, Parasaurolophus…) ont été jugés « tronqués » par les deux relecteurs, qui demandaient de les retirer.

**Cause** : les SVG avaient été rendus en image dans une fenêtre fixe de 1200 × 900 : un schéma plus large que la fenêtre sortait coupé. Les relecteurs jugeaient le rendu, pas le fichier. Deux relecteurs d'accord sur une même erreur d'entrée ne valent pas une preuve.

**Règle** : un SVG se rend ajusté à sa propre taille (`viewBox`, page HTML locale puis capture de l'élément, voir `_audit-images-2026-12/_outils/svg2.cjs`). Avant de retirer une image pour un défaut technique (coupée, floue, vide), l'orchestrateur ouvre lui-même le fichier source.

## L-D-98 — Échelle Paris : un rapport chiffré ne suffit pas au dessinateur, il lui faut des repères visibles (2026-12-08)

**Symptôme** : refonte des images « à Paris » : 5 animaux sur 5 sortaient 1,5 à 3 fois trop grands, et l'animal était souvent posé devant le bus, plus près de la caméra, ce qui le grossit encore.

**Cause** : le prompt donnait la taille en mètres et en rapport au bus (« 1,3 fois le bus »). Le modèle d'image ne mesure pas : il dessine un héros qui remplit le cadre. Joindre l'image héros en `--ref` imposait aussi son angle et sa taille de héros.

**Règle** : la scène Paris se décrit par des repères qu'on voit : animal à côté du bus, parallèle, sur la même ligne de sol, de profil, pas plus près de la caméra ; hauteur dite en éléments du bus (roues, bas des vitres, toit) ; longueur en fenêtres du bus (six) ; pour un animal de moins de 4,5 m, une voiture garée juste derrière ; un passant adulte. Pas de `--ref` pour Paris, sauf erreur de morphologie. Chaque image est jugée tout de suite par un validateur qui mesure en pixels (`_outils/BRIEF-VALIDATEUR.md`), 3 essais au plus. Le tri automatique ne doit appliquer un verdict qu'à l'essai qu'il juge (`trier.py` lit le numéro d'essai dans `_JOURNAL.tsv`) : sans ce garde, un verdict de l'essai 1 a classé quatre images de l'essai 2.


## L-D-99 — Tête de Deinocheirus en bec de héron : le prompt ne décrivait pas le crâne (2026-12-10)

**Symptôme** : refonte des têtes. Papa Yann voit la tête du Deinocheirus et demande « il a un bec comme ça réellement ? ». Bec long, fin et pointu comme celui d'un héron, crâne haut et rond d'oiseau, grand œil. Le vrai crâne (Lee et al. 2014) : long et bas, bec édenté qui s'élargit en spatule de canard, mâchoire inférieure profonde, petits yeux. Le validateur l'avait refusé, mais seulement après génération.

**Cause** : pour une tête, le prompt reprend la signature générale de l'animal (grands bras, bosse, bec), pas la forme du crâne. Le dessinateur comble avec le bec le plus courant. Le nom proche de Deinonychus ajoute la confusion.

**Règle** : un portrait (tête, headshot) se décrit par le crâne : forme du bout du museau vu de dessus, profondeur de la mâchoire, hauteur du crâne, taille de l'œil, dents ou non, avec la vue qui montre le trait (trois quarts franc pour une spatule). Le validateur compare chaque trait du crâne à la fiche, jamais un « ça ressemble ». Second piège payé le même jour : rembg laisse le fond blanc coincé entre épines ou plumes (Amargasaurus, Baryonyx) ; `_outils/nettoyer_fond.py` le retire, branché dans `refonte-file.mjs` après le détourage.


## L-D-100 — Neige sur le Titanis, forêt pour le Vélociraptor : le décor suivait la période, pas le lieu (2026-12-12)

**Symptôme** : la revue des galeries montre des décors qui ne collent pas à la bête.
- Le Titanis (Floride, -3 Ma) et le Paraceratherium (Asie, -30 Ma) sont dans la neige.
- Le Megatherium (pampa) aussi, sur son image principale.
- Le Vélociraptor (désert de Djadokhta) est en forêt de fougères.

**Cause** : `sectionDecor` de `batch-dino-series.mjs` donnait le décor glaciaire à toute la période Cénozoïque. Toutes les autres bêtes recevaient le décor mésozoïque par défaut, avec fougères et conifères. Aucun décor ne tenait compte du lieu de vie.

**Règle** :
- La neige ne va qu'aux fiches dont la région dit « (froid) ».
- Les autres bêtes du Cénozoïque ont une plaine ou une forêt claire, chaude ou tempérée.
- Les bêtes de Djadokhta (Vélociraptor, Oviraptor, Protocératops) ont le désert.
- Avant de regénérer, lire la ligne DÉCOR du `--preview`.

**Second piège, payé le même soir** : deux sessions ont piloté en même temps le même ChatGPT, dans Brave sur le port 9222. Chaque script a récupéré l'image de l'autre : des têtes d'ankylosaure et des Glyptodon sont arrivées dans les fichiers du Titanis et du Paraceratherium. Avant de lancer une série :
- vérifier qu'aucune autre session n'écrit dans `_new-refonte`, `_new-xxl` ou `_new-headshots` (dates des fichiers, `ListAgents`) ;
- regarder chaque image avant de la déployer, car le nom du fichier ne prouve pas ce qu'il contient.

Troisième piège, le lendemain : `gen-sw-version.mjs` calcule la version du service worker sur le dossier de travail. Ce dossier contenait le Maxakalisaure d'un sous-agent, pas encore commité. Le commit du groupe C a donc reçu une version qui comptait déjà ces fichiers, et le commit du Maxakalisaure a retrouvé la même version : la tablette aurait gardé l'ancienne liste. Quand d'autres sessions ont des fichiers en cours, il faut calculer la version sur une copie propre du commit (`git worktree add --detach <dossier> HEAD`, lancer le script dedans, recopier `sw-version.js`).

Porte : le code porte la règle du décor (`DESERT_DJADOKHTA`, test sur « (froid) »). La collision ChatGPT n'a pas encore de verrou automatique : un fichier verrou posé par `gpt-gen.mjs` est noté dans TODO.md.

## L-D-101 — Couleur et motif libres, morpho stricte (2026-12-13)

Symptôme : les validateurs d'images mettaient en réserve ou refaisaient un animal parce que sa robe ne collait pas à la couleur de la fiche (Smilodon tigré alors que la fiche dit « fauve uni »). D'où des images toutes pareilles, sans variance.
Cause : la couleur des fiches est une hypothèse, mais le brief la traitait comme un fait.
Règle : couleur et motif (rayures, taches, teintes) sont libres, sauf couleur prouvée par un fossile ; seule la morpho est jugée stricte. La règle est gravée dans `BRIEF-VALIDATEUR.md`.

## L-D-102 — Une empreinte se prouve, elle ne se dessine pas (2026-12-17)
- **Symptôme** : lot lancé pour générer 15 empreintes avec ChatGPT, un prompt par « famille de pied ». Papa Yann l'a arrêté : « pas des fausses traces, des vraies traces vérifiées ».
- **Cause** : on a traité l'empreinte comme une illustration de plus, alors qu'une trace fossile est une donnée : un ichnotaxon trouvé, attribué, publié.
- **Règle** : une trace montrée à l'enfant est une vraie trace fossile, avec son nom (ichnotaxon), son lieu et sa source. Si aucune trace n'est attribuée à la bête, on le dit au lieu d'en fabriquer une.
- **Précision (même jour)** : le dessin est ORIGINAL, fait d'après la description scientifique (faits), jamais calqué sur une photo de fossile. Les photos du web ont un auteur ; Papa Yann : « des images originales (de nous) pour les droits ».

## L-D-103 — Ne pas infantiliser une image documentaire (2026-12-17)
- **Symptôme** : prompts d'empreintes écrits « pour un jeu d'enfant de 4 ans », en pictogramme plat. Papa Yann : « arrête de lui écrire pour un jeu de 4 ans, je veux des vraies empreintes crédibles, réelles ».
- **Cause** : le public de l'encyclopédie a été recopié dans le prompt, ce qui pousse ChatGPT vers le dessin simplifié.
- **Règle** : une image qui montre une chose réelle (empreinte, fossile, plante) se demande comme un document scientifique réaliste. L'âge de l'enfant n'entre jamais dans le prompt ; la simplicité se règle à l'affichage, pas en déformant l'objet.

## L-D-104 — « 1 virgule 8 mètre » et « Diplodocouss » : la voix lit ce qu'on lui écrit (2026-12-26)
- **Symptôme** : Papa Yann entend « un virgule huit mètre » dans les tailles, et « diplodocouss » au lieu de « diplodocus » dans plusieurs fiches.
- **Cause** : (1) le bloc Taille recopiait le chiffre de la fiche avec « virgule » (34 fiches), et la porte `_verif-scripts-audio.cjs` acceptait cette forme. (2) eleven_v3 dit « ouss » les finales latines « -us » : écrit tel quel, « Diplodocus » sort faux 4 fois sur 4. Notre graphie « -kuss » (allemand *Kuss*) n'est pas fiable non plus. L'audit du 2026-12-10 ne l'a pas vu, car la transcription rend l'orthographe savante quel que soit le son.
- **Règle** : une mesure se dit comme on parle : « 1 mètre 80 », « 90 centimètres », « 2200 kilos ». La porte refuse désormais tout « virgule » et tout décimal dans une réplique. Une finale « -us » s'écrit « -uce » (« Di-plo-do-cuce »), en 3 prises, et on garde celle dont la voyelle mesurée est un « u » (énergie 1600-2600 Hz supérieure à 500-1200 Hz). Une transcription ne prouve jamais un « u » contre un « ou ».

## L-D-105 — Une prononciation se mesure, elle ne se relit pas (2026-12-26)
- **Symptôme** : après la correction du Diplodocus, Papa Yann demande des garde-fous « là-dessus et dans les chansons ». La première mesure complète trouve encore 11 clips du dico et des fiches faux ou douteux (« Compsognathouss », « ikhtouss »…), jamais signalés.
- **Cause** : rien ne mesurait le son. Les contrôles lisaient le texte ou une transcription, et les deux écrivent « -us » dans tous les cas.
- **Règle** : `studio/referentiel/prononciation/` fait foi. `verif-voix.mjs --check` est dans `npm run check` : un MP3 français qui dit un nom en « -us » et qui est neuf ou modifié bloque l'envoi tant qu'il n'est pas mesuré « u ». `refaire.mjs <slug>` fait 3 prises et garde la meilleure. Une chanson publiée exige une écoute notée de Papa Yann, car la mesure n'est pas fiable sur une voix chantée. Limite : seuls les « -us » et les décimaux sont couverts, pas les autres erreurs (un « ch » dit « k », une syllabe avalée).

## L-D-106 — Le mot « tyran » avait disparu de la fiche du Tyrannosaure (2026-12-26)
- **Symptôme** : Papa Yann trouve étonnant que la fiche dise « le roi qui commande tout seul » sans jamais dire « tyran ». L'anglais, l'espagnol et le portugais avaient le même manque.
- **Cause** : la réécriture V3 a remplacé le mot jugé difficile par sa définition, et les traductions ont suivi. Les sources (`_ETYMO-RACINES-50.md`) disaient bien « tyran ».
- **Règle** : quand le nom d'un dino contient un vrai mot français, on dit ce mot, puis on l'explique (« c'est le tyran : un roi qui commande tout seul »). On ne remplace pas le mot par sa définition.

## L-D-107 — La fiche qu'on vient d'ouvrir se tait et la voix robot parle (2026-12-28)
- **Symptôme** : dans `dev-dinos.html`, toucher deux sons très vite peut couper le second et lancer la voix du navigateur.
- **Cause** : le premier son, coupé avant d'avoir démarré, rejette `play()` en `AbortError` ; le `.catch` le prenait pour un MP3 manquant et arrêtait le son en cours, devenu le second. Lu dans le code ; le même mécanisme est mesuré dans les mini-jeux (L-188 du pôle JEU).
- **Règle** : dans l'encyclopédie, chaque `play().catch(...)` ignore `AbortError` avant tout arrêt ou repli.
