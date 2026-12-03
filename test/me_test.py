import sys,glob; sys.path[:0]=['tft']
import numpy as np
from PIL import Image
import carousel,items,cv2
c=carousel.Carousel(items.Items('data'),'captures/ten_minh.png')
for p in ['captures/cho_da_lay.webp']+sorted(glob.glob('captures/*/*_cho*.png')):
    i=Image.open(p).convert('RGB'); c.near=(None,0); me=c.me(i); c.taken(i,0); r=cv2.matchTemplate(c.white(np.array(i)[40:900,250:1700]),c.tag,cv2.TM_CCOEFF_NORMED).max()
    print(p[-32:],me,round(float(r),2),'cầm' if c.near[0] else '')
