"""Overlay dùng thử: chỉ chụp màn hình và hiện chữ. Không bấm chuột/phím, không đụng vào game.
Ctrl+Alt+H: ẩn/hiện   Ctrl+Alt+N: hiện/ẩn tên tướng   Ctrl+Alt+Q: thoát"""
import collections, ctypes, json, queue, re, sys, threading, time
from ctypes import wintypes
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / "libs"), str(ROOT / "libs_cv"), str(ROOT / "tft")]
ctypes.windll.shcore.SetProcessDpiAwareness(2)
import tkinter as tk
import numpy as np
from PIL import Image, ImageGrab
from reader import read, ocr, prep
import advice, arrows, augment, bench, cards as shopcards, carousel, enemy, items, meta, pool, roster, steady, units
import reader
from recorder import Journal, Recorder

journal = Journal()                                # nhật ký cả trận, xem bằng tft/xem_nhat_ky.py

SHOW = ROOT / "captures" / "show.flag"
SHOW.parent.mkdir(exist_ok=True)
u32 = ctypes.windll.user32
state = {"r": None, "dt": 0, "t_read": 0, "t_extra": 0, "err": None, "show": True, "quit": False, "old": False, "marks": [], "arrows": [], "move": [], "btn": [], "away": False, "plan": True, "names": False, "box": [], "spot": ({}, []), "buyx": [], "ref": None, "gone": set(), "hot": [], "clicks": 0, "rolls": 0, "rollst": "", "busy": False, "bench": [], "foe": (None, []), "car": "", "cmarks": [], "pick": [], "held": [], "shop": [], "hp": None, "note": (0, ""), "buy": [], "aug": [], "traits": []}
wake = threading.Event()                           # đánh thức vòng đọc chính ngay khi màn hình đổi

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

# việc nào quan trọng hơn đứng trước
RANK = ["CHỌN", "BẤM", "GHÉP", "GẮN", "MUA:", "LÊN BÀN", "XUỐNG GHẾ", "CHUYỂN", "THỪA", "MUA XP", "THIẾU", "ĐỔI SHOP", "BÁN", "HÚT", "ĐẬP", "DỜI", "GHẾ", "GIỮ:", "HƯỚNG", "GIỮ VÀNG"]
# nhãn trên màn hình thuộc việc nào
PART = {"up": ("MUA:", "LÊN BÀN"), "down": ("XUỐNG GHẾ",), "item": ("GHÉP", "GẮN"), "sell": ("BÁN",)}

FIELD = ("LÊN BÀN", "XUỐNG GHẾ", "CHUYỂN", "THỪA", "GHÉP", "GẮN", "HÚT", "ĐẬP", "DỜI")     # lúc đang đánh thì không làm được

def todo(team_full=False):
    """Một luồng cố định: ghép, gắn đồ -> mua tướng -> xếp bàn -> mua XP -> đổi shop. Tối đa 3 việc, trong đó 1 việc về đồ."""
    r = list(RANK)
    if team_full: r.remove("BÁN"); r.insert(1, "BÁN")          # ghế sắp đầy: bán trước
    c = []
    for t in state["move"] + state["buy"]:
        k = next((k for k in r if t.startswith(k)), None)
        if k and not (k in FIELD and (state["away"] or not state["plan"])): c.append((r.index(k), t))
    c.sort(key=lambda v: v[0])
    c = [t for _, t in c]
    real = [t for t in c if not t.startswith(("GIỮ:", "HƯỚNG", "GIỮ VÀNG"))]
    real = [t for i, t in enumerate(real) if not t.startswith(("GHÉP", "GẮN")) or not any(u.startswith(("GHÉP", "GẮN")) for u in real[:i])]
    return real[:3] or c[:1]

SEEN = ("MUA", "LÊN BÀN", "XUỐNG GHẾ", "GHÉP", "GẮN", "BÁN:", "DỜI", "GIỮ")     # đã vẽ thành hình, khỏi ghi chữ
GREEN, YELLOW = "#2fe07a", "#ffd23f"

def boxes(tasks):
    """Khung quanh ô đồ và thẻ shop: [(x1, y1, x2, y2, màu, chữ)]."""
    has = lambda *ks: any(t.startswith(ks) for t in tasks)
    out, once = [], set()
    for k, slots, _ in state["box"]:
        if k != "GIỮ" and ("item" in state["gone"] or not has(k) or k in once): continue      # mỗi lúc chỉ một món để ghép / gắn
        once.add(k)
        for n, i in enumerate(slots):
            y = 262 + round(54.1 * i)
            out.append((7, y - 3, 58, y + 48, YELLOW if k == "GIỮ" else GREEN, k if len(slots) == 1 else ""))
    out += [(x - 3, 925, x + 195, 1078, YELLOW, "") for x in state["hot"]]      # vừa đổi shop ra con cần tìm
    if has("MUA:"): out += [(x - 3, 925, x + 195, 1078, GREEN, "") for x in state["buyx"] if x not in state["gone"]]
    return out

def item_paths(tasks):
    """Mũi tên kéo trang bị: món -> món -> tướng."""
    has = lambda k: any(t.startswith(k) for t in tasks)
    out, once, (spot, bars) = [], set(), state["spot"]
    for k, slots, who in state["box"]:
        if k == "GIỮ" or "item" in state["gone"] or k in once or not has(k): continue
        once.add(k)
        if len(slots) == 2: out.append(arrows.join(*slots))
        if who in spot: out.append(arrows.give(slots[-1], spot[who], bars))
    return [p for p in out if p]

def pick_marks(tasks):
    """Chỉ vẽ nhãn của việc đang bảo làm, và dấu ? cho tướng chưa biết."""
    has = lambda *ks: any(t.startswith(ks) for t in tasks)
    out = []
    for x, y, t, k in state["marks"]:
        if k == "ask": out.append((x, y, "?", k))
        elif k == "name":
            if state["names"]: out.append((x, y, t, k))
        elif t == "MUA":
            if has("MUA:"): out.append((x, y, t, k))
        elif t.startswith("LÊN"):
            if has("LÊN BÀN", "CHUYỂN"): out.append((x, y, t, k))
        elif has(*PART.get(k, ())): out.append((x, y, t, k))
    for x, y, t, k in state["btn"]:
        if t.startswith("MUA XP"):
            n = int(re.search(r"×(\d+)", t)[1]) - state["clicks"]
            if n > 0 and has("MUA XP"): out.append((x, y, f"MUA XP ×{n} ►", k))
        else:
            st, n = state["rollst"], state["rolls"]
            if st == "read": out.append((x, y, "ĐANG ĐỌC...", "wait"))
            elif st == "hot": out.append((x, y, "DỪNG, CÓ THẺ!", "stop"))
            elif st == "enough": out.append((x, y, "DỪNG, ĐỦ RỒI", "stop"))
            elif st == "go": out.append((x, y, f"ĐỔI TIẾP ► {n}", "big"))
            elif k == "stop" and has("MUA:") or k != "stop" and has("ĐỔI SHOP"): out.append((x, y, t, k))
    ar = state["arrows"] if has("DỜI", "LÊN BÀN", "XUỐNG GHẾ") else []
    return out, ar + item_paths(tasks)

def buttons(team):
    """Nhãn lớn bên trái nút Mua XP và nút Đổi lại."""
    out, n, x = [], team.live.get("xp", 0), 246 + read.dx - 96
    if n: out.append((x, 962, f"MUA XP ×{n} ►", "big"))
    if team.hold: out.append((x, 1038, "MUA THẺ TRƯỚC", "stop"))
    elif getattr(team, "roll", None): out.append((x, 1038, "ĐỔI SHOP ►", "big"))
    return out

def text(r):
    """(dòng lớn, dòng nhỏ)"""
    if not r or not r["round"]: return "TFT Coach: chờ trận...", ""
    if state["aug"]: return state["aug"][0], chr(10).join(state["aug"][1:3])
    if state["car"]: return state["car"], ""
    if r["shop"] is None: return (state["buy"][0] if state["buy"] else ""), ""
    t = todo(len(state["bench"]) >= 8)
    if any(x.startswith("MUA XP") for x in t) and state["clicks"]:         # bấm đủ số lần thì gạch luôn
        n = next((int(re.search(r"×(\d+)", b[2])[1]) for b in state["btn"] if b[2].startswith("MUA XP")), 0)
        if n and state["clicks"] >= n: t = [x for x in t if not x.startswith("MUA XP")]
    if state["buyx"] and all(x in state["gone"] for x in state["buyx"]): t = [x for x in t if not x.startswith("MUA:")]
    if "item" in state["gone"]: t = [x for x in t if not x.startswith(("GHÉP", "GẮN"))]
    if state["gone"] or state["rollst"] == "read" or state["busy"]: last = "… đang đọc lại"
    else: last = "✔ đã đọc xong" + ("" if t else ", chưa cần làm gì")
    keep_item = [] if any(x.startswith(("GHÉP", "GẮN")) for x in t) else [x for x in state["buy"] if x.startswith("GIỮ:")][:1]
    way = keep_item + [x for x in state["buy"] if x.startswith(("CHIẾN THUẬT", "HƯỚNG"))]
    return last, chr(10).join([f"{i}. {x}" for i, x in enumerate(t, 1)] + [x for x in way if x not in t])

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
            journal.write("bam", x=p.x, y=p.y, nut="phai" if u32.GetAsyncKeyState(2) & 0x8000 else "trai")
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
            if panel and team.clicked(img, pos, panel): state["note"] = (time.time(), "Đã nhận: " + panel[0]); wake.set()
        except Exception as e: state["err"] = str(e)[:80]

def bench_now(img, bn, team, bars):
    """Tên tướng ở hàng chờ ngay lúc này, không đợi phần đọc chữ."""
    out = []
    low = [b for b in bars if b[1] >= 685]
    for i, x in enumerate(bench.X):
        s = bench.signature(img, bn.empty, x)
        if s is None: team.seats.pop(i, None); team.wait.pop(i, None); team.odd.pop(i, None); continue
        b = [b for b in low if abs(b[0] + 45 - x) < 50]
        if len(b) == 1: n = team.eye.name(img, b[0])
        else: n = team.eye.seat(img, x)
        old = team.seats.get(i)
        if n is None and len(b) != 1 and old and bench.dist(old[1], s) < 0.15: n = old[0]      # vẫn đúng hình con lúc nãy
        if n and old and n != old[0] and team.wait.get(i) != n: team.wait[i] = n; n = old[0]    # tên khác phải thấy hai lần liền
        else: team.wait.pop(i, None)
        if n is None and old and len(b) == 1:          # đang múa nên nhìn không ra: giữ tên cũ, hình lạ 4 lần mới bỏ
            k = team.odd[i] = team.odd.get(i, 0) + 1 if team.eye.differs(img, b[0], old[0]) else 0
            if k < 4: n = old[0]
            else: team.seats.pop(i); team.odd.pop(i)
        else: team.odd.pop(i, None)
        if n: team.seats[i] = (n, s)
        out.append((i + 1, n, s))
    return out

def watch_marks(team, home):
    while not state["quit"]:
        m, ar, mv, sp = [], [], [], ({}, [])
        try:
            if in_game() and state["show"] and (state["r"] or EMPTY)["shop"] and not state["old"]:
                img = ImageGrab.grab((0, 0, 1920, 1080))
                state["away"] = not home(img)
                if not state["away"]:
                    bars = roster.find_bars(img)
                    team.units = state["bench"] = bench_now(img, team.bn, team, bars)
                    state["plan"] = roster.planning(bars, team.units)
                    if state["plan"]:
                        team.settle(img, bars)
                        m = roster.marks(bars, team.board, team.units, team.live)
                        sp = ({n: arrows.feet((x, y)) for x, y, n in team.board}, bars)
                        todo, mv = arrows.plan(bars, team, team.units)
                        ar = [p for p in (arrows.route(q, bars) for q in todo) if p]
                        ok = {p[0][0] for p in ar}                 # LÊN mà không vẽ được mũi tên thì bỏ nhãn
                        m = [q for q in m if not q[2].startswith("LÊN ") or q[2][4:] in team.placed and q[0] in ok]
                    else:                                      # đang đánh: con ở ghế đứng yên, vẫn bấm để nhận tên được
                        m = [(bench.X[i - 1], 825, "? BẤM", "ask") for i, n, _ in team.units if not n]
                        m += [(bench.X[i - 1], 825, "BÁN " + n, "sell") for i, n, _ in team.units if n and i in team.live.get("sell", ())]
        except Exception: m, ar, mv, sp = [], [], [], ({}, [])
        now, was, team.ask = time.time(), team.ask, {}             # dấu ? chỉ hiện khi 3 giây liền chưa nhận ra
        for x, y, _, k in m:
            if k == "ask": team.ask[(x, y)] = min([t for (a, b), t in was.items() if abs(a - x) <= 14 and abs(b - y) <= 14], default=now)
        m = [q for q in m if q[3] != "ask" or now - team.ask[q[:2]] > 3]
        state.update(marks=m, arrows=ar, move=mv, spot=sp)
        time.sleep(0.35)

def prints(img, dx):
    """Dấu chữ của 5 thẻ shop, ô kinh nghiệm và ô vàng: {tên ô: mặt nạ chữ sáng}."""
    spots = {x + dx - 3: (x + dx, 1045, x + dx + 145, 1073) for x in reader.SHOP_X}
    spots["xp"] = reader.move(reader.BOX["xp"], dx)
    spots["gold"] = reader.move(reader.BOX["gold"], dx)
    return {k: np.array(img.crop(b).convert("RGB")).min(2) > 130 for k, b in spots.items()}

def changed(a, b): return (a ^ b).sum() > 0.2 * max(20, (a | b).sum())

def item_snap(img):
    """Ảnh thu nhỏ 10 ô trang bị bên trái (né khung overlay vẽ ngoài viền)."""
    return np.stack([np.array(img.crop((14, 262 + round(54.1 * i) + 4, 51, 262 + round(54.1 * i) + 41)).convert("RGB").resize((12, 12)), dtype=np.int16) for i in range(10)])

def items_changed(a, b): return bool(np.abs(a - b).mean(axis=(1, 2, 3)).max() > 16)

def watch_touch(team, deck):
    seen, had, xps, xref, last_off, last_ref = None, None, [], None, set(), None
    """Vừa mua / lên cấp / đổi shop / đổi vàng / đổi đồ: báo đang đọc lại và đánh thức vòng đọc ngay."""
    while not state["quit"]:
        ref = state["ref"]
        try:
            if ref and in_game() and state["show"]:
                im = ImageGrab.grab((0, 0, 1920, 1080))
                now = prints(im, ref[0])
                off = {k for k in now if k in ref[1] and changed(now[k], ref[1][k])}
                if len(ref) > 4 and items_changed(item_snap(im), ref[4]): off.add("item")
                if xref is not ref: xref, xps = ref, [ref[1]["xp"]]
                if changed(now["xp"], xps[-1]): xps.append(now["xp"])          # mỗi lần số XP đổi là một lần bấm
                state["clicks"] = len(xps) - 1
                hot = []
                if len(off - {"xp", "gold", "item"}) >= 3:                          # cả shop đổi: nhận thẻ ngay, có con cần thì khoanh, không thì đổi tiếp
                    names = [deck.name(now[x + ref[0] - 3]) for x in reader.SHOP_X]
                    hot = [x + ref[0] - 3 for n, x in zip(names, reader.SHOP_X) if n and n in team.wanted]
                    if hot or None in names: off.add("roll")
                    if None not in names and any(names) and names != seen:      # thêm một lần đổi shop
                        if had is not ref: had, state["rolls"] = ref, 0
                        seen = names; state["rolls"] += 1
                    st = "read" if None in names or not any(names) else "hot" if hot else "go"
                    if st == "go" and ref[2] is not None and ref[2] - 2 * state["rolls"] < ref[3] + 2: st = "enough"
                    if not any(b[2].startswith("ĐỔI") for b in state["btn"]): st = "read"
                else: st, seen = "", None
                state.update(gone=off, hot=hot, rollst=st)
                if off and (off != last_off or ref is not last_ref): wake.set()
                last_off, last_ref = set(off), ref
            else:
                state.update(gone=set(), hot=[], rollst="")
                last_off, last_ref = set(), None
        except Exception: state.update(gone=set(), hot=[], rollst="")
        time.sleep(0.1)

def watch_learn(team, home):
    """Vừa bấm một con: chụp dày để lưu nhiều dáng của nó."""
    while not state["quit"]:
        if not team.eye.follow or not in_game(): time.sleep(0.2); continue
        try:
            img = ImageGrab.grab((0, 0, 1920, 1080))
            if home(img):
                bars = roster.find_bars(img)
                team.eye.again(img, bars, not roster.planning(bars, team.units))
        except Exception as e: state["err"] = str(e)[:80]
        fast = any(time.time() - f[2] < 8 for f in list(team.eye.follow))
        time.sleep(0.12 if fast else 0.5)

def watch_carousel(team, it, rec):
    car, done, keep = carousel.Carousel(it, ROOT / "captures/ten_minh.png"), False, carousel.Steady()
    while not state["quit"]:
        r, m = state["r"] or EMPTY, []
        if not (in_game() and state["show"] and r["round"] and r["round"].endswith("-4") and r["shop"] is None):
            if state["car"]: state.update(car="", cmarks=[])
            car.prev, car.near = [], (None, 0); keep.clear(); time.sleep(0.5)
            if r["round"] and not r["round"].endswith("-4"): done = False
            continue
        try:
            img = ImageGrab.grab((0, 0, 1920, 1080))
            done = done or car.taken(img, time.time())
            if done: state.update(car="", cmarks=[]); time.sleep(1); continue
            hits = car.look(img)
            got = keep.feed([h[2] for h in hits], time.time(), lambda ks: carousel.pick(ks, state["held"], it, team))
            state["car"] = got[1] if got else ""
            for k in (1, 2):                                 # 2 ảnh mỗi vòng đi chợ để xem lại gợi ý
                f = rec.dir and got and rec.dir / f"{r['round']}_cho{k}.png"
                if f and not f.exists():
                    img.save(f); f.with_suffix(".json").write_text(json.dumps({"goi_y": got[1], "do": [list(h) for h in hits]}, ensure_ascii=False), encoding="utf8")
                    break
            for _ in range(2):                               # bám theo món đã chọn cho nhãn chạy theo
                if not got: break
                img = ImageGrab.grab((0, 0, 1920, 1080))
                state["cmarks"] = [(x, y - 66, "LẤY", "up") for x, y, _ in car.find(img, [got[0]])]
                time.sleep(0.1)
            if not got: state["cmarks"] = []
        except Exception as e: state["err"] = str(e)[:80]
        time.sleep(0.2)

def watch_film(team, rec):
    """Quay cả trận từ 1-1: cứ 4 giây một ảnh (đi chợ, chọn lõi: 1 giây), bỏ ảnh gần như y hệt. Chỉ khi TFT ở trước."""
    last, when = None, 0
    while not state["quit"]:
        time.sleep(0.25)
        r = state["r"] or EMPTY
        if not (rec.dir and r["round"] and not state["old"] and in_game()): continue
        quick = r["round"].endswith("-4") or state["aug"] or state["pick"]
        if time.time() - when < (1 if quick else 4): continue
        try:
            img = ImageGrab.grab((0, 0, 1920, 1080)); when = time.time()
            small = np.array(img.resize((96, 54)).convert("L")).astype(int)
            if last is not None and np.abs(small - last).mean() < 1.5: continue
            last, d = small, rec.dir
            f = d / "phim" / f"{time.strftime('%H%M%S')}_{r['round']}.jpg"
            f.parent.mkdir(exist_ok=True)
            img.save(f, quality=92, subsampling=0)
            with open(d / "phim.jsonl", "a", encoding="utf8") as g:      # lúc đó tool đọc được gì, bảo gì
                g.write(json.dumps({"anh": f.name, "t": round(when, 1), **r, "mau": state["hp"], "ban": [[*u] for u in team.board], "ghe": [[i, n] for i, n, _ in team.units],
                                    "do": state["held"], "lenh": state["buy"], "cho": state["car"], "loi": state["aug"],
                                    "dt": round(state["dt"], 3), "t_doc": round(state["t_read"], 3), "t_them": round(state["t_extra"], 3), "ban_doc": state["busy"]}, ensure_ascii=False) + chr(10))
        except Exception as e: state["err"] = str(e)[:80]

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
        time.sleep(0.5)

def worker():
    rec = Recorder(ROOT / "captures")
    bn = bench.Bench(ROOT / "data/empty_bench.png", ROOT / "data/bench_sigs.json")
    team = roster.Team(bn, ROOT / "data/panel.json", ROOT / "data/board.json")
    team.eye = units.Units(ROOT / "data")
    if not rec.resumed: team.reset()
    cur, mem_ = rec.dir, steady.Memory()
    it = items.Items(ROOT / "data")
    home = lambda im: items.at_home(im, bn.empty) < 8
    deck = shopcards.Cards(ROOT / "data/cards.npz")
    threading.Thread(target=watch_touch, args=(team, deck), daemon=True).start()
    for fn in (learn_clicks, watch_marks, watch_learn): threading.Thread(target=fn, args=(team, home), daemon=True).start()
    freq = pool.Freq()
    foe, costs = enemy.Enemy(ROOT / "data/enemy.json"), pool.Costs(ROOT / "data/costs.json")
    if not rec.resumed: foe.reset()
    threading.Thread(target=watch_enemy, args=(team, foe, home, rec), daemon=True).start()
    threading.Thread(target=watch_film, args=(team, rec), daemon=True).start()
    threading.Thread(target=watch_carousel, args=(team, it, rec), daemon=True).start()
    state["r"] = rec.last                              # mở lại app: hiện ngay chỉ số lần trước
    state["old"] = rec.resumed
    gone_for = 0
    while not state["quit"]:
        wake.clear()
        t, t_read, t_extra, img = time.time(), 0.0, 0.0, None
        try:
            if in_game(): img = ImageGrab.grab((0, 0, 1920, 1080)); t0 = time.time(); r = read(img); t_read = time.time() - t0
            else: img, r = None, EMPTY                 # chỉ chụp khi cửa sổ TFT đang ở trước
            if r["round"] or not state["old"] or not rec.dir: state.update(r=r, old=False)
            if r["hp"] is not None: state["hp"] = mem_.health(r["hp"])            # đọc nhầm một lần thì bỏ
            state.update(t_read=t_read, err=None)
            rec.feed(img, r, t)
            journal.dir = rec.dir
            if rec.dir and rec.dir != cur:
                if cur: team.reset(); mem_.clear(); foe.reset(); reader.gate.clear(); state["hp"] = r["hp"]
                cur = rec.dir
            if not r["shop"]:
                state.update(btn=[], box=[], buyx=[], ref=None, gone=set())
                if r["round"] and r["round"].endswith("-4"): mem_.kept.pop("held", None)   # đi chợ về nhận đồ mới ngay
            if r["shop"]:
                t1 = time.time()
                with ThreadPoolExecutor(7) as ex:           # đọc chữ, đồ và thanh máu song song cho nhanh
                    dx, g = read.dx, reader.gate               # chữ không đổi thì khỏi đọc lại (nền trong suốt nhấp nháy theo sân)
                    jobs = [ex.submit(advice.read_counts, img, ocr, prep),
                            ex.submit(g.get, ("free", dx), img, (269 + dx, 1010, 379 + dx, 1066), lambda: reader.free_rolls(img, dx)),
                            ex.submit(g.get, ("odds", dx), img, (461 + dx, 885, 739 + dx, 910), lambda: pool.odds(img, dx, ocr)),
                            ex.submit(g.get, ("streak", dx), img, (997 + dx, 876, 1061 + dx, 906), lambda: reader.streak(img, dx)),
                            ex.submit(it.read, img), ex.submit(it.tools, img), ex.submit(roster.find_bars, img)]
                    counts, free, odds, chain, held, raw_tools, bars = [j.result() for j in jobs]
                t_extra = time.time() - t1
                team.streak = mem_.keep("streak", chain) or 0
                state["traits"] = list(counts); state["aug"] = []
                shop = [advice.fix_name(x) for x in r["shop"]]
                state["shop"], state["pick"] = shop, []
                deck.learn(img, shop, read.dx, meta.UNITS)
                mem = advice.learn_cards(img, shop, read.dx, ocr, prep, reader.variants, reader.SHOP_X, ROOT / "data/learned.json")
                team.extra = mem
                state["held"] = held
                if rec.dir: freq.update(rec.dir / "log.jsonl", advice.fix_name)
                costs.learn(img, shop, read.dx, reader.SHOP_X)
                ref = [read.dx, prints(img, read.dx), r["gold"], 0, item_snap(img)]              # ảnh mà lệnh sắp ra dựa vào; chỉ đổi sau khi lệnh mới đã ra
                at = home(img); gone_for = 0 if at else gone_for + 1
                if not at and gone_for == 1 and mem_.ctx:
                    state.update(dt=time.time() - t, t_extra=t_extra)
                    continue      # một ảnh lạ (dòng thông báo che): chưa vội coi là đi khỏi sân
                if at:
                    bn.look(img, shop, r["gold"])
                    seen = bench_now(img, bn, team, bars)
                    team.update(img, seen, counts, every=bars)
                    roster.look(team, img)
                    counts, held_, gear = mem_.twice("counts", counts), mem_.twice("held", held), mem_.twice("tools", raw_tools)
                    lv, gold, xp, rnd = (mem_.keep(k, r[k]) for k in ("level", "gold", "xp", "round"))
                    names, seats = [u[2] for u in team.board], {i: n for i, n, _ in seen}
                    miss = roster.missing(team)
                    body = (sorted((arrows.slot((x, y)) or (x, y), n, bool(team.star.get((x, y))), team.load.get((x, y), 0)) for x, y, n in team.board), seats, miss)
                    late = sum(miss) > 0 and mem_.waited(miss, t) > 45        # không ai bấm giúp: đành tính với con đã biết
                    if not sum(miss): mem_.waited(None, t)
                    ctx = dict(round=rnd, shop=shop, seats=seats, board=names, held=list(held_), xp=(lv, xp), miss=sum(miss), calm=state["plan"])
                    keep = mem_.follow(ctx)
                    if keep and list(held_) != mem_.acts.get("held", []):      # vừa ghép / nhặt đồ: tính lại phần đồ ngay, kể cả khi còn dấu ?
                        team.acts = dict(mem_.acts)
                        gear_say = it.tips(held_, team, img, gear)
                        mem_.lines = [x for x in mem_.lines if not x.startswith(steady.BOX)] + gear_say
                        mem_.acts = {**team.acts, "held": list(held_)}
                    fresh = not keep and mem_.need(str(body), (shop, gold, lv, xp, rnd, state["hp"], free, str(held_), str(gear), str(counts), late))
                    if fresh and sum(miss) and not late:
                        say = roster.away(team, lv, gold, shop, rnd, xp, state["hp"], free) + it.tips(held_, team, img, gear)
                        k = sum(miss) if team.now else miss[1]
                        mem_.put(([f"BẤM: {k} con có dấu ?"] if k else []) + say, {**team.acts, "held": list(held_)}, seats, ctx)
                    elif fresh:
                        team.aims = it.aims(held_, team, img)          # đồ đang có quyết định đội hình
                        say = roster.orders(team, img, lv, gold, shop, counts, rnd, xp, {**costs.c, **meta.COST}, state["hp"], free) + it.tips(held_, team, img, gear)
                        own = collections.Counter(n for _, n, _ in seen if n)
                        for x, y, n in team.board: own[n] += 3 if team.star.get((x, y)) else 1
                        near = [n for n, k in own.items() if k == 2]           # còn thiếu đúng 1 con để lên sao
                        out_there = own + collections.Counter(foe.seen()) + collections.Counter(x for x in shop if x)
                        if near: say += pool.tips(near, out_there, costs.c, odds, freq)
                        mem_.put(say, {**team.acts, "held": list(held_)}, seats, ctx)
                    state["buy"], team.live = mem_.show(seats, names, shop, held_)
                    if rec.dir and state["buy"] != state.get("said"):       # ghi mọi lệnh để xem lại lúc tool đổi ý
                        state["said"] = list(state["buy"])
                        with open(rec.dir / "lenh.jsonl", "a", encoding="utf8") as f:
                            f.write(json.dumps({"t": round(t, 1), "round": r["round"], "ban": [u[2] for u in team.board], "ghe": [n for _, n, _ in seen], "lenh": state["buy"]}, ensure_ascii=False) + chr(10))
                    state["btn"], state["box"] = buttons(team), team.live.get("box", [])
                    state["buyx"] = [x + read.dx - 3 for n, x in zip(shop, reader.SHOP_X) if n and n in team.live.get("buy", ())]
                else:
                    bn.prev = None; mem_.left()
                    state["buy"] = roster.away(team, r["level"], r["gold"], shop, r["round"], r["xp"], state["hp"], free)
                    team.live = team.acts
                    state.update(btn=buttons(team), box=[], buyx=[x + read.dx - 3 for n, x in zip(shop, reader.SHOP_X) if n and n in team.live["buy"]])
                    for k in (1, 2, 3):                        # lúc xem sân khác: lưu tối đa 3 ảnh mỗi vòng, cách nhau 4 giây
                        f = rec.dir and r["round"] and r["round"][0] != "1" and t - state.get("tham", 0) > 4 and rec.dir / f"{r['round']}_tham{k}.png"
                        if f and not f.exists(): state["tham"] = t; img.save(f); break
                stop = re.search(r"còn (\d+) vàng", getattr(team, "roll", None) or "")
                ref[3] = int(stop[1]) if stop else 0
                item_wait = at and (held != held_ or raw_tools != gear)
                state.update(ref=ref, busy=mem_.tries > 0 or item_wait, gone={"item"} if at and held != held_ else set())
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
        state.update(dt=time.time() - t, t_extra=t_extra)
        if img is not None: journal.write("doc", r=r["round"], dt=round(state["dt"], 2), doc=round(t_read, 2), them=round(t_extra, 2), ban=state["busy"], nha=not state["away"], vang=r["gold"])
        wait = 0.05 if state["busy"] else max(0.05, 0.45 - (time.time() - t))
        wake.wait(wait)

def hotkeys():
    u32.RegisterHotKey(None, 1, 0x4003, ord("H")); u32.RegisterHotKey(None, 2, 0x4003, ord("Q")); u32.RegisterHotKey(None, 3, 0x4003, ord("N"))
    m = wintypes.MSG()
    while u32.GetMessageW(ctypes.byref(m), None, 0, 0) > 0:
        if m.message == 0x312:
            if m.wParam == 1: state["show"] = not state["show"]
            elif m.wParam == 3: state["names"] = not state["names"]
            else: state["quit"] = True

def through(win):
    """Xuyên chuột, không lấy tiêu điểm, không hiện ở taskbar."""
    h = u32.GetParent(win.winfo_id()) or win.winfo_id()
    u32.SetWindowLongW(h, -20, u32.GetWindowLongW(h, -20) | 0x80000 | 0x20 | 0x8000000 | 0x80)

LOOK = {"name": ("#10242b", "#ffffff"), "ask": ("#ffd23f", "#201800"), "sell": ("#d63a3a", "#ffffff"), "up": ("#1f9d4d", "#ffffff"),
        "down": ("#3b5568", "#ffffff"), "item": ("#1f9d4d", "#ffffff"), "big": ("#ff8a00", "#1a0d00"), "wait": ("#6b7780", "#ffffff"), "stop": ("#2fe07a", "#06200f")}

def draw(cv, marks, paths=(), frames=()):
    cv.delete("all")
    for a, b, c, d, col, t in frames:
        cv.create_rectangle(a, b, c, d, outline=col, width=4)
        if t:
            cv.create_rectangle(c + 2, b + 14, c + 46, b + 36, fill=col, outline="")
            cv.create_text(c + 24, b + 25, text=t, font=("Segoe UI", 10, "bold"), fill="#102010")
    for p in paths: cv.create_line(*[c for q in p for c in q], fill=arrows.COLOR, width=5, arrow="last", arrowshape=(18, 22, 9), capstyle="round")
    for x, y, t, k in marks:
        if k in ("big", "wait", "stop"):
            cv.create_rectangle(x - 92, y - 24, x + 92, y + 24, fill=LOOK[k][0], outline="")
            cv.create_text(x, y, text=t, font=("Segoe UI", 15, "bold"), fill=LOOK[k][1]); continue
        half = 5 + 4 * len(t)
        cv.create_rectangle(x - half, y - 10, x + half, y + 10, fill=LOOK[k][0], outline="")
        cv.create_text(x, y, text=t, font=("Segoe UI", 9, "bold"), fill=LOOK[k][1])

def main():
    ctypes.windll.kernel32.CreateMutexW(None, False, "tft_coach_overlay")
    if ctypes.windll.kernel32.GetLastError() == 183:            # đã có một bản đang chạy: bảo nó hiện lên
        SHOW.touch(); return
    SHOW.unlink(missing_ok=True)
    w = tk.Tk(); w.overrideredirect(True); w.attributes("-topmost", True, "-alpha", 0.82); w.configure(bg="#0b1a1f")
    lab = tk.Label(w, font=("Segoe UI", 12, "bold"), fg="#ffffff", bg="#0b1a1f", padx=10, pady=2, wraplength=350, justify="left"); lab.pack(anchor="w")
    sub = tk.Label(w, font=("Segoe UI", 11), fg="#f3e6c4", bg="#0b1a1f", padx=10, wraplength=350, justify="left"); sub.pack()
    w.geometry("+66+52"); w.update()
    through(w)
    w.attributes("-alpha", 0.82)
    mk = tk.Toplevel(w); mk.overrideredirect(True); mk.configure(bg="#010203")
    mk.geometry("1920x1080+0+0"); mk.attributes("-topmost", True, "-transparentcolor", "#010203")
    cv = tk.Canvas(mk, bg="#010203", highlightthickness=0); cv.pack(fill="both", expand=True); mk.update()
    through(mk)
    for fn in (worker, hotkeys, watch_clicks): threading.Thread(target=fn, daemon=True).start()
    drawn, logged = [None], [None]
    def tick():
        if state["quit"]: w.destroy(); return
        big, small = ("Lỗi đọc màn hình, đang thử lại...", "") if state["err"] else text(state["r"])
        if time.time() - state["note"][0] < 4: small = state["note"][1]
        if state["old"]: small = "(số liệu lần trước)"
        lab.config(text=big); sub.config(text=small)
        if small: sub.pack(anchor="w")
        else: sub.pack_forget()
        w.update_idletasks(); w.geometry("+66+52")
        w.attributes("-topmost", True); mk.attributes("-topmost", True)
        tk_now = todo(len(state["bench"]) >= 8)
        some, ar = pick_marks(tk_now)
        fr = boxes(tk_now)
        both = some + state["cmarks"] + state["pick"]
        key = (both, ar, fr)
        if key != drawn[0]: drawn[0] = key; draw(cv, *key)
        seen = (big, small, tuple(m[2] for m in both), len(ar), len(fr), state["show"])
        if seen != logged[0]:                          # màn hình đổi: ghi lại đúng thứ người chơi thấy
            logged[0] = seen
            journal.write("hien", r=(state["r"] or EMPTY)["round"], lon=big, nho=small, nhan=list(seen[2]), mui_ten=len(ar), khung=len(fr), an=not state["show"])
        if SHOW.exists(): SHOW.unlink(missing_ok=True); state["show"] = True
        if state["show"] and big: w.deiconify() if w.state() == "withdrawn" else None
        else: w.withdraw()
        w.after(100, tick)
    tick(); w.mainloop()

if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--anh":
        sys.stdout.reconfigure(encoding="utf8")
        for p in sys.argv[2:]:
            im = Image.open(p).convert("RGB"); t = time.time(); r = read(im); t1 = time.time(); read(im)
            print(f"{p}: {t1 - t:.2f}s, đọc lại {time.time() - t1:.2f}s\n{text(r)}\n")
    else: main()
