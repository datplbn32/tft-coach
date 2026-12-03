import sys,glob; sys.path[:0]=['tft']
import numpy as np, cv2
from PIL import Image
import carousel,items
it=items.Items('data'); c=carousel.Carousel(it)
for p in ['captures/cho_da_lay.webp']+sorted(glob.glob('captures/*/*_cho*.png')):
    i=Image.open(p).convert('RGB'); a=np.array(i).astype(int)
    m=((a[...,2]>120)&(abs(a[...,0]-.29*a[...,2])<14)&(abs(a[...,1]-.385*a[...,2])<14)).astype(np.uint8); m[:130]=0; m[900:]=0
    n,_,s,_=cv2.connectedComponentsWithStats(m)
    b=[tuple(map(int,q)) for q in s[1:] if q[2]>=12 and 6<=q[3]<=20 and q[4]>0.7*q[2]*q[3]]
    raw=np.array(i)[130:800,350:1570,::-1].copy()
    hits=[]
    for k in c.t:
        for h in c.one(raw,k):
            if all(abs(h[1]-q[1])>16 or abs(h[2]-q[2])>16 for q in hits): hits.append(h)
    print(p[-32:],'thanh mình',b,'| đồ cách chỗ đứng',sorted((round(((h[1]-(b[0][0]+40))**2+(h[2]-(b[0][1]+90))**2)**.5),h[3][9:]) for h in hits)[:3] if b else '')
