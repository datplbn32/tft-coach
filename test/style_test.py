import sys; sys.path[:0]=['tft']
import meta
S=meta.STYLES; g=lambda k,r,l,s=0,h=80: meta.goal(S[k],r,l,s,h)
R=lambda k,l,gold,hp,r,s=0,w=False: meta.roll(l,gold,hp,int(r[0]),True,0,w,S[k],r,s)
assert g('nhanh8','4-2',7)==8 and g('roll5','3-5',5)==5 and g('roll7','4-2',7)==7 and g('roll7','5-5',7)==8
assert g('thuong','3-1',5,3)==6 and g('thuong','2-5',4,-4,90)==4 and g('thuong','2-5',4,-4,60)==5
assert R('roll5',5,60,70,'3-2') and not R('roll5',5,50,70,'3-2') and not R('roll5',5,60,70,'2-5')
assert not R('nhanh8',7,60,80,'3-6') and R('nhanh8',8,60,60,'4-2') and R('nhanh8',7,60,40,'3-6',w=True)
assert not R('nhanh9',8,60,60,'4-5') and R('nhanh9',8,60,40,'4-5')
assert not R('thuong',6,40,60,'3-3',-4,True) and R('thuong',6,40,60,'3-3',0,True) and R('roll5',5,20,15,'3-5')
print('chiến thuật: đạt')
