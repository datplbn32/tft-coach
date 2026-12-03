import sys,json; sys.path[:0]=['tft']
from pathlib import Path
from PIL import Image
import roster,bench,units,advice,reader,items,carousel,meta,enemy
bn=bench.Bench('data/empty_bench.png','data/bench_sigs.json'); it=items.Items('data'); eye=units.Units('data'); ex=json.load(open('data/learned.json',encoding='utf8'))
def run(f,board=None):
    im=Image.open(f).convert('RGB'); r=reader.read(im)
    if not r['shop']: print(f,'không shop'); return
    sh=[advice.fix_name(x) for x in r['shop']]; c=advice.read_counts(im,reader.ocr,reader.prep)
    t=roster.Team(bn,'data/panel.json','x'); t.save=lambda *a:None; t.eye=eye; t.extra=ex; t.board=board or []
    h=items.at_home(im,bn.empty); low=[b for b in roster.find_bars(im) if b[1]>=685]; U=[]
    for i,x in enumerate(bench.X):
        s=bench.signature(im,bn.empty,x)
        if s: b=[b for b in low if abs(b[0]+45-x)<50]; U.append((i+1,(eye.name(im,b[0]) if len(b)==1 else None) or bn.name(s),s))
    for _ in range(4): t.update(im,U,c)
    o=roster.orders(t,im,r['level'],r['gold'],sh,c,r['round'],r['xp'],meta.COST,r['hp'],reader.free_rolls(im,reader.read.dx))
    print(Path(f).name,r['round'],'sân',round(h,1),'bàn',[n for *_,n in t.board],'/',len(t.bars),'đồ dùng',it.tools(im)); [print('     ',x) for x in o+it.tips(it.read(im),t,im,it.tools(im))]
    return t
B=[(628,362,'Ekko'),(749,322,'Nasus'),(879,338,'Kennen'),(991,346,'Sett'),(1113,320,'Galio'),(1230,346,'Sett'),(663,586,'Ezreal'),(1068,569,'Neeko')]
t=run('shots/chat/19.png',B)
D='captures/tran_20261203_211600/'
for k in ('3-3','4-7','5-1','5-3','5-5','5-6'): run(D+k+'_shop.png')
im=Image.open('shots/chat/21.png').convert('RGB'); c=items.read_choice(im,reader.ocr,reader.prep,it); t.load={(1068,569):2}
print('chọn đồ',c,it.read(im),carousel.pick([k for _,k in c],it.read(im),it,t))
print('không nhầm:',[p.name for p in Path('shots/chat').glob('*.png') if p.name!='21.png' and items.read_choice(Image.open(p).convert('RGB'),reader.ocr,reader.prep,it) is not None])
for k in ('19','22'): print(k,[(b,it.worn(Image.open(f'shots/chat/{k}.png').convert('RGB'),b)) for b in roster.find_bars(Image.open(f'shots/chat/{k}.png').convert('RGB')) if b[1]<685])
print([advice.fix_name(x) for x in ('Rakan ¬','Rakan:.:. . -','llao¡','Ekko "',"Kai'Sa",'Vi','Zac','Lee Sin')])
