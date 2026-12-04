"""Tỉ lệ shop (đọc trên màn hình) và bể tướng (ước tính theo mùa 18, mùa 19 chưa có số)."""
import collections, itertools, json
from concurrent.futures import ThreadPoolExecutor
import meta
from PIL import Image, ImageChops, ImageOps, ImageStat

COPIES, KINDS = (30, 25, 18, 10, 9), tuple(meta.kinds(c) for c in range(1, 6))   # số loại: mùa 19; số bản: mùa 18
ODDS_X = ((564, 603), (624, 662), (683, 722), (743, 782), (803, 842))


def pic(img, box):
    r, g, b = img.crop(box).convert("RGB").split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), b)
    m = m.resize((m.width * 6, m.height * 6), Image.LANCZOS)
    m = ImageOps.autocontrast(m.point(lambda v: max(0, v - 70)))
    return ImageOps.expand(ImageOps.invert(m), 24, 255)


def odds(img, dx, ocr):
    def one(ab):
        a, b = ab
        im = pic(img, (a + dx - 103, 885, b + dx - 103, 910))
        t = [ocr(im, 7, "0123456789%", l).rstrip("%") for l in ("eng_fast", "eng_best")]
        return [x for x in t if x.isdigit() and int(x) <= 100]
    with ThreadPoolExecutor(5) as ex: out = list(ex.map(one, ODDS_X))
    if any(not ok for ok in out): return None
    good = [c for c in itertools.product(*out) if sum(map(int, c)) == 100]      # phải cộng đúng 100%
    return [int(x) for x in good[0]] if good else None


class Costs:
    def __init__(self, f):
        self.f, self.votes = f, collections.defaultdict(list)
        try: self.c = json.loads(f.read_text(encoding="utf8"))
        except (OSError, ValueError): self.c = {}

    def learn(self, img, shop, dx, slots):
        for n, x in zip(shop, slots):
            if not n or n in self.c: continue
            k = strip(img, x + dx)
            if not k: continue
            self.votes[n].append(k)
            if self.votes[n][-2:] == [k, k]:
                self.c[n] = k; self.f.write_text(json.dumps(self.c, ensure_ascii=False), encoding="utf8")


def strip(img, x):
    """Giá theo màu dải tên của thẻ (con đang có thì dải sáng hơn, màu vẫn vậy)."""
    r, g, b = (int(v) for v in ImageStat.Stat(img.crop((x + 120, 1068, x + 134, 1072))).median)
    if max(r, g, b) < 40: return None
    if r > b * 1.5 and g > b * 1.5: return 5
    if r > g * 1.5 and b > g * 1.5: return 4
    if g > r * 1.5 and g > b * 1.2: return 2
    if b >= g > r: return 3 if b - r >= 40 else 1
    return None


ODDS = {1: (100, 0, 0, 0, 0), 2: (100, 0, 0, 0, 0), 3: (75, 25, 0, 0, 0), 4: (55, 30, 15, 0, 0), 5: (45, 33, 20, 2, 0),
        6: (30, 40, 25, 5, 0), 7: (16, 30, 43, 10, 1), 8: (15, 20, 32, 30, 3), 9: (10, 17, 25, 33, 15)}


class Freq:
    """Đếm mỗi tướng ra shop mấy lần so với mức bình thường (đọc lại từ nhật ký trận, nên tắt app không mất)."""
    def __init__(self): self.file, self.pos, self.prev, self.got, self.slots = None, 0, None, collections.Counter(), [0] * 5

    def update(self, log, fix):
        if log != self.file: self.__init__(); self.file = log
        try:
            with open(log, "rb") as f: f.seek(self.pos); raw = f.read()
        except OSError: return
        raw = raw[:raw.rfind(bytes([10])) + 1]; self.pos += len(raw)
        for line in raw.splitlines():
            try: d = json.loads(line); shop = d["shop"]
            except (ValueError, KeyError): continue
            if not shop or not all(shop): continue               # shop mới luôn đủ 5 con; mua bớt thì không tính
            shop = [fix(n) for n in shop]
            if self.prev and sum(a != b for a, b in zip(shop, self.prev)) < 3: continue
            self.prev = shop; self.got.update(shop)
            for i, o in enumerate(ODDS.get(d["level"], (0,) * 5)): self.slots[i] += 5 * o / 100

    def ratio(self, n, cost):
        """>1: ra nhiều hơn thường. Cộng 15 vào hai vế để ít dữ liệu thì không nhảy loạn."""
        exp = self.slots[cost - 1] / KINDS[cost - 1]
        return min(1.5, max(0.67, (self.got[n] + 15) / (exp + 15)))


def chance(cost, seen, pct):
    """(số con còn, xác suất thấy trong 1 lần đổi shop)."""
    left = max(0, COPIES[cost - 1] - seen)
    total = max(1, COPIES[cost - 1] * KINDS[cost - 1] - seen)
    return left, 1 - (1 - pct[cost - 1] / 100 * left / total) ** 5


def tips(pairs, seen, costs, pct, freq=None):
    out = []
    for n in pairs:
        if n not in costs or not pct: continue
        left, p = chance(costs[n], seen.get(n, 0), pct)
        k = freq.ratio(n, costs[n]) if freq else 1
        p = min(1, p * k)
        out.append((p, f"{n}: còn ~{left}, mỗi lần đổi {p * 100:.0f}%" + (" (hay ra)" if k >= 1.15 else " (ít ra)" if k <= 0.9 else "")))
    out.sort(reverse=True)
    return ["TÌM (ước tính) " + " | ".join(t for _, t in out[:2])] if out else []
