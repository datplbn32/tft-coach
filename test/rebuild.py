import glob,numpy as np
from pathlib import Path
def old(f):
    z=Path(f).with_suffix('.npz')
    return z.exists() and 'b' not in np.load(z).files
NEW=[f for f in glob.glob('data/units/*/*.png') if old(f)]
if not NEW: raise SystemExit('khong con anh cu')
exec(open('test/eval.py',encoding='utf8').read().split('def feat(')[0].replace("glob.glob('data/units/*/*.png')","NEW"))
n=0
for name,c,x,y,v,f in D:
    p=units.feat(c,arena[y:y+116,x:x+100],y)
    z=Path(f).with_suffix('.npz')
    if p is None or v>12: z.unlink(missing_ok=True); continue
    np.savez(z,f=p,b=np.array((x+20,y-14))); n+=1
print('giữ',n,'/',len(D))
