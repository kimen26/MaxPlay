# LESSONS — quelle erreur ne pas refaire

> `L-NNN` est un compteur partagé — prendre le numéro suivant en RELISANT ce fichier au
> moment d'écrire. Une leçon = 2 lignes : quoi + comment appliquer. Ne concerne que le
> transverse (pas de pôle) ; les leçons de pôle vivent dans `studio/<pôle>/memory/LESSONS.md`.

## L-001 — Sessions concurrentes et staging git

Un `git add -A` d'une autre session peut emporter les fichiers stagés d'une session en cours dans SON commit — le working tree/index est partagé.
Comment appliquer : stager + commiter vite, lister les chemins explicitement (jamais `-A`), vérifier l'état final dans HEAD (`git show HEAD:<path>`), pas dans le seul commit qu'on vient de faire.

## L-002 — Vérifier les claims des sous-agents

Un sous-agent peut affirmer avoir écrit ou supprimé quelque chose sans l'avoir fait (REX méga-audit 2026-05-21 : mensonge sur deux suppressions, débordement de scope, faux positifs).
Comment appliquer : `git diff`/`git status` avant de croire un claim d'écriture ou de suppression ; grep les imports avant un delete ; `ls` avant de conclure « manquant ».

## L-003 — Jamais de formulaire `AskUserQuestion`

Le picker natif ne se relaie pas vers les canaux distants (bot Telegram → seulement allow/deny).
Comment appliquer : poser toute clarification ou choix en texte dans la réponse, façon chatbot (« Tu préfères A ou B ? »).

## L-004 — Ne jamais nommer Max dans le contenu produit

Le profil de Max sert de calibrage interne, pas de personnalisation nominative visible (incident cœur menu 2026-07-16).
Comment appliquer : ne citer ni le prénom ni le profil de l'enfant pour justifier un choix de design dans le contenu livré, ni dans les textes du jeu.

## L-005 — Capture immédiate des idées et décisions

Une idée ou décision de Papa Yann non gravée dans le tour est perdue au tour suivant.
Comment appliquer : 1 ligne dans le backlog du pôle DANS LE TOUR, par le main agent — pas de report « je le noterai plus tard ».

## L-006 — Deux conventions mémoire concurrentes = confusion (2026-09-03)

`pmo/` (INVARIANTS/decisions/sprint-log/backlog/audit-trail) et le quintette machine (`memory/` MEMORY/TODO/DECISIONS/LESSONS/CHANGELOG) coexistaient avec des fichiers PMO dépassant 2000 lignes — une session neuve devait deviner où lire/écrire.
Comment appliquer : un seul format partout, quintette `memory/` par pôle vivant + un transverse à la racine ; voir `memory/DECISIONS.md` § D-004.

## L-007 — Un exécutant a lancé `git stash` malgré l'interdiction (2026-09-03, HO-MJ-01)
Quoi : un sous-agent a fait `git stash` / `git stash pop` « pour mesurer avant/après », sur un working tree partagé par 4 exécutants — sans perte cette fois, par chance.
Comment appliquer : l'interdiction en prose ne suffit pas ; le hook `garde-git-add.ps1` (HO-G07) bloque aussi `git stash`, `git checkout --`, `git reset`, `git clean` pour tout Bash/PowerShell. Les briefs disent « mesure avec un script en lecture seule, jamais avec git ».

## L-008 — Un « plan maître » à côté de la TODO, c'est une deuxième TODO (2026-09-12)
Quoi : l'orchestrateur a créé `docs/handoffs/refonte-ged-2026-09/PLAN.md` (état des vagues + spec des lanes + journal) en parallèle de `memory/TODO.md`. Papa Yann : « PLAN.md ça n'existe pas, on respecte les règles ».
Comment appliquer : la TODO et la definition of done vivent dans `memory/TODO.md` (une ligne par lane, statut, DoD) ; le détail d'exécution vit dans un handoff `docs/handoffs/HO-xxx.md` par lane, archivé dans `docs/handoffs/archives/<campagne>/` une fois fait ; les règles d'orchestration vivent dans `docs/handoffs/README.md`. Aucun troisième fichier d'état.

## L-009 — Une suppression hors liste a cassé quatre jeux, et la porte du brief ne pouvait pas le voir (2026-09-12, HO-R07)
Quoi : l'exécutant devait supprimer `site/design-shared/mockup.{css,js}` et a emporté tout `design-shared/` avec les polices `Cursif*.ttf`, chargées par `mj-50..53` et `mur.css`. Ses portes (grep sur des noms de rips, Playwright sur 4 jeux ciblés) étaient vertes ; seul le `run-all` transverse de l'orchestrateur a vu les 4 FAIL.
Comment appliquer : avant toute suppression, l'exécutant grep le NOM DU DOSSIER parent, pas seulement les fichiers listés ; l'orchestrateur rejoue `run-all.mjs` complet avant chaque commit de vague, jamais un sous-ensemble. Un brief qui liste `mockup.*` n'autorise pas le dossier qui les contient.

## L-010 — Changer une extension d'image casse tout ce qui la dérive par regex (2026-09-12, HO-R13)
Quoi : la conversion paléoart/sprites en webp était verte partout (fiches, dev-dinos, build-pack, check) mais 5 mini-jeux dino sont tombés : `dinos-ombres.js`, `mj-15`, `mj-30` dérivaient `Nom_ombre.png` depuis `d.png` avec `/\.(jpg|png)$/` — l'extension `.webp` n'était plus retirée, le chemin devenait `Nom.webp_ombre.png`.
Comment appliquer : avant de changer un format de fichier, grep les regex d'extension (`(jpg|png)`, `.replace(/\.jpg`) dans `site/**` et `studio/**`, pas seulement les chemins en dur ; et la porte transverse reste `npm test` complet, jamais « dev-dinos 0 image cassée » seul.

## L-011 — Un fichier stocké en CRLF dans git ressort réécrit en entier au `git add` (2026-09-25)
Quoi : `site/css/mur.css` est stocké en CRLF dans le dépôt, alors que `core.autocrlf` normalise en LF à l'indexation. Ajouter une seule ligne affichait 679 lignes modifiées : un `git add` normal aurait committé une réécriture complète du fichier, illisible en revue et source de conflits avec les sessions parallèles.
Comment appliquer : si `git diff --stat` annonce bien plus de lignes que l'édition, comparer avec `git diff -w --ignore-cr-at-eol --stat`. Si l'écart vient des fins de ligne, indexer le fichier octet pour octet : `git update-index --cacheinfo 100644,$(git hash-object -w --no-filters <f>),<f>`.

## L-012 — Un workflow de 51 agents a percuté le plafond de dépense dans sa phase la plus nombreuse (2026-09-26)
Quoi : l'audit « process militaire » (6 lecteurs, 3 architectes, 3 juges, 1 synthèse, puis 2 réfuteurs par recommandation) a consommé 2,9 M tokens de sous-agents. Les 38 réfuteurs, lancés en dernier et tous à la fois, ont échoué sur le plafond mensuel : la synthèse était sauvée, la réfutation perdue. Le main l'a remplacée par une vérification sur disque (quelques greps par recommandation), moins chère et plus sûre pour des faits vérifiables.
Comment appliquer : compter les agents par phase avant de lancer un workflow, pas seulement le total ; plafonner la phase la plus nombreuse (1 vérificateur par item, ou vérification sur disque par le main) ; un fait qui se vérifie par script ne se vérifie pas par un panel de LLM.
Rule : règle de délégation, `docs/research/2026-09-26-archi-process-militaire.md` § 6.

## L-013 — Dix questions techniques d'un coup : Papa Yann ne peut pas trancher, et le travail s'arrête (2026-09-28)
Quoi : le dossier « process militaire » finissait sur dix arbitrages numérotés (zoom, cibles tactiles, silence de tête, langues, défigeages…). Réponse : « j'ai du mal avec toutes tes questions, je ne comprends pas ou j'en ai aucune idée ». Une seule relevait vraiment de lui, la largeur d'écran ; les neuf autres découlaient de règles déjà posées. La mémoire « 1 proposition concrète + question fermée » existait déjà et n'a pas suffi.
Comment appliquer : avant d'envoyer une question, vérifier qu'il peut y répondre sans ouvrir un fichier ni connaître le jargon. Sinon, trancher avec un défaut écrit, réversible, gravé dans DECISIONS, et l'annoncer en une phrase. Une ou deux questions au plus, sur ce qu'il voit, entend ou veut.
Rule : `~/.claude/rules/interaction-style.md` § Questions de produit.

## L-014 — Une garde PreToolUse juge la commande avant qu'elle tourne (2026-09-28)
Quoi : premier push après la vague 1, `git commit … && git push` dans une seule commande. La garde `git push` a comparé GREEN.json au HEAD d'avant le commit (vert) et a laissé partir un commit jamais contrôlé. Sans dégât (commit de notes seules), mais le trou était réel.
Comment appliquer : une garde qui dépend de l'état que la commande va modifier ne peut pas juger une commande chaînée. Refuser le chaînage (commit, puis `npm run gate`, puis push seul).
Hook : `.claude/hooks/pre-tool.ps1` (push + commit/merge/rebase dans la même commande = exit 2), test « commit et push enchaines » dans `hooks/tests/run.ps1`.

## L-015 — L'orchestrateur Opus décide, il ne fait pas le travail (2026-09-28)
Quoi : Papa Yann : « c'est hyper long, j'ai l'impression que t'avances pas, tu n'as rien délégué à des Sonnet ou Haiku ». Le code partait bien en Sonnet (game-dev), mais l'orchestrateur Opus relisait chaque capture, relançait lui-même 3 passes, ajoutait des traductions, écrivait des scripts de test et commitait ; les audits en lecture seule tournaient en Sonnet au lieu de Haiku.
Comment appliquer : Opus = décider + relire le résultat final. Audit, vérif de TODO, recherche en lecture seule → Haiku. Code, tests, captures, itérations, traductions → Sonnet, qui boucle seul jusqu'à un critère de fin écrit AVANT le lancement (ex. liste des écarts visuels à zéro). Annoncer au lancement quel modèle fait quoi.

## L-016 — Un push n'est livré que quand le déploiement est vert (2026-10-01)
Quoi : la CI Pages a échoué en silence du 2026-09-29 au 2026-10-01 (site en ligne figé), découvert seulement une fois `gh` installé. Trois causes empilées, toutes invisibles en local : checkout superficiel (les figées semblaient toutes neuves), Node 20 sans `fs.globSync`, clés de chemin en backslash Windows contre chemins Linux + fichier non suivi par git.
Comment appliquer : après chaque push, `gh run watch <id> --exit-status` (délégable à Haiku) ; rouge = on n'annonce rien comme « en ligne ». Un contrôle qui dépend de git, de l'OS ou de fichiers locaux se reproduit dans un `git worktree` propre avant d'accuser la CI.

## L-017 — Une option ajoutée a cassé le chemin par défaut, et la relecture du diff ne l'a pas vu (2026-10-08)
Quoi : en ajoutant `--base` à `gate.mjs` (D-016), le défaut est devenu `'origin/master...HEAD'` passé à `git cat-file -e`, qui refuse une plage : la ref était jugée invalide et `npm run gate` sautait tous les jeux commités non poussés pendant 9 jours. L'agent avait testé `--base HEAD~3` et la ref nulle, jamais l'appel sans option ; le main a relu le diff YAML, pas ce chemin.
Comment appliquer : quand on ajoute une option, rejouer aussi l'appel sans option sur un cas qui doit détecter quelque chose (un jeu commité non poussé), pas seulement les cas où « rien » est la bonne réponse.
Porte : `npm run gate` affiche les jeux touchés ; le cas « commité non poussé » est vérifié à la main dans le commit `a2f6e902`.

## L-018 — Piloter une boîte « Enregistrer sous » : l'identifiant « 1 » désigne aussi un fichier de la liste (2026-10-28)
Quoi : pour récupérer les musiques ElevenLabs, la boîte Windows « Enregistrer sous » a été pilotée par UI Automation. Une recherche de l'élément d'identifiant `1` (le bouton Enregistrer) a trouvé d'abord un FICHIER de la liste, l'a activé, et Windows a proposé d'écraser un MP3 déjà téléchargé. Réponse « Non » donnée à temps, rien de perdu.
Comment appliquer : ne jamais chercher un bouton de boîte de dialogue par identifiant numérique dans tout l'arbre. Passer par le clavier : Alt+N (champ Nom), Ctrl+A, chemin complet, Entrée, après avoir vérifié que la boîte a bien le focus ; refuser d'écrire si le fichier cible existe déjà.
Porte : le script de session `save-dialog.ps1` (scratchpad) applique ces trois garde-fous ; 5 fichiers récupérés ensuite sans incident.

## L-019 — Un `| tail` a caché l'échec de la porte et le commit est parti rouge (2026-11-03)
Quoi : `npm run check 2>&1 | tail -3 && git commit` : le code de sortie lu par `&&` était celui de `tail` (0), pas celui de `npm run check` (1, Mosasaure). Le commit `0fb4d5db` est parti avec un écart, corrigé par `24f2f45d`.
Comment appliquer : jamais de tube entre une porte et `&&` ; rediriger la sortie dans un fichier, lire `$?`, puis seulement commiter.
Porte : `npm run check > fichier 2>&1; echo EXIT=$?` avant tout commit.

## L-020 — Un chiffre corrigé dans la phrase du narrateur, resté faux dans la réplique qui le répète (2026-11-03)
Quoi : Saurolophe, « plus de cent » corrigé en « plus de vingt » dans la ligne du narrateur, mais la réplique suivante disait encore « Cent, au même endroit ? » (FR, EN, PT-BR). Les portes texte n'ont rien vu ; le MP3 FR a été généré avec l'erreur. C'est la transcription du MP3 anglais qui l'a montrée.
Comment appliquer : quand un chiffre change dans une fiche, chercher le même chiffre dans tout le bloc (les échos de Wex), pas seulement dans la phrase corrigée ; après génération, transcrire chaque bloc et relire les KO.
Porte : transcription STT de chaque bloc généré (script de vérif, seuil 90 % des mots), lancée avant le commit des MP3.

## L-028 — Images générées dans un style neuf au lieu de partir de nos personnages (2026-12-28)

- **Symptôme** : première pochette de chanson, un Stégosaure en plastique brillant sans lien avec le site. Papa Yann : « reprendre a minima un peu de notre style, soit les mascottes soit les bébés qui sortent des œufs, qu'on reconnaisse la marque ».
- **Cause** : l'objet voisin (la radio de l'armoire) a servi de référence, sans chercher quels personnages le site avait déjà.
- **Règle** : avant toute génération d'image, regarder `site/img/avatars/` (mascottes) et `site/img/dinos/bebes/` (bébés dans l'œuf), et joindre la vraie image du personnage à la demande.
