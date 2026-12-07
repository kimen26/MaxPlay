# Protocole — revue exhaustive des images dino, décembre 2026

Demande de Papa Yann (2026-12-05) : passer **chaque animal et chaque image** au crible
(héros, gros plans, scènes, repas, époque, échelle, adversaires, bébés, sprites, têtes,
ombres, traces, images Grok, images Wikimedia), vérifier que l'image ressemble bien à
l'animal présenté, et **supprimer les images au style raté ou les anciennes versions
grossièrement dessinées**.

Suite de la campagne de septembre (`../_audit-images-2026-09/_PROTOCOLE.md`, motifs repris).

## Matériel par dino (préparé hors dépôt, dans le scratchpad de session)

`<audit>/<id>/dossier.json` : fiche complète (mesures, époque, région, régime, proies,
fait, signature morphologique manuelle, fiche Grokipedia, livrée, habitat, scènes de combat
prévues avec l'adversaire et le rapport de taille) + liste des images avec leur aperçu JPG.
`<audit>/<id>/planche-A.jpg` (héros + 5 scènes), `planche-B.jpg` (combats, hypothèses,
coloriage), `planche-C.jpg` (bébé, sprite, tête, ombre, trace), `planche-D.jpg` (Grok, Wikimedia).
Chaque image existe aussi seule en grand dans `<audit>/<id>/img/`.

## Verdicts (un par image)

| Verdict | Quand | Effet |
|---|---|---|
| `OK` | conforme, ou doute | rien |
| `SUPPRIMER` | image de galerie (Grok, Wikimedia, scène, combat, hypothèse) au style raté ou ancien (dessin grossier, rendu « clip-art », IA vieille génération), OU fausse au point de tromper l'enfant, ET dont l'absence ne casse rien | fichier retiré du site, galerie régénérée |
| `A_REFAIRE` | image fausse ou ratée mais **indispensable** (héros, gros plan, coloriage, bébé, sprite, tête, ombre, trace) ou scène qu'il vaut mieux remplacer que perdre | listée pour régénération, gardée en attendant |

Motifs : `MORPHO` (anatomie fausse pour CE dino) · `IDENTITE` (c'est un autre animal ou un
générique) · `STYLE` (dessin grossier, ancienne génération, style qui jure avec le reste) ·
`ECHELLE` (rapport de taille faux de plus de 10 % : enfant = 1 m, bus = 12 m, adversaire) ·
`ENVIRONNEMENT` (décor faux pour l'époque ou la région : neige, herbe moderne, forêt pour un
désert) · `CONTENU` (la scène ne fait pas son travail : repas sans nourriture, savais-tu qui
n'illustre pas le fait, combat où l'animal est un point, adversaire faux) · `CLONE` (même
pose et même cadrage qu'une autre image du même dino) · `TECHNIQUE` (texte incrusté,
filigrane, membre en trop, fusion, flou, tronqué) · `VIOLENCE` (sang, agonie).

## Règles de jugement

- On juge contre `dossier.json`, jamais de mémoire. La signature morphologique et la fiche
  Grokipedia font foi.
- Défaut nommé et localisé seulement (« corne nasale absente », « enfant à hauteur de genou
  alors qu'il devrait arriver à l'épaule »). Banal mais juste = `OK`.
- Images Wikimedia : reconstitutions scientifiques réelles. On ne les supprime que si elles
  sont datées au point d'être fausses (Iguanodon à corne sur le nez, queue traînante,
  théropode dressé en kangourou), illisibles pour un enfant, ou en doublon pur.
- Images Grok : ancienne génération. On juge le style face aux images paléoart actuelles ;
  dessin grossier ou anatomie approximative = `SUPPRIMER STYLE`.
- Coloriage : trait noir sur blanc ; recalé si gris, aplats noirs, ou sujet faux.
- Ombre : silhouette reconnaissable de CE dino (cornes, voile, crête) ; sinon `A_REFAIRE`.
- Sprite et tête : découpe propre, pas d'enfant ou de décor résiduel, animal juste.

## Sortie

`verdicts/<id>.<passe>.tsv`, sans en-tête, une ligne par image :

```
<dossier/fichier>	<OK|SUPPRIMER|A_REFAIRE>	<motif ou ->	<ce qu'on voit, et le défaut localisé>
```

Passe `p1` = Sonnet, passe `p2` = Haiku, indépendantes. Désaccord sur un verdict non-OK →
arbitrage Opus (`arbitrage.tsv`). Seuls les `SUPPRIMER` confirmés par deux voix (deux
passes d'accord, ou arbitre) sont appliqués.
