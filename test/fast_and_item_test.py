"""Kiểm tra đọc nhanh, báo đang đọc lại khi vàng/đồ đổi, gắn đồ sau đi chợ và ghi thời gian vào phim."""
import json, sys, tempfile, threading, time
from pathlib import Path
sys.path[:0] = ["tft"]
from PIL import Image, ImageDraw, ImageEnhance
import carousel, items, overlay as o, roster, bench, steady

ROOT = Path(__file__).resolve().parent.parent
im = Image.open(ROOT / "data/arena.png").convert("RGB")
it = items.Items(ROOT / "data")
bn = bench.Bench(ROOT / "data/empty_bench.png", ROOT / "data/bench_sigs.json")

# 1. find_bars nhanh và đúng kết quả trên arena.png + thanh máu giả lập
t0 = time.time()
bars = roster.find_bars(im)
dt_bars = (time.time() - t0) * 1000
assert bars == [(531, 590)], bars
assert dt_bars < 30, f"find_bars quá chậm: {dt_bars:.1f}ms"
syn = Image.new("RGB", (1920, 1080), (0, 0, 0))
d = ImageDraw.Draw(syn)
d.rectangle((600, 300, 663, 303), fill=(20, 200, 40))       # thanh máu 64x4
d.rectangle((900, 720, 961, 722), fill=(20, 200, 40))       # thanh máu ghế 62x3
assert roster.find_bars(syn) == [(600, 300), (900, 720)], roster.find_bars(syn)

# 2. Phát hiện đổi đồ và không bị nhầm bởi khung overlay
s0 = o.item_snap(im)
im_box = im.copy()
ImageDraw.Draw(im_box).rectangle((7, 259, 58, 310), outline="#2fe07a", width=4)
assert not o.items_changed(s0, o.item_snap(im_box)), "khung overlay làm nhầm đổi đồ"
im_item = im.copy()
icon = Image.open(ROOT / "data/items/TFT_Item_InfinityEdge.png").convert("RGB").resize((41, 41))
im_item.paste(icon, (12, 264))
assert o.items_changed(s0, o.item_snap(im_item)), "gắn/nhận đồ không phát hiện ra"

# 3. watch_touch đánh thức wake và báo đang đọc lại khi vàng hoặc đồ đổi (kể cả không có buyx/btn)
cur = [im.copy()]
o.in_game = lambda: True
o.ImageGrab = type("G", (), {"grab": staticmethod(lambda b: cur[0].copy())})
deck = o.shopcards.Cards(ROOT / "data/cards.npz")
team = roster.Team(bn, ROOT / "data/panel.json", ROOT / "data/board.json")
team.board = [(531, 590, "Jhin")]
team.bars = [(531, 590)]
o.wake.clear()
o.state.update(
    quit=False, show=True, old=False, away=False, plan=True,
    r=dict(o.EMPTY, round="3-5", gold=20, level=6, shop=["Jax", "", "", "", ""]),
    ref=[103, o.prints(im, 103), 20, 0, o.item_snap(im)],
    buyx=[], btn=[], buy=["GẮN: Vô Cực Kiếm → Jhin", "MUA: Jax"],
    box=[("GẮN", [0], "Jhin")], spot=({"Jhin": (560, 650)}, [(531, 590)]),
    gone=set(), hot=[], rollst="", busy=False, bench=[], move=[],
)
th = threading.Thread(target=o.watch_touch, args=(team, deck), daemon=True)
th.start()
time.sleep(0.18)
assert not o.state["gone"] and o.text(o.state["r"])[0].startswith("✔"), o.text(o.state["r"])

# Đổi đồ ở ô 0 -> đánh thức wake, ẩn khung/mũi tên GẮN ngay, báo đang đọc lại
cur[0] = im_item
time.sleep(0.25)
assert "item" in o.state["gone"], o.state["gone"]
assert o.wake.is_set(), "watch_touch không đánh thức vòng đọc khi đồ đổi"
assert o.text(o.state["r"])[0] == "… đang đọc lại", o.text(o.state["r"])
assert not o.item_paths(o.todo()), "mũi tên đồ cũ chưa ẩn ngay"
assert not [b for b in o.boxes(o.todo()) if b[5] == "GẮN"], "khung GẮN cũ chưa ẩn ngay"

# Đổi ô vàng -> đánh thức wake và báo đang đọc lại
o.wake.clear()
im_gold = im.copy()
ImageDraw.Draw(im_gold).rectangle((1020, 890, 1045, 908), fill=(255, 255, 255))
cur[0] = im_gold
time.sleep(0.25)
assert "gold" in o.state["gone"], o.state["gone"]
assert o.wake.is_set(), "watch_touch không đánh thức vòng đọc khi vàng đổi"
assert o.text(o.state["r"])[0] == "… đang đọc lại", o.text(o.state["r"])

# busy=True ngay cả khi còn lệnh -> vẫn báo đang đọc lại
cur[0] = im.copy()
time.sleep(0.22)
o.state["busy"] = True
assert o.text(o.state["r"])[0] == "… đang đọc lại", o.text(o.state["r"])
o.state["busy"] = False

# 4. Hiển thị GIỮ khi chỉ có 1 mảnh đồ lẻ, và ưu tiên GẮN/GHÉP khi có đồ ghép được
o.state.update(gone=set(), buy=["MUA: Jax", "GIỮ: Cung Gỗ, chờ Kiếm B.F. để ghép Diệt Khổng Lồ", "CHIẾN THUẬT: x"])
_, small = o.text(o.state["r"])
assert "GIỮ: Cung Gỗ" in small, small
o.state.update(buy=["GẮN: Vô Cực Kiếm → Jhin", "MUA: Jax", "GIỮ: Cung Gỗ, chờ Kiếm B.F. để ghép Diệt Khổng Lồ"])
_, small2 = o.text(o.state["r"])
assert "1. GẮN: Vô Cực Kiếm → Jhin" in small2 and "GIỮ:" not in small2, small2

# 5. Đi chợ về có đồ lẻ/đồ ghép dù vẫn còn tướng dấu ? trên ghế -> it.tips vẫn khuyên GẮN/GHÉP
team.units = [(1, None, None)]
tips_full = it.tips(["TFT_Item_InfinityEdge"], team, im)
assert any(x.startswith("GẮN:") for x in tips_full), tips_full
tips_pair = it.tips(["TFT_Item_BFSword", "TFT_Item_SparringGloves"], team, im)
assert any(x.startswith("GHÉP:") for x in tips_pair), tips_pair

# 6. Đi chợ chọn món lẻ: lý do rõ ràng "chờ ghép ..." và đúng vai trò
car_pick = carousel.pick(["TFT_Item_GiantsBelt"], [], it, team)
assert car_pick and "chờ ghép" in car_pick[1], car_pick

# 7. watch_film ghi thêm thời gian xử lý dt, t_doc, t_them, ban_doc
with tempfile.TemporaryDirectory() as td:
    d = Path(td)
    o.state.update(dt=0.321, t_read=0.145, t_extra=0.098, busy=False, r=dict(o.EMPTY, round="1-4"), old=False)
    cur[0] = im
    th_f = threading.Thread(target=o.watch_film, args=(team, type("R", (), {"dir": d})()), daemon=True)
    th_f.start()
    time.sleep(1.5)
    o.state["quit"] = True
    th.join(1); th_f.join(1)
    lines = (d / "phim.jsonl").read_text(encoding="utf8").splitlines()
    assert lines, "không ghi phim.jsonl"
    rec = json.loads(lines[0])
    assert rec["dt"] == 0.321 and rec["t_doc"] == 0.145 and rec["t_them"] == 0.098 and rec["ban_doc"] is False, rec

print(f"fast_and_item_test: đạt (find_bars {dt_bars:.1f}ms)")
