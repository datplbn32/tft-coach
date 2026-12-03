import sys; sys.path[:0]=['tft']
from PIL import Image
import reader, advice
T={'s41':'Heartsteel,Dũng Sĩ,Hát Chính,Illbeats,Pháp Sư,Xạ Thuật Sư,Đồ Tể,Beach Pop,Pentakill','s40':'Heartsteel,Hát Chính','s20':'Xạ Thuật Sư,Pentakill','s21':'Hát Chính,Pháp Sư,Xạ Thuật Sư,Pentakill,Rock','s23':'Cổ Điển,Hát Chính,Pháp Sư,Vệ Sĩ,Xạ Thuật Sư,Pentakill,Rock','s30':'Nhạc Sĩ,Phi Thường,Cổ Điển,Hát Chính,Pháp Sư,Tốc Kích,Vệ Sĩ,Ionic Spark,Rock'}
ok=tot=ex=0
for n,t in T.items():
    g=advice.read_traits(Image.open(f'shots/{n}.png').convert('RGB'),reader.ocr,reader.prep); t=t.split(',')
    ok+=len(set(g)&set(t)); tot+=len(t); ex+=len(set(g)-set(t))
    if set(g)!=set(t): print(n,'thiếu',set(t)-set(g),'thừa',set(g)-set(t))
print('tộc hệ',ok,'/',tot,'thừa',ex)
