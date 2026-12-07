"""Rapport HTML local autonome de la revue des images dino (règle machine : pas d'Artifact).
Images retirées : vignette intégrée en base64 (le fichier n'existe plus). Images à refaire : lien relatif vers site/."""
import json, base64, io, html, os, collections
from PIL import Image
A = 'C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/audit/'
M = 'C:/ProjetsPerso/Claude_Projects/MaxPlay/'
OUT = M + 'studio/dino/docs/handoffs/rapports/2026-12-06-revue-images-dino.html'
REL = '../../../../../site/img/dinos/'
res = json.load(open(A + '_consolide.json', encoding='utf8'))
sup = json.load(open(A + '_suppressions.json', encoding='utf8'))
suppr = {(i, f) for i, f, _, _ in sup['supprimees']}
fiches = json.load(open(A + '_fiches.json', encoding='utf8'))
fam = [l.rstrip('\n').split('\t') for l in open(M + 'studio/dino/content/sources/_audit-images-2026-12/verdicts/_familles.main.tsv', encoding='utf8') if l.strip()]


def vignette(p):
    im = Image.open(p).convert('RGB'); im.thumbnail((360, 360))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=70)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def e(s):
    return html.escape(s or '')


cpt = collections.Counter(); par_motif = collections.Counter(); blocs = []
for id_, L in sorted(res.items(), key=lambda t: fiches[t[0]]['name']):
    lignes = []
    for x in L:
        f = x['final']
        if (id_, x['fichier']) in suppr:
            etat = 'retiree'
        elif f and f['v'] != 'OK':
            etat = 'refaire'
        elif not f:
            etat = 'indecis'
        else:
            cpt['ok'] += 1; continue
        cpt[etat] += 1
        motif = (f or {}).get('motif', '-'); par_motif[motif] += 1
        src = vignette(x['apercu']) if etat == 'retiree' else REL + x['fichier']
        avis = ' · '.join(f"{k} : {e(x[k]['v'])} {e(x[k]['motif'])} — {e(x[k]['desc'])}" for k in ('p1', 'p2', 'arbitre') if x.get(k))
        lignes.append(f'<li class="{etat}"><img loading="lazy" src="{src}" alt=""><div><b>{e(x["fichier"])}</b>'
                      f'<span class="tag {etat}">{ {"retiree":"Retirée","refaire":"À refaire","indecis":"À trancher"}[etat] } · {e(motif)}</span>'
                      f'<p>{e((f or {}).get("desc",""))}</p><details><summary>Avis</summary><p>{avis}</p></details></div></li>')
    if lignes:
        d = fiches[id_]
        blocs.append(f'<section id="{id_}"><h2>{e(d["name"])} <small>{e(d["full"])} · {d["taille_m"]} m · {e(d["epoque"])}</small></h2><ul>{"".join(lignes)}</ul></section>')

fam_html = ''.join(f'<li class="{"refaire" if v != "OK" else "ok"}"><img src="{REL}{e(f)}" alt=""><div><b>{e(f)}</b><span class="tag {"refaire" if v!="OK" else "ok"}">{e(v)} · {e(m)}</span><p>{e(d)}</p></div></li>' for f, v, m, d in fam if v != 'OK')
total = sum(len(L) for L in res.values())
doc = f'''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Revue des images dino — 2026-12-06</title><style>
body{{font:1rem/1.5 system-ui,sans-serif;margin:0;padding:1rem;background:#f6f4ef;color:#1d1d1d}}
h1{{font-size:1.4rem}} h2{{font-size:1.15rem;margin:1.5rem 0 .5rem}} h2 small{{font-weight:400;color:#555;font-size:.85rem}}
ul{{list-style:none;padding:0;display:grid;gap:.75rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr))}}
li{{background:#fff;border-radius:.5rem;padding:.6rem;display:flex;gap:.6rem;border-left:.4rem solid #999}}
li.retiree{{border-color:#b3261e}} li.refaire{{border-color:#a15c00}} li.indecis{{border-color:#555}}
li img{{width:7rem;height:auto;object-fit:contain;flex-shrink:0;background:#eee;border-radius:.3rem}}
b{{word-break:break-all;font-size:.85rem}} p{{margin:.3rem 0;font-size:.9rem}}
.tag{{display:inline-block;margin-left:.3rem;padding:0 .4rem;border-radius:.3rem;font-size:.8rem;color:#fff;background:#555}}
.tag.retiree{{background:#b3261e}} .tag.refaire{{background:#8a4f00}}
.resume{{background:#fff;padding:.8rem;border-radius:.5rem}} details{{font-size:.85rem;color:#444}} summary{{cursor:pointer;min-height:2rem}}
nav a{{display:inline-block;margin:.15rem;padding:.4rem .6rem;background:#fff;border-radius:.3rem;color:#1d1d1d;min-height:2rem}}
</style></head><body>
<h1>Revue de toutes les images dino</h1>
<div class="resume"><p>{total} images de {len(res)} animaux, vues une à une par deux relecteurs indépendants (Sonnet puis Haiku), désaccords tranchés par un arbitre Opus, puis par l'orchestrateur pour les schémas Wikimedia.</p>
<p><b>{cpt["ok"]}</b> justes · <b>{cpt["retiree"]}</b> retirées du site (style raté ou ancienne génération) · <b>{cpt["refaire"]}</b> à refaire (gardées en attendant) · <b>{cpt["indecis"]}</b> à trancher.</p>
<p>En plus : 13 images Grok de la même ancienne série, rangées sous 5 bêtes absentes de l'encyclopédie (Compsognathus, Gorgosaurus, Psittacosaurus, Styracosaurus, Suchomimus), ne s'affichaient nulle part ; retirées aussi. Le dossier Grok est vide.</p>
<p>Les scènes « à refaire » restent en ligne : sans elles, la fiche perdrait une vue (Paris, repas, point d'eau). Elles se refont d'après le gros plan validé.</p>
<p>Motifs :{" · ".join(f"{e(k)} {v}" for k, v in par_motif.most_common())}</p></div>
<nav>{"".join(f'<a href="#{s.split(chr(34))[1]}">{s.split("<h2>")[1].split(" <small>")[0]}</a>' for s in blocs)}</nav>
<section><h2>Emblèmes des familles</h2><ul>{fam_html}</ul></section>
{"".join(blocs)}
</body></html>'''
open(OUT, 'w', encoding='utf8').write(doc)
print(OUT, dict(cpt))
