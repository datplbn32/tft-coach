import sys,glob,tempfile,shutil,time; sys.path[:0]=['tft']
from PIL import Image
import carousel,items,roster,units,bench,json
it=items.Items('data'); bn=bench.Bench('data/empty_bench.png','test/ts.json')
class T:pass
team=roster.Team(bn,'data/panel.json','data/board.json')
c=carousel.Carousel(it)
for f in ('s31','s32'):
    im=Image.open(f'shots/{f}.png').convert('RGB'); t=time.time(); h=c.look(im)
    print(f,round(time.time()-t,2),[x[2].split('_')[-1] for x in h],'| tay có',it.read(im),carousel.pick([x[2] for x in h],it.read(im),it,team))
    t=time.time(); c.find(im,['TFT_Item_BFSword']); print('  bám',round(time.time()-t,2))
for f in ('s13','s14','s23','s28'): c.prev=[]; print(f,len(c.look(Image.open(f'shots/{f}.png').convert('RGB'))),'(phải 0)')
# học từ lúc bấm: dạy bằng ảnh A, nhận trong mọi ảnh khác
tmp=tempfile.mkdtemp(); shutil.copy('data/arena.png',tmp); u=units.Units(tmp)
fs=[f for f in sorted(glob.glob('captures/*/5-*_*.png')+glob.glob('captures/*/4-7*.png'))]
E0=Image.open('captures/tran_20261203_202531/5-2_chua_chac.png').convert('RGB')
for b in roster.find_bars(E0): u.learn(E0,b,str(b))
print('dạy',len(u.mem)); print('nhận lại chính ảnh',sum(u.name(E0,b)==str(b) for b in roster.find_bars(E0)))
for f in fs:
    im=Image.open(f).convert('RGB'); bars=roster.find_bars(im)
    if items.at_home(im,bn.empty)<8 and roster.planning(bars,[1]): print(f[-16:],[(b,n) for b in bars for n in [u.name(im,b)] if n])
u2=units.Units(tmp); print('mở lại còn',len(u2.mem))
shutil.rmtree(tmp)
