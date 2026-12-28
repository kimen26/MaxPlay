# Planche contact : python planche.py A
import sys
from PIL import Image
l=sys.argv[1]
n=[f'{l}-360-1-arret',f'{l}-360-2-joue',f'{l}-360-3-options-sans-paroles',f'{l}-360-paroles',f'{l}-360-liste',f'{l}-320-2-joue']
im=[Image.open(f'captures/{x}.png').convert('RGB') for x in n]
im=[i.resize((420,int(i.height*420/i.width))) for i in im]
p=Image.new('RGB',(430*len(im),max(i.height for i in im)),'white')
for k,i in enumerate(im): p.paste(i,(430*k,0))
p.save(f'captures/{l}-planche.png')
