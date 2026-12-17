"""Convertit les PNG validés (staging valide/) en WebP de production et les range dans valide/_integre/."""
import glob, os, shutil, subprocess, sys
ROOT = 'C:/ProjetsPerso/Claude_Projects/MaxPlay/'
ST = ROOT + 'site/img/dinos/_new-refonte/valide/'
P2P = ROOT + '.claude/skills/dino-images-lunii/scripts/png2prod.py'
DEST = {'paris': 'paleoart', 'hero': 'paleoart', 'manger': 'paleoart', 'funfact': 'paleoart', 'ecosysteme': 'paleoart',
        'proie': 'paleoart', 'ennemi': 'paleoart', 'rival': 'paleoart', 'headshot': 'paleoart', 'coloriage': 'paleoart',
        'sprite': 'sprites', 'tete': 'sprites', 'bebe': 'bebes'}
# Bébé : webp transparent détouré (rembg), comme la chaîne d'origine batch-dino-bebe.mjs (ajout 2026-12-15).
DETOURE_BEBE = ROOT + 'studio/dino/content/scripts/images-grok/bebe_detoure.py'
os.makedirs(ST + '_integre', exist_ok=True)
for f in sorted(glob.glob(ST + '*.png')):
    nom = os.path.basename(f)[:-4]
    # Héros : <Nom>.png sans suffixe de scène, cible paleoart/<Nom>.webp (ajout 2026-12-13).
    scene = nom.rsplit('_', 1)[1] if '_' in nom else 'hero'
    cible = ROOT + 'site/img/dinos/' + DEST[scene] + '/' + nom + '.webp'
    # --creer <Nom> : autorise la création pour un dino neuf (ex. --creer Maxakalisaurus), sinon refus.
    creer = sys.argv[sys.argv.index('--creer') + 1] if '--creer' in sys.argv else None
    if not os.path.exists(cible) and not (creer and nom.startswith(creer + '_')):
        sys.exit('cible absente, refus: ' + cible)
    convertisseur = [sys.executable, DETOURE_BEBE] if scene == 'bebe' else [sys.executable, P2P]
    subprocess.run(convertisseur + [f, cible], check=True)
    shutil.move(f, ST + '_integre/' + nom + '.png')
    print('integre', nom, os.path.getsize(cible) // 1024, 'Ko')
