"""Giả lập: vừa đổi sang shop khác thì bao lâu khoanh con cần tìm."""
import sys,time,threading,glob; sys.path[:0]=['tft']
import overlay as o
from PIL import Image
A,B=[Image.open(p).convert('RGB') for p in sorted(glob.glob('captures/*232007/4-[67]_shop.png'))[:2]]
cur=[A]; o.in_game=lambda:True; o.ImageGrab=type('G',(),{'grab':staticmethod(lambda b:cur[0].copy())})
r=o.read(B); deck=o.shopcards.Cards(o.ROOT/'data/cards.npz'); t=type('T',(),{})(); t.wanted=[r['shop'][2]]
print(r['shop'],'tìm',t.wanted,'nhận ngay',deck.shop(B,o.read.dx))
o.state.update(ref=(o.read.dx,o.prints(A,o.read.dx)),buyx=[o.reader.SHOP_X[0]+o.read.dx-3],btn=[(1,1,'ĐỔI SHOP ►','big')],show=True)
threading.Thread(target=o.watch_touch,args=(t,deck),daemon=True).start(); time.sleep(1); print('trước',o.state['gone'],o.state['hot'])
cur[0]=B; s=time.time()
while not o.state['hot'] and time.time()-s<3: time.sleep(.01)
print('sau',round(time.time()-s,2),'giây',o.state['gone'],o.state['hot'])
t.wanted=[]; time.sleep(.5); print('không có ai cần: còn bảo đổi tiếp =', 'roll' not in o.state['gone'])
