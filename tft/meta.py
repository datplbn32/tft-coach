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
UNITS, COST, ROLE, FRONT, LOCKED = {}, {}, {}, {}, set()
for _c, _t in RAW.items():
    for _u in _t.split("|"):
        _n, _tr, _r = _u.split(":")
        if _n.endswith("*"): _n = _n[:-1]; LOCKED.add(_n)
        UNITS[_n], COST[_n] = _tr.split(","), _c
        ROLE[_n] = "tank" if _r[1] == "T" else "ap" if _r[0] == "M" else "ad"
        FRONT[_n] = _r[1] in "TF"

# (tên, hạng trung bình, kiểu chơi, tướng, chủ lực, đồ của chủ lực)
COMPS = [
    ("Biến Đạo Ahri/Alune", 3.77, "nhanh8", "Ahri,Alune,Garen,Leona,Yone,Malzahar,Viego,K'Sante", "Ahri", "JeweledGauntlet,SpearOfShojin,RabadonsDeathcap"),
    ("Xạ Thuật Sư Vayne", 3.89, "nhanh8", "Vayne,Zac,Twisted Fate,Yorick,Pyke,Draven,Braum,Gnar,Olaf", "Vayne", "GuinsoosRageblade,RunaansHurricane,InfinityEdge"),
    ("Beach Pop Taliyah/Graves", 4.04, "nhanh9", "Taliyah,Graves,Zac,Yuumi,Syndra,Renekton,Illaoi,Zoe,Taric", "Taliyah", "JeweledGauntlet,SpearOfShojin,RabadonsDeathcap"),
    ("Đồ Tể Viego", 4.08, "roll7", "Viego,Briar,Amumu,Yone,Garen,Yasuo,Camille,Kayn", "Viego", "InfinityEdge,UnstableConcoction,GuardianAngel"),
    ("Phi Thường Malzahar", 4.09, "roll7", "Malzahar,Amumu,Ekko,Alune,Braum,Lux,Neeko", "Malzahar", "JeweledGauntlet,HextechGunblade,PowerGauntlet"),
    ("Hyperpop Ziggs", 4.18, "roll5", "Ziggs,Kobuko,Seraphine,Teemo,Lulu,Tristana,Garen,Swain", "Ziggs", "GuinsoosRageblade,JeweledGauntlet,PowerGauntlet"),
    ("Cổ Điển Jhin", 4.21, "nhanh8", "Jhin,Thresh,Vladimir,Mel,Galio,K'Sante,Nasus,Lucian,Smeech", "Jhin", "InfinityEdge,LastWhisper,Deathblade"),
    ("Pentakill Kayle", 4.28, "nhanh8", "Kayle,Yorick,Mordekaiser,Locke,Viego,Swain,Karthus,Gnar,Olaf", "Kayle", "GuinsoosRageblade,JeweledGauntlet,StatikkShiv"),
]
COMPS = [dict(name=n, avg=a, kind=k, units=u.split(","), carry=c, items=i.split(",")) for n, a, k, u, c, i in COMPS]


def kinds(cost):
    """Số loại tướng có sẵn trong shop (chưa tính tướng phải mở khóa)."""
    return sum(1 for n, c in COST.items() if c == cost and n not in LOCKED)


class Target:
    """Đội hình nên hướng tới. Đã chọn thì giữ, trừ khi có đội khác hợp hơn rõ."""
    def __init__(self): self.comp = None

    def choose(self, own, level, stage, parts=()):
        def score(c):
            s = sum(0.6 + 0.25 * min(COST[n], 5) for n in c["units"] if n in own) + (1.5 if c["carry"] in own else 0)
            s += sum(0.3 for p in parts if p in c["items"]) - (c["avg"] - 4) * 2
            if c["carry"] in LOCKED and c["carry"] not in own: s -= 1.5            # chủ lực phải mở khóa mà chưa có
            if c["kind"].startswith("roll") and (stage >= 4 or level >= 8) and c["carry"] not in own: s -= 2
            return s
        rank = sorted(COMPS, key=score, reverse=True)
        if self.comp is None or score(rank[0]) > score(self.comp) + 1: self.comp = rank[0]
        have = [n for n in self.comp["units"] if n in own]
        if len(have) < 2: self.comp = None; return None
        return self.comp

    def text(self, own):
        c = self.comp
        if not c: return []
        need = [n for n in c["units"] if n not in own]
        need.sort(key=lambda n: (n in LOCKED, n != c["carry"], -COST[n]))
        tank = max((n for n in c["units"] if ROLE[n] == "tank"), key=lambda n: COST[n], default=None)
        return [f"HƯỚNG: {c['name']} (có {len(c['units']) - len(need)}/{len(c['units'])}) · chủ lực {c['carry']}" + (f" · đỡ đòn {tank}" if tank else ""),
                "CẦN: " + ", ".join(n + (" (mở khóa)" if n in LOCKED else "") for n in need[:4])] if need else [f"HƯỚNG: {c['name']} đủ rồi"]


def roll(level, gold, hp, stage, cheap, free):
    """Lệnh đổi shop; không cần biết hết bàn. cheap = bàn ít tướng 4-5 vàng."""
    if free: return f"ĐỔI SHOP NGAY: còn {free} lượt miễn phí"
    if gold is None or not level or level < 8 or not (cheap or gold >= 90): return None
    keep = 10 if hp is not None and hp < 35 else 30 if hp is not None and hp < 65 else 50
    return f"ĐỔI SHOP: tới khi còn {keep} vàng, mua tướng 4-5 vàng" if gold >= keep + 10 else None
