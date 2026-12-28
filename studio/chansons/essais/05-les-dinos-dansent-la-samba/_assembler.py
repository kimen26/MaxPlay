# Usage : python assembler.py sortie.wav D=fichier.wav B=... C=...  (original.wav + prises rechantees a cote)
# Une prise = 12 s gardees + la phrase rechantee + 8 s gardees. On passe de l'original a la prise pendant les parties gardees,
# ou les deux disent la meme chose : pas de coupure dans la musique.
import sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt
o,sr=sf.read('original.wav');y=o.copy();N=lambda t:int(round(t*sr));RETARD=.025;AVANT=12;FONDU=.15
P={'D':(90.92,95.72),'B':(156.32,162.92),'C':(213.92,220.52)}
hp=butter(4,3000,'high',fs=sr,output='sos')
for a,b in((23.025,23.145),(44.215,44.385),(101.835,101.985),(188.60,188.725)):   # S en trop apres « dinos »
    i,j=N(a),N(b);h=sosfiltfilt(hp,o[i-sr:j+sr],axis=0)[sr:-sr];ref=sosfiltfilt(hp,o[N(a-.4):N(a+.1)],axis=0)[N(.28):N(.38)]
    g=min(.35,np.sqrt((ref**2).mean()/(h**2).mean()));e=np.ones(j-i);f=N(.015);e[:f]=np.linspace(0,1,f);e[-f:]=np.linspace(1,0,f);y[i:j]-=h*(1-g)*e[:,None]
for s in sys.argv[2:]:
    k,f=s.split('=');a,b=P[k];x,_=sf.read(f);d=a-AVANT-RETARD           # temps chanson = temps prise + d
    r=lambda z,u,v:np.sqrt((z[N(u):N(v)]**2).mean())
    g=np.sqrt(r(o,a-6,a-.5)/r(x,a-6-d,a-.5-d)*r(o,b+.5,b+6)/r(x,b+.5-d,b+6-d))
    u,v=a-.2,b+.2;n=N(v-u);p=x[N(u-d):N(u-d)+n]*g;q=N(FONDU);w=np.ones(n);t=np.linspace(0,np.pi/2,q);w[:q]=np.sin(t);w[-q:]=np.cos(t);c=np.zeros(n);c[:q]=np.cos(t);c[-q:]=np.sin(t)
    i=N(u);y[i:i+n]=y[i:i+n]*c[:,None]+p*w[:,None];print(k,'niveau %.2f'%g)
print('crete',abs(y).max(),'secondes',len(y)/sr);sf.write(sys.argv[1],np.clip(y,-1,1),sr)
