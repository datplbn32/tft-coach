import sys,time,threading,glob,json; sys.path[:0]=['tft']
from pathlib import Path
import overlay as o
from PIL import Image
D=Path(sys.argv[1])/'film'; D.mkdir(exist_ok=True)
L=[Image.open(p).convert('RGB') for p in sorted(glob.glob('captures/tran_20261204_003213/2-*.png'))[:4]]
cur=[L[0]]; o.in_game=lambda:True; o.ImageGrab=type('G',(),{'grab':staticmethod(lambda b:cur[0].copy())})
t=type('T',(),dict(board=[(1,2,'Lux')],units=[(1,'Zoe',0)]))(); o.state.update(r=dict(o.EMPTY,round='1-4'),old=False)
threading.Thread(target=o.watch_film,args=(t,type('R',(),{'dir':D})()),daemon=True).start()
for i in L: cur[0]=i; time.sleep(1.3)
time.sleep(3); f=sorted((D/'phim').glob('*')); print(len(f),'ảnh',sum(x.stat().st_size for x in f)//max(1,len(f))//1024,'KB/ảnh',o.state['err'])
print(open(D/'phim.jsonl',encoding='utf8').readline()[:200])
