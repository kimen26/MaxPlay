# Audit son et texte des mini-jeux

Registre vivant de tout ce que l'enfant voit écrit ou entend dans les mini-jeux, le menu et le
socle partagé (titre, consigne, règle, encouragement, erreur, victoire, étoile, transition…),
en français et en anglais, avec ce qui manque, ce qui est mal fait, et la correction proposée.

## Lire

- [`_AUDIT-AUDIO.md`](_AUDIT-AUDIO.md) — tableau de bord : synthèse, matrice par jeu,
  couverture par moment, problèmes P1 / P2 / P3.
- `audit-audio.html` — la même chose avec filtres (jeu, moment, langue, gravité, type de
  problème, statut, recherche) et un bouton ▶ pour écouter chaque MP3. S'ouvre depuis le dépôt,
  lisible sur téléphone.
- `audit-audio.csv` — une ligne par problème (un moment sans problème a sa ligne, code vide),
  séparateur `;`, ouvrable dans Excel ou LibreOffice.

Les trois sont **générés** : ne jamais les éditer.

## Mettre à jour

```bash
node studio/referentiel/audit-audio/build-audit.mjs
```

Recalcule les faits (MP3 présents, silence de tête, volume, transcription, chaînes EN du pack),
relit les constats, réécrit les trois sorties. Environ 2 minutes au premier passage
(mesures ffmpeg), quelques secondes ensuite (cache `.cache-mesures.json`, non versionné).

## Corriger

Le jugement vit dans `constats/<portee>.json`, un fichier par jeu, plus `commun.json`
(bibliothèques partagées) et `hub.json` (accueil et menu). Format : [`_SCHEMA.md`](_SCHEMA.md).

- Un problème corrigé : `"statut": "corrige"` sur le moment, et la date dans `detail`.
- Un problème qu'on garde exprès : `"statut": "accepte"` et la raison.
- Un jeu modifié ou ajouté : ré-auditer sa portée (même format), puis relancer le build.
- Les problèmes **mesurés** (`MP3_ABSENT`, `PADDING`, `VOLUME`, transcription non conforme)
  disparaissent d'eux-mêmes quand le fichier est réparé : ils ne sont pas écrits dans les
  constats, le build les ajoute à chaque passage.

## Rapport avec le reste du référentiel

Le catalogue (`../catalogue/`) dit ce qui existe et comment le régénérer ; `../build.mjs`
suit la dérive entre canaux. L'audit est la couche qualité au-dessus : est-ce bien dit, est-ce
complet dans chaque langue. La génération des MP3 manquants passe ensuite par les scripts de
génération du référentiel (voir `../README.md`), après relecture.
