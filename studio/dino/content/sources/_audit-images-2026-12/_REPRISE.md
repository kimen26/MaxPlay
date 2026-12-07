> **TERMINÉ le 2026-12-07.** Arbitrage complet (lots 1 à 5 + `arbitrage.main.tsv`), 128 images retirées (118 Grok, 10 Wikimedia), galeries régénérées, rapport `studio/dino/docs/handoffs/rapports/2026-12-06-revue-images-dino.html`. Les 221 images à refaire sont suivies dans `studio/dino/memory/TODO.md`. La suite de ce fichier est l'état de reprise d'époque.

# Reprise de la campagne — état au 2026-12-06 vers 4 h 40

Tâche de Papa Yann (2026-12-05 au soir, autonome, aucune question) : revoir CHAQUE image de
CHAQUE dino (79 dinos, 1 191 images : héros, scènes, combats, coloriage, bébé, sprite, tête,
ombre, trace, Grok, Wikimedia), double vérification par deux passes indépendantes, arbitrage
Opus en effort bas sur les désaccords, puis supprimer les images au style raté ou anciennes.
Délégation : relecteurs Sonnet (p1) et Haiku (p2). Protocole : `_PROTOCOLE.md`.

## Fait

- Matériel de revue construit dans le scratchpad de session
  `C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/audit/<id>/`
  (`dossier.json` + `planche-A..D.jpg` + `img/`). Si le scratchpad a disparu : le reconstruire
  avec `_outils/` dans cet ordre : `node dump.mjs <audit>/_fiches.json`, `python build.py`,
  `node svg.cjs <MaxPlay>/infra/mcp/node_modules/playwright` (Edge), `python planD.py`
  (les chemins sont écrits en dur au début de chaque script).
- Emblèmes de familles revus par l'orchestrateur : `verdicts/_familles.main.tsv` (2 à refaire).
- Passe p1 (Sonnet, 16 lots de 5) et passe p2 (Haiku, 8 lots de 10) lancées à 4 h 30 ;
  **toutes coupées vers 4 h 40 par la limite d'usage (retour à 9 h 20)**. Seul le lot 14 p1
  (liopleurodon, archelon, shonisaurus, patagotitan, centrosaurus) a fini proprement.
  Les autres ont laissé des TSV partiels : voir `verdicts/`. Un TSV peut être incomplet
  (agent coupé en cours d'écriture) : `_outils/consolide.py` compte les images manquantes.

## Reste à faire

1. Relancer les lots non finis (p1 et p2) avec `_outils/BRIEF-RELECTEUR.md`, en ne refaisant que
   les dinos sans TSV complet (vérifier avec `python _outils/consolide.py`, ligne « manque »).
2. `consolide.py` → `_a-arbitrer.tsv` ; un agent Opus en effort bas tranche chaque désaccord et
   écrit `arbitrage.tsv` (`id	fichier	verdict	motif	raison`).
3. Appliquer les `SUPPRIMER` confirmés : `git rm` du fichier, puis régénérer
   `gen-dinos-ui.cjs` (scènes lues sur le disque), `_gen-grok.cjs` (images Grok, liste filtrée),
   `gen-dinos-combats.mjs` (combats), et retirer à la main l'entrée de `site/js/dinos-images-local.js`
   (Wikimedia, sans générateur). `npm run check` + `check-dino-coherence.cjs` + capture 360 px.
4. Les `A_REFAIRE` restent en place : liste par dino dans le rapport et dans `memory/TODO.md`.
5. Rapport HTML local (règle machine : jamais d'Artifact) + traces mémoire + commit par chemins.

## Premiers constats sûrs (lot 14, plus l'œil de l'orchestrateur)

- Images Grok : ancienne génération, dessin grossier, souvent anatomie fausse (Centrosaure
  bipède à griffes, Albertosaure à l'échelle fausse) : candidates en bloc à la suppression.
- Héros du Carnotaure : faux (cornes et tête d'un autre animal, style ancien) : à refaire.
- Échelle Paris fausse : Shonisaurus (environ ×2), Centrosaure (environ ×3).
