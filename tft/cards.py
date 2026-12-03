"""Nhận tên thẻ shop tức thì: so hình chữ với những tên đã đọc được trước đó (không cần đọc chữ lại)."""
import numpy as np
from PIL import Image
import reader


def mask(img, x, dx):
    return np.array(img.crop((x + dx, 1045, x + dx + 145, 1073)).convert("RGB")).min(2) > 130


def gap(a, b):
    """0 = giống hệt, 1 = khác hẳn. Cho lệch 1 điểm ảnh."""
    best = 1.0
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            c = np.roll(b, (dy, dx), (0, 1)); u = (a | c).sum()
            best = min(best, (a ^ c).sum() / u if u else 0.0)
    return best


class Cards:
    def __init__(self, file):
        self.file, self.mem, self.cache = file, {}, {}
        try:
            with np.load(file) as z:
                for k in z.files: self.mem.setdefault(k.rsplit("#", 1)[0], []).append(np.unpackbits(z[k])[:28 * 145].reshape(28, 145).astype(bool))
        except (OSError, ValueError): pass

    def learn(self, img, shop, dx, good):
        """Nhớ hình chữ của những tên vừa đọc, chỉ tên có thật."""
        new = False
        for n, x in zip(shop, reader.SHOP_X):
            if n not in good or len(self.mem.get(n, [])) >= 4: continue
            m = mask(img, x, dx)
            if m.sum() < 30 or any(gap(m, q) < 0.12 for q in self.mem.get(n, [])): continue
            if self.name(m) not in (None, n): continue          # hình này đã là tên khác: chữ đọc nhầm
            self.mem.setdefault(n, []).append(m); new = True
        if new:
            self.cache.clear()
            np.savez_compressed(self.file, **{f"{n}#{i}": np.packbits(q) for n, qs in self.mem.items() for i, q in enumerate(qs)})

    def name(self, m):
        """Tên, "" nếu ô trống, None nếu chưa gặp."""
        if m.sum() < 30: return ""
        k = m.tobytes()
        if k in self.cache: return self.cache[k]
        raw = sorted((min((m ^ q).sum() for q in qs), n) for n, qs in list(self.mem.items()))[:6]      # so thô trước cho nhanh
        r = sorted((min(gap(m, q) for q in self.mem[n]), n) for _, n in raw)
        hit = r[0][1] if r and r[0][0] < 0.25 and (len(r) < 2 or r[1][0] - r[0][0] > 0.15) else None
        if len(self.cache) > 500: self.cache.clear()
        self.cache[k] = hit
        return hit

    def shop(self, img, dx): return [self.name(mask(img, x, dx)) for x in reader.SHOP_X]
