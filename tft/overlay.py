"""Overlay dùng thử: chỉ chụp màn hình và hiện chữ. Không bấm chuột/phím, không đụng vào game.
Ctrl+Alt+H: ẩn/hiện   Ctrl+Alt+Q: thoát"""
import collections, ctypes, json, queue, sys, threading, time
from ctypes import wintypes
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / "libs"), str(ROOT / "libs_cv"), str(ROOT / "tft")]
ctypes.windll.shcore.SetProcessDpiAwareness(2)
import tkinter as tk
from PIL import Image, ImageGrab
from reader import read, ocr, prep
import advice, augment, bench, carousel, enemy, items, meta, pool, roster, units
import reader
from recorder import Recorder

SHOW = ROOT / "captures" / "show.flag"
SHOW.parent.mkdir(exist_ok=True)
u32 = ctypes.windll.user32
state = {"r": None, "dt": 0, "err": None, "show": True, "quit": False, "old": False, "marks": [], "foe": (None, []), "car": "", "cmarks": [], "pick": [], "held": [], "shop": [], "hp": None, "note": (0, ""), "buy": [], "aug": [], "traits": []}

def tips(r):
    out = []
    g = r["gold"]
    if g is not None:
        lai = min(g // 10, 5)
        out.append(f"Lãi vòng tới: +{lai}" + (f" · thêm {10 - g % 10} vàng là +{lai + 1}" if lai < 5 else " (tối đa)"))
    if r["xp"]:
        a, b = map(int, r["xp"].split("/"))
        cost = -(-(b - a) // 4) * 4
        out.append(f"Lên cấp tốn {cost} vàng" + (f" · còn lại {g - cost}" if g is not None and g >= cost else ""))
    for n, c in collections.Counter(x for x in r["shop"] or [] if x).items():
        if c > 1: out.append(f"Shop có {c} {n}")
    return out

def text(r):
    n = len(list((ROOT / "captures").glob("*/*.png")))
    if not r or not r["round"]: return f"TFT Coach: chờ trận... (đã lưu {n} ảnh)"
    v = lambda x: "?" if x is None else x
    head = f"Vòng {r['round']} · Máu {v(r['hp'] if r['hp'] is not None else state['hp'])}"
    if state["aug"]: return chr(10).join([head] + state["aug"])
    if state["car"]: return head + chr(10) + state["car"]
    if r["shop"] is None and state["buy"]: return head + chr(10) + chr(10).join(state["buy"])
    if r["shop"] is None: return head + "\nShop đang ẩn"
    return "\n".join([f"{head} · Cấp {v(r['level'])} · XP {v(r['xp'])} · Vàng {v(r['gold'])}"] + state["buy"] + (state["foe"][1] if state["foe"][0] == r["round"] else []))

def in_game():
    b = ctypes.create_unicode_buffer(64); u32.GetWindowTextW(u32.GetForegroundWindow(), b, 64)
    return b.value.strip() == "TFT"

EMPTY = dict(round=None, level=None, xp=None, gold=None, hp=None, shop=None)

shots = queue.Queue()                              # ảnh chụp ngay sau mỗi lần bấm vào game

def watch_clicks():
    down, due = False, []
    while not state["quit"]:
        d = bool((u32.GetAsyncKeyState(1) | u32.GetAsyncKeyState(2)) & 0x8000)
        if d and not down and in_game():
            p = wintypes.POINT(); u32.GetCursorPos(ctypes.byref(p))
            if 480 < p.x < 1480 and 250 < p.y < 830 or 370 < p.x < 1440 and 690 < p.y < 830:
                due = [(time.time() + 0.35, (p.x, p.y))]  # bấm con khác trong lúc chờ: bỏ lần trước
        down = d
        if due and time.time() >= due[0][0]:
            if in_game() and shots.qsize() < 6: shots.put((ImageGrab.grab((0, 0, 1920, 1080)), due[0][1]))
            due = []
        time.sleep(0.02)

def learn_clicks(team, home):
    while not state["quit"]:
        try: img, pos = shots.get(timeout=1)
        except queue.Empty: continue
        try:
            panel = roster.read_panel(img, ocr, prep) if home(img) else None
            if panel and team.clicked(img, pos, panel): state["note"] = (time.time(), "Đã nhận: " + panel[0])
        except Exception as e: state["err"] = str(e)[:80]

def watch_marks(team, home):
    while not state["quit"]:
        m = []
        try:
            if in_game() and state["show"] and (state["r"] or EMPTY)["shop"] and not state["old"]:
                img = ImageGrab.grab((0, 0, 1920, 1080))
                if home(img):
                    bars = roster.find_bars(img)
                    if roster.planning(bars, team.units):
                        team.eye.again(img, bars)
                        m = roster.marks(bars, team.board, team.units, team.acts)
                        m += [(x + read.dx + 100, 944, "MUA", "up") for n, x in zip(state["shop"], reader.SHOP_X) if n and n in team.acts.get("buy", ())]
        except Exception: m = []
        state["marks"] = m
        time.sleep(0.7)

def watch_carousel(team, it, rec):
    car, last = carousel.Carousel(it), None
    while not state["quit"]:
        r, m = state["r"] or EMPTY, []
        if not (in_game() and state["show"] and r["round"] and r["round"].endswith("-4") and r["shop"] is None):
            if state["car"]: state.update(car="", cmarks=[])
            car.prev = []; time.sleep(0.5); continue
        try:
            img = ImageGrab.grab((0, 0, 1920, 1080))
            hits = car.look(img)
            got = carousel.pick([h[2] for h in hits], state["held"], it, team) if len(hits) >= 2 else None
            state["car"] = got[1] if got else ""
            for k in (1, 2):                                 # 2 ảnh mỗi vòng đi chợ để xem lại gợi ý
                f = rec.dir and got and rec.dir / f"{r['round']}_cho{k}.png"
                if f and not f.exists():
                    img.save(f); f.with_suffix(".json").write_text(json.dumps({"goi_y": got[1], "do": [list(h) for h in hits]}, ensure_ascii=False), encoding="utf8")
                    break
            for _ in range(6):                               # bám theo món đã chọn cho nhãn chạy theo
                if not got: break
                img = ImageGrab.grab((0, 0, 1920, 1080))
                state["cmarks"] = [(x, y - 66, "LẤY", "up") for x, y, _ in car.find(img, [got[0]])]
                time.sleep(0.1)
            if not got: state["cmarks"] = []
        except Exception as e: state["err"] = str(e)[:80]
        time.sleep(0.2)

def watch_enemy(team, foe, home, rec):
    best = {}
    while not state["quit"]:
        r = state["r"] or EMPTY
        rnd = r["round"]
        try:
            if in_game() and rnd and rnd[0] != "1" and rnd[-1] not in "47" and not state["old"]:
                img = ImageGrab.grab((0, 0, 1920, 1080))
                red = enemy.find(img)
                if red:
                    mine = [b for b in roster.find_bars(img) if b[1] < 685]
                    if mine:                                  # có cả hai bên: đang đánh
                        h = home(img)
                        d = foe.scan(img, rnd, team.eye, h)
                        me = (len(mine), sum(roster.two_star(img, b) for b in mine), sum(roster.has_item(img, b) for b in mine))
                        if me[0] > best.get(rnd, (0,))[0]: best = {rnd: me}
                        state["foe"] = (rnd, enemy.text(d, best.get(rnd)))
                        f = rec.dir and rec.dir / f"{rnd}_danh.png"
                        if f and not f.exists() and len(red) >= 3: img.save(f)
        except Exception as e: state["err"] = str(e)[:80]
        time.sleep(1)

def worker():
    rec = Recorder(ROOT / "captures")
    bn = bench.Bench(ROOT / "data/empty_bench.png", ROOT / "data/bench_sigs.json")
    team = roster.Team(bn, ROOT / "data/panel.json", ROOT / "data/board.json")
    team.eye = units.Units(ROOT / "data")
    if not rec.resumed: team.reset()
    cur = rec.dir
    it = items.Items(ROOT / "data")
    home = lambda im: items.at_home(im, bn.empty) < 8
    for fn in (learn_clicks, watch_marks): threading.Thread(target=fn, args=(team, home), daemon=True).start()
    freq = pool.Freq()
    foe, costs = enemy.Enemy(ROOT / "data/enemy.json"), pool.Costs(ROOT / "data/costs.json")
    if not rec.resumed: foe.reset()
    threading.Thread(target=watch_enemy, args=(team, foe, home, rec), daemon=True).start()
    threading.Thread(target=watch_carousel, args=(team, it, rec), daemon=True).start()
    state["r"] = rec.last                              # mở lại app: hiện ngay chỉ số lần trước
    state["old"] = rec.resumed
    while not state["quit"]:
        t = time.time()
        try:
            if in_game(): img = ImageGrab.grab((0, 0, 1920, 1080)); r = read(img)
            else: img, r = None, EMPTY                 # chỉ chụp khi cửa sổ TFT đang ở trước
            if r["round"] or not state["old"] or not rec.dir: state.update(r=r, old=False)
            if r["hp"] is not None: state["hp"] = r["hp"]
            state.update(dt=time.time() - t, err=None)
            rec.feed(img, r, t)
            if rec.dir and rec.dir != cur:
                if cur: team.reset(); foe.reset(); state["hp"] = r["hp"]
                cur = rec.dir
            if r["shop"]:
                counts = advice.read_counts(img, ocr, prep); state["traits"] = list(counts); state["aug"] = []
                shop = [advice.fix_name(x) for x in r["shop"]]
                state["shop"], state["pick"] = shop, []
                mem = advice.learn_cards(img, shop, read.dx, ocr, prep, reader.variants, reader.SHOP_X, ROOT / "data/learned.json")
                team.extra = mem
                held = state["held"] = it.read(img)
                if rec.dir: freq.update(rec.dir / "log.jsonl", advice.fix_name)
                free = reader.free_rolls(img, read.dx)
                costs.learn(img, shop, read.dx, reader.SHOP_X)
                if home(img):
                    seen, low = bn.look(img, shop, r["gold"]), [b for b in roster.find_bars(img) if b[1] >= 685]
                    for k, (i, n, s) in enumerate(seen):     # ô chờ chưa rõ tên: thử nhớ theo hình 3D
                        b = [b for b in low if abs(b[0] + 45 - bench.X[i - 1]) < 50]
                        if len(b) == 1: seen[k] = (i, team.eye.name(img, b[0]) or n, s)
                    team.update(img, seen, counts)
                    state["buy"] = roster.orders(team, img, r["level"], r["gold"], shop, counts, r["round"], r["xp"], {**costs.c, **meta.COST}, state["hp"], free) + it.tips(held, team, img, it.tools(img))
                    own = collections.Counter(n for _, n, _ in seen if n)
                    stars = [(n, 3 if roster.two_star(img, (x, y)) else 1) for x, y, n in team.board]
                    for n, k in stars: own[n] += k
                    near = [n for n, k in own.items() if k == 2]           # còn thiếu đúng 1 con để lên sao
                    out_there = own + collections.Counter(foe.seen()) + collections.Counter(x for x in shop if x)
                    if near: state["buy"] += pool.tips(near, out_there, costs.c, pool.odds(img, read.dx, ocr), freq)
                else:
                    bn.prev = None
                    x = meta.roll(r["level"], r["gold"], state["hp"], int((r["round"] or "1")[0]), sum(meta.COST.get(n, 1) >= 4 for n in {u[2] for u in team.board}) < 4, free)
                    state["buy"] = ([x] if x else []) + team.target.text({u[2] for u in team.board}) + ["(đang ở sân khác)"]
            else:
                ch = items.read_choice(img, ocr, prep, it) if r["round"] else None
                got = carousel.pick([k for _, k in ch], it.read(img), it, team) if ch else None
                state["buy"] = ["CHỌN" + got[1][3:]] if got else []
                state["pick"] = [(x, 900, "CHỌN", "up") for x, k in ch if k == got[0]][:1] if got else []
                cards = augment.read_augments(img, ocr, prep) if r["round"] else None
                state["aug"] = augment.augment_tips(cards, state["traits"], r["hp"], augment.can_roll(img)) if cards else []
                if cards and cards != state.get("last_cards") and rec.dir:
                    state["last_cards"] = cards
                    with open(rec.dir / "loi.jsonl", "a", encoding="utf8") as f:
                        f.write(json.dumps({"round": r["round"], "cards": cards}, ensure_ascii=False) + chr(10))
        except Exception as e: state["err"] = str(e)[:80]
        time.sleep(max(0.3, 1 - (time.time() - t)))

def hotkeys():
    u32.RegisterHotKey(None, 1, 0x4003, ord("H")); u32.RegisterHotKey(None, 2, 0x4003, ord("Q"))
    m = wintypes.MSG()
    while u32.GetMessageW(ctypes.byref(m), None, 0, 0) > 0:
        if m.message == 0x312:
            if m.wParam == 1: state["show"] = not state["show"]
            else: state["quit"] = True

def through(win):
    """Xuyên chuột, không lấy tiêu điểm, không hiện ở taskbar."""
    h = u32.GetParent(win.winfo_id()) or win.winfo_id()
    u32.SetWindowLongW(h, -20, u32.GetWindowLongW(h, -20) | 0x80000 | 0x20 | 0x8000000 | 0x80)

LOOK = {"name": ("#10242b", "#ffffff"), "ask": ("#ffd23f", "#201800"), "sell": ("#d63a3a", "#ffffff"), "up": ("#1f9d4d", "#ffffff"),
        "down": ("#e07b1a", "#ffffff"), "item": ("#7a3fd0", "#ffffff")}

def draw(cv, marks):
    cv.delete("all")
    for x, y, t, k in marks:
        half = 5 + 4 * len(t)
        cv.create_rectangle(x - half, y - 10, x + half, y + 10, fill=LOOK[k][0], outline="")
        cv.create_text(x, y, text=t, font=("Segoe UI", 9, "bold"), fill=LOOK[k][1])

def main():
    ctypes.windll.kernel32.CreateMutexW(None, False, "tft_coach_overlay")
    if ctypes.windll.kernel32.GetLastError() == 183:            # đã có một bản đang chạy: bảo nó hiện lên
        SHOW.touch(); return
    SHOW.unlink(missing_ok=True)
    w = tk.Tk(); w.overrideredirect(True); w.attributes("-topmost", True, "-alpha", 0.82); w.configure(bg="#0b1a1f")
    lab = tk.Label(w, font=("Segoe UI", 12, "bold"), fg="#f3e6c4", bg="#0b1a1f", justify="left", padx=10, pady=6); lab.pack()
    w.geometry("+70+60"); w.update()
    through(w)
    w.attributes("-alpha", 0.82)
    mk = tk.Toplevel(w); mk.overrideredirect(True); mk.configure(bg="#010203")
    mk.geometry("1920x1080+0+0"); mk.attributes("-topmost", True, "-transparentcolor", "#010203")
    cv = tk.Canvas(mk, bg="#010203", highlightthickness=0); cv.pack(fill="both", expand=True); mk.update()
    through(mk)
    for fn in (worker, hotkeys, watch_clicks): threading.Thread(target=fn, daemon=True).start()
    drawn = [None]
    def tick():
        if state["quit"]: w.destroy(); return
        lab.config(text="Lỗi đọc màn hình, đang thử lại..." if state["err"] else ("(lần trước) " if state["old"] else "") + text(state["r"]) + (chr(10) + state["note"][1] if time.time() - state["note"][0] < 4 else ""))
        w.attributes("-topmost", True); mk.attributes("-topmost", True)
        both = state["marks"] + state["cmarks"] + state["pick"]
        if both != drawn[0]: drawn[0] = both; draw(cv, both)
        if SHOW.exists(): SHOW.unlink(missing_ok=True); state["show"] = True
        if state["show"]: w.deiconify() if w.state() == "withdrawn" else None
        else: w.withdraw()
        w.after(300, tick)
    tick(); w.mainloop()

if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--anh":
        sys.stdout.reconfigure(encoding="utf8")
        for p in sys.argv[2:]:
            im = Image.open(p).convert("RGB"); t = time.time(); r = read(im); t1 = time.time(); read(im)
            print(f"{p}: {t1 - t:.2f}s, đọc lại {time.time() - t1:.2f}s\n{text(r)}\n")
    else: main()
