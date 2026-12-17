# TODO — Pôle DINO

> Tickets ouverts uniquement, 1 ligne chacun. Détail complet (historique, décisions, chiffres) dans
> `archive/backlog-2026-09-vagues.md` (vagues 2026-09-05 → 2026-09-11, rotation 2026-09-12 HO-R03) et
> `archive/backlog-fermes-2026.md` (tickets antérieurs fermés). Statuts : `[ ]` à faire · `[~]` en cours
> · `[!]` bloqué · `[?]` question ouverte.
> Revue 2026-09-25 (chaque ticket confronté au code) : fermés car faits — voix des périodes branchées (`dev-dinos.html:729`), badge audio carnotaurus/baryonyx en V3 (`dev-dinos.html:2470`), emblèmes familles tous en `.png` (plus de 404), `_new-*` vidés, drift 70/71 réconcilié (INVARIANTS = 71), ancien `site/js/dinos-data.js` supprimé, œuf décalé/sombre et bouton « Au nid » en fin de jeu (commit `3b53f1ac`). Les 4 écarts data↔récit + `oviraptor` EN ne sont plus suivis qu'ici (retirés des TODO JEU et transverse).

## Audio (bloqué quota EL, reset 2026-09-11 passé — à revérifier)

- **VOYAGE-V2 / GO** [~] — 12 récits Voyage fusionnés au canon, 12/12 audio FR régénérés et padés. EN fait (150 clips hors fiches, vérifié 2026-12-10). Détail archive.
- **EPIC-VOYAGE-V2** [~] — Refonte narrative du Voyage en épisodes enrichis, cadrage `PROPOSITION-VOYAGE-V2.md`. Détail archive.
- **RECIT-EXTINCTION-V3 / SUSPENSE** [~] — Audio jugé « mou, plat » par PY malgré l'escalier de tags ; reprise EN MANUEL prévue (session dédiée PY). Pistes à tester listées en archive.
- **AUDIO-EN-INTEGRAL** [x] — Clos 2026-12-10 : fiches EN 79/79, 150 clips hors-fiche, Voyage et dico en MP3 EN. 19 racines du dico faites ensuite (FR + EN), voir rapport `docs/handoffs/rapports/2026-12-10-audio-en-manquant.md`.
- [x] **GO PY 2026-12-10 « fais ce qu'il manque en anglais »** : fait. 31 blocs EN générés (7 derniers dinos + Patagotitan), manifeste régénéré, note Espace parents ajustée. Suite faite le même jour : les 19 racines du dico en MP3 FR + EN, plus aucune voix robot.
- [ ] **Reset ElevenLabs du 2026-10-11, à passer AVANT le reste de AUDIO-EN-INTEGRAL** (quota vérifié le 2026-09-28 : 121 391 / 121 391 consommés, extension impossible) : `tyrannosaurus-nom` et `tyrannosaurus-regime` FR (étymologie L-D-84, régime désynchronisé), `minmi-funfact` en FR, EN, ES, PT (fait faux L-D-85), puis les `-recap` par concaténation (0 crédit). Coût mesuré sur les segments : environ 3 400 crédits, moins de 3 % du mois. Le bloc A anglais du T-Rex a le même trou d'étymologie : corriger le script EN avant de le générer. + audio NOM SEUL du Scélidosaure (manque au manifest DINO_NOM_AUDIO_BY_LANG.fr) + 5 811 caractères de blocs A (EP-D22).
- **HO-012** [~] — Relecture croisée FR 71/71 PASS, polish top 10 non bloquant en cours.
- **VITESSE** [~] — Champ `vitesse_kmh` collecté (HO-009), décision d'affichage UI à trancher avec PY (**VITESSE-UI** `[?]`).
- **AUDIO-FR-35** [x] — Perime, verifie le 2026-09-13 : les 71 fiches FR ont leurs 5 blocs (nom, taille, regime, funfact, recap), 0 incomplet. Le ticket datait d'un blocage quota leve depuis.
- **ECOUTE-PY** [ ] — Papa Yann doit écouter : musiques, SFX, fiches T-Rex 4 langues.
- **EP-D-Audio-Noms-Respell** [!] — 60 noms vocaux FR à régénérer avec respellings syllabiques (à revérifier si toujours pertinent).
- **EP-D-Audio-i18n-EN/PT-BR/ES/IT/AR/RU/ZH/JA** [ ] — respellings + 60 noms MP3 par langue restante.
- **EP-D-Audio-Recap-Par-Dino** [ ] — 60 MP3 « phrase d'époque » courte par dino pour mj-31 (à revérifier).
- **NOMS-COURTS-SCELIDOSAURUS** [ ] — 70/71 noms courts dans `site/audio/dinos/<lang>/noms/` : le Scelidosaure (71e dino, ajoute le 2026-09-11) manque dans les 12 langues, verifie le 13/09. A generer avec HO-A02.
- **LANGUES-NOM-SEUL** [x] — Tranche le 2026-09-13 (PY, D-013) : seules `fr` et `en` sont proposees. `es-es`/`pt-br` (13 fiches sur 71) et les 8 langues sans fiche sont retirees de `SUPPORTED` (`site/js/lang.js`, `site/js/mj-shell.js`) et de `LANGUES` (`site/js/mur.js`). Rien n'est supprime du disque, seule la porte se ferme.
- **LUNII-MENU-EP-5** [ ] — 5 étiquettes `menu-ep-{naissance-terre,vie-dans-eau,sortie-eau,reptiles-permien,grande-mort}.mp3` manquantes, à faire avec l'étape 6 de HO-019 (compléter LUNII-VOYAGE-12 si même sujet).
- **LUNII-VOYAGE-12** [!] — Pack Lunii Voyage resté à 8 épisodes vs 12 sur le site ; étiquettes + rebuild au reset EL.
- **REFERENTIEL-96-DETTES** [ ] — 96 dettes « script modifié après le dernier MP3 » dans `studio/referentiel/_ETAT-CONTENU.md` : à acquitter ou régénérer par lot.
- **EP-D13 (flore)** [ ] — Audio ElevenLabs des fiches plantes non fait (solde bloqué) — ticket à ouvrir formellement.

- [ ] **FAITS-FR-FAUX (2026-11-04)** — trouvés en relisant l'anglais, corrigés en EN, pas en FR (audio FR déjà en ligne) : `special-pangee` bloc D « en cent ans, la longueur d'une main » (plaques ≈ 2,5 cm/an, donc ≈ 2,5 m : « du sol au plafond ») ; `special-extinction` bloc B « les Brachiosaures » meurent à la fin du Crétacé (jurassique : mettre Edmontosaure) ; `RECITS-EPOQUES.md` Diplodocus « presque une piscine olympique » (26 m contre 50), Liopleurodon 9 m « un court de tennis » (fiche : 7 m), Plateosaure « presque dix mètres » (fiche : 8 m). Corriger le texte FR puis régénérer les MP3 FR touchés (GO crédits).

## Data / branchage / dette GED
- [ ] Empreintes (traces) : 10 vraies empreintes réalistes faites (2026-12-17, dessins originaux d'après les faits de `content/sources/_audit-images-2026-12/empreintes-fossiles.md`, générateur `batch-dino-trace.mjs`). Reste : Pteranodon (3 essais ratés, piste : main et pied en deux images) ; Mosasaurus, Spinosaurus, Carnotaurus, Giganotosaurus n'ont pas de trace vérifiée, leurs anciens pictogrammes inventés sont encore dans `site/img/dinos/traces/` (à retirer avec l'accord de Papa Yann, utilisés seulement par les démos `studio/minijeux/dino-mix/`). Les empreintes ne sont affichées nulle part sur le site : où les montrer reste à décider.

- [x] **REC-2026-09-19** — Soldé 2026-09-25 : `oviraptor.chasseurs` EN corrigé (« Velociraptor, other carnivores », `studio/dino/content/i18n/en/strings.json` + régénéré). Les 4 écarts `check-coherence-data-narre` étaient tous une limite du parseur (edmontonia : nombres en toutes lettres non reconnus ; hatzegopteryx/titanis : vitesse dite en BLOC C, hors de la zone scannée) — script corrigé (cardinaux FR 0-20 + vitesse cherchée sur tout le document), 0 vrai écart de fond. `npm run check`/coherence-data-narre : 71 fiches, 0 écart.

- **EP-D-GED-08** [ ] — Renommer `dev-dinos.html` → `dinos.html` (dette nommage, priorité basse).
- **GLOSSAIRE** [~] — Vocabulaire unique (Fiche dino / Texte fiche / Script audio / Audio) à propager partout.
- [x] **ALERTE-JP** — Vérifié 2026-09-25 : data (`dinos-data.js`/JSON), script audio V3 et les 6 images paléoart (hero/headshot/manger/coloriage/écosystème/paris) de Dilophosaurus ne reprennent aucun élément Jurassic Park (pas de collerette, pas de crachat de venin, taille réelle 7 m respectée, deux crêtes anatomiquement correctes). Le script audio rappelle même explicitement la charte en commentaire. Rien à corriger.
- **EP-D-GED-03** [ ] — Basculer canon étymo `_ETYMO-RACINES-50.md` → `_ETYMO-COMPLET-60.md` : **NON basculé 2026-09-25**, formats incompatibles — `_ETYMO-RACINES-50.md` est structuré par `id` avec bullets racine/langue/sens (ce que lit `_etymo2racines.cjs`), `_ETYMO-COMPLET-60.md` est un texte narratif par famille de régime avec noms d'affichage FR en en-tête, sans structure exploitable par le parseur actuel. Basculer casserait la génération de `dinos-racines.js` (onglet Le dico). Décision Papa Yann nécessaire : écrire un nouveau parseur pour le format COMPLET-60, ou l'abandonner comme brouillon et garder RACINES-50 comme canon (à graver explicitement si tranché).
- **EP-D-GED-04** [ ] — Renommage assets produit par `id` stable (pas urgent).
- [x] **EP-D-GED-05** — Statut `_BLOC-B-CANONIQUE.md` tranché 2026-09-25 : **gelé volontairement**, artefact pré-V3 superseded par le Bloc B dialogué de `scripts-audio/fr/V3/<id>.md` (canon depuis HO-R12). Ni lu par un script en prod, ni régénéré. Gardé pour l'historique (canon-sans-numéro), noté dans `content/INDEX.md` + `content/sources/INDEX.md` + `sources/mesures/_ECHELLE-REFERENTIEL.md` (référence corrigée vers le vrai canon).
- **EP-D-ATOMES-PRONONCIATION-i18n** [ ] — Architecture lexique prononciation multi-langue à valider avant code.
- **EP-D-REFERENTIEL-CONTENU** [~] — Référentiel unique de contenu transverse, Lots 1-4 non engagés.
- **EP-D-ENROLEMENT-AUDIO** [ ] — Enrôler l'audio dino au catalogue référentiel ; 27 fichiers sans texte source = dette à transcrire.
- [x] **EP-ARCH-01** — Fait 2026-09-25 : 8 fichiers (`_RELECTURE-*` + `_PROMPT-RELECTURE-EXTERNE.md`) déplacés par `git mv` vers `_archive/sessions/2026-06-15-relecture-v3/` (aucun script ne les lisait, `_md2json-v3.cjs` les exclut déjà par préfixe).
- [x] **EP-D16** — Fait 2026-09-25 : `content/scripts-audio/INDEX.md` créé (zéro chiffre en dur, pointe vers INVARIANTS.md).

## Idées produit (basse priorité)

- **EP-D02** [ ] — Audio des ~28 dinos sans recap.
- **EP-D03** [ ] — Visuels des écrans d'époque du voyage (optionnel).
- **EP-D07** [ ] — Mini-jeu tri/déplacement dinos par couleur (pont pôle JEU).
- **EP-D08** [ ] — Page Duel dino X vs Y.
- **EP-D09** [ ] — Page Forces/faiblesses par famille (dépend EP-D08).
- **EP-D10** [ ] — Quiz multi-choix par famille.
- **EP-D11** [ ] — Refonte récit Crétacé/extinction du Voyage.
- **EP-D12** [ ] — Nouvelle section Voyage après la météorite (Cénozoïque/mégafaune).
- [ ] Pont pôle CHANSONS (2026-11-21) : la chanson « Le voyage des dinos » (`studio/chansons/paroles/le-voyage-des-dinos.md`) s'appuie sur les fiches. À faire valider par `dino-conseiller` : des mosasaures dans la mer autour des îles de l'Arcovénator (74 Ma) ; le Vélociraptor chante « seul ou à deux », comme dit sa fiche, alors que Papa Yann voulait une meute.

## Questions Papa Yann non tranchées (2026-09-03)
- [?] **Accès à l'encyclopédie depuis l'armoire** (2026-10-28, EP-156 pôle JEU) : la nouvelle case « Dino » fait tourner les 4 mini-jeux dino ; l'encyclopédie reste sur le livre « Dinos » de la niche centrale. PY a écrit « dino encyclopédie » : à confirmer si la case Dino doit plutôt ouvrir l'encyclopédie.

- **Mésozoïque en macro-info** — proposition 3 Ères en en-têtes de l'onglet Époques ; touche une ligne FIGÉE, tranché par PY.
- **Challenge taxo** — Pachycéphalosaure chez Cératopsiens (vrai groupe Marginocéphales) ; Gallimimus/Oviraptor chez Dromæosaures (faux, Ornithomimidé/Oviraptoridé). Décision PY requise.
- **audio-verif sur 70 fiches** — dérive détectée `aenocyon-taille` (MP3 vs JSON) ; à généraliser.

## HO-R12 livré (2026-09-12) — fiche canon dino

- [x] `studio/dino/content/dinos/<id>.json` (71 fiches) = source unique ; `site/js/gen/dinos-data.js` généré, identique octet pour octet à l'ancien `site/js/dinos-data.js` au premier run.
- [x] `_gen-etat-dinos.cjs`, `_md2json-v3.cjs` lisent les JSON (plus de regex sur le JS).
- [x] En-têtes « Chiffres data » régénérés sur les 71 scripts audio V3 FR.
- [x] `check-coherence-data-narre.cjs` ajouté à `npm run check` (avertissement, jamais bloquant) : 4 écarts restants après corrections du parseur — `edmontonia` (nombres en toutes lettres, hors portée V1 du parseur), `hatzegopteryx`/`titanis` (vitesse absente du BLOC B alors que la fiche a `vitesse_kmh`, à vérifier par un humain). Détail complet : `docs/handoffs/rapports/HO-R12.md`.
- [ ] **`aenocyon-taille` reste un écart MP3 vs JSON** (audio-verif, pas texte vs JSON) : ce contrôle HO-R12 ne le détecte pas et ne peut pas le détecter (portée différente). Toujours à traiter via `audio-verif`.

## Retours Papa Yann 2026-09-08 — nid, œufs, navigation fiche

- [x] Fiche d'un dino gagné : bouton retour casse le fil → **non reproduit 2026-09-25** (déjà corrigé par le commit `3b53f1ac` « le dino sort au bon endroit »). Méthode : Playwright, `dev-dinos.html?open=<id>` (mécanisme réel du nid via `nid-ui.js`) puis clic sur le bouton retour de la fiche — retombe bien sur la grille de la famille du dino, jamais une grille vide. Le bloc `EP-122` en fin de `dev-dinos.html` pose `currentMode`/`currentCatId` avant `showFiche2()`, exactement la cause racine visée par ce ticket.
- [ ] Audit des fonds des dessins dinos : vérifier qu'aucune couleur de fond n'entre dans le dino.
- [x] **BEBES-OEUF** — Livré 2026-09-25 (GO PY) : les 58 espèces qui pondent ont leur bébé dans sa coquille (`site/img/dinos/bebes/`), montré à l'éclosion du Nid. 3 refaits après revue (Édaphosaure pris pour un Dimétrodon, Hatzegopteryx pris pour un Ptéranodon, Saurolophe avec la crête du Parasaurolophus) : signatures renforcées dans `batch-dino-bebe.mjs`. Reste les 13 vivipares (ticket suivant).
- [x] **BEBES-VIVIPARES** — Livré 2026-09-25 (GO PY, DEC-NID-NAISSANCE-001) : aquarium pour les 6 marins vivipares, tanière de paille pour les 7 mammifères, 13 bébés sans coquille (nageant / couchés dans la paille), « poc » à l'ouverture (bulle / pop), phrase vraie dite à la naissance. Reste : clés i18n EN `finAquariumPourLeNid` / `finTanierePourLeNid` (repli FR aujourd'hui) et voix réelle de la phrase (TTS navigateur aujourd'hui).
- **NID-INTRO-DOUBLE-CHAMBRE** [ ] — Vu en test 2026-09-25 : 1er œuf d'un profil neuf + arrivée par `?open=nid` → l'intro « Un œuf ! Garde-le au chaud » rouvre une chambre au bout de 6 s (`nid-ui.js` `finish()` → `openChambre()`) PENDANT le théâtre d'éclosion lancé par le deep-link : la nouvelle chambre recouvre la révélation. Pas lié aux bébés.
- [x] **BEBES-TAILLE-REVELATION** — Livré 2026-09-25 (GO PY) : après l'éclosion, le bébé s'affiche en grand au centre avec son nom (2,6 s ou un tap), puis s'envole dans sa case (`nid-ui.js` `presenterBebe`). Corrigé au passage : la case d'album restait invisible après l'éclosion (`MaxFX.hatch` masque son ancre).

- [x] **PALEO-COMBATS** — Livré 2026-09-27 (demande PY 2026-09-25) : **139/142 scènes de combat** validées une à une et en ligne dans la galerie des fiches (« Son ennemi : … », « Sa proie : … », « Le duel ! », 4 langues ; tolérance de cadrage 55 % pour les duels marins, DEC-COMBATS-CADRAGE-001). Restent 3 scènes, refusées après 10 essais (ChatGPT + 1 essai Grok) : archelon:ennemi (dernier essai juste en anatomie et en taille, mais Mosasaure à 62 % du cadre), ichthyosaurus:ennemi (Ichthyosaurus toujours dessiné trop gros, rapport ~3 au lieu de 4,5), camarasaurus:rival (Cératosaure trop gros, Camarasaure rendu avec un cou de diplodocidé). Ces 3 fiches gardent leur autre scène de combat. Piste si on y revient : composition imposée par une image de référence dessinée (silhouettes à l'échelle), pas par le texte. Outils : `batch-dino-combat.mjs`, `range-combat.py`, `gen-dinos-combats.mjs`, vérité `content/sources/combats/combats.json`.

## Refonte navigation (idée Papa Yann 2026-09-09, recherche 2026-09-10)

- [ ] Décision d'écran d'accueil en 4-5 portes musée/bibliothèque (Voyage vs Époques se recouvrent, illisible à 4 ans). Maquettes : `studio/dino/docs/research/nav-encyclopedie/pistes.html`.
- [ ] Question ouverte : les mini-jeux dino doivent-ils avoir une porte dédiée depuis l'encyclopédie ?
- [x] Pills de navigation débordent à 360 px → **corrigé 2026-09-25** (structure de nav inchangée, juste la mise en page) : `#mode-selector` passe de scroll horizontal caché (`overflow-x:auto` + scrollbar `display:none`, "Le dico" hors champ sans indice visuel) à `flex-wrap:wrap` centré, `.mp-pill` passe à `min-height:48px` (cible tactile). Vérifié Playwright 360 et 320 px : 5 pills sur 3 lignes, aucune ne déborde, `scrollWidth === innerWidth` aux deux largeurs.
- [ ] Synthèse concurrents (Britannica Kids, Dinopedia, Pok Pok, Khan Academy Kids) : mécanisme de sélection abstrait = le vrai obstacle 4 ans, cible tactile hors clous, scroll horizontal non découvrable. Détail complet en archive.

## Scelidosaurus / étanchéité (clos, référence)

- [x] 71/71 dinos complets (8/8 axes) depuis Scelidosaurus le 2026-09-11 — voir `memory/_ETAT-DINOS.md` (généré).

## Plan de refonte nav encyclopedie — l'objet plutot que la categorie (2026-09-12)

Idee Papa Yann : etagere / livre / bibliotheque d'objets, « globe terrestre = le grand voyage ».
Elle coche ce que la recherche concurrents a valide (voir bloc du 2026-09-10) : l'objet EST le
sommaire visuel, et sa forme dit sa fonction sans un mot. Maquettes des 3 declinaisons :
`studio/dino/docs/research/nav-encyclopedie/etagere.html` (A etagere · B grand livre · C musee).

- [ ] **Mesure faite : le chemin reel de Max est de 5 taps** — Mur, tap Roi T-Rex, tap vignette encyclo
  (`MUR.openEncyclo()`, `site/js/mur.js:388`), pill, carte famille, vignette dino. Les apps primees
  tiennent en 1 ou 2. **Consequence dure : tout nouvel ecran doit REMPLACER l'ecran de pills, jamais
  s'ajouter devant.** C'est le critere qui elimine une maquette, pas le gout.
- [ ] **Recommandation : piste B, le grand livre** (2 taps). Les dinos sont visibles des l'ouverture,
  les intercalaires changent la PAGE sans ouvrir de menu. C'est le « visual table of contents »
  d'Ultimate Dinopedia, et l'exact contraire de la molette de sections qui a fait classer Britannica 8+.
  A (etagere) reste un menu de categories deguise : on prend un objet pour atterrir sur une liste,
  soit le meme compte de taps qu'aujourd'hui. C (musee) porte la reserve deja connue (« on regarde,
  on ne touche pas »).
- [ ] **Le globe regle le probleme que 4 maquettes precedentes n'ont pas regle** : un globe TOURNE donc
  il part, un livre se FEUILLETTE donc on y pioche. La frontiere Voyage (raconter) / Epoques (ranger)
  n'a plus besoin d'un mot pour se dire. A garder quelle que soit la piste retenue.
- [ ] **Decision attendue de Papa Yann** avant toute ligne de code : quelle piste, et est-ce que les
  jeux dino entrent dans l'objet (A et C leur donnent une place, B non).
- [ ] Si B est retenu, verifier d'abord que la grille de dinos en page tient la cible NN/G de 2 cm
  (75-80 px CSS) a 360 px : 2 colonnes OK, 3 a mesurer.

## Accueil du site = armoire (décision PY 2026-09-15, chantier pôle JEU HO-MJ-12/13)

- [ ] Sur l'armoire d'accueil, le livre « Les dinos » et le globe ouvrent tous deux `MUR.openEncyclo()` en v1. Quand le mode étagère de l'encyclopédie sera codé (piste A retenue par PY), le globe doit atterrir DIRECTEMENT sur le Grand Voyage (deep-link à définir, ex. `dev-dinos.html?v=7&mode=voyage`), le livre sur l'étagère des familles.
- [ ] Objets GPT réservés pour l'étagère dino (non utilisés par l'accueil) : bébé dino mascotte, pile livres+cartes+puzzle — voir `site/img/armoire/obj-dino.webp`, `obj-livres-jeux.webp`.

## Brainstorm 2026-09-19 — micro-jeu avant fiche, récompenses, capteurs (dossier `docs/research/2026-09-19-brainstorm-mj-dino.md`)

- [ ] **Décision attendue Papa Yann** : péage avant fiche. dino-conseiller dit NON (exploration libre, 5 taps à raccourcir, D-003) ; game-conseiller dit OUI sous forme « tourniquet qui n'arrête jamais » (fiche s'ouvre quoi qu'il arrive, jamais sur fiche neuve, 1/3). Compromis proposé dans le dossier. Ticket JEU EP-136. Aucune ligne de code avant arbitrage — touche `showFiche` (dev-dinos.html).
- [ ] EP-D17 — « Vidéo dino » : on n'en produit pas ; diaporama Ken Burns sur les 5 scènes paléoart existantes, synchronisé au récit audio existant (coût S, JS pur). Les 4 MP4 existants restent des capsules (ticket JEU EP-138).
- [ ] EP-D18 — « Musique dino » : thème d'ambiance court (10-15 s boucle) par FAMILLE, pas par dino (9 max), via EL compose_music — quota à surveiller. Ambiance en exploration ET berceuse-capsule d'éclosion (EP-138).
- [ ] EP-D19 — « Histoire dino » : déjà là (bouton violet Écoute l'histoire, ~40 dinos audio). Rien à débloquer. Reste : pilote d'une VRAIE histoire narrée (pôle narration) attachée à 1 dino.
- [ ] EP-D20 — Capteurs encyclopédie : 1 seul survivant = secouer = tremblement de pas, réservé aux 2-3 vrais géants (Patagotitan, Brachiosaure), bonus du bloc Sa taille, jamais en gate. Rejetés : souffler (gadget), noir (capteur mort + fait non sourcé), cri à deviner (on ne connaît PAS le cri, casse Encyclopédie = VRAI), prononcer (reconnaissance FR sur noms latins échoue).
- [ ] EP-D21 — Enrichissements fiche, priorité conseiller : « Et aujourd'hui ? » descendant vivant (oiseaux/crocodile, fact-check Grokipedia, S-M) et « Comment on le sait » mini-paléontologie 1-2 phrases (seule façon honnête de dire « on imagine », M-L). Puis : comparaison de taille enfant 1 m (S), frise « qui vivait en même temps » (M), dinos voisins de la famille en bas de fiche (S), badge records vérifiés (M), fiche texte parent hors ligne (S), repère humain pour les millions d'années (S, atelier écriture).
- [ ] Questions dino natives pour quiz/tourniquet, par robustesse à 4 ans : silhouette→nom > carnivore/herbivore > cri (NON, cf. EP-D20) > époque (5-6 ans) > première lettre (noms courts seulement) > racine grecque (parent/6 ans+).

## Étymologie audio perdue (retour Papa Yann 2026-09-24, L-D-84)

- [x] EP-D22 — Réécrire le bloc A des 9 scripts V3 dont le dialogue ne nomme jamais la langue (tyrannosaurus, giganotosaurus, amargasaurus, archelon, mammuthus, mosasaurus, ophthalmosaurus, quetzalcoatlus, shonisaurus) : chaque racine + sa langue + « en entier ». T-Rex fait le 2026-09-24 (script + JSON), MP3 à régénérer sur GO (quota). Puis relire les 62 autres : la langue est dite, mais est-elle dite pour CHAQUE morceau ? **Fait 2026-09-29** (texte seul) : 11 blocs A FR réécrits (albertosaurus, amargasaurus, archelon, giganotosaurus, gorgonops, minmi, mosasaurus, ophthalmosaurus, paraceratherium, patagotitan, shonisaurus) + T-Rex EN natif ; racines de centrosaurus, pentaceratops, torosaurus ajoutées (Grokipedia). LEGACY_ETYMO vide. **Audio à régénérer au reset du 11/10 : 5 811 caractères** (12 segments `-nom`), en plus des ~3 400 déjà planifiés.
- [x] EP-D23 — Porte `_verif-scripts-audio.cjs` : bloc A doit contenir chaque racine de `_ETYMO-RACINES-50.md` pour l'id et au moins un nom de langue (grec/latin/…). KO bloquant. Cause racine de L-D-84. **Fait 2026-09-29** (R02, commit `3886d859`) : racine + sens + langue exigés, bloquant pour toute fiche ; + interdits sang/torture/agonie et Wex prononcé ; + provenance Fact-check (R22, 27 fiches en LEGACY_FACTCHECK à sourcer).
- [ ] EP-D24 — `_gen-chiffres-data-header.cjs` (dry-run) annonce « ligne mise à jour » sur les 71 scripts V3 au 2026-09-28 : dérive réelle ou faux positif ? Trancher, régénérer (`--write`) si réelle, puis le brancher en `--check` bloquant dans `npm run check` (retiré du `build` en vague 1 : un dry-run y était du bruit).
- [ ] Régénérer `tyrannosaurus-nom.mp3` FR (STS v2 dialogue, ≈ 400 car.), puis EN/ES/PT si le bloc EN a le même trou (vérifier `scripts-audio/en/`).
- [ ] Le `-recap.mp3` est la concaténation nom+taille+regime+funfact (`_gen-recaps.sh`) : régénérer le recap T-Rex avec le nom. Et `tyrannosaurus-regime.mp3` est désynchronisé depuis 66d2bed7 (09-12, « l'emportait presque toujours ») : à refaire dans le même lot.
- [ ] Option 0 crédit : l'ancien `tyrannosaurus-nom.mp3` (blob 69fee1c6, commit 4b8b354e du 2026-07-25) contenait la décomposition complète — voix/pipeline d'avant STS v2, à écouter avant de choisir entre restaurer et régénérer.
- [ ] La décision « noms latin/grec + sens, quoi que dise le panel » (Papa Yann, 2026-05-17) ne vit que dans l'auto-memory, pas dans le repo : à graver en ligne 🔒 dans `figees/encyclopedie.md` (Papa Yann confirme le texte).
- [ ] Mesure 2026-09-25 (retour Papa Yann « c'est l'échange Narrateur/Wex qui apprenait ») : sur 71 blocs A, Wex participe encore au sens du nom (devine, assemble, reprend) dans 64 ; les 7 restants sont des mégafaunes à nom non grec (coelodonta, edmontonia, glyptodon, mammuthus, paraceratherium, smilodon, titanis) où il réagit plutôt qu'il ne traduit — à relire à l'oreille, pas prioritaire. Le seul vrai cassé était le T-Rex. La figée à graver dit donc : « bloc A = chaque racine + sa langue + Wex qui assemble le sens en entier ».

## Sonde « nouveau dino » à blanc (2026-09-26, cas Minmi, agent Sonnet lecture seule)

- [x] **Fait Minmi faux, corrigé 2026-09-26** (L-D-85) : le « dernier repas dans le ventre » est celui de *Kunbarrasaurus* (QM F18101), pas de *Minmi paravertebra*. Texte remplacé (crâne jamais retrouvé) dans minmi.json + 4 scripts + 4 segments. RESTE (GO crédits) : 8 MP3 `minmi-funfact`/`minmi-recap` × fr/en/es-es/pt-br, et `site/img/dinos/paleoart/Minmi_funfact.webp` (montre le ventre ouvert, contredit le nouveau texte).
- [ ] Aucune porte « ce dino existe-t-il déjà ? » : un script qui refuse un id présent dans `_ordre.json` / `dinos/` (0 token) — la skill nouveau-dino ne le vérifie que par lecture d'INVARIANTS.
- [ ] `batch-dino-series.mjs --preview` écrit sur disque (mkdir `_new-xxl/` + append `_PROGRESS.tsv` avant lecture des flags) : ce n'est pas un contrôle à sec. À corriger.
- [ ] Le chantier « scènes de combat » (`combats.json`, `gen-dinos-combats.mjs`, images `_ennemi`/`_rival`, 98/142 validées) n'existe dans aucune doctrine : ni skill, ni playbook, ni checklist 8 axes, ni figée. La prod a dépassé la doc (35+ fichiers par dino observés vs ~20 documentés). Mettre la checklist « dino complet » à jour ou retirer le chantier de la définition de complet.
- [ ] Chemin de `_verif-scripts-audio.cjs` absent de la skill et de la rule (retrouvé par grep). Format `_raw` (CRLF, échappement) documenté nulle part. La skill ne mentionne jamais l'i18n (playbook EN/ES/PT non raccordé au flux nouveau dino). `content/i18n/INDEX.md` cite des comptes en dur (« 60 », « 51/60 ») contre sa propre doctrine.
- [ ] Portes vérifiées réelles (test négatif passé) : `_gen-dinos-data.cjs` déterministe octet pour octet, `_md2json-v3.cjs`, `_verif-scripts-audio.cjs` détecte tag hors liste et `!` chez Wex. Estimation : 35-40 % du chemin tient sans humain ni question aujourd'hui.
- [x] **Scélidosaure sans bouton audio ni galerie depuis 2026-09-03, câblé à la main 2026-09-27** : 5 MP3 + 9 images présents, mais id absent des trois tables littérales de `dev-dinos.html` (`DINO_EXTRAS`, `DINO_AUDIO`, `DINO_AUDIO_VERSION`), pendant que `_ETAT-DINOS.md` le disait « complet 8/8 » (l'état compte des fichiers, pas le câblage). Vérifié en Chromium 360 et 320 (bouton violet + V3 + galerie 1/8, 0 erreur) — captures `studio/dino/docs/handoffs/rapports/captures/dino-scelidosaurus-*.png`. Cause racine à fermer : générer ces tables (R03 du dossier `docs/research/2026-09-26-archi-process-militaire.md`) et une DoD dino qui vérifie le câblage (R04).

## Vague 2026-11-08 — Jobaria, Afrovenator, Arcovenator, Caletodraco, Invictibellatrix (demande PY, taxo validée « OUI »)

- [x] **Dinos invisibles sur la tablette (retour PY)** : `SW_VERSION` pas recalculé, service worker gardait l'ancien `dinos-data.js` (L-D-90). Corrigé 001d5ed5, déployé.
- [ ] **Porte `sw-version` à jour** : faire échouer `npm run check` quand `site/js/gen/sw-version.js` ne correspond pas au hash recalculé de `PRECACHE_LIST` (L-D-90, rien ne l'attrape aujourd'hui).
- [x] **5 dinos ajoutés** : fiches canon, scripts FR V3 + EN, 25 MP3 FR + 5 noms courts, étymologie, prononciation, 45 images paléoart (dont 10 combats), ombres, sprites, têtes, bébés. `check-dino-coherence` 76 OK, `dev-dinos.spec` GLOBAL PASS + 5 fiches PASS à 360/320. Fact-check : `content/sources/fiches/_FACTCHECK-vague-2026-11.md`.
- [x] **Audio EN des 7 derniers dinos** (4 blocs + recap + nom court) : fait 2026-12-10. Racines du Dico de ces dinos faites ensuite.
- [ ] **Images de la vague à faire valider par PY** : reconstitutions d'Arcovenator, Caletodraco, Invictibellatrix (fossiles très partiels) ; la scène « proie » de Caletodraco montre un herbivore inconnu (hypothèse totale, dite dans `combats.json`).
- [x] **Patagotitan demandé une seconde fois par PY** : il existait, affiché « Titanosaure ». Renommé « Patagotitan » le 2026-11-09 (vague suivante) : nom affiché, `nom_etym`, `desc`, script FR (A, C, D) et 5 MP3 FR + nom court refaits.
- [ ] **Patagotitan, reliquats du renommage** : (audio EN fait 2026-12-10), noms courts dans 10 autres langues, `name` es-es/pt-br (« Titanosaurio », « Titanossauro »), copie figée des données dans `site/mj-30.html` (« Titanosaure », 37 m, 70 t, chiffres périmés), signature MORPHO à 37 m dans `dino-morpho.mjs`.

## Vague 2026-11-09 — Deinocheirus, Tsintaosaure + Patagotitan renommé (demande PY)

- [x] **Taxo** : Deinocheirus = théropode ornithomimosaure (PY : « semble être un théropode », confirmé) → famille `raptor` comme le Gallimimus. Tsintaosaure = hadrosaure lambéosauriné → `bec`. Demandé par PY sous le nom « Sintosaure, comme la bière » (Tsingtao).
- [ ] **Prononciation de « spinorhinus »** dans le bloc A du Tsintaosaure : la transcription automatique entend « Spinosaurus » puis « Spinaurus », même découpé en syllabes. À faire écouter à PY.
- [x] **Crête du Tsintaosaure** : forme validée par PY le 2026-11-15 (« Oui ça va »). Couleur rejetée (« bloc rouge fluo pas naturel » sur les scènes rival et ennemi) : signature `dino-morpho.mjs` complétée (crête de la même peau que la tête, tons naturels, jamais rouge vif), rival et ennemi refaits et regardés.
- [x] **Crête molle de l'Edmontosaure** (retour PY 2026-11-15, aucune image ne la montrait) : la fiche Grokipedia la disait « hypothèse débattue » et la signature écrivait « tête plate SANS crête ». En réalité attestée par la momie d'*E. regalis* (Bell et al. 2014), crête de chair comme un coq, un seul spécimen. Signature MORPHO ajoutée, fiche corrigée, 9 images refaites (hero, 4 scènes, gros plan, ennemi, rival, coloriage).
- [x] **Carte « os puis crête » du Tsintaosaure** (demande PY 2026-11-16, il aime la carte en 3 vignettes) : refaite en version à nous, 1) crâne fossile avec la seule tige d'os d'environ 40 cm, 2) même crâne avec la crête de 2013 en pointillés (part du bout du museau, la tige en forme le bord arrière), 3) tête vivante, peau collée sur la même forme. L'ancienne montrait la licorne sur un animal vivant et une crête en éventail à nervures inventée. Sources : Prieto-Márquez & Wagner 2013 (PLoS One), Zhang et al. 2020 (Historical Biology, la tige est pleine, pas creuse). Peau de la crête : aucun fossile, on suppose qu'elle épouse l'os.
- [ ] **« Le bas d'une crête » (texte « fait » + bloc D audio du Tsintaosaure)** : les sources disent que la tige est le BORD ARRIÈRE de la crête, pas son bas, et c'est surtout l'avant qui manque, pas « le haut ». Proposition : « cette corne n'était que le bord arrière d'une grande crête arrondie ; le reste manque encore ». Coûte une régénération du bloc D, attend le go PY.
- [ ] **Edmontosaure, dérivés non refaits** : sprite, tête, ombre et bébé gardent la tête sans crête. Petite taille, à refaire si PY le remarque.
- [ ] **Edmontosaure, loupe du fun fact** : les dents de rechange sont dessinées pointues comme des crocs (vraies dents en losange). À refaire avec `--only funfact` si gênant.
- [x] **Images des 2 nouveaux** (2026-11-09) : 9 paléoart + ombre + sprite + tête + bébé chacun, regardées une à une. 2 scènes du Deinocheirus refaites après collision ChatGPT avec une session concurrente.
- [ ] **Hauteur du Deinocheirus (3,5 m à la hanche)** : estimation de 2010 faite sur les bras seuls, avant le squelette de 2014. À recouper sur Lee et al. 2014.
- [ ] **Trou de palier `_compPoids` entre la vache (0,65 t) et la petite voiture (1 t)** : un dino de 0,75 à 0,85 t ment de 13 à 19 %. Vu sur Afrovenator (estimation 2016 : 0,79 t, retenu 0,7 t dans la fourchette de Holtz). Repère à proposer à PY (L-D-52 : auditer les paliers).
- [ ] **Palier `_compLong` à 16 m** : « bus accordéon » (18 m) dès 16 m, soit 12,5 % d'écart à la borne. Vu sur Jobaria (retenu 17 m, dans la fourchette 16-18,2). Vérifier les dinos existants entre 16 et 16,3 m.
- [ ] **Hauteur Jobaria 4,5 m** : une seule source (Grokipedia), non recoupée.
- [ ] **Audit des prononciations des noms de dinos dans toutes les langues** (demande PY 2026-11-21) : réécouter les MP3 de chaque langue contre son lexique `i18n/lexiques-prononciation/<lang>.md`, en transcription automatique plus écoute. Cas signalé par PY : Deinocheirus. PY a entendu dire que le `ch` se dit « ch » ; notre règle et l'usage savant disent « k » (grec *kheir*, la main ; EN « dye-no-KYE-rus »). Vérifier ce que disent réellement les MP3 FR et EN, et trancher avec PY si une langue le dit autrement.
  - [x] Audit fait 2026-12-10 (869 noms courts, 12 langues) + suite : 70 noms courts des 7 derniers dinos créés, silences de fin coupés, 5 des 7 FAUX corrigés. **Reste pour PY (écoute)** : Deinocheirus FR/EN/ru (ch=k), « ceratops » EN (c doux), Scelidosaurus EN (« se- » ou « sk- » ?), les DOUTEUX du rapport, 2 FAUX non corrigés (Torosaurus ru, Mammuthus hi), « Tsin- » initial dans les nouveaux noms.

## Vague 2026-12-12 — Maxakalisaure (demande orchestrateur « ajoute le Maxakalisaurus », origines brésiliennes)

- [x] **Maxakalisaure ajouté** (2026-12-12) : titanosaure (famille `cou_long`, taxo tranchée en amont), fiche canon 12,5 m / 5 t / 3,2 m (estimation), échelle contrôlée (+4 %, 0 %, +5 %), scripts FR V3, 5 MP3 FR (26,8 / 23,6 / 19,0 / 23,9 s, recap 93,2 s) vérifiés par ffprobe et transcription, nom court dans les 12 langues (prises choisies sur transcription, ledger `noms-audio/vague-2026-12-12-maxakalisaurus.json`), étymologie, lexiques de prononciation, signature MORPHO. Fact-check : `content/sources/fiches/_FACTCHECK-maxakalisaurus-2026-12-12.md`.
- [x] **Images du Maxakalisaure** (2026-12-13) : gros plan (petite tête de titanosaure reconstituée, dents en chevilles), image principale, repas, son monde, le savais-tu, Paris, coloriage, bébé, ombre, et deux combats (un Baurusuchus repoussé par la mère, deux adultes pour une branche), écrits dans `combats.json`. Sprite et tête : faits par la session « Images de dinosaures », dans sa file de refonte. Le dino reste dans `_wip.json` en attendant.
- [ ] **À trancher PY** : (1) prononciation : tranché le 2026-12-13 par PY, « Maksa » (x = ks), 5 MP3 FR + 5 EN + 12 noms refaits (ZH dit 马克萨卡利龙, « Ma-ke-sa », pour faire entendre « Max » : choix PY 2026-12-13, le nom officiel 马萨卡利龙 dit « Ma-sa ») ; (2) hauteur 3,2 m = estimation (aucune source) ; (3) poids 5 t retenu dans 4,2-9 t ; (4) âge « environ 70 Ma » alors que la datation de la formation est débattue.
- [x] **Maxakalisaure en anglais** (2026-12-13) : `strings.json` `dinos.maxakalisaurus`, script `scripts-audio/en/maxakalisaurus.md` (40 ft = school bus, 10 ft = basketball hoop, 11 000 lb = elephant), 5 MP3 EN (32,1 / 25,3 / 20,1 / 25,1 s, recap 102,6 s) vérifiés par transcription, manifeste et bundle `dinos-strings.en.js` régénérés. Racines EN (Maxakali, Topa) non ajoutées.
- [ ] **Reliquats Maxakalisaure** : (version EN faite, voir ci-dessus) noms courts arabe et anglais à relire par un natif (prise variable), Grokipedia 404 (non recoupé), `docs`/`INVARIANTS.md` (counts) à mettre à jour par le PMO.

## Vague 2026-11-22 — Kosmocératops + prononciations (demande PY « ajoute le Pentacératops et le Kosmocératops, retravaille bien les prononciations dans chaque langue »)

- [x] **Pentacératops déjà présent** (fiche, audio FR + EN, 9 images) : rien à créer. Prononciation réécoutée par transcription dans 12 langues : noms courts FR, IT, JA, AR refaits (prises fausses), les 8 autres justes. `superpower` corrigé (« plus grande qu'un Papa », comme le `fait`) en FR, EN, ES, PT.
- [x] **Kosmocératops ajouté** : taxo = cératopsien chasmosauriné, famille `cornu` (vrai dinosaure, pas d'arrêt). Écarté le 2026-07-03 (« pas sans décision explicite PY ») : la demande PY du 2026-11-22 vaut cette décision. Fiche, scripts FR V3 + EN, 5 MP3 FR + 5 EN vérifiés par transcription, noms courts dans les 12 langues (texte EL dédié par langue dans les lexiques), étymologie, combats.json, signature MORPHO.
- [ ] **À trancher PY** : hauteur du Kosmocératops 1,5 m = estimation (aucune source) ; vitesse omise (non mesurée).
- [x] **Validé PY (2026-11-22)** : nouveau repère de poids « une vache et un cheval ensemble » (1,15 t, L-D-92). Réversible : une ligne dans `_preamble.json`.
- [ ] **Strings es-es / pt-br du Kosmocératops** (et des 8 dinos des vagues 2026-11-08/09) : absents, l'interface retombe sur le texte FR dans ces langues.
- [ ] **Pentacératops « en troupeau »** (`amis` + bloc C audio) : comportement grégaire non démontré pour lui non plus (fact-check 2026-11-22). Reformuler, coûte une régénération du bloc C.
- [x] **Revue des images à la demande de PY** (« tu regardes bien que les images sont OK, les proportions ») : 13 images du Kosmocératops mesurées, 3 du Pentacératops. Refaits : gros plan du Kosmocératops (collerette trop haute), image principale du Pentacératops (environ 20 % trop haut, consigne abîmée, L-D-94).
- [ ] **Remesurer les images des dinos dont la consigne était abîmée** (L-D-94) : en priorité Torosaure (« 6 m » donné pour le crâne), Parasaurolophus (« 8 m » pour la crête), Vélociraptor, Gallimimus. Les 29 concernés se listent en comparant la sortie de `descPhysique` avant et après le commit du correctif.
- [ ] **Étendre la transcription de contrôle aux 840 noms livrés le 2026-08-11** (L-D-91) : rejoint l'audit des prononciations demandé le 2026-11-21 (Deinocheirus). Coût : STT seul, quelques centimes.
- [ ] **Remesurer les héros et scènes Paris des dinos de 1,5 à 3 m de haut** (L-D-93) : produits avec la consigne « enfant minuscule », probablement grossis. Mesure à l'image (hauteur de l'enfant = 1 m, bus = 12 m), refaire ceux à plus de 10 % d'écart.
- [x] **Kosmocératops, gros plan** : collerette dessinée haute à grandes fenêtres (vraie : courte, fenêtres minuscules). Les crochets, cornes et la tête sont justes. La reprise avec le héros en référence a recopié le héros, enfant compris : à refaire sans référence si PY le remarque. → Remplacé le 2026-11-28 : refait d'après la peinture scientifique de l'article de 2010 (fournie par PY), après contestation PY du gros plan « frange en peigne » (L-D-95).
- [x] **Kosmocératops, galerie (PY 2026-11-28)** : schéma des 15 cornes et crochets (SVG fourni par PY) + version « Pour de faux : crochets dressés » ajoutés après le gros plan (`SCENES_SUPPLEMENTAIRES` de `gen-dinos-ui.cjs`).
- [x] **Kosmocératops, refaire avec le nouveau gros plan en modèle** (go PY 2026-11-28, « pose, posture et visuel différents à chaque fois ») : image principale, repas, voisins, « truc fou », parade des deux mâles, combat contre le Teratophoneus (ancienne couronne dressée, ajouté), coloriage, tête découpée et sprite. Une pose imposée par image (nouvelle option `--pose` de `batch-dino-series.mjs`, lancée scène par scène avec `--only`). Image principale : 2 essais, le premier avait des crochets géants et des cornes de bison. Bébé dans l'œuf gardé (crochets pas encore poussés à l'éclosion), scène Paris gardée.
- [x] **Invictibellatrix et Kentrosaure, galeries refaites** (PY 2026-11-30 : « même gueule et même pause, on le voit mal », looks décalés) : nouveaux gros plans en référence, puis 5 scènes et 2 combats chacun, une pose différente par image. Combats en caméra rapprochée. Sprite et tête du jeu redécoupés sans l'enfant. Le Kentrosaure a reçu sa signature MORPHO. Hauteur fausse corrigée dans `hauteurFiche` (L-D-96). Bébés gardés : même style que les 71 autres bébés.
- [x] **Passer en revue les autres galeries** (suite L-D-96, go PY 2026-11-30) : 44 dinos de 8 m ou moins regardés planche par planche. Résultat ci-dessous, en attente du choix de PY.
- [x] **Revue exhaustive de toutes les images dino** (demande PY 2026-12-05, faite 2026-12-07) : 1191 images de 79 bêtes, deux passes (Sonnet, Haiku), arbitrage Opus. 128 images retirées (les 118 Grok, 10 Wikimedia). Rapport : `docs/handoffs/rapports/2026-12-06-revue-images-dino.html`, verdicts et outils : `content/sources/_audit-images-2026-12/`.
- [ ] **Refaire les 221 images jugées fausses par la revue du 2026-12-07** (gardées en ligne en attendant, D du 2026-12-07). Priorité : les 45 scènes de Paris (bête 1,5 à 3 fois trop grosse à côté du bus), puis têtes et sprites (morpho), puis le reste. Méthode L-D-96 : gros plan validé d'abord, puis chaque scène avec `--ref` et `--pose`. Liste par bête et motif : rapport HTML ci-dessus, ou `consolide.py` dans `_audit-images-2026-12/_outils/`. Plus 2 emblèmes de famille : `familles/arme.png` (stégosaure à massue d'ankylosaure), `familles/pterosaures.png` (ailes de chauve-souris à plusieurs doigts).
- [ ] **Groupe A, même pose partout (à refaire comme l'Invictibellatrix)** : Scélidosaure, Arcovénator, Calétodraco, Afrovénator, Cryolophosaure, Edmontonia, Minmi, Scutellosaure, Dilophosaure, Centrosaure, rhinocéros laineux (Coelodonta), Pentacératops. Gros plan en référence, puis 5 scènes avec `--pose`. Combats aussi, sauf pour le rhinocéros et le Pentacératops (déjà lisibles).
- [ ] **Groupe B, combats où l'animal est un point (combats seuls)** : Lystrosaure, Microraptor, Oviraptor, Vélociraptor, Protocératops, Troodon (de nuit et au couchant), Moschops (au couchant), Deinonychus, Dimétrodon, Euoplocéphale, Gallimimus, Utahraptor, Ankylosaure, Pachycéphalosaure, Carnotaure, Platéosaure. La caméra rapprochée de `batch-dino-combat.mjs` s'applique d'office.
- [x] **Groupe C, images au décor ou au style décalé** (fait 2026-12-13 : 14 images refaites, décor corrigé dans `batch-dino-series.mjs`, L-D-100 ; Megatherium tranché : plaine tempérée, pas de neige) : Titanis (neige sur l'image principale, son monde et le savais-tu, alors qu'il vivait en Amérique du Nord il y a 3 millions d'années : à vérifier puis refaire), Paraceratherium (image principale et son monde dans la neige, Asie, il y a 30 millions d'années), Cératosaure (image principale d'un autre style), Carnotaure (image principale et son monde d'un autre style), Platéosaure (image principale d'un autre style, repas d'une autre couleur), Vélociraptor (image principale en forêt, alors qu'il vivait dans le désert de Mongolie). Megatherium : image principale dans la neige, à confirmer (âge de glace, Amérique du Sud).
- [ ] **Version du service worker calculée sur l'index** : `gen-sw-version.mjs` lit le dossier de travail. Avec des sessions concurrentes, la version ne correspond plus au commit (L-D-100, 2026-12-13). Il faudrait lire le contenu indexé (`git show :<chemin>`) quand il existe.
- [ ] **Verrou ChatGPT** : deux sessions qui pilotent le même Brave (port 9222) s'échangent leurs images (L-D-100, 2026-12-12). Il faudrait que `gpt-gen.mjs` pose un fichier verrou (nom de la session, heure) et refuse de démarrer tant qu'un autre verrou de moins de 10 minutes existe.
- [ ] **À part** : le Paris des reptiles marins (Ichthyosaure, Ophthalmosaure, Liopleurodon) les montre couchés dans une rue inondée. La consigne prévoit un aquarium : à trancher avec PY.
- [ ] **Kosmocératops, scène Paris** : hauteur juste face au bus, longueur un peu forte (environ +15 %, perspective comprise), après 2 essais. Le premier essai faisait le double.
