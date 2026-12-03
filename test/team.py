import sys,glob,collections,time,os; sys.path[:0]=['tft']
from PIL import Image
import reader, roster, bench
o=lambda p:Image.open(p).convert('RGB')
print('bảng',roster.read_panel(o('shots/s19.png'),reader.ocr,reader.prep))
bad=[p for p in glob.glob('shots/s[0-9]*.png')+glob.glob('captures/*/*.png') if 's19.' not in p and roster.read_panel(o(p),reader.ocr,reader.prep)]
print('bảng nhận nhầm',bad)
p=glob.glob('captures/*/3-1_shop.png')[0]; im=o(p); t=time.time(); b=roster.find_bars(im); print(f'{time.time()-t:.2f}s',len(b))
for x in b[:5]: print(x,roster.two_star(im,x),roster.has_item(im,x))
for f in ('test/ts.json','test/tp.json','test/tb.json'):
    if os.path.exists(f): os.remove(f)
B=bench.Bench('data/empty_bench.png','test/ts.json'); T=roster.Team(B,'test/tp.json','test/tb.json')
look=lambda im,s:B.look(im,s,42)
shop=['Briar','Olaf','Varus','Camille','Yunara']
for _ in range(2): T.update(im,look(im,shop))
print(roster.orders(T,im,5,42,shop,{'Rock':(1,3)}))
for (x,y),n in zip([q for q in T.bars],['Kayn','Sett','Swain','Gnar','Zoe']): assert T.clicked(im,(x+36,y+60),(n,[],None,None))
for i,n in ((8,'Olaf'),(1,'Elise'),(5,'Taric')): assert T.clicked(im,(bench.X[i],760),(n,[],None,None))
T.update(im,look(im,shop)); print(T.board,[(i,n) for i,n,_ in T.units])
print(roster.orders(T,im,5,42,shop,{'Rock':(1,3),'Đồ Tể':(1,2)})); print(roster.orders(T,im,6,60,shop,{'Rock':(1,3)}))
T2=roster.Team(B,'test/tp.json','test/tb.json'); print('mở lại còn',len(T2.board))
