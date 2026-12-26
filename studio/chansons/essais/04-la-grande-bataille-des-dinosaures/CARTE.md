# La grande bataille des dinosaures : retouches

Chanson en ligne : `site/sounds/music/chansons/la-grande-bataille-des-dinosaures.mp3` (3:15). Paroles d'origine non versionnées.

| N° | Fichier | Quoi | Verdict |
|---|---|---|---|
| e01 | `e01-2026-12-26-s-final-giganotosaurus.mp3` | S final ajouté à « Giganotosaurus », 1 min 40 | validé par Papa Yann le 2026-12-26 (« super bien la chanson, ouais tu peux changer »), en ligne |

## Méthode e01 : greffer un S, sans payer de nouvelle chanson

1. L'image du son confirme l'oreille : au-dessus de 5 kHz, rien après « -ru » de Giganotosaurus, un S net après « Spinosaurus » 2,5 s plus loin.
2. On prend ce S (103,04 à 103,36 s), même voix, même mixage. On ne garde que l'aigu, au-dessus de 3,5 kHz : le S y vit, l'orchestre presque pas.
3. On le pose à 100,55 s, juste après la voyelle, un peu moins fort (0,85), avec un début et une fin en fondu.

`python _ajouter-s.py entree.wav sortie.wav 103.04 103.36 100.55 0.85`, puis encodage MP3 192k. 0 crédit ElevenLabs.
Marche pour une consonne sifflante qui manque et qui existe ailleurs dans la même chanson. Pas pour une voyelle fausse.
