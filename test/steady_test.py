"""Chạy lại nhật ký lệnh của trận: đếm số lần một lệnh hiện rồi biến mất trong 4 giây."""
import sys; sys.path[:0]=['tft']
import json,glob,re
from steady import Steady
def acts_of(d):
    a=dict(up=[],down=[],sell=set(),buy=[],item=[],box=[],xp=0)
    for t in d['lenh']:
        names=lambda: [re.sub(r' \(.*','',x).strip() for x in re.split(r', (?![^(]*\))',t.split(':',1)[1])]
        if t.startswith('LÊN BÀN'): a['up']=names()
        elif t.startswith('XUỐNG'): a['down']=names()
        elif t.startswith('MUA:'): a['buy']=names()
        elif t.startswith('BÁN:'): a['sell']={int(i) for i in re.findall(r'ô (\d)',t)}
    return a
def flips(seq):
    bad=0; born={}; prev=set()
    for t,k in seq:
        for x in k-prev: born[x]=t
        bad+=sum(t-born[x]<4 for x in prev-k); prev=k
    return bad
tot=[0,0]; wait=[]
for p in glob.glob('captures/*/lenh.jsonl'):
    S=Steady(); A=[];B=[]; D=[json.loads(l) for l in open(p,encoding='utf8')]
    for d in D:
        a=acts_of(d); L=[t for t in d['lenh'] if t.startswith(('LÊN','XUỐNG','MUA:','BÁN:'))]
        key=lambda x:{('up',n) for n in x['up']}|{('down',n) for n in x['down']}|{('sell',i) for i in x['sell']}|{('buy',n) for n in x['buy']}
        n=[x for x in d['ghe']]; _,o=S.feed(L,a,dict(enumerate(n,1)),d['ban'],a['buy'],[])
        A.append((d['t'],key(a))); B.append((d['t'],key(o)))
    f=(flips(A),flips(B)); tot[0]+=f[0]; tot[1]+=f[1]; print(p[-35:],len(D),'lần đổi; hiện rồi mất <4s: trước',f[0],'sau',f[1])
# luật
S=Steady(); a=dict(up=['Lux'],down=['Zoe'],buy=['Garen','Jax'],sell={2},item=[],box=[('GIỮ',[1],None)],xp=2)
L=['LÊN BÀN: Lux','XUỐNG GHẾ: Zoe','MUA: Garen (đủ 3 con lên sao), Jax (thành đôi)','BÁN: X (ô 2)','MUA XP: dùng 8 vàng','GIỮ: Kiếm']
f=lambda L,a,b={1:'Lux',2:'X'},bd=('Zoe',),sh=('Garen','Jax'),h=('p','k'): S.feed(L,a,b,list(bd),list(sh),list(h))
r=f(L,a); print('lần 1:',r); r=f(L,a); print('lần 2:',r)
e=dict(up=[],down=[],buy=[],sell=set(),item=[],box=[],xp=0)
r=f([],e); print('mất 1 lần:',r); r=f([],e); print('mất 2 lần:',r)
f(L,a);f(L,a); r=f([],e,b={2:'X'},bd=('Lux',),sh=('Jax',)); print('đã làm xong (lên bàn, mua Garen):',r[1])
