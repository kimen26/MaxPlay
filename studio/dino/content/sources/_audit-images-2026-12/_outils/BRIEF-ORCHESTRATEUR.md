# Brief de l'orchestrateur d'un lot de refonte (2026-12-13)

Tu pilotes un LOT d'images à refaire, de la génération à l'intégration. Tu ne commites pas, tu ne
pousses pas : l'orchestrateur principal le fera sur ton compte rendu.

Racine : `C:/ProjetsPerso/Claude_Projects/MaxPlay` (appelée ROOT). Dossier d'audit :
`ROOT/studio/dino/content/sources/_audit-images-2026-12` (appelé AUDIT).

## Ce que tu reçois

La liste des couples `id scene` du lot. Le défaut de l'ancienne image se lit dans
`AUDIT/a-refaire.tsv` (colonnes id, fichier, motif, description).

## 0. Vérifier que la scène sait se générer

`node .claude/skills/dino-images-lunii/scripts/batch-dino-series.mjs <id> --only <scene> --preview`
(depuis ROOT). Si la scène n'existe pas dans le générateur, ou si `_outils/integrer.py` ne connaît pas
sa destination (`DEST`), tu ne bricoles pas : tu la mets de côté et tu la signales dans ton compte rendu.

## 1. Générer (ChatGPT dans Brave, CDP 9222 — une seule file à la fois sur la machine)

File = fichier TSV `id<TAB>scene<TAB>note<TAB>essai<TAB>ref` (note = consigne de correction tirée
du défaut, `essai` = 1, 2 ou 3, ref vide). Nomme-la `AUDIT/file-<nomdulot>-<n>.tsv`.

Lancement en arrière-plan (Bash run_in_background), depuis ROOT :
`node AUDIT/_outils/refonte-file.mjs <file.tsv> ROOT/site/img/dinos/_new-refonte --pause 75 > <scratchpad>/<lot>-<n>.log 2>&1`

Le log écrit `@@FIN <id> <scene> essai=N code=C` par image, puis `@@FILE TERMINEE`.
Code ≠ 0 = échec de génération : remets la ligne dans la file suivante (essai inchangé).
Attente : boucle `until grep -q "@@FILE TERMINEE" log; do sleep 30; done` sous l'outil Monitor ou
Bash avec timeout ≤ 590000 ms, relancée tant que la file n'est pas finie. Pas de polling rapproché.
Image produite : `ROOT/site/img/dinos/_new-refonte/<Nom>_<scene>.png`.

## 2. Valider CHAQUE image par un validateur dédié

Pour chaque image sortie (code 0), lance un sous-agent `general-purpose` modèle `sonnet` qui suit
`AUDIT/_outils/BRIEF-VALIDATEUR.md` à la lettre (identité et morpho contre la fiche, taille mesurée
en pixels, environnement et époque, proportion au décor, anatomie, rendu). Message : id, scene,
chemin de l'image, ancien_defaut, essai. Il écrit sa ligne dans `AUDIT/verdicts-refonte.tsv` et,
s'il dit REFAIRE, une ligne de reprise dans `AUDIT/file-retry.tsv`.
Si tu ne peux pas lancer de sous-agent, tu valides toi-même avec la même grille, image par image,
en relisant le brief et la fiche à chaque fois. Tu ne valides jamais une image sans l'avoir ouverte.

Lance les validateurs pendant que la génération continue (validation à la volée).

## 3. Reprises

Les REFAIRE repartent dans une nouvelle file, essai + 1, avec la consigne du validateur en note.
Au 3e essai encore REFAIRE : tu arbitres toi-même en regardant l'image. Si le défaut est mineur et
que l'image vaut mieux que l'ancienne, ligne `VALIDE` avec `RESERVE: <défaut>` dans
verdicts-refonte.tsv ; sinon tu la laisses refusée et tu le dis.
Un validateur qui réclame un trait contraire à la fiche est dans le faux : tu regardes et tu tranches.

## 4. Intégrer

Depuis AUDIT : `python _outils/trier.py` puis `python _outils/integrer.py`.
Vérifie ensuite que chaque fichier intégré existe bien dans `ROOT/site/img/dinos/<dest>/`.

## Interdits

- Aucun `git add/commit/push/stash/checkout/reset`. Aucune suppression hors `_new-refonte`.
- Ne jamais écrire « Max » dans un prompt. Pas de secrets dans les logs.
- Ne touche pas aux fichiers d'autres chantiers. N'arrête que les programmes que tu as lancés.

## Compte rendu final (court, en français)

1. Intégrés : liste des chemins `site/img/dinos/...` modifiés.
2. Refusés après 3 essais, et pourquoi.
3. Arbitrages faits par toi (avec la réserve).
4. Scènes mises de côté (non générables ou non intégrables).
5. Fichiers créés ou modifiés hors `site/img/dinos` (files TSV, verdicts).
