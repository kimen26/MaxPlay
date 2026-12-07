"""Fusionne les passes p1/p2 (+ arbitrage) en décisions par image.
Usage : python consolide.py  -> écrit _consolide.json, _a-arbitrer.tsv, affiche un bilan."""
import json, os, glob, collections
A = 'C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/audit/'
V = 'C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/dino/content/sources/_audit-images-2026-12/verdicts/'
VALIDES = {'OK', 'SUPPRIMER', 'A_REFAIRE'}


def lire(path):
    out = {}
    if not os.path.exists(path):
        return None
    for l in open(path, encoding='utf8'):
        p = l.rstrip('\n').split('\t')
        if len(p) < 4:
            continue
        v = p[1].strip().upper()
        if v not in VALIDES:
            continue
        out[p[0].strip()] = {'v': v, 'motif': p[2].strip(), 'desc': p[3].strip()}
    return out


arb = {}
for pa in glob.glob(V + '../arbitrage*.tsv'):
    for l in open(pa, encoding='utf8'):
        p = l.rstrip('\n').split('\t')
        if len(p) >= 4 and p[2].strip().upper() in VALIDES:
            arb[(p[0].strip(), p[1].strip())] = {'v': p[2].strip().upper(), 'motif': p[3].strip(), 'desc': (p[4] if len(p) > 4 else '').strip()}

res, a_arb, manques = {}, [], []
stats = collections.Counter()
for d in sorted(glob.glob(A + '*/dossier.json')):
    j = json.load(open(d, encoding='utf8'))
    id_ = j['id']
    p1, p2 = lire(V + id_ + '.p1.tsv'), lire(V + id_ + '.p2.tsv')
    for im in j['images']:
        f = im['fichier']
        a = (p1 or {}).get(f)
        b = (p2 or {}).get(f)
        if a is None or b is None:
            manques.append((id_, f, 'p1' if a is None else 'p2'))
        r = arb.get((id_, f))
        if r:
            final, src = r, 'arbitre'
        elif a and b and a['v'] == b['v']:
            final, src = a, 'accord'
        elif a and b:
            final, src = None, 'desaccord'
        else:
            final, src = None, 'incomplet'
        if final is None and src == 'desaccord':
            a_arb.append((id_, f, a, b, im['apercu']))
        stats[(src, final['v'] if final else '-')] += 1
        res.setdefault(id_, []).append({'fichier': f, 'apercu': im['apercu'], 'p1': a, 'p2': b,
                                        'arbitre': r, 'final': final, 'source': src})

json.dump(res, open(A + '_consolide.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
with open(A + '_a-arbitrer.tsv', 'w', encoding='utf8') as o:
    for id_, f, a, b, ap in a_arb:
        o.write('\t'.join([id_, f, ap, f"p1={a['v']}/{a['motif']}: {a['desc']}", f"p2={b['v']}/{b['motif']}: {b['desc']}"]) + '\n')
print('bilan', dict(stats))
print('a arbitrer', len(a_arb), '| manques', len(manques))
for m in manques[:40]:
    print('  manque', *m)
