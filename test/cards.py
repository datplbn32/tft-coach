import sys; sys.path[:0]=['tft']
from PIL import Image
import reader, advice, difflib, re
Image.open(sys.argv[1]).convert('RGB').save('shots/s41.png')
TR=sorted(set(advice.TRAITS)|{'Illbeats','Jazz'})
def lines(im,x):
    out=[]
    for y in (960,986,1012):
        g=[]
        box=(x+32,y,x+150,y+27)
        for v in list(reader.variants(im,box))[1::2]+[reader.prep(im,box)[0]]:
            t=re.sub(r'^[\W\d_]+','',reader.ocr(v,7)).strip(); h=difflib.get_close_matches(t,TR,1,.72)
            if h: g.append(h[0])
        if g: out.append(max(g,key=g.count))
    return out
ok=tot=extra=0
for n in ('s41','s40','s4','s5','s9','s12','s20','s23','s28','s30','s1'):
    im=Image.open(f'shots/{n}.png').convert('RGB'); r=reader.read(im); dx=103 if n in('s41','s40','s20','s23','s28','s30') else 0
    for i,u in enumerate(r['shop'] or []):
        if not u: continue
        u=advice.fix_name(u); got=lines(im,reader.SHOP_X[i]+dx); e=advice.UNITS.get(u,['Ionic Spark','Đồ Tể'] if u=='Briar' else [])
        ok+=len(set(got)&set(e)); tot+=len(e); extra+=len(set(got)-set(e))
        if set(got)!=set(e): print(n,u,'đúng',e,'đọc',got)
print('đúng',ok,'/',tot,'đọc thừa',extra)
