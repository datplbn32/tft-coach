import sys; sys.path[:0]=['tft']
from advice import *
c={'Rock':(1,3),'Đồ Tể':(1,2)}; N=collections.Counter()
r=buy_tips(['Olaf','Varus'],c,N,42); print(r); assert 'chưa thấy' in r[0]
r=buy_tips(['Briar','Olaf'],c,N,42); print(r); assert 'Briar' in r[0] and len(r)==1
r=buy_tips(['Zoe'],{},collections.Counter(Zoe=2),5); print(r); assert r[0].startswith('MUA')
u=[(1,'Briar','a'),(2,'Olaf','b'),(3,'Olaf','b'),(4,'Amumu','c')]; print(lineup_tips(u,c,UNITS,lambda p,q:p==q))
