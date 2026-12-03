"""Mỗi chỗ trên bàn chỉ được mua một con: trong cùng một lệnh, và sau khi mua con thứ nhất."""
import sys,re; src=sys.argv[1] if len(sys.argv)>1 else 'tft'
code=open('test/flip.py',encoding='utf8').read().split('        for n in list(t.acts')[0]
code=code.replace("sys.path[:0]=[sys.argv[1]] if len(sys.argv)>1 else ['tft']",f"sys.path[:0]=[{src!r}]")
code=code.replace('        roster.orders(t,im,lv,r','        L=roster.orders(t,im,lv,r')
code+='''
        why=lambda L: [re.findall(r"([^,(]+?) \\((thay (?:1 )?[^)]+|thêm vào bàn)\\)",x[5:]) for x in L if x.startswith('MUA:')]
        a=[(n.strip(),w) for q in why(L) for n,w in q]; C['lệnh']+=1
        W=[w for _,w in a if w.startswith('thay')]
        if len(W)!=len(set(W)): C['2 con thay 1']+=1; print(os.path.basename(p),a)
        if a and len(t.units)<9:
            n,w=a[0]; fr=[k for k in range(1,10) if k not in {i for i,_,_ in t.units}]; t.units=list(t.units)+[(fr[0],n,0)]; sh=list(shop); sh[sh.index(n)]=''
            L2=roster.orders(t,im,lv,(r['gold'] or 10)-meta.COST.get(n,1),sh,counts,r['round'],r['xp'],meta.COST,r['hp'])
            b=[(m.strip(),v) for q in why(L2) for m,v in q]
            if any(v==w and v.startswith('thay') for _,v in b): C['mua tiếp để thay đúng con đó']+=1; print('  sau khi mua',n,w,'->',b,os.path.basename(p))
            else: C['ổn']+=1
print(dict(C))
'''
exec(code)
