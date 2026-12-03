"""Đọc 3 lõi và xếp hạng theo mô tả. Không dùng tỉ lệ thắng, chỉ là luật đơn giản để tham khảo."""
import re
from concurrent.futures import ThreadPoolExecutor

CENTERS = (530, 960, 1390)


def read_augments(img, ocr, prep):
    """Trả về [(tên, mô tả)] hoặc None nếu không phải màn hình chọn lõi."""
    if not re.search(r"Ch.n\s*M.t", ocr(prep(img, (860, 182, 1060, 226))[0], 7)): return None
    def card(c):
        name = ocr(prep(img, (c - 132, 530, c + 132, 564))[0], 7)
        desc = ocr(prep(img, (c - 134, 574, c + 134, 722))[0], 6)
        return name.strip(), re.sub(r"\s+", " ", desc).strip()
    with ThreadPoolExecutor(3) as ex: return list(ex.map(card, CENTERS))


def score(name, desc, traits, hp):
    d, s, why = desc.lower(), 0.0, []
    late = re.search(r"sau khi \d+ người|bị loại|ở vòng|tích trữ|khi bắt đầu mỗi|mỗi giai đoạn|đầu mỗi giai", d)
    m = re.search(r"nhận (?:ngay )?(\d+) vàng", d)
    if not m and (k := re.search(r"(?:và|,) (\d+)\s+vàng\b(?! \d sao)", d)): m = k
    if m:
        g = int(m[1])
        if "bị loại" in d: s += 1.5; why.append(f"{g} vàng nhưng nhận muộn")
        else: s += min(g / 4, 4); why.append(f"có {g} vàng")
    m = re.search(r"nhận thêm (\d+) vàng.*giai đoạn", d)
    if m: s += 2; why.append(f"thêm {m[1]} vàng mỗi giai đoạn")
    if re.search(r"nhận 1 (?!tướng|hình nhân|ấn)\w", d): s += 2; why.append("cho trang bị/đồ ngay")
    if re.search(r"\d ấn\b", d): s += 1; why.append("cho Ấn")
    if re.search(r"nhận \d+ tướng|bản sao", d): s += 1.5; why.append("cho tướng")
    k = re.search(r"(\d) giai đoạn tiếp theo.*(?:một lần nữa|lần nữa)", d)
    if k: s += 1.5 * int(k[1]); why.append(f"nhận lại {k[1]} lần nữa")
    if re.search(r"tướng [45] vàng", d): s += 1.5; why.append("cho tướng giá cao")
    if re.search(r"\d+ xp", d): s += 1; why.append("cho XP")
    if re.search(r"sát thương|tốc độ đánh|máu|giáp|chống chịu", d): s += 1.5; why.append("mạnh khi đánh")
    hit = [t for t in traits if t.lower() in (name + " " + desc).lower()]
    if hit: s += 3; why.append("hợp " + ", ".join(hit))
    if late and hp is not None and hp < 50: s -= 1.5; why.append("máu thấp, lợi muộn dễ không kịp")
    if re.search(r"chính xác|thực hiện|nếu không", d): s -= 0.5; why.append("phải làm đúng điều kiện")
    return s, why


def can_roll(img):
    """Nút đổi dưới từng lõi còn dùng được (màu vàng nâu) hay đã dùng."""
    out = []
    for c in CENTERS:
        r, g, b = (sum(v) / 80 for v in zip(*[img.getpixel((c - 40 + i, 862 + 4 * j)) for i in range(0, 80, 4) for j in range(4)]))
        out.append(r > b * 1.5 and r > 50)
    return out


def augment_tips(cards, traits, hp, rolls=(False,) * 3):
    ok = [i for i, (n, d) in enumerate(cards) if len(d) > 15]
    if len(ok) < 3: return ["Chưa đọc rõ đủ 3 lõi, bạn tự chọn nhé"]
    place = ("TRÁI", "GIỮA", "PHẢI")
    rank = sorted(((*score(*cards[i], traits, hp), i) for i in ok), key=lambda x: -x[0])
    s, why, best = rank[0]
    out = [f"CHỌN LÕI BÊN {place[best]}" + (f" ({', '.join(why)})" if why else "")]
    roll = [place[i] for i in range(3) if i != best and rolls[i]]
    if roll: out.insert(0, "ĐỔI TRƯỚC: lõi " + " và ".join(roll) + " (giữ lõi " + place[best] + ")")
    if s - rank[1][0] < 1: out.append(f"(gần ngang lõi {place[rank[1][2]]})")
    return out
