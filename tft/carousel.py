"""Vòng đi chợ: tìm đồ đang xoay và chọn món hợp đội nhất (luật theo vai trò, không dùng tỉ lệ thắng)."""
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
import items, roster

X0, Y0 = 350, 130


class Carousel:
    def __init__(self, it):
        self.it = it
        self.t = {k: np.array(p.resize((32, 32)))[3:-3, 3:-3, ::-1].copy() for k, p in it.pic.items()}
        self.prev = []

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
                if r: why = "cho " + (role_have[r] or items.LABEL[r])
        if best is None or s > best[0]: best = (s, k, why)
    if not best: return None
    n = it.comp.get(best[1]) or it.full[best[1]]["name"]
    return best[1], f"LẤY: {n}" + (f" ({best[2]})" if best[2] else "")
