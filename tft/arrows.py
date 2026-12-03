"""Mũi tên xếp chỗ: ai nên đứng ô nào. Luật chung: đỡ đòn lên trước, đánh xa về sau, chủ lực cùng bên với đỡ đòn."""
import bench, meta

XS = [(557, 673, 791, 907, 1019, 1138, 1251), (609, 723, 841, 962, 1082, 1198, 1318),
      (532, 660, 776, 903, 1022, 1147, 1275), (581, 707, 839, 966, 1091, 1222, 1349)]   # hàng 0 = trước nhất
YS = (423, 494, 571, 651)
ROWS = ("hàng đầu", "hàng hai", "hàng ba", "hàng cuối")
COLOR = "#29c8ff"                                    # màu mà phần nhận tướng đã biết bỏ qua


def slot(bar):
    """Thanh máu -> (hàng, cột) hoặc None."""
    c = [(abs(x - bar[0] - 36), r, k) for r in range(4) if 25 < YS[r] - bar[1] < 103 for k, x in enumerate(XS[r])]
    best = min(c, default=None)
    return best[1:] if best and best[0] <= 22 else None


def at(s): return XS[s[0]][s[1]], YS[s[0]]


def side(col): return "trái" if col < 3 else "phải" if col > 3 else "giữa"


def kind(n):
    """'trước' / 'sau' / None. Con áp sát, sát thủ: không ép."""
    k = meta.KIND.get(n, "")[-1:]
    return "trước" if k == "T" else "sau" if k in ("M", "C") and k else None


def plan(bars, team, units=()):
    """(mũi tên [(x1,y1,x2,y2)], dòng chữ). Chỉ nói khi biết hết tướng trên bàn."""
    own = [b for b in bars if b[1] < 685]
    pos, odd, team.placed = {}, set(), set()           # odd: ô có con chưa biết tên; placed: con LÊN đã có chỗ
    for b in own:
        s = slot(b)
        n = next((n for x, y, n in team.board if abs(x - b[0]) <= 14 and abs(y - b[1]) <= 14), None)
        if s is None or s in pos: return [], []
        if n is None: odd.add(s); continue
        pos[s] = n
    if not pos and not odd: return [], []
    acts, lines, text, moved = team.live, [], [], set()
    taken = set(pos) | odd
    load = {slot(b): k for b, k in team.load.items()}

    def free(rows, col, lo=0, hi=6, apart=False):
        c = [(r, k) for r in rows for k in range(lo, hi + 1) if (r, k) not in taken]
        if apart: c = [s for s in c if not any(q[0] == s[0] and abs(q[1] - s[1]) == 1 for q in taken)] or c
        return min(c, key=lambda s: (rows.index(s[0]), abs(s[1] - col)), default=None)

    def go(s, d, n):
        lines.append((*at(s), *at(d)))
        text.append(f"DỜI: {n} → {ROWS[d[0]]}, bên {side(d[1])}" if side(d[1]) != "giữa" else f"DỜI: {n} → {ROWS[d[0]]}, giữa")
        taken.discard(s); taken.add(d); moved.add(s)

    # lên bàn / xuống ghế
    names = {n: i for i, n, _ in units if n}
    down = []
    for d in acts.get("down", ()):                    # hai con trùng tên: xuống con ít đồ hơn
        s = min((s for s, n in pos.items() if n == d and s not in down), key=lambda s: load.get(s, 0), default=None)
        if s: down.append(s)
    room = (getattr(team, "level", 0) or 0) - len(taken)
    for n in acts.get("up", ()):
        if n not in names: continue
        if down: d = down.pop(0)
        elif room > 0: d = free([3, 2] if kind(n) == "sau" else [0, 1], 3); room -= 1
        else: d = None                                # bàn kín mà không rõ thay ai: không bảo lên
        if d: team.placed.add(n); lines.append((bench.X[names[n] - 1], 678, *at(d))); taken.add(d); moved.add(d)
    used = {i for i, _, _ in units}
    for s in down:
        i = min((i for i in range(1, 10) if i not in used), key=lambda i: abs(bench.X[i - 1] - at(s)[0]), default=None)
        if i: lines.append((*at(s), bench.X[i - 1], 678)); used.add(i); moved.add(s)
    if len(lines) > 2: team.placed = {n for n in list(acts.get("up", ())) if n in team.placed and n in names and any(q[0] == bench.X[names[n] - 1] for q in lines[:2])}
    if odd and not lines: return [], []
    if lines: return lines[:2], []                    # đổi người xong rồi mới tính chỗ đứng

    for s, n in list(pos.items()):
        k = kind(n)
        if k == "trước" and s[0] >= 2: d = free([0, 1], s[1])
        elif k == "sau" and s[0] <= 1: d = free([3, 2], s[1], apart=True)
        else: continue
        if d: go(s, d, n)
    front = [s[1] for s, n in pos.items() if kind(n) == "trước" and s[0] <= 1]
    if len(front) < 2:                                # ít con đỡ đòn: tính cả con áp sát
        front = [s[1] for s, n in pos.items() if meta.FRONT.get(n) and s[0] <= 1]
    mid = sum(front) / len(front) - 3 if front else 0
    back = [s for s, n in pos.items() if kind(n) == "sau" and s not in moved]
    comp = team.target.comp
    if back and len(front) >= 2 and abs(mid) >= 0.4:
        s = max(back, key=lambda s: (bool(comp and pos[s] == comp["carry"]), load.get(s, 0), meta.COST.get(pos[s], 1)))
        left = mid < 0
        if load.get(s, 0) and (s[1] >= 3 if left else s[1] <= 3):
            d = free([3], s[1], 0 if left else 4, 2 if left else 6, apart=True)
            if d: go(s, d, pos[s])
    return lines[:2], text[:2]


def bend(x1, y1, cx, cy, x2, y2):
    return [((1 - t) ** 2 * x1 + 2 * t * (1 - t) * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * cy + t * t * y2) for t in [i / 24 for i in range(25)]]


def slot_y(i): return 262 + 54.1 * i + 22


def join(i, j):
    """Mũi tên từ ô đồ i sang ô đồ j, cong bên phải, không chạm chữ tộc hệ."""
    a, b = slot_y(i), slot_y(j)
    return bend(62, a, 108, (a + b) / 2, 64, b)


def give(i, spot, bars):
    """Mũi tên từ ô đồ i tới chân tướng: đi theo khe giữa hai dòng tộc hệ rồi mới vào sân."""
    y = 264 + 52.8 * i + 48
    if y > 670: return None
    best = None
    for b in (0, 60, -60, 120, -120, 180, -180, 260, -260):
        pts = bend(255, y, (255 + spot[0]) / 2, (y + spot[1]) / 2 + b, *spot)
        if any(p[1] > 680 or p[0] < 250 for p in pts): continue
        hit = sum(bx - 26 < x < bx + 76 and by - 12 < yy < by + 42 for x, yy in pts for bx, by in bars if by < 685)
        if hit == 0: return [(62, y), (255, y)] + pts
    return best


def feet(bar):
    s = slot(bar)
    return at(s) if s else (bar[0] + 36, bar[1] + 75)


def route(line, bars):
    """Đường cong né thanh máu. Trả về các điểm, hoặc None nếu không né được."""
    x1, y1, x2, y2 = line
    dx, dy = x2 - x1, y2 - y1
    n = max(1, (dx * dx + dy * dy) ** 0.5)
    for bend in (0, 40, -40, 80, -80, 120, -120, 170, -170, 230, -230, 300, -300):
        cx, cy = (x1 + x2) / 2 - dy / n * bend, (y1 + y2) / 2 + dx / n * bend
        pts = [((1 - t) ** 2 * x1 + 2 * t * (1 - t) * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * cy + t * t * y2) for t in [i / 24 for i in range(25)]]
        hit = any(bx - 26 < x < bx + 76 and by - 12 < y < by + 42 for x, y in pts for bx, by in bars if by < 685)
        if not hit and all(y <= 680 for _, y in pts): return pts
    return None
