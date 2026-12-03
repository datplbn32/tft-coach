import sys,glob,time,os; sys.path[:0]=['tft']
import advice,meta,reader,cards
from PIL import Image
P=sorted(glob.glob('captures/*/[1-6]-*_shop.png')); D=[]
for p in P:
    i=Image.open(p).convert('RGB'); r=reader.read(i)
    if r['shop']: D.append((p.split(os.sep)[-2],i,[advice.fix_name(x) for x in r['shop']],reader.read.dx))
ok=no=bad=0; c=cards.Cards('test/none.npz'); c.file='test/none.npz'; T=0;k=0
for m,i,s,dx in D:                       # như chơi thật: đoán trước, học sau
    t=time.time(); g=c.shop(i,dx); T+=time.time()-t; k+=1
    for a,b in zip(g,s):
        if b is None or b and b not in meta.UNITS: continue
        if a is None: no+=1
        elif a==b: ok+=1
        else: bad+=1; print('SAI',m,a,b)
    c.learn(i,s,dx,meta.UNITS)
print('đúng',ok,'chưa biết',no,'sai',bad,'| tên đã nhớ',len(c.mem),'| mỗi lần',round(T/k,3),'giây')
os.path.exists('test/none.npz') and os.replace('test/none.npz','data/cards.npz')
