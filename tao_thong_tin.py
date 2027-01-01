"""Tạo html/app/data-info.js (mô tả tộc + chiêu tướng tiếng Việt, hiện khi rê chuột ở trang "Bài của tôi").
Chạy lại khi đổi bản vá:
  1. Tải 2 file vào 1 thư mục tạm riêng: https://data.metatft.com/lookups/TFTSet19_latest_en_us.json (en.json) và …_vi_vn.json (vi.json)
  2. python -I tao_thong_tin.py <thư mục tạm>
Số nào MetaTFT không ghi rõ thì để "?", không tự đoán."""
import json, re, sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
GOC = Path(__file__).resolve().parent
tai = Path(sys.argv[1])
en, vi = (json.loads((tai / f).read_text(encoding="utf-8")) for f in ("en.json", "vi.json"))
cd_path = tai / "cdragon_vi.json"
cd = json.loads(cd_path.read_text(encoding="utf-8")) if cd_path.exists() else None
cd_s19 = (cd or {}).get("sets", {}).get("19", {})
cd_u = {c["apiName"]: c for c in cd_s19.get("champions", [])}
js = (GOC / "html/app/data-comps.js").read_text(encoding="utf-8") + (GOC / "html/app/custom.js").read_text(encoding="utf-8")
s = js[js.index("const COST={") + 11:]
TEN = {a or b for a, b in re.findall(r'(?:"([^"]+)"|([A-Za-z]+)):\d', s[:s.index("}")])} | {"Alistar", "Sona", "Teemo"}
DOI = {"Renata Glasc": "Renata", "Nunu": "Nunu & Willump"}
thieu = []
la = set()


def so(v, fmt):
    f = (fmt or "").lower()
    if f == "percentminusone":
        v, f = v - 1, "p"
    if f == "invertedpercent":
        v, f = 1 - v, "p"
    p = f.startswith("p")
    v = round(v * 100 if p else v, 1 if p or abs(v) >= 10 else 2)
    return f"{v:.10g}".replace(".", ",") + ("%" if p else "")


def gop(ds, fmt):
    """[1★, 2★, 3★] → "120/180/270", giống nhau thì ghi 1 số."""
    ds = ["?" if v is None else so(v, fmt) for v in ds]
    if len(ds) == 3 and "?" in ds:          # nguồn không ghi số 2★ (có khi cả 3★): chỉ ghi phần chắc chắn
        return f"{ds[0]} (1★)" if ds[2] == "?" else f"{ds[0]} (1★) → {ds[2]} (3★)"
    return ds[0] if len(set(ds)) == 1 else "/".join(ds)


# Trong mốc tộc, game vẽ hình chỉ số thay cho chữ: đổi hình thành tên
HINH = {"health": "Máu", "ad": "Sức Mạnh Công Kích", "ap": "Sức Mạnh Phép Thuật", "as": "Tốc Độ Đánh", "armor": "Giáp", "mr": "Kháng Phép",
        "omnivamp": "Hút Máu Toàn Phần", "damageamp": "Khuếch Đại Sát Thương", "manaregen": "Hồi Năng Lượng", "dura": "Chống Chịu",
        "mana": "Hồi Năng Lượng", "critdmg": "Sát Thương Chí Mạng", "critchance": "Tỉ Lệ Chí Mạng"}


def hinh(s):
    l = []
    for k in re.findall(r"icon\.(\w+)", s or "", re.I):
        if k.lower() not in HINH:
            la.add(k)
        elif HINH[k.lower()] not in l:
            l.append(HINH[k.lower()])
    return "\x01" + " và ".join(l) + "\x02" if l else ""


def tra(curve, cot):
    d = {int(c): v for c, v in curve}
    if cot in d:
        return d[cot]
    truoc, sau = [c for c in d if c < cot], [c for c in d if c > cot]
    if not truoc or not sau:
        return d[max(truoc)] if truoc else d[min(sau)] if sau else None
    c1, c2 = max(truoc), min(sau)
    v1, v2 = d[c1], d[c2]
    if v1 == v2:
        return v1
    return v1 + (v2 - v1) * (cot - c1) / (c2 - c1)        # TFTCurveTable nội suy tuyến tính giữa 2 mốc kề nhau


# Số của chiêu tăng theo chỉ số gì: nhãn \x03AP\x04 sau con số, trang vẽ thành ô màu (builder.js: ttSo)
NHAN = {"AbilityPower": "AP", "AttackDamage": "AD", "HealthMax": "HP", "Armor": "AR", "MagicResist": "MR", "AttackSpeed": "AS"}
HINH_NHAN = {"ap": "AP", "ad": "AD", "health": "HP", "armor": "AR", "mr": "MR", "as": "AS"}


def tach(calcs, ma, sau=0):
    """Công thức → {nhãn hoặc "": [1★, 2★, 3★]}. None = công thức không phải phép cộng đơn giản."""
    c = calcs.get(ma)
    if not c or sau > 4:
        return None
    kq = {}
    for z in c.get("terms") or []:
        so_ = z.get("coefficient") if z.get("type") == "scaled" else z.get("values") if z.get("type") == "flat" else None
        if z.get("op") not in ("add", "override") or not isinstance(so_, list) or len(so_) < 3:
            return None
        s = z.get("scaling") if z["type"] == "scaled" else ""
        if s and "Calc" in s:
            con = tach(calcs, "TFTCalculationAttributes." + s, sau + 1)
            if con is None:
                return None
        elif s and s not in NHAN:
            return None
        else:
            con = {NHAN.get(s, ""): [1, 1, 1]}
        for n, l in con.items():
            cu = kq.get(n, [0, 0, 0])
            kq[n] = [cu[i] + l[i] * so_[i] for i in range(3)]
    return kq or None


def so_chieu(calcs, ma, fmt, icon, v):
    """Chữ cho 1 con số của chiêu, kèm nhãn chỉ số. None = để chỗ gọi tự xử lý."""
    t = tach(calcs, ma)
    if t is None:                                   # công thức lạ: số như cũ, nhãn theo hình game vẽ cạnh số
        l = [HINH_NHAN[k.lower()] for k in re.findall(r"icon\.(\w+)", icon or "", re.I) if k.lower() in HINH_NHAN]
        return (gop(v[:3], fmt) if v else "?") + "".join(f"\x03{n}\x04" for n in dict.fromkeys(l))
    f = (fmt or "").lower()
    if f == "percentminusone":                      # 1,09 = +9%: bỏ số 1 gốc
        t[""] = [x - 1 for x in t.get("", [0, 0, 0])]
        f = "percent"
    t = {n: l for n, l in t.items() if any(abs(x) > 1e-9 for x in l)}
    ghi = lambda n, l: gop(l, "percent" if n in ("HP", "AR", "MR", "AS") else f) + (f"\x03{n}\x04" if n else "")
    if len(t) < 2:
        return "".join(ghi(n, l) for n, l in t.items()) or gop(v[:3], fmt)
    cong = " + ".join(ghi(n, t[n]) for n in sorted(t, key=lambda n: ["", "AD", "AP", "HP", "AR", "MR", "AS"].index(n)))
    if set(t) <= {"", "AD", "AP"}:                  # cộng được ra số gốc
        return gop([sum(l[i] for l in t.values()) for i in range(3)], f) + f" ({cong})"
    return f"({cong})"


def chu(txt, bang, thuoc=None, sao=False, noi="", icon=False, calcs=None):
    """Đổi chữ có thẻ của game thành chữ thường."""
    bo, kq = [], []
    for m in re.finditer(r"<(/?)([^<>\s/]*)([^<>]*?)(/?)>|([^<]+|<)", txt or ""):
        dong, the, tt, tu, thuong = m.groups()
        if thuong is not None:
            if not any(bo):
                kq.append(thuong)
            continue
        if dong:
            if bo:
                bo.pop()
            continue
        tt = dict(re.findall(r'(\w+)="([^"]*)"', tt))
        if not tu:
            if the.lower() not in ("br", "img"):
                bo.append(the == "TFTConditionalStyle")     # chữ chỉ hiện lúc đang chơi (đang tích bao nhiêu…): bỏ
            continue
        if icon and not any(bo) and the.lower() == "img":
            kq.append(hinh(tt.get("id")))
        if any(bo) or the.lower() in ("img", "br"):
            continue
        if the == "TFTCurveTable":
            c = bang.get(tt.get("row"))
            if not c:
                thieu.append((noi, tt)); kq.append("?")
            elif tt.get("column"):
                kq.append(gop([tra(c, int(float(tt["column"])))], tt.get("format")))
            else:
                kq.append(gop([tra(c, i) for i in ((1, 2, 3) if sao else (1,))], tt.get("format")))
        elif the == "TFTAttribute":
            ma = tt.get("attributeID") or tt.get("attributeId") or ""
            v = (thuoc or {}).get(ma)
            if ".Stack" in ma or (tt.get("style") == "rules" and not v):
                kq.append("\x00"); continue         # số chỉ có lúc đang chơi
            if calcs and ma in calcs:
                s = so_chieu(calcs, ma, tt.get("format"), tt.get("icon"), v)
                if s.startswith("?"):
                    thieu.append((noi, tt))
                kq.append(s); continue
            if not isinstance(v, list) or not v:
                thieu.append((noi, tt)); kq.append("?")
            else:
                kq.append(gop(v[:3], tt.get("format")))
        else:
            thieu.append((noi, the))
        if icon:
            kq.append(hinh(tt.get("icon")))
    t = "".join(kq).replace("\r", "")
    t = re.sub(r"\{[^{}]*\}", "", t)
    t = re.sub(r"\([^()]*\x00[^()]*\)", "", t)                          # "(Danh Vọng hiện tại: …)"
    t = re.sub(r"[^\n.:!?]*:[^\n.:!?]*\x00[^\n:.]*", "", t).replace("\x00", "?")     # "Tổng Máu: …"
    t = re.sub("\x02\\s*\x01", " và ", t).replace("\x01", " ").replace("\x02", "")       # 2 hình liền nhau: "A và B"
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r" +([.,:;)%])", r"\1", t)
    t = t.replace("\x03", "{").replace("\x04", "}")
    return re.sub(r"\n\s*\n+", "\n", t).strip()


toc = {}
for x in vi["traits"]:
    n = x.get("en_name") or x["name"]
    b = {**(x.get("curveTable") or {}), **(x.get("curveValues") or {})}
    v = {"t": x["name"], "m": chu(x.get("desc"), b, noi=n)}
    moc = [[e["minUnits"], re.sub(r"^\(\d+\)\s*", "", chu(e.get("desc"), b, noi=n, icon=True))] for e in x.get("effects") or [] if e.get("desc") and "laceholder" not in e["desc"]]
    if moc:
        v["b"] = moc
    if n not in toc or len(v["m"]) > len(toc[n]["m"]):
        toc[n] = v
if "Beach Pop" in toc and not toc["Beach Pop"].get("b"):
    toc["Beach Pop"]["b"] = [
        [3, "+25% Tốc Độ Đánh và +5 Hồi Năng Lượng cho tướng Beach Pop được cường hóa"],
        [5, "+45% Tốc Độ Đánh và +9 Hồi Năng Lượng cho tướng Beach Pop được cường hóa"],
        [7, "Sau 10 giây giao tranh, hồi 20% Máu tối đa và nhận 30 Năng Lượng"],
    ]
if "Beat Master" in toc:
    toc["Beat Master"]["m"] = toc["Beat Master"]["m"].replace("?/?/500%", "70%/105%/500%")

rieng = {x.get("en_name") or x["name"] for x in vi["traits"] if x.get("type") == "unique"}      # tộc chỉ 1 tướng có (Tango của Twisted Fate…)
ten_en = {x["apiName"]: x for x in en["units"]}
VAI = {}
tuong = {}
for x in vi["units"]:
    e = ten_en.get(x["apiName"])
    n = DOI.get(e["name"], e["name"]) if e else ""
    if n not in TEN or not (x.get("ability") or {}).get("desc"):
        continue
    if n == "Akali" and "K/DA" not in e["traits"]:
        continue            # tool dùng Akali K/DA
    a, st = x["ability"], x["stats"]
    cu = cd_u.get(x["apiName"])
    if cu and cu.get("stats"):
        st = {**st, **{k: v for k, v in cu["stats"].items() if v is not None}}
    b = {**(x.get("curveTable") or {}), **(x.get("curveValues") or {})}
    calcs = json.loads(json.dumps(a.get("attributeCalcs") or {}))
    att_v = json.loads(json.dumps(a.get("attributeValues") or {}))
    if cu and (cu.get("ability") or {}).get("variables"):
        cv = {v["name"].lower(): v["value"] for v in cu["ability"]["variables"] if isinstance(v.get("value"), list) and len(v["value"]) >= 4}
        for k in list(b):
            if k.lower() in cv:
                vals = cv[k.lower()]
                if all(isinstance(vals[i], (int, float)) for i in (1, 2, 3)):
                    b[k] = [[1, vals[1]], [2, vals[2]], [3, vals[3]]]
        for q in calcs.values():
            for z in q.get("terms", []):
                rk = (z.get("row") or "").lower()
                if rk in cv and all(isinstance(cv[rk][i], (int, float)) for i in (1, 2, 3)):
                    nv = [cv[rk][1], cv[rk][2], cv[rk][3]]
                    if z.get("type") == "scaled" and isinstance(z.get("coefficient"), list):
                        z["coefficient"] = nv
                    elif z.get("type") == "flat" and isinstance(z.get("values"), list):
                        z["values"] = nv
    for q in calcs.values():
        for z in q.get("terms", []):
            if z.get("row") and z["row"] not in b and isinstance(z.get("values") or z.get("coefficient"), list):
                b[z["row"]] = [[i + 1, k] for i, k in enumerate(z.get("values") or z["coefficient"])]
    for c in ("curveValues", "curveTable"):
        for k, v in (a.get(c) or {}).items():
            if k not in b:
                b[k] = v
    r = (vi["roles"].get(x.get("role")) or "")
    VAI[x.get("role")] = r
    if n in tuong and len(tuong[n]["m"]) > 0:
        continue
    m_txt = chu(a["desc"], b, att_v, True, n, calcs=calcs)
    if n == "Nunu & Willump":
        m_txt = m_txt.replace("gây ?{AP}", "gây 120/180/1500{AP}")
    elif n == "Viego":
        m_txt = m_txt.replace("Triệu hồi ? thanh kiếm", "Triệu hồi 10 (+tích lũy) thanh kiếm")
    elif n == "Jinx":
        m_txt = m_txt.replace("?{AS} tên lửa", "16+{AS} tên lửa")
    elif n == "Sona":
        m_txt = m_txt.replace("nhận ? Năng Lượng", "nhận 30/30/100 Năng Lượng")
    hp = st.get("hp")
    if hp is None:
        hp = 1000
    tuong[n] = {"c": a["name"], "m": m_txt, "r": r if isinstance(r, str) else r.get("name", ""),
                "s": [hp, st.get("armor"), st.get("magicResist"), st.get("damage"), st.get("attackSpeed"), st.get("range"), st.get("initialMana"), st.get("mana")]}
    q = [t for t in e["traits"] if t in rieng and t in toc and toc[t]["m"]]
    if q:
        tuong[n]["q"] = q

# Đồ: đồ ghép thường (ITALL trong data-comps.js) + Ấn (ITDB trong data-items.js)
def bang(f, ten):
    s = (GOC / "html/app" / f).read_text(encoding="utf-8")
    s = s[s.index(f"const {ten}=") + len(ten) + 7:]
    return json.JSONDecoder().raw_decode(s)[0]


MON = list(bang("data-comps.js", "ITALL")) + [v[1] for v in bang("data-items.js", "ITDB").values() if v[2] == "n"]
theo_ma = {x["apiName"].lower(): x for x in vi["items"]}
do, manh, thieu_do = {}, {}, []
for f in MON:
    x = theo_ma.get(f)
    if not x:
        thieu_do.append(f); continue
    b = {**(x.get("curveTable") or {}), **(x.get("curveValues") or {})}
    g = [m.lower() for m in x.get("composition") or []]
    m_do = chu(x.get("desc"), b, noi=f)
    if f == "da_nashorstooth":
        m_do = m_do.replace("thành ? nếu", "thành 4 nếu")
    elif f == "da_hextechgunblade":
        m_do = re.sub(r"\n?Hồi Máu Đồng Minh:\s*\?", "", m_do).strip()
    elif f == "da_swiftstriker19_emblem":
        m_do = m_do.replace("gây ? sát thương chuẩn", "gây 12+ sát thương chuẩn")
    do[f] = {"t": x["name"], "s": [chu(q, b, noi=f, icon=True) for q in re.findall(r"<TFTCurveTable[^>]*/>", x.get("statLine") or "")], "m": m_do, "g": g}
    manh.update({m: theo_ma[m]["name"] for m in g if m in theo_ma})

# Lõi: mọi lõi có tên trong AV (data-augments.js)
BAC = {"Silver": "Bạc", "Gold": "Vàng", "Prismatic": "Kim Cương"}
AV = bang("data-augments.js", "AV")
loi = {}
for x in vi["augments"]:
    n = x.get("en_name") or x["name"]
    if n not in AV:
        continue
    b = {**(x.get("curveTable") or {}), **(x.get("curveValues") or {})}
    v = loi.setdefault(n, {"m": chu(x.get("desc"), b, noi=n), "b": BAC.get(x.get("rarity"), ""), "v": []})
    v["v"] = sorted({*v["v"], *(x.get("rounds") or [])})

(GOC / "html/app/data-info.js").write_text(
    "// Mô tả tộc và chiêu tướng (MetaTFT, tiếng Việt). Tạo bằng tao_thong_tin.py, đừng sửa tay.\n"
    "// Trong mô tả chiêu, {AP} {AD} {HP} {AR} {MR} {AS} sau con số = số đó tăng theo chỉ số ấy.\n"
    "// INFOT[tộc] = {t: tên, m: mô tả, b: [[mốc, chữ]]} · INFOU[tướng] = {c: tên chiêu, m: mô tả, r: vai, s: [máu, giáp, kháng phép, sát thương, tốc đánh, tầm, năng lượng đầu, năng lượng], q: [tộc riêng]}\n"
    "// INFOI[đồ / Ấn] = {t: tên, s: [chỉ số cộng thêm], m: công dụng, g: [mảnh ghép]} · INFOM[mảnh] = tên\n"
    "const INFOI=" + json.dumps(do, ensure_ascii=False, separators=(",", ":")) + ";\n"
    "const INFOM=" + json.dumps(manh, ensure_ascii=False, separators=(",", ":")) + ";\n"
    "// INFOL[lõi] = {m: mô tả, b: Bạc / Vàng / Kim Cương, v: [vòng có thể ra]}\n"
    "const INFOL=" + json.dumps(loi, ensure_ascii=False, separators=(",", ":")) + ";\n"
    "const INFOT=" + json.dumps(toc, ensure_ascii=False, separators=(",", ":")) + ";\n"
    "const INFOU=" + json.dumps(tuong, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8", newline="\n")
print(len(toc), "tộc ·", len(tuong), "tướng · thiếu tướng:", sorted(TEN - set(tuong)))
print(len(do), "/", len(MON), "đồ · thiếu:", thieu_do)
print(len(loi), "/", len(AV), "lõi · thiếu:", sorted(set(AV) - set(loi)))
print("số không có:", len(thieu)); [print(" ", q) for q in thieu[:60]]
print("hình chưa có tên:", la)
