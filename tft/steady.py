"""Giữ lệnh ổn định: hai lần đọc liền giống nhau mới hiện; làm xong hoặc hết đúng thì bỏ ngay."""

HEAD = {"up": "LÊN BÀN", "down": "XUỐNG GHẾ", "sell": "BÁN:", "buy": "MUA:"}
BOX = ("GHÉP", "GẮN", "HÚT", "ĐẬP", "GIỮ:")
NOW = ("ĐỔI SHOP", "MUA XP", "CHỌN")                 # hiện ngay, không chờ
FOE = {"up": "down", "down": "up", "sell": "buy", "buy": "sell"}


def head(t): return t.split(":")[0]


class Memory:
    """Nhớ trạng thái trận: chỉ phân tích lại khi thấy khác, và đội hình mới phải thấy hai lần liền."""
    def __init__(self): self.clear()

    def clear(self): self.last = self.done = None; self.tries, self.kept, self.lines, self.acts, self.since = 0, {}, [], {}, (None, 0); self.ctx, self.odd, self.seats = None, 0, {}

    def left(self): self.last = None             # vừa sang sân khác: về thì xem lại

    def keep(self, k, v):
        """Số đọc hụt thì dùng số cũ."""
        if v is not None: self.kept[k] = v
        return self.kept.get(k)

    def twice(self, k, v):
        """Đổi giá trị chỉ khi đọc giống nhau hai lần liền."""
        old, new = self.kept.get(k, (v, v))
        self.kept[k] = (v if v == new else old, v)
        return self.kept[k][0]

    def health(self, v):
        """Máu không thể tụt quá 40 hay tăng nhiều trong một lần; thấy lạ thì phải đọc giống nhau 8 lần mới tin."""
        old = self.kept.get("hp")
        if v is None: return old
        n = self.kept["hpn"] = self.kept.get("hpn", 0) + 1 if v == self.kept.get("hpv") else 1
        self.kept["hpv"] = v
        if old is None or v == old or n >= (2 if old - 40 <= v <= old + 5 else 8): self.kept["hp"] = v
        return self.kept["hp"]

    def need(self, team_key, rest):
        """Có phải phân tích lại không."""
        same, self.last = team_key == self.last, team_key
        if (team_key, rest) == self.done: self.tries = 0; return False
        self.tries += 1
        if not same and self.tries < 6: return False          # đang thay đổi: chờ đứng yên, tối đa 6 lần đọc
        self.done, self.tries = (team_key, rest), 0
        return True

    def waited(self, miss, now):
        """Đã thiếu đúng những con này bao nhiêu giây."""
        if miss != self.since[0]: self.since = (miss, now)
        return now - self.since[1]

    def put(self, lines, acts, bench, ctx=None): self.lines, self.acts, self.seats, self.ctx, self.odd, self.now = list(lines), acts, dict(bench), ctx, 0, ctx

    @staticmethod
    def xp_left(a, b, n):
        """Kế hoạch mua n lần XP: còn lại mấy lần. a, b: (cấp, "có/cần") lúc lập và bây giờ."""
        try:
            (la, xa), (lb, xb) = a, b
            (ha, ma), (hb, _) = map(int, xa.split("/")), map(int, xb.split("/"))
            got = hb - ha if la == lb else ma - ha + hb
            return max(0, n - max(0, round(got / 4)))
        except (ValueError, AttributeError, TypeError): return n

    def follow(self, ctx):
        """Đang làm dở kế hoạch và mọi thay đổi đều do làm theo nó: giữ nguyên, khỏi phân tích lại."""
        p, self.now = self.ctx, ctx
        if not p: return False
        if ctx["round"] != p["round"] or p["miss"] and ctx["miss"] != p["miss"]: self.ctx = None; return False
        buy, up, down = set(self.acts.get("buy", ())), set(self.acts.get("up", ())), set(self.acts.get("down", ()))
        sold = {p["seats"].get(i) for i in self.acts.get("sell", ())}
        bad = any(a and b not in (a, "", None) or a and b == "" and a not in buy for a, b in zip(p["shop"], ctx["shop"]))     # đổi shop, hoặc mua con khác
        if not ctx["miss"]:
            old, new = set(p["seats"].values()) | set(p["board"]), set(ctx["seats"].values()) | set(ctx["board"])
            bad |= bool(new - old - buy) or bool(old - new - sold - down)
            a, b = set(p["board"]), set(ctx["board"])
            bad |= bool(b - a - up - buy) or bool(a - b - down)
        self.odd = self.odd + 1 if bad else 0
        if self.odd >= 2: self.ctx = None; return False
        return self.odd > 0 or self.todo()

    def todo(self):
        """Kế hoạch còn việc chưa làm."""
        _, a = self.show(self.now["seats"], self.now["board"], self.now["shop"], self.now["held"])
        if any(a.get(k) for k in ("buy", "sell", "xp")): return True
        return self.now.get("calm", True) and bool(a.get("up") or a.get("down") or any(b[0] in ("GHÉP", "GẮN") for b in a.get("box", ())))

    def show(self, bench, board, shop, held):
        """Lệnh đang nhớ, bỏ những lệnh đã làm xong hoặc hết đúng."""
        a = dict(self.acts)
        if not a: return list(self.lines), a
        a["up"] = [n for n in a.get("up", ()) if n in bench.values()]
        a["down"] = [n for n in a.get("down", ()) if n in board]
        a["buy"] = [n for n in a.get("buy", ()) if n in shop]
        a["sell"] = {i for i in a.get("sell", ()) if bench.get(i) and bench.get(i) == self.seats.get(i)}
        if list(held) != self.acts.get("held", list(held)): a["box"], a["item"] = [], []
        if self.ctx and self.now: a["xp"] = self.xp_left(self.ctx["xp"], self.now["xp"], a.get("xp", 0))
        gone = tuple(h for k, h in HEAD.items() if self.acts.get(k) and not a[k])
        if self.acts.get("box") and not a.get("box"): gone += BOX
        if self.acts.get("xp") and not a.get("xp"): gone += ("MUA XP",)
        for k in ("up", "down", "buy"): a[k + "_done"] = [n for n in self.acts.get(k, ()) if n not in a[k]]
        return [self.trim(t, a) for t in self.lines if not (gone and t.startswith(gone))], a

    def trim(self, t, a):
        """Bỏ tên những con đã làm xong khỏi dòng chữ."""
        for k, h in HEAD.items():
            if k != "sell" and t.startswith(h):
                keep = [q for q in t[len(h):].lstrip(": ").split(", ") if not any(q == n or q.startswith(n + " (") for n in a[k + "_done"])]
                return h.rstrip(":") + ": " + ", ".join(keep)
        if t.startswith("MUA XP") and a.get("xp") != self.acts.get("xp"): return f"MUA XP: còn {a['xp']} lần bấm"
        return t


class Steady:
    def __init__(self): self.clear()

    def clear(self): self.n, self.on, self.text = {}, set(), {}

    def feed(self, lines, acts, bench, board, shop, held):
        """bench: {ô: tên}. Trả về (dòng lệnh, acts) đã ổn định."""
        raw = {("up", n) for n in acts.get("up", ())} | {("down", n) for n in acts.get("down", ())} | {("buy", n) for n in acts.get("buy", ())}
        raw |= {("sell", i, bench.get(i)) for i in acts.get("sell", ())} | {("item", n) for n in acts.get("item", ())}
        raw |= {("box", k, tuple(s), w, tuple(held)) for k, s, w in acts.get("box", ())}
        raw |= {("line", head(t)) for t in lines if not t.startswith(tuple(HEAD.values()) + BOX)}
        quick = {("line", head(t)) for t in lines if t.startswith(NOW)}
        quick |= {("buy", n) for n in acts.get("buy", ()) for t in lines if t.startswith("MUA:") and f"{n} (đủ 3 con" in t}

        def valid(k):
            if k[0] == "up": return k[1] in bench.values()
            if k[0] == "down": return k[1] in board
            if k[0] == "buy": return k[1] in shop
            if k[0] == "sell": return bench.get(k[1]) == k[2]
            if k[0] == "box": return k[4] == tuple(held)
            return True

        for k in set(self.n) | raw:
            if k not in raw and (not valid(k) or k[0] in FOE and (FOE[k[0]], k[-1]) in raw): c = 0
            else: c = min(2, self.n.get(k, 0) + 1) if k in raw else self.n.get(k, 0) - 1
            if k in quick: c = 2
            elif k[0] == "line" and k not in raw and k[1].startswith(NOW): c = 0
            if c <= 0: self.n.pop(k, None); self.on.discard(k); continue
            self.n[k] = c
            if c == 2: self.on.add(k)
        for t in lines:                                 # chữ mới nhất của từng loại lệnh
            self.text[head(t)] = t
        got = lambda a: [k for k in sorted(self.on, key=str) if k[0] == a]
        out = {a: [n for n in acts.get(a, ()) if (a, n) in self.on] + [k[1] for k in got(a) if k[1] not in acts.get(a, ())] for a in ("up", "down", "buy", "item")}
        out["sell"] = {k[1] for k in got("sell")}
        out["box"] = [(k[1], list(k[2]), k[3]) for k in got("box")]
        out["xp"] = acts.get("xp", 0)
        kinds = {k for k, _, _ in out["box"]}
        res = []
        for a, h in HEAD.items():
            if out[a]: res.append(self.text.get(head(h), h))
        for t in lines:
            if t.startswith(BOX) and head(t) in kinds: res.append(t)
            elif not t.startswith(tuple(HEAD.values()) + BOX) and ("line", head(t)) in self.on: res.append(t)
        seen = {head(t) for t in res}
        res += [self.text[k] for k in kinds if k not in seen and k in self.text]
        res += [self.text[k[1]] for k in got("line") if k[1] not in seen and k[1] in self.text]
        return res, out
