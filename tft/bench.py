"""Nhìn hàng chờ: ô nào có tướng, hai ô nào giống nhau, và tên tướng (học từ lúc mua)."""
import json, os
from pathlib import Path
from PIL import Image, ImageChops

X = [425, 543, 660, 778, 897, 1015, 1133, 1251, 1372]
MIN_PIXELS, SAME = 500, 0.2


def signature(img, empty, x):
    """Bảng màu của phần khác với ô trống; None nếu ô trống."""
    box = (x - 48, 722, x + 48, 812)
    a = img.crop(box)
    r, g, b = ImageChops.difference(a, empty.crop(box)).split()
    mask = ImageChops.lighter(ImageChops.lighter(r, g), b).tobytes()
    hsv = a.convert("HSV").tobytes()
    h, n = [0.0] * 48, 0
    for i, q in enumerate(mask):
        if q < 40: continue
        hh, s, v = hsv[3 * i:3 * i + 3]
        n += 1
        h[(hh * 8 // 256) * 4 + (s // 128) * 2 + v // 128 if s > 50 else 32 + v * 16 // 256] += 1
    return [c / n for c in h] if n >= MIN_PIXELS else None


def dist(p, q): return sum(abs(a - b) for a, b in zip(p, q)) / 2


class Bench:
    def __init__(self, empty_file, sig_file):
        self.empty = Image.open(empty_file).convert("RGB")
        self.file, self.prev, self.shop, self.gold = Path(sig_file), None, None, None
        try: self.known = json.loads(self.file.read_text(encoding="utf8"))      # {tên: [bảng màu, ...]}
        except (OSError, ValueError): self.known = {}

    def name(self, sig):
        best = sorted((min(dist(sig, s) for s in ss), n) for n, ss in self.known.items() if ss)
        if not best or best[0][0] > SAME: return None
        if len(best) > 1 and best[1][0] - best[0][0] < 0.05: return None      # hai tướng quá giống: không đoán
        return best[0][1]

    def learn(self, name, sig):
        old = self.known.setdefault(name, [])
        if any(dist(sig, s) < 0.05 for s in old) or len(old) >= 5: return
        old.append([round(v, 4) for v in sig])
        tmp = self.file.with_suffix(".tmp"); tmp.write_text(json.dumps(self.known, ensure_ascii=False), encoding="utf8")
        os.replace(tmp, self.file)

    def look(self, img, shop, gold):
        """Trả về [(ô, tên hoặc None, bảng màu)]. Học khi đúng 1 ô shop mất, tiền giảm và đúng 1 ô chờ mới có tướng."""
        sigs = [signature(img, self.empty, x) for x in X]
        if self.prev and self.shop and None not in (gold, self.gold) and gold < self.gold:
            gone = [a for a, b in zip(self.shop, shop) if a and b == ""]
            rest = all(a == b for a, b in zip(self.shop, shop) if not (a and b == ""))
            new = [s for p, s in zip(self.prev, sigs) if p is None and s is not None]
            if len(gone) == 1 and rest and len(new) == 1: self.learn(gone[0], new[0])
        self.prev, self.shop, self.gold = sigs, list(shop), gold
        return [(i + 1, self.name(s), s) for i, s in enumerate(sigs) if s is not None]


def sell_tips(units, team_traits, unit_traits):
    """Chỉ xét tướng đang thấy: biết tên, đứng một mình, không chung tộc hệ với đội."""
    out = []
    for i, n, s in units:
        if not n or not unit_traits.get(n) or not team_traits: continue
        if any(j != i and dist(s, t) <= SAME for j, _, t in units): continue   # đang có đôi: giữ
        if not set(unit_traits[n]) & set(team_traits): out.append(f"{n} (ô {i})")
    tips = ["Có thể bán: " + ", ".join(out[:3])] if out else []
    if len(units) == 9: tips.append("Hàng chờ đã đầy")
    return tips
