import os, shutil, subprocess, sys
from pathlib import Path
sys.path[:0] = ["libs", "tft"]
from PIL import Image
from recorder import Recorder
root = Path("test/cap")
im = Image.new("RGB", (50, 50))
f = lambda rd, sh=["A"] * 5, g=5: dict(round=rd, level=5, xp="0/20", gold=g, hp=80, shop=sh)
def run(R, rs, t):
    for r in rs: R.feed(im, r, t); t += 1
    return t

if len(sys.argv) > 1:                      # tiến trình con: chơi đến 3-2 rồi chết đột ngột
    run(Recorder(root, now=1000), [f("2-7")] * 2 + [f("3-1")] * 3 + [f("3-2")] * 2, 1000)
    os._exit(1)

shutil.rmtree(root, ignore_errors=True)
subprocess.run([sys.executable, __file__, "child"])
d = next(root.glob("tran_*")); before = sorted(p.name for p in d.iterdir()); m = (d / "3-2_shop.png").stat().st_mtime_ns
R = Recorder(root, now=1300)               # mở lại sau ~5 phút
assert R.resumed and R.dir == d and R.top == "3-2" and R.last["round"] == "3-2"
run(R, [f("3-2")] * 2 + [f("3-3", g=None)] * 4, 1300)
assert (d / "3-2_shop.png").stat().st_mtime_ns == m, "chụp trùng"
assert (d / "3-3_shop.png").exists() and (d / "3-3_chua_chac.png").exists()
R2 = Recorder(root, now=1320); run(R2, [f("1-2")] * 2, 1320)      # trận mới
assert (d / "done.txt").exists() and len(list(root.glob("tran_*"))) == 2
R3 = Recorder(root, now=9000); assert not R3.resumed               # để quá lâu
(root / "state.json").write_text("{hong"); Recorder(root, now=9001)  # file hỏng không làm sập
print("OK; trước khi mở lại:", len(before), "file; sau:", len(list(d.iterdir())))
