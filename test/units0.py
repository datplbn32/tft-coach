import sys,glob,os; sys.path[:0]=['tft']
import numpy as np, cv2, roster, items, bench
from PIL import Image
E=Image.open('data/empty_bench.png').convert('RGB')
fs=[f for f in sorted(glob.glob('captures/*/*.png'))+sorted(glob.glob('shots/s[0-9]*.png')) if items.at_home(Image.open(f).convert('RGB'),E)<8]
ims={f:Image.open(f).convert('RGB') for f in fs}
med=np.median(np.stack([np.array(i) for i in ims.values()]),0).astype(np.uint8)
Image.fromarray(med).save('data/arena.png'); print(len(fs),'ảnh sân nhà')
def crop(a,b):
    x,y=b[0]+30,b[1]; return a[y+14:y+130,x-50:x+50]
def feat(a,b):
    c,m=crop(a,b),crop(med,b); 
    d=np.abs(c.astype(int)-m).max(2)>35
    hsv=cv2.cvtColor(c,cv2.COLOR_RGB2HSV); out=[]
    for part in (slice(0,58),slice(58,116)):
        hh=hsv[part].reshape(-1,3)[d[part].ravel()]
        h=np.zeros(96)
        if len(hh):
            g=hh[:,1]<50
            idx=np.where(g,64+hh[:,2]//16,(hh[:,0].astype(int)*16//180)*4+(hh[:,1]//128)*2+hh[:,2]//128)
            h=np.bincount(idx,minlength=96)/max(1,d.sum())
        out.append(h)
    return np.concatenate(out),d.mean()
dist=lambda p,q:np.abs(p-q).sum()/2
S=[]
for f in sorted(glob.glob('captures/*/*.png')):
    if f not in ims: continue
    a=np.array(ims[f]); bars=roster.find_bars(ims[f])
    if roster.planning(bars,[1]): S.append((f,[(b,feat(a,b)) for b in bars]))
pos,neg,acc=[],[],[0,0]
for (f,u),(g,v) in zip(S,S[1:]):
    for b,(p,m) in u:
        if m<.1: continue
        same=[q for c,(q,_) in v if abs(c[0]-b[0])<=3 and abs(c[1]-b[1])<=3]
        oth=[q for c,(q,_) in v if not(abs(c[0]-b[0])<=3 and abs(c[1]-b[1])<=3)]
        if len(same)!=1 or not oth: continue
        s=dist(p,same[0]); o=min(dist(p,q) for q in oth)
        pos.append(s);neg+= [dist(p,q) for q in oth]; acc[0]+=s<o; acc[1]+=1
print('cặp',acc,'cùng',np.percentile(pos,[50,75,90]).round(2),'khác',np.percentile(neg,[1,5,10,50]).round(2))
for t in (.15,.2,.25,.3,.35): print(t,'nhận',round(np.mean(np.array(pos)<t),2),'nhầm mỗi cặp',round(np.mean(np.array(neg)<t),3))
f=sorted(glob.glob('captures/*/5-1_shop.png'))[0]; im=ims.get(f)
if im:
    bars=roster.find_bars(im); W=Image.new('RGB',(110*len(bars),250))
    for i,b in enumerate(bars): W.paste(Image.fromarray(crop(np.array(im),b)),(i*110,0)); W.paste(Image.fromarray(crop(med,b)),(i*110,125))
    W.save('shots/units0.png')
