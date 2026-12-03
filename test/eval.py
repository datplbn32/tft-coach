import sys,glob; sys.path[:0]=['tft']
import numpy as np, cv2
from pathlib import Path
from PIL import Image
import units,roster
arena=units.arr(Image.open('data/arena.png'))
small=arena[150:860:4,330:1500:4].astype(np.int16)
def locate(c):
    q=c[::4,::4].astype(np.int16); h,w=q.shape[:2]
    W=np.lib.stride_tricks.sliding_window_view(small,(h,w),axis=(0,1))   # H,W,3,h,w
    best=(1e9,0,0)
    for yy in range(W.shape[0]):
        d=np.abs(W[yy].transpose(0,2,3,1)-q).max(3).reshape(W.shape[1],-1)
        m=np.partition(d,d.shape[1]*35//100,axis=1)[:,d.shape[1]*35//100]
        k=int(m.argmin())
        if m[k]<best[0]: best=(float(m[k]),yy,k)
    b=(1e9,0,0); Y,X=best[1]*4+150,best[2]*4+330
    for y in range(max(150,Y-5),Y+6):
        for x in range(max(330,X-5),X+6):
            r=arena[y:y+116,x:x+100]
            if r.shape!=c.shape: continue
            v=np.percentile(np.abs(r.astype(int)-c).max(2),35)
            if v<b[0]: b=(float(v),x,y)
    return (b[1],b[2],b[0])
D=[]
for f in sorted(glob.glob('data/units/*/*.png')):
    c=units.arr(Image.open(f)); x,y,v=locate(c); D.append((Path(f).parent.name,c,x,y,v,f))
[print(d[0],d[2]-0,d[3],round(d[4])) for d in D[::5]]; print(len(D),'ảnh; sai lệch nền',np.percentile([d[4] for d in D],[50,90,100]).round(0))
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
for soft in (0,1):
  for clean in (0,1):
    F=[(n,feat(c,x,y,soft,clean),f) for n,c,x,y,v,f in D]
    F=[t for t in F if t[1] is not None]
    # thử: bỏ các ảnh học cùng lúc (trong 15 giây) để không tự so với chính mình
    R=[]
    for n,p,f in F:
        t=int(Path(f).stem); ds={}
        for m,q,g in F:
            if abs(int(Path(g).stem)-t)<15000: 
                if m==n: continue
            d=units.dist(p,q); ds[m]=min(ds.get(m,9),d)
        if n not in ds: continue
        o=min((v,k) for k,v in ds.items() if k!=n); R.append((ds[n],o[0]))
    R=np.array(R)
    print('mềm',soft,'lọc',clean,'n',len(R),'đúng nhất',(R[:,0]<R[:,1]).mean().round(2),'cùng',np.percentile(R[:,0],[50,75,90]).round(2),'khác',np.percentile(R[:,1],[0,10,50]).round(2))
    for L,G in ((.3,.08),(.35,.08),(.4,.08),(.45,.08),(.4,.05),(.45,.1)):
        ok=((R[:,0]<L)&(R[:,1]-R[:,0]>G)).mean(); bad=((R[:,1]<L)&(R[:,0]-R[:,1]>G)).mean(); print('  ',L,G,'nhận',ok.round(2),'sai',bad.round(3))
