"""Luật theo tài liệu "Luồng chơi TFT": chọn đội theo đồ, XP 1 lần, bán giữ mốc lãi, thiếu tank/carry, máu dưới 50, không để mảnh đồ trên ghế."""
import sys, tempfile
from pathlib import Path
sys.path[:0] = ['tft']
import meta, roster, bench, items

ROOT = Path(__file__).resolve().parent.parent
tmp = Path(tempfile.mkdtemp())
bn = bench.Bench(ROOT / 'data/empty_bench.png', ROOT / 'data/bench_sigs.json')


def team(board, seats=()):
    t = roster.Team(bn, tmp / 'p.json', tmp / 'b.json'); t.info = {}
    t.board = [(500 + 100 * i, 400, n) for i, n in enumerate(board)]
    t.bars = [b[:2] for b in t.board]
    t.units = [(i + 1, n, None) for i, n in enumerate(seats)]
    t.star = {b[:2]: i < 3 for i, b in enumerate(t.board)}; t.load = {b[:2]: 0 for b in t.board}     # 3 con 2 sao: bàn không yếu
    t.now = False                                  # không đếm sao/đồ trên ảnh giả
    return t


def orders(t, gold=30, level=6, xp='10/36', rnd='3-2', shop=('', '', '', '', ''), hp=80):
    return roster.orders(t, None, level, gold, list(shop), {}, rnd, xp, dict(meta.COST), hp, 0)


# 1. chọn đội theo đồ: cùng tướng, có đồ của Ahri thì nghiêng về đội Ahri
own = {'Viego', 'Briar', 'Amumu', 'Garen', 'Malzahar', 'Leona'}
a, b = meta.Target(), meta.Target()
plain = a.choose(own, 6, 3)['name']
gear = b.choose(own, 6, 3, {'JeweledGauntlet': 0.8, 'SpearOfShojin': 0.8, 'RabadonsDeathcap': 0.8})['name']
print('chọn đội:', plain, '->', gear); assert plain != gear == 'Biến Đạo Ahri/Alune'

# 2. XP: còn thiếu ≤ 4 điểm thì bấm 1 lần, không tụt mốc lãi
assert roster.one_click(34) and not roster.one_click(32) and not roster.one_click(52) and roster.one_click(55)
t = team(['Briar', 'Viego', 'Amumu', 'Braum', "K'Sante", 'Kai\'Sa'])
o = orders(t, gold=34, xp='34/36'); print('XP:', [x for x in o if x.startswith('MUA XP')]); assert t.acts['xp'] == 1
t = team(['Briar', 'Viego', 'Amumu', 'Braum', "K'Sante", 'Kai\'Sa'])
orders(t, gold=32, xp='34/36'); assert t.acts['xp'] == 0, 'tụt mốc lãi 30'

# 3. bán con thừa cho đủ mốc lãi
t = team(['Briar', 'Viego', 'Amumu', 'Braum', "K'Sante", "Kai'Sa"], ['Katarina'])
o = orders(t, gold=29, xp='4/36'); s = [x for x in o if x.startswith('BÁN')]; print('mốc lãi:', s); assert s and 'đủ 30' in s[0]
t = team(['Briar', 'Viego', 'Amumu', 'Braum', "K'Sante", "Kai'Sa"], ['Katarina'])
o = orders(t, gold=24, xp='4/36'); assert not any('đủ 30' in x for x in o), 'bán không đủ mốc thì thôi'

# 4. thiếu tank: bàn toàn tướng đánh
t = team(['Briar', 'Viego', "Kai'Sa", 'Draven', 'Malzahar', 'Bard'])
o = orders(t, gold=20, xp='4/36', shop=('Braum', '', '', '', '')); print('vai trò:', [x for x in o if x.startswith(('THIẾU', 'MUA:'))])
assert any(x.startswith('THIẾU TANK') for x in o) and 'Braum' in t.acts['buy']
t = team(['Briar', 'Viego', "Kai'Sa", 'Draven', 'Malzahar', 'Bard']); o = orders(t, rnd='2-5', level=5, xp='4/20')
assert not any(x.startswith('THIẾU') for x in o), 'giai đoạn 2 chưa xét'

# 5. máu dưới 50: đổi shop ổn định, kể cả lúc đang đứng cấp gom 3 sao
assert 'ổn định' in meta.roll(7, 40, 45, 4, False, 0, False, meta.STYLES['roll7'], '4-1')
assert meta.roll(7, 40, 80, 4, False, 0, False, meta.STYLES['roll7'], '4-1') is None
assert meta.goal(meta.STYLES['nhanh8'], '3-5', 6) == 6 and meta.goal(meta.STYLES['nhanh8'], '4-1', 7) == 7

# 6. từ 4-5 không để mảnh đồ trên ghế: không ai đúng vai thì vẫn gắn
it = items.Items(ROOT / 'data')
t = team(['Braum', 'Amumu'])                      # toàn tank, món lẻ là Gậy (phép)
t.now = False
it.worn = lambda img, b: []
for rnd, want in (('3-2', 'GIỮ'), ('4-5', 'GẮN')):
    t.rnd = rnd; o = it.tips(['TFT_Item_NeedlesslyLargeRod'], t, None); print(rnd, o); assert o and o[0].startswith(want)
print('luồng chơi: đạt')
