"""Vòng đi chợ: tìm đồ đang xoay và chọn món hợp đội nhất (luật theo vai trò, không dùng tỉ lệ thắng)."""
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
from PIL import Image
import items, meta, roster

X0, Y0 = 350, 130


class Carousel:
    def __init__(self, it, name=None):
        self.it = it
        self.t = {k: np.array(p.resize((32, 32)))[3:-3, 3:-3, ::-1].copy() for k, p in it.pic.items()}
        self.prev, self.near = [], (None, 0)
        try: self.tag = self.white(np.array(Image.open(name).convert("RGB"))) if name else None      # hình tên của mình
        except OSError: self.tag = None

    @staticmethod
    def white(a): return np.clip((a.min(2).astype(int) - 120) * 2, 0, 255).astype(np.uint8)

    def me(self, img):
        """Chỗ linh thú của mình đang đứng, tìm theo tên."""
        if self.tag is None: return None
        r = cv2.matchTemplate(self.white(np.array(img)[40:900, 250:1700]), self.tag, cv2.TM_CCOEFF_NORMED)
        _, s, _, p = cv2.minMaxLoc(r)
        return (p[0] + 250 + self.tag.shape[1] // 2, p[1] + 40 + 120) if s > 0.7 else None

    def taken(self, img, now):
        """Đã lấy đồ chưa: một món đi sát mình hơn 1 giây."""
        p = self.me(img)
        if not p: return False
        a = np.array(img)[Y0:800, X0:1570, ::-1].copy()
        with ThreadPoolExecutor(4) as ex: hits = sum(ex.map(lambda k: self.one(a, k), self.t), [])
        d = min((((h[1] - p[0]) ** 2 + (h[2] - p[1]) ** 2) ** 0.5, h[3]) for h in hits) if hits else (999, None)
        if d[0] > 130: self.near = (None, 0); return False
        if d[1] != self.near[0]: self.near = (d[1], now)
        return now - self.near[1] > 0.6

    def one(self, a, k):
        r = cv2.matchTemplate(a, self.t[k], cv2.TM_CCOEFF_NORMED)
        return [(float(r[y, x]), int(x) + X0 + 13, int(y) + Y0 + 13, k) for y, x in zip(*np.where(r > 0.86))]

    def find(self, img, kinds=None):
        a = np.array(img)[Y0:800, X0:1570, ::-1].copy()
        with ThreadPoolExecutor(4) as ex: hits = sorted(sum(ex.map(lambda k: self.one(a, k), kinds or self.t), []), reverse=True)
        keep = []
        for h in hits:
            if all(abs(h[1] - q[1]) > 16 or abs(h[2] - q[2]) > 16 for q in keep): keep.append(h)
        # chỉ giữ đồ trong vòng xoay, bỏ đồ người khác đã lấy
        return [h[1:] for h in keep if ((h[1] - 959) / 380) ** 2 + ((h[2] - 375) / 195) ** 2 < 1]

    def look(self, img):
        """Đồ còn lấy được: đang ở trong vòng và có di chuyển so với lần trước."""
        now, old = self.find(img), self.prev
        self.prev = now
        if not old: return now
        return [h for h in now if not any(h[2] == o[2] and abs(h[0] - o[0]) <= 3 and abs(h[1] - o[1]) <= 3 for o in old)] or now


class Steady:
    """Gợi ý đi chợ đứng yên: mỗi khung hình chỉ thấy vài món đang xoay qua, nên nhớ mọi món thấy trong
    `keep` giây gần nhất rồi mới chọn; đổi món chỉ khi món mới được chọn liền suốt `need` giây."""
    def __init__(self, keep=5, need=2): self.keep, self.need = keep, need; self.clear()

    def clear(self): self.seen, self.got, self.cand, self.n = {}, None, None, 0.0

    def feed(self, kinds, now, choose):
        for k in kinds: self.seen[k] = now
        pool = [k for k, t in self.seen.items() if now - t < self.keep]
        new = choose(pool) if len(pool) >= 2 else None
        if self.got and self.got[0] not in pool: self.got = None        # món đang chỉ đã bị người khác lấy
        if not new or not self.got or new[0] == self.got[0]:
            self.got, self.cand = new or self.got, None
            return self.got
        if self.cand != new[0]: self.cand, self.n = new[0], now          # n: lúc món mới bắt đầu được chọn
        if now - self.n >= self.need: self.got, self.cand = new, None
        return self.got


def pick(kinds, held, it, team, img=None):
    """(món nên lấy, lý do)."""
    table = team.table()
    c = {r: [] for r in items.LABEL}
    for x, y, n in team.board:                     # mỗi vai: con chưa đủ 3 món, ưu tiên 2 sao
        r, k = (roster.role(n, team.info, table) if n in table else None), team.load.get((x, y), 0)
        if r and k < 3: c[r].append((team.star.get((x, y), False), k, n))
    role_have = {r: max(v)[2] if v else None for r, v in c.items()}
    # con gây sát thương đang thiếu đồ thì cần hơn con đỡ đòn
    have = {r: max((k for _, k, _ in v), default=0) for r, v in c.items()}
    bonus = {r: (0.5 if r != "tank" else 0) + have[r] * 0.2 if role_have[r] else 0 for r in c}
    parts = [k for k in held if k in it.comp]
    best = None
    comp = team.target.comp
    core = {"TFT_Item_" + i for i in comp["items"]} if comp else set()
    need = {}                                      # món lẻ mà chủ lực các đội hình mạnh cần về sau
    for m in meta.COMPS:
        for i in m["items"]:
            for p in it.full.get("TFT_Item_" + i, {}).get("parts", ()): need[p] = need.get(p, 0) + (5 - m["avg"]) / 3
    top = max(need.values(), default=1)
    mine = [p for i in core for p in it.full.get(i, {}).get("parts", ())]
    on = {n for _, _, n in team.board}
    later = f", sau chuyển {comp['carry']}" if comp and comp["carry"] not in on else ""
    for k in dict.fromkeys(kinds):
        s, why = 0, ""
        if k in it.full:
            r = it.role(k); s = 4 + bonus[r] if r and role_have[r] else 2
            if r: why = "cho " + (role_have[r] or items.LABEL[r])
        else:
            for p in parts:
                for f, v in it.full.items():
                    r = it.role(f)
                    if not r or sorted(v["parts"]) != sorted((k, p)): continue
                    q = 3 + (1.5 + bonus[r] if role_have[r] else -1.5)
                    if f in core: q += 1.5                      # đúng đồ của chủ lực
                    if q > s: s, why = q, f"ghép với {it.comp[p]} = {v['name']} cho {role_have[r] or items.LABEL[r]}"
            if not s:
                r = items.part_role(k)
                s = (2 + bonus[r] if role_have[r] else 0.5) if r else 0
                want = [(f in core, it.role(f) == r, sum(5 - m["avg"] for m in meta.COMPS if f[9:] in m["items"]), f) for f, v in it.full.items()
                        if k in v["parts"] and "Corrupted" not in f and it.role(f)]
                aim = it.full[max(want)[3]]["name"].strip() if want else ""
                if r != "tank":
                    s += 1.2 if k in mine else 0.8 * need.get(k, 0) / top - 0.4
                    if role_have[r] and r:
                        who = ("chủ lực " + role_have[r]) if comp and role_have[r] == comp["carry"] else role_have[r] + (later if k in mine else "")
                        why = f"chờ ghép {aim} cho {who}" if aim else f"chờ ghép cho {who}"
                    if not why and r: why = (f"chờ ghép {aim} cho " if aim else "chờ ghép cho ") + items.LABEL[r]
                elif r:
                    who = role_have[r] or items.LABEL[r]
                    why = f"chờ ghép {aim} cho {who}" if aim else f"chờ ghép cho {who}"
        if best is None or s > best[0]: best = (s, k, why)
    if not best: return None
    n = it.comp.get(best[1]) or it.full[best[1]]["name"]
    return best[1], f"LẤY: {n}" + (f" ({best[2]})" if best[2] else "")
