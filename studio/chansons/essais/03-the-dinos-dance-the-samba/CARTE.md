# 03 — The Dinos Dance the Samba (version anglaise)

Thème : adaptation anglaise de `les-dinos-dansent-la-samba`, mêmes bêtes, mêmes dates. Paroles : [`paroles/the-dinos-dance-the-samba.md`](../../paroles/the-dinos-dance-the-samba.md).

| Essai | Date | Modèle | Durée | Verdict |
|---|---|---|---|---|
| e01 samba | 2026-12-10 | music_v2_5 | 4:00 | **non publiable** : refrain 2 chanté « a hundred thirty » au lieu de 150, refrain final « seventy » au lieu de 66 (deux transcriptions scribe_v1 et scribe_v2 concordent). Intro « Triassic, Jurassic… » non chantée (12 s d'instrumental). Vers Shonisaurus chanté deux fois, la première mal articulée. Le reste conforme (similarité 88 %). |

Coût e01 : environ 5 100 crédits (compteur 87 112 avant, 92 257 relu plus tard ; inclut 2 transcriptions de vérif). Le compteur se met à jour avec retard : le relire quelques minutes après.

## e02 — calque sur la musique française (2026-12-10)

Méthode : chanson française téléversée (`scripts/televerser.mjs`, song_id `nA05ScSSAHbVRb96a32n_upload`, plan extrait dans `fr-televersee.json` : 9 parties), puis anglais généré partie par partie, même durée, chaque partie conditionnée sur les 30 premières s de la partie française (limite API 30 s), force `high` (`scripts/construire-plan-calque.mjs` puis `scripts/composer-plan.mjs`). Styles : voix nette, sèche, devant ; interdits autotune, vocoder, réverb, lo-fi. song_id du résultat : `stDSplhIk7AvV7T3XZxN`.

| Essai | Verdict |
|---|---|
| e02 calque | Dates 230, 70, 66 justes (scribe_v1 et v2 concordent). **Refrain 2 raté** : « Way, way back 200, the stars of the show », date 150 absente ; la partie française y dure 22 s contre 28 s pour les autres, le vers anglais ne tient pas. Intro « Triassic, Jurassic… » toujours pas chantée (9,6 s d'instrumental). Silence de tête 0 ms (à remettre à 250 ms). Similarité 84 %. |

Coût téléversement + e02 : environ 9 700 crédits (compteur 92 257 puis 101 928).

Verdict 2026-12-12 : e02 acceptée par Papa Yann telle quelle, publiée dans la radio Musique (`site/sounds/music/chansons/the-dinos-dance-the-samba.mp3`, 250 ms de silence ajoutés, 128 kbps).
