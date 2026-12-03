"""Làm đúng theo lệnh (mua, rồi XP): lệnh XP đã hiện không được biến mất giữa chừng."""
import sys; sys.path[:0]=['tft']
import roster, meta
class T:
    def table(self): return meta.UNITS
bad=n=0
for g in range(0,100):
  for lv in (4,5,6,7,8):
    for hp in (100,40,15):
      for have in (['Sett','Sett'],[]):
        t=T(); t.units=[(i+1,x,None) for i,x in enumerate(have)]; t.board=[]; t.star={}; t.target=meta.Target(); t.streak=0; shop=['Sett','Lux','','','']
        roster.away(t,lv,g,shop,'4-1','0/40',hp,0); x,b=t.acts['xp'],t.acts['buy']; n+=1
        if b and x:
            t.units=[]; roster.away(t,lv,g-sum(meta.COST.get(k,1) for k in b),['','Lux','','',''],'4-1','0/40',hp,0)
            bad+=t.acts['xp']!=x
        assert sum(meta.COST.get(k,1) for k in b)+4*x<=g
print(n,'trường hợp, đổi ý',bad)
