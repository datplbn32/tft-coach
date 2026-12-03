import sys; sys.path[:0]=['tft']
from steady import Memory
m=Memory(); n=lambda a,r=1: m.need(a,r)
assert [n('A'),n('A'),n('A')]==[False,True,False]            # giống: chỉ tính một lần
assert [n('B'),n('A'),n('A')]==[False,False,False]           # đọc nhầm một lần: không tính lại
assert n('A',2) and not n('A',2)                             # đổi shop, vàng: tính ngay
assert [n('C',2),n('C',2)]==[False,True]
assert sum(n(str(i)) for i in range(12))==2                  # nhấp nháy mãi: vẫn tính, thưa
assert [m.twice('k',v) for v in (1,2,1,2,2)]==[1,1,1,1,2]
assert m.keep('g',5)==5 and m.keep('g',None)==5
assert m.waited((1,0),0)==0 and m.waited((1,0),50)==50 and m.waited((0,1),60)==0
m.put(['LÊN BÀN: Lux','MUA: Jax','BÁN: X (ô 2)','GẮN: a','ĐỔI SHOP: x'],dict(up=['Lux'],down=[],buy=['Jax'],sell={2},box=[('GẮN',[0],'Lux')],item=['Lux'],held=['p'],xp=1),{1:'Lux',2:'X'})
L,a=m.show({1:'Lux',2:'X'},[],['Jax'],['p']); assert len(L)==5,L
L,a=m.show({2:'Y'},['Lux'],[''],[]); assert L==['ĐỔI SHOP: x'] and not a['sell'] and not a['box'],(L,a)
print('bộ nhớ: đạt')
