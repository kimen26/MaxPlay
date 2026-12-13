"""Range les images du staging selon le dernier verdict du validateur : valide/ ou refuse/<nom>_e<essai>.png."""
import csv, os, shutil, glob
ST = 'C:/ProjetsPerso/Claude_Projects/MaxPlay/site/img/dinos/_new-refonte/'
V = 'C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/dino/content/sources/_audit-images-2026-12/verdicts-refonte.tsv'
last = {}
for r in csv.reader(open(V, encoding='utf8'), delimiter='\t'):
    if len(r) >= 4 and r[0] != 'id':
        last[(r[0].strip(), r[1].strip())] = (r[2].strip(), r[3].strip().upper())
# Garde-fou : un verdict ne s'applique qu'à l'essai qu'il a jugé. Sans lui, l'image neuve d'une
# reprise était rangée selon le verdict de l'essai précédent (incident du 2026-12-08, 4 images).
gen = {}
for r in csv.reader(open(ST + '_JOURNAL.tsv', encoding='utf8'), delimiter='	'):
    if len(r) >= 5 and r[4] == '0':
        gen[(r[1], r[2])] = r[3]
for f in glob.glob(ST + '*.png'):
    nom = os.path.basename(f)
    if nom.startswith('_'):
        continue
    # Héros : fichier <Nom>.png sans suffixe de scène (ajout 2026-12-13).
    base, scene = nom[:-4].rsplit('_', 1) if '_' in nom[:-4] else (nom[:-4], 'hero')
    v = last.get((base.lower(), scene))
    if not v:
        continue
    essai, verdict = v
    if gen.get((base.lower(), scene)) != essai:
        continue
    if verdict.startswith('VALIDE'):
        shutil.move(f, ST + 'valide/' + nom); print('VALIDE ', nom)
    elif verdict.startswith('REFAIRE'):
        shutil.move(f, ST + 'refuse/' + nom[:-4] + '_e' + essai + '.png'); print('REFUSE ', nom)
