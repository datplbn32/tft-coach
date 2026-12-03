import sys,glob; sys.path[:0]=['tft']
import numpy as np, reader
from PIL import Image
for p in sorted(glob.glob('captures/tran_20261204_00*/[2-5]-*_shop.png')):
    i=Image.open(p).convert('RGB'); a=np.array(i.crop((1100,876,1130,906))).astype(int); m=a.max(2)>110; v=a[m].mean(0) if m.any() else [0,0,0]
    print(p[-28:],[int(x) for x in v],reader.number(i,(1136,878,1164,906)))
