---
paths:
  - "studio/chansons/**"
  - "site/sounds/music/chansons/**"
  - "site/musique.html"
---

# Chansons : prononciation (règle auto-chargée)

> Demande de Papa Yann, 2026-12-26. Mode d'emploi : [`studio/referentiel/prononciation/README.md`](../../studio/referentiel/prononciation/README.md).

- 🔒 Avant de payer ou de coller des paroles dans ElevenLabs : `node studio/referentiel/prononciation/verif-voix.mjs --texte <paroles>`.
  En français, un nom en « -us » s'écrit « -uce » pour la voix (Gallimimuce), jamais brut. Un nombre se dit « 1 mètre 80 ».
- 🔒 Avant de publier : Papa Yann écoute les noms de dinos de la chanson. Son avis se note avec `--ecoute`. Sans lui, `npm run check` bloque.
  Ne jamais noter une écoute qu'il n'a pas faite.
- La mesure automatique ne vaut rien sur une voix chantée : lui donner la liste des noms avec leur minute.
- Réparer sans payer : seulement une consonne (S ajouté ou baissé). Recoller des mots entiers pris ailleurs dans la chanson déplace aussi la musique :
  ça saccade, et la transcription automatique ne le voit pas (samba, 2026-12-28). Une phrase fausse se fait rechanter.
