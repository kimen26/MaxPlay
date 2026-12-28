# Les dinos dansent la samba : retouches

Chanson en ligne : `site/sounds/music/chansons/les-dinos-dansent-la-samba.mp3` (4:00). Paroles : [`paroles/les-dinos-dansent-la-samba.md`](../../paroles/les-dinos-dansent-la-samba.md).

| N° | Fichier | Quoi | Verdict |
|---|---|---|---|
| e01 | `e01-2026-12-26-dates-et-s-sans-credit.mp3` | dates des refrains 3 et 4 réparées, quatre S en trop après « dinos » adoucis | **refusé** par Papa Yann le 2026-12-28 : prononciation meilleure, mais coupures avant et après les dates, « ça saccade, pas fluide ». À faire rechanter. |
| e02 | `e02-2026-12-28-trois-phrases-rechantees.mp3` | trois phrases rechantées (1:33, 2:37, 3:34), S de « dinos » adoucis comme e01 | à écouter par Papa Yann |

## Fautes trouvées (retour de Papa Yann, 2026-12-26)

- Refrain 3, 2:37 : « soixante-dix millions d'années » mangé (la voix saute au vers suivant). Réparé dans e01.
- Refrain 4, 3:34 : « soixante-six millions d'années » avalé au milieu. Réparé dans e01.
- S prononcé à tort : 0:23 « dinos à naître », 0:44 et 1:41 « dinos dansent », 3:08 « dinos alors ». Adoucis dans e01.
- Couplet 1, 0:14 : « Cycas, prêles, grandes fougères » mal transcrite, mais Papa Yann : « y'a jamais eu de problème là-dessus ». Ne pas toucher.
- Couplet 2, 1:33 : « Des piques partout, plus encore » bouillie (« des piques partout par pagne et notamment »). Rechantée dans e02.

## Méthode e01, 0 crédit de génération

La chanson tient un tempo fixe : 100 temps par minute, refrains 1, 3 et 4 séparés de 110,4 s et 168,0 s.
On recopie donc « il y a … millions d'années » du refrain 1, bien chanté, à la même place dans les refrains 3 et 4,
et on glisse dedans « soixante-dix » ou « soixante-six » du refrain d'origine, un temps (0,6 s) plus tard.
Script : `_reparer.py`. Les deux lignes en bouillie n'existent nulle part ailleurs dans la chanson : il faut les faire rechanter (payant).

## Méthode e02 : faire rechanter la phrase seule

- La chanson française est toujours stockée chez ElevenLabs (song_id dans `../03-the-dinos-dance-the-samba/fr-televersee.json`) : pas de nouveau téléversement.
- On n'envoie pas toute la chanson : 12 s gardées, la phrase à rechanter (4,8 à 6,6 s, coupée sur un temps), 8 s gardées. Script `_rechanter.mjs`, 2 demandes à la fois au plus.
- Les dates sont calées sur la mélodie du refrain 1 (`high`) ; « piques partout » sans modèle (l'original est faux, le modèle le recopie).
- ElevenLabs rend la prise 25 ms en retard et 1,4 dB plus bas : `_assembler.py` corrige et raccorde dans les parties gardées.
- Une prise sur sept environ dit la mauvaise date : toujours transcrire. Vérifier aussi que la batterie ne s'arrête pas (prise C1 écartée).
