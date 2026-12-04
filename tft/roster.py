"""Biết đội đang có ai (học khi người chơi bấm vào tướng) rồi ra lệnh gọn: MUA / LÊN BÀN / XUỐNG GHẾ / BÁN."""
import collections, difflib, itertools, json, os, re
from pathlib import Path
import numpy as np
import advice, bench, meta
from pool import ODDS


def push(st, level, stage, hp):
    """Máu dưới 50 mà chưa tới cấp đứng của chiến thuật: lên cấp trước rồi mới đổi shop (tỉ lệ ra tướng tốt hơn)."""
    return hp is not None and hp < 50 and stage >= 3 and (level or 0) < st.get("dung", 7 if stage >= 4 else 6)


def likely(n, level):
    """Đổi shop ở cấp này có hay ra con này không (tỉ lệ bậc giá ít nhất 10%)."""
    return ODDS.get(level or 0, (100, 0, 0, 0, 0))[min(5, meta.COST.get(n, 1)) - 1] >= 10


def is_green(p): return p[1] > 150 and p[0] < 90 and p[2] < 90


def find_bars(img):
    """Thanh máu đầy của tướng mình: rộng 62-65, cao 2-4. Trả về [(x, y)]."""
    a = np.asarray(img)[140:790, 350:1480]
    g = (a[:, :, 1] > 150) & (a[:, :, 0] < 90) & (a[:, :, 2] < 90)
    found = []
    for dy in np.flatnonzero(g.sum(1) >= 15):
        xs = np.flatnonzero(g[dy])
        y, i, n = int(dy) + 140, 0, len(xs)
        while i < n and xs[i] < 1120:
            x0 = last = int(xs[i]); i += 1
            while i < n and int(xs[i]) - last <= 4:
                last = int(xs[i]); i += 1
            if 60 <= last - x0 + 1 <= 66: found.append((x0 + 350, y))
    groups = []
    for x, y in found:
        for gr in groups:
            if abs(gr[0] - x) < 6 and 0 <= y - gr[2] <= 2: gr[2] = y; break
        else: groups.append([x, y, y])
    return [(x, y) for x, y, y2 in groups if 2 <= y2 - y + 1 <= 5]


def two_star(img, bar):
    """Dấu bên trái thanh máu: 1 sao màu nâu cam, 2 sao trở lên ngả xanh/xám."""
    x, y = bar
    t = [img.getpixel((i, j)) for i in range(x - 14, x - 3) for j in range(y - 5, y + 8)]
    return sum(1 for p in t if p[0] > 90 and p[0] > p[2] * 1.5 and p[0] > p[1] * 1.15) < 10   # dấu cam = 1 sao


def has_item(img, bar):
    """Ô đồ nằm ngay dưới thanh máu, có viền đen."""
    x, y = bar
    best = 0
    for row in range(y + 7, y + 14):
        best = max(best, sum(max(img.getpixel((i, row))) < 30 for i in range(x - 14, x + 14)))
    return best >= 10


def read_panel(img, ocr, prep):
    """Bảng thông tin khi bấm tướng của mình: (tên, tộc hệ, 'trước'/'sau'/None) hoặc None."""
    ys = [y for y in range(340, 440) if is_green_panel(img.getpixel((1684, y)))]
    run = next((y for y in ys if all(y + k in ys for k in range(14))), None)
    if run is None: return None
    name = ocr(prep(img, (1684, run - 29, 1850, run - 1))[0], 7, lang="eng_fast")
    name = re.sub(r"[^A-Za-z'. &]", "", name).strip()
    if len(name) < 2: return None
    traits = []
    for dy in (-131, -93, -55):
        for lang, w in itertools.product(("vie", "vie_best"), (1850, 1790)):
            t = re.sub(r"^[^A-Za-zÀ-ỹĐđ]+", "", ocr(prep(img, (1718, run + dy - 13, w, run + dy + 15))[0], 7, lang=lang)).strip()
            h = difflib.get_close_matches(t, advice.TRAITS, 1, 0.72)
            if h: traits.append(h[0]); break
    pos = ocr(prep(img, (1770, run + 103, 1830, run + 128))[0], 7).lower()
    pos = "trước" if difflib.get_close_matches(pos, ["trước"], 1, 0.6) else "sau" if difflib.get_close_matches(pos, ["sau"], 1, 0.6) else None
    kind = ocr(prep(img, (1728, run + 240, 1905, run + 270))[0], 7).lower()
    kind = "ap" if "ph" in kind else "ad" if "v" in kind and "l" in kind else None
    return advice.fix_name(name), traits, pos, kind


def is_green_panel(p): return p[1] > 130 and p[0] < 60 and p[2] < 110


def planning(bars, units):
    """Lúc dàn trận, tướng ở ghế có thanh máu; lúc đánh thì không."""
    return not units or any(y >= 685 for _, y in bars)


def marks(bars, board, units, acts=None):
    """Nhãn cần vẽ: [(x giữa, y, chữ, loại)]. Trên bàn: phía trên; ở ghế: phía dưới. Nhãn kèm luôn lệnh."""
    acts = acts or {}
    out, names = [], {i: n for i, n, _ in units}
    down, up, item = list(acts.get("down", [])), list(acts.get("up", [])), list(acts.get("item", []))
    for x, y in bars:
        if y < 685:
            n = next((n for a, b, n in board if abs(a - x) <= 14 and abs(b - y) <= 14), None)
            t, k = n or "? BẤM", "name" if n else "ask"
            if n in down: t, k = "XUỐNG " + n, "down"; down.remove(n)
            elif n in item: t, k = n + " ← ĐỒ", "item"; item = [m for m in item if m != n]
            out.append((x + 30, y - 22, t, k))
        else:
            i = min(range(9), key=lambda k: abs(bench.X[k] - x - 45))
            n = names.get(i + 1)
            t, k = n or "? BẤM", "name" if n else "ask"
            if i + 1 in acts.get("sell", ()): t, k = "BÁN " + (n or ""), "sell"
            elif n in up: t, k = "LÊN " + n, "up"; up.remove(n)
            out.append((bench.X[i], 825, t, k))
    return out


class Team:
    def __init__(self, bn, panel_file, board_file):
        self.bn, self.pf, self.bf = bn, Path(panel_file), Path(board_file)
        self.info, self.board = self.load(self.pf, {}), [tuple(b) for b in self.load(self.bf, [])]
        self.eye, self.guess, self.bad, self.look, self.acts, self.swap, self.extra = None, {}, {}, {}, {}, {}, {}                         # eye: bộ nhớ hình 3D
        self.streak = 0                                 # chuỗi: dương là thắng liền, âm là thua liền
        self.hold = False                               # có thẻ đáng mua nên chưa cho đổi shop
        self.wanted = []                                # con cần tìm khi đổi shop
        self.ask, self.odd = {}, {}                     # ask: chỗ chưa biết tên -> thấy từ lúc nào; odd: ghế -> số lần hình lạ
        self.now, self.doubt, self.wait = True, {}, {}    # now: bàn đang đứng yên, đếm sao và đồ được
        self.live = {}                                  # lệnh đã ổn định, phần vẽ dùng cái này
        self.pending, self.placed, self.level = {}, set(), 0
        self.seats, self.told = {}, {}                      # told: con đã bảo mua -> lúc bảo (số vòng)
        self.load, self.star, self.target = {}, {}, meta.Target()
        self.prev_bars, self.prev_bench, self.bars, self.units = None, None, [], []

    @staticmethod
    def load(f, default):
        try: return json.loads(f.read_text(encoding="utf8"))
        except (OSError, ValueError): return default

    @staticmethod
    def save(f, data):
        tmp = f.with_suffix(".tmp"); tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf8"); os.replace(tmp, f)

    def reset(self): self.doubt, self.wait, self.star, self.load, self.bars = {}, {}, {}, {}, []; self.streak = 0; self.wanted = []; self.live = {}; self.pending = {}; self.seats, self.told = {}, {}; self.target = meta.Target(); self.board = []; self.save(self.bf, [])

    def table(self): return {**self.extra, **{n: sorted(set(v["traits"]) | set(self.extra.get(n, []))) for n, v in self.info.items()}, **meta.UNITS, **advice.UNITS}

    def update(self, img, units, counts=None, every=None):
        """Cập nhật bàn khi hình đứng yên (lúc dàn trận)."""
        self.units, self.now = units, False
        every = find_bars(img) if every is None else every
        bars = [b for b in every if b[1] < 685]
        if not bars or not planning(every, units): self.prev_bars = None; return    # đang đánh: giữ nguyên trí nhớ
        near = lambda a, b: abs(a[0] - b[0]) <= 14 and abs(a[1] - b[1]) <= 14
        stable = self.prev_bars is not None and len(bars) == len(self.prev_bars) and all(any(near(a, b) for b in self.prev_bars) for a in bars)
        self.prev_bars = bars
        if not stable: return
        kept, free, lost = [], list(bars), []
        for x, y, n in self.board:
            m = next((b for b in free if near(b, (x, y))), None)
            if m: free.remove(m); kept.append((*m, n))
            else: lost.append(n)
        now = collections.Counter(n for _, n, _ in units if n)
        if self.prev_bench is not None and len(free) == 1:
            left = list((self.prev_bench - now).elements())
            if len(lost) == 1 and not left: kept.append((*free[0], lost[0]))        # chỉ đổi ô
            elif len(left) == 1 and not lost: kept.append((*free[0], left[0]))      # từ ghế lên bàn
        kept = [u for u in kept if not self.wrong(img, u, counts)]
        if self.eye:                                           # hình khác tên đang nhớ: sửa tên
            new = {}
            for i, (x, y, n) in enumerate(kept):
                v = self.eye.name(img, (x, y))
                if not v and self.eye.differs(img, (x, y), n): v = "?"
                if not v or v == n: continue               # không thấy rõ: tin trí nhớ
                k = 1 + max([c for o, (m, c) in self.doubt.items() if m == v and near((x, y), o)], default=0)
                new[(x, y)] = (v, k)                       # thấy cùng một tên khác 2 lần liền mới đổi; hình lạ thì 4 lần
                if k >= (4 if v == "?" else 2):
                    kept[i] = None if v == "?" else (x, y, v)
            self.doubt = new
            kept = [u for u in kept if u]
        if self.eye:
            taken = {b[:2] for b in kept}
            seen = {b: self.eye.name(img, b) for b in bars if b not in taken}
            for b, n in seen.items():                                  # thấy giống 2 lần liền mới tin
                if n and any(near(b, o) and m == n for o, m in self.guess.items()): kept.append((*b, n))
            self.guess = seen
        self.prev_bench, self.bars, self.now = now, bars, True
        if kept != self.board: self.board = kept; self.save(self.bf, kept)

    def settle(self, img, bars):
        """Con đã bấm lúc đang đánh: có thanh máu rồi thì học, miễn vẫn là con đó."""
        for i, (name, sig) in list(self.pending.items()):
            low = [b for b in bars if b[1] >= 685 and abs(b[0] + 45 - bench.X[i]) < 50]
            if len(low) != 1: continue
            now = bench.signature(img, self.bn.empty, bench.X[i])
            if now and bench.dist(now, sig) < 0.2: self.eye.clicked(img, low[0], name)
            del self.pending[i]

    def wrong(self, img, u, counts):
        """Ô này đã đổi sang con khác? Hai lần liền thấy sai mới bỏ tên."""
        x, y, n = u
        t = self.table().get(n, [])
        # cột trái còn chỗ trống nên hiện đủ tộc hệ: không có tộc hệ nào của con này thì nó không ở trên bàn
        no_trait = bool(counts and t and len(counts) < 8 and not set(t) & set(counts))
        jump = False
        if self.eye:
            f = self.eye.feat(np.array(img), (x, y))
            mark = (two_star(img, (x, y)), has_item(img, (x, y)))
            old = next((v for (a, b, m), v in self.look.items() if m == n and abs(a - x) <= 14 and abs(b - y) <= 14), None)
            if f is not None:
                jump = bool(old and old[1] == mark and np.abs(old[0] - f).sum() / 2 > 0.5 and self.eye.differs(img, (x, y), n))   # cùng sao, cùng đồ mà hình khác hẳn
                if not jump:
                    self.look = {k: v for k, v in self.look.items() if k[2] != n or abs(k[0] - x) > 14 or abs(k[1] - y) > 14}
                    self.look[(x, y, n)] = (f, mark)
        k = next((k for k in self.bad if k[2] == n and abs(k[0] - x) <= 14 and abs(k[1] - y) <= 14), (x, y, n))
        self.bad[k] = self.bad.get(k, 0) + 1 if no_trait or jump else 0
        if self.bad[k] < 4: return False               # tướng đang múa cũng khác hình: thấy 4 lần mới tin
        del self.bad[k]
        self.look = {q: v for q, v in self.look.items() if q[2] != n}
        return True

    def clicked(self, img, pos, panel):
        """Người chơi vừa bấm tại pos và game hiện bảng của tướng: gắn tên cho tướng ở đó."""
        name, traits, where, kind = panel
        if traits or where: self.info[name] = dict(traits=traits, pos=where, kind=kind or self.info.get(name, {}).get('kind')); self.save(self.pf, self.info)
        cx, cy = pos
        if cy >= 690 and cy < 830:
            i = min(range(9), key=lambda k: abs(bench.X[k] - cx))
            sig = bench.signature(img, self.bn.empty, bench.X[i])
            if abs(bench.X[i] - cx) < 60 and sig:
                self.bn.learn(name, sig)
                low = [b for b in find_bars(img) if b[1] >= 685 and abs(b[0] + 45 - bench.X[i]) < 50]
                if self.eye and len(low) == 1: self.eye.clicked(img, low[0], name)
                elif self.eye: self.pending[i] = (name, sig)      # đang đánh, không thấy thanh máu: để dành, dàn trận thì học
                return True
            return False
        c = [b for b in self.bars if abs(cx - b[0] - 36) < 60 and -15 < cy - b[1] < 135]
        if not c: return False
        b = min(c, key=lambda b: (cx - b[0] - 36) ** 2 + (cy - b[1] - 60) ** 2)
        self.board = [u for u in self.board if u[:2] != tuple(b)] + [(*b, name)]
        self.bad, self.look = {}, {k: v for k, v in self.look.items() if abs(k[0] - b[0]) > 14 or abs(k[1] - b[1]) > 14}
        self.save(self.bf, self.board)
        if self.eye: self.eye.clicked(img, b, name)
        return True


def value(names, table, steps):
    """Số mốc tộc hệ đạt được (mỗi tên chỉ tính một lần)."""
    c = collections.Counter(t for n in set(names) for t in table[n])
    return sum(sum(1 for s in steps.get(t, (2,)) if k >= s) for t, k in c.items())


def where(n, info, table):
    p = info.get(n, {}).get("pos")
    if p: return p
    if n in meta.FRONT: return "trước" if meta.FRONT[n] else "sau"
    if n in advice.FRONT_UNITS or set(table[n]) & advice.FRONT: return "trước"
    return "sau" if set(table[n]) & advice.BACK else None




def is_weak(team, level, stage):
    """Từ giai đoạn 3, cấp 6 mà chưa tới 3 tướng 2 sao."""
    return stage >= 3 and (level or 0) >= 6 and len(team.board) >= 4 and sum(bool(team.star.get((x, y))) for x, y, _ in team.board) < 3


def spend(names, shop, costs, gold):
    """(con đủ tiền mua theo thứ tự, vàng còn lại sau khi mua)."""
    ok, left = [], gold
    for n in names:
        c = (costs or {}).get(n) or meta.COST.get(n, 1)
        if left is None or c <= left:
            ok.append(n)
            if left is not None: left -= c
    return ok, left


def met(names, table, steps):
    """Các mốc tộc hệ đang đạt: {(hệ, mốc)}."""
    c = collections.Counter(t for n in set(names) for t in table.get(n, ()))
    return {(t, s) for t, k in c.items() for s in steps.get(t, (2,)) if k >= s}


def seek(team, r, have, level, table=None, steps=advice.STEPS):
    """Đổi shop thì tìm ai: ghi vào team.wanted, trả về lệnh kèm tên."""
    comp = team.target.comp
    own = {u[2] for u in team.board} | {n for _, n, _ in team.units if n}
    up = sorted((n for n, k in have.items() if k == 2 and ((level or 0) < 8 or meta.COST.get(n, 1) >= 3)), key=lambda n: -meta.COST.get(n, 1))     # còn thiếu 1 con để lên sao
    new = sorted((n for n in comp["units"] if n not in own and n not in meta.LOCKED), key=lambda n: -meta.COST.get(n, 1)) if comp else []
    new = [n for n in new if not level or meta.COST.get(n, 1) < 5 or level >= 8]
    mine = [u[2] for u in team.board]
    if len(new) < 3 and table and mine and (level or 0) >= 7:             # chưa có đội hướng tới: tìm tướng 3-4 vàng làm đủ mốc hệ, hoặc 4 vàng cùng hệ
        kinds, old = {t for n in mine for t in table.get(n, ())}, met(mine, table, steps)
        more = [(len(met(mine + [n], table, steps) - old), meta.COST[n], n) for n in meta.UNITS if n not in own and n not in new and n not in meta.LOCKED and meta.COST.get(n, 1) in (3, 4) and set(table.get(n, ())) & kinds]
        new += [n for g, c, n in sorted(more, reverse=True) if g or c == 4][:5]
    full = len(team.units) == 9                              # ghế đầy: chỉ con lên sao ngay mới mua được
    team.wanted = [n for n in up + ([] if full else new) if likely(n, level)]     # cấp thấp: con đắt gần như không ra, đừng tìm
    if not team.wanted and r:                                # chưa có đội, chưa có đôi: tìm thêm bản của tướng trên bàn để lên 2 sao
        star = getattr(team, "star", {})
        team.wanted = sorted(dict.fromkeys(u[2] for u in team.board if not star.get(u[:2]) and u[2] in meta.COST and likely(u[2], level)), key=lambda n: -meta.COST.get(n, 1))
    if not r or not team.wanted: return r
    return r + ". TÌM: " + ", ".join(team.wanted[:4])


def look(team, img):
    """Đếm sao và đồ, chỉ khi bàn đứng yên. Lúc đánh tướng chạy chỗ khác nên dùng số đã nhớ."""
    if not team.now: return
    import items
    team.star = {(x, y): two_star(img, (x, y)) for x, y, _ in team.board}
    team.load = {(x, y): items.item_count(img, (x, y)) for x, y, _ in team.board}


def one_click(gold):
    """Bấm XP 1 lần (4 vàng) mà không tụt mốc lãi."""
    return gold is not None and gold >= 4 and (gold - 4) // 10 >= min(gold // 10, 5)


def missing(team):
    """(số con chưa biết trên bàn, ở ghế)."""
    return max(0, len(team.bars) - len(team.board)), sum(1 for _, n, _ in team.units if not n)


def orders(team, img, level, gold, shop, counts, rnd=None, xp=None, costs=None, hp=None, free=0):
    """Danh sách lệnh. Chỉ ra lệnh đổi đội hình khi biết hết tướng trên bàn."""
    table, out = team.table(), []
    team.level = level
    acts = team.acts = dict(up=[], down=[], sell=set(), buy=[], item=[], xp=0)
    steps = dict(advice.STEPS)
    for t, (n, m) in counts.items():
        if t not in steps and m: steps[t] = (m,)
    on = {(x, y): n for x, y, n in team.board if n in table}      # con được triệu hồi (không có trong bảng tướng) thì bỏ qua
    look(team, img)
    unknown_board = len(team.bars) - len(team.board)
    bench_known = [(i, n, s) for i, n, s in team.units if n and n in table]
    unknown_bench = len(team.units) - sum(1 for _, n, _ in team.units if n)
    board = [n for n in on.values() if n in table]
    dup = list((collections.Counter(board) - collections.Counter(set(board))).elements())   # con trùng tên: không cộng tộc hệ
    best = list(dict.fromkeys(board))
    stage = int(rnd[0]) if rnd else 1
    turn = stage * 7 + int(rnd[-1]) if rnd else 0
    fresh = {n for n, t in team.told.items() if 0 <= turn - t < 5}   # vừa bảo mua: chưa được bảo bán
    team.rnd = rnd
    comp = team.target.choose(set(board) | {n for _, n, _ in team.units if n}, level or 0, stage, getattr(team, "aims", {}),
                              {n for x, y, n in team.board if team.star.get((x, y))}, rnd)     # tướng 2 sao trước, rồi đồ đang có; từ 3-2 thì chốt
    late = set(comp["units"]) if comp and stage >= 3 else set()     # từ giai đoạn 3: chuyển dần sang đội cuối trận
    main = comp["carry"] if comp and stage >= 3 else None           # chủ lực của đội: có thì phải đứng trên bàn
    full = team.bars and unknown_board == 0 and len(board) == len(on) and level
    if full:
        guard = {n for b, n in on.items() if team.load.get(b)}
        strong = {n for b, n in on.items() if team.star.get(b)}
        pool = list(dict.fromkeys(board + [n for _, n, _ in bench_known]))
        spare = [n for n in pool if n not in board]
        def score(ns): return value(ns, table, steps) + sum(0.6 for n in ns if n in board) + sum(meta.COST.get(n, 1) * (0.8 if n in strong else 0.4) + (1.5 if n in late else 0) + (3 if n == main else 0) for n in ns)
        rich = lambda a, d: stage >= 4 and meta.COST.get(a, 1) >= 4 and meta.COST.get(d, 1) <= 2     # cuối trận: tướng 4-5 vàng hơn tướng rẻ 2 sao
        room = max(0, level - len(on)) + len(dup)
        for k in range(min(room, len(spare))):                          # còn chỗ: thêm con có lợi nhất
            add = max((n for n in spare if n not in best), key=lambda n: score(best + [n]))
            best.append(add)
        for a, d in itertools.product(list(spare), list(board)):        # hết chỗ: chỉ đổi khi lợi rõ
            if a in best or d not in best or d in guard or d in strong and not rich(a, d): continue
            new = [n for n in best if n != d] + [a]
            if score(new) > score(best) + 0.3: best = new
        pos = lambda n: f" ({p})" if (p := where(n, team.info, table)) else ""
        up, down = [n for n in best if n not in board], [n for n in board if n not in best]
        gain = sorted(t for t, _ in met(best, table, steps) - met(board, table, steps))
        if up: out.append("LÊN BÀN: " + ", ".join(n + pos(n) for n in up) + (", vì đủ mốc " + ", ".join(dict.fromkeys(gain)) if gain else ", vì bàn còn chỗ" if not down else ", vì mạnh hơn"))
        if dup and not up: out.append(f"THỪA: trên bàn có 2 {dup[0]}, không cộng thêm tộc hệ, nên thay 1 con")
        elif dup: down = down + dup[:max(0, len(up) - len(down) - max(0, level - len(on)))]
        hole = max(0, level - len(on) - len(up) + len(down))        # còn ô trống: con trùng tên vẫn hơn để trống
        fill = sorted((n for n in dict.fromkeys(n for _, n, _ in bench_known) if n not in up and n not in down), key=lambda n: -meta.COST.get(n, 1))[:hole]
        if fill: up = up + fill; out.append("LÊN BÀN: " + ", ".join(fill) + f", vì bàn còn trống {hole} chỗ")
        acts.update(up=up, down=down)
        if down: out.append("XUỐNG GHẾ: " + ", ".join(down))
        if not up and not down and not dup and not unknown_bench: out.append("ĐỘI HÌNH: giữ nguyên")
        traits = {t for n in best for t in table[n]}
        cnt = collections.Counter(n for _, n, _ in bench_known) + collections.Counter(board)
    crowd = len(team.units) >= 8                                  # ghế sắp đầy: phải bán bớt, tối đa 3 con
    if crowd and not full and unknown_board > 0: out.append(f"BẤM: {unknown_board} con trên bàn có dấu ?, để biết bán ai")
    if full:
        traits = {t for n in best for t in table[n]} or set(counts)
        cnt = collections.Counter(n for _, n, _ in team.units if n) + collections.Counter(on.values())
        c = []
        for i, n, _ in bench_known:
            share = len(set(table[n]) & traits)
            if n in best or cnt[n] >= 2 or n in shop or n in fresh or comp and n in comp["units"]: continue
            if not crowd and share: continue
            c.append((share, (costs or {}).get(n, 1), i, n))
        for _, _, i, n in sorted(c)[:3 if crowd else 2]: acts["sell"].add(i)
        if len(team.units) == 9 and len(acts["sell"]) < 2:         # ghế đầy: phải có chỗ, kể cả bán con đang có đôi
            more = [((costs or {}).get(n, 1), i, n) for i, n, _ in bench_known if i not in acts["sell"] and n not in best and n not in fresh
                    and n not in shop and not (comp and n in comp["units"]) and cnt[n] < 3]
            for v, i, n in sorted(more)[:2 - len(acts["sell"])]: acts["sell"].add(i); c.append((9, v, i, n))
        if acts["sell"]: out.append("BÁN: " + ", ".join(f"{n} (ô {i})" for _, _, i, n in sorted(c) if i in acts["sell"]) + (", vì ghế sắp đầy" if crowd else ", vì không hợp đội"))
        elif len(team.units) == 9 and not unknown_bench: out.append("GHẾ ĐẦY: toàn con có đôi, giữ để lên sao")

    if not full and level:                                          # chưa biết hết bàn: chỉ ra lệnh khi còn chỗ và đủ mốc
        room = max(0, level - len(team.bars)) if team.bars else 0
        up = sorted(dict.fromkeys(n for _, n, _ in bench_known), key=lambda n: (not advice.reach(n, counts, table), n in board, -meta.COST.get(n, 1)))     # đủ mốc trước, rồi con mới, rồi con đắt
        if room and up: acts["up"] = up[:room]; out.append("LÊN BÀN: " + ", ".join(up[:room]))
    have = collections.Counter(n for _, n, _ in team.units if n)
    for b, n in on.items():
        if not team.star.get(b): have[n] += 1
    buy = []
    plan, left = list(best), list(dup)                              # plan: đội sau khi mua từng con; mỗi chỗ chỉ dành cho một con
    open_ = max(0, level - len(on)) + len(dup) - sum(n not in board for n in best) + sum(n not in best for n in board) - len(fill) if full else 0
    fit, taken = [], set()
    if full:
        team_weak = lambda a: [d for d in plan if d in board and d not in taken and d not in guard and (d not in strong or rich(a, d))]
        cand = [n for n in dict.fromkeys(x for x in shop if x) if n in table and n not in plan and n not in board]
        while cand:                                                  # mỗi lượt chọn con lợi nhất, rồi tính tiếp trên đội mới
            pick = []
            for n in cand:
                if open_ > 0:
                    g = value(plan + [n], table, steps) - value(plan, table, steps)
                    rare = dup and (costs or {}).get(n, 1) >= 4 and set(table[n]) & set(counts)
                    if g > 0 or rare: pick.append((score(plan + [n]) - score(plan), n, None))
                else:
                    d = max(team_weak(n), key=lambda d: score([m for m in plan if m != d] + [n]), default=None)
                    g = score([m for m in plan if m != d] + [n]) - score(plan) if d else 0
                    if g > 0.3: pick.append((g, n, d))
            if not pick: break
            g, n, d = max(pick, key=lambda p: p[0])
            cand.remove(n)
            if d: plan = [m for m in plan if m != d] + [n]; taken.add(d); why = f"thay {d}"
            else:
                plan.append(n); open_ -= 1
                why = f"thay 1 {left.pop(0)}" if left and len(on) >= level else "thêm vào bàn"
            fit.append((n, why))
    why_fit = dict(fit)
    lack = {}                                                       # từ 3-1 bàn phải có 2 tank (chính, phụ) và 2 carry (chính, phụ)
    if full and stage >= 3:
        rc = collections.Counter(role(n, team.info, table) for n in set(best))
        if rc["tank"] < 2: lack["tank"] = rc["tank"]
        if rc["ap"] + rc["ad"] < 2: lack["carry"] = rc["ap"] + rc["ad"]
    kind = lambda n: {"tank": "tank", "ap": "carry", "ad": "carry"}.get(role(n, team.info, table)) if n in table else None
    for n, c in collections.Counter(x for x in shop if x).items():
        if have[n] + c >= 3 and have[n]: buy.append((3, f"{n} (đủ 3 con lên sao)"))
        elif n in why_fit: buy.append((2 - 0.01 * [m for m, _ in fit].index(n), f"{n} ({why_fit[n]})"))
        elif have[n] == 1 and (n in best or stage <= 3 and len(team.units) < 8 and meta.COST.get(n, 1) <= 3 and gold is not None and (gold - meta.COST.get(n, 1)) // 10 >= min(gold // 10, 5)): buy.append((1, f"{n} (thành đôi)"))
    own = set(board) | {n for _, n, _ in team.units if n}
    extra = sum(meta.COST.get(n, 1) >= 4 and n not in best for n in {n for _, n, _ in team.units if n}) + sum("(thay" in b or "(thêm" in b for _, b in buy)    # đã có con dự bị xịn thì thôi
    named = {b.split(" (")[0] for _, b in buy}
    for n in dict.fromkeys(x for x in shop if x):
        if n in named or have[n] >= 2: continue
        if comp and n in comp["units"] and n not in own: buy.append((2.5, f"{n} (cho đội {comp['name']})"))
        elif lack and n not in own and meta.COST.get(n, 1) >= 2 and kind(n) in lack: buy.append((1.9, f"{n} (thiếu {kind(n)})"))
        elif (level or 0) >= 8 and meta.COST.get(n, 0) >= 4 and n not in own and extra < 1 and set(table.get(n, ())) & set(counts): buy.append((1.2, f"{n} (tướng giá cao, hợp hệ)")); extra += 1
    if len(team.units) == 9: buy = [b for b in buy if b[0] == 3]    # ghế đầy: chỉ con lên sao ngay mới mua được
    if stage >= 4 and (level or 0) >= 8:                            # cuối trận: không mua tướng rẻ, trừ khi lên sao
        buy = [b for b in buy if b[0] == 3 or meta.COST.get(b[1].split(" (")[0], 1) >= 3]
    if crowd:                                                       # ghế sắp đầy: chỉ mua con lên sao ngay, hoặc con vào bàn được
        buy = [b for b in buy if b[0] == 3 or b[0] >= 1.9 and "(th" in b[1] and "(thành" not in b[1]]
    buy.sort(reverse=True)
    selling = {n for i, n, _ in team.units if i in acts["sell"]}
    buy = [b for b in buy if b[1].split(" (")[0] not in selling]
    once, seen_for = [], set()                                     # một con thừa chỉ thay bằng một con
    for p, t in buy:
        k = t.split("thay 1 ")[1] if "thay 1 " in t else None
        if k and k in seen_for: continue
        if k: seen_for.add(k)
        once.append((p, t))
    buy = once
    acts["buy"], rest = spend([b.split(" (")[0] for _, b in buy[:2]], shop, costs, gold)      # rest: vàng còn sau khi mua, XP và đổi shop chỉ dùng phần này
    buy = [b for b in buy[:2] if b[1].split(" (")[0] in acts["buy"]]
    for n in acts["buy"]: team.told[n] = turn
    if buy: out.append("MUA: " + ", ".join(b for _, b in buy[:2]))
    elif full and any(shop): out.append("KHÔNG MUA con nào")
    st = meta.style(team.target.comp)
    want, slow = meta.goal(st, rnd, level or 0, team.streak, hp), meta.slow(st, level, rnd)
    safe = 50 if team.streak <= -3 and stage <= 3 else 70
    need = None
    if xp and "/" in xp: h, m = map(int, xp.split("/")); need = -(-(m - h) // 4) * 4
    poor = is_weak(team, level, stage)
    save = (slow or poor and (hp is not None and hp < safe or level >= want)) and not push(st, level, stage, hp)                    # để vàng đổi shop lên sao, chưa vội lên cấp
    if gold is not None and level and level < 9 and not (hp is not None and hp <= 20) and not save:   # sắp thua: vàng để đổi shop
        if need and (level < want and rest - need >= 20 or push(st, level, stage, hp) and rest >= need): acts["xp"] = need // 4; out.append(f"MUA XP: dùng {need} vàng để lên cấp {level + 1}, " + ("vì máu dưới 50, lên cấp trước rồi mới đổi shop" if push(st, level, stage, hp) else "vì đang thắng liền, lên sớm để giữ chuỗi" if want > max([v for k, v in st["cap"].items() if rnd and k <= rnd], default=0) else f"vì vòng này nên cấp {want}"))
        elif need and level == 7 and stage >= 4 and hp is not None and hp < 45 and rest - need >= 6: acts["xp"] = need // 4; out.append(f"MUA XP: dùng {need} vàng để lên cấp {level + 1}, vì máu thấp, cần thêm chỗ")
        elif rest >= 54 and level < 8: acts["xp"] = (rest - 50) // 4; out.append(f"MUA XP: dùng {(rest - 50) // 4 * 4} vàng, vì dư trên 50 vàng")
        elif need == 4 and one_click(rest): acts["xp"] = 1; out.append(f"MUA XP: bấm 1 lần là lên cấp {level + 1}, không phí kinh nghiệm")
        elif gold < 50 and full and not buy: out.append("GIỮ VÀNG")
    r = meta.roll(level, None if gold is None else rest - 4 * acts["xp"], hp, stage, sum(meta.COST.get(n, 1) >= 4 for n in set(board)) < 4, free, is_weak(team, level, stage), st, rnd, team.streak)
    team.roll = r = seek(team, r, have, level, table, steps)
    team.hold = bool(r and acts["buy"])                        # có thẻ đáng mua: mua xong mới đổi shop
    if team.hold: team.roll = r = None
    if r: out.insert(0, r)
    if comp and stage <= 2: out.append("ĐẦU TRẬN: giữ đội đang mạnh nhất, gom dần tướng ở dòng CẦN")
    elif comp and full:
        weak = [n for n in set(board) if n not in late]
        new = [n for _, n, _ in bench_known if n in late and n not in board]
        if weak and new: out.append(f"CHUYỂN: thay {min(weak, key=lambda n: meta.COST.get(n, 1))} bằng {max(new, key=lambda n: meta.COST.get(n, 1))}")
    for k, v in lack.items(): out.append(f"THIẾU {k.upper()}: bàn mới có {v} {'tướng đỡ đòn' if k == 'tank' else 'tướng gây sát thương chính'}, cần 2")
    if full and gold is not None and gold % 10 >= 7 and gold < 50 and not acts["buy"] and not acts["xp"] and not r and not acts["sell"]:
        aim = gold // 10 * 10 + 10                                  # bán con thừa cho đủ mốc lãi
        spare = [((costs or {}).get(n) or meta.COST.get(n, 1), i, n) for i, n, _ in bench_known if n not in best and cnt[n] < 2 and n not in fresh and n not in shop
                 and not (comp and n in comp["units"]) and gold + ((costs or {}).get(n) or meta.COST.get(n, 1)) >= aim]
        if spare:
            v, i, n = min(spare); acts["sell"].add(i)
            out.append(f"BÁN: {n} (ô {i}), để đủ {aim} vàng, thêm 1 vàng lãi")
    out.append("CHIẾN THUẬT: " + st["ten"])
    out += team.target.text(own)
    miss = max(0, unknown_board) + max(0, unknown_bench)
    if miss: out.append(f"(chưa biết {miss} tướng)")
    return out


def away(team, level, gold, shop, rnd, xp, hp, free):
    """Đang ở sân khác (đi đánh hoặc xem): vẫn mua, lên cấp, đổi shop được. Dùng đội đang nhớ."""
    stage = int(rnd[0]) if rnd else 1
    team.rnd = rnd
    acts = team.acts = dict(up=[], down=[], sell=set(), buy=[], item=[], xp=0)
    have = collections.Counter(n for _, n, _ in team.units if n)
    for x, y, n in team.board:
        if not team.star.get((x, y)): have[n] += 1
    out = []
    for n, c in collections.Counter(x for x in shop if x).items():
        if have[n] and have[n] + c >= 3 and (len(team.units) < 9 or c == 1 and have[n] == 2): acts["buy"].append(n)
    three = list(acts["buy"])
    seek(team, None, have, level, team.table())                     # chọn con cần tìm trước, thấy trong shop thì mua
    onb = {u[2] for u in team.board}
    spare = sum(meta.COST.get(n, 1) >= 3 and n not in onb for n in {n for _, n, _ in team.units if n})     # đã có con dự bị xịn chờ lên bàn thì không gom thêm
    acts["buy"] += [n for n in dict.fromkeys(shop) if n and n in team.wanted and n not in three and have[n] < 2][:max(0, 1 - spare)]
    acts["buy"], rest = spend(acts["buy"][:2], shop, None, gold)
    if acts["buy"]: out.append("MUA: " + ", ".join(f"{n} ({'đủ 3 con lên sao' if n in three else 'hợp đội'})" for n in acts["buy"]))
    if len(team.units) == 9:                                       # ghế đầy thì không mua được gì: bán con rẻ, lẻ
        comp, mine = team.target.comp, {u[2] for u in team.board}
        c = [(meta.COST.get(n, 1), i, n) for i, n, _ in team.units if n and have[n] == 1 and n not in mine and n not in shop and meta.COST.get(n, 1) <= 2 and not (comp and n in comp["units"])]
        if c: _, i, n = min(c); acts["sell"].add(i); out.append(f"BÁN: {n} (ô {i}), vì ghế đầy")
    st = meta.style(team.target.comp)
    want, slow = meta.goal(st, rnd, level or 0, team.streak, hp), meta.slow(st, level, rnd)
    safe = 50 if team.streak <= -3 and stage <= 3 else 70
    if xp and "/" in xp and gold is not None and level and level < 9 and not (hp is not None and hp <= 20) and (push(st, level, stage, hp) or not slow and not (is_weak(team, level, stage) and (hp is not None and hp < safe or level >= want))):
        h, m = map(int, xp.split("/")); need = -(-(m - h) // 4) * 4
        n = need // 4 if level < want and rest - need >= 20 or push(st, level, stage, hp) and rest >= need or level == 7 and stage >= 4 and hp is not None and hp < 45 and rest - need >= 6 else (rest - 50) // 4 if rest >= 54 and level < 8 else 0
        if not n and need == 4 and one_click(rest): acts["xp"] = 1; out.append(f"MUA XP: bấm 1 lần là lên cấp {level + 1}, không phí kinh nghiệm")
        elif n: acts["xp"] = n; out.append(f"MUA XP: dùng {n * 4} vàng, " + ("vì dư trên 50 vàng" if rest >= 54 and level < 8 and n != need // 4 else f"để lên cấp {level + 1}"))
    team.roll = meta.roll(level, None if gold is None else rest - 4 * acts["xp"], hp, stage, sum(meta.COST.get(n, 1) >= 4 for n in {u[2] for u in team.board}) < 4, free, is_weak(team, level, stage), st, rnd, team.streak)
    team.roll = seek(team, team.roll, have, level, team.table())
    team.hold = bool(team.roll and acts["buy"])
    if team.hold: team.roll = None
    if team.roll: out.append(team.roll)
    return out


def role(n, info, table):
    """tank / ap / ad / None. Tướng sau: theo bảng thông tin, không có thì theo hệ; không rõ thì thôi."""
    if n in meta.ROLE: return meta.ROLE[n]
    w = where(n, info, table)
    if w == "trước": return "tank"
    k = info.get(n, {}).get("kind")
    if k: return k
    if "Pháp Sư" in table[n]: return "ap"
    return "ad" if "Xạ Thuật Sư" in table[n] else None
