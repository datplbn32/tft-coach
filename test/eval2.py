import sys,glob; sys.path[:0]=['tft']
import numpy as np, cv2
from pathlib import Path
from PIL import Image
import units,roster
arena=units.arr(Image.open('data/arena.png'))
def locate(c):
    # tìm chỗ nền khớp nhất: ảnh rộng 100 cao 116, chỉ so viền ngoài
    m=np.zeros(c.shape[:2],np.uint8); m[:, :14]=255; m[:,-14:]=255
    best=None
    sub=arena[150:860,330:1500]
    r=cv2.matchTemplate(sub,c,cv2.TM_SQDIFF,mask=cv2.merge([m]*3)); _,_,loc,_=cv2.minMaxLoc(r)
    v=r[loc[1],loc[0]]/(m.sum()/255*3)
    return (loc[0]+330,loc[1]+150,v)
D=[]
for f in sorted(glob.glob('data/units/*/*.png')):
    c=units.arr(Image.open(f)); x,y,v=locate(c); D.append((Path(f).parent.name,c,x,y,v,f))
print(len(D),'ảnh; sai lệch nền',np.percentile([d[4] for d in D],[50,90,100]).round(0))
def feat(c,x,y,soft=True,clean=True,thr=35):
    back=arena[y:y+116,x:x+100]; d=np.abs(c.astype(int)-back).max(2)>thr
    hsv=cv2.cvtColor(c,cv2.COLOR_RGB2HSV).astype(int); h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
    if clean:
        d&=~((h>=92)&(h<=108)&(v>90)&(s>50))      # viền và vòng xanh
        ys=np.arange(y,y+116); d[ys>=810]=False    # vùng nhãn
        k=np.ones((3,3),np.uint8); d=cv2.morphologyEx(d.astype(np.uint8),cv2.MORPH_OPEN,k)>0
    if d.mean()<.06: return None
    out=[]
    n=d.sum()
    for part in (slice(0,58),slice(58,116)):
        q=hsv[part].reshape(-1,3)[d[part].ravel()]
        g=q[:,1]<50
        H=np.bincount(np.minimum(q[~g,0]*16//180,15)*4+(q[~g,1]//128)*2+q[~g,2]//128,minlength=64).astype(float).reshape(16,4)
        G=np.bincount(q[g,2]//16,minlength=16).astype(float)
        if soft:
            H=.6*H+.2*np.roll(H,1,0)+.2*np.roll(H,-1,0)
            G=np.convolve(G,[.25,.5,.25],'same')
        out+= [H.ravel()/n,G/n]
    return np.concatenate(out)
def masked(c,x,y):
    back=arena[y:y+116,x:x+100]; d=np.abs(c.astype(int)-back).max(2)>35
    hsv=cv2.cvtColor(c,cv2.COLOR_RGB2HSV).astype(int); h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
    d&=~((h>=92)&(h<=108)&(v>90)&(s>50)); d[np.arange(y,y+116)>=810]=False
    d=cv2.morphologyEx(d.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
    return cv2.resize((c*d[...,None]).astype(np.float32),(50,58))
def shape(a,b):
    r=cv2.matchTemplate(cv2.copyMakeBorder(a,8,8,8,8,cv2.BORDER_CONSTANT),b[:40],cv2.TM_CCORR_NORMED); return 1-float(r.max())
F=[(n,feat(c,x,y,0,1),masked(c,x,y),int(Path(f).stem)) for n,c,x,y,v,f in D]; F=[t for t in F if t[1] is not None]
A=np.array([[units.dist(p[1],q[1]) for q in F] for p in F]); B=np.array([[shape(p[2],q[2]) for q in F] for p in F]); B=(B+B.T)/2
for w in (0,.5,1,2,99):
    M=B if w==99 else A+w*B; R=[]; W=[]
    for i,(n,_,_,t) in enumerate(F):
        ds={}
        for j,(m,_,_,u) in enumerate(F):
            if i==j or (m==n and abs(u-t)<15000): continue
            ds[m]=min(ds.get(m,9),M[i,j])
        if n not in ds: continue
        o=min((v,k) for k,v in ds.items() if k!=n); R.append((ds[n],o[0])); W.append((n,o[1]))
    R=np.array(R); print('w',w,'đúng nhất',(R[:,0]<R[:,1]).mean().round(2),'cùng',np.percentile(R[:,0],[50,75,90]).round(2),'khác',np.percentile(R[:,1],[0,10,50]).round(2),'sai:',[k for k,r in zip(W,R) if r[0]>=r[1]])
    for G in (.04,.08,.12):
        for L in (.35,.45,.55,.65): print('  ',L,G,'nhận',((R[:,0]<L)&(R[:,1]-R[:,0]>G)).mean().round(2),'sai',((R[:,1]<L)&(R[:,0]-R[:,1]>G)).mean().round(3),end=' |')
        print()
