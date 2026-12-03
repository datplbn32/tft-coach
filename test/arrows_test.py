import sys,glob,json; sys.path[:0]=['tft']
from PIL import Image, ImageDraw
import arrows,roster,bench,items,units,advice,reader,carousel
it=items.Items('data'); bn=bench.Bench('data/empty_bench.png','test/ts.json')
t=roster.Team(bn,'data/panel.json','x'); t.eye=units.Units('data')
p=sorted(glob.glob('captures/tran_20261203_22*/2-3_shop.png'))[0]
im=Image.open(p).convert('RGB'); bars=roster.find_bars(im); print(bars,[arrows.slot(b) for b in bars if b[1]<685])
def test(up=(),down=(),us=()):
    t.acts=t.live=dict(up=list(up),down=list(down)); L,T=arrows.plan(bars,t,us); R=[arrows.route(l,bars) for l in L]; print(L,T,[bool(r) for r in R]); return R
names={(3,0):'Ziggs',(0,3):'Nasus',(0,2):'Jax',(3,3):'Renata Glasc'}
t.board=[(*b,names.get(arrows.slot(b),'Ziggs')) for b in bars if b[1]<685]
t.load={b[:2]:(1 if b[2]=='Renata Glasc' else 0) for b in t.board}
def paint(R,f):
    i2=im.copy(); d=ImageDraw.Draw(i2)
    for r in R:
        if r: d.line(r,fill=arrows.COLOR,width=5); x,y=r[-1]; d.ellipse((x-9,y-9,x+9,y+9),fill=arrows.COLOR)
    sg=lambda i:[bench.signature(i,bn.empty,x) for x in bench.X]
    print('thanh máu',roster.find_bars(i2)==bars,'sao',[roster.two_star(im,b)==roster.two_star(i2,b) for b in bars],'đồ',all(items.item_count(im,b)==items.item_count(i2,b) for b in bars),'ghế',sg(im)==sg(i2),'tên',[(t.eye.name(im,b),t.eye.name(i2,b)) for b in bars if b[1]<685]); i2.crop((340,130,1480,870)).save(f)
paint(test(),sys.argv[1]+'/a1.png')
paint(test(['Annie'],[],[(5,'Annie',None)]),sys.argv[1]+'/a2.png')
paint(test(['Karthus'],['Jax'],[(2,'Karthus',None)]),sys.argv[1]+'/a3.png')
K=[d[2] for d in json.load(open(glob.glob('captures/tran_20261203_22*/2-4_cho1.json')[0],encoding='utf8'))['do']]
t.info={};print('chợ chưa có hướng',carousel.pick(K,[],it,t))
t.target.comp=[c for c in __import__('meta').COMPS if c['carry']=='Ziggs'][0]; print('Hyperpop',carousel.pick(K,[],it,t))
t.target.comp=[c for c in __import__('meta').COMPS if c['carry']=='Ahri'][0]; print('Ahri',carousel.pick(K,[],it,t))
