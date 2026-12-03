import sys, time
from pathlib import Path
from PIL import Image
from reader import read
sys.stdout.reconfigure(encoding="utf8")
S = Path(__file__).resolve().parent.parent / "shots"
ROSTER = None
z = "Sett Varus - Zoe Zoe"
T = {"clip1":"1-1 3 1 0/2 2 Kayn Gnar - Olaf Elise", "s4":"1-3 3 3 0/6 1 Lucian Illaoi Lux Varus Gnar",
 "s5":"1-3 3 3 0/6 8 Lucian Illaoi Lux Varus -", "s6":"1-4 3 3 2/6 11 - Sett - - Olaf",
 "s7":"1-5 3", "s8":"1-5 3", "s9":"1-5 3 3 4/6 12 Sett Varus Kennen Zoe Zoe", "s10":"1-5 3 3 4/6 11 "+z,
 "s11":"1-5 3 3 4/6 13 "+z, "s12":"1-5 3 4 2/10 8 Sett - - Zoe Zoe"}
for i in "123": T["s"+i] = "1-2 3 2 0/2 0 - Sett - Sett Gnar"
T.update({"s13":"1-1 100","s14":"1-1 100","s15":"1-2 100","s16":"1-2 100","s17":"1-2 100","s18":"1-2 100","s19":"1-2 -",
 "s20":"1-3 100 2 0/2 5 Sett Lillia Ziggs Ziggs Yunara","s21":"1-3 100 2 0/2 2 Sett Lillia - - -","s22":"1-3 100 2 0/2 2 Sett Lillia - - -",
 "s23":"1-4 100 3 0/6 1 Annie - Katarina - Lux","s24":"1-4 100","s25":"1-4 100"})
v = "Varus Kennen Olaf Karthus Lillia"
T.update({"s26":"2-1 100","s27":"2-1 100","s28":"2-1 100 3 2/6 4 "+v,"s29":"2-1 100 3 2/6 4 "+v,"s30":"2-2 97 4 2/10 3 Camille Nasus Kayn - -"})
tot, ok = {}, {}
for n, t in T.items():
    t = t.split(); t = [None if (x == "-" and j < 5) else x for j, x in enumerate(t)]; t += [None] * (10 - len(t))
    im = Image.open(S / f"{n}.png").convert("RGB"); t0 = time.time(); r = read(im); dt = time.time() - t0
    shop = r["shop"] or [None] * 5
    got = [r["round"], r["hp"], r["level"], r["xp"], r["gold"]] + [("-" if x == "" else x) for x in shop]
    got = [None if g is None else str(g) for g in got]
    for k, e, g in zip(["round","hp","level","xp","gold"] + ["shop"] * 5, t, got):
        tot[k] = tot.get(k, 0) + 1; ok[k] = ok.get(k, 0) + (e == g)
        if e != g: print(f"SAI {n} {k}: đúng={e} đọc={g}")
    print(f"{n} {dt:.2f}s")
for k in tot: print(k, f"{ok[k]}/{tot[k]}")
print("Tổng", sum(ok.values()), "/", sum(tot.values()))
