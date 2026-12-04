"""Đọc chỉ số TFT từ ảnh 1920x1080 (client tiếng Việt). Không chắc thì trả None, không đoán."""
import difflib, io, os, re, subprocess, threading, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageOps

TESS = Path(__file__).resolve().parent.parent / "tools" / "tesseract"
BOX = {  # left, top, right, bottom
    "round": (700, 4, 762, 34), "label": (236, 882, 286, 912), "level": (278, 882, 330, 912), "xp": (350, 882, 412, 910),
    "gold": (908, 884, 956, 914), "hp": (1798, 218, 1832, 248),
}
SHOP_X = [448, 650, 852, 1054, 1256]
DIGITS = "0123456789"

def prep(img, box):
    """Kênh nhỏ nhất: chữ trắng giữ sáng, đồng xu/nền màu thành tối. Kèm độ sáng cao nhất."""
    r, g, b = img.crop(box).convert("RGB").split()
    m = ImageChops.darker(ImageChops.darker(r, g), b)
    peak = m.getextrema()[1]
    m = m.resize((m.width * 6, m.height * 6), Image.LANCZOS)
    m = ImageOps.invert(ImageOps.autocontrast(m.point(lambda v: max(0, v - peak // 2))))
    return ImageOps.expand(m, 24, 255), peak

_cache = {}                                        # ô không đổi thì khỏi đọc lại

def ocr(im, psm, allow=None, lang="vie"):
    key = (im.size, im.tobytes(), psm, allow, lang)
    if key in _cache: return _cache[key]
    buf = io.BytesIO(); im.save(buf, "PNG")
    cmd = [str(TESS / "tesseract.exe"), "stdin", "stdout", "--tessdata-dir", str(TESS / "tessdata"),
           "-l", lang, "--psm", str(psm)]
    if allow: cmd += ["-c", "tessedit_char_whitelist=" + allow]
    try:
        p = subprocess.run(cmd, input=buf.getvalue(), capture_output=True, timeout=10,
                           creationflags=0x08000000 | 0x00004000, env={**os.environ, "OMP_THREAD_LIMIT": "1"})
    except subprocess.TimeoutExpired:
        return ""                                  # máy đang bận: bỏ trống, lần sau đọc lại
    if len(_cache) > 1500: _cache.clear()
    _cache[key] = p.stdout.decode("utf8", "replace").strip()
    return _cache[key]

class Gate:
    """Chỉ đọc chữ lại khi phần chữ sáng trong ô đổi.
    Cột tộc hệ, tỉ lệ shop, chuỗi thắng có nền trong suốt nhìn xuống sân: nền nhích từng chút mỗi khung hình
    nên ảnh không bao giờ giống hệt và bộ nhớ _cache không dùng lại được. Chữ trắng thì đứng yên."""
    def __init__(self, age=6):
        self.age, self.mem, self.lock = age, {}, threading.Lock()

    @staticmethod
    def mask(img, box): return np.asarray(img.crop(box).convert("RGB")).min(2) > 130

    def get(self, key, img, box, fn):
        m, now = self.mask(img, box), time.time()
        with self.lock: old = self.mem.get(key)
        if old and old[0].shape == m.shape and now - old[2] < self.age and (old[0] ^ m).sum() <= max(8, 0.03 * (old[0] | m).sum()):
            return old[1]
        v = fn()
        with self.lock:
            if v is None: self.mem.pop(key, None)       # đọc hụt: lần sau đọc lại, không giữ
            else: self.mem[key] = (m, v, now)
        return v

    def clear(self):
        with self.lock: self.mem.clear()

gate = Gate()

def variants(img, box):
    """Bốn cách xử lý cùng một ô, để bỏ phiếu."""
    r, g, b = img.crop(box).convert("RGB").split()
    m0 = ImageChops.darker(ImageChops.darker(r, g), b)
    peak = m0.getextrema()[1]
    for sc, kind in ((3, "t"), (6, "t"), (4, "b"), (6, "b")):
        m = m0.resize((m0.width * sc, m0.height * sc), Image.LANCZOS)
        m = m.point((lambda v: max(0, v - peak // 2)) if kind == "t" else (lambda v: 255 if v > peak * .6 else 0))
        yield ImageOps.expand(ImageOps.invert(ImageOps.autocontrast(m)), 24, 255)

def vote(img, box, allow, pattern):
    """Nhận khi 5/8 lần giống nhau, hoặc 4 lần và không lần nào khác ý; không thì None."""
    jobs = [(v, l) for v in variants(img, box) for l in ("eng_fast", "eng_best")]
    with ThreadPoolExecutor(8) as ex:
        got = list(ex.map(lambda j: re.sub(r"\s", "", ocr(j[0], 7, allow, j[1])), jobs))
    got = [g for g in got if re.fullmatch(pattern, g)]
    top = max(set(got), key=got.count) if got else None
    if not top: return None
    n = got.count(top)
    return top if n >= 5 or (n >= 4 and n == len(got)) else None

def number(img, box):
    t = vote(img, box, DIGITS, r"\d{1,3}")
    return int(t) if t else None

def match_name(text, roster):
    if not roster: return text or None
    hit = difflib.get_close_matches(text, roster, 1, 0.6)
    return hit[0] if hit else None

SHIFTS = (103, 0)                                  # trận thường, Gà Máy
ROUND_SHIFTS = (111, 52, 0)    # thanh vòng dài ngắn khác nhau

def move(box, dx): return (box[0] + dx, box[1], box[2] + dx, box[3])

def hp_box(img, c):
    """Ô số máu của mình: nền tối hai bên số, chỉ ô của mình mới nằm ở đây."""
    dark = [max(img.getpixel((x, y))) < 75 for x in (1788, 1790) for y in range(c - 9, c + 10)]
    return sum(dark) >= 0.8 * len(dark)

def own_hp(img):
    """Tìm vòng vàng quanh hình của mình (vị trí đổi theo thứ hạng). Màn hình tối thì thử ngưỡng thấp hơn."""
    strict = lambda p: p[0] > 180 and p[1] > 130 and p[2] < 110
    dim = lambda p: p[0] > 60 and p[1] > p[0] * .6 and p[2] < p[0] * .6
    for gold in (strict, dim):
        ys = [y for y in range(120, 900) if gold(img.getpixel((1844, y)))]
        runs = []                                   # chỉ giữ đoạn dày: vòng của mình dày hơn vòng người khác
        for y in ys:
            if runs and y == runs[-1][1] + 1: runs[-1][1] = y
            else: runs.append([y, y])
        runs = [r for r in runs if r[1] - r[0] >= 4]
        for i, r0 in enumerate(runs):
            end = max(r[1] for r in runs[i:] if r[1] <= r0[0] + 76) if r0[1] <= r0[0] + 76 else 0
            if end - r0[0] >= 30:
                c = (r0[0] + end) // 2
                if not hp_box(img, c): continue     # nền sân màu vàng, không phải vòng của mình
                n = number(img, (1786, c - 15, 1834, c + 15))
                if n is not None and n <= 100: return n
    edge = lambda p: p[0] > 70 and p[1] > p[0] * .6 and p[2] < p[0] * .75 and p[0] - p[2] > 25
    sets = []                                       # mất máu thì vòng vàng bị khuyết: dò khung số máu của mình
    for x in (1800, 1812):
        ys = [y for y in range(120, 900) if edge(img.getpixel((x, y)))]
        sets.append({(a + b) // 2 for a in ys for b in ys if 24 <= b - a <= 34})
    mid = sorted(y for y in sets[0] if any(abs(y - z) <= 1 for z in sets[1]))
    mid = [y for y in mid if max(img.getpixel((1790, y + 12))) < 60]
    if mid and mid[-1] - mid[0] <= 3:               # đúng một khung mới tin
        c = mid[len(mid) // 2]
        n = number(img, (1786, c - 13, 1832, c + 13))
        if n is not None and n <= 100: return n
    return None

def streak(img, dx):
    """Chuỗi cạnh số vàng: lửa cam = thắng liền (+), lửa xanh = thua liền (-). Đầu trận hoặc không rõ: 0 / None."""
    k = dx - 103
    px = [p for p in img.crop((1100 + k, 876, 1130 + k, 906)).getdata() if max(p) > 110]
    n = number(img, (1136 + k, 878, 1164 + k, 906))
    if n is None or not px: return None
    r, b = sum(p[0] for p in px) / len(px), sum(p[2] for p in px) / len(px)
    return n if r > b + 40 else -n if b > r + 40 else 0

def free_rolls(img, dx):
    """Nút Đổi lại ghi giá 0: trả về số lượt miễn phí (1 nếu không đọc rõ số lượt). Giá khác 0: 0."""
    price = number(img, (269 + dx, 1040, 291 + dx, 1066))
    if price not in (0, None): return 0
    n = number(img, (355 + dx, 1010, 379 + dx, 1040))
    if price == 0: return n or 1
    return n or 0

def read(img, roster=None):
    if img.size != (1920, 1080): raise ValueError(f"Cần 1920x1080, nhận {img.size}")
    img = img.convert("RGB")
    out = dict(round=None, level=None, xp=None, gold=None, hp=None, shop=None)
    with ThreadPoolExecutor(6) as ex:                  # các ô không liên quan nhau: đọc cùng lúc
        hp, rnd = ex.submit(own_hp, img), ex.submit(read_round, img)
        read_bar(img, roster, out, ex)
        out["hp"], out["round"] = hp.result(), rnd.result()
    return out

def read_round(img):
    for d in ROUND_SHIFTS:
        t = vote(img, move(BOX["round"], d), DIGITS + "-", r"[1-9]-[1-9]")
        if t: return t
    return None

def read_bar(img, roster, out, pool):
    for dx in SHIFTS:
        if re.search(r"C.{0,3}p", ocr(prep(img, move(BOX["label"], dx))[0], 7)): break
    else: return                                   # không thấy "Cấp" = thanh shop đang ẩn
    level, gold = pool.submit(number, img, move(BOX["level"], dx)), pool.submit(number, img, move(BOX["gold"], dx))
    xp = pool.submit(vote, img, move(BOX["xp"], dx), DIGITS + "/", r"\d+/\d+")
    read.dx = dx
    def slot(x):
        im, peak = prep(img, (x + dx, 1045, x + dx + 145, 1073))
        if peak < 130: return ""
        with ThreadPoolExecutor(4) as ex:
            ts = list(ex.map(lambda l: ocr(im, 7, lang=l), ("vie", "vie_best", "eng_fast", "eng_best")))
        return match_name(max(ts, key=ts.count), roster)   # "" = ô trống, None = không đọc được
    with ThreadPoolExecutor(5) as ex: out["shop"] = list(ex.map(slot, SHOP_X))
    m = re.fullmatch(r"(\d+)/(\d+)", xp.result() or "")
    need = None
    if m and int(m[1]) < int(m[2]) and need in (None, int(m[2])): out["xp"] = m[0]
    out["level"], out["gold"] = level.result(), gold.result()
