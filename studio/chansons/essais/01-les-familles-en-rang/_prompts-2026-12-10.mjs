// Écrit les prompts des essais e16 à e22 (2026-12-10) : topo de style + paroles, ou brief pour e22.
// Contrôle la limite de 4 100 caractères du prompt ElevenLabs Music.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const LIMITE = 4100;
const DATE = "2026-12-10";
const CHORUS_RE = /\[Chorus\]\n(?:.+\n){6}/g;

const brut = readFileSync(join(dir, `paroles-chantees-${DATE}.txt`), "utf8").trim();
// Le refrain est écrit en entier la première fois ; ensuite un repère suffit, pour tenir sous la limite.
let vu = 0;
const paroles = brut.replace(CHORUS_RE, m => (vu++ === 0 ? m : "[Chorus - same words as the first chorus]\n"));

const PAROLES = [
  ["e16", "baiao-bresil", "Joyful fast Brazilian baião, accordion, triangle, zabumba. Bright female lead singing in French with a Parisian accent, voice up front, crisp diction, every word clear, catchy melody."],
  ["e17", "spectacle-cirque", "Festive circus show tune, brass band, snare rolls, big top energy. Male showman lead singing in French, Parisian accent, voice up front, crisp diction, every word clear, catchy melody."],
  ["e18", "rap-boucle-refrain-chante", "Bright modern hip-hop, punchy drums, catchy repeating piano loop, sparse mix. Male rapper from Paris, crisp diction, voice far above the beat, every word clear, sung chorus."],
  ["e19", "generique-anime", "Upbeat feel-good anime opening, J-pop band, bright guitars and piano, fast tempo. Young male tenor singing in French, Parisian accent, voice up front, every word clear."],
  ["e20", "funk-pop", "Bright upbeat funk pop, slap bass, hand claps, guitar licks, fast groove. Warm male lead singing in French, Parisian accent, voice up front, every word clear, catchy melody."],
  ["e21", "pop-enfants-choeur", "Playful modern French children's pop, ukulele, glockenspiel, light drums. Clear female lead singing in French from France, children's choir echoes each dinosaur name, voice up front, every word clear."],
];

const BRIEF = `Joyful fast Brazilian baião, accordion, triangle, zabumba. Bright female lead singing in French with a Parisian accent, voice up front, crisp diction, every word clear, catchy melody.

Write the lyrics yourself, in simple French for a 4-year-old child, with real rhymes. The song is a show: "Les familles en rang". Dinosaur families enter the stage one after the other, like a circus parade. Each verse is a little scene (we see them arrive, we guess who they are), then the names parade in order. A catchy chorus returns between families: small and cute, big and fearsome, who is the strongest, who are the next ones?

Use every name exactly as written, in this order:
1. Horned dinosaurs, sorted by number of horns, from 0 to 15: Pakicéphalosaure (a cousin with a hard head, no horn), Protocératops (a beak, no horn), Centrosaure (one horn on the nose, herds of thousands), Tricératops (three horns), Torosaure (three horns, holes in its frill), Pentacératops (five points), Kosmo-cératops (fifteen horns and hooks, the champion).
2. Raptors and feathered cousins, smallest to biggest: Arkéoptérix (one of the first birds, a surprise guest), Microraptor (four wings, glides from tree to tree), Vélociraptor (as big as a turkey), Tro-odon (big brain), Daïnonikus (terrible claw), Gallimimus (runs like a car in town), Youtaraptor (biggest raptor claw), Daïnokéïrus (eleven meters, giant arms). A raptor has a big hooked claw on its foot.
3. Armored knights, oldest to most recent: Scutellosaure, Scélidosaure, Kentrosaure, Stégosaure, Minmi (its head was never found), Euoplocéphale (even its eyelids are armored), Edmontonia (spikes on its shoulders), Ankylosaure (tail club, a fortress).
4. Duck-billed orchestra, smallest to biggest: Tsintaosaure (round crest), Corytosaure (helmet crest that may sing), Maïasaura (good mother at the nest), Iguanodon (spiky thumb), Parasaurolofus (trumpet crest, tuuut), Edmontosaure (twelve meters, up to a thousand teeth).
5. Big finale, hunters, smallest to giant: Invictibellatrix, Arcovénator, Calétodraco, Cératosaure, Cryolofosaure, Afrovénator, Dilofosaure, Carnotaure, Baryonyx (fisher), Allosaure, Térizinosaure (huge claws but eats leaves), Tarbosaure, Giganotosaure, Tirex, and last the longest hunter: Spinosaure, fifteen meters.

End with a spoken question: "Et toi, ta famille préférée, c'est laquelle ?" No other names, no blood, nothing scary.`;

const sortie = [];
for (const [n, slug, style] of PAROLES) {
  const prompt = `${style}\n\n${paroles}\n`;
  if (prompt.length > LIMITE) throw new Error(`${n} : ${prompt.length} caractères > ${LIMITE}`);
  const nom = `${n}-${DATE}-${slug}-complete-v2_5`;
  writeFileSync(join(dir, `${nom}.prompt.txt`), prompt);
  sortie.push(`${nom} ${prompt.length}`);
}
if (BRIEF.length > LIMITE) throw new Error(`e22 : ${BRIEF.length} caractères > ${LIMITE}`);
writeFileSync(join(dir, `e22-${DATE}-baiao-paroles-par-el-v2_5.prompt.txt`), BRIEF + "\n");
sortie.push(`e22 ${BRIEF.length}`);
console.log(sortie.join("\n"));
