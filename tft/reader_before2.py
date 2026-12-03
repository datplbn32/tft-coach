"""Đọc chỉ số TFT từ ảnh 1920x1080 (client tiếng Việt). Không chắc thì trả None, không đoán."""
import difflib, io, re, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops, ImageOps

TESS = Path(__file__).resolve().parent.parent / "tools" / "tesseract"
BOX = {  # left, top, right, bottom
    "round": (700, 4, 762, 34), "label": (236, 882, 286, 912), "level": (278, 882, 330, 912), "xp": (364, 882, 412, 910),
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

def ocr(im, psm, allow=None):
    lang = "eng_fast" if allow else "vie"      # gói tiếng Việt hay nhầm 3 thành 5
    buf = io.BytesIO(); im.save(buf, "PNG")
    cmd = [str(TESS / "tesseract.exe"), "stdin", "stdout", "--tessdata-dir", str(TESS / "tessdata"),
           "-l", lang, "--psm", str(psm)]
    if allow: cmd += ["-c", "tessedit_char_whitelist=" + allow]
    p = subprocess.run(cmd, input=buf.getvalue(), capture_output=True, timeout=10, creationflags=0x08000000)
    return p.stdout.decode("utf8", "replace").strip()

def number(im):
    """Hai cách đọc (một dòng / một chữ); nhận cách đầu tiên cho ra số."""
    for psm in (7, 10, 13):
        t = re.sub(r"\s", "", ocr(im, psm, DIGITS))
        if re.fullmatch(r"\d{1,3}", t): return int(t)
    return None

def match_name(text, roster):
    if not roster: return text or None
    hit = difflib.get_close_matches(text, roster, 1, 0.6)
    return hit[0] if hit else None

SHIFTS = (103, 0)                                  # trận thường, Gà Máy
ROUND_SHIFTS = (111, 0, 75, 60, 45, 90, 30, 15)    # thanh vòng dài ngắn khác nhau

def move(box, dx): return (box[0] + dx, box[1], box[2] + dx, box[3])

def own_hp(img):
    """Tìm vòng vàng quanh hình của mình (vị trí đổi theo thứ hạng)."""
    def gold(p): return p[0] > 180 and p[1] > 130 and p[2] < 110
    ys = [y for y in range(120, 900) if gold(img.getpixel((1844, y)))]
    for y0 in ys:
        g = [y for y in ys if y0 <= y <= y0 + 62]
        if g[-1] - y0 >= 30 and len(g) >= 10:
            c = (y0 + g[-1]) // 2
            return number(prep(img, (1786, c - 15, 1834, c + 15))[0])
    return None

def read(img, roster=None):
    if img.size != (1920, 1080): raise ValueError(f"Cần 1920x1080, nhận {img.size}")
    img = img.convert("RGB")
    out = dict(round=None, level=None, xp=None, gold=None, hp=own_hp(img), shop=None)
    for d in ROUND_SHIFTS:
        m = re.fullmatch(r"([1-9])-([1-9])", ocr(prep(img, move(BOX["round"], d))[0], 7, DIGITS + "-").replace(" ", ""))
        if m: out["round"] = m[0]; break
    for dx in SHIFTS:
        if re.search(r"C.{0,3}p", ocr(prep(img, move(BOX["label"], dx))[0], 7)): break
    else: return out                               # không thấy "Cấp" = thanh shop đang ẩn
    f = {k: prep(img, move(BOX[k], dx))[0] for k in ("level", "xp", "gold")}
    out["level"] = number(f["level"])
    m = re.fullmatch(r"(\d+)/(\d+)", ocr(f["xp"], 7, DIGITS + "/"))
    if m and int(m[1]) < int(m[2]): out["xp"] = m[0]
    out["gold"] = number(f["gold"])
    def slot(x):
        im, peak = prep(img, (x + dx, 1045, x + dx + 145, 1073))
        return "" if peak < 130 else match_name(ocr(im, 7), roster)   # "" = ô trống, None = không đọc được
    with ThreadPoolExecutor(5) as ex: out["shop"] = list(ex.map(slot, SHOP_X))
    return out
