"""So cách nhớ ảnh (kNN) với mô hình được train (hồi quy logistic). Ảnh cùng một lần bấm không được dùng vừa train vừa thử."""
import collections, numpy as np
from pathlib import Path
import units
X, Y, T = [], [], []
for f in sorted(Path('data/units').glob('*/*.npz')): X.append(np.load(f)['f']); Y.append(f.parent.name); T.append(int(f.stem))
X, Y, T = np.array(X, np.float32), np.array(Y), np.array(T); N = sorted(set(Y))
def near(p, mask):
    d = np.abs(X[mask] - p).sum(1) / 2; y = Y[mask]
    return sorted((d[y == m].min(), m) for m in set(y))
def rule(r): return r[0][0] <= units.LIMIT and r[1][0] - r[0][0] >= units.GAP or r[0][0] <= .45 and r[1][0] - r[0][0] >= .14
def svm(mask):
    """Hồi quy logistic, mỗi tướng một bộ trọng số, cân bằng số ảnh."""
    n = sorted(set(Y[mask])); A = np.sqrt(X[mask]); A = np.c_[A, np.ones(len(A))]
    L = np.array([n.index(y) for y in Y[mask]]); H = np.eye(len(n))[L]; w = 1 / np.bincount(L)[L]; w = w / w.sum()
    W = np.zeros((A.shape[1], len(n))); V = W * 0
    for _ in range(400):
        Z = A @ W; Z -= Z.max(1, keepdims=True); P = np.exp(Z); P /= P.sum(1, keepdims=True)
        V = .9 * V - 4 * (A.T @ ((P - H) * w[:, None]) + 1e-4 * W); W = W + V
    def f(p):
        z = np.r_[np.sqrt(p), 1] @ W; z = np.exp(z - z.max()); z /= z.sum()
        return sorted(zip(-(z - .6), n))                # chắc trên 60% mới nói
    return f
C = collections.Counter(); bursts = {}
for y, t in zip(Y, T): bursts.setdefault((y, t // 20000), 0)
for y, b in bursts:                                    # từng lần bấm: giấu lần đó (và trong 20 giây quanh nó)
    te = (Y == y) & (T // 20000 == b); tr = ~((Y == y) & (np.abs(T // 20000 - b) <= 1))
    if not (Y[tr] == y).any(): continue
    f = svm(tr)
    for p in X[te]:
        r, s = near(p, tr), f(p); C['thử'] += 1; C['knn đúng hạng 1'] += r[0][1] == y; C['model đúng hạng 1'] += s[0][1] == y
        C['knn nói đúng' if rule(r) and r[0][1] == y else 'knn nói SAI' if rule(r) else 'knn im'] += 1
        g = -s[0][0] + s[1][0]
        C['model nói đúng' if -s[0][0] > 0 and s[0][1] == y else 'model nói SAI' if -s[0][0] > 0 else 'model im'] += 1
O = collections.Counter(); mis = collections.Counter()
for y in N:                                            # giấu hẳn một tướng: tool có gọi nhầm thành con khác không
    f = svm(Y != y)
    for p in X[Y == y]:
        r, s = near(p, Y != y), f(p); O['thử'] += 1; O['knn gọi nhầm'] += bool(rule(r)); O['model gọi nhầm'] += -s[0][0] > 0
        if rule(r): mis[(y, r[0][1])] += 1
print('tướng đã học:', dict(C)); print('tướng chưa từng thấy:', dict(O)); print(mis.most_common(12))
