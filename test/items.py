import json,urllib.request,concurrent.futures as cf,os,glob
from PIL import Image, ImageChops, ImageStat
d=json.load(open('data/tft_vi.json',encoding='utf8'))
by={i['apiName']:i for i in d['items'] if i.get('apiName')}
comp={k:v for k,v in by.items() if k.startswith('TFT_Item_') and not v.get('composition') and k.split('_')[-1] in ('BFSword','RecurveBow','NeedlesslyLargeRod','TearOfTheGoddess','ChainVest','NegatronCloak','GiantsBelt','SparringGloves','Spatula','FryingPan')}
full={k:v for k,v in by.items() if k.startswith('TFT_Item_') and len(v.get('composition') or [])==2 and all(c in comp for c in v['composition'])}
print(len(comp),{k:v['name'] for k,v in comp.items()}); print(len(full))
import subprocess
def get(k):
    p=f'data/items/{k}.png'
    if os.path.exists(p): return None
    u='https://raw.communitydragon.org/latest/game/'+by[k]['icon'].lower().replace('.tex','.png').replace('.dds','.png')
    r=subprocess.run(['curl','-sf','-m','20','-o',p,'-w','%{http_code}',u],capture_output=True,text=True)
    if r.returncode:
        if os.path.exists(p): os.remove(p)
        return k,r.stdout
bad=[]
for n,k in enumerate({**comp,**full}):
    e=get(k)
    if e:
        bad.append(e)
        if n==0: print('bị từ chối, dừng',e); raise SystemExit
print('lỗi tải',len(bad),bad[:4])
json.dump({'comp':{k:v['name'] for k,v in comp.items()},'full':{k:dict(name=v['name'],parts=v['composition']) for k,v in full.items()}},open('data/items.json','w',encoding='utf8'),ensure_ascii=False)
T={k:Image.open(f'data/items/{k}.png').convert('RGB').resize((32,32)) for k in {**comp,**full} if os.path.exists(f'data/items/{k}.png')}
o=lambda p:Image.open(p).convert('RGB')
def match(im,i):
    y=262+round(54.1*i); c=im.crop((12,y+2,53,y+43))
    if sum(ImageStat.Stat(c).mean)/3<12: return None
    best=[]
    for k,t in T.items():
        s=min(sum(ImageStat.Stat(ImageChops.difference(im.crop((12+a,y+2+b,53+a,y+43+b)).resize((32,32)),t)).mean)/3 for a in(-1,0,1) for b in(-1,0,1))
        best.append((round(s,1),by[k]['name']))
    best.sort(); return best[:2]
P=sorted(glob.glob('captures/*/*_shop.png'))
for p in P+['shots/s41.png','shots/s40.png','shots/s12.png','shots/s30.png']:
    im=o(p); print(p[-12:])
    for i in range(10):
        m=match(im,i)
        if m: print('   ',i,m)
b=Image.new('RGB',(70*len(P),300))
for j,p in enumerate(P): b.paste(o(p).crop((0,255,65,545)),(70*j,0))
b.resize((b.width*2,600)).save('shots/itemcol.png')
