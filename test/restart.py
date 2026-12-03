import sys; sys.path[:0]=['tft']
from PIL import Image
import roster,bench
class T: pass
im=Image.open('captures/tran_20261203_202531/5-2_chua_chac.png').convert('RGB')
bn=bench.Bench('data/empty_bench.png','data/bench_sigs.json'); bn.file=None
t=roster.Team(bn,'data/panel.json','test/none_board.json'); t.board=[(796,574,'Rell')]
sg=[(i+1,n,s) for i,x in enumerate(bench.X) if (s:=bench.signature(im,bn.empty,x)) for n in [bn.name(s)]]
t.units=sg
shop=['Miss Fortune','Swain','Malzahar','Amumu','Leona']
print('bars chưa đếm:',roster.orders(t,im,9,71,shop,{}))
t.save=lambda *a:None
t.update(im,sg); t.update(im,sg)
print('đã đếm',len(t.bars),roster.orders(t,im,9,71,shop,{}))
