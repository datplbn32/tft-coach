"""Nhận diện đồ ghép ở cột trái và gợi ý ghép. Luật đơn giản theo vai trò, không dùng tỉ lệ thắng."""
import itertools, json
import cv2, numpy as np
import difflib, re
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
import advice, meta, roster

AD, AP, TANK = ("BFSword", "RecurveBow", "SparringGloves"), ("NeedlesslyLargeRod", "TearOfTheGoddess"), ("ChainVest", "NegatronCloak", "GiantsBelt")
LABEL = {"tank": "tướng đỡ đòn hàng trước", "ap": "tướng dùng phép", "ad": "tướng đánh tay"}


def part_role(k):
    k = k.split("_")[-1]
    return "ad" if k in AD else "ap" if k in AP else "tank" if k in TANK else None


class Items:
    def __init__(self, root):
        d = json.loads((Path(root) / "items.json").read_text(encoding="utf8"))
        self.tool = {f.stem: np.array(Image.open(f).convert("RGB")).astype(int) for f in (Path(root) / "tools").glob("*.png")}
        self.comp, self.full, self.cache = d["comp"], d["full"], {}
        self.pic = {k: Image.open(Path(root) / "items" / f"{k}.png").convert("RGB").resize((32, 32)) for k in {**self.comp, **self.full}}

        # cả đồ lẻ: tướng đang cầm một món lẻ thì món lẻ thứ hai đưa vào sẽ tự ghép với nó
        self.mini = {k: [np.array(p.resize((z, z)))[2:-2, 2:-2, ::-1].copy() for z in (24, 26)] for k, p in self.pic.items() if "Corrupted" not in k}

    def slot(self, img, i):
        y = 262 + round(54.1 * i)
        c = img.crop((12, y + 2, 53, y + 43))
        if sum(ImageStat.Stat(c).mean) / 3 < 12: return None
        key = c.tobytes()
        if key in self.cache: return self.cache[key]
        crops = [img.crop((12 + a, y + 2 + b, 53 + a, y + 43 + b)).resize((32, 32)) for a in (-1, 0, 1) for b in (-1, 0, 1)]
        s = sorted((min(sum(ImageStat.Stat(ImageChops.difference(q, t)).mean) for q in crops) / 3, k) for k, t in self.pic.items() if "Corrupted" not in k)        # bản Corrupted cùng hình với bản thường
        hit = s[0][1] if s[0][0] < 40 and s[1][0] - s[0][0] > 6 else "?"      # không rõ thì không đoán
        if len(self.cache) > 300: self.cache.clear()
        self.cache[key] = hit
        return hit

    def tools(self, img):
        """Đang có đồ hút / đồ đập không."""
        got, self.tool_at = set(), {}
        for i in range(10):
            y = 262 + round(54.1 * i)
            c = np.array(img.crop((12, y + 2, 53, y + 43))).astype(int)
            for n, t in self.tool.items():
                d = np.abs(c - t).mean(2); d[:18, :22] = 0             # bỏ góc có số lượng
                if d.mean() < 12: got.add(n); self.tool_at[n] = i
        return got

    def worn(self, img, bar):
        """Đồ tướng đang mang, cả đồ ghép lẫn đồ lẻ (đọc không rõ thì bỏ)."""
        out, (x, y) = [], bar
        for k in range(item_count(img, bar)):
            a = np.array(img.crop((x - 17 + 26 * k, y + 5, x + 16 + 26 * k, y + 38)))[:, :, ::-1].copy()
            s = max((float(cv2.matchTemplate(a, t, cv2.TM_CCOEFF_NORMED).max()), n) for n, ts in self.mini.items() for t in ts)
            if s[0] >= 0.8: out.append(s[1])
        return out

    def read(self, img): return [k for k in (self.slot(img, i) for i in range(10)) if k]

    def aims(self, held, team, img):
        """Đồ đang có (ô đồ và trên người tướng), quy ra điểm cho từng đồ ghép: {tên bỏ TFT_Item_: điểm}.
        Đồ ghép xong: 0.8. Món lẻ: 0.25 cho mỗi đồ ghép được từ nó (hai món lẻ cùng ghép một đồ thì cộng dồn)."""
        got = list(held)
        for x, y, _ in team.board: got += self.worn(img, (x, y))
        out = {}
        for k in got:
            if k in self.full and "Corrupted" not in k: out[k[9:]] = out.get(k[9:], 0) + 0.8
            elif k in self.comp:
                for f, v in self.full.items():
                    if k in v["parts"] and "Corrupted" not in f: out[f[9:]] = out.get(f[9:], 0) + 0.25
        return out

    def lend(self, k, team, img, load, worn, comp=None, core=(), any_role=False):
        """Ai cầm món lẻ k: (tên, đồ sẽ ghép thành hoặc None). Ưu tiên tướng đang cầm một món lẻ ghép với k thành đồ
        đúng vai; không thì tướng đúng vai chưa cầm món lẻ nào. Tướng có món không đọc ra thì bỏ qua, kẻo ghép bừa.
        any_role: từ 4-5 không để mảnh đồ trên ghế, không ai đúng vai thì đưa tướng bất kỳ còn chỗ."""
        r = part_role(k)
        if not r and not any_role: return None
        table, best = team.table(), None
        for x, y, n in team.board:
            b = (x, y)
            if n not in table or load.get(b, 0) >= 3 or load.get(b, 0) > team.load.get(b, 0): continue    # vừa được giao món khác
            if b not in worn: worn[b] = self.worn(img, b)
            if len(worn[b]) < team.load.get(b, 0): continue
            loose = [c for c in worn[b] if c in self.comp]
            rl, carry = roster.role(n, team.info, table), bool(comp and n == comp["carry"])
            f = None
            if loose:
                f = next((f for f, v in self.full.items() if "Corrupted" not in f and sorted(v["parts"]) == sorted((k, loose[0]))), None)
                if not f or not any_role and (not self.role(f) or self.role(f) != rl and not (carry and f in core)): continue
            elif rl != r and not any_role: continue
            power = meta.COST.get(n, 1) * (1.8 if team.star.get(b) else 1)
            key = (f is not None, rl == (self.role(f) if f else r), f in core, carry, power, n)     # đúng vai đứng trước
            if best is None or key > best[0]: best = (key, n, f)
        return best and best[1:]

    def role(self, k): return ROLE.get(k.split("_")[-1].replace("Corrupted", ""))

    def tips(self, held, team, img, tools=()):
        """GẮN đồ đã ghép, GHÉP đồ lẻ, HÚT đồ đặt sai chỗ, ĐẬP đồ không ai hợp. Người nhận ghi vào team.acts."""
        roster.look(team, img)
        load = dict(team.load)
        out, give, box = [], [], []                             # box: khung quanh ô đồ (việc, các ô)
        comp = team.target.comp
        core = {"TFT_Item_" + k for k in comp["items"]} if comp else set()
        on = {n: (x, y) for x, y, n in team.board}
        def who(k, r, strict=False):
            if k.endswith("ThiefsGloves"):                           # chiếm cả 3 ô: chỉ tướng chưa có đồ
                return holder(team, img, r, {b: 3 if v else 0 for b, v in load.items()}, strict)
            c = comp["carry"] if comp and k in core else None       # đồ của chủ lực: đưa chủ lực trước
            if c in on and load.get(on[c], 0) < 3: return c
            return holder(team, img, r, load, strict)
        def to(k):
            n = who(k, self.role(k))
            if n:
                give.append(n); load[on[n]] = 3 if k.endswith("ThiefsGloves") else load.get(on[n], 0) + 1
                later = comp["carry"] if comp and k in core and n != comp["carry"] else None
                return n + (f" (sau này chuyển {later})" if later else "")
            return "tướng chưa có đồ" if k.endswith("ThiefsGloves") else LABEL[self.role(k)]
        for j, k in enumerate(held):
            if k in self.full and self.role(k):
                if "dap" in tools and team.board and len(team.board) == len(team.bars) and not who(k, self.role(k), True):
                    box.append(("ĐẬP", [self.tool_at["dap"], j] if "dap" in self.tool_at else [j], None))
                    out.append(f"ĐẬP: {self.full[k]['name']} (không ai trên bàn hợp)")
                elif k.endswith("ThiefsGloves") and not who(k, self.role(k)):
                    box.append(("GIỮ", [j], None)); out.append(f"GIỮ: {self.full[k]['name']}, chờ tướng chưa có đồ")
                else: c0 = len(give); out.append(f"GẮN: {self.full[k]['name']} → {to(k)}"); box.append(("GẮN", [j], give[-1] if len(give) > c0 else None))
        have = [k for k in held if k in self.comp]
        idx = [j for j, k in enumerate(held) if k in self.comp]
        options = []
        for a, b in itertools.combinations(range(len(have)), 2):
            for k, v in self.full.items():
                if "Corrupted" not in k and sorted(v["parts"]) == sorted((have[a], have[b])) and self.role(k):
                    options.append((k not in core, who(k, self.role(k), True) is None, k, a, b))
        used = set()
        for _, _, k, a, b in sorted(options):                  # ưu tiên đồ của chủ lực, rồi món có đúng người cầm
            if {a, b} & used: continue
            used |= {a, b}
            c0 = len(give)
            p, q = (self.comp[x] for x in self.full[k]["parts"])
            out.append(f"GHÉP: {p} + {q} = {self.full[k]['name']} → {to(k)}")
            box.append(("GHÉP", [idx[a], idx[b]], give[-1] if len(give) > c0 else None))
        worn = {}
        for a, k in enumerate(have):                            # món lẻ chưa ghép được: gắn cho tướng hợp, không ai hợp mới giữ
            if a in used: continue
            want = [(f in core, sum(5 - m["avg"] for m in meta.COMPS if f[9:] in m["items"]), f) for f, v in self.full.items()
                    if k in v["parts"] and "Corrupted" not in f and self.role(f)]
            if len(out) >= 4: break
            late = (getattr(team, "rnd", None) or "") >= "4-5"
            got = self.lend(k, team, img, load, worn, comp, core) or (self.lend(k, team, img, load, worn, comp, core, True) if late else None)
            if got:
                n, f = got
                give.append(n); load[on[n]] = load.get(on[n], 0) + 1
                box.append(("GẮN", [idx[a]], n))
                aim = max(want)[2] if want else None
                why = f"ghép luôn thành {self.full[f]['name']}" if f else "cầm tạm" + (f", sau ghép {self.full[aim]['name']}" if aim else "")
                if late and part_role(k) != roster.role(n, team.info, team.table()) and not f: why = "không để mảnh đồ trên ghế cuối trận"
                out.append(f"GẮN: {self.comp[k]} → {n} ({why})")
            elif want:
                f = max(want)[2]
                box.append(("GIỮ", [idx[a]], None))
                o = list(self.full[f]["parts"]); o.remove(k)
                out.append(f"GIỮ: {self.comp[k]}, chờ {self.comp[o[0]]} để ghép {self.full[f]['name']}")
        if "hut" in tools and len(team.board) == len(team.bars):
            best = None
            table = team.table()
            for x, y, n in team.board:
                for k in self.worn(img, (x, y)):
                    r = self.role(k)
                    if not r or k.endswith("TitansResolve"): continue
                    wrong = n in table and roster.role(n, team.info, table) != r
                    move = comp and k in core and comp["carry"] in on and n != comp["carry"] and load.get(on[comp["carry"]], 0) < 3
                    if not wrong and not move: continue
                    t = comp["carry"] if move else holder(team, img, r, load, True)
                    if t and t != n and (best is None or move): best = (n, k, t)
            if best and "hut" in self.tool_at: box.append(("HÚT", [self.tool_at["hut"]], best[0]))
            if best: out.append(f"HÚT: lấy đồ khỏi {best[0]}, đưa {self.full[best[1]]['name']} cho {best[2]}")
        elif comp and comp["carry"] in on and len(team.board) == len(team.bars) and load.get(on[comp["carry"]], 0) < 3:
            for x, y, n in team.board:                                 # không có máy hút: bán tướng cầm tạm, đồ rơi ra ghế
                if n == comp["carry"] or n in comp["units"]: continue
                ks = [k for k in self.worn(img, (x, y)) if k in core]
                if ks: out.append(f"HÚT: bán {n} (cầm tạm) cho đồ rơi ra, rồi gắn {self.full[ks[0]]['name']} cho {comp['carry']}"); break
        team.acts["item"], team.acts["box"] = give[:3], box
        return out[:4]


ROLE = {**{k: "tank" for k in "FrozenHeart Redemption IonicSpark DragonsClaw GargoyleStoneplate BrambleVest RedBuff SpectralGauntlet WarmogsArmor NightHarvester".split()},
        **{k: "ap" for k in "RabadonsDeathcap ArchangelsStaff SpearOfShojin Leviathan Morellonomicon Crownguard AdaptiveHelm BlueBuff JeweledGauntlet StatikkShiv HextechGunblade".split()},
        **{k: "ad" for k in "InfinityEdge GuinsoosRageblade SteraksGage PowerGauntlet MadredsBloodrazor UnstableConcoction GuardianAngel TitansResolve RunaansHurricane Bloodthirster RapidFireCannon LastWhisper Quicksilver Deathblade ThiefsGloves HandOfJustice".split()}}


def item_count(img, bar):
    x, y = bar
    n = 0
    for k in range(3):
        a = x - 14 + 26 * k
        n += max(sum(max(img.getpixel((i, r))) < 30 for i in range(a, a + 26)) for r in range(y + 7, y + 14)) >= 10
    return n


def holder(team, img, role, load=None, strict=False):
    """Ai nhận đồ: đúng vai trò, chưa đủ 3 món, ưu tiên 2 sao. Không ai đúng vai thì con bất kỳ còn chỗ."""
    table, c, rest = team.table(), [], []
    for x, y, n in team.board:
        if n not in table or (load or {}).get((x, y), 0) >= 3: continue
        power = meta.COST.get(n, 1) * (1.8 if team.star.get((x, y)) else 1)
        key = (bool(team.target.comp and n == team.target.comp["carry"]), power + (load or {}).get((x, y), 0), n)
        (c if roster.role(n, team.info, table) == role else rest).append(key)
    c = c or ([] if strict else rest)
    return max(c)[2] if c else None


def at_home(img, empty):
    """Sân nhà: thềm dưới hàng chờ giống ảnh sân của mình."""
    d = 0
    for box in ((520, 838, 900, 866), (1000, 838, 1330, 866)):
        d += sum(ImageStat.Stat(ImageChops.difference(img.crop(box), empty.crop(box))).mean) / 3
    return d / 2


CHOICES = {4: (598, 840, 1081, 1322), 3: (719, 960, 1201), 5: (478, 719, 960, 1201, 1442), 2: (840, 1081)}


def by_icon(img, x, it):
    """Chữ đọc không rõ thì so hình món đồ."""
    a = np.array(img.crop((x - 38, 892, x + 38, 968)))[:, :, ::-1].copy()
    r = sorted(((max(float(cv2.matchTemplate(a, np.array(p.resize((z, z)))[5:-5, 5:-5, ::-1].copy(), cv2.TM_CCOEFF_NORMED).max()) for z in (62, 64, 66)), k)
                for k, p in it.pic.items() if "Corrupted" not in k), reverse=True)
    return r[0][1] if r[0][0] >= 0.75 and r[0][0] - r[1][0] > 0.1 else None


def read_choice(img, ocr, prep, it):
    """Màn chọn trang bị: [(tâm x, mã đồ)] hoặc None."""
    if not re.search(r"Ch.n\s*M.t", ocr(prep(img, (860, 832, 1060, 864))[0], 7)): return None
    names = {}
    for k, n in {**it.comp, **{k: v["name"] for k, v in it.full.items() if "Corrupted" not in k}}.items(): names[n.strip()] = k
    best = []
    for xs in CHOICES.values():
        got = []
        for x in xs:
            t = ocr(prep(img, (x - 108, 976, x + 108, 1006))[0], 7).strip()
            h = difflib.get_close_matches(t, names, 1, 0.75)
            k = names[h[0]] if h else by_icon(img, x, it)
            if k: got.append((x, k))
        best = max(best, got, key=len)
    return best if len(best) >= 2 else []
