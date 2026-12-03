import sys,glob,time,cProfile,pstats; sys.path[:0]=['tft']
import overlay as o
from PIL import Image
bn=o.bench.Bench('data/empty_bench.png','test/ts.json'); t=o.roster.Team(bn,'data/panel.json','x'); t.eye=o.units.Units('data'); it=o.items.Items('data')
P=sorted(glob.glob('captures/*232007/*_shop.png'))[-8:]
def T(n,f):
    a=time.time(); r=f(); print(f'{n} {time.time()-a:.2f}',end='  '); return r
for p in P:
    i=Image.open(p).convert('RGB')
    r=T('read',lambda:o.read(i)); c=T('counts',lambda:o.advice.read_counts(i,o.ocr,o.prep)); T('free',lambda:o.reader.free_rolls(i,o.read.dx)); T('odds',lambda:o.pool.odds(i,o.read.dx,o.ocr))
    h=T('items',lambda:it.read(i)); T('tools',lambda:it.tools(i)); b=T('bars',lambda:o.roster.find_bars(i)); s=T('bench',lambda:o.bench_now(i,bn,t,b)); T('upd',lambda:(t.update(i,s,c),t.update(i,s,c))); T('look',lambda:bn.look(i,r['shop'] or [],r['gold'])); T('worn',lambda:it.tips(h,t,i,{'hut'})); print()
