"""Gợi ý mua. Bảng tướng chép từ thẻ shop trong ảnh của người chơi (mùa 19, chưa đủ tướng)."""
import collections, difflib, json, re
from concurrent.futures import ThreadPoolExecutor

UNITS = {k: v.split(",") for k, v in {
    "Kayn": "Heartsteel,Đồ Tể", "Gnar": "Pentakill,Xạ Thuật Sư", "Olaf": "Pentakill,Rock,Dũng Sĩ",
    "Elise": "Ionic Spark,Hát Chính,Collab", "Sett": "Heartsteel,Hát Chính", "Lucian": "Jazz,Hitmaker,Encore",
    "Illaoi": "Illbeats,Hát Chính", "Lux": "Ionic Spark,Phi Thường", "Varus": "Rock,Encore",
    "Kennen": "True Damage,Vệ Sĩ", "Zoe": "Beach Pop,Pháp Sư,Collab", "Swain": "Rock,Pháp Sư,Hát Chính",
    "Lillia": "K/DA,Vệ Sĩ", "Ziggs": "Hyperpop,Pháp Sư,Tốc Kích", "Yunara": "Ionic Spark,Tốc Kích",
    "Annie": "Ionic Spark,Pháp Sư,Dũng Sĩ", "Katarina": "Cổ Điển,Đồ Tể,Collab", "Briar": "Ionic Spark,Đồ Tể", "Jax": "EDM,Vệ Sĩ,Tốc Kích",
    "Amumu": "Emo", "Karthus": "Pentakill,Pháp Sư,Collab",
    "Camille": "Rock,Đồ Tể", "Nasus": "Cổ Điển,Vệ Sĩ", "Taric": "Beach Pop,Dũng Sĩ,Collab",
    "Neeko": "K/DA,Encore,Phi Thường"}.items()}
TRAITS = sorted({t for v in UNITS.values() for t in v} | {"Nhạc Sĩ", "EDM", "Ngoại Đạo", "Biến Đạo", "Emo"})


def fix_name(n):
    """Sửa lỗi chữ nhỏ (llaoi -> Illaoi). Tướng lạ thì giữ nguyên."""
    if not n: return n
    import meta
    n = n.replace(chr(161), "i")
    for u in meta.UNITS:                               # rác sau tên (Rakan xa -> Rakan)
        if n.startswith(u) and (len(n) == len(u) or not n[len(u)].isalpha()): return u
    hit = difflib.get_close_matches(n, meta.UNITS, 1, 0.75)
    return hit[0] if hit else n


def read_traits_row(img, i, ocr, prep):
    y = 264 + round(52.8 * i)
    im, peak = prep(img, (108, y, 245, y + 27))
    if peak < 110: return None
    for lang, pic in (("vie", im), ("vie_best", im), ("vie", None), ("vie_best", None)):
        if pic is None: pic = prep(img, (108, y - 2, 225, y + 29))[0]
        t = re.sub(r"^[^A-Za-zÀ-ỹĐđ]+", "", ocr(pic, 7, lang=lang)).strip()
        hit = difflib.get_close_matches(t, TRAITS, 1, 0.72)
        if hit: return hit[0]
    return None


def read_traits(img, ocr, prep):
    """Tên tộc hệ ở cột trái -> có trong đội. Dòng không khớp tên nào thì bỏ."""
    row = lambda i: read_traits_row(img, i, ocr, prep)
    with ThreadPoolExecutor(5) as ex: return [t for t in ex.map(row, range(9)) if t]


def learn_cards(img, shop, dx, ocr, prep, variants, slots, file):
    """Tướng chưa có trong bảng: đọc tộc hệ trên thẻ shop, nhớ lại cho lần sau."""
    try: mem = json.loads(file.read_text(encoding="utf8"))
    except (OSError, ValueError): mem = {}
    for n, x in zip(shop, slots):
        import meta
        if not n or fix_name(n) in meta.UNITS or fix_name(n) in UNITS or len(mem.get(n, [])) >= 3: continue
        got = set(mem.get(n, []))
        for y in (960, 986, 1012):
            votes = []
            for v in list(variants(img, (x + dx + 32, y, x + dx + 150, y + 27)))[1::2]:
                t = re.sub(r"^[\W\d_]+", "", ocr(v, 7)).strip()
                h = difflib.get_close_matches(t, TRAITS, 1, 0.8)
                if h: votes.append(h[0])
            if votes: got.add(max(votes, key=votes.count))
        if got != set(mem.get(n, [])):
            mem[n] = sorted(got); file.write_text(json.dumps(mem, ensure_ascii=False), encoding="utf8")
    return mem


def bought(log_file):
    """Đếm tướng đã mua: ô shop từ có tên thành trống, các ô khác giữ nguyên. Chưa trừ được lúc bán."""
    own, prev, pg = collections.Counter(), None, None
    try: lines = open(log_file, encoding="utf8").read().splitlines()
    except (OSError, TypeError): return own
    for line in lines:
        try: d = json.loads(line); shop, gold = d["shop"], d["gold"]
        except (ValueError, KeyError): continue
        if not shop: continue
        shop = [fix_name(x) for x in shop]
        if prev:
            diff = [(a, b) for a, b in zip(prev, shop) if a != b]
            paid = None not in (gold, pg) and gold < pg     # phải có tiền giảm: tránh lúc shop nháy trống
            if paid and 1 <= len(diff) <= 2 and all(a and b == "" for a, b in diff): own.update(a for a, _ in diff)
        if not any(shop): continue
        prev, pg = shop, gold
    return own


FRONT, BACK = {"Vệ Sĩ", "Dũng Sĩ"}, {"Xạ Thuật Sư", "Pháp Sư", "Tốc Kích"}
FRONT_UNITS = {"Swain"}                             # bảng thông tin trong game ghi "Trước"


def old_sell_tips(own, traits, shop):
    """Tướng trên bàn luôn hiện đủ tộc hệ ở cột trái. Không có tộc hệ nào hiện = đang ở hàng chờ."""
    if not traits: return []
    pool = {fix_name(x) for x in shop or []}
    c = [n for n, k in own.items() if k == 1 and n in UNITS and n not in pool and not set(UNITS[n]) & set(traits)]
    return ["Có thể bán (nếu còn giữ): " + ", ".join(c[:3])] if c else []


def place_tips(own, traits):
    """Chỉ xét tướng có đủ tộc hệ đang hiện, tức là có thể đang ở trên bàn."""
    on = [n for n in own if n in UNITS and set(UNITS[n]) <= set(traits)]
    f = [n for n in on if n in FRONT_UNITS or set(UNITS[n]) & FRONT]
    b = [n for n in on if n not in f and set(UNITS[n]) & BACK]
    out = []
    if f: out.append("Hàng trước: " + ", ".join(f[:4]))
    if b: out.append("Hàng sau: " + ", ".join(b[:4]))
    return out


STEPS = {"Heartsteel": (1, 3, 5, 7), "Hát Chính": (2, 4, 6), "Pháp Sư": (2, 4, 6), "Phi Thường": (2, 3, 4, 5), "Encore": (2, 4), "Vệ Sĩ": (2, 4, 6)}   # chép từ ảnh trong game


def read_counts(img, ocr, prep):
    """{tộc hệ: (đang có, mốc kế)}; mốc kế = None nếu không rõ."""
    def row(i):
        y = 264 + round(52.8 * i)
        one = read_traits_row(img, i, ocr, prep)
        if not one: return None
        for x2 in (180, 245):
            m = re.fullmatch(r"(\d)/(\d)", ocr(prep(img, (108, y + 20, x2, y + 44))[0], 7, "0123456789/", "eng_fast"))
            if m and int(m[1]) < int(m[2]): return one, (int(m[1]), int(m[2]))
        c = ocr(prep(img, (111, y + 6, 132, y + 33))[0], 10, "0123456789", "eng_fast")
        if c.isdigit() and one in STEPS:
            return one, (int(c), next((k for k in STEPS[one] if k > int(c)), None))
        return one, (None, None)
    from reader import gate                         # dòng nào chữ không đổi thì dùng lại kết quả cũ
    kept = lambda i: gate.get(("trait", i), img, (108, 262 + round(52.8 * i), 245, 308 + round(52.8 * i)), lambda: row(i))
    with ThreadPoolExecutor(5) as ex: return dict(r for r in ex.map(kept, range(9)) if r)


def reach(name, counts, table):
    """Các mốc đạt được nếu thêm 1 tướng này vào bàn."""
    return [f"{t} {counts[t][1]}" for t in table.get(name, []) if t in counts and None not in counts[t] and counts[t][0] + 1 >= counts[t][1]]


def buy_tips(shop, counts, seen, gold, table=UNITS):
    """Chỉ gợi ý khi lên sao được hoặc đủ một mốc tộc hệ."""
    if not shop or not any(shop): return []
    out = []
    for n, c in collections.Counter(x for x in shop if x).items():
        have, s, why = seen[n], 0, []
        if have + c >= 3: s += 10; why.append("đủ 3 con lên sao")
        elif have + c == 2: s += 3; why.append("thành một đôi")
        got = reach(n, counts, table)
        if got:
            maybe = set(table[n]) <= set(counts)
            s += 2 if maybe else 5
            why.append("đủ mốc " + ", ".join(got) + (", nếu trên bàn chưa có" if maybe else ""))
        if s: out.append((s, n, why))
    out.sort(key=lambda x: -x[0])
    return [f"{'MUA' if s >= 8 else 'Xem xét'}: {n} ({'; '.join(w)})" for s, n, w in out[:2]] or ["Shop: chưa thấy con nào đáng mua"]


def lineup_tips(units, counts, table, same):
    """Từ hàng chờ, chỉ với tướng đã biết tên: ai vào đội, ai dự bị, ai khỏi lên sao."""
    into, keep, skip = [], [], []
    for i, n, sig in units:
        if not n or n not in table: continue
        got = reach(n, counts, table)
        pair = any(j != i and same(sig, t) for j, _, t in units)
        if got: into.append(f"{n} (đủ {got[0]})")
        elif pair: keep.append(n)
        elif not set(table[n]) & set(counts): skip.append(n)
    u = lambda l: ", ".join(dict.fromkeys(l))
    return [f"{k}: {u(v)}" for k, v in (("Thử vào đội", into), ("Dự bị (có đôi)", keep), ("Khỏi lên sao", skip)) if v]
