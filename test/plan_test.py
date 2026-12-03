"""Làm từng bước theo kế hoạch: không được phân tích lại giữa chừng; làm khác hoặc sang vòng thì phải lập lại."""
import sys; sys.path[:0]=['tft']
from steady import Memory
def C(**k): return {**dict(round='3-2',shop=['Jax','Lux','','Zoe','Sett'],seats={1:'Kayn',2:'Gnar'},board=['Elise','Taric'],held=['a','b'],xp=(5,'4/20'),miss=0,calm=True),**k}
def new():
    m=Memory(); m.put(['GHÉP: a + b','MUA: Jax (thành đôi), Lux (thay Taric)','LÊN BÀN: Kayn (trước), vì mạnh hơn','XUỐNG GHẾ: Taric','BÁN: Gnar (ô 2), vì ghế đầy','MUA XP: dùng 8 vàng, vì x'],
      dict(up=['Kayn'],down=['Taric'],buy=['Jax','Lux'],sell={2},box=[('GHÉP',[0,1],'Elise')],xp=2,held=['a','b']),{1:'Kayn',2:'Gnar'},C()); return m
m=new(); steps=[C(), C(shop=['','Lux','','Zoe','Sett'],seats={1:'Kayn',2:'Gnar',3:'Jax'}),
 C(shop=['','','','Zoe','Sett'],seats={1:'Kayn',2:'Gnar',3:'Jax',4:'Lux'}),
 C(shop=['','','','Zoe','Sett'],seats={2:'Gnar',3:'Jax',4:'Lux',5:'Taric'},board=['Elise','Kayn']),
 C(shop=['','','','Zoe','Sett'],seats={3:'Jax',4:'Lux',5:'Taric'},board=['Elise','Kayn']),
 C(shop=['','','','Zoe','Sett'],seats={3:'Jax',4:'Lux',5:'Taric'},board=['Elise','Kayn'],xp=(5,'8/20'))]
for c in steps:
    ok=m.follow(c) and m.follow(c); print(ok, m.show(c['seats'],c['board'],c['shop'],c['held'])[0]); assert ok
c=C(shop=['','','','Zoe','Sett'],seats={3:'Jax',4:'Lux',5:'Taric'},board=['Elise','Kayn'],xp=(5,'12/20'),held=['c']); m.acts['held']=['c']; m.acts['box']=[]
assert not m.follow(c); print('xong hết: lập kế hoạch mới')
for name,c in dict(sang_vòng=C(round='3-3'),đổi_shop=C(shop=['Ahri','Jhin','Mel','Vi','Zed']),mua_con_khác=C(shop=['Jax','Lux','','','Sett'],seats={1:'Kayn',2:'Gnar',3:'Zoe'}),bán_con_khác=C(seats={2:'Gnar'})).items():
    m=new(); r=[m.follow(c) for _ in range(3)]; print(name,r); assert not r[-1]
m=new(); assert m.follow(C(seats={1:'Kayn',2:'Sona'})) and m.follow(C()); print('đọc nhầm một lần: giữ kế hoạch')
m=new(); assert all(m.follow(C(shop=[None,'Lux','','Zoe','Sett'],seats={1:None,2:'Gnar'},miss=1)) for _ in range(4)); print('tạm không nhận ra một con: giữ kế hoạch')
assert Memory.xp_left((5,'18/20'),(6,'2/36'),2)==1
