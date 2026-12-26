# Ajoute un S final : prend le S du mot voisin (meme voix, meme chanson), sans l'orchestre (>3,5 kHz), et le pose apres la voyelle.
import sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt
src,dst,de,a,pose,gain=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:7])
x,sr=sf.read(src);h=sosfiltfilt(butter(6,3500,'high',fs=sr,output='sos'),x,axis=0)
s=h[int(de*sr):int(a*sr)].copy();n=len(s)
env=np.ones(n);f1=int(.03*sr);f2=int(.09*sr);env[:f1]=np.sin(np.linspace(0,np.pi/2,f1))**2;env[-f2:]=np.cos(np.linspace(0,np.pi/2,f2))**2
i=int(pose*sr);x[i:i+n]+=s*env[:,None]*gain
print('crete',abs(x).max());sf.write(dst,np.clip(x,-1,1),sr)
