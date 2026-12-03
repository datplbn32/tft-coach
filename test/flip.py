"""Mua theo lệnh xong, 5 lần đọc tiếp có bị bảo bán con đó không."""
import sys,glob,os,json,collections; sys.path[:0]=[sys.argv[1]] if len(sys.argv)>1 else ['tft']
from PIL import Image
import roster,bench,items,units,meta,advice
bn=bench.Bench('data/empty_bench.png','test/ts.json'); e=units.Units('data'); C=collections.Counter()
for p in sorted(glob.glob('captures/*/*_shop.png')):
    im=Image.open(p).convert('RGB')
    if items.at_home(im,bn.empty)>8: continue
    r=json.load(open(p[:-3]+'json',encoding='utf8')); bars=roster.find_bars(im)
    t=roster.Team(bn,'data/panel.json','x'); t.eye=e; t.bars=[b for b in bars if b[1]<685]; t.board=[(*b,n) for b in t.bars for n in [e.name(im,b)] if n]
    if len(t.board)<len(t.bars):                       # cho biết hết bàn để mọi lệnh đều chạy
        t.bars=[u[:2] for u in t.board]
    us=[]
    for b in bars:
        if b[1]>=685:
            n=e.name(im,b)
            if n: us.append((min(range(9),key=lambda k:abs(bench.X[k]-b[0]-45))+1,n,0))
    shop=[advice.fix_name(x) for x in r['shop'] or []]; counts={}
    for _,_,n in t.board:
        for q in meta.UNITS.get(n,[]): c=counts.get(q,(0,2))[0]+1; counts[q]=(c,2 if c<2 else 4)
    if not t.board: continue
    for lv in {r['level'] or 4,len(t.board)}:
      for extra in (0,4):                            # ghế thưa / ghế gần đầy
        t.told={}; t.target=meta.Target(); t.units=list(us)
        for k in range(1,10):
            if extra and len(t.units)<8 and k not in {i for i,_,_ in t.units}: t.units.append((k,['Lillia','Gnar','Kayn','Olaf','Varus','Elise','Sett','Jax','Lux'][k-1],0))
        roster.orders(t,im,lv,r['gold'],shop,counts,r['round'],r['xp'],meta.COST,r['hp'])
        for n in list(t.acts['buy']):
            C['lệnh mua']+=1
            fr=[k for k in range(1,10) if k not in {i for i,_,_ in t.units}]
            if not fr: continue
            keep=list(t.units); told=dict(getattr(t,'told',{})); t.units=keep+[(fr[0],n,0)]; sh=list(shop); sh[sh.index(n)]=''; bad=False
            st,nd=map(int,r['round'].split('-'))
            for k in range(3):
                roster.orders(t,im,lv,(r['gold'] or 10)-meta.COST.get(n,1),sh if k==0 else ['']*5,counts,f'{st}-{min(7,nd+k)}',r['xp'],meta.COST,r['hp'])
                bad|=any(m==n and i in t.acts['sell'] for i,m,_ in t.units)
            if bad: C['bị bảo bán ngay']+=1; print(os.path.basename(p),lv,n)
            t.units=keep; t.told=told
print(dict(C))
