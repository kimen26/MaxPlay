import json, os, sys, glob
from PIL import Image, ImageDraw, ImageFont
R='C:/ProjetsPerso/Claude_Projects/MaxPlay/site/img/dinos/'
A='C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/audit/'
F=json.load(open(A+'_fiches.json',encoding='utf8'))
try: font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',22)
except Exception: font=ImageFont.load_default()
MAIN=['','_headshot','_manger','_ecosysteme','_funfact','_paris']
def load(p):
    im=Image.open(p)
    if im.mode in ('RGBA','LA','P'):
        im=im.convert('RGBA'); bg=Image.new('RGB',im.size,(235,235,235)); bg.paste(im,mask=im.split()[-1]); im=bg
    else: im=im.convert('RGB')
    return im
def sheet(items,out,cols=3,w=560):
    if not items: return None
    tiles=[]
    for lab,im in items:
        t=im.copy(); t.thumbnail((w,w)); 
        c=Image.new('RGB',(w,t.height+34),'white'); c.paste(t,((w-t.width)//2,34))
        ImageDraw.Draw(c).text((6,5),lab,fill='black',font=font); tiles.append(c)
    rows=[tiles[i:i+cols] for i in range(0,len(tiles),cols)]
    H=sum(max(t.height for t in r) for r in rows)+6*len(rows)
    S=Image.new('RGB',(cols*w+6*(cols-1),H),(60,60,60)); y=0
    for r in rows:
        x=0
        for t in r: S.paste(t,(x,y)); x+=w+6
        y+=max(t.height for t in r)+6
    S.save(out,quality=88); return out
report={}
for id,d in F.items():
    b=d['base']; D=A+id+'/'; os.makedirs(D+'img',exist_ok=True)
    files=[]
    for p in sorted(glob.glob(R+'paleoart/'+b+'.webp')+glob.glob(R+'paleoart/'+b+'_*.webp')): files.append(('paleoart',p))
    for sub,pat in [('bebes',b+'_bebe.*'),('sprites',b+'_sprite.*'),('sprites',b+'_tete.*'),('ombres',b+'_ombre.*'),('traces',b+'_trace.*')]:
        for p in glob.glob(R+sub+'/'+pat): files.append((sub,p))
    for g in d['grok']+d['wiki']: files.append((g['file'].split('/')[0],R+g['file']))
    groups={'A':[],'B':[],'C':[],'D':[]}; listed=[]; skipped=[]
    for sub,p in files:
        name=os.path.basename(p); key=sub+'/'+name
        if not os.path.exists(p): skipped.append(key+' (ABSENT)'); continue
        if p.endswith('.svg'):
            try:
                import cairosvg, io; im=Image.open(io.BytesIO(cairosvg.svg2png(url=p,output_width=1024))); im=load_buf(im)
            except Exception: skipped.append(key+' (SVG non rendu)'); continue
        else:
            try: im=load(p)
            except Exception as e: skipped.append(key+' (illisible %s)'%e); continue
        big=im.copy(); big.thumbnail((1280,1280)); jp=D+'img/'+sub+'__'+os.path.splitext(name)[0]+'.jpg'; big.save(jp,quality=90)
        listed.append({'fichier':key,'apercu':jp,'taille_px':im.size})
        stem=os.path.splitext(name)[0]
        if sub=='paleoart' and stem[len(b):] in MAIN: g='A'
        elif sub=='paleoart': g='B'
        elif sub in ('grok','wiki'): g='D'
        else: g='C'
        groups[g].append((key,im))
    order={k:i for i,k in enumerate(MAIN)}
    groups['A'].sort(key=lambda t: order.get(os.path.splitext(os.path.basename(t[0]))[0][len(b):],9))
    sheets=[sheet(groups[g],D+'planche-'+g+'.jpg') for g in 'ABCD']
    report[id]={'images':listed,'absents_ou_non_rendus':skipped,'planches':[s for s in sheets if s]}
    json.dump({**d,**report[id]},open(D+'dossier.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
json.dump(report,open(A+'_index.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print(sum(len(r['images']) for r in report.values()),'images;', sum(len(r['absents_ou_non_rendus']) for r in report.values()),'sautées')
for k,r in report.items():
    if r['absents_ou_non_rendus']: print(k,r['absents_ou_non_rendus'])
