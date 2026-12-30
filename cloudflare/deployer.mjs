// Met MaxPlay en ligne sur Cloudflare (D-021). Publie ce qui est commité, jamais un brouillon.
// Usage : node cloudflare/deployer.mjs   (une fois par poste : npx wrangler login)
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WRANGLER = "wrangler@4.177.0";
const lancer = (commande) => execSync(commande, { cwd: RACINE, stdio: "inherit" });
const lire = (commande) => execSync(commande, { cwd: RACINE, encoding: "utf8" }).trim();

// Version du service worker : sans elle, les appareils gardent l'ancienne coquille. Si elle change, elle se commite d'abord.
lancer("node studio/minijeux/scripts/gen-sw-version.mjs");
const brouillons = lire("git status --porcelain -- site cloudflare");
if (brouillons) { console.error(`Fichiers non commités, rien n'est publié :\n${brouillons.slice(0, 2000)}`); process.exit(1); }
lancer("node cloudflare/portier.test.mjs");
lancer(`npx --yes ${WRANGLER} deploy -c cloudflare/wrangler.jsonc --message ${lire("git rev-parse --short HEAD")}`);
