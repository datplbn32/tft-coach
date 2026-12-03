import sys,glob,os
from PIL import Image, ImageChops
d=sys.argv[1]
for k,n in ((5,'s41'),(6,'s42')):
    p=os.path.join(d,f'{k}.webp')
    if os.path.exists(p): Image.open(p).convert('RGB').save(f'shots/{n}.png')
empty=Image.open('shots/s5.png').convert('RGB')
X=[425,543,660,778,897,1015,1133,1251,1372]
def sig(im,x):
    box=(x-48,722,x+48,812)
    a=im.crop(box); e=empty.crop(box)
    m=ImageChops.difference(a,e); r,g,b=m.split(); m=ImageChops.lighter(ImageChops.lighter(r,g),b)
    A=list(a.convert('HSV').getdata()); M=list(m.getdata()); h=[0.0]*48; n=0
    for (hh,s,v),q in zip(A,M):
        if q<40: continue
        n+=1
        h[(hh*8//256)*4+(s//128)*2+(v//128) if s>50 else 32+v*16//256]+=1
    return n,[c/max(n,1) for c in h]
dist=lambda p,q:sum(abs(a-b) for a,b in zip(p,q))/2
S={}
for f in ('s5','s41','s42','s30','s23','s28'):
    if not os.path.exists(f'shots/{f}.png'): continue
    im=Image.open(f'shots/{f}.png').convert('RGB'); S[f]=[sig(im,x) for x in X]; print(f,[n for n,_ in S[f]])
for a,b in (('s42','s42'),('s41','s42'),('s28','s30')):
    if a not in S or b not in S: continue
    print(a,'x',b)
    for i in range(9): print(i+1,[f'{dist(S[a][i][1],S[b][j][1]):.2f}' for j in range(9)])
