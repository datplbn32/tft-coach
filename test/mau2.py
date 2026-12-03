"""So cách đọc máu cũ và mới trên mọi ảnh."""
import sys,glob,importlib.util,collections
sys.path[:0]=['tft']
from PIL import Image
def load(d):
    s=importlib.util.spec_from_file_location('r_'+str(abs(hash(d))),d+'/reader.py'); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); m.TESS=importlib.import_module('reader').TESS; return m
a,b=load(sys.argv[1]),load('tft'); C=collections.Counter()
for p in sorted(glob.glob('captures/*/*.png')):
    i=Image.open(p).convert('RGB')
    if i.size!=(1920,1080): continue
    x,y=a.own_hp(i),b.own_hp(i); C['giống' if x==y else 'khác']+=1
    if x!=y: print(p[-34:],x,'->',y)
print(dict(C))
