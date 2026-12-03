import sys,glob,time; sys.path[:0]=['tft']
from PIL import Image, ImageDraw, ImageFont
import roster,bench,items,reader,advice
B=bench.Bench('data/empty_bench.png','test/ts.json')
F=ImageFont.truetype('segoeuib.ttf',12)
def paint(im,M):
    im=im.copy(); d=ImageDraw.Draw(im)
    for x,y,n in M:
        t=n or '? BẤM'; h=5+4*len(t); d.rectangle((x-h,y-10,x+h,y+10),fill='#10242b' if n else '#ffd23f'); d.text((x,y),t,font=F,anchor='mm',fill='#ffffff' if n else '#201800')
    return im
for p in sorted(glob.glob('captures/*/*_shop.png'))+['shots/s23.png','shots/s28.png','shots/s41.png']:
    im=Image.open(p).convert('RGB'); sg=[(i+1,None,s) for i,x in enumerate(bench.X) if (s:=bench.signature(im,B.empty,x))]
    b=roster.find_bars(im); M=roster.marks(b,[(*q,'Renata Glasc') for q in b[::2]],sg); im2=paint(im,M)
    sg2=[(i+1,s) for i,x in enumerate(bench.X) if (s:=bench.signature(im2,B.empty,x))]
    same=[i for i,_,_ in sg]==[i for i,_ in sg2] and all(bench.dist(a[2],c[1])<.02 for a,c in zip(sg,sg2))
    r1,r2=reader.read(im),reader.read(im2)
    print(p[-12:],'dàn trận',roster.planning(b,sg),'nhãn',len(M),'thanh máu',roster.find_bars(im2)==b,'ghế',same,'chỉ số',r1==r2,'sân',items.at_home(im2,B.empty)<8,'tộc hệ',advice.read_counts(im,reader.ocr,reader.prep)==advice.read_counts(im2,reader.ocr,reader.prep))
    if '3-1_shop' in p: im2.crop((340,130,1480,870)).save('shots/marks.png')
