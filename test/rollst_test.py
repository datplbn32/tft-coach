"""Trạng thái nút Đổi lại sau mỗi lần đổi shop, và nút XP."""
import sys,time,threading,glob; sys.path[:0]=['tft']
import overlay as o
from PIL import Image
L=[Image.open(p).convert('RGB') for p in sorted(glob.glob('captures/*232007/4-[3567]_shop.png'))]
cur=[L[0]]; o.in_game=lambda:True; o.ImageGrab=type('G',(),{'grab':staticmethod(lambda b:cur[0].copy())})
R=[o.read(i) for i in L]; deck=o.shopcards.Cards('data/cards.npz'); t=type('T',(),{})(); t.wanted=[R[2]['shop'][0]]
o.state.update(ref=[o.read.dx,o.prints(L[0],o.read.dx),30,24],btn=[(1,1,'ĐỔI SHOP ►','big'),(1,1,'MUA XP ×2 ►','big')],show=True,buy=['ĐỔI SHOP: x','MUA XP: y'],r=dict(round='4-3',shop=['a']))
threading.Thread(target=o.watch_touch,args=(t,deck),daemon=True).start()
for k,i in enumerate(L): cur[0]=i; time.sleep(.5); print(R[k]['shop'],'|',o.state['rollst'],o.state['rolls'],[m[2] for m in o.pick_marks(o.todo())[0]],'|',o.text(o.state['r']))
