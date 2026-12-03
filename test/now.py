import sys,glob; sys.path[:0]=['tft']
from PIL import Image
import bench,roster
B=bench.Bench('data/empty_bench.png','data/bench_sigs.json')
for p in sorted(glob.glob('captures/*/*_shop.png'))[-5:]:
    im=Image.open(p).convert('RGB'); u=[(i+1,B.name(s),round(min([bench.dist(s,q) for v in B.known.values() for q in v] or [9]),2)) for i,x in enumerate(bench.X) if (s:=bench.signature(im,B.empty,x))]
    print(p[-12:],'ghế',u,'bàn',len([b for b in roster.find_bars(im) if b[1]<685]))
