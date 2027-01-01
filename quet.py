"""Quét màn hình TFT (1920x1080, client tiếng Việt):
- Đọc 5 ô shop tức thì bằng template chữ (data/cards.npz) + Tesseract dự phòng.
- Phát hiện tướng vừa mua (ô shop đang có tên → biến mất trong khi các ô khác giữ nguyên).
- Đọc 3 thẻ Lõi nâng cấp (tên, mô tả, nút đổi còn hay hết) & xếp hạng theo bài đang chơi.
"""
import difflib, io, os, re, subprocess, time, unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageOps

ROOT = Path(__file__).resolve().parent
TESS = ROOT / "tools" / "tesseract"
CARDS_FILE = ROOT / "data" / "cards.npz"

SHOP_X = [448, 650, 852, 1054, 1256]
SHIFTS = (103, 36, 0)      # các độ lệch của thanh shop đã gặp: trận thường tới 16/12/2026, trận 17/12/2026 (19.2), Gà Máy
AUG_CENTERS = (530, 960, 1390)

_ocr_cache = {}


def prep(img, box):
    """Tách chữ sáng khỏi nền màu."""
    r, g, b = img.crop(box).convert("RGB").split()
    m = ImageChops.darker(ImageChops.darker(r, g), b)
    peak = m.getextrema()[1]
    m = m.resize((m.width * 5, m.height * 5), Image.LANCZOS)
    m = ImageOps.invert(ImageOps.autocontrast(m.point(lambda v: max(0, v - peak // 2))))
    return ImageOps.expand(m, 20, 255), peak


def ocr(im, psm=7, lang="vie"):
    key = (im.size, im.tobytes(), psm, lang)
    if key in _ocr_cache:
        return _ocr_cache[key]
    buf = io.BytesIO()
    im.save(buf, "PNG")
    cmd = [
        str(TESS / "tesseract.exe"), "stdin", "stdout",
        "--tessdata-dir", str(TESS / "tessdata"),
        "-l", lang, "--psm", str(psm),
    ]
    try:
        p = subprocess.run(
            cmd, input=buf.getvalue(), capture_output=True, timeout=6,
            creationflags=0x08000000 | 0x00004000,
            env={**os.environ, "OMP_THREAD_LIMIT": "1"},
        )
    except (subprocess.TimeoutExpired, OSError):
        return ""
    if len(_ocr_cache) > 1200:
        _ocr_cache.clear()
    txt = p.stdout.decode("utf-8", "replace").strip()
    _ocr_cache[key] = txt
    return txt


def card_affordable(img, x, dx):
    """Thẻ shop bị xám trắng khi không đủ vàng (lấy từ y=952 để tránh nhãn khoanh ở góc trên thẻ)."""
    arr = np.asarray(img.crop((x + dx + 8, 952, x + dx + 185, 1038)).convert("RGB"), dtype=np.int16)
    return float((arr.max(2) - arr.min(2)).mean()) >= 10.0


def slot_is_empty(img, x, dx):
    """Ô shop đã mua xong có nền rất tối: đo 53 ô trong trận 14/12/2026 đều đúng 12. Bảng "Bán được n vàng" (lúc kéo tướng) là 20–36
    → mốc 16 (trước đây 26: bảng bán tướng bị tưởng là đã mua hết cả 5 thẻ)."""
    arr = np.asarray(img.crop((x + dx + 8, 952, x + dx + 185, 1038)).convert("RGB"), dtype=np.int16)
    return float(arr.mean()) < 16.0


def slot_mask(img, x, dx):
    return np.asarray(img.crop((x + dx, 1045, x + dx + 145, 1073)).convert("RGB")).min(2) > 130


def mask_gap(a, b):
    best = 1.0
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            c = np.roll(b, (dy, dx), (0, 1))
            u = (a | c).sum()
            best = min(best, (a ^ c).sum() / u if u else 0.0)
    return best


class ShopDeck:
    """Nhận tên 5 thẻ shop cực nhanh bằng mặt nạ chữ đã lưu."""
    _da_don = False
    def __init__(self, path=CARDS_FILE):
        self.path, self.mem, self.cache = Path(path), {}, {}
        try:
            with np.load(self.path) as z:
                for k in z.files:
                    arr = np.unpackbits(z[k])[:28 * 145].reshape(28, 145).astype(bool)
                    self.mem.setdefault(k.rsplit("#", 1)[0], []).append(arr)
        except (OSError, ValueError):
            pass
        if not ShopDeck._da_don:        # chỉ dọn 1 lần mỗi lần mở TFT Coach
            ShopDeck._da_don = True
            self.bo_hoc_nham()

    def bo_hoc_nham(self):
        """Bỏ mẫu chữ học NHẦM tên: giống mẫu của tướng KHÁC (< 0.2) hơn giống các mẫu cùng tên.
        13/12/2026: 1 mẫu chữ "Vi" bị lưu thành "Mel" → thẻ Vi nằm yên trong shop bị đọc Vi / Mel xen kẽ.
        Tính 1 lần bằng nhân ma trận (~500 mẫu: dưới 2 giây), chỉ chạy lần đầu trong mỗi lần mở TFT Coach."""
        ten = [n for n, qs in self.mem.items() for _ in qs]
        if len(ten) < 2:
            return []
        M = np.stack([q for qs in self.mem.values() for q in qs]).astype(np.float32)
        N = len(M)
        A = M.reshape(N, -1)
        sa = A.sum(1)
        G = np.ones((N, N), np.float32)            # G[i, j] = mask_gap(mẫu i, mẫu j) (lệch ±1 điểm ảnh)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                B = np.roll(M, (dy, dx), (1, 2)).reshape(N, -1)
                it = A @ B.T
                un = sa[:, None] + B.sum(1)[None, :] - it
                G = np.minimum(G, np.where(un > 0, (un - it) / np.maximum(un, 1), 0))
        np.fill_diagonal(G, 1.0)
        ten = np.array(ten, dtype=object)
        con = np.ones(N, bool)
        bo = []
        while True:                     # bỏ từng mẫu tệ nhất rồi tính lại (cặp Vi / Mel giống nhau: chỉ bỏ mẫu lạc loài)
            xau = None
            for i in np.where(con)[0]:
                km = con & (ten != ten[i])
                cm = con & (ten == ten[i])
                cm[i] = False
                if not km.any():
                    continue
                j = np.where(km)[0][np.argmin(G[i, km])]
                khac = float(G[i, j])
                cung = float(G[i, cm].min()) if cm.any() else 1.0
                if khac < 0.2 and khac < cung and (xau is None or khac - cung < xau[0]):
                    xau = (khac - cung, i, ten[j])
            if xau is None:
                break
            _, i, giong = xau
            con[i] = False
            bo.append((ten[i], giong))
            print(f"Bỏ mẫu chữ học nhầm: {ten[i]} (giống chữ {giong})")
        if bo:
            mem = {}
            for k in np.where(con)[0]:
                mem.setdefault(ten[k], []).append(M[k].astype(bool))
            self.mem = mem
            self.cache.clear()
            self.luu()
        return bo

    def luu(self):
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            np.savez_compressed(
                self.path,
                **{f"{n}#{i}": np.packbits(q) for n, qs in self.mem.items() for i, q in enumerate(qs)},
            )
        except OSError:
            pass

    def match_mask(self, m):
        if m.sum() < 30:
            return ""
        k = m.tobytes()
        if k in self.cache:
            return self.cache[k]
        if not self.mem:
            return None
        raw = sorted((min((m ^ q).sum() for q in qs), n) for n, qs in self.mem.items())[:6]
        r = sorted((min(mask_gap(m, q) for q in self.mem[n]), n) for _, n in raw)
        hit = r[0][1] if r and r[0][0] < 0.25 and (len(r) < 2 or r[1][0] - r[0][0] > 0.12) else None
        if len(self.cache) > 600:
            self.cache.clear()
        self.cache[k] = hit
        return hit

    def learn(self, name, m, roster):
        if name not in roster or len(self.mem.get(name, [])) >= 4:
            return
        if m.sum() < 30 or any(mask_gap(m, q) < 0.12 for q in self.mem.get(name, [])):
            return
        if self.match_mask(m) not in (None, name):
            return
        # Chữ đọc ra giống mẫu của tướng KHÁC → chữ đọc (OCR) có thể sai, không học
        if any(mask_gap(m, q) < 0.3 for n, qs in self.mem.items() if n != name for q in qs):
            return
        self.mem.setdefault(name, []).append(m)
        self.cache.clear()
        self.luu()


_dx_cache = {"dx": None, "mask": None}

# Mặt nạ chữ "Cấp" (phía trên nút Mua XP), 28×22 điểm, ở x = 244 + dx, y = 886: trượt theo chiều ngang để TỰ DÒ vị trí thanh shop.
# Trận 17/12/2026 cả thanh shop dời sang trái 67 điểm → 2 độ lệch ghi sẵn đều trượt, tool không đọc được shop / vàng / cấp.
_CAP_MAU = np.unpackbits(np.frombuffer(bytes.fromhex("000000000000c0000008007c0d001fe0e003c600007020000f001e06e003f8fe00738fe00638ee00078ef003f8e701718e7ce738e3fe7fcf0f83d8f000000e000000e000000e000000f0000000"), np.uint8))[:22 * 28].reshape(22, 28).astype(bool)
_CAP_DX = (-110, 260)      # khoảng độ lệch dò


def do_dx(img):
    """Tự dò độ lệch ngang của thanh shop theo chữ "Cấp" (~1 ms). None nếu không thấy (shop đang ẩn)."""
    a, b = _CAP_DX
    dai = np.asarray(img.crop((244 + a, 886, 244 + b + 28, 908)).convert("RGB")).min(2) > 120
    o = np.lib.stride_tricks.sliding_window_view(dai, 28, axis=1)          # (22, số vị trí, 28)
    m = _CAP_MAU[:, None, :]
    hop = (o | m).sum((0, 2))
    lech = (o ^ m).sum((0, 2)) / np.maximum(hop, 1)
    i = int(lech.argmin())
    return i + a if lech[i] < 0.25 else None


def find_shop_dx(img):
    """Kiểm tra thanh shop có đang mở không (dò chữ 'Cấp'). Cache mặt nạ chữ để chạy <5ms."""
    if _dx_cache["dx"] is not None:
        dx = _dx_cache["dx"]
        m = np.asarray(img.crop((236 + dx, 882, 286 + dx, 912)).convert("RGB")).min(2) > 120
        old = _dx_cache["mask"]
        if m.sum() > 25 and old is not None and old.shape == m.shape:
            u = (m | old).sum()
            if u and (m ^ old).sum() / u < 0.12:
                return dx
    dx = do_dx(img)
    if dx is not None:
        _dx_cache["dx"] = dx
        _dx_cache["mask"] = np.asarray(img.crop((236 + dx, 882, 286 + dx, 912)).convert("RGB")).min(2) > 120
        _dx_cache["tung_thay"] = True
        return dx
    # Không thấy chữ "Cấp" = shop đang ẩn (đi chợ, chọn lõi, đang tải…). Cách cũ (đọc chữ bằng tesseract ở 3 độ lệch) mất
    # 0,3–1 giây MỖI LẦN và chạy ở mọi khung hình → máy quét đứng 1–5 giây mỗi khi shop ẩn (19/12/2026, người chơi: "tool quét chậm").
    # Dò nhanh ở trên đúng với cả 1.374 ảnh đã lưu (12–19/12), nên cách cũ chỉ còn là dự phòng: máy này CHƯA TỪNG dò nhanh
    # được lần nào (đổi độ phân giải / giao diện mới) thì mới thử, và 20 giây mới thử 1 lần.
    _dx_cache["dx"] = None
    _dx_cache["mask"] = None
    if _dx_cache.get("tung_thay") or time.time() - _dx_cache.get("ocr_luc", 0.0) < 20:
        return None
    _dx_cache["ocr_luc"] = time.time()
    for dx in SHIFTS:
        im, peak = prep(img, (236 + dx, 882, 286 + dx, 912))
        if peak < 110:
            continue
        if re.search(r"C.{0,3}p", ocr(im, 7, "vie")):
            _dx_cache["dx"] = dx
            _dx_cache["mask"] = np.asarray(img.crop((236 + dx, 882, 286 + dx, 912)).convert("RGB")).min(2) > 120
            return dx
    _dx_cache["dx"] = None
    _dx_cache["mask"] = None
    return None


def read_shop(img, deck, roster):
    """Trả về (dx, [tên 5 ô shop]) hoặc (None, None) nếu shop đang ẩn."""
    dx = find_shop_dx(img)
    if dx is None:
        return None, None
    masks = [slot_mask(img, x, dx) for x in SHOP_X]
    names = [deck.match_mask(m) for m in masks]
    # Chỉ chạy OCR cho ô chưa nhận diện được
    unknown = [i for i, n in enumerate(names) if n is None]
    if unknown:
        def read_one(i):
            x = SHOP_X[i]
            im, peak = prep(img, (x + dx, 1045, x + dx + 145, 1073))
            if peak < 130:
                return ""
            txt = ocr(im, 7, "eng_fast") or ocr(im, 7, "vie")
            txt = re.sub(r"[^A-Za-z0-9'. &\-]", "", txt).strip()
            if not txt:
                return None
            hit = difflib.get_close_matches(txt, roster, 1, 0.62)
            return hit[0] if hit else None

        with ThreadPoolExecutor(min(5, len(unknown))) as ex:
            for i, got in zip(unknown, ex.map(read_one, unknown)):
                names[i] = got
                if got:
                    deck.learn(got, masks[i], roster)
    return dx, names


def can_roll_augments(img):
    out = []
    for c in AUG_CENTERS:
        px = [img.getpixel((c - 40 + i, 862 + 4 * j)) for i in range(0, 80, 4) for j in range(4)]
        r = sum(p[0] for p in px) / len(px)
        b = sum(p[2] for p in px) / len(px)
        out.append(r > b * 1.45 and r > 50)
    return out


# Mặt nạ chữ "Chọn Một" (tiêu đề màn hình chọn Lõi), 34×159 điểm ở (880, 190). So mặt nạ ≈ 3 ms, thay cho đọc chữ (0,3–1 giây).
# Đo trên 1.376 ảnh đã lưu (12–19/12/2026): 24 ảnh có tiêu đề lệch ≤ 0,04; 673 ảnh vùng này sáng mà không phải tiêu đề lệch ≥ 0,65.
# Trước đó cứ vùng này có điểm sáng (một nửa số ảnh: sân đấu, hiệu ứng) là gọi đọc chữ → mỗi 1,2 giây máy quét khựng 0,3–1 giây.
_TD_BOX = (880, 190, 1039, 224)
_TD_MAU = np.unpackbits(np.frombuffer(bytes.fromhex("003f80380000000000000000000000000000000003ffe3f00000000000000001fc000fe0018000001fffc3e00000000000000003fc003f80070000007fff87c00000000000000007f8007f001f000001fc0f07800000000000000007f801fe007f000407e0060f00000000000000000ff003fc008300180f80041e00000000000000001ff007f8020000703f00083c3c000fc0010f00003fe01ff001f801e07c000079fe007fe01e7f80007fe03be00ffc07fff80000fffc01ffe0ffff0000e7c0f7c03ffc0fffe00001fffc07efe0ffff0001cf81cf80f9fc3fffc00003f0f81f07e1fc3e00039f879f03e0fc1e0f800007c1f07c07c1f07c00071f0f3e0f80f83c1f00000f81e0f80f83e0f8000e3f3c7c1f01f0783e00001e03c1e00f8780f0001c3e78f83c01f0f07c00003c0783c01f0f01e000387ee1f07803e1e0fc0000780f0f803e1e03c000707fc3e0f007c3c1f80000f01e1f007c3c078000e0ff07c3e00f8783f00001e03c1e00f8780f0001c0fe0f83c01f0f03f00003c0783e01f0f01e000381f81f07c03e1e07f0018780f07c03c1e03c000701f03e0f80f83c07f0070f01e0fc0f83c078000e03e07c1f81f0780ff03e1f03c0f83e0780f0001e0380f81f07c0f80ffff83e07c1fdfc1f83f0007c0701f03fbf81ff0fffe0fc1f81fff03f07e000f80c07e03ffe03fe07ff81f83f01ff807e0fc003f8080fe03ff003f801f8000000007c0000000000000000000f8003c000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000c000000000000000000018000000000000000003c00000000000000000007800000000000000000f80000000000000000001f000000000000000001f00000000000000000003e000000000000000001c00000000000000000003800000"), np.uint8))[:34 * 159].reshape(34, 159).astype(bool)
_TD_LE = 4          # tiêu đề xê dịch tối đa chừng này điểm
_aug_nho = {"mat": None, "the": None}


def co_tieu_de_chon(img):
    """Đang ở màn hình chọn Lõi (có chữ "Chọn Một" trên đầu)?"""
    x0, y0, x1, y1 = _TD_BOX
    r = np.asarray(img.crop((x0 - _TD_LE, y0 - _TD_LE, x1 + _TD_LE, y1 + _TD_LE)).convert("RGB")).min(2) > 150
    if r.sum() < _TD_MAU.sum() * 0.5:
        return False
    o = np.lib.stride_tricks.sliding_window_view(r, _TD_MAU.shape)
    lech = (o ^ _TD_MAU).sum((2, 3)) / np.maximum((o | _TD_MAU).sum((2, 3)), 1)
    return float(lech.min()) < 0.25


def read_augments(img):
    """Đọc 3 thẻ Lõi nếu đang ở màn hình 'Chọn Một'. Trả về list 3 dict hoặc None."""
    if not co_tieu_de_chon(img):
        return None
    # 3 thẻ chưa đổi (mặt nạ dòng tên giống lần trước) → dùng lại chữ đã đọc, chỉ xem lại nút đổi lõi.
    # Trước đó màn hình lõi còn mở là 0,5 giây lại đọc chữ cả 6 ô một lần.
    mat = [np.asarray(img.crop((c - 132, 530, c + 132, 564)).convert("RGB")).min(2) > 150 for c in AUG_CENTERS]
    cu = _aug_nho["mat"]
    giong = cu is not None and all((a ^ b).sum() <= 0.06 * max(1, (a | b).sum()) for a, b in zip(mat, cu))
    if giong and _aug_nho["the"]:
        cards = [dict(c) for c in _aug_nho["the"]]
    else:
        def doc(viec):
            idx, loai = viec
            c = AUG_CENTERS[idx]
            if loai == "name":
                return ocr(prep(img, (c - 132, 530, c + 132, 564))[0], 7, "vie").strip()
            return re.sub(r"\s+", " ", ocr(prep(img, (c - 134, 574, c + 134, 722))[0], 6, "vie")).strip()

        viec = [(i, k) for i in (0, 1, 2) for k in ("name", "desc")]
        with ThreadPoolExecutor(6) as ex:           # 6 ô đọc cùng lúc (trước: 3 luồng, mỗi luồng đọc 2 ô nối nhau)
            kq = dict(zip(viec, ex.map(doc, viec)))
        cards = [{"idx": i, "name": kq[(i, "name")], "desc": kq[(i, "desc")]} for i in (0, 1, 2)]
        if all(len(c["name"]) >= 2 for c in cards):       # có thẻ chưa đọc ra tên (đang hiện dần) thì lần sau đọc lại
            _aug_nho["mat"], _aug_nho["the"] = mat, [dict(c) for c in cards]
        else:
            _aug_nho["mat"] = _aug_nho["the"] = None
    rolls = can_roll_augments(img)
    for c, r in zip(cards, rolls):
        c["can_roll"] = r
    return cards


# ===== Màn hình "Chọn Một" ở DƯỚI đáy (lò rèn, tạo tác, đồ ánh sáng, ấn...): 2–6 thẻ thay chỗ shop =====
# Thẻ cách nhau 240 điểm, đối xứng quanh x=960: tâm thẻ = 960 + k·120 với k = −(n−1), −(n−3), …, n−1.
# Biểu tượng đồ ở y 900–960 (nhiều màu, độ lệch sáng > 40), giữa các thẻ là nền phẳng (< 36). Tên đồ ở y 975–1005.
CHON_K = range(-6, 7)


def _tam_chon(img):
    """Các tâm thẻ (x) nếu đang có màn hình Chọn Một dưới đáy, không thì None."""
    g = np.asarray(img.crop((0, 900, 1920, 960)).convert("L")).astype(np.float32)
    lech = {k: float(g[:, 960 + k * 120 - 28:960 + k * 120 + 28].std()) for k in CHON_K}
    co = [k for k in CHON_K if lech[k] > 40]
    if not co:
        return None
    n = len(co)
    if not 2 <= n <= 6 or co != list(range(-(n - 1), n, 2)):
        return None
    if any(lech[k] >= 36 for k in CHON_K if k not in co):
        return None
    tam = [960 + k * 120 for k in co]
    # Thân thẻ màu nâu (đo ở 17 màn hình thật: r≈41–53, b≈16–30). Màn hình chờ vào trận cũng có thẻ xếp hàng nhưng màu xanh tím → loại
    a = np.asarray(img.crop((0, 1015, 1920, 1040)).convert("RGB")).astype(np.int16)
    for c in tam:
        r, _, b = a[:, c - 90:c + 90].reshape(-1, 3).mean(0)
        if not (r > b + 10 and b < 45):
            return None
    return tam


def read_item_choice(img):
    """Đọc tên các thẻ ở màn hình Chọn Một dưới đáy → [{"idx", "x", "name"}] hoặc None."""
    tam = _tam_chon(img)
    if not tam:
        return None

    # Dòng tên thường ở y≈990 nhưng có lúc cả bảng thấp hơn ~16 điểm (đang trượt lên) → dò dòng chữ sáng ở y 965–1030
    a = np.asarray(img.crop((0, 965, 1920, 1030)).convert("RGB")).min(2) > 150
    ys = []
    for c in tam:
        hang = a[:, c - 95:c + 95].sum(1) >= 3
        y = 0
        while y < len(hang):                    # lấy DẢI CHỮ ĐẦU TIÊN (bên dưới có thể còn dòng "Bậc" của đồ có huy hiệu)
            if hang[y]:
                y0 = y
                while y < len(hang) and hang[y]:
                    y += 1
                if y - y0 >= 6:
                    ys.append(965 + (y0 + y - 1) // 2)
                    break
            y += 1
    yc = int(np.median(ys)) if ys else 990

    def doc(c):
        im, pk = prep(img, (c - 108, yc - 15, c + 108, yc + 15))
        return re.sub(r"[|¡!:;]+", " ", ocr(im, 7, "vie")).strip() if pk > 120 else ""

    with ThreadPoolExecutor(min(6, len(tam))) as ex:
        ten = list(ex.map(doc, tam))
    return [{"idx": i, "x": c, "name": t} for i, (c, t) in enumerate(zip(tam, ten))]


def rank_item_choice(cards, diem):
    """Ghép tên đọc được với bảng điểm trang web gửi ({tên VN: [điểm, tướng, lý do]}) → mỗi thẻ thêm "ten", "diem", "u", "ly"."""
    keys = {_norm(k): k for k in diem}
    for c in cards:
        nm = _norm(c["name"])
        best, k = 0.0, None
        for kn, ko in keys.items():
            r = difflib.SequenceMatcher(None, nm, kn).ratio()
            if r > best:
                best, k = r, ko
        if k and best >= 0.72:
            d = diem[k]
            c.update(ten=k, diem=float(d[0]), u=d[1] or "", ly=d[2] if len(d) > 2 else "")
    return cards


def _norm(s):
    s = (s or "").replace("đ", "d").replace("Đ", "D")
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9+ ]", "", s.lower())).strip()


def rank_augments(cards, aug_ctx):
    """Chấm điểm 3 thẻ Lõi dựa trên dữ liệu MetaTFT + bài đang chọn từ HTML gửi sang."""
    tiers = {"S": 10.0, "A": 7.5, "B": 5.0, "C": 2.5, "D": 0.5}
    ctx = aug_ctx or {}
    db = ctx.get("db") or []                      # [{en, vi, tier, types}]
    rec = set(ctx.get("rec") or [])               # tên EN lõi trấn phái cho bài này
    rec_why = ctx.get("rec_why") or {}            # {en: "lý do ngắn"}
    traits = [t.lower() for t in ctx.get("traits") or []]
    my_spec = set(ctx.get("my_spec") or [])       # lõi đặc thù đúng tộc của bài
    avoid = set(ctx.get("avoid") or [])           # lõi sai bài / sai tộc / tướng khác
    all_traits = [t.lower() for t in ctx.get("all_traits") or []]
    loi_map = ctx.get("loi") or {}               # lõi QUYẾT ĐỊNH bài (chỉ hợp 1–2 bài)
    loi_nhe = ctx.get("loi_nhe") or {}           # lõi hợp nhiều bài (không quyết định bài)
    has_branch = bool(ctx.get("branch"))
    comp_name = ctx.get("comp_name") or ""
    pri = ctx.get("pri") or ["Econ", "Items", "Combat"]
    stage = ctx.get("stage", 0)                   # 0..7 (row)
    # Lượt chọn lõi: 1 = vòng 2-1 · 2 = vòng 3-2 · 3 = vòng 4-2 (web gửi; không có thì đoán theo cấp)
    pick = int(ctx.get("pick") or 0) or (1 if stage <= 1 else 2 if stage <= 3 else 3)
    chosen = ctx.get("chosen") or []              # [{en, types}] lõi đã chọn trong trận
    n_econ = sum(1 for a in chosen if "Econ" in (a.get("types") or []))
    n_combat = sum(1 for a in chosen if "Combat" in (a.get("types") or []))
    n_items = sum(1 for a in chosen if "Items" in (a.get("types") or []))
    da_co = {a.get("en") for a in chosen}
    do = ctx.get("items") or {}                   # {xong: số đồ đã ghép, manh: số mảnh lẻ}
    du_do = int(do.get("xong") or 0) + int(do.get("manh") or 0) // 2   # số món hoàn chỉnh có thể có
    kieu = ctx.get("kieu") or ""                  # reroll | fast9 | chuan
    by_stage = ctx.get("by_stage") or {}          # {en: "SA-"}: bậc của lõi ở lượt 2-1 / 3-2 / 4-2 (TFTAcademy), "-" = không xếp
    fit = ctx.get("fit") or {}                    # {en: [điểm cộng, lý do]}: lõi hợp BÀI ĐANG CHƠI theo TFT Flow / TFTAcademy / Blitz / MetaTFT
    setup = ctx.get("setup") or []                # loại lõi bài nên lấy ở lượt 1, 2, 3 (TFT Flow): Econ / Item / Combat / Emblem
    ten_lan = {1: "2-1", 2: "3-2", 3: "4-2"}[pick]

    vi_map = {_norm(a["vi"]): a for a in db if a.get("vi")}
    en_map = {_norm(a["en"]): a for a in db if a.get("en")}
    all_vi = list(vi_map.keys())
    all_en = list(en_map.keys())

    places = ("TRÁI", "GIỮA", "PHẢI")
    scored = []
    for c in cards:
        nm = _norm(c["name"])
        desc = c["desc"].lower()
        hit = vi_map.get(nm) or en_map.get(nm)
        if not hit and nm:
            m = difflib.get_close_matches(nm, all_vi, 1, 0.65)
            if m:
                hit = vi_map[m[0]]
            else:
                m2 = difflib.get_close_matches(nm, all_en, 1, 0.68)
                if m2:
                    hit = en_map[m2[0]]

        s, why = 4.0, []
        tier = "?"
        types = []
        en_name = c["name"]
        is_bad = False
        if hit:
            tier = hit["tier"]
            types = hit.get("types") or []
            en_name = hit["en"]
            s = tiers.get(tier, 4.0)
            # Bậc theo GIAI ĐOẠN: cùng 1 lõi nhưng 2-1 / 3-2 / 4-2 mạnh yếu khác nhau → ưu tiên bậc của đúng lượt này
            gd = by_stage.get(en_name) or ""
            tier_gd = gd[pick - 1] if len(gd) == 3 and gd[pick - 1] in tiers else ""
            if tier_gd:
                s = tiers[tier_gd]
                why.append(f"bậc {tier_gd} ở {ten_lan}" + (f" (chung {tier})" if tier_gd != tier else ""))
            else:
                why.append(f"bậc {tier}")
            en_low = en_name.lower()
            is_my_trait = (en_name in my_spec) or any(en_low.startswith(t + " ") for t in traits)
            is_other_trait = any(en_low.startswith(t + " ") for t in all_traits) and not is_my_trait
            if has_branch:
                if en_name in rec:
                    raw_note = rec_why.get(en_name) or ""
                    is_core = raw_note.startswith("★")
                    s += 3.8 if is_core else 1.2
                    if is_core:
                        s = max(s, 9.0)   # lõi mở bài của bài đang chơi: không bị báo ĐỔI chỉ vì bậc thống kê thấp
                    if raw_note.startswith("★★"):
                        # Ấn tộc của bài mà mốc tộc đó CHƯA bật (trang tính, anMoc trong live.js): bật mốc ngay → hơn lõi chiến đấu
                        # thường bậc A (7.5 + 3.2 ở 4-2). Mức +2.5 do AI đặt (19/12/2026), guide không ghi.
                        s += 2.5
                    note = raw_note.lstrip("★ ").strip() or "hợp bài này"
                    tag = "trấn phái" if is_core else "hợp bài"
                    why.append(f"{tag}: {note}" if len(note) <= 46 else f"{tag} này")
                elif en_name in avoid or is_other_trait or (types == ["Traits"] and not is_my_trait):
                    s -= 6.5
                    is_bad = True
                    why.append("sai bài / sai tộc — ĐỔI NGAY")
                elif is_my_trait:
                    s += 2.6
                    why.append("đúng tộc/hệ của bài")
            elif en_name in loi_map:
                s = max(s + 3.5, 8.5)     # lõi mở bài: luôn đủ điểm để được CHỌN nếu không có lõi nào tốt hơn hẳn
                why.append(loi_map[en_name])
            elif en_name in loi_nhe:
                s += 1.0
                why.append(loi_nhe[en_name])
            elif en_name in avoid or is_other_trait or (types == ["Traits"] and not is_my_trait):
                s -= 6.5
                is_bad = True
                why.append("không thuộc các bài của bạn — ĐỔI NGAY")

            if not is_bad:
                la_econ, la_items, la_combat = "Econ" in types, "Items" in types, "Combat" in types
                la_core = has_branch and en_name in rec and (rec_why.get(en_name) or "").startswith("★")

                # (0) Hợp BÀI theo số liệu các trang (lõi là "điều kiện" của bài, lõi guide khuyên, đội hình hàng đầu của lõi)
                if has_branch and en_name in fit and en_name not in rec:
                    try:
                        s += float(fit[en_name][0])
                        why.append(str(fit[en_name][1]))
                    except (TypeError, ValueError, IndexError):
                        pass
                # Loại lõi bài này nên lấy ở đúng lượt này (TFT Flow)
                want = setup[pick - 1] if len(setup) == 3 else ""
                khop = {"Econ": la_econ, "Item": la_items, "Combat": la_combat, "Emblem": "Traits" in types}.get(want, False)
                if has_branch and want and khop and not (want == "Econ" and n_econ >= 2):
                    s += 1.0
                    why.append(f"{ten_lan}: bài này nên lấy lõi " + {"Econ": "kinh tế", "Item": "trang bị", "Combat": "chiến đấu", "Emblem": "Ấn tộc"}[want])

                # (1) Hợp bài: loại lõi theo thứ tự ưu tiên của bài
                if has_branch and pri and types:
                    if pri[0] in types:
                        s += 1.4
                    elif len(pri) > 1 and pri[1] in types:
                        s += 0.7

                # (2) Giai đoạn: 2-1 lấy kinh tế / đồ (sinh lời cả trận) → 4-2 lấy chiến đấu (hết kịp sinh lời)
                if pick == 1:
                    if la_econ:
                        s += 1.0
                        why.append("2-1: kinh tế sinh lời cả trận")
                    elif la_items:
                        s += 0.6
                        why.append("2-1: thêm đồ giữ máu")
                elif pick == 2:
                    if la_econ and n_econ == 0:
                        s += 0.6
                        why.append("3-2: kinh tế vẫn kịp sinh lời")
                    elif la_items:
                        s += 0.6
                        why.append("3-2: thêm đồ giữ máu")
                else:
                    if la_combat:
                        s += 1.2
                        why.append("4-2: cần sức mạnh ngay")
                    elif types == ["Econ"] and not la_core:
                        s -= 2.0
                        why.append("4-2: lõi kinh tế hết kịp sinh lời")

                # (3) Cân bằng: không chọn quá nhiều lõi cùng loại
                if la_econ and not la_combat and not la_core:
                    if n_econ >= 2:
                        s -= 3.5
                        why.append("đã có 2 lõi kinh tế → cần chiến đấu / đồ")
                    elif n_econ == 1 and pick >= 2:
                        s -= 1.2
                        why.append("đã có 1 lõi kinh tế")
                if la_combat and pick == 3 and n_combat == 0 and chosen:
                    s += 1.0
                    why.append("chưa có lõi chiến đấu nào")
                if pick == 2 and n_combat >= 1 and n_econ == 0 and n_items == 0 and (la_econ or la_items) and kieu in ("fast9", "reroll"):
                    s += 0.6
                    why.append("lõi đầu đã là chiến đấu → lượt này lấy kinh tế / đồ")
                if la_combat and not la_econ and not la_items and n_combat >= 2 and pick == 3 and kieu == "fast9" and n_econ == 0:
                    why.append("lưu ý: đã 2 lõi chiến đấu, bài này cần tiền lên Cấp 9")

                # (4) Đồ đang có: đủ đồ rồi thì lõi trang bị mất giá trị
                if la_items and "Traits" not in types and not la_core:
                    if du_do >= 8:
                        s -= 4.0
                        why.append(f"đã có ~{du_do} món — đủ đồ cả đội, không cần lõi trang bị")
                    elif du_do >= 6:
                        s -= 2.5
                        why.append(f"đã có ~{du_do} món — đủ cho chủ lực + chống chịu")
                    elif du_do >= 4 and pick == 3:
                        s -= 1.0
                        why.append(f"đã có ~{du_do} món")

                # (5) Kiểu bài
                if kieu == "reroll" and pick <= 2 and la_econ and re.search(r"roll|reroll|shop|gold|interest", en_name.lower()):
                    s += 0.5
        else:
            # Dự phòng chấm điểm theo mô tả tiếng Việt nếu chưa khớp tên
            if re.search(r"\d+\s*vàng|lãi|xp|đổi lại miễn phí", desc):
                s += 2.0; why.append("kinh tế")
            if re.search(r"trang bị|mảnh|gói|túi đồ|lò rèn", desc):
                s += 2.0; why.append("cho đồ")
            if re.search(r"sát thương|tốc độ đánh|máu|giáp|kháng phép|lá chắn", desc):
                s += 1.5; why.append("chiến đấu")

        scored.append({
            "idx": c["idx"],
            "place": places[c["idx"]],
            "name": hit["vi"] if hit else c["name"],
            "en": en_name,
            "tier": tier,
            "types": types,
            "score": round(s, 1),
            "why": why,
            "bad": is_bad,
            "can_roll": c["can_roll"],
        })

    ranked = sorted(scored, key=lambda x: -x["score"])
    best_idx = ranked[0]["idx"]
    for item in scored:
        if item["bad"]:
            item["action"] = "ĐỔI" if item["can_roll"] else "TRÁNH"
        elif item["idx"] == best_idx and item["score"] >= 6.5:
            item["action"] = "CHỌN"
        elif item["can_roll"] and (item["score"] < 6.5 or (item["idx"] != best_idx and item["score"] <= ranked[0]["score"] - 2.0)):
            item["action"] = "ĐỔI"
        else:
            item["action"] = "GIỮ"
    adv_early = ctx.get("adv_early") or (
        f"{comp_name + ': ' if comp_name else ''}Lõi 2-1 / 3-2 ưu tiên Kinh tế hoặc Trang bị để lên cấp đủ tiền roll."
        if has_branch else
        "Chưa chốt bài (2-1): ưu tiên lõi mở bài (When to play) của 1 trong các bài rồi bấm chọn bài đó trên web! ĐỔI NGAY lõi tộc khác."
    )
    adv_late = ctx.get("adv_late") or (
        f"{comp_name + ': ' if comp_name else ''}Lõi 4-2 ưu tiên Chiến đấu hoặc Trang bị để thắng giao tranh."
    )
    return {
        "cards": scored,
        "best": best_idx,
        "advice": adv_early if pick <= 2 else adv_late,
        "pick": pick,
    }

# ===== Đọc SỐ VÀNG và SỐ MÁU trên màn hình (không dùng tesseract: so mẫu chữ số, ~1 ms) =====
# Mẫu 10×14 của từng chữ số, học từ 2.281 chữ số trong ảnh chụp 14 trận (1920×1080). Vàng và máu dùng chung 1 phông.
SO_W, SO_H = 10, 14
_SO_HEX = [
    ("1", "0e0783e1b80e0380e0380e0380e0380e03c"),
    ("0", "0c0fc63986c1b06c1f07c1b866198c3f030"),
    ("2", "0c1fce3b06e1b860300c06030180c07fffe"),
    ("5", "3fdff60180601f07f81f00c0340f877f878"),
    ("3", "7fdfe0181c0e0301f01e01c0340f877f878"),
    ("9", "1e0fe61f03c0f03c0d837fc730181c0e0f0"),
    ("4", "0703c0f06c130cc2318cc33ffffc0c0301c"),
    ("6", "07038180c0601987fb86c1f03e09867f030"),
    ("8", "0c0fc619866198c3e0fc61b07c1f867f070"),
    ("7", "fffff018060300c060180c0301c060180e0"),
    ("0", "0e0fe61d83c0f03c0f03c0f8360de63f838"),
    ("9", "1c0fc63b06c1b07c19867f846030180c0e0"),
]
_SO_MAU = [(ch, np.array([c == "1" for c in bin(int(hx, 16))[2:].zfill(SO_W * SO_H)], dtype=bool).reshape(SO_H, SO_W)) for ch, hx in _SO_HEX]
GOLD_BOX = (909, 884, 969, 914)     # + dx (cùng độ lệch với thanh shop): ngay bên phải biểu tượng đồng vàng
HP_X = (1788, 1830)                 # cột chứa số máu TO của chính mình trong bảng xếp hạng bên phải


def _tach_so(img, box, th=185, cao=(9, 18)):
    """Tách từng chữ số sáng trong hộp → list mặt nạ SO_H×SO_W. [] nếu không giống 1 dòng số (cao sai cỡ chữ)."""
    a = np.asarray(img.crop(box).convert("RGB")).min(2) > th
    ys = np.where(a.any(1))[0]
    if len(ys) == 0:
        return []
    a = a[ys.min():ys.max() + 1]
    if not cao[0] <= a.shape[0] <= cao[1]:
        return []
    cols = a.any(0)
    out, x = [], 0
    while x < len(cols):
        if not cols[x]:
            x += 1
            continue
        x0 = x
        while x < len(cols) and cols[x]:
            x += 1
        g = a[:, x0:x]
        if g.sum() < 8:
            continue
        h, w = g.shape
        cw = max(w, int(round(h * 0.62)))       # đệm ngang để số "1" không bị kéo giãn
        c = np.zeros((h, cw), bool)
        o = (cw - w) // 2
        c[:, o:o + w] = g
        out.append(np.asarray(Image.fromarray((c * 255).astype("uint8")).resize((SO_W, SO_H), Image.BILINEAR)) > 110)
    return out


def doc_so(img, box, toi_da=3, cao=(9, 18)):
    """Đọc 1 số nguyên (1–3 chữ số) trong hộp. None nếu không chắc."""
    gs = _tach_so(img, box, cao=cao)
    if not gs or len(gs) > toi_da:
        return None
    s = ""
    for g in gs:
        best, ch = 0.0, ""
        for c, t in _SO_MAU:
            u = (g | t).sum()
            iou = (g & t).sum() / u if u else 0.0
            if iou > best:
                best, ch = iou, c
        if best < 0.62:
            return None
        s += ch
    return int(s)


def chu_di_cho(cho, gd):
    """Bảng chữ ở vòng đi chợ (x-4), từ dữ liệu trang gửi (aug.cho, items.js diChoGui): đồ nên lấy theo thứ tự + tướng đáng lấy.
    Giai đoạn 2–4 chợ bày mảnh, từ giai đoạn 5 bày đồ hoàn chỉnh. None nếu không có gì để gợi ý."""
    if not isinstance(cho, dict):
        return None
    do = []
    if gd >= 5 and cho.get("mon"):
        do = [f"{i}. {m[0]} → {m[1]}" for i, m in enumerate(cho["mon"][:3], 1)]
    else:
        for i, m in enumerate((cho.get("manh") or [])[:3], 1):
            do.append(f"{i}. {m[0]}" + (f" → {'ghép ngay ' if m[2] else ''}{m[1]}" if m[1] else ""))
    tuong = ", ".join((cho.get("tuong") or [])[:3])
    if not do and not tuong:
        return None
    if tuong and cho.get("truoc"):
        return "\n".join([f"ĐI CHỢ: lấy TƯỚNG trước: {tuong}", "Không có thì lấy đồ:"] + do)
    return "\n".join(["ĐI CHỢ: lấy ĐỒ trước"] + do + ([f"Cùng món thì chọn: {tuong}"] if tuong else []))


def uu_tien_mua(the, vang, diem, nhac=()):
    """Shop có nhiều tướng nên mua mà không đủ vàng: xếp thứ tự mua.
    the = [(ô, tên, giá)] các thẻ đáng mua và đủ tiền mua riêng lẻ · diem = {tên: [số bản đang cầm, điểm bản 1, 2, 3]} (trang tính, early.js).
    Trả về ({ô: số thứ tự}, {ô nên mua}). Đủ vàng mua hết (hoặc chỉ 1 thẻ) → ({}, set()): khoanh như thường."""
    if len(the) < 2 or (vang is not None and sum(c for _, _, c in the) <= vang):
        return {}, set()

    def gia_tri(ten, lan):              # điểm khi mua bản thứ `lan` (1, 2, 3) của cùng một tướng trong shop này
        if ten in nhac:
            return 2.0 if lan == 1 else 0.0
        d = diem.get(ten)
        return float(d[min(lan, 3)] or 0) if d and len(d) >= 4 else (0.2 if lan == 1 else 0.05)

    def cham(nhom):
        dem, tong = {}, 0.0
        for _, ten, _ in nhom:
            dem[ten] = dem.get(ten, 0) + 1
            tong += gia_tri(ten, dem[ten])
        return tong

    if vang is None:
        chon = list(the)                # chưa đọc được vàng: đánh số hết theo điểm
    else:
        chon, hon = [], (-1.0, 0)
        for m in range(1, 1 << len(the)):
            nhom = [t for i, t in enumerate(the) if m >> i & 1]
            gia = sum(c for _, _, c in nhom)
            if gia <= vang and (cham(nhom), -gia) > hon:
                chon, hon = nhom, (cham(nhom), -gia)

    def xep(ds, dem):
        ds, kq = list(ds), []
        while ds:
            t = max(ds, key=lambda t: (gia_tri(t[1], dem.get(t[1], 0) + 1), -t[2], -t[0]))
            dem[t[1]] = dem.get(t[1], 0) + 1
            ds.remove(t)
            kq.append(t)
        return kq

    dem = {}
    thu_tu = xep(chon, dem) + xep([t for t in the if t not in chon], dem)
    return {t[0]: i + 1 for i, t in enumerate(thu_tu)}, {t[0] for t in chon}


def read_gold(img, dx):
    """Số vàng đang có (cạnh biểu tượng đồng vàng, phía trên shop). Chỉ đọc được khi shop đang mở."""
    if dx is None:
        return None
    x0, y0, x1, y1 = GOLD_BOX
    v = doc_so(img, (x0 + dx, y0, x1 + dx, y1))
    return v if v is not None and 0 <= v <= 999 else None


def _cung_vang(rgb, x0):
    """Các đoạn cung VÀNG (vòng quanh ảnh đại diện của CHÍNH MÌNH) cắt qua cột x0..x0+5: [(y đầu, y cuối)]."""
    s = rgb[:, x0:x0 + 6]
    yl = (s[:, :, 0] > 170) & (s[:, :, 1] > 130) & (s[:, :, 2] < 120) & (s[:, :, 0] - s[:, :, 2] > 80)
    rows = yl.sum(1) >= 2
    runs, y, n = [], 0, len(rows)
    while y < n:
        if rows[y]:
            y0 = y
            while y < n and (rows[y] or (y + 1 < n and rows[y + 1])):
                y += 1
            if 6 <= y - y0 <= 30:
                runs.append((150 + y0, 150 + y))
        else:
            y += 1
    return runs


def find_my_rows(img):
    """Các tọa độ y có thể là GIỮA hàng của chính mình trong bảng xếp hạng bên phải (chắc nhất đứng trước).
    Nhận ra nhờ vòng VÀNG quanh ảnh đại diện (người khác vòng đỏ). Lúc đang đánh vòng này phát sáng nên dày hơn."""
    rgb = np.asarray(img.crop((1832, 150, 1850, 800)).convert("RGB")).astype(np.int16)
    r32, r38, r44 = _cung_vang(rgb, 0), _cung_vang(rgb, 6), _cung_vang(rgb, 12)
    ung = []
    # Cách 1: thấy cả cung trên lẫn cung dưới ở cột ngoài cùng → tâm vòng = điểm giữa
    for i, (t0, _) in enumerate(r44):
        for _, b1 in r44[i + 1:]:
            if 52 <= b1 - t0 <= 86:
                ung.append((t0 + b1) // 2)
    # Cách 2: chỉ thấy 1 cung (cung kia bị che) → suy từ hướng nghiêng của cung
    for y, y1 in r38:
        if y1 - y > 16:
            continue
        gan = [t for t, t1 in r32 if abs(t - y) <= 12 and t1 - t <= 16]
        if gan:
            ung.append(y - 15 if y > gan[0] else y + 27)    # cung dưới đi xuống khi sang phải; cung trên đi lên
    ra = []
    for c in ung:
        if all(abs(c - k) > 4 for k in ra):
            ra.append(c)
    return ra


def find_my_frame(img):
    """GIỮA hàng của mình, nhận ra nhờ khung vàng 6 cạnh quanh số máu (chỉ hàng của mình có): 2 vạch vàng ngang cách nhau 34 điểm,
    trong khung nền tối. Không phụ thuộc lượng máu: còn 7 máu thì vòng vàng quanh ảnh chỉ còn 1 mẩu, cách cũ không thấy
    (17/12/2026, trận Smeech: máu thật 7 mà tool giữ số 19 từ 6-3 tới hết trận)."""
    a = np.asarray(img.crop((1800, 150, 1828, 800)).convert("RGB")).astype(np.int16).mean(1)
    vang = np.abs(a - (145, 120, 70)).max(1) < 16
    toi = a.max(1) < 60
    for y in np.where(vang[:-36] & vang[1:-35] & vang[34:-2] & vang[35:-1])[0]:
        if toi[y + 3:y + 10].all() and toi[y + 27:y + 32].all():
            return int(150 + y + 18)
    return None


def _co_dau_tru(img, box):
    """Ô máu đang hiện số máu VỪA MẤT ("-19") chứ không phải máu còn lại: có 1 vạch thấp nằm bên trái các chữ số."""
    a = np.asarray(img.crop(box).convert("RGB")).min(2) > 150
    cot = np.where(a.any(0))[0]
    if len(cot) == 0:
        return False
    x = cot[0]
    while x < a.shape[1] and a[:, x].any():
        x += 1
    ys = np.where(a[:, cot[0]:x].any(1))[0]
    return bool(ys.max() - ys.min() + 1 <= 5 and a[:, x:].any())


def read_hp(img):
    """Máu của chính mình (số TO trong bảng xếp hạng). None nếu bảng bị che / không chắc / đang hiện số máu vừa mất."""
    c0 = find_my_frame(img)
    for c in ([c0] if c0 is not None else find_my_rows(img)):
        box = (HP_X[0], c - 11, HP_X[1], c + 11)
        if _co_dau_tru(img, (HP_X[0], c - 11, HP_X[1] + 4, c + 11)):
            continue
        v = doc_so(img, box, cao=(12, 16))
        if v is not None and 0 <= v <= 150:
            return v
    return None



# ===== Vòng (ví dụ 3-2) và cấp của mình =====
VONG_BOX = (736, 4, 880, 32)        # thanh vòng ở giữa mép trên (không lệch theo shop). Vòng 1-x chữ nằm ở x≈830, từ vòng 2 ở x≈771
CAP_CHU = (243, 880, 279, 912)      # + dx: 3 chữ "Cấp" phía trên nút Mua XP (phải thấy đủ 3 chữ mới tin số đứng sau)
CAP_BOX = (280, 880, 311, 912)      # + dx: chữ số ngay sau chữ "Cấp"
CAP_HANG = {1: 0, 2: 0, 3: 1, 4: 1, 5: 2, 6: 3, 7: 4, 8: 5, 9: 6, 10: 7}    # cấp → ô (hàng) trong cây của trang web


def _cum_sang(img, box, th):
    """Các cụm điểm sáng tách nhau theo cột trong hộp: [(x0, x1, y0, y1, mặt nạ cao bằng hộp)]."""
    a = np.asarray(img.crop(box).convert("RGB")).min(2) > th
    cols = a.any(0)
    out, x = [], 0
    while x < len(cols):
        if not cols[x]:
            x += 1
            continue
        x0 = x
        while x < len(cols) and cols[x]:
            x += 1
        g = a[:, x0:x]
        ys = np.where(g.any(1))[0]
        out.append((x0, x - 1, int(ys.min()), int(ys.max()), g))
    return out


def _khop_so(g):
    """Mặt nạ 1 chữ số (đã cắt đúng chiều cao dòng) → (chữ số giống nhất, độ giống 0..1)."""
    h, w = g.shape
    cw = max(w, int(round(h * 0.62)))
    c = np.zeros((h, cw), bool)
    o = (cw - w) // 2
    c[:, o:o + w] = g
    m = np.asarray(Image.fromarray((c * 255).astype("uint8")).resize((SO_W, SO_H), Image.BILINEAR)) > 110
    best, ch = 0.0, ""
    for cc, t in _SO_MAU:
        u = (m | t).sum()
        iou = (m & t).sum() / u if u else 0.0
        if iou > best:
            best, ch = iou, cc
    return ch, best


def read_round(img):
    """Vòng đang chơi, ví dụ (3, 2) cho "3-2". None nếu thanh vòng bị che / mờ (lúc chọn lõi, vòng đi chợ).
    Tìm mẫu <số> <gạch> <số>: chữ số cao 11–15 điểm, gạch nối dẹt nằm giữa. Biểu tượng con tốt bên trái cao hơn nên bị loại."""
    ks = _cum_sang(img, VONG_BOX, 120)
    so = [k for k in ks if 11 <= k[3] - k[2] + 1 <= 15 and k[1] - k[0] + 1 <= 13]
    for g in ks:
        if g[3] - g[2] + 1 > 3 or not 2 <= g[1] - g[0] + 1 <= 7:
            continue                                # không phải dấu gạch nối
        tr = [k for k in so if 0 < g[0] - k[1] <= 8]
        ph = [k for k in so if 0 < k[0] - g[1] <= 8]
        if len(tr) != 1 or len(ph) != 1:
            continue
        y0, y1 = min(tr[0][2], ph[0][2]), max(tr[0][3], ph[0][3])
        ra = []
        for k in (tr[0], ph[0]):
            if k[1] - k[0] + 1 <= 6:
                ra.append(1)                        # số 1 của phông này rộng 5–6 điểm, các số khác rộng từ 8 điểm trở lên
                continue
            ch, diem = _khop_so(k[4][y0:y1 + 1])
            if diem < 0.62:
                return None
            ra.append(int(ch))
        if 1 <= ra[0] <= 9 and 1 <= ra[1] <= 7:
            return ra[0], ra[1]
    return None


def read_level(img, dx):
    """Cấp của mình (số sau chữ "Cấp" phía trên nút Mua XP). None nếu bảng shop bị ẩn. Chỉ đúng với game tiếng Việt."""
    if dx is None:
        return None
    x0, y0, x1, y1 = CAP_CHU
    if len([k for k in _cum_sang(img, (x0 + dx, y0, x1 + dx, y1), 185) if k[4].sum() >= 25]) != 3:
        return None
    x0, y0, x1, y1 = CAP_BOX
    ks = [k for k in _cum_sang(img, (x0 + dx, y0, x1 + dx, y1), 185) if k[4].sum() >= 8]
    if not 1 <= len(ks) <= 2:
        return None
    ya, yb = min(k[2] for k in ks), max(k[3] for k in ks)
    if not 12 <= yb - ya + 1 <= 16:
        return None
    s = ""
    for k in ks:
        ch, diem = _khop_so(k[4][ya:yb + 1])
        if diem < 0.8:
            return None
        s += ch
    v = int(s)
    return v if 1 <= v <= 10 else None


# ===== XP của cấp đang chơi (ví dụ "40/68", ngay bên phải chữ "Cấp 8") =====
# Phông chữ XP nhỏ và mảnh hơn phông vàng / cấp nên dùng mẫu riêng: ảnh xám 11×9 điểm trung bình của từng chữ số,
# gom từ 457 khung của 6 trận (12/2026). Mẫu số (68, 36...) biết trước theo cấp nên dùng để kiểm tra đọc đúng.
XP_BOX = (337, 880, 412, 914)       # + dx
XP_MAX = {2: 2, 3: 6, 4: 10, 5: 20, 6: 36, 7: 60, 8: 68, 9: 68}     # XP cần để lên cấp kế tiếp (đọc từ ảnh trận, 19.1)
_XP_HEX = {
    "0": "001b3da6d0be872900002ecd801e42b287000090b11a201c63d10000a093261a142fd20000cf68261f1c1fc40000cb79121c1e15ca0000c77e101c201dc50000af8b271b1728d4000080ba191e215fcc00002dd57f1d35b18200001b30a2d2bd822300",
    "1": "00609ec4991e100000009a4fa6a1241f0000001820969f1a1a0000001c17a2ac1c1e0000001e2196991e200000001a17a0a41c15000000201d9c9d21150000000d16a09d1a210000001e17a8a211190000001a19969a1c25000000cbcfcbd4c8bb0000",
    "2": "003389b3c4af681a0000b09f482056c8770000722416242784be0000270f2215188ab8000015241e222abc9500001d1a1e179bc83800001e1b1990c5491800001e167cc65021200000167ad2541f131300006fc958201323210000b1d3cdd0cfc3cd00",
    "3": "007ad0c6c8b37e2100001d1a24234fb791000018221a1e236fce0000191d1f121a7cc600001c1d1c2052b27b00002217cecbc89b2200001a1915273badac00001121191d1d48cb000026161c181949c80000894b251f48b0b500003994c2cbac742f00",
    "4": "1d1a1e32cad03e17001e281ca1a5cf3a1d00231c66b16cc5351c001639c44751ce3c1f0028aa782554d1361b006fb32a1757c7361e00c94d1c1e57ca311e00cdd1c7c7d7cdd39800201b172555c43910001d17181a51d0302000121f131a58d62a1600",
    "5": "005ad1d3cad0d166000068c217241b1e25000060ca211f1d1a1600005ec51c1a1b211f00005fd6bcc9aa6a1c000056642d2c60c88c00001c181e171f76c700001c1c1c1d154ed600001c1a1a1a1875cd0000914d292262c48b00002e96bcc8a7601a00",
    "6": "00201e73b7c19e480000239ab13d2c3e8d000051c7361f1b1d2400009da61c1f1b1b1b0000bb8883c5bea13a0000c0cf8c2d2d97c00000c2c0201e1b2bce0000a7b0191d1724b900006dbd1c1b1929ca00002ac394272690c1000016328fc9c0983100",
    "7": "00a9c9dec9c9cdcc00001b1821182795bb00001f2019262ecb7b000018211a186ad13c00001c1b1b1bb29c2200001d1e1842cd671a00001c1e1883c8281b00001b1e19c68b152400001a1a5dcc46261000001a1b94b9170d210000192cbf6d19291300",
    "8": "001b65b0c7c39231000058c4691d35acad000090a726201c49d600008bb51f1c1957cf000043bf692b33a59e00001a66c4cfcea72500006dc2561f2a9cac0000b39215182627cf0000b786181b132ecd000080c052272a90c400001e6cbac2be9c4200",
    "9": "002257b5ceb07c14000066d64c2d45bf7a0000b98c1c19186fc70000d46d1a232543d30000b895151b1a66d0000070c1611a4ac1c700002068adc8bb50ca0000171a2418184ad70000201c1b14187cb5000048681f356cc95000002a76c3c19d3a1900",
}
_XP_MAU = {}


def _xp_chuan(p):
    p = p.astype(float)
    p = p - p.mean()
    n = np.linalg.norm(p)
    return p / n if n else p


def read_xp(img, dx, cap):
    """XP đang có của cấp hiện tại (số trước dấu "/"). None nếu không chắc (mẫu số phải đúng bằng XP_MAX[cap])."""
    if dx is None or cap not in XP_MAX:
        return None
    if not _XP_MAU:
        _XP_MAU.update({ch: _xp_chuan(np.frombuffer(bytes.fromhex(h), np.uint8).reshape(11, 9)) for ch, h in _XP_HEX.items()})
    box = (XP_BOX[0] + dx, XP_BOX[1], XP_BOX[2] + dx, XP_BOX[3])
    ks = _cum_sang(img, box, 120)
    sl = [i for i, k in enumerate(ks) if k[3] - k[2] + 1 == 12 and k[1] - k[0] + 1 <= 6]     # dấu "/" cao hơn chữ số 1 điểm
    so = [k for k in ks if k[3] - k[2] + 1 == 11]
    if len(sl) != 1 or not so:
        return None
    i, y0 = sl[0], min(k[2] for k in so)
    gray = np.asarray(img.crop(box).convert("L"))

    def doc(kk):
        s = ""
        for k in kk:
            if k[3] - k[2] + 1 != 11 or k[1] - k[0] + 1 > 9:
                return None
            p = gray[y0:y0 + 11, k[0]:k[1] + 1]
            c = np.zeros((11, 9))
            o = (9 - p.shape[1]) // 2
            c[:, o:o + p.shape[1]] = p
            c = _xp_chuan(c)
            diem, ch = max((float((c * m).sum()), ch) for ch, m in _XP_MAU.items())
            if diem < 0.9:
                return None
            s += ch
        return s or None

    tu, mau = doc(ks[:i]), doc(ks[i + 1:])
    if tu is None or mau != str(XP_MAX[cap]) or int(tu) >= XP_MAX[cap]:
        return None
    return int(tu)


# Màn hình KẾT THÚC TRẬN (bảng 8 người, nút "CHƠI LẠI" xanh): hàng của mình được tô vàng → đọc ra hạng 1–8
HANG_NUT = (1620, 975, 1800, 1010)  # nút "CHƠI LẠI" (sảnh chờ cũng có nút xanh ở đây nhưng không có hàng vàng)
HANG_Y0, HANG_DY = 111, 86          # tâm hàng 1, khoảng cách giữa 8 hàng
HANG_X = (300, 500)                 # khúc giữa hàng (sau ảnh đại diện, chỗ tên người chơi)
# Trận ĐẤU THƯỜNG: bảng không có ô điểm xếp hạng bên phải nên 8 hàng cao hơn, thanh kéo dài tới x≈1820, hàng của mình chỉ
# phủ vàng MỜ (14/12/2026: trận hạng 7 không ghi được hạng, 1 trận hạng 2 bị đọc thành 3 vì dùng nhầm toạ độ xếp hạng)
HANG_T_Y0, HANG_T_DY = 130, 100.7   # tâm hàng 1, khoảng cách giữa 8 hàng
HANG_T_X = (440, 660)               # khúc sau tên người chơi, trước ảnh tướng
HANG_T_PHAI = (1640, 1760)          # khúc cuối thanh: chỉ kiểu Đấu Thường mới có thanh tối ở đây


def _trung_vi(img, box):
    return np.median(np.asarray(img.crop(box).convert("RGB")).reshape(-1, 3), axis=0)


def read_hang(img):
    """Hạng cuối trận (1–8) đọc từ màn hình kết thúc trận; không phải màn hình đó → None."""
    r, g, b = _trung_vi(img, HANG_NUT)
    if not (b > 160 and 80 <= g <= 175 and r < 70):          # nút đo được xanh lá 86–113 (trận hạng 6 ngày 17/12 là 89: mốc cũ 90 bỏ sót)
        return None
    # Hoạt cảnh "BẠN ĐỨNG HẠNG n" (hiện trước bảng 8 người, có nút THOÁT NGAY viền xanh lơ ở giữa dưới): nền bất kỳ nên đọc bậy.
    # Trận 25/12/2026 hạng 1 bị ghi thành 7. Viền nút đo được [11,151,202] và [27,222,228]; bảng 8 người ở đó ~[50,95,60] và [42,75,123].
    r1, g1, b1 = _trung_vi(img, (870, 992, 1050, 994))
    r2, g2, b2 = _trung_vi(img, (870, 1035, 1050, 1038))
    if min(g1, b1) > 125 and min(g2, b2) > 160 and max(r1, r2) < 90:
        return None
    # Kiểu Đấu Thường? Ở cuối thanh (x≈1700): chỗ có hàng thì TỐI, khe giữa 2 hàng thì SÁNG (đo 78 ảnh cũ: 7/7 hàng, kiểu xếp hạng ≤ 3/7)
    a = np.asarray(img.convert("RGB")).astype(int)
    ys = [round(HANG_T_Y0 + HANG_T_DY * i) for i in range(8)]
    x0, x1 = HANG_T_PHAI
    toi = sum(a[y - 8:y + 9, x0:x1].mean() < a[y + 42:y + 59, x0:x1].mean() - 12 for y in ys[:7])
    x0, x1 = HANG_T_X
    ds = []
    for y in ys:
        r, g, b = np.median(a[y - 10:y + 11, x0:x1].reshape(-1, 3), axis=0)
        ds.append((r + g) / 2 - b)
    # Kiểu XẾP HẠNG từ bản 19.2 (17/12/2026: 2 trận hạng 6 và hạng 2 không ghi được hạng): hàng cách nhau như Đấu Thường nhưng thanh
    # ngắn (hết ở x≈1380). Hàng của mình đo được 72–74, hàng khác -18 tới 15. Kiểu xếp hạng cũ luôn có hàng khác ≥ 35 nên không nhầm.
    to = [i for i, d in enumerate(ds) if d >= 60]
    if len(to) == 1 and ds[to[0]] <= 95 and all(-30 <= d <= 28 for i, d in enumerate(ds) if i != to[0]):
        return to[0] + 1
    if toi >= 6:
        to = [i for i, d in enumerate(ds) if d >= 34]          # hàng của mình đo được 41–47, hàng khác ≤ 23
        if len(to) != 1 or any(d > 28 for i, d in enumerate(ds) if i != to[0]):
            return None
        return to[0] + 1
    vang = []
    for i in range(8):
        y = HANG_Y0 + HANG_DY * i
        r, g, b = _trung_vi(img, (HANG_X[0], y - 12, HANG_X[1], y + 12))
        vang.append(((r + g) / 2 - b, r))
    to = [i for i, (d, r) in enumerate(vang) if d >= 45 and r >= 85]
    if len(to) != 1 or any(d >= 35 for i, (d, r) in enumerate(vang) if i != to[0]):
        return None
    return to[0] + 1


NUT_XP = (240, 932, 436, 1001)      # + dx: nút "Mua XP"
NUT_DOI = (240, 1004, 436, 1073)    # + dx: nút "Đổi lại"


def _nut_hien(img, box, dx):
    """Nút có đang hiện không (có chữ sáng). Lúc kéo tướng ra bán, bảng "Bán được n vàng" che mất 2 nút này → đừng khoanh vào chỗ trống."""
    x0, y0, x1, y1 = box
    return int((np.asarray(img.crop((x0 + dx, y0, x1 + dx, y1)).convert("RGB")).min(2) > 185).sum()) >= 8


class ScreenScanner:
    """Theo dõi shop & lõi liên tục, phát hiện tướng vừa mua và tạo danh sách khung cần vẽ."""
    def __init__(self):
        self.deck = ShopDeck()
        self.prev_shop = None
        self.prev_afford = None
        self.prev_dx = None
        self.pending_buy = []   # [(slot_idx, name)] chờ xác nhận 2 khung liên tiếp
        self._g_truoc = None    # vàng đọc được ở khung trước + lúc ô shop vừa trống (xác nhận mua khi đổi shop ngay sau đó)
        self._mua_g0 = None
        self.slot_last = [""] * 5   # tên gần nhất của từng ô shop (để đếm lượt tướng xuất hiện)
        self._doi_luc = 0.0         # lúc cả shop vừa đổi (đếm thêm ô đọc chậm trong 3 giây sau đó)
        self._xp_bat = None         # (cấp cần lên, vòng) khi đã hiện khung "LÊN CẤP": giữ khung tới khi lên xong trong vòng đó
        self._cho_xp = None         # (cấp cần lên, vòng, XP lúc đó) khi hiện khung "CHƯA LÊN CẤP": XP tăng trong vòng = người chơi vẫn bấm Mua XP
        self._doi_o = set()         # ô đã đếm trong lần đổi shop đó
        self.prev_aug_sig = None
        self.last_aug = None
        self.last_aug_time = 0.0
        self.gold = None            # số vàng / máu đã xác nhận (đọc trùng 2 khung liên tiếp mới nhận, tránh nháy sai)
        self.hp = None
        self._gold_tam = None
        self._hp_tam = None
        self.vong = None            # vòng đang chơi (3, 2) và cấp của mình: cũng phải đọc trùng 2 khung liền nhau
        self.cap = None
        self._vong_tam = None
        self._cap_tam = None
        self._hang_tam = None       # hạng cuối trận: cũng đọc trùng 2 lần liền mới nhận
        self._hang_luc = 0.0
        self.xp = None              # XP đang có của cấp hiện tại ("40/68" → 40)
        self._xp_tam = None
        self._roll = {}             # kế hoạch roll của cấp đang chơi: {"cap", "san": roll tới còn bao nhiêu vàng, "xong": vòng đã dừng}
        self._g_doi = None          # (vàng, vòng, lúc) khi cả shop vừa đổi → khung sau vàng giảm đúng 2 = vừa bấm Đổi lại
        self._roll_luc = 0.0
        self.so_roll = 0            # số lần bấm Đổi lại đếm được từ đầu trận (chup.py ghi vào nhật ký theo từng vòng)
        self._chon_luc = 0.0         # màn hình Chọn Một dưới đáy: nhịp quét + kết quả nhớ theo dấu biểu tượng
        self._chon_sig = None
        self.last_chon = None
        self.mo_khoa = set()        # tướng mở khóa máy quét tự nhận ra trong trận (Pyke: hết 1 vòng giao tranh còn ≥ 85v, từ Cấp 7)
        self._pk_vong = None        # vòng đang ghi + các lần đọc (vàng, cấp) trong vòng đó → biết vàng lúc hết giao tranh
        self._pk_ls = []
        self.streak = 0             # chuỗi thắng (+N) / chuỗi thua (-N) suy từ biến động máu qua từng vòng PvP
        self._st_vong = None
        self._st_hp = None
        self._hp_drop = 0           # số máu vừa mất ở vòng PvP gần nhất (≥ 15 → cảnh báo đỏ trên HUD)

    def dem_moi(self, shop_now, empties, now=None):
        """Thẻ VỪA hiện ở shop (mỗi thẻ = 1 lượt). Thẻ chỉ đổi khi CẢ SHOP đổi (Đổi lại / sang vòng):
        >= 3 ô đổi tên cùng lúc mới đếm. 1–2 ô đổi lẻ (đọc nhầm, vd Vi ↔ Mel 13/12) không đếm, không nhớ;
        riêng ô đọc chậm trong 3 giây sau lần đổi shop thì đếm (mỗi ô 1 lần).
        Ô bị che (tooltip / thanh bán tướng) đọc ra rỗng nhưng không tối → giữ tên cũ.
        Mua thì mỗi lần chỉ 1 ô trống đi: nhiều ô "trống" cùng lúc = shop đang bị che → cũng giữ tên cũ.
        (Trận 14/12/2026: mỗi lần kéo tướng là cả 5 thẻ bị quên rồi đếm lại, Lillia ghi ×10 mà thật ra 1 lượt;
        cả trận đếm 360 lượt, thật 167.)"""
        now = time.time() if now is None else now
        trong = [i for i, (n, emp) in enumerate(zip(shop_now, empties)) if not n and emp and self.slot_last[i]]
        if len(trong) == 1:
            self.slot_last[trong[0]] = ""
        doi = [i for i, n in enumerate(shop_now) if n and n != self.slot_last[i]]
        if len(doi) >= 3:
            self._doi_luc, self._doi_o = now, set(doi)
        elif doi and now - self._doi_luc <= 3.0:
            doi = [i for i in doi if i not in self._doi_o]
            self._doi_o.update(doi)
        else:
            return []
        moi = []
        for i in doi:
            moi.append(shop_now[i])
            self.slot_last[i] = shop_now[i]
        return moi

    def quen_tran(self):
        """Trận mới: quên vàng, máu, vòng, cấp của trận trước."""
        self.gold = self.hp = self._gold_tam = self._hp_tam = None
        self.vong = self.cap = self._vong_tam = self._cap_tam = None
        self.xp = self._xp_tam = self._g_doi = None
        self._roll = {}
        self.so_roll = 0
        self._xp_bat = None
        self._cho_xp = None
        self.mo_khoa = set()
        self._pk_vong, self._pk_ls = None, []
        self.streak = 0
        self._st_vong = self._st_hp = None
        self._hp_drop = 0

    def step(self, img, ctx):
        if img.size != (1920, 1080):
            img = img.resize((1920, 1080), Image.BILINEAR)
        roster = ctx.get("roster") or []
        wanted = set(ctx.get("wanted") or [])
        have = set(ctx.get("have") or [])

        bought = []
        moi = []        # tướng VỪA xuất hiện ở shop trong khung này (mỗi thẻ mới = 1 lượt)
        boxes = []      # [(x1, y1, x2, y2, color, label)]
        uu_tien = []    # shop này không đủ vàng mua hết: tên tướng theo thứ tự nên mua
        shop_now = None
        dx = None

        # 1. Quét 5 ô Shop TRƯỚC (chỉ ~2-5ms bằng cards.npz, ưu tiên tốc độ khi roll!)
        dx, shop_now = read_shop(img, self.deck, roster)
        # Đang kéo tướng: bảng "Bán được n vàng" che cả shop lẫn 2 nút bên trái. Bỏ qua khung này, giữ nguyên trí nhớ về shop
        # (trận 14/12/2026: shop còn mỗi Kai'Sa, kéo tướng 3 lần → ghi "mua Kai'Sa" 3 lần, thành 2★ ảo).
        bi_che = shop_now is not None and not _nut_hien(img, NUT_XP, dx) and not _nut_hien(img, NUT_DOI, dx)
        if bi_che:
            shop_now = [""] * 5
        elif shop_now is not None:
            affords = [bool(n) and card_affordable(img, x, dx) for n, x in zip(shop_now, SHOP_X)]
            empties = [n == "" and slot_is_empty(img, x, dx) for n, x in zip(shop_now, SHOP_X)]

            # Xác nhận các lượt mua từ khung trước (tránh nhận nhầm khi kéo bán tướng / che shop 1 khung).
            # Mua xong bấm Đổi lại ngay thì khung sau là shop MỚI, ô không còn trống: nhận nếu vàng đã giảm đủ tiền tướng (+ 2v đổi shop).
            # (17/12/2026, trận Smeech 6-1: mua Shyvana rồi Mel rồi đổi shop trong 1 giây, Mel không được đếm → đã 2★ vẫn khoanh "LÊN 2★".)
            gia = ctx.get("costs") or {}
            g_nay = read_gold(img, dx)
            if self.pending_buy and self.prev_dx == dx:
                doi_het = sum(1 for a, b in zip(self.prev_shop, shop_now) if b and a != b) >= 3
                tien = sum(gia.get(nm) or 1 for _, nm in self.pending_buy)
                g0 = self._mua_g0
                du_tien = g0 is not None and g_nay is not None and g0 - g_nay >= tien
                if doi_het:
                    if du_tien and g0 - g_nay >= tien + 2:
                        bought.extend(nm for _, nm in self.pending_buy)
                elif len(self.pending_buy) == 1 or du_tien:       # 2 ô trống cùng lúc: phải thấy vàng giảm đủ mới tin
                    bought.extend(nm for i, nm in self.pending_buy if empties[i])
            self.pending_buy = []

            # Phát hiện mua tướng: ô trước đó ĐỦ TIỀN -> thành ô tối rỗng, các ô khác giữ nguyên
            if self.prev_shop is not None and self.prev_dx == dx:
                disappeared = []
                changed_other = 0
                for i, (old, new, was_ok, is_emp) in enumerate(zip(self.prev_shop, shop_now, self.prev_afford, empties)):
                    if old and was_ok and is_emp:
                        disappeared.append((i, old))
                    elif old != new and old is not None and new is not None:
                        changed_other += 1
                if 1 <= len(disappeared) <= 3 and changed_other == 0:
                    self.pending_buy = disappeared
                    self._mua_g0 = self._g_truoc          # vàng của khung TRƯỚC khi ô trống đi
            # Vừa bấm mua, thẻ đang mờ dần nên đọc ra None 1–2 khung rồi mới thành ô trống: giữ tên cũ của ô đó để vẫn đếm là đã mua
            # (trận 25/12/2026, 6-6: Rakan → None → trống, không đếm; tool cứ tưởng chưa có Rakan). Ô khác mà đổi = đổi shop, không giữ.
            nho_shop, nho_ok = list(shop_now), list(affords)
            if self.prev_shop is not None and self.prev_dx == dx and all(n is None or n == o or (n == "" and e) for o, n, e in zip(self.prev_shop, shop_now, empties)):
                for i, (o, n) in enumerate(zip(self.prev_shop, shop_now)):
                    if n is None and o:
                        nho_shop[i], nho_ok[i] = o, self.prev_afford[i]
            if nho_shop == list(shop_now):
                self._g_truoc = g_nay if g_nay is not None else self._g_truoc

            moi = self.dem_moi(shop_now, empties)

            self.prev_shop = nho_shop
            self.prev_afford = nho_ok
            self.prev_dx = dx

            # Tạo khung khoanh quanh tướng nên mua (bỏ qua thẻ 1-3v bị xám do thiếu vàng)
            costs = ctx.get("costs") or {}
            sao3 = set((ctx.get("aug") or {}).get("sao3") or [])     # đã 2★, bài cần 3★ (bài reroll)
            nhac = set((ctx.get("aug") or {}).get("nhac") or [])     # nhạc cụ Baron còn thiếu (bài Ban Nhạc)
            thu = set((ctx.get("aug") or {}).get("thu") or [])       # mảnh của bài săn Top 1 còn cửa: mua giữ thử (santopMua)
            mo = set((ctx.get("aug") or {}).get("mo") or [])         # chưa chốt: tướng MỞ BÀI của bài đang nghiêng (early.js nghiengMo)
            mo_ten = (ctx.get("aug") or {}).get("mo_ten") or ""
            tam = set((ctx.get("aug") or {}).get("tam") or [])       # đã chốt, sân còn ô trống: con rẻ mua tạm (early.js lapO)
            chinh = set((ctx.get("aug") or {}).get("chinh") or [])   # chủ lực / tank chính (ưu tiên dễ thấy khi roll nhanh)
            dp_u = set((ctx.get("aug") or {}).get("dp") or [])       # tướng thuộc đội dự phòng đang áp dụng
            # Không đủ vàng mua hết → đánh số ƯU TIÊN 1, 2, 3 theo điểm trang gửi (early.js diemMua)
            diem = (ctx.get("aug") or {}).get("diem_mua") or {}
            g_shop = read_gold(img, dx)
            vang = g_shop if g_shop is not None and g_shop in (self.gold, self._gold_tam) else self.gold
            so, mua_duoc = uu_tien_mua([(i, n, costs.get(n) or 1) for i, (n, a) in enumerate(zip(shop_now, affords)) if n and n in wanted and a],
                                       vang, diem, nhac)
            uu_tien = [shop_now[i] for i in sorted(so, key=so.get) if i in mua_duoc]
            shop_cnt = {}
            for nm, af in zip(shop_now, affords):
                if nm and af:
                    shop_cnt[nm] = shop_cnt.get(nm, 0) + 1
            for i, (name, x, afford) in enumerate(zip(shop_now, SHOP_X, affords)):
                if name and name in wanted:
                    if not afford:
                        if (costs.get(name) or 1) >= 4:
                            boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#f97316", "Thiếu vàng"))
                        continue
                    owned_c = ((diem.get(name) or [0])[0] or 0)
                    sc = shop_cnt.get(name, 1)
                    len_ngay = (owned_c % 3) + sc >= 3
                    if i in so:
                        if i not in mua_duoc:
                            boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#94a3b8", f"{so[i]} · hết vàng"))
                        else:
                            viec = ("♪ NHẠC CỤ" if name in nhac else "LÊN SAO" if len_ngay else "CHỦ LỰC" if name in chinh
                                    else "MUA GIỮ" if name in thu else "DỰ PHÒNG" if name in dp_u
                                    else "MUA TẠM" if name in tam else "MỞ BÀI" if name in mo and name not in have else "MUA")
                            boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#22c55e" if so[i] == 1 else "#facc15", f"ƯU TIÊN {so[i]} · {viec}"))
                        continue
                    if name in nhac:
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#22c55e", "♪ NHẠC CỤ BARON\nMUA (đã có thì thôi)"))
                    elif name in thu:
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#a855f7",
                                      ("↑ LÊN 2★" if name in have else "★ MUA GIỮ") + " · săn Top 1"))
                    elif len_ngay:
                        nh = f" (×{sc})" if sc >= 2 else ""
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#facc15",
                                      ("⚡ LÊN 3★ NGAY!" if name in sao3 else "⚡ LÊN 2★ NGAY!") + nh))
                    elif sc >= 2 and name in chinh:
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#facc15", f"⚡ ĐÔI CHỦ LỰC! (×{sc})"))
                    elif name in chinh:
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#facc15" if name in have else "#10b981",
                                      "★ CHỦ LỰC · LÊN 3★" if name in sao3 else "★ CHỦ LỰC · LÊN 2★" if name in have else "★ CHỦ LỰC · MUA"))
                    elif name in dp_u:
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#06b6d4", "🛡 DỰ PHÒNG · 2★" if name in have else "🛡 DỰ PHÒNG"))
                    elif name in have:
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#facc15", "↑ LÊN 3★" if name in sao3 else "↑ LÊN 2★"))
                    elif name in tam:
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#38bdf8", "MUA TẠM · lấp ô trống"))
                    elif name in mo:
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#22c55e", f"★ MUA · mở bài {mo_ten}" if mo_ten else "★ MUA · mở bài"))
                    else:
                        boxes.append((x + dx - 6, 922, x + dx + 198, 1079, "#22c55e", "★ MUA"))
        else:
            self.pending_buy = []
        if len(moi) >= 4:
            self._g_doi = (self.gold, self.vong, time.time())     # cả shop vừa đổi: Đổi lại, hoặc sang vòng mới

        # 1b. Đọc vàng (khi shop mở) và máu của mình (bảng xếp hạng bên phải): chỉ nhận khi 2 khung liền nhau đọc giống nhau
        g = read_gold(img, dx) if shop_now is not None else None
        if g is not None:
            if g == self._gold_tam:
                self.gold = g
            self._gold_tam = g
        # Vừa bấm Đổi lại: cả shop đổi trong cùng vòng và vàng giảm đúng 2
        gd = self._g_doi
        if gd and self.gold is not None and gd[0] is not None and time.time() - gd[2] < 2.5:
            if self.gold == gd[0] - 2 and gd[1] == self.vong:
                self._roll_luc = time.time()
                self.so_roll += 1
                self._g_doi = None
        h = read_hp(img)
        if h is not None:
            if h == self._hp_tam:
                self.hp = h
            self._hp_tam = h

        # 1b2. Vòng (thanh trên cùng) và cấp (trên nút Mua XP)
        v = read_round(img)
        if v is not None:
            if v == self._vong_tam:
                self.vong = v
            self._vong_tam = v
        c = read_level(img, dx if dx is not None else _dx_cache.get("dx"))
        if c is not None:
            if c == self._cap_tam:
                if c != self.cap:
                    self.xp = self._xp_tam = None
                self.cap = c
            self._cap_tam = c
        x = read_xp(img, dx, self.cap) if shop_now is not None and self.cap else None
        if x is not None:
            if x == self._xp_tam:
                self.xp = x
            self._xp_tam = x

        # 1b3. Mở khóa Pyke (bài Vayne Dũng Sĩ): từ Cấp 7, hết 1 vòng giao tranh mà vẫn còn ≥ 85 vàng.
        #      Sang vòng mới thì xét vàng cuối của vòng trước: lấy số NHỎ hơn trong 2 lần đọc cuối (lần cuối có khi đã cộng
        #      tiền của vòng mới vì vàng đọc xong trước số vòng) → không báo mở nhầm.
        if self.vong and self.vong != self._pk_vong:
            if self._pk_vong and self.vong > self._pk_vong and self._pk_ls:
                g_c, cap_c = min(self._pk_ls[-2:])
                if g_c >= 85 and cap_c >= 7:
                    self.mo_khoa.add("Pyke")
            self._pk_vong, self._pk_ls = self.vong, []
        if self.vong and self.gold is not None and self.cap and (not self._pk_ls or self._pk_ls[-1] != (self.gold, self.cap)):
            self._pk_ls.append((self.gold, self.cap))
            del self._pk_ls[:-6]

        # 1b4. Theo dõi chuỗi thắng / thua & cảnh báo tụt máu đột ngột (dựa vào chênh lệch máu khi bước sang vòng PvP mới)
        if self.vong and self.hp is not None and self.vong != self._st_vong:
            prev_v = self._st_vong
            if prev_v and self.vong > prev_v and prev_v[0] >= 2 and prev_v[1] not in (4, 7) and self._st_hp is not None:
                diff = self._st_hp - self.hp
                if diff > 0:
                    self.streak = (self.streak - 1) if self.streak < 0 else -1
                    self._hp_drop = diff
                else:
                    self.streak = (self.streak + 1) if self.streak > 0 else 1
                    self._hp_drop = 0
            self._st_vong = self.vong
            self._st_hp = self.hp
        elif self.vong and self.hp is not None and self._st_hp is None:
            self._st_vong, self._st_hp = self.vong, self.hp

        # 1c. Bài reroll đang ở cấp đổi shop chậm (Cấp 5 tới cấp reroll: aug.rr_o, Ashe 3 = Cấp 6, Illaoi / Baron 4 = Cấp 7) mà CHƯA đủ 50 vàng
        #     → khoanh nút "Đổi lại" để nhắc đừng đổi shop.
        #     (Trận 11/12/2026: người chơi đổi shop từ 42v xuống 6v ở 3-2, cả trận không lần nào chạm 50v.) Máu ≤ 40 thì thôi nhắc.
        aug_k = ctx.get("aug") or {}
        hang = CAP_HANG.get(self.cap) if self.cap else aug_k.get("stage")     # đọc được cấp thật thì dùng, không thì theo ô người chơi bấm
        mau_thap = self.hp is not None and self.hp <= 40
        rr_o = aug_k.get("rr_o") if isinstance(aug_k.get("rr_o"), int) else 3
        if (shop_now is not None and aug_k.get("kieu") == "reroll" and hang is not None and 2 <= hang <= rr_o
                and self.gold is not None and self.gold < 50 and not mau_thap and _nut_hien(img, NUT_DOI, dx)):
            x0, y0, x1, y1 = NUT_DOI
            boxes.append((x0 + dx, y0, x1 + dx, y1, "#f97316", f"CHƯA ĐỦ 50v ({self.gold}v)\nđừng đổi shop", {"cho": "trai", "loai": "khong_doi_shop"}))

        # 1d. Đã qua mốc lên cấp của bài (trang web gửi trong aug.lv_moc: [cấp, vòng, lượt, có điều kiện?]) mà cấp còn thấp
        #     → khoanh nút "Mua XP". Cấp 7 trở lên tốn nhiều vàng nên chỉ nhắc khi đã có 50v hoặc máu ≤ 40 (luật do AI đặt, không lấy từ guide).
        nhac_xp = cho_pyke = False
        # ROLL BÙ: cấp xả tiền mà vòng xả tiền không còn vàng (vừa mua XP hết), vòng sau có vàng lại, bàn cấp này còn thiếu tướng
        # → roll nốt số vàng guide ghi rồi mới tính lên cấp. Trận 25/12/2026 (hạng 1): lên Cấp 8 còn 1v, tới 5-1 có 63v, thiếu Yorick mà tool
        # ghi "KHÔNG roll, đã qua lượt roll"; người chơi roll 9 lần ra Yorick, thắng liền 6 vòng. Mốc "mới roll dưới nửa" do AI đặt.
        if self._roll.get("cap") != self.cap:
            self._roll = {"cap": self.cap, "roll0": self.so_roll}
        bu = False
        rp0, o0 = aug_k.get("roll") or [], CAP_HANG.get(self.cap) if self.cap else None
        p0 = rp0[o0] if o0 is not None and o0 < len(rp0) else None
        if shop_now is not None and p0 and p0[0] == "xa" and p0[1] and self.vong and self.gold is not None:
            R, so0, thieu_t = self._roll, int(p0[1]), aug_k.get("thieu") or []
            if "bu" not in R and "vong0" in R and self.vong > R["vong0"] and thieu_t and self.gold >= so0 and (self.so_roll - R["roll0"]) * 4 < so0:
                R["bu"], R["bu_san"] = self.vong, self.gold - so0
            if R.get("bu") and not R.get("bu_xong"):
                if not thieu_t or self.gold <= R["bu_san"] + 1 or self.vong != R["bu"]:
                    R["bu_xong"] = self.vong
                else:
                    bu = True
        o_chu = ""                  # tên chủ lực còn 1★ khi tool bảo ở lại cấp này roll nâng 2★ thay vì lên Cấp 9 (khung đỏ ở mục 1e)
        if shop_now is not None and self.cap and self.vong and (self.gold is None or self.gold >= 4) and not bu:
            nen = None
            for m in aug_k.get("lv_moc") or []:
                try:
                    cap_m, moc, dk = int(m[0]), (int(m[1]), int(m[2])), bool(m[3])
                except (TypeError, ValueError, IndexError):
                    continue
                # nhắc CẤP KẾ TIẾP (Cấp 8 mà đã qua mốc cả Cấp 9 lẫn 10 → vẫn nhắc "lên Cấp 9", không nhảy cóc)
                if not dk and self.vong >= moc and cap_m > self.cap and (nen is None or cap_m < nen[0]):
                    nen = (cap_m, moc)
            # Đã bắt đầu nhắc lên cấp này trong vòng này → giữ khung tới khi lên xong, dù bấm Mua XP làm vàng xuống dưới 50
            # (13/12: bấm được vài lần, vàng < 50 thì khung biến mất, không biết bấm tiếp hay dừng)
            dang = bool(nen and self._xp_bat and self._xp_bat == (nen[0], self.vong))
            can = XP_MAX.get(self.cap)
            lan = None                                      # số lần bấm Mua XP còn thiếu để lên cấp (mỗi lần 4 vàng = 4 XP)
            if nen and self.xp is not None and can and nen[0] == self.cap + 1 and self.gold is not None:
                lan = -(-(can - self.xp) // 4)
            thieu = lan * 4 - self.gold if lan is not None else 0
            # ÔM VÀNG: đã QUA vòng mốc, đủ vàng lên cấp ngay mà chưa bấm, trong khi máu đang tụt (≤ 60) hoặc vàng thừa hẳn 30v.
            # Trận 13/12 (Vayne, hạng 7): từ 4-5 tới 5-1 vàng 57 → 101, máu 49 → 27, khung xanh nhắc 4 vòng mà chưa bấm
            # (chờ đủ vàng cho cả "lên cấp + roll 40v"). Luật do AI đặt, guide không ghi mốc máu.
            om = bool(nen and lan is not None and thieu <= (0 if nen[0] <= 8 else -20) and self.vong > nen[1]
                      and ((self.hp is not None and self.hp <= 60) or self.gold >= lan * 4 + 30))
            # Cấp 7 trở lên mà còn thiếu hơn 12v thì thôi nhắc (trận Jhin 13/12: 7v vẫn nhắc "thiếu 50v" suốt 9 vòng)
            xa_qua = bool(nen and nen[0] >= 7 and thieu > 12)
            # CHỜ LẤY LÃI: máu còn cao (≥ 70) mà lên cấp xong gần hết vàng (còn < 10v) → chưa lên, giữ vàng lấy lãi, tối đa 2 vòng sau mốc.
            # Người chơi chọn 19/12/2026 sau trận Kayle hạng 3: 4-2 lên Cấp 8 từ 55v còn 3v, 12 vòng liền không có lãi, Cấp 9 trễ 1 giai đoạn.
            # Chỉ áp từ Cấp 7 (cấp thấp XP rẻ). Người chơi vẫn bấm Mua XP (XP tăng trong vòng) thì quay về khung LÊN CẤP cho bấm nốt.
            # Mốc 70 máu / 10v / 2 vòng do AI đặt, guide không ghi.
            con_sau = self.gold - lan * 4 if lan is not None and thieu <= 0 else None
            tre = (self.vong[0] - nen[1][0]) * 7 + (self.vong[1] - nen[1][1]) if nen else 0
            cho_lai = bool(nen and nen[0] >= 7 and con_sau is not None and con_sau < 10 and self.hp is not None and self.hp >= 70 and tre < 2)
            if cho_lai:
                # XP tăng ≥ 4 so với lúc đầu vòng (tự cộng đầu vòng chỉ 2) = người chơi đã bấm Mua XP → cho bấm nốt, giữ khung LÊN CẤP
                if self._cho_xp and self._cho_xp[:2] == (nen[0], self.vong):
                    if self.xp - self._cho_xp[2] >= 4:
                        cho_lai, dang = False, True
                        self._xp_bat = (nen[0], self.vong)
                else:
                    self._cho_xp = (nen[0], self.vong, self.xp)
            # Máu ≤ 40 mà cấp kế là Cấp 9 trở lên: chỉ nhắc lên cấp khi lên xong còn ≥ 30v để roll; không thì ở lại roll nâng 2★
            # (khung đỏ ở nút Đổi lại bên dưới; cả khi không đọc được XP vẫn giữ lại nếu vàng < 70).
            o_lai = bool(nen and nen[0] >= 9 and mau_thap and ((lan is not None and thieu > -30) or (lan is None and self.gold is not None and self.gold < 70)))
            # Chủ lực còn 1★ (trang web gửi tên ở aug.chu_1) mà máu < 50: CHƯA lên Cấp 9, ở lại roll nâng 2★ (khung đỏ ở nút Đổi lại, mục 1e).
            # Trận 16/12 (Vayne hạng 3): 5-5 máu 43, Vayne vẫn 1★ vì bị tranh, lên 9 xong còn 7v không roll được. Mốc máu 50 do AI đặt.
            chu_1 = aug_k.get("chu_1") or ""
            if nen and nen[0] >= 9 and chu_1 and self.hp is not None and self.hp < 50 and (lan is None or thieu > -30):
                o_lai, o_chu = True, chu_1
            # Bài Vayne ở Cấp 7, chưa mở Pyke (trang web gửi aug.pyke): guide dặn ôm tới 85v, hết 1 vòng giao tranh là mở Pyke,
            # RỒI mới lên Cấp 8 xả tiền. Trận 16/12 (hạng 3): ôm 59 → 97v từ 4-3 tới 4-7 đúng để mở Pyke mà tool vẫn nhắc đỏ
            # "LÊN CẤP 8 NGAY · ĐỪNG ôm vàng". Chỉ ôm khi máu > 50 và chưa quá 4-7 (2 mốc này AI đặt, guide không ghi).
            cho_pyke = bool(nen and nen[0] == 8 and self.cap == 7 and aug_k.get("pyke") and "Pyke" not in self.mo_khoa
                            and (self.hp is None or self.hp > 50) and self.vong <= (4, 7))
            pyke_xong = bool(nen and nen[0] == 8 and self.cap == 7 and aug_k.get("branch") == "jv" and "Pyke" in self.mo_khoa)
            if pyke_xong:
                om = False              # ôm vàng là để mở Pyke, không phải quên lên cấp
            if om or o_lai or cho_pyke:
                cho_lai = False
            if cho_pyke:
                if _nut_hien(img, NUT_XP, dx):
                    x0, y0, x1, y1 = NUT_XP
                    if self.gold is not None and self.gold >= 85:
                        nhan = f"ĐỦ 85v ({self.gold}v): GIỮ NGUYÊN\nhết giao tranh vòng này → mở Pyke\nvòng sau LÊN CẤP 8 + ROLL"
                    else:
                        nhan = f"ÔM VÀNG MỞ PYKE: {'?' if self.gold is None else self.gold}/85v\nhết 1 vòng còn ≥ 85v là mở\nrồi mới LÊN CẤP 8 + ROLL"
                    boxes.append((x0 + dx, y0, x1 + dx, y1, "#facc15", nhan, {"cho": "trai", "loai": "om_pyke"}))
            elif cho_lai and self.gold >= 50:
                if _nut_hien(img, NUT_XP, dx):
                    x0, y0, x1, y1 = NUT_XP
                    nhan = f"CHƯA LÊN CẤP {nen[0]} · máu {self.hp} còn cao\nlên bây giờ chỉ còn {con_sau}v\ngiữ vàng lấy lãi · vòng sau lên"
                    boxes.append((x0 + dx, y0, x1 + dx, y1, "#facc15", nhan, {"cho": "trai", "loai": "cho_lai"}))
            elif (nen and not xa_qua and not o_lai and (dang or om or nen[0] <= 6 or mau_thap or (self.gold is not None and self.gold >= 50))
                    and _nut_hien(img, NUT_XP, dx)):
                self._xp_bat = (nen[0], self.vong)
                nhac_xp = True
                x0, y0, x1, y1 = NUT_XP
                mau_xp, nhan, loai_xp = "#38bdf8", f"LÊN CẤP {nen[0]} (mốc {nen[1][0]}-{nen[1][1]})", "len_cap"
                if pyke_xong:
                    nhan = "ĐÃ MỞ PYKE → LÊN CẤP 8"
                if om:
                    mau_xp, loai_xp = "#ef4444", "om_vang"
                    nhan = (f"MÁU {self.hp}: " if self.hp is not None and self.hp <= 60 else "") + f"LÊN CẤP {nen[0]} NGAY (trễ mốc {nen[1][0]}-{nen[1][1]})"
                if lan is not None:
                    if thieu <= 0:
                        nhan += f"\nBẤM MUA XP {lan} lần ({lan * 4}v) → còn {self.gold - lan * 4}v"
                    else:
                        mau_xp, nhan = "#f97316", nhan + f"\nThiếu {thieu}v (cần bấm {lan} lần = {lan * 4}v)"
                else:
                    nhan += "\nBẤM MUA XP tới khi lên cấp"
                rp = aug_k.get("roll") or []
                o = CAP_HANG.get(nen[0])
                if om:
                    nhan += "\nrồi ROLL số vàng còn lại · ĐỪNG ôm vàng"
                elif o is not None and o < len(rp) and rp[o] and rp[o][0] in ("nhe", "xa") and rp[o][1]:
                    # Lên xong không còn đủ số vàng guide ghi thì nói thật số còn lại (trận Kayle 19/12: "→ còn 3v / rồi ROLL ~60v")
                    if con_sau is None or con_sau >= int(rp[o][1]):
                        nhan += f"\nrồi ROLL ~{rp[o][1]}v"
                    elif con_sau >= 2:
                        nhan += f"\nrồi ROLL {con_sau}v còn lại (guide ~{rp[o][1]}v)"
                boxes.append((x0 + dx, y0, x1 + dx, y1, mau_xp, nhan, {"cho": "trai", "loai": loai_xp}))

        # 1e. Kế hoạch roll của bài ở cấp đang chơi (trang web gửi aug.roll[ô] = [kiểu, số vàng]) → khoanh nút "Đổi lại":
        #     "ROLL tới còn Xv + Tìm: A, B, C" (X = vàng lúc vào lượt roll trừ số vàng guide ghi), tới nơi thì "DỪNG ROLL".
        #     Cấp guide ghi KHÔNG roll mà vừa bấm Đổi lại → nhắc "KHÔNG roll" 4 giây. Riêng Cấp 6, 7 thì khoanh xám SẴN từ trước khi bấm:
        #     trận 17/12 (Smeech hạng 2) ở 4-1 bấm 6 lần trong 11 giây, 29v → 1v, lúc thấy nhắc thì vàng đã hết, Cấp 8 trễ tới 5-1.
        rp = aug_k.get("roll") or []
        o = CAP_HANG.get(self.cap) if self.cap else None
        plan = rp[o] if o is not None and o < len(rp) else None
        if shop_now is not None and plan and self.vong and self.gold is not None and _nut_hien(img, NUT_DOI, dx):
            som = None
            for m in aug_k.get("lv_moc") or []:
                try:
                    if int(m[0]) == self.cap and len(m) >= 6:
                        som = (int(m[4]), int(m[5]))
                except (TypeError, ValueError):
                    pass
            toi = som is not None and self.vong >= som      # cấp không có mốc riêng (Cấp 3) → không khoanh
            tim = ", ".join(u for u in (aug_k.get("tim") or ctx.get("wanted") or [])[:3])      # trang web xếp sẵn: chủ lực trước
            tim = f"\nTìm: {tim}" if tim else ""
            loai, so = plan[0], int(plan[1] or 0)
            x0, y0, x1, y1 = NUT_DOI
            o_r = {"cho": "trai", "loai": "roll"}
            R = self._roll
            vua_roll = time.time() - self._roll_luc < 4
            if toi and loai in ("nhe", "xa", "roll") and "vong0" not in R:
                R["vong0"] = self.vong                      # lượt roll của cấp này = 1 vòng (vòng đầu tiên tới mốc)
            dang = R.get("vong0") == self.vong
            if bu:
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#a855f7", f"ROLL BÙ tới còn {R['bu_san']}v\nThiếu: {', '.join((aug_k.get('thieu') or [])[:3])}", dict(o_r, loai="roll_bu")))
            elif R.get("bu_xong") == self.vong and not nhac_xp:
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#22c55e", f"DỪNG ROLL · giữ {self.gold}v", dict(o_r, loai="dung_roll")))
            elif loai in ("nhe", "xa") and so > 0 and dang:
                if "san" not in R:
                    R["san"] = max(0, self.gold - so)
                if R.get("xong") or (R.get("da_roll") and self.gold <= R["san"] + 1):
                    R["xong"] = True
                    boxes.append((x0 + dx, y0, x1 + dx, y1, "#22c55e", f"DỪNG ROLL · giữ {self.gold}v", dict(o_r, loai="dung_roll")))
                elif self.gold > R["san"] + 1:
                    R["da_roll"] = True
                    boxes.append((x0 + dx, y0, x1 + dx, y1, "#a855f7", f"ROLL tới còn {R['san']}v (~{so}v){tim}", o_r))
            elif loai == "reroll" and toi and self.gold >= 52 and not mau_thap:
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#a855f7", f"ROLL tới còn 50v{tim}", o_r))
            elif loai == "reroll" and toi and mau_thap and self.gold >= 14:
                # Máu ≤ 40 mà vẫn giữ lãi: trận 13/12 (Neeko hạng 4) giữ 50–66v cả giai đoạn 3, máu 78 → 28.
                # Bài reroll máu thấp thì roll sâu cho đủ 3★ (luật do AI đặt, guide không ghi mốc máu).
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#ef4444", f"MÁU {self.hp}: ROLL tới khi đủ 3★\ngiữ ~10v{tim}", dict(o_r, loai="roll_mau_thap")))
            elif loai == "roll" and dang and tim:
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#a855f7", f"ROLL (guide không ghi số vàng){tim}", o_r))
            elif o_chu and self.gold >= 20 and not nhac_xp and not dang and loai != "reroll":
                # Chủ lực còn 1★, máu < 50, đã tới mốc Cấp 9: ở lại roll nâng 2★ trước (luật do AI đặt, xem mục 1d)
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#ef4444", f"MÁU {self.hp}: {o_chu} chưa 2★\nCHƯA lên 9 · ROLL nâng 2★\ngiữ ~10v{tim}", dict(o_r, loai="roll_chu_1")))
            elif mau_thap and self.gold >= 20 and not nhac_xp and not dang and self.cap >= 6 and loai != "reroll":
                # Máu ≤ 40, còn ≥ 20v, không có gì để lên cấp ngay: roll nâng 2★ thay vì ôm vàng (luật do AI đặt, không lấy từ guide)
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#ef4444", f"MÁU {self.hp}: ROLL nâng 2★\ngiữ ~10v · ĐỪNG ôm vàng{tim}", dict(o_r, loai="roll_mau_thap")))
            elif vua_roll and not mau_thap and (loai == "khong" or (loai in ("nhe", "xa") and not dang)):
                ly_do = ("giữ vàng lấy lãi" if loai == "khong" else f"chờ mốc {som[0]}-{som[1]}" if not toi and som
                         else "đã qua lượt roll của cấp này: giữ vàng lên cấp")
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#f97316", f"KHÔNG roll ở Cấp {self.cap}\n{ly_do}", dict(o_r, loai="khong_roll")))
            elif (self.cap in (6, 7) and self.gold >= 4 and not mau_thap and not nhac_xp and not cho_pyke
                    and (loai == "khong" or (loai in ("nhe", "xa") and not dang))):
                cho = f"chờ {som[0]}-{som[1]}" if loai != "khong" and not toi and som else f"để dành lên Cấp {self.cap + 1}"
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#64748b", f"KHÔNG roll · {cho}", dict(o_r, loai="giu_vang")))

        # 1f. CHƯA chốt bài (trang chưa gửi bài nào) ở giai đoạn 2: khoanh xám sẵn "KHÔNG roll", vừa bấm Đổi lại thì đổi sang cam 4 giây.
        #     Trận Jhin 19/12/2026: 2-6 / 2-7 đổi shop 11 lần, 23v → 1v, lên Cấp 6 ở 3-2 với 2v, cả giai đoạn 3 không có lãi.
        #     Giai đoạn 2 chỉ mua tướng shop tự ra mỗi vòng; máu ≤ 40 thì thôi nhắc. (Luật do AI đặt, guide không ghi.)
        if (shop_now is not None and not aug_k.get("branch") and self.vong and self.vong[0] == 2 and self.gold is not None
                and self.gold >= 2 and not mau_thap and _nut_hien(img, NUT_DOI, dx)):
            x0, y0, x1, y1 = NUT_DOI
            if time.time() - self._roll_luc < 4:
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#f97316", "KHÔNG roll ở giai đoạn 2\ngiữ vàng lấy lãi, chờ shop vòng sau",
                              {"cho": "trai", "loai": "khong_roll"}))
            else:
                boxes.append((x0 + dx, y0, x1 + dx, y1, "#64748b", "KHÔNG roll · giữ vàng lấy lãi", {"cho": "trai", "loai": "giu_vang"}))

        # 2. Quét màn hình chọn Lõi theo nhịp (0.5s khi shop ẩn, 1.2s khi shop mở) để không làm chậm roll
        now = time.time()
        aug_gap = 0.5 if shop_now is None else 1.2
        if now - getattr(self, "_last_aug_chk", 0.0) > aug_gap:
            self._last_aug_chk = now
            aug_cards = read_augments(img)
            if aug_cards and any(len(c["name"]) >= 2 for c in aug_cards):
                aug_c = ctx.get("aug") or {}
                if self.vong:
                    # Đọc được vòng thì biết chắc đây là lượt lõi thứ mấy (thanh vòng mờ đi lúc chọn lõi nên vòng nhớ được là
                    # vòng ngay trước đó: 1-4 / 2-1 → lượt 1, 3-1 / 3-2 → lượt 2, 4-1 / 4-2 → lượt 3)
                    aug_c = dict(aug_c, pick=1 if self.vong[0] <= 2 else 2 if self.vong[0] == 3 else 3)
                sig = (aug_c.get("branch"), aug_c.get("stage"), aug_c.get("pick"),
                       tuple(a.get("en") for a in aug_c.get("chosen") or []),
                       tuple(sorted((aug_c.get("items") or {}).items())),
                       # lõi Ấn đang "★★ thiếu mốc" hay đã đủ mốc (trang tính theo đội đang xếp): đổi thì chấm lại
                       tuple(sorted(k for k, v in (aug_c.get("rec_why") or {}).items() if str(v).startswith("★★"))),
                       tuple(sorted(aug_c.get("rec") or [])),
                       tuple((c["name"], c["can_roll"]) for c in aug_cards))
                if sig != self.prev_aug_sig or not self.last_aug:
                    self.last_aug = rank_augments(aug_cards, aug_c)
                    self.prev_aug_sig = sig
                self.last_aug_time = now
            elif now - self.last_aug_time > 2.0:
                self.last_aug = None
                self.prev_aug_sig = None

        if self.last_aug and now - self.last_aug_time <= 2.0:
            for item in self.last_aug["cards"]:
                c = AUG_CENTERS[item["idx"]]
                if item["action"] == "CHỌN":
                    boxes.append((c - 154, 290, c + 154, 835, "#22c55e", f"★ CHỌN ({item['tier']})"))
                elif item["action"] == "ĐỔI":
                    lbl = "↻ ĐỔI (sai bài)" if item.get("bad") else "↻ ĐỔI (ROLL)"
                    boxes.append((c - 154, 290, c + 154, 835, "#f59e0b", lbl))
                elif item["action"] == "TRÁNH":
                    boxes.append((c - 154, 290, c + 154, 835, "#ef4444", "✗ TRÁNH (sai bài)"))

        # 3. Màn hình "Chọn Một" dưới đáy (lò rèn / tạo tác / ấn...): thay chỗ shop → quét 2–3 lần/giây khi không thấy shop.
        #    Khoanh thẻ điểm cao nhất "CHỌN → tướng"; thẻ điểm ≤ 3 (sai bài) khoanh đỏ. Bảng điểm do trang web gửi (aug.do_chon).
        if shop_now is None and time.time() - self._chon_luc >= 0.35:
            self._chon_luc = time.time()
            tam = _tam_chon(img)
            if not tam:
                self.last_chon = None
                self._chon_sig = None
            else:
                g = np.asarray(img.crop((tam[0] - 28, 900, tam[-1] + 28, 960)).convert("L").resize((32, 4)))
                sig = (len(tam), tuple((g // 24).ravel().tolist()))
                if sig != self._chon_sig:
                    self._chon_sig = sig
                    cards = read_item_choice(img)
                    diem = (ctx.get("aug") or {}).get("do_chon") or {}
                    self.last_chon = rank_item_choice(cards, diem) if cards and diem else cards
        if self.last_chon and shop_now is None:
            co = [c for c in self.last_chon if "diem" in c]
            if co:
                tot = max(co, key=lambda c: c["diem"])
                for c in co:
                    x = c["x"]
                    if c is tot:
                        boxes.append((x - 112, 905, x + 112, 1050, "#22c55e", f"CHỌN{' → ' + c['u'] if c['u'] else ''}", {"cho": "duoi", "loai": "chon_do"}))
                    elif c["diem"] <= 3:
                        lbl = "🚫 CẦN NÉ" if str(c.get("ly") or "").startswith("🚫") else "✗ không hợp bài"
                        boxes.append((x - 112, 905, x + 112, 1050, "#ef4444", lbl, {"cho": "duoi", "loai": "chon_do"}))

        # 5. Thanh HUD mini gọn ở góc trên trái (không che thanh vòng): báo bài đang theo, dự phòng, vòng quái, chuỗi thắng/thua, tụt máu & mốc lãi
        if shop_now is not None and not self.last_aug:
            parts = []
            ten_bai = (aug_k.get("comp_name") or "").split(" (")[0]
            if ten_bai:
                parts.append(f"🎯 {ten_bai}")
            if aug_k.get("dp_ten"):
                parts.append(aug_k["dp_ten"])
            if self.streak >= 3:
                parts.append(f"🔥 Thắng {self.streak}")
            elif self.streak <= -3:
                parts.append(f"❄ Thua {abs(self.streak)}")
            mau_hud = "#38bdf8"
            la_quai = bool(self.vong and (self.vong[0] == 1 or self.vong[1] == 7))
            if self._hp_drop >= 15 and not la_quai:
                parts.append(f"⚠ Vừa mất -{self._hp_drop} máu · xếp lại bài & ghép đồ!")
                mau_hud = "#ef4444"
            elif self.streak <= -3 and self.hp is not None and self.hp <= 55 and not la_quai:
                parts.append(f"⚠ Thua {abs(self.streak)} · máu {self.hp} → giữ máu ngay!")
                mau_hud = "#ef4444"
            elif la_quai:
                parts.append("👾 Vòng quái · giữ vàng đừng roll")
                mau_hud = "#a855f7"
            elif self.vong == (4, 1) and self.cap and self.cap <= 7:
                parts.append("⚡ Vòng sau 4-2: Lõi + Lên C8 xả tiền")
                mau_hud = "#facc15"
            elif self.gold is not None and 8 <= self.gold < 50 and self.gold % 10 in (8, 9) and not mau_thap:
                moc_lai = ((self.gold // 10) + 1) * 10
                parts.append(f"🪙 thiếu {moc_lai - self.gold}v lấy lãi {moc_lai}v")
                mau_hud = "#facc15"
            elif self.cap and self.vong:
                ke = [m for m in (aug_k.get("lv_moc") or []) if len(m) >= 3 and not m[3] and int(m[0]) == self.cap + 1]
                if ke:
                    parts.append(f"⬆ C{ke[0][0]} ở {ke[0][1]}-{ke[0][2]}")
            if parts:
                boxes.append((12, 10, 420, 36, mau_hud, " · ".join(parts), {"cho": "goc"}))

        # 4. Vòng đi chợ (x-4 từ giai đoạn 2, không có shop): bảng chữ ở góc dưới trái, chỗ khán giả đứng nên không che gì
        if shop_now is None and self.vong and self.vong[0] >= 2 and self.vong[1] == 4 and not self.last_aug and not self.last_chon:
            chu = chu_di_cho((ctx.get("aug") or {}).get("cho"), self.vong[0])
            if chu:
                boxes.append((20, 860, 420, 1040, "#fbbf24", chu, {"cho": "bang", "loai": "di_cho"}))

        # Màn hình kết thúc trận (không có shop): đọc hạng, ~2 lần/giây là đủ
        hang = None
        if shop_now is None and time.time() - self._hang_luc >= 0.5:
            self._hang_luc = time.time()
            h = read_hang(img)
            if h and h == self._hang_tam:
                hang = h
            self._hang_tam = h

        return {
            "hang": hang,
            "shop": shop_now,
            "bought": bought,
            "moi": moi,
            "uu_tien": uu_tien,
            "augments": self.last_aug,
            "boxes": boxes,
            "gold": self.gold,
            "hp": self.hp,
            "round": f"{self.vong[0]}-{self.vong[1]}" if self.vong else None,
            "level": self.cap,
            "xp": self.xp,
            "chon": self.last_chon,
            "mo_khoa": sorted(self.mo_khoa),
            "so_roll": self.so_roll,
            "streak": self.streak,
        }
