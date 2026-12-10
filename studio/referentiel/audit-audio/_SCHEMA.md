# Audit son et texte des mini-jeux — contrat de format

> Couche **qualité** posée sur le référentiel de contenu (`studio/referentiel/`).
> Le catalogue dit *ce qui existe et comment le régénérer* ; l'audit dit *si c'est bien fait,
> ce qui manque, et quoi corriger*, langue par langue (FR, EN).
>
> Deux moitiés, comme le reste du référentiel :
>
> | | Qui l'écrit | Fichiers |
> |---|---|---|
> | **Constats** (jugement) | un auditeur, humain ou agent | `constats/<portee>.json` |
> | **Faits** (mesures) | `build-audit.mjs`, à chaque passage | `_AUDIT-AUDIO.md`, `audit-audio.csv`, `audit-audio.html` |
>
> Les constats survivent aux passages : on les corrige ligne par ligne (statut, correction).
> Les faits se recalculent : existence des MP3, silence de tête, volume, transcription,
> présence des chaînes EN. **Ne jamais éditer les trois sorties à la main.**

## Un fichier par portée

`constats/mj-14.json`, `constats/commun.json` (bibliothèques partagées par tous les jeux :
gabarit, victoire, encouragements, étoiles, cadeaux), `constats/hub.json` (accueil, menu,
identité sonore).

```json
{
  "portee": "mj-14",
  "titre_fr": "Le titre affiché au menu",
  "audite_le": "2026-12-05",
  "audite_par": "agent (modèle) ou prénom",
  "fichiers_lus": ["site/mj-14.html", "studio/minijeux/docs/jeux/figees/mj-14.md"],
  "commun_utilise": ["commun.victoire.fin-partie", "commun.encouragement.bonne-reponse"],
  "synthese": "3 à 6 phrases : ce qui va, ce qui ne va pas, la priorité.",
  "moments": [ { "...": "voir ci-dessous" } ]
}
```

## Un moment = une chose que l'enfant voit ou entend

```json
{
  "cle": "mj-14.consigne.combien-en-tout",
  "moment": "consigne",
  "quand": "début de chaque manche, et au tap sur la barre consigne",
  "fr": {
    "ecran": "Combien en tout ?",
    "parle": "Combien en tout ?",
    "canal": "mp3",
    "mp3": "sounds/voix/phrases/combien-en-tout.mp3",
    "source": "site/mj-14.html:212"
  },
  "en": {
    "ecran": "How many in all?",
    "parle": "How many in all?",
    "canal": "tts",
    "mp3": null,
    "source": "site/js/gen/i18n/mj-strings.en.js (mj-14.voix.combienEnTout)"
  },
  "verdict": { "fr": "ok", "en": "a-revoir" },
  "problemes": [
    {
      "code": "EN_TTS_SEUL",
      "langue": "en",
      "gravite": "P2",
      "detail": "Le FR a une vraie voix, l'EN retombe sur la voix robot du navigateur.",
      "correction": "Générer sounds/voix/en/phrases/combien-en-tout.mp3 : « How many altogether? »"
    }
  ],
  "statut": "ouvert"
}
```

### `cle`

`<portee>.<moment>.<slug>` — stable, en minuscules, tirets. Elle sert d'identifiant : on ne
la change pas une fois posée (les corrections et l'historique s'y accrochent). Un pool
(plusieurs variantes tirées au hasard) = **une** clé, les variantes listées dans `parle`
séparées par ` | `.

### `moment` (vocabulaire fermé)

| Valeur | Ce que c'est |
|---|---|
| `titre` | nom du jeu dit ou affiché à l'ouverture |
| `menu` | carte du jeu au menu (titre court, description, voix au survol/tap) |
| `intro` | annonce d'ouverture, splash, « c'est parti » |
| `consigne` | ce qu'il faut faire, dit à chaque manche |
| `regle` | panneau des règles (texte, étapes, étoiles) et sa lecture audio |
| `encouragement` | réaction à une bonne réponse |
| `erreur` | réaction à une mauvaise réponse, relance douce |
| `indice` | aide donnée après hésitation ou erreurs |
| `transition` | passage de manche, de niveau, de lieu |
| `victoire` | fin de partie, sans-faute, célébration |
| `etoile` | gain d'étoile, montée de niveau, déblocage, cadeau |
| `nom` | nom d'un élément dit à voix haute (ligne de bus, dino, animal, couleur, lettre) |
| `nombre` | nombre dit à voix haute |
| `phoneme` | son de lettre |
| `bruitage` | son sans parole (tap, klaxon, pop) |
| `musique` | musique, boucle, jingle |
| `ui` | texte affiché seulement (bouton, étiquette, aria) |

### `fr` / `en`

- `ecran` : texte affiché (null si rien d'affiché).
- `parle` : ce que l'enfant **entend** — le texte du MP3 s'il est connu (voir
  `catalogue/fr/transcriptions.json`), sinon le texte passé au TTS.
- `canal` : `mp3` (vraie voix) · `mp3+tts` (MP3 avec repli TTS s'il manque) · `tts` (voix robot
  du navigateur seulement) · `fr` (en mode EN, c'est le FR qui sort : texte ou voix) · `muet`
  (rien ne sort alors qu'il le faudrait) · `sans-objet` (bruitage, musique).
- `mp3` : chemin sous `site/`, ou null.
- `source` : `fichier:ligne` d'où vient le texte (pour retrouver vite).

### `verdict` par langue

`ok` · `a-revoir` (existe, mais un problème) · `manquant` (rien) · `faux` (dit une chose
fausse ou contraire au jeu) · `sans-objet`.

### `problemes[].code` (vocabulaire fermé, filtrable)

| Code | Sens |
|---|---|
| `FR_MANQUANT` | pas de texte ou de voix FR là où il en faut un |
| `EN_MANQUANT` | pas de chaîne EN : en mode anglais, le FR s'affiche ou se dit |
| `FR_TTS_SEUL` | FR dit seulement par la voix robot, pas de MP3 |
| `EN_TTS_SEUL` | EN dit seulement par la voix robot alors que le FR a une vraie voix |
| `MP3_ABSENT` | le code appelle un MP3 qui n'existe pas |
| `MP3_ORPHELIN` | MP3 présent que plus rien n'appelle |
| `TEXTE_MP3_DIVERGENT` | ce qui est affiché (ou le repli) ne dit pas la même chose que le MP3 |
| `LANGUE_MELANGEE` | FR entendu en mode EN, ou l'inverse, ou deux langues dans une phrase |
| `FAUTE` | orthographe, grammaire, accord, typographie (espace avant `!?`, apostrophe) |
| `TOURNURE` | maladroit, registre adulte, pas naturel à l'oral |
| `TROP_LONG` | trop long ou trop complexe pour 3-4 ans |
| `PENALISANT` | ton d'échec, négation sèche, contraire au zéro pénalité |
| `INCOHERENT` | contredit la mécanique ou la règle actuelle du jeu (figée) |
| `REPETITIF` | toujours la même phrase, pas de variété là où elle tourne en boucle |
| `CHEVAUCHEMENT` | deux voix se coupent ou se superposent, consigne coupée |
| `SILENCE` | moment important sans aucun retour sonore |
| `PADDING` | MP3 court sans les 250 ms de silence en tête (mesuré par `build-audit.mjs`) |
| `VOLUME` | volume très différent des autres sons (mesuré) |
| `VOIX_INCOHERENTE` | voix différentes pour le même rôle dans le même jeu |
| `TRADUCTION` | EN littéral, faux, ou pas naturel pour un enfant anglophone |
| `AUTRE` | le dire dans `detail` |

### `gravite`

- `P1` — l'enfant entend ou voit une chose fausse, une autre langue, ou rien du tout là où il
  doit comprendre quoi faire.
- `P2` — ça marche mais c'est moins bien : voix robot, tournure maladroite, manque de variété.
- `P3` — finition : typographie, padding, petite incohérence de voix.

### `statut`

Au niveau du **moment** : `ouvert` · `corrige` · `accepte` (résumé ; facultatif).

Au niveau de **chaque problème** (depuis la campagne de correction du 2026-12-06), deux champs
facultatifs :

- `statut` : `ouvert` (défaut) · `attente-mp3` (le code est prêt, il ne manque que le MP3
  listé à générer ; compte encore comme ouvert) · `corrige` · `accepte` (on garde tel quel).
- `fait` : obligatoire dès que `statut` n'est pas `ouvert` — date, ce qui a été fait,
  `fichier:ligne`, ou la raison de l'acceptation.

Un problème n'est jamais supprimé du constat : il change de statut. Les tableaux P1/P2/P3 ne
montrent que les problèmes ouverts ; les corrigés et acceptés sont comptés à part.

## Faits ajoutés par `build-audit.mjs`

Pour chaque MP3 cité : existe ou non, durée, silence de tête (ms), volume intégré (LUFS),
transcription et verdict s'ils sont dans `catalogue/fr/transcriptions.json`. Plus une matrice
déterministe par jeu (titre FR/EN, règle FR/EN, pack EN) qui ne dépend d'aucun constat.
Les mesures ffmpeg sont mises en cache dans `.cache-mesures.json` (clé = chemin + taille +
date), non versionné.
