"""Ajoute à a-refaire.tsv les images condamnées SUPPRIMER mais restées en ligne (garde-fous d'appliquer.py)."""
import json, sys, os
SRC = sys.argv[1]
IMG = 'C:/ProjetsPerso/Claude_Projects/MaxPlay/site/img/dinos/'
d = json.load(open(SRC, encoding='utf8'))
add = []
for id_, ims in sorted(d.items()):
    for im in ims:
        f = im['final']
        if f and f['v'] == 'SUPPRIMER' and os.path.exists(IMG + im['fichier']):
            add.append((id_, im['fichier'], 'GARDEE:' + f['motif'], f['desc'].replace('\t', ' ')))
with open('a-refaire.tsv', 'a', encoding='utf8') as o:
    for r in add:
        o.write('\t'.join(r) + '\n')
for r in add:
    print(r[0], r[1], r[2])
print(len(add))
