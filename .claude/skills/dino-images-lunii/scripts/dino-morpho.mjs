// Matière morphologique partagée des batchs paléoart (série 5 scènes, combats).
// Extrait de batch-dino-series.mjs le 2026-09-25 pour que les scènes de combat
// réutilisent exactement les mêmes signatures et fiches, sans copie.
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const ROOT = 'c:/ProjetsPerso/Claude_Projects/MaxPlay';
const FIELDS = ROOT + '/.claude/skills/dino-images-lunii/scripts/dino-fields.mjs';
const FICHES = ROOT + '/studio/dino/content/sources/fiches/_FICHES-DINOS-GROKIPEDIA.md';
const fichesTxt = existsSync(FICHES) ? readFileSync(FICHES, 'utf8') : '';

// Signatures morphologiques MANUELLES pour les dinos sans fiche Grokipedia (marins + ajouts récents).
// Silhouette/proportions RECONNAISSABLES — c'est ce qui doit absolument apparaître.
const MORPHO = {
  // Formulé en POSITIF uniquement (jamais "pas / sans"). Chiffres quand connus.
  // Théropodes/ornithischiens SANS fiche Grokipedia captée (2026-07-05) : ajoutés suite audit visuel
  // (silhouettes génériques → mauvaise espèce). Le trait UNIQUE est martelé en tête.
  ceratosaurus: "grand théropode carnivore bipède d'environ 6 m marchant sur 2 pattes arrière, UNE corne osseuse dressée sur le museau au-dessus des narines (son trait unique), deux petites crêtes au-dessus des yeux, rangée d'ostéodermes le long du dos, longue queue épaisse, petits bras à quatre doigts, gueule garnie de dents de carnivore",
  gallimimus: "dinosaure coureur qui ressemble à une grande AUTRUCHE (un ornithomimosaure), environ 6 m de long, corps élancé et léger. TÊTE (crucial) : TRÈS PETITE tête au bout d'un très long cou mince, avec un BEC corné pointu SANS AUCUNE DENT, comme un bec d'oiseau ou d'autruche. CE N'EST PAS un carnivore : PAS de grosse tête, PAS de gueule pleine de dents, PAS de crête. Longues pattes fines de coureur bipède, petites mains à 3 doigts fins, longue queue raide tenue à l'horizontale pour l'équilibre, corps couvert d'un duvet de plumes léger",
  amargasaurus: "petit sauropode quadrupède d'environ 10 m au long cou horizontal, avec sur le COU une double rangée de TRÈS LONGUES épines dressées, son trait unique et spectaculaire. TAILLE DES ÉPINES (crucial) : les plus longues atteignent 60 cm, soit environ le tiers à la moitié de la hauteur du cou — ce sont de grandes lances dressées bien visibles, PAS de petites pointes ; comme une haute double crinière de piques. À chaque vertèbre l'épine est fourchue en DEUX pointes appariées de MÊME hauteur formant un V serré ; les DEUX rangées sont très RAPPROCHÉES, presque collées (surtout pas une longue rangée et une courte écartées). Les épines sont LES PLUS HAUTES au MILIEU DU COU, puis décroissent vers les épaules et s'arrêtent au début du dos ; tout le reste du dos, les hanches et la longue queue effilée sont LISSES, sans aucune épine. Structure gainée de peau à la base avec les longues pointes cornées qui dépassent (ni os nu isolé, ni voile molle). Petite tête, corps porté par 4 pattes-colonnes",
  pachycephalosaurus: "dinosaure herbivore bipède d'environ 4,5 m marchant sur 2 pattes arrière, ÉNORME dôme osseux bombé et lisse au sommet du crâne (jusqu'à 22 cm d'os épais, son trait unique, comme un casque), museau court bordé de petits noeuds et pointes osseuses, longue queue raide tenue à l'horizontale, petits bras",
  carcharodontosaurus: "gigantesque théropode carnivore bipède d'environ 13 m marchant sur 2 pattes arrière, immense crâne allongé garni de longues dents plates tranchantes en lame de couteau (comme un requin), museau puissant, petits bras à trois doigts, longue queue musclée pour l'équilibre, silhouette de super-prédateur massif",
  quetzalcoatlus: "immense reptile volant (ptérosaure) haut comme une girafe (~5 m debout), très long cou, longue tête étroite avec un grand bec pointu sans dents, petite crête basse. Au sol il marche à QUATRE PATTES comme une chauve-souris géante repliée : les ailes se plient et les grands doigts servent d'appui devant, les deux pattes arrière sont de vraies pattes solides. Les ailes sont de grandes membranes de peau tendues entre le corps et un unique 4e doigt très allongé, repliées le long du corps quand il marche. Le dos est lisse et musclé (une simple échine), sans aucune nageoire ni voile. Corps couvert d'un duvet fin (pycnofibres)",
  hatzegopteryx: "grand reptile volant (ptérosaure azhdarchidé) d'environ 3 m debout, 10 m d'envergure ailes déployées. Sa signature : un cou COURT, ÉPAIS et très musclé (tout le contraire du cou fin et allongé du Quetzalcoatlus) et une tête énorme et massive au grand bec pointu sans dents. Au sol il marche à QUATRE PATTES : les ailes se replient et les grands doigts servent d'appui devant, les deux pattes arrière sont de vraies pattes solides. Les ailes sont de grandes membranes de peau tendues entre le corps et un unique 4e doigt très allongé. Queue très courte. Corps couvert d'un duvet fin (pycnofibres)",
  saurolophus: "hadrosaure (dinosaure à bec de canard) d'environ 9 m de long et 3 m de haut, herbivore, quadrupède au repos et bipède quand il se dresse. SA SIGNATURE, LE PROFIL DU CRÂNE (le point le plus important de l'image, à rendre net et lisible) : vu de profil, la ligne du dessus de la tête forme UNE SEULE PENTE DROITE ET CONTINUE qui part du bout du bec, remonte tout le long du museau et se PROLONGE au-delà de l'arrière du crâne en une POINTE d'OS PLEIN dirigée vers l'ARRIÈRE ET VERS LE HAUT, inclinée à environ 45 degrés vers le ciel. Cette pointe fait partie du crâne lui-même, taillée dans la même masse d'os que le museau : sa base est LARGE et SOUDÉE au crâne juste derrière l'œil, dans la continuité directe de la pente du front, et elle s'affine régulièrement jusqu'à son extrémité. Elle est TRIANGULAIRE, ÉTROITE, pleine et solide. LONGUEUR (à respecter précisément) : elle est COURTE — nettement plus courte que le museau, environ le tiers de la longueur museau-plus-crâne ; de profil, son extrémité arrive à peine plus haut que le sommet du dos, et le museau reste de loin la partie la plus longue de la tête. La tête entière ressemble ainsi à un coin, une pointe de flèche trapue qui monte vers l'arrière. Le sommet du crâne reste LISSE et OSSEUX, de la même couleur que la tête. Museau long et large terminé par un bec plat de canard pour brouter, batterie de dents en rangées à l'arrière des joues, corps robuste, dos porté par une échine haute, longue queue épaisse et musclée tenue à l'horizontale, pattes arrière puissantes à 3 doigts à sabots, mains à sabots pour l'appui au sol, peau couverte d'écailles fines en galets",
  utahraptor: "grand droméosaure (raptor) bipède d'environ 6 m couvert de PLUMES sur tout le corps, longues plumes formant des ailes aux bras et un panache à la queue, une immense griffe recourbée en faucille rétractée sur chaque pied (son arme), tête d'oiseau de proie garnie de dents, cou souple, corps agile et athlétique",
  ophthalmosaurus: "corps fuselé de dauphin d'environ 6 m, yeux énormes d'environ 23 cm (les plus grands proportionnellement du règne animal), museau court et fin, grande nageoire dorsale triangulaire, queue verticale en croissant",
  liopleurodon: "pliosaure trapu et massif d'environ 6-7 m, tête énorme représentant près d'un cinquième du corps avec de longues mâchoires puissantes, cou court et épais, 4 grandes nageoires propulsives",
  archelon: "tortue marine géante d'environ 4 m de long et 4,9 m d'envergure de nageoires, large carapace bombée recouverte de peau coriace, immenses nageoires antérieures en forme d'aile, tête puissante à bec crochu",
  shonisaurus: "ichtyosaure géant d'environ 15 m au corps massif et allongé de baleine, long museau étroit, 4 longues nageoires fines, silhouette élancée",
  patagotitan: "titanosaure colossal d'environ 37 m, très long cou et très longue queue, corps massif porté par 4 pattes-piliers énormes, petite tête, l'un des plus gros animaux terrestres de tous les temps",
  centrosaurus: "cératopsien trapu d'environ 5,5 m à une seule grande corne nasale recourbée, collerette osseuse bordée de crochets recourbés, bec de perroquet, 4 pattes robustes",
  ichthyosaurus: "reptile marin en forme de dauphin d'environ 2 à 4 m, museau long et fin garni de petites dents, grands yeux, nageoire dorsale triangulaire, queue verticale en croissant",
  // Mégafaune Cénozoïque (2026-07-04) : pas de fiche Grokipedia dédiée, signatures manuelles fact-checkées.
  mammuthus: "mammouth laineux massif d'environ 5,5 m, 2 longues défenses très recourbées vers le haut et se croisant, corps entièrement couvert d'une épaisse fourrure brune-rousse hirsute, grosse bosse de graisse au sommet du crâne et entre les épaules, petites oreilles",
  smilodon: "félin trapu et musclé d'environ 1,75 m de long et 1 m au garrot (un enfant d'1 m lui arrive au sommet du dos), 2 immenses canines supérieures recourbées en forme de sabre dépassant largement de la mâchoire même fermée (bien visibles), pattes avant très puissantes, queue courte, silhouette basse et massive. ROBE : fauve uni ou légèrement tachetée (comme un lion ou un puma), surtout PAS de rayures de tigre — ce n'était pas un tigre",
  megatherium: "paresseux terrestre géant d'environ 6 m capable de se dresser debout sur ses pattes arrière en s'appuyant sur sa queue épaisse, immenses griffes recourbées aux pattes avant, corps massif couvert de poils rêches, petite tête allongée",
  paraceratherium: "rhinocéros géant SANS corne d'environ 7-8 m, très long cou vertical rappelant une girafe, tête allongée et fine, pattes-piliers très hautes et massives, peau épaisse sans poil dense",
  glyptodon: "carapace osseuse arrondie massive couvrant tout le dos (comme un dôme rigide), tête basse casquée d'os, pattes courtes et trapues, queue courte entourée d'anneaux osseux qui s'amincit en pointe arrondie, SANS massue ni boule ni piques au bout (la massue à piques est celle de Doedicurus, un autre animal)",
  aenocyon: "loup robuste et trapu d'environ 1,7 m, tête large et massive avec mâchoires puissantes, pattes plus courtes et épaisses qu'un loup moderne, épaisse fourrure",
  coelodonta: "rhinocéros massif d'environ 3,5 m entièrement couvert d'une épaisse fourrure brune-rousse, longue corne frontale aplatie et recourbée vers l'arrière (comme un sabre), corne nasale secondaire plus petite, corps trapu",
  titanis: "grand oiseau coureur d'environ 1,9 m de haut, ailes minuscules inutilisables réduites à des moignons, bec massif et crochu très haut, très longues pattes musclées de coureur, plumage dense",
  edmontonia: "corps bas et trapu d'environ 6,6 m couvert de plaques osseuses ovales sur le dos, grandes épines sur les épaules et les côtés du cou dont la POINTE est tournée vers la TÊTE : base épaisse plantée sur l'épaule, pointe fine dirigée vers l'avant le long du cou, comme des cornes de taureau qui s'avancent vers le museau (jamais vers la queue ni dressées vers l'arrière), tête triangulaire basse, queue FINE et effilée qui se termine en pointe SANS aucune boule ni massue au bout (contrairement à l'Ankylosaure)",
  pentaceratops: "grand cératopsien quadrupède d'environ 6 m avec une TÊTE ÉNORME (crâne jusqu'à 2,3 m, parmi les plus grandes têtes de tous les animaux terrestres). CINQ cornes, son trait unique (d'où son nom) : DEUX grandes cornes frontales longues recourbées vers l'avant au-dessus des yeux (plus d'1 m) + UNE corne nasale courte sur le museau + DEUX petites cornes pointues sur les JOUES (une de chaque côté, sous les yeux, à bien montrer). Immense collerette osseuse rectangulaire dressée derrière le crâne avec deux grandes fenêtres et des pointes triangulaires sur tout le bord. Bec crochu de perroquet, corps trapu, 4 pattes robustes",
  // Vague 2026-07-25 : 3 dinosaures + 4 synapsides du Permien (famille « Avant les dinosaures »).
  // Pas de fiche Grokipedia captée → signatures manuelles fact-checkées (Grokipedia + Wikipedia).
  minmi: "petit dinosaure herbivore BLINDÉ quadrupède d'environ 3 m, corps bas et large porté près du sol, dos couvert d'un pavage de plaques osseuses (ostéodermes) et VENTRE également protégé par de petites plaques osseuses (son trait unique), pattes nettement plus LONGUES et élancées que celles des autres dinosaures à armure, ce qui lui donne une allure de coureur, queue longue et souple se terminant en pointe fine. Tête petite tenue basse, montrée sobrement et de loin",
  scutellosaurus: "tout petit dinosaure herbivore BIPÈDE d'environ 1,2 m, à peine plus gros qu'un gros chat, silhouette légère et agile courant sur deux pattes arrière fines, plus de 300 minuscules plaques osseuses en mosaïque parsemant le dos, les flancs et la queue (une armure très légère), TRÈS LONGUE queue fine tenue à l'horizontale servant de balancier et représentant plus de la moitié de la longueur totale, petite tête basse à museau court, bras courts",
  // Ajouté 2026-09-03 (71e dino). Anatomie vérifiée : Norman 2020, Zoological Journal
  // of the Linnean Society, « the dermal skeleton » — 3 rangées d'ostéodermes de chaque
  // côté du torse, AUCUNE rangée médiane sur le dos (c'est ce qui le distingue du
  // Stégosaure), 4 rangées autour de la queue, mosaïque de petits ostéodermes entre les
  // gros, et deux petites cornes à l'arrière du crâne.
  scelidosaurus: "dinosaure herbivore BLINDÉ quadrupède d'environ 4 m de long et 1,2 m de haut, corps bas et trapu porté par quatre pattes solides, les pattes arrière un peu plus longues que celles de devant. SON ARMURE (le trait à rendre le plus lisible) : des centaines de petites plaques osseuses (ostéodermes) plantées dans la peau et alignées en RANGÉES HORIZONTALES régulières qui courent du cou jusqu'au bout de la queue, trois rangées de chaque côté du torse le long du dos et des flancs, quatre rangées autour de la queue, et entre les grosses plaques une mosaïque de plaques minuscules qui rend la peau épaisse et souple comme un cuir clouté. Le dessus du dos reste ARRONDI et régulier, l'armure est faite de petits boutons osseux alignés à plat sur la peau. Deux petites cornes osseuses pointent à l'arrière du crâne, derrière les yeux. Tête petite et allongée tenue BASSE près du sol, museau étroit terminé par un bec corné pour brouter les plantes basses, petites dents en feuille. Longue queue épaisse à la base qui s'effile en pointe, tenue au-dessus du sol. Pattes courtes à quatre doigts à sabots",
  maiasaura: "grand dinosaure herbivore à BEC DE CANARD (hadrosaure) d'environ 9 m, large bec plat et corné à l'avant du museau, petite crête osseuse basse et solide en forme de barre juste devant les yeux (une simple bosse compacte), corps massif au dos arqué, marchant à quatre pattes et capable de se redresser sur les deux pattes arrière, longue queue épaisse tenue à l'horizontale",
  edaphosaurus: "reptile-mammalien herbivore quadrupède d'environ 3 m, GRANDE VOILE dressée sur tout le dos tendue entre de longues épines verticales, et sur ces épines de petites BARRES TRANSVERSALES en travers, comme les traverses d'une échelle (son trait unique, qui le distingue du Dimétrodon), tête PETITE et courte, disproportionnée par rapport au corps, corps trapu en tonneau, pattes écartées sur les côtés à la façon d'un lézard, queue épaisse",
  gorgonops: "prédateur préhistorique quadrupède d'environ 1,8 m à l'allure de gros chien massif, deux immenses CANINES supérieures recourbées en sabre dépassant de la mâchoire même fermée (son arme), crâne long et massif à museau puissant, pattes tenues plus DROITES SOUS le corps que celles d'un lézard (posture redressée, presque mammalienne), peau nue et lisse, queue courte et fine",
  lystrosaurus: "petit animal préhistorique herbivore quadrupède trapu d'environ 70 cm, allure de gros cochon râblé, museau LARGE et APLATI terminé par un BEC CORNÉ sans dents comme celui d'une tortue, deux petites DÉFENSES pointant vers le bas de part et d'autre du bec (son trait unique), corps en tonneau, pattes courtes et robustes écartées, queue très courte",
  // Vague 2026-11-08 : 5 dinosaures (fact-check studio/dino/content/sources/fiches/_FACTCHECK-vague-2026-11.md).
  // Fossiles souvent très partiels : la silhouette suit les cousins, aucun ornement non attesté n'est décrit.
  jobaria: "grand dinosaure herbivore à long cou (sauropode) d'environ 17 m de long et 4,5 m de haut, quadrupède sur quatre pattes-colonnes, pattes AVANT presque aussi longues que les pattes arrière donc dos presque HORIZONTAL (son allure), COU RELATIVEMENT COURT ET ÉPAIS pour un sauropode, tenu en oblique vers l'avant, tête haute et cubique au museau court avec narines placées haut, dents en forme de cuillère, queue épaisse de longueur moyenne, peau couverte de petites écailles en galets. Silhouette d'un sauropode ancien, trapu et massif, à la peau lisse",
  afrovenator: "théropode carnivore bipède d'environ 7 m de long et 1,9 m à la hanche, silhouette ÉLANCÉE et légère de coureur, BRAS LONGS ET FORTS pour un grand carnivore, mains à TROIS doigts aux grandes griffes recourbées (son trait), longues pattes arrière fines, crâne long et étroit de 80 cm avec une rangée de dents en lame dentelées, PROFIL DU CRÂNE LISSE ET BAS de bout en bout, comme celui d'un varan, peau écailleuse, longue queue tenue à l'horizontale",
  arcovenator: "théropode carnivore bipède (abélisauridé) d'environ 5 m de long et 1,6 m de haut, cousin du Carnotaure, crâne court, haut et massif au MUSEAU COURT ET ARRONDI, petit BOURRELET OSSEUX RUGUEUX au-dessus de chaque œil et petite coupole basse sur le dessus du crâne (ses seuls reliefs, discrets ; le reste du crâne et la nuque sont lisses et écailleux), cou épais et musclé, BRAS MINUSCULES, pattes arrière puissantes, longue queue épaisse, peau couverte d'écailles en mosaïque",
  caletodraco: "théropode carnivore bipède (abélisauridé) d'environ 6 m de long et 1,9 m de haut, cousin du Carnotaure, silhouette d'abélisaure classique : crâne court et haut au MUSEAU COURT, PROFIL DE TÊTE LISSE ET ARRONDI de bout en bout, comme celui d'un crocodile, nuque lisse et écailleuse, cou épais, BRAS MINUSCULES, HANCHES LARGES ET PUISSANTES, pattes arrière fortes, longue queue épaisse, peau couverte d'écailles en mosaïque. Animal terrestre qui vit sur la côte d'une île au climat chaud",
  invictibellatrix: "petit théropode carnivore bipède (mégaraptor) d'environ 3,5 m de long et 1,5 m de haut, corps ÉLANCÉ et léger de coureur, LONGS BRAS terminés par de TRÈS GRANDES GRIFFES recourbées sur les deux premiers doigts (signature de la famille des mégaraptors), tête allongée et basse au museau étroit garni de petites dents, longues pattes fines, longue queue fine tenue à l'horizontale, corps couvert d'un duvet de plumes courtes",
  deinocheirus: "très grand ornithomimosaure BIPÈDE d'environ 11 m de long et 3,5 m à la hanche, corps lourd et massif (6 tonnes), PAS une autruche fine. SIGNATURES (crucial) : 1) BRAS IMMENSES de 2,4 m, pendant presque jusqu'au sol, terminés par 3 GRANDES GRIFFES ÉMOUSSÉES ; 2) une HAUTE RANGÉE D'ÉPINES DORSALES qui forme une VOILE ou une BOSSE au milieu du dos ; 3) TÊTE LONGUE (1 m) et basse, SANS AUCUNE DENT, terminée par un BEC LARGE ET PLAT COMME UN BEC DE CANARD ; 4) pattes arrière épaisses aux pieds larges à griffes arrondies comme des sabots. Cou en S modéré, queue courte qui se termine en pointe, corps couvert d'un plumage court",
  tsintaosaurus: "dinosaure à bec de canard (hadrosaure lambéosauriné) d'environ 8,5 m de long et 3 m à la hanche, corps massif d'herbivore, se tient le plus souvent à QUATRE PATTES. CRÊTE (crucial) : une GRANDE CRÊTE HAUTE ET ARRONDIE, en forme de lobe, qui naît au BOUT DU MUSEAU et monte bien au-dessus de la tête en s'inclinant un peu vers l'arrière, plus haute que le crâne lui-même. CE N'EST PAS une corne fine de licorne, PAS une crête tubulaire comme le Parasaurolophus. Large bec de canard aplati à l'avant, longue queue épaisse aplatie sur les côtés, pattes avant plus courtes que les pattes arrière, peau écailleuse. COULEURS NATURELLES et sobres, comme un animal sauvage : la crête est faite de la MÊME PEAU que la tête, dans les mêmes tons brun, ocre ou olive, à peine plus contrastée ; JAMAIS rouge vif, jamais fluo, jamais une couleur unie qui ressort comme un objet posé sur la tête",
  kosmoceratops: "cératopsien (dinosaure à cornes), tête massive à bec de perroquet pointu. ANATOMIE D'APRÈS LE VRAI CRÂNE FOSSILE : LA COLLERETTE part derrière les yeux et monte en pente douce vers l'arrière, à peu près aussi longue que la face, deux fois plus large que haute, surface pleine. SUR SON BORD DU HAUT, ET LÀ SEULEMENT, DIX CROCHETS larges et aplatis comme des mèches de corne : HUIT recourbés vers l'avant et vers le bas, qui retombent sur le haut de la collerette, serrés côte à côte comme une frange de mèches ; un crochet à chaque coin, plus long, recourbé vers le côté et vers le bas. Les côtés de la collerette portent seulement une rangée de petites dents triangulaires basses. DEUX CORNES AU-DESSUS DES YEUX, de longueur moyenne, qui partent franchement VERS LES CÔTÉS puis se relèvent un peu, pointes fines. Sur le nez, une corne plate en lame, dressée, de hauteur moyenne, placée en arrière des narines. DEUX petites cornes de joue triangulaires sous les yeux, pointées vers le bas et l'extérieur ; corps de cératopsien QUADRUPÈDE d'environ 4,5 m de long et 1,5 m de haut, trapu, 4 pattes robustes, queue courte",
  // Maxakalisaurus (2026-12-12) : squelette partiel (cou, dos, queue, pattes avant, bout de mâchoire),
  // CRÂNE COMPLET INCONNU : la tête suit les titanosaures cousins, aucun ornement inventé.
  // Fact-check : studio/dino/content/sources/fiches/_FACTCHECK-maxakalisaurus-2026-12-12.md
  maxakalisaurus: "titanosaure (sauropode) de TAILLE MOYENNE, d'environ 12,5 m de long et 3,2 m de haut à l'épaule, bien plus petit que les géants de 30 m : quadrupède sur QUATRE PATTES-COLONNES épaisses, COU LONG tenu en oblique vers le haut, QUEUE LONGUE qui s'effile en fouet, corps en tonneau. TÊTE PETITE, simple et lisse, proportionnée comme celle des titanosaures cousins (le crâne complet est inconnu). DENTS (son trait unique, à montrer en gros plan) : petites dents cylindriques en forme de chevilles, RAYÉES de fines crêtes dans le sens de la hauteur. Dos lisse, peau couverte de fines écailles en mosaïque",
  // Retour Papa Yann 2026-11-15 : aucune image ne montrait la crête molle. Attestée par la
  // « momie » d'E. regalis décrite par Bell et al. 2014 (Current Biology) : crête de chair,
  // sans os, comme celle d'un coq. Un seul spécimen la montre ; on la dessine discrète.
  edmontosaurus: "très grand dinosaure herbivore à BEC DE CANARD (hadrosaure) d'environ 12 m de long et 3,5 m à la hanche, long museau plat et large terminé par un bec de canard, AUCUNE crête osseuse. SIGNATURE (crucial) : une PETITE CRÊTE MOLLE DE CHAIR posée sur le DESSUS DU CRÂNE, au-dessus et un peu en arrière des yeux, BASSE, plate et ondulée comme la crête d'un coq, de la même peau que la tête, un peu plus foncée ou rosée ; elle est molle et discrète, ce n'est NI un casque, NI un tube, NI une corne. Corps massif, marche à quatre pattes ou se redresse sur deux, longue queue épaisse et raide tenue à l'horizontale, peau couverte de fines écailles polygonales, couleurs naturelles brun-gris",
  // Retour Papa Yann 2026-11-30 : sans signature, le gros plan lui donnait un long cou dressé de
  // sauropode et les scènes un stégosaure générique, toujours de profil.
  kentrosaurus: "stégosaure (dinosaure à plaques et à piques) d'environ 4,5 m de long, quadrupède bas et trapu, plus petit que le Stégosaure. TÊTE PETITE, longue, étroite et BASSE, terminée par un petit bec corné, portée près du sol au bout d'un COU COURT tenu vers l'avant et vers le bas. Pattes ARRIÈRE BIEN PLUS LONGUES que les pattes avant : le point le plus haut du corps est la HANCHE, le dos monte en pente depuis les épaules. ORNEMENTS EN DEUX RANGÉES le long du dos : sur le cou et l'avant du dos, de PETITES PLAQUES plates et triangulaires ; à partir du milieu du dos elles deviennent de LONGUES PIQUES fines et pointues, de plus en plus longues sur les hanches et toute la queue, les dernières pointant vers l'arrière. Une LONGUE PIQUE de chaque côté sur l'ÉPAULE, pointée vers l'arrière et vers le bas. Queue longue tenue à l'horizontale",
  moschops: "gros herbivore préhistorique quadrupède trapu d'environ 2,7 m, corps massif en tonneau au dos qui monte haut sur les épaules puis descend vers l'arrière, tête LARGE et courte à museau arrondi rappelant celle d'un veau, sommet du crâne très ÉPAISSI et bombé formant un casque osseux (son trait unique), pattes avant écartées et pattes arrière plus droites, queue courte, peau nue",
};

// Voisins d'écosystème des dinos SANS fiche Grokipedia captée (sinon le modèle invente une faune
// d'un autre continent : stégosaures au Niger, vague 2026-11-08). Faune attestée au gisement.
const VOISINS = {
  jobaria: "d'autres Jobaria jeunes et adultes, l'Afrovénator (théropode mince de 7 m), le Spinostropheus (petit théropode de 4 m), des crocodiles, des tortues et des poissons dans une rivière du Niger",
  afrovenator: "des troupeaux de Jobaria (sauropodes à cou assez court, 17 m), le Spinostropheus (petit théropode de 4 m), des crocodiles, des tortues et des poissons dans une rivière du Niger",
  arcovenator: "des Rhabdodon (herbivores bipèdes à bec de 5 m), des titanosaures (sauropodes), le Struthiosaurus (petit dinosaure cuirassé), des tortues, des crocodiles et de grands reptiles volants azhdarchidés",
  caletodraco: "des tortues, des crocodiles et des reptiles volants au bord d'une mer chaude, sur la côte d'une île au climat chaud",
  invictibellatrix: "des Iguanodon et des Mantellisaurus (grands herbivores à bec), des Hypsilophodon (petits herbivores coureurs), le Polacanthus (dinosaure cuirassé à épines), des tortues et des crocodiles, dans une plaine semi-aride à conifères",
  deinocheirus: "des Gallimimus (dinosaures-autruches), des Therizinosaurus (grandes griffes), des Saurolophus (becs de canard), des Tarchia (dinosaures cuirassés), le Tarbosaurus (grand prédateur, cousin du T-Rex) à distance, des tortues et des crocodiles, au bord de rivières dans une plaine boisée",
  tsintaosaurus: "des Shantungosaurus (becs de canard géants), des Tanius (becs de canard sans crête), des tortues, dans une plaine de rivières et de lacs aux sols rouges, avec des conifères",
  kosmoceratops: "l'Utahceratops (grand cératopsien à cornes courtes), le Nasutoceratops (cératopsien à grandes cornes de bœuf), le Parasaurolophus et le Gryposaurus (becs de canard), le Teratophoneus (tyrannosaure de taille moyenne), des crocodiles et des tortues, dans une plaine côtière humide de l'Utah avec des marais à cyprès, des fougères et des conifères",
  maxakalisaurus: "d'autres titanosaures à long cou plus petits comme le Gondwanatitan, des crocodiles terrestres chasseurs aux pattes droites (Baurusuchus, museau haut et étroit), des tortues et des crocodiles de rivière, dans une plaine chaude et sèche du Brésil traversée de rivières et de lacs, au sol de sable et de roche claire",
};

function getFields(id) {
  return JSON.parse(execFileSync('node', [FIELDS, id], { encoding: 'utf8' }));
}

// extrait le bloc CONTEXTE d'un dino dans la fiche Grokipedia (heuristique sur le nom)
// ⚠️ Le nom doit être ancré par \b : sans ça, un dino SANS fiche attrape la fiche d'un
// autre dont le nom le contient (Saurolophus → fiche Parasaurolophus, incident 2026-07-30 :
// crête « tubulaire creuse » injectée alors que Saurolophus a une crête d'os PLEIN).
function ficheBlock(d) {
  const keys = [d.full, d.name].filter(Boolean);
  for (const k of keys) {
    const base = k.split(/[ (]/)[0]; // 1er mot
    const re = new RegExp('## .*\\b' + base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?### ❓', 'i');
    const m = fichesTxt.match(re);
    if (m) return m[0].replace(/### ❓[\s\S]*$/, '').trim();
  }
  return null;
}
function ficheContext(d) { const b = ficheBlock(d); return b ? b.slice(0, 1400) : null; }
// isole la 1re ligne ⭐ Signature (silhouette/proportions reconnaissables).
function ficheSignature(d) {
  const b = ficheBlock(d);
  if (!b) return '';
  const lines = b.split('\n').filter(l => /⭐\s*\*\*Signature/i.test(l));
  if (!lines.length) return '';
  return lines[0].replace(/^[-\s]*⭐\s*\*\*Signature\*\*\s*:?\s*/i, '').replace(/\*\*/g, '').trim();
}
// nettoie une puce markdown : enlève "- **Label** :", markdown, ⚠️ probable, parenthèses d'échelle/probable,
// segments négatifs (Streisand : "pas", "ne ... pas", "uniquement", "plutôt que", "—...").
function cleanPuce(line) {
  let s = line
    .replace(/^[-\s]*\*\*[^*]+\*\*\s*:?\s*/i, '')      // enlève "- **Tête** :"
    .replace(/`⚠️[^`]*`/g, '')                          // enlève `⚠️ probable`
    .replace(/\*\([^)]*\)\*/g, '')                       // enlève *(... )* (parenthèse d'échelle en italique)
    .replace(/\([^)]*(?:pas|probable|hypoth|⚠)[^)]*\)/gi, '') // parenthèses négatives/probables
    .replace(/\*\*/g, '')
    .replace(/\s*—.*$/, '')                              // coupe à partir du 1er tiret cadratin (étymo/négation/aparté)
    .replace(/[^.;,]*⚠[^.;,]*/gu, '')                     // segment d'avertissement (« ⚠️ aucun crâne connu ») : pour l'humain, pas pour l'image
    // segments Streisand/incertitude. Bornes Unicode (L-D-94) : \b ASCII voyait « ne » dans « crâne »,
    // et la virgule décimale (« 2,3 m ») ne doit pas couper un segment.
    .replace(/(?:[^.;,]|(?<=\d)[.,](?=\d))*(?<!\p{L})(?:(?:pas|uniquement|plutôt|probables?|possibles?)(?!\p{L})|ne\s)(?:[^.;,]|(?<=\d)[.,](?=\d))*/giu, '')
    .replace(/\.\s+[a-zàâ][^.]*\.$/i, '.')              // enlève un fragment de phrase orphelin en fin (ex ". pour les épines.")
    .replace(/\s*(?:;|,(?!\d))\s*/g, ', ')
    .replace(/[,.]\s*[,.]/g, ',')                        // fusionne ponctuations doublées
    .replace(/,\s*,/g, ',')
    .replace(/\s+/g, ' ').trim()
    .replace(/^[,.\s]+/, '')
    .replace(/[,.;\s]+$/, '');
  return s;
}
// extrait une puce de la fiche par son label. '' si absent.
function fichePuce(d, label) {
  const b = ficheBlock(d);
  if (!b) return '';
  const line = b.split('\n').find(l => new RegExp('\\*\\*' + label + '\\*\\*', 'i').test(l));
  return line ? cleanPuce(line) : '';
}
// description physique structurée du dino : puces utiles de la fiche, dédupliquées.
function descPhysique(d) {
  const out = [];
  const seen = new Set();
  for (const label of ['Silhouette', 'Tête', 'Dents', 'Peau', 'Pieds', 'Bras']) {
    const p = fichePuce(d, label);
    if (p && !seen.has(p)) { seen.add(p); out.push(p); }
  }
  return out;
}
// hauteur préférée : la fiche ("~3 m à l'épaule/au bassin") prime sur la data si présente.
function hauteurFiche(d) {
  // Seule la puce Taille fait foi : ailleurs dans la fiche, « X m de haut » peut être la hauteur
  // atteinte dressé sur les pattes arrière (Kentrosaure : 3,3 m envoyés au lieu de 1,8 m, 2026-11-30).
  const m = fichePuce(d, 'Taille').match(/(\d+(?:[.,]\d+)?)\s*m\*?\*?\s*(?:à l['’]épaule|au bassin|au garrot|de haut)/i);
  return m ? m[1].replace('.', ',') : '';
}
// ce que le dino mangeait (flore/proies) et avec qui il vivait — pour étoffer le DÉCOR.
function ficheMange(d) { return fichePuce(d, 'Mange \\(précis\\)') || fichePuce(d, 'Mange'); }
function ficheVitAvec(d) { return fichePuce(d, 'Vit avec'); }
function ficheHabitat(d) {
  const m = (ficheBlock(d) || '').match(/\*\*[^*]*\*\*[^,]*,[^.]*\b(plaine|forêt|marécage|désert|côti|fluvial|boisé|rivière|littoral|humide|aride|lagune)[^.]*\./i);
  return m ? m[0].replace(/\*\*/g, '').trim() : '';
}

// Mesures globales en prose (toujours présentes). Hauteur : la fiche prime sur la data si dispo.
function mesuresGlobales(d) {
  const p = [];
  // Chez les volants (taille_vol), taille_m est l'ENVERGURE, pas la longueur du corps.
  // Le dire "de long" faisait dessiner un corps de 10 m (2026-07-20, ajout Hatzegopteryx).
  if (parseFloat(d.taille_m)) {
    const v = String(d.taille_m).replace('.', ',');
    p.push(d.taille_vol ? `${v} m d'envergure, ailes déployées` : `${v} m de long`);
  }
  const hf = hauteurFiche(d);
  const h = hf || (parseFloat(d.hauteur_m) ? String(d.hauteur_m).replace('.', ',') : '');
  if (h) p.push(`${h} m de hauteur`);
  if (parseFloat(d.poids_t)) p.push(`${String(d.poids_t).replace('.', ',')} tonnes`);
  return p.join(', ');
}

// Toutes les bêtes de l'encyclopédie ne sont PAS des dinosaures (synapsides du Permien de la
// famille « Avant les dinosaures », reptiles marins, ptérosaures). Les appeler « dinosaure » dans
// le prompt pousse le modèle vers une silhouette de dinosaure — donc le mauvais animal.
// On emploie un terme juste selon la famille (2026-07-25, vague Permien).
const NON_DINO = { volant: 'animal préhistorique', enaliosaures: 'reptile marin', pterosaures: 'reptile volant', mammiferes: 'animal préhistorique', oiseaux: 'oiseau préhistorique' };
const terme = d => (d && NON_DINO[d.famille]) || 'dinosaure';
// « LE » s'élide devant une voyelle : L'ANIMAL PRÉHISTORIQUE, mais LE DINOSAURE.
const TERME = d => { const t = terme(d).toUpperCase(); return /^[AEIOUY]/.test(t) ? `L'${t}` : `LE ${t}`; };

export { MORPHO, VOISINS, getFields, ficheBlock, ficheContext, ficheSignature, cleanPuce, fichePuce, descPhysique, hauteurFiche, ficheMange, ficheVitAvec, ficheHabitat, mesuresGlobales, NON_DINO, terme, TERME };
