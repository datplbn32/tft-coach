import sys,time; sys.path[:0]=['tft']
import numpy as np, cv2, items
from PIL import Image
it=items.Items('data')
for f in ('s31','s32','s13','s14','s23','s28'):
    im=Image.open(f'shots/{f}.png').convert('RGB')
    a=np.array(im)[130:800,350:1570,::-1].copy(); t=time.time(); out=[]
    for k,p in it.pic.items():
        for sz in (30,32):
            T=np.array(p.resize((sz,sz)))[3:-3,3:-3,::-1].copy()
            r=cv2.matchTemplate(a,T,cv2.TM_CCOEFF_NORMED)
            for y,x in zip(*np.where(r>.6)): out.append((float(r[y,x]),int(x)+350+sz//2-3,int(y)+130+sz//2-3,k.split('_')[-1],sz))
    out.sort(reverse=True); keep=[]
    for o in out:
        if all(abs(o[1]-q[1])>16 or abs(o[2]-q[2])>16 for q in keep): keep.append(o)
    print(f,round(time.time()-t,2)); [print('  ',round(o[0],2),*o[1:]) for o in keep[:14]]
