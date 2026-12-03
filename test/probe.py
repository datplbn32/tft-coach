import sys,glob,re; sys.path[:0]=['tft']
from PIL import Image
import reader
L=sorted(glob.glob(sys.argv[1]+'/*_shop.png'))[:2]+['shots/s41.png','shots/s30.png','shots/s28.png','shots/s12.png']
for p in L:
    im=Image.open(p).convert('RGB'); print(p[-14:])
    for x in (1838,1844):
        ys=[y for y in range(120,900) if (lambda q:q[0]>180 and q[1]>130 and q[2]<110)(im.getpixel((x,y)))]
        print('  ring',x,ys[:3],ys[-3:],len(ys))
    for i in range(8):
        y=264+round(52.8*i); out=[]
        for b in ((108,y+20,180,y+44),(108,y+20,245,y+44)): out.append(reader.ocr(reader.prep(im,b)[0],7,'0123456789/>','eng_fast'))
        c=reader.ocr(reader.prep(im,(111,y+6,132,y+33))[0],10,'0123456789','eng_fast')
        print('  ',i,out,'n=',c)
