# Usage : python _reparer.py sortie.wav (original.wav = MP3 du site d'avant decode en WAV, a cote)
import sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt
o,sr=sf.read('original.wav');y=o.copy();N=lambda t:int(round(t*sr))
# 1. S en trop apres « dinos » : l'aigu redescend au niveau de ce qui precede
hp=butter(4,3000,'high',fs=sr,output='sos')
for a,b in((23.025,23.145),(44.215,44.385),(101.835,101.985),(188.60,188.725)):
    i,j=N(a),N(b);h=sosfiltfilt(hp,o[i-sr:j+sr],axis=0)[sr:-sr]
    ref=sosfiltfilt(hp,o[N(a-.4):N(a+.1)],axis=0)[N(.28):N(.38)]
    g=min(.35,np.sqrt((ref**2).mean()/(h**2).mean()));e=np.ones(j-i);f=N(.015);e[:f]=np.linspace(0,1,f);e[-f:]=np.linspace(1,0,f)
    y[i:j]-=h*(1-g)*e[:,None];print('S',a,'gain %.2f'%g)
# 2. dates mangees : remonter la phrase sur la grille (100 a la minute, 1 temps = 0,6 s)
def pose(src,dst,L,f=.03,gain=1.):
    n=N(L);i,j=N(src),N(dst);k=N(f);w=np.ones(n);r=np.sin(np.linspace(0,np.pi/2,k))**2;w[:k]=r;w[-k:]=r[::-1]
    y[j:j+n]=y[j:j+n]*(1-w[:,None])+o[i:i+n]*w[:,None]*gain
rms=lambda a,b:np.sqrt((o[N(a):N(b)]**2).mean())
SH=float(sys.argv[2]) if len(sys.argv)>2 else .6
for d,s0,s1,(q0,q1) in((110.4,157.00,157.99,(156.0,163)),(168.0,214.61,215.61,(213.6,220.6))):
    g=rms(q0,q1)/rms(q0-d,q1-d);print('niveau',round(g,2))
    mil=48.31+d
    pose(46.50,46.50+d,49.80-46.50,.05,g)          # « il y a … millions d'annees » du refrain 1
    pose(s0,s0+SH,s1-s0,.03)                        # « soixante-dix / six » du refrain, un temps plus loin
sf.write(sys.argv[1],np.clip(y,-1,1),sr);print('crete',abs(y).max())
