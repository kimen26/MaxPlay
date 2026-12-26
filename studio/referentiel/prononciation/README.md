# Prononciation : le garde-fou des voix et des chansons

Demande de Papa Yann, 2026-12-26 : aucun nom mal dit ne doit partir en ligne. Leçons : L-D-104, L-D-105 (`studio/dino/memory/LESSONS.md`).

| Quand | Quoi | Bloquant |
|---|---|---|
| Avant de payer une chanson | `composer.mjs` et `composer-plan.mjs` refusent un texte français avec un nom en « -us » brut ou un nombre à virgule (`regles.mjs`) | oui |
| Après une voix de dino | `node studio/referentiel/prononciation/verif-voix.mjs --mesurer` mesure les clips neufs | l'étape suivante l'exige |
| Un clip est mauvais | `node studio/referentiel/prononciation/refaire.mjs <slug> --pour-de-vrai` : 3 prises, garde la meilleure | |
| Une chanson est publiée | `verif-voix.mjs --ecoute <mp3> "Papa Yann AAAA-MM-JJ : …"`, une fois qu'il l'a vraiment écoutée | oui |
| Avant l'envoi en ligne | `verif-voix.mjs --check`, dans `npm run check` (gratuit, hors ligne) | oui |

## Écrire pour la voix

- « -us » latin → « -uce » : Diplodocuce, Gallimimuce, Deinonicuce. Après un r, essayer aussi « -usse » (Carnotaurusse).
- « 1 mètre 80 », « 90 centimètres », « 2200 kilos ».
- Le texte affiché à l'écran garde l'orthographe savante. Seul le texte envoyé à la voix change.

## Avant de coller des paroles dans le site ElevenLabs

Le garde-fou ne voit pas ce qui est collé à la main. Contrôler d’abord le fichier de paroles seules (pas la fiche, qui contient aussi des notes) :
`node studio/referentiel/prononciation/verif-voix.mjs --texte <fichier>`

## Limites

- La mesure est étalonnée sur les voix parlées. Sur une chanson, l'orchestre la fausse : seule l'oreille compte.
- Seuls les « -us » et les mesures sont couverts. Un « ch » dit « k » ou une syllabe avalée s'entendent, ils ne se mesurent pas ici.
- `dette` dans `mesures.json` : clips d'avant le garde-fou, rappelés à chaque contrôle. Ne jamais en ajouter pour un MP3 neuf.
