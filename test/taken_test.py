"""Chạy thật luồng đi chợ: chưa lấy thì có lệnh, lấy rồi thì mất, vòng sau lại có."""
import sys,time,threading; sys.path[:0]=['tft']
import overlay as o
from PIL import Image
A=Image.open('captures/tran_20261204_000035/4-4_cho1.png').convert('RGB'); B=Image.open('captures/cho_da_lay.webp').convert('RGB')
cur=[A]; o.in_game=lambda:True; o.ImageGrab=type('G',(),{'grab':staticmethod(lambda b:cur[0].copy())})
it=o.items.Items('data'); bn=o.bench.Bench('data/empty_bench.png','test/ts.json'); t=o.roster.Team(bn,'data/panel.json','x')
t.board=[(800,500,'Briar')]; rec=type('R',(),{'dir':None})()
o.state.update(show=True,r=dict(round='4-4',shop=None),held=it.read(A))
threading.Thread(target=o.watch_carousel,args=(t,it,rec),daemon=True).start()
time.sleep(6); print('chưa lấy:',o.state['car'],o.state['err']); cur[0]=B; s=time.time()
while o.state['car'] and time.time()-s<10: time.sleep(.05)
print('lấy rồi: mất sau',round(time.time()-s,1),'giây',repr(o.state['car']),o.state['err'])
time.sleep(4); print('vẫn mất:',o.state['car']=='' )
o.state['r']=dict(round='4-5',shop=['a']); time.sleep(1.5); cur[0]=A; o.state['r']=dict(round='5-4',shop=None); time.sleep(6); print('vòng sau:',o.state['car'])
