import json,base64,io,glob,os
from PIL import Image
f=glob.glob(os.path.expanduser('~/.claude/projects/*scratch-2026-12-03-737529/e9846b1d*.jsonl'))[0]
n=0; os.makedirs('shots/chat',exist_ok=True); seen=set()
def walk(o):
    global n
    if isinstance(o,dict):
        if o.get('type')=='base64' and 'data' in o:
            if hash(o['data']) in seen: return
            seen.add(hash(o['data']))
            try: im=Image.open(io.BytesIO(base64.b64decode(o['data']))).convert('RGB')
            except Exception: return
            if im.size==(1920,1080): im.save(f'shots/chat/{n}.png'); n+=1
            return
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
for l in open(f,encoding='utf8'):
    try: walk(json.loads(l))
    except ValueError: pass
print('anh',n)
