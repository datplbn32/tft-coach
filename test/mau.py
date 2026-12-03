import sys,glob,json; sys.path[:0]=['tft']
import reader
from PIL import Image
for p in sorted(glob.glob('captures/tran_20261204_00[03]*/*.png')):
    i=Image.open(p).convert('RGB')
    f=lambda g:[y for y in range(120,900) if g(i.getpixel((1844,y)))]
    def runs(ys):
        r=[]
        for y in ys:
            if r and y==r[-1][1]+1: r[-1][1]=y
            else: r.append([y,y])
        return [q for q in r if q[1]-q[0]>=4]
    strict=lambda p:p[0]>180 and p[1]>130 and p[2]<110
    dim=lambda p:p[0]>60 and p[1]>p[0]*.6 and p[2]<p[0]*.6
    print(p[-28:],reader.own_hp(i),runs(f(strict)),runs(f(dim))[:6])
