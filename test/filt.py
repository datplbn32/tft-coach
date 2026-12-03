"""So các bộ lọc nền: học từ ảnh đã bấm, thử bằng lần bấm khác, và xem ảnh trận có bao nhiêu con không ra hình."""
import sys; sys.path[:0] = ['tft']
import glob, collections, cv2, numpy as np
from pathlib import Path
from PIL import Image
import units, roster, bench, items
back = units.arr(Image.open('data/arena.png')); bn = bench.Bench('data/empty_bench.png', 'test/ts.json')
D = []
for f in sorted(Path('data/units').glob('*/*.png')):
    z = f.with_suffix('.npz')
    if not z.exists(): continue
    q = np.load(z)
    if 'b' not in q: continue
    b = tuple(int(v) for v in q['b']); D.append((f.parent.name, int(f.stem), units.arr(Image.open(f)), b))
print('ảnh dùng được', len(D))
B = []
for p in sorted(glob.glob('captures/tran_20261203_22*/*_shop.png')):
    im = Image.open(p).convert('RGB')
    if items.at_home(im, bn.empty) > 8: continue
    a = units.arr(im)
    for b in roster.find_bars(im):
        c = units.crop(a, b)
        if c.shape == (116, 100, 3): B.append((c, b, units.icons(a, b)))
def feat(c, b, n, thr, op, cyan, low):
    bk = units.crop(back, b)
    if bk.shape != c.shape: return None
    d = np.abs(c.astype(int) - bk).max(2) > thr
    hsv = cv2.cvtColor(c, cv2.COLOR_RGB2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    hl = (h >= 92) & (h <= 108) & (v > 90) & (s > 50)
    if cyan == 'bright': hl &= v > 150
    d &= ~hl
    y0 = b[1] + 14; d[np.arange(y0, y0 + 116) >= 810] = False
    if n: d[:26, 2:6 + 26 * n] = False
    r, g, u = c[..., 0].astype(int), c[..., 1].astype(int), c[..., 2].astype(int)
    d &= ~((g > 150) & (r < 90) & (u < 90))                    # thanh máu con khác
    d = d.astype(np.uint8)
    if op: d = cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((op, op), np.uint8))
    d = d > 0
    if d.mean() < low: return None
    out = []
    for part in (slice(0, 58), slice(58, 116)):
        q = hsv[part].reshape(-1, 3)[d[part].ravel()]
        i = np.where(q[:, 1] < 50, 64 + q[:, 2] // 16, np.minimum(q[:, 0] * 16 // 180, 15) * 4 + (q[:, 1] // 128) * 2 + q[:, 2] // 128)
        out.append(np.bincount(i, minlength=96) / d.sum())
    return np.concatenate(out)
def rule(r): return r[0][0] <= .35 and r[1][0] - r[0][0] >= .08 or r[0][0] <= .45 and r[1][0] - r[0][0] >= .14
for cfg in [(35, 3, 'all', .04), (35, 3, 'all', .015), (25, 3, 'all', .015), (25, 2, 'bright', .015), (35, 2, 'bright', .015), (20, 3, 'bright', .02), (25, 3, 'bright', .02)]:
    F = [(n, t, feat(c, b, 0, *cfg)) for n, t, c, b in D]; none = sum(f is None for _, _, f in F); F = [x for x in F if x[2] is not None]
    C = collections.Counter()
    X = np.array([f for _, _, f in F]); Y = np.array([n for n, _, _ in F]); T = np.array([t for _, t, _ in F]); names = sorted(set(Y))
    for k in range(len(F)):
        d = np.abs(X - X[k]).sum(1) / 2
        ok = ~((Y == Y[k]) & (np.abs(T - T[k]) < 20000))
        if (ok & (Y == Y[k])).any():
            r = sorted((d[ok & (Y == m)].min(), m) for m in names if (ok & (Y == m)).any()); C['đúng' if rule(r) and r[0][1] == Y[k] else 'SAI' if rule(r) else 'im'] += 1
        r = sorted((d[Y == m].min(), m) for m in names if m != Y[k]); C['lạ gọi nhầm'] += bool(rule(r))
    z = [feat(c, b, n, *cfg) for c, b, n in B]
    print(cfg, 'ảnh học mất', none, dict(C), '| trận: không ra hình', sum(f is None for f in z), '/', len(z))
