import sys,glob,time,collections; sys.path[:0]=['tft']
from PIL import Image
import reader,advice
for p in sorted(glob.glob('captures/*/*_shop.png')):
    im=Image.open(p).convert('RGB'); r=reader.read(im); t=time.time(); c=advice.read_counts(im,reader.ocr,reader.prep)
    print(p[-12:],r['hp'],r['shop'],c,f'{time.time()-t:.1f}s',advice.buy_tips([advice.fix_name(x) for x in r['shop']],c,collections.Counter(),r['gold']))
