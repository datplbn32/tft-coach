"""Nhớ hình tướng 3D: học từ lần bấm, so màu với sân trống rồi đoán tên. Không chắc thì không đoán."""
import time
from pathlib import Path
import cv2, numpy as np
from PIL import Image

LIMIT, GAP, MAX = 0.35, 0.08, 16


def arr(img): return np.array(img.convert("RGB"))


def crop(a, b):
    x, y = b[0] + 30, b[1]
    return a[y + 14:y + 130, max(0, x - 50):x + 50]


def feat(c, back, y0):
    """Bảng màu của tướng. Bỏ nền, bỏ viền/vòng xanh khi bấm và bỏ chỗ tool vẽ nhãn."""
    if c.shape != back.shape or c.shape != (116, 100, 3): return None
    d = np.abs(c.astype(int) - back).max(2) > 35
    hsv = cv2.cvtColor(c, cv2.COLOR_RGB2HSV).astype(int)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    d &= ~((h >= 92) & (h <= 108) & (v > 90) & (s > 50))
    d[np.arange(y0, y0 + 116) >= 810] = False
    d = cv2.morphologyEx(d.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    if d.mean() < 0.06: return None
    out = []
    for part in (slice(0, 58), slice(58, 116)):
        q = hsv[part].reshape(-1, 3)[d[part].ravel()]
        i = np.where(q[:, 1] < 50, 64 + q[:, 2] // 16, np.minimum(q[:, 0] * 16 // 180, 15) * 4 + (q[:, 1] // 128) * 2 + q[:, 2] // 128)
        out.append(np.bincount(i, minlength=96) / d.sum())
    return np.concatenate(out)


def dist(p, q): return float(np.abs(p - q).sum() / 2)


class Units:
    def __init__(self, root):
        self.root = Path(root) / "units"
        self.back = arr(Image.open(Path(root) / "arena.png"))
        self.mem, self.follow = {}, []
        for f in sorted(self.root.glob("*/*.npz")):
            try: self.mem.setdefault(f.parent.name, []).append(np.load(f)["f"])
            except Exception: pass

    def feat(self, a, b): return feat(crop(a, b), crop(self.back, b), b[1] + 14)

    def name(self, img, b):
        p = self.feat(arr(img) if not isinstance(img, np.ndarray) else img, b)
        if p is None: return None
        r = sorted((min(dist(p, q) for q in qs), n) for n, qs in list(self.mem.items()) if qs)
        if not r: return None
        gap = r[1][0] - r[0][0] if len(r) > 1 else 0.1
        sure = r[0][0] <= LIMIT and gap >= GAP or r[0][0] <= 0.45 and gap >= 0.14    # hơi khác nhưng bỏ xa con thứ hai
        return r[0][1] if sure else None

    def learn(self, img, b, name):
        a = arr(img); p = self.feat(a, b)
        old = self.mem.setdefault(name, [])
        if p is None or len(old) >= MAX or any(dist(p, q) < 0.05 for q in old): return
        old.append(p)
        d = self.root / name; d.mkdir(parents=True, exist_ok=True)
        k = str(int(time.time() * 1000))
        Image.fromarray(crop(a, b)).save(d / (k + ".png")); np.savez(d / (k + ".npz"), f=p, b=np.array(b))

    def clicked(self, img, b, name):
        self.follow = [f for f in self.follow if f[0] != tuple(b)] + [(tuple(b), name, time.time())]
        self.learn(img, b, name)

    def again(self, img, bars):
        """Vài giây sau khi bấm, con đó còn đứng yên: học thêm dáng khác."""
        self.follow = [f for f in self.follow if time.time() - f[2] < 6]
        for b, n, _ in list(self.follow):
            if any(abs(b[0] - x) <= 3 and abs(b[1] - y) <= 3 for x, y in bars): self.learn(img, b, n)
            else: self.follow = [f for f in self.follow if f[0] != b]
