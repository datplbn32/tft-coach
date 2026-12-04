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
state = {"r": None, "dt": 0, "t_read": 0, "t_extra": 0, "err": None, "show": True, "quit": False, "old": False, "marks": [], "arrows": [], "move": [], "btn": [], "away": False, "plan": True, "names": False, "box": [], "spot": ({}, []), "buyx": [], "ref": None, "gone": set(), "hot": [], "clicks": 0, "rolls": 0, "rollst": "", "busy": False, "bench": [], "foe": (None, []), "car": "", "cmarks": [], "pick": [], "held": [], "shop": [], "hp": None, "note": (0, ""), "buy": [], "aug": [], "traits": [], "lock": None, "rescan": False, "tab": 0, "team": None, "mini": False, "scan": set(), "scanned": {}, "held_mem": [], "tools_mem": [], "it": None}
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
    for k, slots, _ in []:                                         # lệnh đồ giờ vẽ trong bảng (tab ĐỘI & XẾP), không vẽ vào game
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
    return []                                                      # lệnh đồ vẽ trong bảng, không vẽ vào game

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
    elif state["lock"] and t: last = "✔ làm theo thứ tự · lệch thì Ctrl+Alt+R"
    else: last = "✔ đã đọc xong" + ("" if t else ", chưa cần làm gì")
    keep_item = [] if any(x.startswith(("GHÉP", "GẮN")) for x in t) else [x for x in state["buy"] if x.startswith("GIỮ:")][:1]
    way = keep_item + [x for x in state["buy"] if x.startswith(("CHIẾN THUẬT", "HƯỚNG"))]
    return last, chr(10).join([f"{i}. {x}" for i, x in enumerate(t, 1)] + [x for x in way if x not in t])

def layout(team):
    """Tab XẾP TƯỚNG: ai đứng hàng trước, ai hàng sau, chủ lực đứng đâu."""
    if not team or not team.board: return "Chưa thấy tướng trên bàn"
    table, comp = team.table(), team.target.comp
    main = comp["carry"] if comp else None
    front, back, wrong = [], [], []
    for x, y, n in team.board:
        if n not in table: continue
        w = roster.where(n, team.info, table) or ("trước" if roster.role(n, team.info, table) == "tank" else "sau")
        s = arrows.slot((x, y)); row = s[0] if s else None            # hàng 0 = sát đối thủ, 3 = cuối
        tag = n + (" ★2" if team.star.get((x, y)) else "") + (f" {team.load.get((x, y))} đồ" if team.load.get((x, y)) else "")
        (front if w == "trước" else back).append(tag)
        if row is not None and (w == "trước") != (row <= 1): wrong.append(f"DỜI {n} lên hàng {'trước' if w == 'trước' else 'cuối'}")
    out = ["HÀNG TRƯỚC: " + (", ".join(front) or "chưa có ai"), "HÀNG SAU: " + (", ".join(back) or "chưa có ai")]
    if main: out.append(f"CHỦ LỰC {main}: đứng góc cuối, phía xa đối thủ mạnh nhất; tank chính đứng ngay trước nó")
    return chr(10).join(wrong[:3] + out)

def ago(k):
    """Lần quét tướng/đồ gần nhất: 'vòng 3-2, 40 giây trước' hoặc 'chưa quét'."""
    s = state["scanned"].get(k)
    if not s: return "CHƯA QUÉT, bấm nút Quét"
    return (f"vòng {s[1]}, " if s[1] else "") + f"{int(time.time() - s[0])} giây trước"

def memo(team, it):
    """Tab ĐỘI: bộ nhớ đội đang có, đội hướng tới, đồ đang có, đồ nên nhặt ở chợ."""
    if not team: return "Chưa có dữ liệu"
    out, comp = [], team.target.comp
    star = lambda x, y: " ★2" if team.star.get((x, y)) else ""
    out.append(f"ĐỘI ĐANG CÓ ({ago('units')})")
    out.append("  Bàn: " + (", ".join(n + star(x, y) for x, y, n in team.board) or "chưa biết"))
    out.append("  Ghế: " + (", ".join(n or "?" for _, n, _ in team.units) or "trống"))
    if comp:
        own = {u[2] for u in team.board} | {n for _, n, _ in team.units if n}
        st = meta.style(comp)
        out.append(f"HƯỚNG TỚI: {comp['name']} · chủ lực {comp['carry']}")
        out.append("  Kiểu chơi: " + st["ten"])
        out.append("  Có: " + (", ".join(n for n in comp["units"] if n in own) or "chưa có"))
        out.append("  Còn thiếu: " + (", ".join(n for n in comp["units"] if n not in own) or "đủ rồi"))
    else: out.append("HƯỚNG TỚI: chưa đủ 3 tướng của đội nào")
    held = state["held_mem"]
    name = lambda k: (it.full.get(k) or {}).get("name") or it.comp.get(k) or "?" if it else k
    out.append(f"ĐỒ ĐANG CÓ ({ago('items')}): " + (", ".join(name(k) for k in held) or "không có"))
    if comp and it:
        need_star, two = meta.stars(comp), {n for x, y, n in team.board if team.star.get((x, y))}
        out.append("CẦN ĐẠT (sao · đồ):")
        for n in sorted(comp["units"], key=lambda n: (n not in comp["gear"], n != comp["carry"])):
            s = need_star[n]; ok = "" if n not in own else " ✔" if n in two and s == 2 else ""
            g = comp["gear"].get(n)
            if g or s == 3: out.append(f"  {n} ★{s}{ok}" + (" · " + ", ".join(name("TFT_Item_" + k) for k in g) if g else ""))
        rest = [n for n in comp["units"] if n not in comp["gear"] and need_star[n] == 2]
        if rest: out.append("  ★2: " + ", ".join(n + (" ✔" if n in two else "") for n in rest))
        need, have = collections.Counter(), collections.Counter(held)
        for f in ("TFT_Item_" + k for u in comp["gear"] for k in comp["gear"][u]):
            if have[f]: have[f] -= 1; continue
            for p in it.full.get(f, {}).get("parts", []): need[p] += 1
        for p in list(need):
            take = min(need[p], have[p]); need[p] -= take
        pick = [it.comp.get(p, p) + (f" ×{c}" if c > 1 else "") for p, c in need.most_common() if c > 0]
        out.append("ĐI CHỢ NHẶT: " + (" > ".join(pick[:6]) or "đã đủ mảnh đồ"))
    return chr(10).join(out)

def set_cell(team, where, name):
    """Người chơi tự chọn tướng cho một ô: ("bàn", hàng, cột) hoặc ("ghế", ô 1-9). name None = xóa."""
    if where[0] == "bàn":
        r, k = where[1:]
        b = (arrows.XS[r][k] - 36, arrows.YS[r] - 64)               # vị trí thanh máu ứng với ô đó
        team.board = [u for u in team.board if arrows.slot(u[:2]) != (r, k)] + ([(*b, name)] if name else [])
        team.bars = [x for x in team.bars if arrows.slot(x[:2]) != (r, k)] + ([b] if name else [])
    else:
        i = where[1]
        team.units = sorted([u for u in team.units if u[0] != i] + ([(i, name, None)] if name else []))
        state["bench"] = team.units
    state["scanned"].setdefault("units", (time.time(), (state["r"] or EMPTY)["round"]))
    state["lock"] = None; state["rescan"] = True; wake.set()

def draw_edit(c, team, pick):
    """Tab SỬA: bàn 4×7 và ghế 9 ô, bấm ô để chọn tướng."""
    c.delete("all")
    W, H = 80, 58
    names = {arrows.slot(u[:2]): u[2] for u in team.board} if team else {}
    seat = {i: n for i, n, _ in team.units} if team else {}
    c.create_text(8, 6, anchor="nw", text="Bấm một ô rồi chọn tướng bên dưới  ·  ▲ phía đối thủ", font=("Segoe UI", 10), fill="#9fb8c0")
    for r in range(4):
        for k in range(7):
            x, y = 10 + k * W + (W // 2 if r % 2 else 0), 28 + r * H
            pts = [x + W / 2, y, x + W - 3, y + H * 0.27, x + W - 3, y + H * 0.8, x + W / 2, y + H + 5, x + 3, y + H * 0.8, x + 3, y + H * 0.27]
            n, sel = names.get((r, k)), pick == ("bàn", r, k)
            tag = f"b{r}_{k}"
            c.create_polygon(pts, fill="#2b6f8f" if n else "#16282e", outline="#ffd23f" if sel else "#3d5862", width=3 if sel else 1, tags=tag)
            c.create_text(x + W / 2, y + H / 2 + 2, text=(n or "+")[:9], font=("Segoe UI", 10, "bold") if n else ("Segoe UI", 12), fill="#ffffff" if n else "#4d6a74", tags=tag)
    y = 28 + 4 * H + 22
    c.create_text(8, y - 4, anchor="sw", text="Hàng chờ", font=("Segoe UI", 10), fill="#9fb8c0")
    for i in range(1, 10):
        x, sel, n = 8 + (i - 1) * 66, pick == ("ghế", i), seat.get(i)
        tag = f"g{i}"
        c.create_rectangle(x, y, x + 62, y + 34, fill="#2b6f8f" if n else "#16282e", outline="#ffd23f" if sel else "#3d5862", width=3 if sel else 1, tags=tag)
        c.create_text(x + 31, y + 17, text=(n or str(i))[:8], font=("Segoe UI", 9, "bold") if n else ("Segoe UI", 10), fill="#ffffff" if n else "#4d6a74", tags=tag)
    y += 62                                                          # đồ đang có: bấm món để bỏ, "+ Thêm đồ" để nhập
    c.create_text(8, y - 4, anchor="sw", text="Đồ đang có (bấm món để bỏ)", font=("Segoe UI", 10), fill="#9fb8c0")
    it, x = state["it"], 8
    for j, k in enumerate(state["held_mem"]):
        t = ((it.full.get(k) or {}).get("name") or it.comp.get(k, "?")) if it else k
        wd = 12 + 7 * len(t)
        c.create_rectangle(x, y, x + wd, y + 24, fill="#24414b", outline="#3d5862", tags=f"i{j}")
        c.create_text(x + wd / 2, y + 12, text=t, font=("Segoe UI", 9, "bold"), fill="#ffffff", tags=f"i{j}"); x += wd + 4
        if x > 520: x, y = 8, y + 28
    sel = pick == ("đồ",)
    c.create_rectangle(x, y, x + 84, y + 24, fill="#1f7a4d", outline="#ffd23f" if sel else "#1f7a4d", width=3 if sel else 1, tags="iadd")
    c.create_text(x + 42, y + 12, text="+ Thêm đồ", font=("Segoe UI", 9, "bold"), fill="#ffffff", tags="iadd")

def formation(team):
    """Đội mong muốn trên bàn: [(hàng, cột, tên, loại, đã có)]. Có đội hướng tới thì xếp cả đội đó (kể cả con chưa có).
    Hàng 0 sát đối thủ, 3 là hàng cuối. Con đã có mà đứng đúng hàng thì giữ chỗ cũ, khỏi dời."""
    table, comp = team.table(), team.target.comp
    us = [(x, y, n) for x, y, n in team.board if n in table]
    own = {u[2] for u in team.board} | {n for _, n, _ in team.units if n}
    names = list(comp["units"]) if comp else [u[2] for u in us]
    if not names: return []
    kind = lambda n: (roster.role(n, team.info, table) if n in table else None) or meta.ROLE.get(n, "?")
    front = lambda n: ((roster.where(n, team.info, table) if n in table else None) or ("trước" if meta.FRONT.get(n, kind(n) == "tank") else "sau")) == "trước"
    if comp: main = comp["carry"]
    else:
        c = [u for u in us if not front(u[2])] or us
        main = max(c, key=lambda u: (team.load.get(u[:2], 0), bool(team.star.get(u[:2])), meta.COST.get(u[2], 1)))[2]
    now = {n: arrows.slot((x, y)) for x, y, n in us}
    side = 0 if (now.get(main) or (0, 0))[1] <= 3 else 6           # chủ lực ở nửa nào thì dồn góc nửa đó
    cols = sorted(range(7), key=lambda c: abs(c - side))
    tanks = sorted((n for n in names if n != main and front(n)), key=lambda n: (kind(n) != "tank", -meta.COST.get(n, 1)))
    plan = [(main, 3, "carry", {3})] + ([(tanks[0], 2, "tank", {2})] if tanks else []) + [(n, 0, "tank", {0, 1}) for n in tanks[1:]]
    plan += [(n, 3, "back", {2, 3}) for n in names if n != main and not front(n)]
    out, used, done = [], set(), set()
    for n, row, k, ok in plan:                                       # lượt 1: con đã đứng đúng hàng thì giữ chỗ
        s = now.get(n)
        if s and s[0] in ok and s not in used: used.add(s); done.add(n); out.append((*s, n, k, True))
    mc = next((c for r, c, n, *_ in out if n == main), side)
    for n, row, k, ok in plan:                                       # lượt 2: xếp các con còn lại, tank chính đứng trước chủ lực
        if n in done: continue
        order = sorted(range(7), key=lambda c: abs(c - mc)) if row == 2 else cols
        c = next((c for c in order if (row, c) not in used), None)
        if c is None: continue
        used.add((row, c)); out.append((row, c, n, k, n in own))
    return out

def hexagon(x, y, w, h):
    return [x + w / 2, y, x + w, y + h * 0.27, x + w, y + h * 0.78, x + w / 2, y + h, x, y + h * 0.78, x, y + h * 0.27]

def draw_board(c, cells, now=None, seats=(), gear=(), held=(), title=""):
    """Sơ đồ bàn: ô to = tướng đang đứng, ô nhỏ lệch lên trên = đội mong muốn (màu theo vai, mờ = chưa có)."""
    c.delete("all")
    W, H = 84, 74
    fill = {"carry": "#d4a017", "tank": "#2f6fd6", "back": "#8a4fd0"}
    want = {(r, k): (n, t, got) for r, k, n, t, got in cells}
    goal = {n for _, _, n, _, _ in cells}
    now = now or {}
    c.create_text(6, 6, anchor="nw", text="▲ PHÍA ĐỐI THỦ", font=("Segoe UI", 11, "bold"), fill="#ffb3b3")
    if title: c.create_text(632, 6, anchor="ne", text=title, font=("Segoe UI", 11, "bold"), fill="#ffd23f")
    for r in range(4):
        for k in range(7):
            x, y = 8 + k * W + (W // 2 if r % 2 else 0), 30 + r * (H - 8)
            cur, (n, t, got) = now.get((r, k)), want.get((r, k), (None, None, False))
            same = cur and cur == n
            out_ = cur and goal and cur not in goal                    # đang đứng nhưng không thuộc đội mong muốn
            c.create_polygon(hexagon(x + 2, y, W - 4, H), fill=fill[t] if same else "#2a3f47" if cur else "#142328",
                             outline="#e05a5a" if out_ else "#5d7c87" if cur else "#2c444c", width=2 if out_ else 1)
            if cur: c.create_text(x + W / 2, y + H * 0.8, text=cur[:10], font=("Segoe UI", 10, "bold"), fill="#ffb3b3" if out_ else "#ffffff")
            if n and not same:                                       # đội mong muốn: ô nhỏ chồng lên, lệch lên trên; mờ = chưa có
                c.create_polygon(hexagon(x + W * 0.2, y - 6, W * 0.6, H * 0.6), fill=fill.get(t, "#466069") if got else "#1b2a30",
                                 outline=fill.get(t, "#ffffff") if not got else "#ffffff", width=2, dash=() if got else (4, 3))
                c.create_text(x + W / 2, y - 6 + H * 0.3, text=n[:8], font=("Segoe UI", 9, "bold"), fill="#ffffff" if got else fill.get(t, "#cfe3ea"))
            if same: c.create_text(x + W / 2, y + H * 0.38, text="✔", font=("Segoe UI", 12, "bold"), fill="#ffffff")
    spot = {n: (8 + k * W + (W // 2 if r % 2 else 0) + W / 2, 30 + r * (H - 8)) for (r, k), n in now.items()}
    y = 30 + 4 * (H - 8) + 22                                        # hàng chờ
    c.create_text(8, y - 4, anchor="sw", text="Hàng chờ", font=("Segoe UI", 10), fill="#9fb8c0")
    for i in range(1, 10):
        n = dict((a, b) for a, b in seats).get(i); x = 8 + (i - 1) * 68
        c.create_rectangle(x, y, x + 64, y + 30, fill="#2a3f47" if n else "#142328", outline="#5d7c87" if n else "#2c444c")
        c.create_text(x + 32, y + 15, text=(n or "")[:8], font=("Segoe UI", 9, "bold"), fill="#ffffff")
        if n and n not in spot: spot[n] = (x + 32, y)
    y += 40
    c.create_text(8, y + 10, anchor="w", text="Đồ:", font=("Segoe UI", 10, "bold"), fill="#9fb8c0")
    used = {p for _, parts, _ in gear for p in parts}
    x = 40
    for h in held:                                                   # đồ đang có, món sắp dùng tô xanh
        wd = 8 + 7 * len(h)
        c.create_rectangle(x, y, x + wd, y + 20, fill="#1f9d4d" if h in used else "#24414b", outline="")
        c.create_text(x + wd / 2, y + 10, text=h, font=("Segoe UI", 9, "bold"), fill="#ffffff"); x += wd + 4
        if x > 600: break
    stack = collections.Counter()
    for j, (verb, parts, who) in enumerate(gear[:3], 1):              # lệnh đồ: nhãn xanh trên đầu tướng nhận, nhiều lệnh thì xếp chồng
        if who not in spot: continue
        px, py = spot[who]; py -= 20 * stack[who]; stack[who] += 1; tx = f"{j}. {verb} {parts[-1]}"
        wd = 10 + 6.5 * len(tx)
        c.create_rectangle(px - wd / 2, py - 20, px + wd / 2, py - 2, fill="#1f9d4d", outline="#ffffff")
        c.create_text(px, py - 11, text=tx, font=("Segoe UI", 9, "bold"), fill="#ffffff")
    y += 30
    for i, (t, s2) in enumerate((("carry", "chủ lực"), ("tank", "đỡ đòn"), ("back", "đánh xa"))):
        c.create_rectangle(10 + i * 105, y, 26 + i * 105, y + 16, fill=fill[t], outline="")
        c.create_text(32 + i * 105, y + 8, anchor="w", text=s2, font=("Segoe UI", 10), fill="#ffffff")
    c.create_text(10, y + 28, anchor="w", text="ô to: đang có · ô nhỏ: đội mong muốn (viền đứt = chưa có) · ✔ đúng · viền đỏ = ngoài đội", font=("Segoe UI", 9), fill="#cfe3ea")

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
    sig = [bench.signature(img, bn.empty, x) for x in bench.X]
    lost = [i for i, s in enumerate(sig) if s is None and i in team.seats]
    hold = len(lost) >= 2 and not getattr(team, "vanish", False)     # nhiều con biến mất cùng lúc (lúc chuyển cảnh): đợi thêm 1 lần đọc
    team.vanish = hold
    for i, x in enumerate(bench.X):
        s = sig[i]
        if s is None and hold and i in team.seats: out.append((i + 1, team.seats[i][0], team.seats[i][1])); continue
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
                    state["plan"] = roster.planning(bars, team.units)          # không tự nhận tướng: chỉ quét khi người chơi bấm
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
    state["team"] = team
    if not rec.resumed: team.reset()
    cur, mem_ = rec.dir, steady.Memory()
    it = items.Items(ROOT / "data")
    state["it"] = it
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
                            ]
                    counts, free, odds, chain = [j.result() for j in jobs]
                want = set(state["scan"]); state["scan"] = set()            # người chơi bấm QUÉT: đọc tướng / đồ đúng lúc đó
                if "items" in want:
                    state["held_mem"], state["tools_mem"] = it.read(img), it.tools(img)
                    mem_.kept["held"], mem_.kept["tools"] = (state["held_mem"],) * 2, (state["tools_mem"],) * 2
                    state["scanned"]["items"] = (time.time(), r["round"])
                held, raw_tools = state["held_mem"], state["tools_mem"]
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
                    if "units" in want:                                  # quét 3 ảnh liền cho chắc tên
                        for k in range(3):
                            im2 = img if k == 0 else ImageGrab.grab((0, 0, 1920, 1080))
                            bars = roster.find_bars(im2)
                            bn.look(im2, shop, r["gold"])
                            seen = bench_now(im2, bn, team, bars)
                            team.update(im2, seen, counts, every=bars)
                            if k < 2: time.sleep(0.15)
                        team.units = state["bench"] = seen
                        roster.look(team, im2)
                        state["scanned"]["units"] = (time.time(), r["round"]); mem_.ctx = None; state["lock"] = None
                    seen = list(team.units)
                    counts, held_, gear = mem_.twice("counts", counts), mem_.twice("held", held), mem_.twice("tools", raw_tools)
                    lv, gold, xp, rnd = (mem_.keep(k, r[k]) for k in ("level", "gold", "xp", "round"))
                    names, seats = [u[2] for u in team.board], {i: n for i, n, _ in seen}
                    miss = roster.missing(team)
                    body = (sorted((arrows.slot((x, y)) or (x, y), n, bool(team.star.get((x, y))), team.load.get((x, y), 0)) for x, y, n in team.board), seats, miss)
                    late = sum(miss) > 0 and mem_.waited(miss, t) > 45        # không ai bấm giúp: đành tính với con đã biết
                    if not sum(miss): mem_.waited(None, t)
                    ctx = dict(round=rnd, shop=shop, seats=seats, board=names, held=list(held_), xp=(lv, xp), miss=sum(miss), calm=state["plan"])
                    keep = mem_.follow(ctx)
                    size = (len(seats) + len(team.board) + miss[0], sum(1 for x in shop if not x))     # (số tướng có, ô shop trống)
                    if state["lock"] and (size[0] != state["lock_n"][0] or size[1] > state["lock_n"][1]): state["rescan"] = True    # mua hoặc bán tướng: quét lại
                    if state["rescan"]:                              # Ctrl+Alt+R: người chơi bảo quét lại
                        state.update(rescan=False, lock=None); keep = False; mem_.ctx = mem_.done = None
                    elif state["lock"] == rnd and mem_.lines: keep = True     # danh sách cố định trong vòng: không tự tính lại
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
                        state["lock"], state["lock_n"] = rnd, size
                    state["buy"], team.live = mem_.show(seats, names, shop, held_)
                    if state["lock"] and not any(not x.startswith(("CHIẾN THUẬT", "HƯỚNG", "TÌM", "GIỮ VÀNG", "ĐỘI HÌNH", "KHÔNG MUA", "ĐẦU TRẬN")) for x in state["buy"]):
                        state["lock"] = None                         # làm xong hết: được tính tiếp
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
    u32.RegisterHotKey(None, 1, 0x4003, ord("H")); u32.RegisterHotKey(None, 2, 0x4003, ord("Q")); u32.RegisterHotKey(None, 3, 0x4003, ord("N")); u32.RegisterHotKey(None, 4, 0x4003, ord("R")); u32.RegisterHotKey(None, 5, 0x4003, ord("T")); u32.RegisterHotKey(None, 6, 0x4003, ord("C"))
    m = wintypes.MSG()
    while u32.GetMessageW(ctypes.byref(m), None, 0, 0) > 0:
        if m.message == 0x312:
            if m.wParam == 1: state["show"] = not state["show"]
            elif m.wParam == 3: state["names"] = not state["names"]
            elif m.wParam == 4: state["scan"] |= {"units", "items"}; state["rescan"] = True; wake.set()
            elif m.wParam == 5: state["tab"] = {0: 1, 1: 3}.get(state["tab"], 0); state["mini"] = False
            elif m.wParam == 6: state["mini"] = not state["mini"]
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
    w = tk.Tk(); w.overrideredirect(True); w.attributes("-topmost", True, "-alpha", 0.88); w.configure(bg="#0b1a1f")
    bar = tk.Frame(w, bg="#0b1a1f"); bar.pack(anchor="w", padx=6, pady=(4, 0))     # hàng nút bấm chuột
    keys = {}
    def press(k):
        if k in ("t0", "t1", "t2", "t3"): state["tab"] = int(k[1]); state["mini"] = False
        elif k == "mini": state["mini"] = not state["mini"]
        elif k == "hide": state["show"] = False                       # hiện lại bằng Ctrl+Alt+H
        else:
            state["scan"] |= {"all": {"units", "items"}, "units": {"units"}, "items": {"items"}}[k]
            state["rescan"] = True; state["note"] = (time.time(), "đang quét..."); wake.set()
    for k, t in (("t0", "LỆNH"), ("t1", "ĐỘI & XẾP"), ("t3", "✎ SỬA"), ("all", "⟳ Quét hết"), ("units", "Quét tướng"), ("items", "Quét đồ"), ("mini", "–"), ("hide", "Ẩn (Ctrl+Alt+H)")):
        b = tk.Label(bar, text=t, font=("Segoe UI", 10, "bold"), fg="#ffffff", bg="#24414b", padx=7, pady=2, cursor="hand2")
        b.pack(side="left", padx=2); b.bind("<Button-1>", lambda e, k=k: press(k)); keys[k] = b
    lab = tk.Label(w, font=("Segoe UI", 12, "bold"), fg="#ffffff", bg="#0b1a1f", padx=10, pady=2, wraplength=350, justify="left"); lab.pack(anchor="w")
    sub = tk.Label(w, font=("Segoe UI", 11), fg="#f3e6c4", bg="#0b1a1f", padx=10, wraplength=350, justify="left"); sub.pack()
    bd = tk.Canvas(w, width=640, height=30 + 4 * 66 + 22 + 40 + 30 + 52, bg="#0b1a1f", highlightthickness=0)     # tab XẾP TƯỚNG: sơ đồ bàn
    shown = [None]
    ed = tk.Canvas(w, width=610, height=28 + 4 * 58 + 70 + 90, bg="#0b1a1f", highlightthickness=0)     # tab SỬA: tự chọn tướng vào ô
    pk = tk.Frame(w, bg="#0b1a1f")                                   # bảng chọn tướng
    edit = {"pick": None, "drawn": None}
    game = [None]
    def typing(on):
        """Bấm vào ô gõ: tạm cho bảng nhận bàn phím; gõ xong trả lại game."""
        h = u32.GetParent(w.winfo_id()) or w.winfo_id()
        ex = u32.GetWindowLongW(h, -20)
        if on:
            fg = u32.GetForegroundWindow()
            if fg != h: game[0] = fg
            u32.SetWindowLongW(h, -20, ex & ~0x8000000); u32.SetForegroundWindow(h)
        else:
            u32.SetWindowLongW(h, -20, ex | 0x8000000)
            if game[0]: u32.SetForegroundWindow(game[0])
    def plain(s):
        import unicodedata
        s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
        return "".join(ch for ch in s if ch.isalnum() and not unicodedata.combining(ch))
    def choose(name):
        if edit["pick"] == ("đồ",):                                  # nhập đồ tay
            if name: state["held_mem"] = list(state["held_mem"]) + [name]
            state["scanned"].setdefault("items", (time.time(), (state["r"] or EMPTY)["round"])); state["lock"] = None; state["rescan"] = True; wake.set()
        elif edit["pick"] and state["team"]: set_cell(state["team"], edit["pick"], name)
        edit["pick"] = None; edit["drawn"] = None
        for x in pk.winfo_children(): x.destroy()
        typing(False)
    def picker():
        for x in pk.winfo_children(): x.destroy()
        team = state["team"]; comp = team.target.comp if team else None
        it, items_mode = state["it"], edit["pick"] == ("đồ",)
        pool_ = ({k: v for k, v in it.comp.items()} | {k: v["name"] for k, v in it.full.items() if "Corrupted" not in k}) if items_mode and it else {n: n for n in meta.COST}
        top = tk.Frame(pk, bg="#0b1a1f"); top.pack(anchor="w", pady=(0, 4))
        tk.Label(top, text="Gõ tên:", width=7, anchor="w", font=("Segoe UI", 9, "bold"), fg="#9fb8c0", bg="#0b1a1f").pack(side="left")
        ent = tk.Entry(top, font=("Segoe UI", 11), width=16, bg="#16282e", fg="#ffffff", insertbackground="#ffffff", relief="flat")
        ent.pack(side="left", padx=2, ipady=2)
        clear = tk.Label(top, text="✕ Đóng" if items_mode else "✕ Xóa ô", font=("Segoe UI", 9, "bold"), fg="#ffffff", bg="#8a2f2f", padx=6, pady=1, cursor="hand2")
        clear.pack(side="left", padx=6); clear.bind("<Button-1>", lambda e: choose(None))
        hits = tk.Frame(pk, bg="#0b1a1f"); hits.pack(anchor="w", pady=(0, 4))
        found = []
        def filt(e=None):
            for x in hits.winfo_children(): x.destroy()
            q = plain(ent.get())
            found[:] = [k for k, n in pool_.items() if q and q in plain(n)]
            found.sort(key=lambda k: (not plain(pool_[k]).startswith(q), pool_[k]))
            if q: tk.Label(hits, text="Khớp:", width=7, anchor="w", font=("Segoe UI", 9, "bold"), fg="#9fb8c0", bg="#0b1a1f").pack(side="left")
            for n in found[:6]:
                b = tk.Label(hits, text=pool_[n], font=("Segoe UI", 10, "bold"), fg="#ffffff", bg="#c77d12", padx=6, pady=1, cursor="hand2")
                b.pack(side="left", padx=1); b.bind("<Button-1>", lambda e, n=n: choose(n))
            if q and not found: tk.Label(hits, text="không có tướng nào", font=("Segoe UI", 9), fg="#ffb3b3", bg="#0b1a1f").pack(side="left")
        ent.bind("<KeyRelease>", filt)
        ent.bind("<Return>", lambda e: choose(found[0]) if found else None)
        ent.bind("<Escape>", lambda e: typing(False))
        ent.bind("<Button-1>", lambda e: (typing(True), ent.focus_force()))
        def row(title, ns, color):
            f = tk.Frame(pk, bg="#0b1a1f"); f.pack(anchor="w", pady=1)
            tk.Label(f, text=title, width=7, anchor="w", font=("Segoe UI", 9, "bold"), fg="#9fb8c0", bg="#0b1a1f").pack(side="left")
            for j, n in enumerate(ns):
                k, n = n if isinstance(n, tuple) else (n, n)             # (mã, chữ hiện) hoặc chỉ tên tướng
                if j and j % 6 == 0: f = tk.Frame(pk, bg="#0b1a1f"); f.pack(anchor="w", pady=1); tk.Label(f, text="", width=7, bg="#0b1a1f").pack(side="left")
                b = tk.Label(f, text=n, font=("Segoe UI", 9, "bold"), fg="#ffffff", bg=color, padx=5, pady=1, cursor="hand2")
                b.pack(side="left", padx=1); b.bind("<Button-1>", lambda e, k=k: choose(k))
        if items_mode:
            rowk = lambda title, ks, color: row(title, [(k, pool_[k]) for k in ks], color)
            rowk("Mảnh", list(it.comp), "#4a5560")
            if comp: rowk("Đội cần", list(dict.fromkeys("TFT_Item_" + k for u in comp["gear"] for k in comp["gear"][u] if "TFT_Item_" + k in pool_)), "#1f7a4d")
            return
        if comp: row("Đội", comp["units"], "#1f7a4d")
        for c in (1, 2, 3, 4, 5):
            row(f"{c} vàng", sorted(n for n, v in meta.COST.items() if v == c), ("#4a5560", "#2f6b3a", "#2b5b8f", "#6b3f8f", "#8f6a1f")[c - 1])
    def click(e):
        tag = next((t for t in ed.gettags("current") if t[0] in "bgi"), None)
        if not tag: return
        if tag == "iadd": edit["pick"] = ("đồ",); edit["drawn"] = None; picker(); return
        if tag[0] == "i":                                            # bấm món đồ: bỏ món đó
            h = list(state["held_mem"]); j = int(tag[1:])
            if j < len(h): h.pop(j); state["held_mem"] = h; state["lock"] = None; state["rescan"] = True; wake.set()
            edit["drawn"] = None; return
        edit["pick"] = ("bàn", *map(int, tag[1:].split("_"))) if tag[0] == "b" else ("ghế", int(tag[1:]))
        edit["drawn"] = None; picker()
    ed.bind("<Button-1>", click)
    w.geometry("+66+52"); w.update()
    h = u32.GetParent(w.winfo_id()) or w.winfo_id()                # bấm chuột được nhưng không giành tiêu điểm của game
    u32.SetWindowLongW(h, -20, u32.GetWindowLongW(h, -20) | 0x80000 | 0x8000000 | 0x80)
    w.attributes("-alpha", 0.88)
    mk = tk.Toplevel(w); mk.overrideredirect(True); mk.configure(bg="#010203")
    mk.geometry("1920x1080+0+0"); mk.attributes("-topmost", True, "-transparentcolor", "#010203")
    cv = tk.Canvas(mk, bg="#010203", highlightthickness=0); cv.pack(fill="both", expand=True); mk.update()
    through(mk)
    for fn in (worker, hotkeys, watch_clicks): threading.Thread(target=fn, daemon=True).start()
    drawn, logged = [None], [None]
    def tick():
        if state["quit"]: w.destroy(); return
        big, small = ("Lỗi đọc màn hình, đang thử lại...", "") if state["err"] else text(state["r"])
        if time.time() - state["note"][0] < 4: big = big + "  · " + state["note"][1]     # báo nhận tướng ở dòng trên, không che lệnh
        if state["old"]: small = "(số liệu lần trước)"
        cells = None
        if state["tab"] == 1:                                          # tab ĐỘI & XẾP: bộ nhớ đội hình + sơ đồ bàn
            try: big, small, cells = "Đội hình và chỗ đứng", memo(state["team"], state["it"]), formation(state["team"]) if state["team"] else []
            except Exception as e: big, small = "Đội hình và chỗ đứng", str(e)[:60]
        elif state["tab"] == 3:                                        # tab SỬA
            big, small = "Tự chọn tướng vào ô (tool dùng ngay, không cần quét)", ""
        elif state["tab"] == 2:                                        # tab ĐỘI: bộ nhớ
            try: big, small = "Bộ nhớ đội hình", memo(state["team"], state["it"])
            except Exception as e: big, small = "Bộ nhớ đội hình", str(e)[:60]
        elif "units" not in state["scanned"] and state["r"] and state["r"]["round"]: small = "Chưa quét bàn: bấm ⟳ Quét hết" + (chr(10) + small if small else "")
        if state["mini"]: small, cells = "", None                    # thu gọn: chỉ còn một dòng
        for k, b in keys.items():
            on = k == f"t{state['tab']}" and not state["mini"]
            b.config(bg="#1f9d4d" if on else "#24414b", text=("+" if state["mini"] else "–") if k == "mini" else b.cget("text"))
        lab.config(text=big); sub.config(text=small, wraplength=600 if state["tab"] in (1, 3) else 350)
        if small: sub.pack(anchor="w")
        else: sub.pack_forget()
        if state["tab"] == 3 and not state["mini"]:
            team = state["team"]
            key2 = (edit["pick"], tuple(state["held_mem"]), tuple(team.board) if team else (), tuple((i, n) for i, n, _ in team.units) if team else ())
            if key2 != edit["drawn"]: edit["drawn"] = key2; draw_edit(ed, team, edit["pick"])
            if not ed.winfo_ismapped(): ed.pack(anchor="w", padx=6, pady=4)
            if not pk.winfo_ismapped(): pk.pack(anchor="w", padx=6, pady=(0, 6))
        else:
            if ed.winfo_ismapped(): ed.pack_forget()
            if pk.winfo_ismapped(): pk.pack_forget()
        if cells:
            team = state["team"]
            here = {arrows.slot(u[:2]): u[2] for u in team.board} if team else {}
            seats = tuple((i, n) for i, n, _ in team.units) if team else ()
            gear = []                                                # GHÉP/GẮN đang bảo làm: (việc, [món], người nhận)
            for line in state["buy"]:
                m = re.match(r"(GHÉP|GẮN): (.+?) → ([^(]+)", line)
                if m: gear.append((m[1], [p.strip() for p in re.split(r"[+=]", m[2])], m[3].strip()))
            it = state["it"]
            held = tuple((it.full.get(k) or {}).get("name") or it.comp.get(k, "?") for k in state["held_mem"]) if it else ()
            key3 = (cells, here, seats, str(gear), held)
            comp = team.target.comp if team else None
            title = f"MONG MUỐN: {comp['name']}" if comp else "Chưa chốt đội: xếp theo tướng đang có"
            if key3 != shown[0]: shown[0] = key3; draw_board(bd, cells, here, seats, gear, held, title)
            if not bd.winfo_ismapped(): bd.pack(anchor="w", padx=6, pady=4)
        elif bd.winfo_ismapped(): bd.pack_forget(); shown[0] = None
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
        if state["show"]: mk.deiconify() if mk.state() == "withdrawn" else None     # ẩn thì ẩn cả nhãn, mũi tên vẽ trong game
        else: mk.withdraw()
        w.after(100, tick)
    tick(); w.mainloop()

if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--anh":
        sys.stdout.reconfigure(encoding="utf8")
        for p in sys.argv[2:]:
            im = Image.open(p).convert("RGB"); t = time.time(); r = read(im); t1 = time.time(); read(im)
            print(f"{p}: {t1 - t:.2f}s, đọc lại {time.time() - t1:.2f}s\n{text(r)}\n")
    else: main()
