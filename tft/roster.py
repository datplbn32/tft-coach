"""Biết đội đang có ai (học khi người chơi bấm vào tướng) rồi ra lệnh gọn: MUA / LÊN BÀN / XUỐNG GHẾ / BÁN."""
import collections, difflib, itertools, json, os, re
from pathlib import Path
import numpy as np
import advice, bench, meta


def is_green(p): return p[1] > 150 and p[0] < 90 and p[2] < 90


def find_bars(img):
    """Thanh máu đầy của tướng mình: rộng 62-65, cao 2-4. Trả về [(x, y)]."""
    px, found = img.load(), []
    for y in range(140, 790):
        x = 350
        while x < 1470:
            if not is_green(px[x, y]): x += 1; continue
            x0, last, gap = x, x, 0
            while x < 1480 and gap < 4:
                if is_green(px[x, y]): last, gap = x, 0
                else: gap += 1
                x += 1
            if 60 <= last - x0 + 1 <= 66: found.append((x0, y))
    groups = []
    for x, y in found:
        for g in groups:
            if abs(g[0] - x) < 6 and 0 <= y - g[2] <= 2: g[2] = y; break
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
        self.load, self.star, self.target = {}, {}, meta.Target()
        self.prev_bars, self.prev_bench, self.bars, self.units = None, None, [], []

    @staticmethod
    def load(f, default):
        try: return json.loads(f.read_text(encoding="utf8"))
        except (OSError, ValueError): return default

    @staticmethod
    def save(f, data):
        tmp = f.with_suffix(".tmp"); tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf8"); os.replace(tmp, f)

    def reset(self): self.target = meta.Target(); self.board = []; self.save(self.bf, [])

    def table(self): return {**self.extra, **{n: sorted(set(v["traits"]) | set(self.extra.get(n, []))) for n, v in self.info.items()}, **meta.UNITS, **advice.UNITS}

    def update(self, img, units, counts=None):
        """Cập nhật bàn khi hình đứng yên (lúc dàn trận)."""
        self.units = units
        every = find_bars(img)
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
        if self.eye:                                           # hình khác tên đang nhớ, 2 lần liền: sửa tên
            for i, (x, y, n) in enumerate(kept):
                v = self.eye.name(img, (x, y))
                k = (round(x / 30), round(y / 30))
                if v and v != n:
                    if self.swap.get(k) == v: kept[i] = (x, y, v); self.swap.pop(k)
                    else: self.swap[k] = v
                else: self.swap.pop(k, None)
        if self.eye:
            taken = {b[:2] for b in kept}
            seen = {b: self.eye.name(img, b) for b in bars if b not in taken}
            for b, n in seen.items():                                  # thấy giống 2 lần liền mới tin
                if n and any(near(b, o) and m == n for o, m in self.guess.items()): kept.append((*b, n))
            self.guess = seen
        self.prev_bench, self.bars = now, bars
        if kept != self.board: self.board = kept; self.save(self.bf, kept)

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
                jump = bool(old and old[1] == mark and np.abs(old[0] - f).sum() / 2 > 0.5)   # cùng sao, cùng đồ mà hình khác hẳn
                if not jump:
                    self.look = {k: v for k, v in self.look.items() if k[2] != n or abs(k[0] - x) > 14 or abs(k[1] - y) > 14}
                    self.look[(x, y, n)] = (f, mark)
        k = next((k for k in self.bad if k[2] == n and abs(k[0] - x) <= 14 and abs(k[1] - y) <= 14), (x, y, n))
        self.bad[k] = self.bad.get(k, 0) + 1 if no_trait or jump else 0
        if self.bad[k] < 2: return False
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


GOAL = {"2-1": 4, "2-5": 5, "3-2": 6, "3-5": 7, "4-1": 7, "4-2": 8}      # cấp nên có từ vòng đó


def orders(team, img, level, gold, shop, counts, rnd=None, xp=None, costs=None, hp=None, free=0):
    """Danh sách lệnh. Chỉ ra lệnh đổi đội hình khi biết hết tướng trên bàn."""
    table, out = team.table(), []
    acts = team.acts = dict(up=[], down=[], sell=set(), buy=[], item=[])
    steps = dict(advice.STEPS)
    for t, (n, m) in counts.items():
        if t not in steps and m: steps[t] = (m,)
    on = {(x, y): n for x, y, n in team.board}
    team.star = {b: two_star(img, b) for b in on}
    unknown_board = len(team.bars) - len(on)
    bench_known = [(i, n, s) for i, n, s in team.units if n and n in table]
    unknown_bench = len(team.units) - sum(1 for _, n, _ in team.units if n)
    board = [n for n in on.values() if n in table]
    dup = list((collections.Counter(board) - collections.Counter(set(board))).elements())   # con trùng tên: không cộng tộc hệ
    best = list(dict.fromkeys(board))
    stage = int(rnd[0]) if rnd else 1
    comp = team.target.choose(set(board) | {n for _, n, _ in team.units if n}, level or 0, stage)
    late = set(comp["units"]) if comp and stage >= 4 else set()     # từ giai đoạn 4: chuyển dần sang đội cuối trận
    full = team.bars and unknown_board == 0 and len(board) == len(on) and level
    if full:
        guard = {n for b, n in on.items() if has_item(img, b)}
        strong = {n for b, n in on.items() if two_star(img, b)}
        pool = list(dict.fromkeys(board + [n for _, n, _ in bench_known]))
        spare = [n for n in pool if n not in board]
        def score(ns): return value(ns, table, steps) + sum(0.6 for n in ns if n in board) + sum(meta.COST.get(n, 1) * (0.8 if n in strong else 0.4) + (1.5 if n in late else 0) for n in ns)
        room = max(0, level - len(on)) + len(dup)
        for k in range(min(room, len(spare))):                          # còn chỗ: thêm con có lợi nhất
            add = max((n for n in spare if n not in best), key=lambda n: score(best + [n]))
            best.append(add)
        for a, d in itertools.product(list(spare), list(board)):        # hết chỗ: chỉ đổi khi lợi rõ
            if a in best or d not in best or d in guard or d in strong: continue
            new = [n for n in best if n != d] + [a]
            if score(new) > score(best) + 0.3: best = new
        pos = lambda n: f" ({p})" if (p := where(n, team.info, table)) else ""
        up, down = [n for n in best if n not in board], [n for n in board if n not in best]
        if up: out.append("LÊN BÀN: " + ", ".join(n + pos(n) for n in up))
        if dup and not up: out.append(f"THỪA: trên bàn có 2 {dup[0]}, không cộng thêm tộc hệ, nên thay 1 con")
        elif dup: down = down + dup[:max(0, len(up) - len(down) - max(0, level - len(on)))]
        acts.update(up=up, down=down)
        if down: out.append("XUỐNG GHẾ: " + ", ".join(down))
        if not up and not down and not dup and not unknown_bench: out.append("ĐỘI HÌNH: giữ nguyên")
        traits = {t for n in best for t in table[n]}
        cnt = collections.Counter(n for _, n, _ in bench_known) + collections.Counter(board)
    crowd = len(team.units) >= 8                                  # ghế sắp đầy: phải bán bớt, tối đa 3 con
    if crowd and not full: out.append("GHẾ SẮP ĐẦY: bấm con nhãn vàng trên bàn để tool biết bán ai")
    if full:
        traits = {t for n in best for t in table[n]} or set(counts)
        cnt = collections.Counter(n for _, n, _ in team.units if n) + collections.Counter(on.values())
        c = []
        for i, n, _ in bench_known:
            share = len(set(table[n]) & traits)
            if n in best or cnt[n] >= 2 or n in shop: continue
            if not crowd and share: continue
            c.append((share, (costs or {}).get(n, 1), i, n))
        for _, _, i, n in sorted(c)[:3 if crowd else 2]: acts["sell"].add(i)
        if acts["sell"]: out.append("BÁN: " + ", ".join(f"{n} (ô {i})" for _, _, i, n in sorted(c) if i in acts["sell"]))
        elif len(team.units) == 9 and not unknown_bench: out.append("GHẾ ĐẦY: toàn con có đôi, giữ để lên sao")

    if not full and level:                                          # chưa biết hết bàn: chỉ ra lệnh khi còn chỗ và đủ mốc
        room = max(0, level - len(team.bars)) if team.bars else 0
        up = [n for n in dict.fromkeys(n for _, n, _ in bench_known) if n not in board and advice.reach(n, counts, table)]
        if room and up: acts["up"] = up[:room]; out.append("LÊN BÀN: " + ", ".join(up[:room]))
    have = collections.Counter(n for _, n, _ in team.units if n)
    for b, n in on.items():
        if not two_star(img, b): have[n] += 1
    buy = []
    for n, c in collections.Counter(x for x in shop if x).items():
        if have[n] + c >= 3 and have[n]: buy.append((3, f"{n} (đủ 3 con lên sao)"))
        elif full and n in table and n not in board and len(on) - len(dup) < level and value(best + [n], table, steps) > value(best, table, steps):
            buy.append((2, f"{n} (thay 1 {dup[0]})" if dup and len(on) >= level else f"{n} (thêm vào bàn)"))
        elif full and n in table and n not in board and len(on) - len(dup) >= level:
            weak = [d for d in board if d not in guard and d not in strong]
            d = max(weak, key=lambda d: value([m for m in best if m != d] + [n], table, steps), default=None)
            if d and value([m for m in best if m != d] + [n], table, steps) > value(best, table, steps): buy.append((2, f"{n} (thay {d})"))
        elif full and n in table and n not in board and dup and (costs or {}).get(n, 1) >= 4 and set(table[n]) & set(counts): buy.append((1.5, f"{n} (tướng giá cao, thay 1 {dup[0]})"))
        elif have[n] and n in best: buy.append((1, f"{n} (thành đôi)"))
    own = set(board) | {n for _, n, _ in team.units if n}
    named = {b.split(" (")[0] for _, b in buy}
    for n in dict.fromkeys(x for x in shop if x):
        if n in named or have[n] >= 2: continue
        if comp and n in comp["units"] and n not in own: buy.append((2.5, f"{n} (cho đội {comp['name']})"))
        elif (level or 0) >= 8 and meta.COST.get(n, 0) >= 4 and n not in own and set(table.get(n, ())) & set(counts): buy.append((1.2, f"{n} (tướng giá cao, hợp hệ)"))
    buy.sort(reverse=True)
    once, seen_for = [], set()                                     # một con thừa chỉ thay bằng một con
    for p, t in buy:
        k = t.split("thay 1 ")[1] if "thay 1 " in t else None
        if k and k in seen_for: continue
        if k: seen_for.add(k)
        once.append((p, t))
    buy = once
    acts["buy"] = [b.split(" (")[0] for _, b in buy[:2]]
    if buy: out.append("MUA: " + ", ".join(b for _, b in buy[:2]))
    elif full and any(shop): out.append("KHÔNG MUA con nào")
    want = max([v for k, v in GOAL.items() if rnd and k <= rnd], default=0)
    need = None
    if xp and "/" in xp: h, m = map(int, xp.split("/")); need = -(-(m - h) // 4) * 4
    if gold is not None and level and level < 9:
        if need and level < want and gold - need >= 20: out.append(f"MUA XP: dùng {need} vàng để lên cấp {level + 1}")
        elif gold >= 54 and level < 8: out.append(f"MUA XP: dùng {(gold - 50) // 4 * 4} vàng")
        elif gold < 50 and full and not buy: out.append("GIỮ VÀNG")
    r = meta.roll(level, gold, hp, stage, sum(meta.COST.get(n, 1) >= 4 for n in set(board)) < 4, free)
    team.roll = r
    if r: out.insert(0, r)
    if comp and stage <= 3: out.append("ĐẦU TRẬN: giữ đội đang mạnh nhất, gom dần tướng ở dòng CẦN")
    elif comp and full:
        weak = [n for n in set(board) if n not in late]
        new = [n for _, n, _ in bench_known if n in late and n not in board]
        if weak and new: out.append(f"CHUYỂN: thay {min(weak, key=lambda n: meta.COST.get(n, 1))} bằng {max(new, key=lambda n: meta.COST.get(n, 1))}")
    out += team.target.text(own)
    miss = max(0, unknown_board) + max(0, unknown_bench)
    if miss: out.append(f"(chưa biết {miss} tướng)")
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
