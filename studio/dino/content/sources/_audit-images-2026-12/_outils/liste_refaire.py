"""Extrait les images A_REFAIRE de _consolide.json vers a-refaire.tsv (id, fichier, motif, description)."""
import json, sys, collections
SRC = sys.argv[1]
d = json.load(open(SRC, encoding='utf8'))
rows = []
for id_, ims in sorted(d.items()):
    for im in ims:
        f = im['final']
        if f and f['v'] == 'A_REFAIRE':
            rows.append((id_, im['fichier'], f['motif'], f['desc'].replace('\t', ' ')))
with open('a-refaire.tsv', 'w', encoding='utf8') as o:
    o.write('id\tfichier\tmotif\tdescription\n')
    for r in rows:
        o.write('\t'.join(r) + '\n')
c = collections.Counter()
for r in rows:
    f = r[1]
    kind = f.split('/')[0] + ':' + (f.rsplit('_', 1)[-1].split('.')[0] if '_' in f.split('/')[-1] else 'hero')
    c[kind] += 1
print(len(rows))
for k, v in c.most_common():
    print(v, k)
