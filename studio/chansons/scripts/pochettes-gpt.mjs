// Pochettes des chansons par ChatGPT (Brave logué, port 9222), dans un seul chat pour garder le même style.
// Personnages : les bébés dans leur œuf du site (choix de Papa Yann, 2026-12-28 : reconnaître notre « marque »).
// Usage : node studio/chansons/scripts/pochettes-gpt.mjs <slug> [<slug>...]
//   --recuperer : enregistre la dernière image du chat ouvert, sans rien demander.
//   Le premier appel ouvre un chat ; --suite reprend l'onglet ChatGPT déjà ouvert.
// Sortie : studio/chansons/pochettes/<slug>.png (jamais d'écrasement : <slug>-2.png, etc.)
import { chromium } from 'playwright';
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const SORTIE = join(RACINE, 'studio/chansons/pochettes');
const BEBES = join(RACINE, 'site/img/dinos/bebes');
const ATTENTE_MS = 300000;
const STYLE = 'Garde le personnage joint reconnaissable : même visage, mêmes couleurs, même peau, même coquille d’œuf cassée mouchetée. '
  + 'Rendu 3D chaleureux et soigné, lumière dorée, yeux brillants. Image carrée, sujet très grand et centré, lisible en tout petit, décor très simple. Aucun texte, aucune lettre, aucun logo.';
// slug : [bébés du site joints comme modèles, scène]
const SUJETS = {
  'les-familles-en-rang': [['Triceratops', 'Velociraptor', 'Ankylosaurus'], 'ces trois bébés dinosaures alignés côte à côte, chacun dans sa coquille, sur une scène de spectacle à rideau rouge, le Tricératops au centre devant. Fond orange chaud.'],
  'the-dinos-dance-the-samba': [['Parasaurolophus'], 'ce bébé Parasaurolophus dans sa coquille, qui danse la samba en secouant deux maracas. Fond bleu ciel, confettis.'],
  'les-dinos-dansent-le-funk': [['Velociraptor'], 'ce bébé Vélociraptor à plumes dans sa coquille, avec des lunettes de soleil en étoile, sous une grosse boule à facettes. Fond violet, reflets de lumière.'],
  'les-dinos-dansent-la-samba': [['Stegosaurus'], 'ce bébé Stégosaure dans sa coquille, qui joue joyeusement d’un gros tambour de samba posé devant lui. Sa queue porte exactement quatre pointes, deux de chaque côté, jamais cinq. Fond vert vif, confettis.'],
  'ceratopsiens-contre-theropodes': [['Triceratops', 'Tyrannosaurus'], 'ces deux bébés face à face, chacun dans sa coquille, le Tricératops à gauche et le Tyrannosaure à droite, nez contre nez, l’air de se défier pour rire. Fond jaune soleil.'],
  'la-grande-bataille-des-dinosaures': [['Tyrannosaurus'], 'ce bébé Tyrannosaure dans sa coquille, en gros plan, qui pousse son plus grand rugissement, une petite cape rouge sur le dos, un volcan fumant au loin. Fond rouge corail.'],
  'dino-dinosaures': [['Diplodocus'], 'ce bébé Diplodocus dans sa coquille, qui chante dans un micro sur pied, le long cou bien visible, trois notes de musique jaunes autour. Fond turquoise.'],
};
const args = process.argv.slice(2);
const recuperer = args.includes('--recuperer');
const suite = recuperer || args.includes('--suite');
const slugs = args.filter(a => !a.startsWith('--'));
const inconnu = slugs.find(s => !SUJETS[s]);
if (!slugs.length || inconnu) throw new Error('slug manquant ou inconnu : ' + inconnu);

const nav = await chromium.connectOverCDP('http://127.0.0.1:9222');
const ctx = nav.contexts()[0];
const page = ctx.pages().find(p => p.url().includes('chatgpt.com')) || await ctx.newPage();
const images = () => page.evaluate(() => [...document.querySelectorAll('img')]
  .filter(i => /^(Image générée|Generated image)/.test(i.alt) && i.naturalWidth >= 700 && i.complete).map(i => i.src));

if (!suite) await page.goto('https://chatgpt.com/', { waitUntil: 'domcontentloaded' });
await page.bringToFront();
const zone = page.locator('.ProseMirror[contenteditable=true]').first();
await zone.waitFor({ timeout: 20000 });
await page.waitForTimeout(1500);
if (await page.getByRole('button', { name: /^(log in|se connecter)$/i }).count()) throw new Error('ChatGPT non connecté dans Brave');

function cheminLibre(slug) {
  let n = 1, f;
  do { f = join(SORTIE, slug + (n > 1 ? '-' + n : '') + '.png'); n++; } while (existsSync(f));
  return f;
}
// L'image est un blob: du navigateur : on la lit depuis la page.
async function enregistrer(slug, src) {
  const b64 = await page.evaluate(async u => {
    const octets = new Uint8Array(await (await fetch(u)).arrayBuffer());
    let t = '';
    for (let i = 0; i < octets.length; i += 32768) t += String.fromCharCode(...octets.subarray(i, i + 32768));
    return btoa(t);
  }, src);
  const f = cheminLibre(slug);
  writeFileSync(f, Buffer.from(b64, 'base64'));
  console.log('OK', f);
}
async function dessiner(slug, premier) {
  const avant = new Set(await images());
  const [bebes, scene] = SUJETS[slug];
  await page.locator('input[type=file][aria-label="Joindre des photos"]').first().setInputFiles(bebes.map(b => join(BEBES, b + '_bebe.webp')));
  await page.waitForTimeout(6000);
  const debut = premier ? 'Crée une image, pochette de chanson pour enfants : ' : 'Crée une autre pochette dans la même série que la première : ';
  await zone.click();
  await page.keyboard.insertText(debut + scene + ' ' + STYLE);
  await page.waitForTimeout(700);
  await page.keyboard.press('Enter');
  const fin = Date.now() + ATTENTE_MS;
  let precedent = null, stable = 0;
  while (Date.now() < fin) {
    await page.waitForTimeout(4000);
    const src = (await images()).filter(s => !avant.has(s)).pop() || null;
    stable = src && src === precedent ? stable + 1 : 0;
    if (stable >= 2) {
      await enregistrer(slug, src);
      return;
    }
    precedent = src;
  }
  await page.screenshot({ path: join(SORTIE, '_echec.png') });
  throw new Error('aucune image pour ' + slug + ' (voir _echec.png)');
}
try {
  if (recuperer) await enregistrer(slugs[0], (await images()).pop());
  else for (let i = 0; i < slugs.length; i++) await dessiner(slugs[i], !suite && i === 0);
}
finally { await nav.close(); }
