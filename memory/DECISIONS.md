# DECISIONS — pourquoi c'est comme ça

> Une archive ne se réécrit pas : les entrées gardent leur syntaxe et leur vocabulaire
> d'époque. `D-NNN` est un compteur partagé — prendre le numéro suivant en RELISANT ce
> fichier au moment d'écrire, jamais au moment de décider.

## Doctrine (verbatim, ex-fichier doctrine transverse racine, supprimé le 2026-09-03)

> Zone mutualisée : vaut pour TOUS les pôles (jeu, dino, narration, lunii, outils à venir).
> Chaque PMO et chaque INDEX de pôle DOIT pointer vers ce fichier.
> On y note les phrases fondatrices qui serviront au tuto parents, au README, au marketing.
> Ajout = validation Papa Yann. Jamais supprimé, seulement enrichi.

### D-001 — La pédagogie est le produit (2026-07-17)

> **« La pédagogie est le produit ; le thème est un habillage au service de l'envie. »**

- Si c'est plus simple d'apprendre à compter avec des dinos, on compte des dinos. Si c'est avec des bus, des bus — **dans le même jeu**.
- UN moteur pédagogique = UNE entrée au menu. Le thème (formes, bus, dinos, animaux…) se choisit DANS le jeu (sélecteur), jamais en multipliant les cartes du menu.
- L'univers préféré de l'enfant (choisi avec l'avatar) pré-sélectionne le thème des jeux génériques — l'enfant peut toujours changer.
- Preuve vécue : matrices de Raven à onglets formes/bus/dino — l'enfant commençait formes, basculait bus, finissait avec plaisir.
- Usage futur : phrase d'accroche du tuto parents / README / marketing.

### D-002 — Zéro pénalité, l'échec n'existe pas (rappel, gravé depuis l'origine)

> Pas de « perdu », pas de chrono qui stresse, pas de jauge qui descend. On avance, toujours.

### D-003 — La récompense promise est interdite (2026-07-16)

> Une récompense **annoncée d'avance** tue la motivation intrinsèque. Les surprises sont permises, jamais promises.

---

_Créé 2026-07-17 sur demande Papa Yann (session refonte menu v2 / organisation des jeux). Pointeurs à maintenir : `studio/minijeux/pmo/INVARIANTS.md`, `studio/dino/` (INDEX ou INVARIANTS), `studio/narration/` (INDEX). Racine `memory/MEMORY.md` § doctrine._

### Norme audits (gravee 2026-07-19, session nettoyage GED)

- **Audit transverse** (multi-poles, infra, GED) -> `memory/audits/AAAA-MM-JJ-<sujet>.md` (index : ligne dans `memory/MEMORY.md`).
- **Audit de pole** -> `studio/<pole>/pmo/audits/AAAA-MM-JJ-<sujet>.md` (trace dans `pmo/audit-trail.md`).
- Jamais d audit a la racine d un `docs/`, jamais de prefixe `AUDIT-` en vrac : la DATE d abord, le sujet ensuite.
- Retention : audit non cite par une decision et > 7 jours = supprime (recuperable git).

### Convention archive (gravée 2026-07-28, phase 3 cartographie narration)

Une archive se RECONNAÎT, s'INDEXE et ne se RÉÉCRIT jamais :

- **Nommage** : dossier `_archive/` (ou `archive/` au niveau pôle) ; fichier archivé seul = suffixe daté `-PERIME-AAAA-MM-JJ` ou `-OBSOLETE-AAAA-MM-JJ`.
- **Bandeau standard** en tête de tout fichier d'archive : `> ⚠️ ARCHIVE — <période/raison>. Source : <chemin d'origine>. Ne plus alimenter, ne plus citer comme référence courante.`
- **INDEX.md obligatoire** dans tout dossier d'archive : table datée (fichier | période | raison de l'archivage). Modèle : `studio/narration/pmo/archive/INDEX.md`.
- **Verbatim** : une archive n'est jamais réécrite ni « mise à jour » ; si une vieille décision redevient d'actualité, on la CITE avec lien dans la décision nouvelle — on ne la dé-archive pas.
- **Jamais supprimée** sauf sans aucune valeur historique ET validation Papa Yann (récupérable git de toute façon).
- **Rotation** : les logs PMO (sprint-log, decisions) tournent par semestre → `pmo/archive/<fichier>-AAAA-H1.md` ; la règle vivante du pôle narration est dans `studio/narration/pmo/archive/INDEX.md`, à reproduire par pôle.

### Règle compteurs (gravée 2026-07-28)

Un chiffre VOLATIL (nb de prénoms, d'entrées catalogue, de stories, de versions writers…) n'apparaît en dur dans un INDEX que s'il est vérifié par `studio/narration/scripts/check-compteurs.js` (exit 1 sur dérive). Sinon on l'exprime en RELATIF (« voir X/INDEX.md »). Jamais recopié en dur sans filet — la désync est garantie.

## Décisions

### D-004 — Convergence mémoire (2026-09-03)

Un quintette par pôle vivant + un transverse ; `pmo/` → `memory/` (mapping INVARIANTS reste · decisions→DECISIONS · backlog→TODO + LESSONS · sprint-log→MEMORY + archive · audit-trail→archive) ; Kimi conservé (miroir AGENTS.md). Pourquoi : deux conventions concurrentes, 4 couches, fichiers PMO > 2 000 lignes (audit du jour).

### D-005 — Abandon de Max Adventure, du pipeline tiles et de « WexWorld côté JEU » (2026-09-05)

Papa Yann : « ça ne marche pas du tout, on arrête ». Le jeu Phaser Max Adventure, les briques LimeZu pour construire un RPG et le concept « WexWorld Phase 2 » du pôle JEU sortent de MaxPlay, archivés dans `_archive/2026-09-05-max-adventure-tiles/` (jamais supprimés). MaxPlay = Mini-jeux + Encyclopédie + Histoires, rien d'autre. WexWorld ne désigne plus que le monde des Histoires (`memory/GLOSSAIRE.md`). Pourquoi : deux sens pour un même nom, un jeu qui ne convainc pas, 38 Mo d'assets et un pipeline Python entretenus pour rien.

### D-006 — Un seul vocabulaire, partout (2026-09-05)

`memory/GLOSSAIRE.md` est normatif : docs, agents, rules, commits, noms de fichiers et interface emploient les mêmes mots (Mini-jeux, Encyclopédie / Dino de Max, Histoires, WexWorld, Wex, Narrateur H/F, Fiche dino = Texte fiche + Script audio + Audio, Paléoart / Hero / Sprite / Silhouette / Coloriage / Trace / Avatar). Un autre mot pour la même chose est une dérive à corriger. Pourquoi : relevé du 2026-09-04 sur 71 docs — jusqu'à 5 noms pour le Script audio, 3 graphies pour les narrateurs, deux WexWorld.

### D-007 — Le repo est un dépôt de code, pas un entrepôt (2026-09-12)

Les binaires tiers sous droits (12 livres audio commerciaux, enregistrement Gérard Philipe, ~290 Mo) sont supprimés sans copie ; `_archive/` sort du repo vers `C:\ProjetsPerso\MaxPlay-vault\` (zip daté, index conservé dans `docs/ARCHIVES.md`) ; l'historique git est réécrit une fois par `git filter-repo` en fin de refonte (force-push, seul clone = machine de dev + runner CI). Papa Yann a tranché les trois points explicitement. Pourquoi : audit du jour — 3,82 Go de pack pour 2,2 Go de tree, `content/inbox/` versionné, `_archive` = 46 % des fichiers, risque juridique sur un repo dont une partie est publiée.

### D-008 — Quatre natures de fichiers, quatre lieux (2026-09-12)

Source (texte canon, JSON, md, scripts) dans `studio/<pôle>/content/` et `scripts/` ; généré dans `site/js/gen/` avec en-tête « GÉNÉRÉ par … » et régénéré par `npm run build` ; artefact déployé dans `site/` sans brouillon ni staging ; transit, brut et archive hors repo (vault). Un seul `package.json` racine expose `build · check · test · gc`. Pourquoi : 14 fichiers « générés » indiscernables du code écrit main, générateurs éparpillés dans 4 dossiers, staging livré en prod.

### D-009 — Une fiche canon par dino (2026-09-12)

`studio/dino/content/dinos/<id>.json` devient la source unique ; `dinos-data.js` est généré, l'en-tête chiffré des scripts audio est généré, un contrôle data ↔ narré échoue si un nombre du texte diverge de la fiche. Pourquoi : le même fait vivait en 4 copies (data, en-tête md, corps md, JSON segment) × 4 langues, sans propagation ni détection ; `dinos-data.js` était le seul maillon de la chaîne non outillé.

### D-010 — Supabase gardé, réduit à ce qui sert (2026-09-12)

On garde `pings`, `annotations`, `consents`, l'auth magic link et `cloud.js` tel quel ; `feedback` et `tile_refs` sont supprimées (migration 013) ; `child_state` et `game_sessions` restent câblées à coût nul. Pas de bascule tout-localStorage : elle casserait les deux seules boucles montantes qui servent (télémétrie, annotations tablette → atelier). Pourquoi : 4 tables sur 11 ont des données, `cloud.js` n'est chargé que par 5 pages, l'architecture est déjà local-first.

### D-011 — Narration hors périmètre de la refonte GED (2026-09-12)

Ni les 10 agents narration, ni `studio/narration/**`, ni `site/lecture*.{html,js}` ne sont touchés par la refonte. Papa Yann : « on laisse tranquille narration, c'est pas le sujet là ». Pourquoi : le pôle est propre sur la forme et bloqué sur un goulot humain (étape 5), pas sur sa structure.

### D-012 — Livrer un mini-jeu est un process contrôlé, pas 13 gestes (2026-09-12)

Un gabarit source `site/_template/mj-template.html`, un catalogue qui pilote le Mur (`mur.js` sans aucun id en dur), et un `check-mj-coherence` bloquant en CI qui vérifie html + figée + spec + i18n ×4 + référentiel pour chaque jeu du catalogue. Pourquoi : `mj-58` supprimé vivait encore dans `mur.js` un mois après, 9 jeux vivants étaient absents du Mur, les jeux de référence `mj-gold-*` avaient été détruits sans remplaçant.

### D-013 — Deux langues servies, pas douze (2026-09-13)

Le sélecteur et la whitelist `SUPPORTED` ne proposent plus que `fr` et `en`. Papa Yann : « on ne garde que FR et Anglais, les autres ne sont pas prêts, ne pas les afficher ». Sont retirées `es-es` et `pt-br` (13 fiches sur 71, interface traduite) et les 8 langues qui n'avaient jamais eu que les 70 noms courts (`de`, `es-mx`, `it`, `ru`, `zh`, `ja`, `ar`, `hi`). Rien n'est supprimé du disque : les bundles `site/js/i18n/*.{es-es,pt-br}.js` et les MP3 restent, seule la porte d'entrée se ferme. Une langue demandée mais non servie retombe sur le français et purge `maxplay_lang`, sinon le rattrapage rejoue à chaque chargement sur une valeur morte.

Rouvrir une langue = remettre son code à trois endroits (`site/js/lang.js`, `site/js/mj-shell.js`, `LANGUES` dans `site/js/mur.js`) plus son cas dans `i18n-dinos.spec.mjs`. Le jeu `mj-20` garde ses 8 langues : il fait compter jusqu'à 20 avec ses propres mots en dur, il ne dépend pas du contenu dino.

Pourquoi : une langue à moitié vide se lit comme un bug, pas comme un chantier en cours. Un enfant qui choisissait l'allemand entendait les noms de dinosaures et plus rien d'autre.

_Réaffirmé 2026-09-20 (audit « inutile ») : les 111 Mo d'audio/bundles des langues retirées restent dans le repo, Papa Yann prévoit de les rouvrir plus tard. Ne pas les proposer au nettoyage._

### D-014 — On dessine pour 360 px, l'écran du P30 Pro (2026-09-28)

Papa Yann : « la taille minimale d'écran avant de passer à un autre format de responsive design, c'est 360, pour le P30 Pro ». Toute page se conçoit et se recette à 360 px de large, ne casse pas à 320 px, et passe au format large au-dessus de 640 px. Abroge « Résolution 1024×768 landscape » des INVARIANTS jeu, héritée de l'époque Phaser.

Pourquoi : c'est l'écran réel sur lequel l'application est utilisée. La règle globale `~/.claude/rules/mobile-parents.md` le disait déjà ; le pôle JEU ne l'avait jamais repris, et ses tests tournent encore à 480×900 (R06 du dossier process militaire les passera à 360 puis 320).

### D-015 — Les arbitrages techniques du dossier process militaire, tranchés par Claude (2026-09-28)

Le dossier `docs/research/2026-09-26-archi-process-militaire.md` posait dix questions. Papa Yann : « je ne comprends pas ou j'en ai aucune idée ». Ce ne sont pas des choix de produit : ils découlent de règles déjà posées. Claude les tranche, et chacun se défait en un commit.

- **Zoom** : les pages de l'enfant (jeux, encyclopédie, armoire, lecture) gardent le zoom bloqué, parce qu'un pincement involontaire à 4 ans casse la partie et que leurs textes sont déjà grands. C'est l'assouplissement écrit que `mobile-parents.md` exige. Les pages d'adulte (compte parent, vie privée, espace auteur) redeviennent zoomables, comme l'accueil et le suivi.
- **Cibles tactiles** : 80 px pour une cible de jeu de l'enfant (norme STANDARD-MJ), 48 px minimum pour tout autre bouton. Le « 60 px » de la rule mini-jeux disparaît.
- **Silence de tête** : 250 ms partout, fiches comprises, comme demandé le 2026-09-05 (commit `3ee9f353`). La décision dino « ~80 ms voulu » du 2026-09-04 est marquée abrogée.
- **Récits du Voyage** : la figée et la rule dino ne recopient plus de nombre (doctrine GED, zéro chiffre en dur) ; le disque fait foi.
- **Langues** : les INVARIANTS dino suivent D-013 (français et anglais servis).
- **Jeu neuf avant le test de Papa Yann** : sa figée est marquée 🟡 PROVISOIRE et ne porte aucune ligne 🔒 qu'il n'a pas vue.
- **Reportés à leur vague, sans question** : la zone du Mur pour un jeu sans dino (quand un tel jeu sera demandé), le pointeur des chiffres dino vers l'état généré (vague 5), la source unique des silhouettes (vague 5).

Règle qui en découle : ne poser à Papa Yann que des questions de produit, en mots simples, une ou deux à la fois ; le technique se tranche avec un défaut écrit et réversible (L-013).

### D-016 — Les 36 jeux rejoués une fois par semaine, pas à chaque livraison (2026-09-29)

Papa Yann : « les tests des 36 jeux c'est sur des livraisons majeures ou toutes les semaines, tu peux pas faire à chaque petite livraison, et c'est bien hyper optimiser niveau coût : les bons modèles, les plus petits possible selon la demande, et des scripts ou des automatisations autant que possible ».

À chaque push, la CI rejoue seulement les jeux dont le fichier a changé (`gate.mjs --base`), puis publie. Le harnais complet tourne le lundi à 3 h UTC et à la demande (`workflow_dispatch`, `full_suite`) avant une livraison majeure ; il ne bloque pas la publication. Remplace le « harnais complet bloquant avant Pages » de la vague 1 (R08), qui ajoutait ~10 min à chaque livraison.

Risque accepté : une modification d'un fichier partagé (`site/js`, `site/css`) qui casse un jeu non modifié n'est vue que par `npm run check` ou le passage hebdomadaire.

### D-017 — Les chansons ont leur pôle léger, `studio/chansons/` (2026-11-04)

Papa Yann veut écrire des chansons et les produire avec ElevenLabs Music. Une chanson croise dino, bus,
animaux et personnages : elle n'appartient à aucun pôle, et la ranger sous la narration l'enfermerait
dans ses règles d'histoire. Avis concordants de l'architecte et du PMO narration : pôle léger façon
Lunii, sans PMO ni agents, source versionnée (paroles + prompt) dans `studio/chansons/paroles/`, MP3
servi dans `site/sounds/music/chansons/` (dossier déjà lu par `site/musique.html`). Promotion en pôle
complet au-delà d'environ 10 chansons avec un process propre. Les 5 chansons déjà en ligne n'ont ni
paroles ni prompt versionnés.

### D-020 — La radio de l'armoire est un poste à jouer, avec nos bébés sur les pochettes (2026-12-28)

Trois maquettes jouables (`studio/chansons/maquettes-lecteur/`) : A le poste, B le tourne-disque, C la scène.
Claude et une relecture indépendante recommandaient B (l'enfant choisit à l'image) ; Papa Yann a choisi **A**.
Pochettes faites par ChatGPT, une par chanson. Premier essai en jouet neutre arrêté par Papa Yann : « qu'on
reconnaisse un peu la marque ». Modèle retenu : les bébés dans leur œuf (`site/img/dinos/bebes/`), joints à
chaque demande. La coquille mouchetée est la signature de la série.
La liste tourne toujours en boucle ; « Répéter » ne concerne que la chanson en cours (deux états, pas trois).

### D-021 — Une copie du jeu derrière connexion, sur maxplay.maxworld.app (2026-12-30)

Papa Yann veut un code et des fichiers qui ne soient plus accessibles en lien direct, et **garder l'ancien jeu et son lien** :
Max y joue en ce moment chez sa mamie. Les deux sites vivent donc en parallèle.
- La copie est publiée à la main depuis la branche `cloudflare` (`node cloudflare/deployer.mjs`). `master` publie toujours l'ancien.
- Un Worker contrôle chaque fichier ; seuls le manifeste et les icônes restent ouverts. Un parent se connecte une fois par
  appareil par mot de passe ; jouer prolonge l'accès (90 jours), Max ne tombe jamais sur l'écran de connexion.
- L'inscription est ouverte sur la base : la liste `acces_site` (migration 014) dit qui entre, pas le simple fait d'avoir un compte.
- Le laissez-passer dit qui entre et se revérifie en base une fois par jour (migration 015) : retirer la ligne d'une personne dans
  `acces_site` ferme son accès en 24 h au plus, sans toucher aux autres. Base en panne : le jeu continue, choix assumé pour Max.
- La progression de Max n'est que sur sa tablette (aucune partie en base sur le compte de Papa Yann au 30/12). Rien ne la
  reprend encore : à faire quand la tablette revient, avant tout arrêt de l'ancien site.

### D-022 — Autoriser quelqu'un par son adresse, depuis admin.maxworld.app (2026-12-31)
- La liste reste dans cette base : `acces_site` pour les comptes, `prive.invites` pour une adresse qui n'a pas encore de compte (migration 016).
  L'invité devient autorisé à sa première connexion, si son adresse est confirmée.
- Le lien de l'email ramène sur maxplay.maxworld.app, plus sur l'ancien site.
- `prive.visites` note un jour de visite par personne. Aucun détail par enfant.
- Cette branche ne se fusionne pas dans `master` tant que Max joue sur l'ancien site.
