"""Tóm tắt nhật ký một trận để tìm động tác thừa và chỗ gây khó chịu.
Cách dùng: python tft/xem_nhat_ky.py [thư mục trận]   (bỏ trống = trận mới nhất)
Đọc nhat_ky.jsonl (trận từ 05/12/2026); trận cũ hơn thì dùng lenh.jsonl và phim.jsonl."""
import collections, json, re, statistics, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FLICK = 2.0          # lệnh hiện rồi mất trong chưa tới 2 giây, sau đó lại hiện: nhấp nháy
STUCK = 40           # một lệnh đứng yên hơn 40 giây: có thể người chơi không làm theo


def rows(f):
    try: return [json.loads(l) for l in open(f, encoding="utf8") if l.strip()]
    except OSError: return []


def head(t):
    """Phần đầu của lệnh để so: 'MUA: Jax (thành đôi)' -> 'MUA: Jax'."""
    t = re.sub(r"^\d+\.\s*", "", t.strip())
    return t.split(" (")[0].split(", vì")[0][:60]


def spans(events):
    """events: [(t, set lệnh)] -> {lệnh: [(bắt đầu, kết thúc)]}."""
    out, on = collections.defaultdict(list), {}
    for t, cur in events:
        for k in cur - on.keys(): on[k] = t
        for k in on.keys() - cur: out[k].append((on.pop(k), t))
    end = events[-1][0] if events else 0
    for k, a in on.items(): out[k].append((a, end))
    return out


def pct(v, q): v = sorted(v); return v[min(len(v) - 1, int(q * len(v)))]


def report(d):
    d = Path(d)
    log, lenh, phim = rows(d / "nhat_ky.jsonl"), rows(d / "lenh.jsonl"), rows(d / "phim.jsonl")
    say = print
    say(f"# Trận {d.name}")
    if not (log or lenh): say("Không có nhật ký."); return
    # 1. tốc độ đọc
    doc = [x for x in log if x["k"] == "doc"] or [dict(dt=x["dt"], r=x["round"]) for x in phim if "dt" in x]
    if doc:
        dt = [x["dt"] for x in doc]
        slow = collections.Counter(x["r"] for x in doc if x["dt"] > 1.5)
        say(f"\n## Tốc độ đọc ({len(dt)} lần)\ntrung vị {statistics.median(dt):.2f}s · 90% dưới {pct(dt, .9):.2f}s · lâu nhất {max(dt):.2f}s · "
            f"{sum(v > 1.5 for v in dt) * 100 // len(dt)}% lần quá 1,5s")
        if slow: say("vòng chậm nhiều nhất: " + ", ".join(f"{r} ({n} lần)" for r, n in slow.most_common(5)))
    # 2. lệnh hiện trên màn hình
    if log:
        shown = [x for x in log if x["k"] == "hien"]
        ev = [(x["t"], {head(l) for l in (x["nho"] or "").split("\n") if l.strip()}) for x in shown]
        busy = [(x["t"], x["lon"].startswith("…")) for x in shown]
    else:                                     # trận cũ: chỉ có danh sách lệnh đã nhớ
        ev = [(x["t"], {head(l) for l in x["lenh"]}) for x in lenh]
        busy = []
    sp = spans(ev)
    flick = {k: sum(1 for (a, b), (c, _) in zip(v, v[1:]) if b - a < FLICK and c - b < FLICK) for k, v in sp.items()}
    flick = {k: n for k, n in flick.items() if n}
    say(f"\n## Lệnh nhấp nháy (hiện rồi mất dưới {FLICK:.0f} giây, rồi lại hiện)")
    say("\n".join(f"- {k}: {n} lần" for k, n in sorted(flick.items(), key=lambda v: -v[1])[:12]) or "không có")
    info = ("CHIẾN THUẬT", "HƯỚNG", "CẦN", "TÌM", "KHÔNG MUA", "ĐỘI HÌNH", "GIỮ VÀNG", "ĐẦU TRẬN", "(chưa biết")
    stuck = sorted(((b - a, k) for k, v in sp.items() for a, b in v if b - a > STUCK and not k.startswith(info)), reverse=True)
    say(f"\n## Lệnh đứng yên quá {STUCK} giây (có thể người chơi không làm theo, hoặc lệnh sai)")
    say("\n".join(f"- {k}: {s:.0f} giây" for s, k in stuck[:12]) or "không có")
    idle = collections.Counter()
    for k, v in sp.items():
        if k.startswith(info): idle[k.split(":")[0]] += sum(b - a for a, b in v)
    if idle: say("\n## Dòng thông báo (không bảo làm gì) chiếm chỗ bao lâu\n" + ", ".join(f"{k}: {s / 60:.0f} phút" for k, s in idle.most_common(8)))
    churn = collections.Counter()
    for x in (lenh or []): churn[x["round"]] += 1
    if churn: say("\n## Số lần đổi danh sách lệnh mỗi vòng (nhiều = tool đổi ý nhiều)\n" + ", ".join(f"{r}: {n}" for r, n in churn.most_common(8)))
    # 3. đi chợ đổi ý
    car = collections.defaultdict(list)
    for x in phim:
        if x.get("cho"): car[x["round"]].append(x["cho"])
    if car:
        say("\n## Đi chợ đổi ý\n" + ", ".join(f"{r}: {sum(a != b for a, b in zip(v, v[1:]))} lần" for r, v in car.items()))
    # 4. đang đọc lại
    if busy:
        stretch, cur = [], None
        for t, b in busy:
            if b and cur is None: cur = t
            elif not b and cur is not None: stretch.append(t - cur); cur = None
        if stretch:
            say(f"\n## \"Đang đọc lại\"\n{len(stretch)} lần, tổng {sum(stretch):.0f} giây, trung vị {statistics.median(stretch):.1f}s, lâu nhất {max(stretch):.1f}s")
    # 5. bấm xong bao lâu màn hình mới đổi
    clicks, times = [x["t"] for x in log if x["k"] == "bam"], [x["t"] for x in log if x["k"] == "hien"]
    if clicks and times:
        lag, j = [], 0
        for c in clicks:
            while j < len(times) and times[j] <= c: j += 1
            if j < len(times) and times[j] - c < 10: lag.append(times[j] - c)
        if lag: say(f"\n## Sau khi bấm, màn hình đổi sau\n{len(clicks)} lần bấm · trung vị {statistics.median(lag):.2f}s · 90% dưới {pct(lag, .9):.2f}s")
    if log:
        n = sum(x["k"] == "hien" for x in log); span = (log[-1]["t"] - log[0]["t"]) / 60 or 1
        say(f"\n## Màn hình đổi {n} lần, khoảng {n / span:.0f} lần mỗi phút")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8")
    if len(sys.argv) > 1: report(sys.argv[1])
    else:
        games = sorted(p for p in (ROOT / "captures").glob("tran_*") if p.is_dir())
        report(games[-1]) if games else print("Chưa có trận nào trong captures/")
