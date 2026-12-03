import sys,os; sys.path[:0]=['tft']
from PIL import Image
import bench, reader, advice, collections
from pathlib import Path
if os.path.exists('test/sig.json'): os.remove('test/sig.json')
B=bench.Bench('data/empty_bench.png','test/sig.json')
o=lambda n:Image.open(f'shots/{n}.png').convert('RGB')
def pairs(n):
    S=[bench.signature(o(n),B.empty,x) for x in bench.X]
    occ=[i+1 for i,s in enumerate(S) if s]
    print(n,'có tướng',occ,'giống nhau',[(i,j,round(bench.dist(S[i-1],S[j-1]),2)) for i in occ for j in occ if i<j and bench.dist(S[i-1],S[j-1])<=.35])
for n in ('s41','s23','s28','s1','s11','s12'): pairs(n)
im=o('s41'); r=reader.read(im); print(r)
mem=advice.learn_cards(im,r['shop'],reader.read.dx,reader.ocr,reader.prep,reader.variants,reader.SHOP_X,Path('test/learn.json'))
t=advice.read_traits(im,reader.ocr,reader.prep); print(t,advice.buy_tips(r['shop'],t,collections.Counter(),17,{**mem,**advice.UNITS}))
# học lúc mua: trước không có tướng, sau có 1 tướng, tiền giảm
B.look(o('s5'),['Gnar','A','','',''],5); u=B.look(o('s5'),['Gnar','A','','',''],5); assert u==[]
