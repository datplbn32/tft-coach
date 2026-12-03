import sys,glob,json,collections; sys.path[:0]=['tft']
from pathlib import Path
from PIL import Image
import reader,pool,enemy,advice
for f in sorted(glob.glob('captures/*/*.png')):
    im=Image.open(f).convert('RGB'); j=json.load(open(f[:-4]+'.json',encoding='utf8'))
    print(f[-18:],'máu',j['hp'],'->',reader.own_hp(im),'tỉ lệ',pool.odds(im,103,reader.ocr),[(n,pool.strip(im,x+103)) for n,x in zip(j['shop'],reader.SHOP_X) if n])
for f in ('s23','s24','s25','s33','s34','s35'):
    im=Image.open(f'shots/{f}.png').convert('RGB'); b=enemy.find(im); import roster
    print(f,len(b),b,'2 sao',sum(roster.two_star(im,x) for x in b),'đồ',sum(roster.has_item(im,x) for x in b))
for f in ('3-7_shop','4-5_shop','5-2_shop'):
    print(f,len(enemy.find(Image.open(f'captures/tran_20261203_202531/{f}.png').convert('RGB'))))
