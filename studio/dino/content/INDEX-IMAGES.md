# 🖼️ INDEX IMAGES DINO — carte maîtresse

> **Le réflexe** : tu cherches une image dino (pour un mini-jeu, une fiche, Lunii, une idée) → ce fichier te dit **ce qui existe, où, comment c'est nommé, et comment en refaire**.
> Complétude par dino (qui a quoi) : [`../memory/_ETAT-DINOS.md`](../memory/_ETAT-DINOS.md) (généré, jamais à la main).
> Doctrine : les features ne lisent QUE `site/` (jamais `studio/`). Staging `_new-*` = local, gitignoré, jamais référencé par le code.

---

## 🔎 Je cherche… → va là

| Besoin | Collection | Chemin |
|---|---|---|
| **Sprite transparent ingame** (perso de jeu, carte, HUD) | sprites | `site/img/dinos/sprites/<Nom>_sprite.png` (entier profil) · `<Nom>_tete.png` (buste) |
| **Empreinte de pas** (jeu de piste « à qui est cette trace ? ») | traces | `site/img/dinos/traces/<Nom>_trace.png` (empreinte fossile réaliste, seulement les bêtes à trace vérifiée) |
| **Grande scène réaliste** (hero fiche, fond, illustration) | paleoart | `site/img/dinos/paleoart/<Nom>.jpg` (hero) + 5 scènes (voir nommage) |
| **Coloriage à imprimer** | paleoart | `site/img/dinos/paleoart/<Nom>_coloriage.webp` |
| **Silhouette / ombre chinoise** (vignette, quiz "qui est-ce ?") | ombres | `site/img/dinos/ombres/<Nom>_ombre.png` (noir sur transparent) |
| **Emblème famille / images conteuse** (fond noir, 16 gris) | lunii | `studio/dino/content/lunii/` (familles/ · voyage/ · `_sources-hd/`) |
| **Idées / matière brute** | staging | `site/img/dinos/_new-xxl/` (local) — tout ce qui a été généré, y compris non retenu |

**Convention `<Nom>`** : id dino Capitalisé = clé `png` de `site/js/dinos-data.js` sans extension (ex. `Tyrannosaurus`, `Smilodon`). Toujours résoudre depuis dinos-data.js, jamais deviner.

---

## 📦 Collections DÉPLOYÉES (`site/img/dinos/`, lues par le produit)

### paleoart/ — le cœur (fiche dino)
- **Contenu** : par dino, 7 assets : `<Nom>.jpg` (hero) · `_headshot` · `_manger` · `_ecosysteme` · `_paris` (échelle bus RATP) · `_funfact` (.jpg) · `_coloriage.webp`. Cas spécial : `Amargasaurus_hypo-epines.jpg` / `Amargasaurus_hypo-voile.jpg` (2 planches incertitude scientifique).
- **Consommé par** : `site/dev-dinos.html` (galerie fiche, pellicule, sections).
- **Régénérer** : skill `dino-paleoart` (ChatGPT projet Dinosaure via Brave ; Grok plan B). Batch série = `batch-dino-series.mjs` (5 scènes, table MORPHO en tête) · ciblé = `gpt-gen-dino.mjs`. Coloriage = `batch-dino-coloriage.mjs` → webp.
- **Règles** : MORPHO obligatoire pour dino que le modèle rate (leçons L-D-38..42) · échelle _paris chiffrée au ratio bus · zéro texte incrusté (sauf repère "1m") · validation visuelle avant rangement.

### ombres/ — silhouettes noires
- **Contenu** : `<Nom>_ombre.png`, noir plein sur fond transparent.
- **Consommé par** : vignettes rondes (grilles familles/régimes/chrono/dico, inversées blanc en CSS) + fallback hero.
- **Régénérer** : dérivées du paleoart (seuil + alpha). ⚠️ 3 zones silhouettes coexistent — STOP fusion, voir `assets/silhouettes/_STOP-3-ZONES.md`.

### sprites/ — détourés transparents ingame (2026-07-18)
- **Contenu** : top 15 dinos × 2 : `<Nom>_sprite.png` (entier profil) + `<Nom>_tete.png` (buste ¾). PNG alpha, max 800 px, quantizés.
- **Consommé par** : rien encore — réserve pour mini-jeux dino.
- **Régénérer** : générer sur **fond gris uni** (prompts sprite dans les scripts de scratch/skill) → détourer : `python studio/dino/content/scripts/images-grok/detoure_sprite.py <in> <out.png> [tol=45]` (flood-fill bords + color-key global + anti-alias). Museau/pelage très clair → baisser tol à ~26. Toujours valider sur damier.

### traces/ — empreintes fossiles (refaites 2026-12-17)
- **Contenu** : `<Nom>_trace.png` = empreinte fossile réaliste dans une dalle, vue de dessus, dessin original d'après les faits sourcés de `content/sources/_audit-images-2026-12/empreintes-fossiles.md`. Seulement les bêtes dont une trace est vérifiée : pas de fichier pour une bête sans trace (pictogrammes inventés retirés le 2026-12-26).
- **Consommé par** : rien encore — réserve pour un jeu « à qui est cette trace ? ».
- **Régénérer** : `.claude/skills/dino-images-lunii/scripts/batch-dino-trace.mjs <id>` (refuse un id sans trace vérifiée), puis 800 px, PNG 256 couleurs.

### bebes/ — bébé dans sa coquille (2026-09-25)
- **Contenu** : `<Nom>_bebe.webp`, le bébé de l'espèce qui vient d'éclore, chibi mais réaliste, signature juvénile reconnaissable (collerette + cornes naissantes du Tricératops…). Détouré, côté max 512 px.
- **Consommé par** : `site/js/nid-ui.js` (révélation d'éclosion + carte de gain ; repli sur `_tete` si absent). L'album garde la tête.
- **Régénérer** : `node .claude/skills/dino-images-lunii/scripts/batch-dino-bebe.mjs <ids>` (chat ChatGPT libre, table `BEBE` des signatures ; `--preview` pour voir le prompt) → brut dans `_new-bebes/`, livrable détouré par `studio/dino/content/scripts/images-grok/bebe_detoure.py` (rembg : le color-key trouait la coquille grise). Puis `npm run build`.
- **Hors table** : mammifères et reptiles marins vivipares (pas d'œuf) — arbitrage PY en attente (TODO `BEBES-VIVIPARES`).

### paleoart/ — scènes de combat (2026-09-26)
- **Contenu** : `<Nom>_ennemi.webp` (son pire ennemi) + `<Nom>_proie.webp` (sa meilleure proie) ou `<Nom>_rival.webp` (herbivore : rival de son espèce ou 2e prédateur). Plan très large, habitat et proportions vrais, livrées originales, zéro sang. 1448 px de large.
- **Vérité** : `content/sources/combats/combats.json` (qui affronte qui, même lieu/époque, mesures, livrées — préparé par dino-conseiller). Scènes manquantes = abandonnées après 4 essais refusés : voir `memory/TODO.md` § PALEO-COMBATS.
- **Consommé par** : galerie de la fiche (`dev-dinos.html`) via le manifeste généré `site/js/gen/dinos-combats.js` (`gen-dinos-combats.mjs`, dans `npm run build`) — seules les scènes rangées y entrent.
- **Régénérer** : `node .claude/skills/dino-images-lunii/scripts/batch-dino-combat.mjs <id> <ennemi|proie|rival> [--fix "…"] [--try n]` (projet ChatGPT Dinosaure) → brut dans `_new-combats/` → vérification visuelle 8 critères (espèces, rapport de taille mesuré, décor d'époque, chaque animal ≤ 40 % du cadre, livrées, zéro sang/texte, zéro artefact) → `python .claude/skills/dino-images-lunii/scripts/range-combat.py <png> <Nom> <type>` → `npm run build`.

### grok/ + wiki/ — retirés
- grok/ n'existe plus. wiki/ (photos Wikimedia Commons) supprimé le 2026-12-26 avec `site/js/dinos-images-local.js` : la galerie d'une fiche ne montre que nos images (Papa Yann : « on supprime tout ce qui n'était pas à nous »).
- **Statut** : gelées — on n'ajoute plus, le paleoart a pris le relais.

---

## 🏭 Collections AUTORING (`studio/dino/content/`, non déployées)

| Collection | Rôle | Pointeur |
|---|---|---|
| `lunii/` | Emblèmes familles + images voyage pour la conteuse (fond noir natif, BMP 16 gris in fine) | [`lunii/INDEX.md`](lunii/INDEX.md) · skill `dino-images-lunii` |
| `assets/silhouettes/` | Silhouettes côté autoring | [`assets/silhouettes/_INDEX.md`](assets/silhouettes/_INDEX.md) (⚠️ `_STOP-3-ZONES.md`) |
| `sources/images/` | Sources/notes images · `refs-echelle/` (photos réf. enfant vs dino) · `_paleoart-prod-notes/` (tracker prod) | dossier |
| `sources/megafaune/_refs-visuelles/` | ~30 réfs visuelles mégafaune Cénozoïque (mammouth, smilodon…) — matière prompts/fact-check | dossier |
| `scripts/images-grok/` | Outils : `detoure_sprite.py`, scripts Grok | dossier |

---

## 🗃️ STAGING local (gitignoré, jamais référencé par le code)

Dossiers `_new-xxl/`, `_new-sprites/`, `_new-headshots/`, `_new-ombre/`, `_new-coloriage/`, `_new-traces/`.
**Cycle (règle durcie 2026-07-19)** : générer → juger visuellement → convertir/ranger dans la collection PROD → **VIDER le staging aussitôt** (comme une inbox — pas un entrepôt). Flush intégral effectué 2026-07-19 après vérification 100 % de contrepartie prod ; seule variante sans contrepartie préservée : `studio/dino/content/sources/images/variantes-non-retenues/Ichthyosaurus_paris-plongeur.png`.

---

---

_Créé 2026-07-18 (session sprites). Toute nouvelle collection d'images → ajouter une section ici + pointer depuis `content/INDEX.md`. Counts par dino : voir `_ETAT-DINOS.md` (généré) — pas de chiffres en dur ici (DEC-GED-001)._
