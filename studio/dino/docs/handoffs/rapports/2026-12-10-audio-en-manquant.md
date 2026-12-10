# Audio EN manquant dans l'encyclopédie dino — inventaire du 2026-12-10

Méthode : comparaison de ce que `site/dev-dinos.html` (+ `site/js/gen/dinos-ui.js`, `dinos-audio-manifest.js`) demande
en mode anglais aux fichiers présents sous `site/audio/dinos/en/`, et du pack FR (630 fichiers) au pack EN.
Le brief HO-A02 et la TODO étaient périmés : tout le hors-fiche EN est déjà fait.

## Ce qui est DÉJÀ en MP3 anglais (la note de l'Espace parents est donc fausse)
- 13 récits du Voyage (`recit-*.mp3`) : présents, ledger `en-hors-fiche.json` à 150 entrées, simulation = 0 clip à générer.
- Dico : 100 racines reliées à un MP3, les 100 fichiers existent en EN.
- Menus (régimes, familles, époques, voyage, dico), 3 ères, 5 périodes, spéciaux Pangée/Extinction (a-d + recap).
- Fiches : 72 dinos sur 79 ont leurs 5 MP3 (nom, taille, régime, funfact, recap).

## Ce qui manque vraiment (retombe sur la voix du navigateur)
| # | Quoi | Détail | Caractères |
|---|---|---|---|
| 1 | Fiches EN de 7 dinos | afrovenator, arcovenator, caletodraco, deinocheirus, invictibellatrix, jobaria, tsintaosaurus : 4 blocs chacun (28 blocs, 7 recaps par concaténation à 0 crédit). Sans eux le bouton violet est masqué, et les blocs taille/régime/nom lisent le texte à la voix robot. | 10 078 |
| 2 | Patagotitan EN | script et MP3 disaient « Titanosaur » : script réaligné sur le canon FR (nom, étymologie « Patago », « mayorum » = famille Mayo), 3 blocs à refaire (nom, régime, funfact ; la taille est inchangée), recap refait. | 1 149 |
| 3 | Manifeste EN périmé | `noms/` EN contient 79 fichiers dont les 7 noms courts, mais le manifeste n'en listait que 72 : les 7 noms courts retombaient sur la voix robot. Simple régénération du manifeste, 0 crédit. | 0 |

Total à générer : 31 blocs, 11 227 caractères (plafond fixé : 45 000).

## Hors périmètre ou non utilisé (constaté, pas fait)
- `menu-ep-*.mp3` (8) et `periodes/pangee.mp3` existent en FR seulement : aucun code ne les appelle (aucune période `pangee` dans `DINO_PERIODES`). Rien à faire en EN.
- 19 racines du Dico n'ont aucun MP3 ni en FR ni en EN (voix robot dans les deux langues) : -venator, -bellatrix, -cheirus, -draco, afro-, amberina, Arc, Caleti, centro-, invicti-, Jobar, kosmo-, mirificus, penta-, richardsoni, scélido-, tiguidensis, toro-, Tsintao-. Parité FR respectée ; à traiter dans les deux langues d'un coup (reliquat).
- Les 10 autres langues et es-es/pt-br : non touchées.
