"""Applique les SUPPRIMER confirmés (accord des deux passes ou arbitre).
python appliquer.py         -> liste seulement (dry-run)
python appliquer.py --go    -> git rm des fichiers + retrait des entrées Wikimedia
Les galeries se régénèrent ensuite avec les scripts du dépôt (voir _REPRISE.md)."""
import json, os, re, subprocess, sys
A = 'C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/audit/'
M = 'C:/ProjetsPerso/Claude_Projects/MaxPlay/'
IMG = 'site/img/dinos/'
INDISPENSABLE = ('bebes/', 'sprites/', 'ombres/', 'traces/')
res = json.load(open(A + '_consolide.json', encoding='utf8'))

a_suppr, refus = [], []
for id_, L in res.items():
    for x in L:
        f = x['final']
        if not f or f['v'] != 'SUPPRIMER':
            continue
        fic = x['fichier']
        stem = os.path.splitext(os.path.basename(fic))[0]
        principal = fic.startswith('paleoart/') and (re.fullmatch(r'[A-Z][a-z]+', stem) or stem.endswith(('_headshot', '_coloriage')))
        # Décision orchestrateur : une scène paléoart actuelle fausse (échelle, décor, anatomie) se
        # remplace, elle ne se retire pas ; seule la paléoart au style raté part (demande PY).
        actuelle_fausse = fic.startswith('paleoart/') and f['motif'].upper() != 'STYLE'
        if fic.startswith(INDISPENSABLE) or principal or actuelle_fausse:
            refus.append((id_, fic))  # garde-fou : jamais d'image indispensable supprimée
        else:
            a_suppr.append((id_, fic, f['motif'], x['source']))

print(len(a_suppr), 'a supprimer ;', len(refus), 'refusees (indispensables, passent en A_REFAIRE)')
for r in refus:
    print('  REFUS', *r)
json.dump({'supprimees': a_suppr, 'refus': refus}, open(A + '_suppressions.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
if '--go' not in sys.argv:
    for s in a_suppr:
        print(' ', *s)
    sys.exit(0)

wiki = [f for _, f, _, _ in a_suppr if f.startswith('wiki/')]
for _, fic, _, _ in a_suppr:
    p = IMG + fic
    if os.path.exists(M + p):
        subprocess.run(['git', 'rm', '-q', p], cwd=M, check=True)
# Wikimedia : fichier tenu à la main, on retire chaque entrée {...} dont l'url pointe un fichier supprimé
loc = M + 'site/js/dinos-images-local.js'
s = open(loc, encoding='utf8').read()
for f in wiki:
    pat = re.compile(r',?\s*\{\s*"url":\s*"img/dinos/' + re.escape(f) + r'"[^}]*\}', re.S)
    s, n = pat.subn('', s, count=1)
    if n != 1:
        print('  ENTREE WIKI NON TROUVEE', f)
s = re.sub(r'\[\s*,', '[', s)
open(loc, 'w', encoding='utf8', newline='').write(s)
print('ok, wiki retirees :', len(wiki))
