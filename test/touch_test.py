import sys,glob; sys.path[:0]=['tft']
import overlay as o
from PIL import Image,ImageDraw,ImageEnhance
bad=n=0
for p in sorted(glob.glob('captures/*/[2-5]-*_shop.png')):
    i=Image.open(p).convert('RGB'); r=o.read(i) if n<3 else None; n+=1; dx=103 if not r else o.read.dx
    a=o.prints(i,dx); j=i.copy(); d=ImageDraw.Draw(j)
    for x in o.reader.SHOP_X: d.rectangle((x+dx-6,925,x+dx+192,1078),outline='#2fe07a',width=4)
    if any(o.changed(a[k],v) for k,v in o.prints(j,dx).items()): bad+=1; print('khung làm nhầm',p)
    h=o.prints(ImageEnhance.Brightness(i).enhance(1.15),dx); q=[k for k in a if o.changed(a[k],h[k])]
    if q: print('sáng hơn làm nhầm',p[-40:],q)
    e=i.copy(); x=o.reader.SHOP_X[2]+dx; ImageDraw.Draw(e).rectangle((x-10,925,x+190,1078),fill=(10,20,25)); g=o.prints(e,dx)
    if a[x-3].sum()>30 and not o.changed(a[x-3],g[x-3]): bad+=1; print('mua không thấy',p)
print(n,'ảnh, sai',bad)
