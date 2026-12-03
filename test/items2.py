import sys,glob,os; sys.path[:0]=['tft']
from PIL import Image
import items,bench,roster
I=items.Items('data'); B=bench.Bench('data/empty_bench.png','test/none.json'); T=roster.Team(B,'test/x.json','test/y.json')
o=lambda p:Image.open(p).convert('RGB')
H=sorted(glob.glob('captures/*/*_shop.png'))+['shots/s%d.png'%i for i in (1,12,20,23,28,30)]
A=['shots/s%d.png'%i for i in (24,25,31,32,33,34,35,13)]
print('nhà/khách?',[(p[-12:-4],round(items.at_home(o(p),B.empty),1)) for p in H]); print('khách',[(p[-7:-4],round(items.at_home(o(p),B.empty),1)) for p in A])
for p in H[-9:]+['shots/s41.png','shots/s40.png']:
    im=o(p); h=I.read(im); print(p[-12:],[I.comp.get(k,k) for k in h],I.tips(h,T,im))
