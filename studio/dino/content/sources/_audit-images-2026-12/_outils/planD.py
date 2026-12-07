import glob,os,sys,json
sys.path.insert(0,os.path.dirname(__file__))
A='C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/audit/'
from PIL import Image
exec(open(os.path.join(os.path.dirname(__file__),'build.py'),encoding='utf8').read().split('report={}')[0])
for d in sorted(glob.glob(A+'*/')):
    fs=sorted(glob.glob(d+'img/grok__*')+glob.glob(d+'img/wiki__*'))
    if fs: sheet([(os.path.basename(f).replace('__','/'),load(f)) for f in fs],d+'planche-D.jpg')
    # dossier: ajouter les SVG rendus
    p=d+'dossier.json'; j=json.load(open(p,encoding='utf8'))
    for f in glob.glob(d+'img/wiki__*.png'):
        f=f.replace(chr(92),'/')
        if not any(x['apercu']==f for x in j['images']):
            j['images'].append({'fichier':'wiki/'+os.path.basename(f)[6:-4]+'.svg','apercu':f,'taille_px':'svg'})
    j['absents_ou_non_rendus']=[]
    json.dump(j,open(p,'w',encoding='utf8'),ensure_ascii=False,indent=1)
print('ok')
