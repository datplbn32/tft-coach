import sys,glob,json; sys.path[:0]=['tft']
from pathlib import Path
from PIL import Image
import roster,bench,units,advice,reader,items,augment,pool
bn=bench.Bench('data/empty_bench.png','data/bench_sigs.json'); it=items.Items('data'); eye=units.Units('data')
D='captures/tran_20261203_211600/'
fs=[D+'4-5_shop.png',D+'4-6_shop.png',D+'4-7_chua_chac.png']
for f in fs:
    im=Image.open(f).convert('RGB'); r=reader.read(im)
    if items.at_home(im,bn.empty)>8 or not r['shop']: print(f[-14:],'bỏ qua'); continue
    t=roster.Team(bn,'data/panel.json','x'); t.save=lambda *a:None; t.eye=eye; t.extra=json.load(open('data/learned.json',encoding='utf8')); t.board=[]
    c=advice.read_counts(im,reader.ocr,reader.prep); sh=[advice.fix_name(x) for x in r['shop']]
    low=[b for b in roster.find_bars(im) if b[1]>=685]; U=[]
    for i,x in enumerate(bench.X):
        s=bench.signature(im,bn.empty,x)
        if not s: continue
        b=[b for b in low if abs(b[0]+45-x)<50]; U.append((i+1,(eye.name(im,b[0]) if len(b)==1 else None) or bn.name(s),s))
    for _ in range(4): t.update(im,U,c)
    o=roster.orders(t,im,r['level'],r['gold'],sh,c,r['round'],r['xp'],json.load(open('data/costs.json',encoding='utf8')),r['hp'])
    print(f[-14:],r['round'],r['hp'],'| bàn',[n for *_,n in t.board],len(t.bars),'| ghế',[n for _,n,_ in U]); print('    ',o+it.tips(it.read(im),t,im)); 
