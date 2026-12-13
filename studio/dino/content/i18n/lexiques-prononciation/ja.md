# 恐竜名の発音辞書 — Lexique de prononciation dino (日本語 / Japonais)

> **Langue** : japonais (日本語). **Voix TTS cible** : Native Japanese (ElevenLabs `eleven_v3`).
> **Méthode** : écriture NATIVE **katakana** (カタカナ) — c'est la forme LUE par la voix — + colonne **romaji** (romanisation Hepburn) pour contrôle humain.
> **Sert à l'audio TTS voix native. Le texte parlé n'est JAMAIS affiché à l'écran** — on écrit la forme qui SONNE juste en japonais, jamais le nom latin brut (une voix japonaise lirait le latin de travers).

En japonais, les noms de dinosaures sont **transcrits systématiquement en katakana** (l'alphabet réservé aux mots étrangers). Ces formes sont largement **standardisées** dans les encyclopédies, les musées (国立科学博物館) et Wikipedia JP. On donne donc directement la graphie établie plutôt qu'un « respelling » comme en français.

---

## 1. Règles de conversion (racines grec/latin → katakana)

Le japonais n'a pas de sons isolés (sauf ん/ン = *n*) : chaque consonne traîne une voyelle. La transcription suit la **prononciation**, pas l'orthographe latine.

| Graphie savante | Son | Katakana | Exemple |
|-----------------|-----|----------|---------|
| `-saurus` | *sau-ru-su* | **サウルス** (saurusu) | Tyranno**サウルス** |
| `ch` (grec, = k) | *k* | カ/キ/ク/ケ/コ | Bra**キ**オ (Brachio) |
| `ph` | *f* → transcrit *fu/ha* | フ / rangée ハ | Dilo**フォ** (Dilopho) |
| `th` | *t* | タ/ティ/ト | Ich**チ**オ ou **ティ** |
| `y` (grec, = i) | *i* | イ / kana en -i | Pach**ィ**/Pak**i** |
| `x` | *ks* | クス / クソ | Baryon**ィクス** |
| `ae` / `oe` | *é* → *e/ai* | エ / rangée -e | Arch**ェ**opteryx |
| `c` (dur, devant a/o/u) | *k* | カ/コ/ク | **カ**rnoタウルス |
| `c` (devant e/i) | *s* | セ/シ | **セ**ratops (rare) |
| `v` | *b* le plus souvent, ou *v*=ヴ | バ/ヴァ | **ヴェ**loci / **ベ**loci |
| `r` / `l` | même son japonais | rangée ラ (ra-ri-ru-re-ro) | — |
| `ti` (latin) | *ti* | ティ | Ti**タ**nis |
| `qu` | *ku* | ク | **ケ**tzal |
| consonne finale seule | + *u* (ou *o* après t/d) | ス/ト/ド… | -don → **ドン** |

**Points clés japonais** :
- Le `-saurus` gréco-latin donne **-サウルス** (*-saurusu*), pas *-saure*. C'est LE suffixe reconnaissable.
- Pas de son *v* natif : historiquement **バ/ビ/ブ/ベ/ボ** (b), mais les formes modernes acceptent **ヴァ/ヴィ/ヴ/ヴェ/ヴォ** (v). On privilégie la forme la plus courante par dino.
- Le `L` et le `R` fusionnent (rangée ラ行) — aucune distinction.
- Voyelles longues notées **ー** (allongement) quand la forme établie l'a (ex : プテラノ**ドン** court, mais certaines finales longues).

---

## 2. Table des 70 dinosaures

Colonne **カタカナ (à lire par le TTS)** = forme native. **Romaji** = contrôle Hepburn. Formes établies (Wikipedia JP / musées) sauf mention en §4.

| id | nom scientifique | カタカナ (TTS) | romaji | piège |
|----|------------------|----------------|--------|-------|
| aenocyon | Aenocyon (dire-wolf) | アエノキオン | Aenokion | ae→ア-エ ; genre récent, forme peu fixée (§4) |
| albertosaurus | Albertosaurus | アルバートサウルス | Arubātosaurusu | — |
| allosaurus | Allosaurus | アロサウルス | Arosaurusu | ll→ロ simple |
| amargasaurus | Amargasaurus | アマルガサウルス | Amarugasaurusu | — |
| ankylosaurus | Ankylosaurus | アンキロサウルス | Ankirosaurusu | y→i (キ) |
| apatosaurus | Apatosaurus | アパトサウルス | Apatosaurusu | — |
| archaeopteryx | Archaeopteryx | アルカエオプテリクス | Arukaeopterikusu | ae→アエ ; ch→カ ; x→クス |
| archelon | Archelon | アルケロン | Arukeron | ch→ケ (k) |
| baryonyx | Baryonyx | バリオニクス | Barionikusu | y→i ; x→クス |
| brachiosaurus | Brachiosaurus | ブラキオサウルス | Burakiosaurusu | ch→キ (k) |
| camarasaurus | Camarasaurus | カマラサウルス | Kamarasaurusu | — |
| carcharodontosaurus | Carcharodontosaurus | カルカロドントサウルス | Karukarodontosaurusu | ch→カ (k), long |
| carnotaurus | Carnotaurus | カルノタウルス | Karunotaurusu | -taurus→タウルス |
| centrosaurus | Centrosaurus | セントロサウルス | Sentorosaurusu | c→セ (s) |
| ceratosaurus | Ceratosaurus | ケラトサウルス | Keratosaurusu | c→ケ (k) devant e ! (§4) |
| coelodonta | Coelodonta | コエロドンタ | Koerodonta | oe→コエ ; laineux rhinocéros |
| corythosaurus | Corythosaurus | コリトサウルス | Koritosaurusu | th→ト — ajouté 2026-08-10, à relire natif |
| cryolophosaurus | Cryolophosaurus | クリオロフォサウルス | Kuriorofosaurusu | y→i ; ph→フォ (f) |
| deinonychus | Deinonychus | デイノニクス | Deinonikusu | ei→デイ ; ch→ク ; y→i |
| dilophosaurus | Dilophosaurus | ディロフォサウルス | Dirofosaurusu | ph→フォ (f) |
| dimetrodon | Dimetrodon | ディメトロドン | Dimetorodon | -don→ドン ; pas un dino (synapside) |
| diplodocus | Diplodocus | ディプロドクス | Dipurodokusu | -docus→ドクス (pas -サウルス) |
| edaphosaurus | Edaphosaurus | エダフォサウルス | Edafosaurusu | ph→フォ ; synapside permien (pas un dino) — ajouté 2026-08-10, à relire natif |
| edmontonia | Edmontonia | エドモントニア | Edomontonia | — |
| edmontosaurus | Edmontosaurus | エドモントサウルス | Edomontosaurusu | — |
| elasmosaurus | Elasmosaurus | エラスモサウルス | Erasumosaurusu | — |
| euoplocephalus | Euoplocephalus | エウオプロケファルス | Euopurokefarusu | eu→エウ ; ph→ケファ (§4) |
| gallimimus | Gallimimus | ガリミムス | Garimimusu | -mimus→ミムス |
| giganotosaurus | Giganotosaurus | ギガノトサウルス | Giganotosaurusu | gi→ギ (dur) |
| glyptodon | Glyptodon | グリプトドン | Guriputodon | y→i ; -don→ドン |
| gorgonops | Gorgonops | ゴルゴノプス | Gorugonopusu | -ops→プス ; gorgonopsien permien (pas un dino) — ajouté 2026-08-10, à relire natif |
| hatzegopteryx | Hatzegopteryx | ハツェゴプテリクス | Hatsegoputerikusu | tz→ツェ ; x→クス ; ptérosaure géant (§4) — ajouté 2026-08-10, à relire natif |
| ichthyosaurus | Ichthyosaurus | イクチオサウルス | Ikuchiosaurusu | chth→クチ ; y→i (§4) |
| iguanodon | Iguanodon | イグアノドン | Iguanodon | gua→グア ; -don→ドン |
| kentrosaurus | Kentrosaurus | ケントロサウルス | Kentorosaurusu | — |
| liopleurodon | Liopleurodon | リオプレウロドン | Riopureurodon | -don→ドン |
| lystrosaurus | Lystrosaurus | リストロサウルス | Risutorosaurusu | y→i ; synapside permien (pas un dino) — ajouté 2026-08-10, à relire natif |
| maiasaura | Maiasaura | マイアサウラ | Maiasaura | -saura féminin → -サウラ (pas -サウルス !) — ajouté 2026-08-10, à relire natif |
| mammuthus | Mammuthus | マンモス | Manmosu | forme établie « マンモス » = mammouth ! (§4) |
| megatherium | Megatherium | メガテリウム | Megateriumu | th→テ ; -ium→リウム |
| microraptor | Microraptor | ミクロラプトル | Mikuroraputoru | -raptor→ラプトル |
| minmi | Minmi | ミンミ | Minmi | nom de lieu australien ; forme établie ミンミ — ajouté 2026-08-10, à relire natif |
| mosasaurus | Mosasaurus | モササウルス | Mosasaurusu | -us avalé en latin, mais japonais garde -サウルス |
| moschops | Moschops | モスコプス | Mosukopusu | ch→コ (k) ; thérapside permien (pas un dino) — ajouté 2026-08-10, à relire natif |
| ophthalmosaurus | Ophthalmosaurus | オフタルモサウルス | Ofutarumosaurusu | ph→フ (f) ; th→タ (t) |
| oviraptor | Oviraptor | オヴィラプトル | Ov'iraputoru | v→ヴィ (ou ビ) ; -raptor→ラプトル (§4) |
| pachycephalosaurus | Pachycephalosaurus | パキケファロサウルス | Pakikefarosaurusu | ch→キ (k) ; y→i ; ph→ケファ (f) |
| paraceratherium | Paraceratherium | パラケラテリウム | Parakerateriumu | c→ケ (k) ; th→テ ; -ium→リウム (§4) |
| parasaurolophus | Parasaurolophus | パラサウロロフス | Parasaurorofusu | ph→フ (f) ; -us→フス (pas -サウルス !) |
| patagotitan | Patagotitan | パタゴティタン | Patagotitan | ti→ティ ; -titan→ティタン |
| pentaceratops | Pentaceratops | ペンタケラトプス | Pentakeratopusu | c→ケ (k) ; -tops→トプス |
| kosmoceratops | Kosmoceratops | コスモケラトプス | Kosumokeratopusu | c→ケ (k) ; -tops→トプス ; vérifié STT 2026-11-22 |
| maxakalisaurus | Maxakalisaurus | マクサカリサウルス | Makusakarisaurusu | tranché PY 2026-12-13 : « Maksa », x = ks (la prononciation brésilienne « Macha » du 2026-12-12 est abandonnée) ; le titre Wikipédia JA マシャカリ… (sha) n'est pas retenu ; vérifié STT 2026-12-13 |
| plateosaurus | Plateosaurus | プラテオサウルス | Purateosaurusu | — |
| protoceratops | Protoceratops | プロトケラトプス | Purotokeratopusu | c→ケ (k) ; -tops→トプス |
| pteranodon | Pteranodon | プテラノドン | Puteranodon | Pt→プt ; -don→ドン |
| quetzalcoatlus | Quetzalcoatlus | ケツァルコアトルス | Ketsarukoatorusu | aztèque ; qu→ケ ; forme établie musées (§4) |
| saurolophus | Saurolophus | サウロロフス | Saurorofusu | ph→フ ; -us→フス ; ⚠ ≠ パラサウロロフス à l'oral (pas de préfixe パラ) — ajouté 2026-08-10, à relire natif |
| scutellosaurus | Scutellosaurus | スケテロサウルス | Suketerosaurusu | scu→スケテ ; forme établie — ajouté 2026-08-10, à relire natif |
| shonisaurus | Shonisaurus | ショニサウルス | Shonisaurusu | sh→ショ |
| smilodon | Smilodon | スミロドン | Sumirodon | -don→ドン ; tigre à dents de sabre |
| spinosaurus | Spinosaurus | スピノサウルス | Supinosaurusu | — |
| stegosaurus | Stegosaurus | ステゴサウルス | Sutegosaurusu | — |
| tarbosaurus | Tarbosaurus | タルボサウルス | Tarubosaurusu | — |
| therizinosaurus | Therizinosaurus | テリジノサウルス | Terijinosaurusu | th→テ (t) ; zi→ジ |
| titanis | Titanis | ティタニス | Titanisu | ti→ティ ; oiseau-terreur (§4) |
| torosaurus | Torosaurus | トロサウルス | Torosaurusu | — |
| triceratops | Triceratops | トリケラトプス | Torikeratopusu | c→ケ (k) ; -tops→トプス |
| troodon | Troodon | トロオドン | Toroodon | double o→トロオ ; -don→ドン |
| tyrannosaurus | Tyrannosaurus | ティラノサウルス | Tiranosaurusu | Ty→ティ ; forme ultra-établie |
| utahraptor | Utahraptor | ユタラプトル | Yutaraputoru | Utah→ユタ ; h muet ; -raptor→ラプトル |
| velociraptor | Velociraptor | ヴェロキラプトル | Verokiraputoru | v→ヴェ ; c→キ (k) ; -raptor→ラプトル |

---

## 3. Note — pas de « liste se lisent bien tels quels »

Cette section (§4 du gabarit FR) **ne s'applique pas au japonais** : le japonais n'utilise pas l'alphabet latin, donc **chaque nom DOIT être transcrit en katakana** pour être lu par une voix native. Il n'existe aucun nom « lu tel quel ». La table §2 est exhaustive et obligatoire.

**Suffixes récurrents (mémo)** :
- `-saurus` → **サウルス** (saurusu)
- `-raptor` → **ラプトル** (raputoru)
- `-ceratops` → **ケラトプス** (keratopusu)
- `-don` → **ドン** (don)
- `-mimus` → **ミムス** (mimusu)
- `-therium` / `-ium` → **テリウム / リウム**
- `-titan` → **ティタン**

---

## 4. ⚠️ Incertitudes (à faire valider par un natif / paléo-fan japonais)

Formes proposées comme la **translittération la plus standard** ; à confirmer, jamais inventées à l'aveugle.

1. **aenocyon** → アエノキオン (Aenokion). Genre récemment ressuscité (loup préhistorique *dire wolf*). Forme japonaise **peu fixée** ; on voit aussi le nom vernaculaire **ダイアウルフ** (« dire wolf ») dans la culture pop. Vérifier laquelle l'app veut prononcer (nom scientifique vs surnom).
2. **ceratosaurus / centrosaurus / ceratops** : le `c` grec devant *e/i* est ambigu. Convention établie musées = **ケ (k)** pour Cerato-/Kerato- (ケラトサウルス, ケラトプス) MAIS **セ (s)** pour Centro- (セントロサウルス). Cette asymétrie est correcte en japonais établi, mais mérite un contrôle visuel (piège pour non-natif).
3. **euoplocephalus** → エウオプロケファルス. Le `ph` de -cephalus est rendu **ケファ** (ke-fa) dans les formes savantes japonaises, PAS ケハ. Chaîne longue et rare ; confirmer la coupe des kana.
4. **ichthyosaurus** → イクチオサウルス. Le cluster `chth` est difficile ; forme établie = **イクチオ** (i-ku-chi-o). Une variante **イクティオ** existe. À valider.
5. **mammuthus** → **マンモス** (Manmosu). ATTENTION : la forme japonaise établie est le mot vernaculaire « mammouth » (マンモス), PAS une translittération latine « マンムトゥス ». Confirmer que l'app veut bien « マンモス » (recommandé, c'est ce qu'un enfant japonais entend) et non le latin savant.
6. **oviraptor / velociraptor** : le `v` initial → soit **ヴ** (v, moderne : ヴェロキラプトル, オヴィラプトル) soit **ビ/オビ** (b, ancien). ヴェロキラプトル est aujourd'hui dominant ; オヴィラプトル vs オビラプトル moins tranché. Choisir une convention et s'y tenir.
7. **paraceratherium** → パラケラテリウム. Grand mammifère ; forme savante avec ケ (k) et テリウム. Nom long peu courant dans la pop culture enfantine JP — confirmer.
8. **quetzalcoatlus** → ケツァルコアトルス. Racine aztèque translittérée ; forme musées JP = ケツァルコアトルス (avec ツァ = *tsa*). Confirmer la graphie exacte de ツァ vs サ.
9. **titanis** → ティタニス. Oiseau-terreur (*terror bird*), genre peu médiatisé au Japon ; forme peu fixée. Ne pas confondre avec le préfixe パタゴティタン (Patago-*titan*, dino géant) qui lui est bien établi.
10. **patagotitan** → パタゴティタン. Décrit en 2017, forme japonaise récente mais cohérente (-ティタン). Raisonnablement sûre, signalée par prudence (récence).
11. **carcharodontosaurus** → カルカロドントサウルス. Nom très long ; la coupe カルカロ (Carcharo, ch→k) est standard mais vérifier qu'aucune contraction locale n'est préférée.
12. **coelodonta / edmontonia** : genres moins « stars ». コエロドンタ et エドモントニア sont des translittérations régulières mais moins attestées dans les sources grand public JP — contrôle recommandé.

> **Sûrs (formes ultra-établies, aucun doute)** : ティラノサウルス, トリケラトプス, ブラキオサウルス, ステゴサウルス, スピノサウルス, ヴェロキラプトル, プテラノドン, アンキロサウルス, ディプロドクス, ギガノトサウルス, パラサウロロフス, パキケファロサウルス, モササウルス, スミロドン, マンモス.

---

_Créé pour la production audio dino MaxPlay (voix Native Japanese, eleven_v3). Structure calquée sur `fr.md` (FR). Katakana = forme lue ; romaji = contrôle. Toute incertitude §4 doit être tranchée par un locuteur natif avant prod de masse._
