"""Lúc đánh: đếm tướng đối thủ, số con 2 sao, số con có đồ, và tên những con đã học hình (chỉ trên sân mình)."""
import json
import numpy as np
import roster


def is_red(p): return p[0] > 130 and p[1] < 70 and p[2] < 70


def find(img):
    """Thanh máu đỏ đầy của địch."""
    px, found = img.load(), []
    a = np.asarray(img)[140:700, 350:1510].astype(int)
    rows = ((a[..., 0] > 130) & (a[..., 1] < 70) & (a[..., 2] < 70)).sum(1)
    for y in (int(k) + 140 for k in np.where(rows >= 50)[0]):
        x = 350
        while x < 1500:
            if not is_red(px[x, y]): x += 1; continue
            x0, last, gap = x, x, 0
            while x < 1510 and gap < 4:
                if is_red(px[x, y]): last, gap = x, 0
                else: gap += 1
                x += 1
            if 58 <= last - x0 + 1 <= 68: found.append((x0, y))
    groups = []
    for x, y in found:
        for g in groups:
            if abs(g[0] - x) < 6 and 0 <= y - g[2] <= 2: g[2] = y; break
        else: groups.append([x, y, y])
    return [(x, y) for x, y, y2 in groups if 2 <= y2 - y + 1 <= 6]


class Enemy:
    def __init__(self, f):
        self.f = f
        try: self.all = json.loads(f.read_text(encoding="utf8"))
        except (OSError, ValueError): self.all = {}

    def reset(self): self.all = {}; self.save()
    def save(self): self.f.write_text(json.dumps(self.all, ensure_ascii=False), encoding="utf8")

    def scan(self, img, rnd, eye, at_home):
        bars = find(img)
        d = dict(n=len(bars), two=sum(roster.two_star(img, b) for b in bars), item=sum(roster.has_item(img, b) for b in bars),
                 names=[n for b in bars for n in [eye.name(img, b)] if n] if at_home else [],
                 side=None)
        xs = [b[0] + 30 for b in bars if roster.has_item(img, b)]
        if xs: m = sum(xs) / len(xs); d["side"] = "trái" if m < 880 else "phải" if m > 1010 else "giữa"
        old = self.all.get(rnd)
        if d["n"] and (not old or d["n"] > old["n"]): self.all[rnd] = d; self.save()      # giữ lần thấy nhiều nhất
        return self.all.get(rnd)

    def seen(self):
        """Tướng địch đã nhận ra trong các vòng gần đây (cho bể tướng)."""
        out = {}
        for r in sorted(self.all)[-7:]:
            for n in self.all[r]["names"]: out[n] = out.get(n, 0) + 1
        return out


def text(d, mine=None):
    if not d: return []
    out = [f"ĐỐI THỦ: {d['n']} tướng, {d['two']} con 2 sao, {d['item']} con có đồ"]
    if mine: out.append(f"BẠN: {mine[0]} tướng, {mine[1]} con 2 sao, {mine[2]} con có đồ")
    if d["names"]: out.append("Họ có: " + ", ".join(dict.fromkeys(d["names"])))
    if d["side"]: out.append("Con mang đồ của họ ở bên " + d["side"])
    return out
