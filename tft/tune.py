import sys,io,re,subprocess,itertools
sys.path.insert(0,'tft')
from reader import *
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding='utf8')
I={n:Image.open(f'shots/{n}.png').convert('RGB') for n in ['clip1']+['s%d'%i for i in range(1,13)]}
T={'round':'1-1 1-2 1-2 1-2 1-3 1-3 1-4 1-5 1-5 1-5 1-5 1-5 1-5','hp':' '.join('3'*13),
'level':'1 2 2 2 3 3 3 - - 3 3 3 4','xp':'0/2 0/2 0/2 0/2 0/6 0/6 2/6 - - 4/6 4/6 4/6 2/10','gold':'2 0 0 0 1 8 11 - - 12 11 13 8'}
def pp(im,box,mode,sc):
    r,g,b=im.crop(box).split()
    m=ImageChops.darker(ImageChops.darker(r,g),b) if mode[0]=='m' else im.crop(box).convert('L')
    pk=m.getextrema()[1]; m=m.resize((m.width*sc,m.height*sc),Image.LANCZOS)
    if mode[1]=='t': m=m.point(lambda v:max(0,v-pk//2))
    if mode[1]=='b': m=m.point(lambda v:255 if v>pk*.6 else 0)
    return ImageOps.expand(ImageOps.invert(ImageOps.autocontrast(m)),24,255)
def run(im,lang,psm,wl):
    b=io.BytesIO();im.save(b,'PNG')
    return subprocess.run([str(TESS/'tesseract.exe'),'stdin','stdout','--tessdata-dir',str(TESS/'tessdata'),'-l',lang,'--psm',str(psm),'-c','tessedit_char_whitelist='+wl],input=b.getvalue(),capture_output=True).stdout.decode('utf8','replace').strip().replace(' ','')
B=dict(BOX); B['level']=(278,882,330,912)
for k in T:
    t=T[k].split(); res=[]
    for lang,mode,sc,psm in itertools.product(['vie','vie_best','eng_fast','eng_best'],['mr','mt','mb','lr'],[3,6],[7,10]):
        js=[(n,e) for n,e in zip(I,t) if e!='-']
        with ThreadPoolExecutor(10) as ex: g=list(ex.map(lambda j:run(pp(I[j[0]],B[k],mode,sc),lang,psm,'0123456789-/'),js))
        res.append((sum(a==j[1] for a,j in zip(g,js)),len(js),lang,mode,sc,psm,g))
    print(k)
    for r in sorted(res,key=lambda r:-r[0])[:5]: print('  ',r)
