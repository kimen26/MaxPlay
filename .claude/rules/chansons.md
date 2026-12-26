---
paths:
  - "studio/chansons/**"
  - "site/sounds/music/chansons/**"
  - "site/musique.html"
  - ".claude/skills/ecrire-chanson/**"
---

# Chansons : prononciation (règle auto-chargée)

> Demande de Papa Yann, 2026-12-26. Mode d'emploi : [`studio/referentiel/prononciation/README.md`](../../studio/referentiel/prononciation/README.md).

- 🔒 Avant de payer ou de coller des paroles dans ElevenLabs : `node studio/referentiel/prononciation/verif-voix.mjs --texte <paroles>`.
  En français, un nom en « -us » s'écrit « -uce » pour la voix (Gallimimuce), jamais brut. Un nombre se dit « 1 mètre 80 ».
- 🔒 Avant de publier : Papa Yann écoute les noms de dinos de la chanson. Son avis se note avec `--ecoute`. Sans lui, `npm run check` bloque.
  Ne jamais noter une écoute qu'il n'a pas faite.
- La mesure automatique ne vaut rien sur une voix chantée : lui donner la liste des noms avec leur minute.
