"""Bảng tướng mùa 19 (tft.ninja, 1/12/2026) và đội hình (op.gg, seemeta, 3/12/2026, bản 19.1). Cập nhật khi có bản mới."""

RAW = {
    1: "Elise:Ionic Spark,Hát Chính:MT|Gnar:Pentakill,Xạ Thuật Sư:HS|Katarina:Cổ Điển,Đồ Tể:MF|Kayn:Heartsteel,Đồ Tể:AF|"
       "Kennen:True Damage,Vệ Sĩ:MT|Kobuko*:Hyperpop,Hát Chính:MT|Lillia:K/DA,Vệ Sĩ:MT|Neeko:K/DA,Encore,Phi Thường:MC|"
       "Olaf:Pentakill,Rock,Dũng Sĩ:AT|Sett:Heartsteel,Hát Chính:AT|Taric:Beach Pop,Dũng Sĩ:MT|Varus:Rock,Encore:AC|"
       "Yunara:Ionic Spark,Tốc Kích:AM|Ziggs:Hyperpop,Pháp Sư,Tốc Kích:MM|Zoe:Beach Pop,Pháp Sư:MC",
    2: "Annie:Ionic Spark,Pháp Sư,Dũng Sĩ:MT|Ashe*:Beach Pop,Tốc Kích:AM|Camille:Rock,Đồ Tể:AF|Ezreal:Heartsteel,Encore:AC|"
       "Gragas:K/DA,Dũng Sĩ:MT|Illaoi:Illbeats,Hát Chính:MT|Jax:EDM,Vệ Sĩ,Tốc Kích:MF|Karthus:Pentakill,Pháp Sư:MC|"
       "Lucian:Jazz,Hitmaker,Encore:AC|Lulu*:Hyperpop,Biến Đạo:MC|Lux:Ionic Spark,Phi Thường:MC|Nasus*:Cổ Điển,Vệ Sĩ:MT|"
       "Qiyana:True Damage,Ngoại Đạo:AF|Renata Glasc*:Cổ Điển,Biến Đạo:MC|Renekton:Beach Pop,Hát Chính:AT|"
       "Samira*:Cổ Điển,Ngoại Đạo,Xạ Thuật Sư:AC|Seraphine*:Indie:MC|Tristana*:Hyperpop,Hitmaker:AC",
    3: "Amumu:Emo:MT|Bard:Jazz,Tốc Kích:MM|Braum:Illbeats,Dũng Sĩ:MT|Briar:Ionic Spark,Đồ Tể:AA|Draven:Illbeats,Xạ Thuật Sư:AC|"
       "Ekko:True Damage,Dũng Sĩ,Phi Thường:MT|Evelynn*:K/DA,Ngoại Đạo:MF|Galio*:Jazz,Hát Chính:MT|K'Sante:Heartsteel,Vệ Sĩ:AT|"
       "Kai'Sa:K/DA,Xạ Thuật Sư:AM|Malzahar:Nhạc Sĩ,Phi Thường:MC|Senna:True Damage,Hitmaker:AC|Swain:Rock,Pháp Sư,Hát Chính:MT|"
       "Syndra*:Beach Pop,Biến Đạo:MC|Tibbers*:Ionic Spark,Vệ Sĩ:AT|Viego:Pentakill,Biến Đạo,Đồ Tể:AF",
    4: "Ahri:K/DA,Biến Đạo:MC|Alistar*:Đồng Quê:MT|Alune*:Heartsteel,Quản Lý,Phi Thường:MC|Aurora:Ionic Spark,Ngoại Đạo:MC|"
       "Garen:Synthwave,Biến Đạo:AT|Graves:Beach Pop,Ngoại Đạo:AF|Jhin:Cổ Điển,Encore:AS|Jinx*:Ionic Spark,Hitmaker:AM|"
       "Kayle*:Pentakill,Tốc Kích:MM|Leona:K/DA,Vệ Sĩ,Quản Lý:MT|Locke:Rock,Tốc Kích:MA|Mel:R&B,Pháp Sư:MC|"
       "Shyvana:Ionic Spark,Hát Chính:MT|Thresh*:Cổ Điển,Hát Chính:MT|Vayne*:Rock,Xạ Thuật Sư:AM|Wukong*:Cổ Phong:AT|"
       "Xayah:Cổ Phong,Hitmaker:AC|Yasuo*:True Damage,Đồ Tể:AF|Yone:Heartsteel,Đồ Tể:AF|Yorick:Pentakill,Dũng Sĩ:MT|"
       "Yuumi:Illbeats,Encore:MC|Zac*:Beach Pop,Dũng Sĩ:MT",
    5: "Akali*:K/DA:AA|Aphelios*:Heartsteel:AM|Dr. Mundo:Hãng Đĩa,Quản Lý:MT|Gwen*:Ionic Spark,Melodic Heart:MF|"
       "Janna*:Windblessed,Cổ Phong,Phi Thường:MC|Lee Sin*:Cổ Phong:AF|Miss Fortune:8-Bit,Hitmaker:AC|Mordekaiser*:Pentakill:MF|"
       "Nidalee:Mariachi,Biến Đạo:MF|Nunu & Willump:Disco,Hát Chính:MS|Pyke*:Rock,Ngoại Đạo:AF|Rell:R&B,Beat Master:MT|"
       "Taliyah*:Beach Pop,Encore:MC|Teemo*:Hyperpop,Hype Man:MC|Twisted Fate:Tango,Xạ Thuật Sư:MM|Vi:EDM,Dũng Sĩ:AF|"
       "Vladimir*:Cổ Điển,Pháp Sư:MF|Zeri:Goth,Tốc Kích:AC",
    7: "Baron Nashor*:One Monster Band:AF|Rakan*:Boy Band,Biến Đạo:MA|Smeech*:Jazz,Đồ Tể:AS|Sona*:Producer,Collab:MS",
}
UNITS, COST, ROLE, FRONT, KIND, LOCKED = {}, {}, {}, {}, {}, set()
for _c, _t in RAW.items():
    for _u in _t.split("|"):
        _n, _tr, _r = _u.split(":")
        if _n.endswith("*"): _n = _n[:-1]; LOCKED.add(_n)
        UNITS[_n], COST[_n] = _tr.split(","), _c
        ROLE[_n] = "tank" if _r[1] == "T" else "ap" if _r[0] == "M" else "ad"
        FRONT[_n], KIND[_n] = _r[1] in "TF", _r

# (tên, hạng trung bình, kiểu chơi, tướng, chủ lực, đồ của chủ lực). 5 đội dễ chơi, ổn định top 4 (người chơi đã duyệt 4/12/2026;
# số liệu tftanalytics, emblemcomp, metatft, hexandroll). Tên đồ theo mã game: PowerGauntlet = Chùy Nện, StatikkShiv = Trượng Hư Vô,
# UnstableConcoction = Găng Công Lý, GuardianAngel = Áo Choàng Bóng Tối, SpectralGauntlet = Evenshroud.
COMPS = [
    ("Hyperpop Ziggs", 4.17, "roll5", "Ziggs,Kobuko,Teemo,Seraphine,Lulu,Tristana,Garen,Swain", "Ziggs", "GuinsoosRageblade,JeweledGauntlet,PowerGauntlet"),
    ("Đồ Tể Viego", 4.03, "roll7", "Viego,Briar,Amumu,Camille,Garen,Kayn,Yasuo,Yone", "Viego", "UnstableConcoction,InfinityEdge,PowerGauntlet"),
    ("Vệ Sĩ Renata", 4.03, "roll6", "Renata Glasc,Jax,K'Sante,Nasus,Garen,Leona,Lillia,Tibbers", "Renata Glasc", "ArchangelsStaff,BlueBuff,HextechGunblade"),
    ("Ionic Spark Annie", 4.06, "roll6", "Annie,Aurora,Elise,Gwen,K'Sante,Lux,Shyvana,Tibbers", "Annie", "JeweledGauntlet,SpearOfShojin,PowerGauntlet"),
    ("Pentakill Kayle", 4.12, "thuong", "Kayle,Mordekaiser,Viego,Yorick,Olaf,Karthus,Gnar,Locke,Swain", "Kayle", "GuinsoosRageblade,JeweledGauntlet,StatikkShiv"),
]
COMPS = [dict(name=n, avg=a, kind=k, units=u.split(","), carry=c, items=i.split(",")) for n, a, k, u, c, i in COMPS]
# Đồ cho chủ lực phụ và tank (theo emblemcomp). RedBuff = Áo Choàng Lửa, Redemption = Giáp Tâm Linh, SpectralGauntlet = Giáp Vai Nguyệt Thần.
GEAR = {
    "Hyperpop Ziggs": {"Kobuko": "GargoyleStoneplate,GargoyleStoneplate,Redemption", "Teemo": "JeweledGauntlet,SpearOfShojin,PowerGauntlet"},
    "Đồ Tể Viego": {"Amumu": "GargoyleStoneplate,RedBuff,SpectralGauntlet", "Briar": "Bloodthirster,SteraksGage,TitansResolve"},
    "Vệ Sĩ Renata": {"K'Sante": "IonicSpark,RedBuff,WarmogsArmor", "Jax": "Bloodthirster,SpearOfShojin,TitansResolve", "Nasus": "IonicSpark,Redemption,RedBuff"},
    "Ionic Spark Annie": {"Tibbers": "GargoyleStoneplate,IonicSpark,RedBuff", "Gwen": "UnstableConcoction,Morellonomicon,StatikkShiv", "Shyvana": "GargoyleStoneplate,Redemption"},
    "Pentakill Kayle": {"Yorick": "GargoyleStoneplate,Redemption,WarmogsArmor", "Mordekaiser": "Bloodthirster,GuardianAngel,GuinsoosRageblade", "Viego": "Bloodthirster,SteraksGage,TitansResolve"},
}
for _c in COMPS: _c["gear"] = {_c["carry"]: _c["items"], **{u: v.split(",") for u, v in GEAR.get(_c["name"], {}).items()}}


def stars(c):
    """Số sao cần: đội reroll thì tướng đúng bậc giá đổi shop phải 3 sao, còn lại 2 sao."""
    tier = {"roll5": 1, "roll6": 2, "roll7": 3}.get(c["kind"])
    return {n: 3 if tier and COST.get(n) == tier else 2 for n in c["units"]}


def kinds(cost):
    """Số loại tướng có sẵn trong shop (chưa tính tướng phải mở khóa)."""
    return sum(1 for n, c in COST.items() if c == cost and n not in LOCKED)


class Target:
    """Đội hình nên hướng tới. Đã chọn thì giữ, trừ khi có đội khác hợp hơn rõ."""
    def __init__(self): self.comp = None

    def choose(self, own, level, stage, parts=(), stars=(), rnd=None):
        """parts: đồ đang có, {tên đồ ghép (bỏ TFT_Item_): điểm}; đội nào chủ lực cần đúng đồ đó thì được cộng."""
        w = parts if isinstance(parts, dict) else {p: 0.3 for p in parts}
        def score(c):
            s = sum(0.6 + 0.25 * min(COST[n], 5) for n in c["units"] if n in own) + (1.5 if c["carry"] in own else 0)
            s += 1.0 * sum(n in c["units"] for n in set(stars))                  # tướng 2 sao của đội: ưu tiên nhất
            s += min(3, sum(v for p, v in w.items() if p in c["items"])) - (c["avg"] - 4) * 2
            if c["carry"] in LOCKED and c["carry"] not in own: s -= 1.5            # chủ lực phải mở khóa mà chưa có
            s -= 0.3 * sum(n in LOCKED and n not in own for n in c["units"])
            if c["kind"].startswith("roll") and (stage >= 4 or level >= 8) and c["carry"] not in own: s -= 2
            return s
        rank = sorted(COMPS, key=score, reverse=True)
        late = bool(rnd and rnd >= "3-2")                                       # từ 3-2: đã chốt đội, chỉ đổi khi đội cũ gần như mất hết
        if self.comp is None or score(rank[0]) > score(self.comp) + (5 if late else 2): self.comp = rank[0]
        have = [n for n in self.comp["units"] if n in own]
        if len(have) < 3: self.comp = None; return None
        return self.comp

    def text(self, own):
        c = self.comp
        if not c: return []
        need = [n for n in c["units"] if n not in own]
        need.sort(key=lambda n: (n in LOCKED, n != c["carry"], -COST[n]))
        tank = max((n for n in c["units"] if ROLE[n] == "tank"), key=lambda n: COST[n], default=None)
        return [f"HƯỚNG: {c['name']} (có {len(c['units']) - len(need)}/{len(c['units'])}) · chủ lực {c['carry']}" + (f" · đỡ đòn {tank}" if tank else ""),
                "CẦN: " + ", ".join(n + (" (mở khóa)" if n in LOCKED else "") for n in need[:4])] if need else [f"HƯỚNG: {c['name']} đủ rồi"]


# Chiến thuật theo kiểu đội: cấp nên có từ vòng nào, đứng lại ở cấp nào để đổi shop (slow roll) và tới giai đoạn nào
STYLES = {
    "thuong": dict(ten="Lên cấp đều, có đủ đội thì chốt", cap={"2-1": 4, "2-5": 5, "3-2": 6, "4-1": 7, "4-5": 8}),
    "nhanh8": dict(ten="Lên cấp 8 nhanh (4-2), tới 8 mới đổi shop tìm tướng 4 vàng", cap={"2-1": 4, "2-5": 5, "3-2": 6, "4-1": 7, "4-2": 8}),
    "nhanh9": dict(ten="Lên cấp 9, giữ vàng, chỉ đổi shop khi máu thấp", cap={"2-1": 4, "2-5": 5, "3-2": 6, "4-1": 7, "4-2": 8, "5-5": 9}),
    "roll5": dict(ten="Đứng ở cấp 5, đổi shop phần vàng trên 50 để 3 sao tướng 1 vàng", cap={"2-1": 4, "2-5": 5, "4-5": 7, "5-5": 8}, dung=5, tu="3-1", den="4-5"),
    "roll6": dict(ten="Đứng ở cấp 6, đổi shop phần vàng trên 50 để 3 sao tướng 2 vàng", cap={"2-1": 4, "2-5": 5, "3-2": 6, "4-7": 7, "5-5": 8}, dung=6, tu="3-2", den="4-7"),
    "roll7": dict(ten="Đứng ở cấp 7, đổi shop phần vàng trên 50 để 3 sao tướng 3 vàng", cap={"2-1": 4, "2-5": 5, "3-2": 6, "4-1": 7, "5-5": 8}, dung=7, tu="3-5", den="5-5"),
}


def style(comp): return STYLES.get(comp["kind"] if comp else "", STYLES["thuong"])


def slow(st, level, rnd):
    """Đang ở lúc đứng lại đổi shop của chiến thuật này."""
    return bool(st.get("dung") == level and rnd and st["tu"] <= rnd < st["den"])


def goal(st, rnd, level, streak=0, hp=None):
    """Cấp nên có. Thắng liền 3 trận: lên sớm một cấp để giữ chuỗi. Thua liền, máu còn nhiều ở giai đoạn 2: khoan lên cấp, giữ vàng."""
    want = max([v for k, v in st["cap"].items() if rnd and k <= rnd], default=0)
    if slow(st, level, rnd): return want
    if streak >= 3 and rnd and "2-3" <= rnd < "4-2" and level == want: return want + 1
    if streak <= -3 and rnd and rnd[0] == "2" and hp is not None and hp >= 75: return min(want, 4)
    return want


def roll(level, gold, hp, stage, cheap, free, weak=False, st=None, rnd=None, streak=0):
    """Lệnh đổi shop; không cần biết hết bàn. cheap = bàn ít tướng 4-5 vàng."""
    if free: return f"ĐỔI SHOP NGAY: còn {free} lượt miễn phí"
    if hp is not None and hp <= 20 and gold is not None and gold >= 2 and (level or 0) >= 5:
        return f"ĐỔI SHOP: tiêu hết vàng, vì chỉ còn {hp} máu, thua là bị loại"
    if hp is not None and hp < 50 and stage >= 3 and (level or 0) >= 5 and gold is not None:     # máu dưới 50: đổi shop để ổn định, không tiếc vàng
        keep = 0 if hp < 30 else 10
        return f"ĐỔI SHOP: dừng khi còn {keep} vàng, vì còn {hp} máu, cần ổn định" if gold >= keep + 4 else None
    if st and slow(st, level, rnd) and gold is not None:
        return f"ĐỔI SHOP: dừng khi còn 50 vàng, vì đang gom 3 sao ở cấp {level}" if gold >= 52 else None
    safe = 50 if streak <= -3 and stage <= 3 else 70                 # đang thua liền đầu trận: chấp nhận mất thêm máu để giữ vàng
    if weak and gold is not None and hp is not None and hp < safe and (level or 0) >= 6:      # bàn toàn 1 sao mà đang mất máu: lên sao trước
        keep = 0 if hp < 30 else 10 if hp < 50 else 30
        return f"ĐỔI SHOP: dừng khi còn {keep} vàng, vì bàn ít tướng 2 sao, còn {hp} máu" if gold >= keep + 4 else None
    if weak and gold is not None and gold >= 54 and not (st is STYLES["nhanh8"] or st is STYLES["nhanh9"]): return "ĐỔI SHOP: dừng khi còn 50 vàng, vì dư vàng mà bàn ít tướng 2 sao"
    if st is STYLES["nhanh9"] and level == 8 and hp is not None and hp >= 50: return None
    if gold is None or not level or level < 8 or not (cheap or gold >= 90): return None
    keep = 0 if hp is not None and hp < 30 else 10 if hp is not None and hp < 50 else 30 if hp is not None and hp < 70 else 50
    why = f"vì còn {hp} máu, cần mạnh lên" if keep < 50 else "vì đang dư vàng"
    return f"ĐỔI SHOP: dừng khi còn {keep} vàng, {why}" if gold >= keep + (4 if keep < 30 else 10) else None
