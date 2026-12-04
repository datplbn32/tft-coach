"""Lưu dữ liệu trận. Mọi thứ ghi ra đĩa ngay, nên thoát app giữa chừng rồi mở lại vẫn nối tiếp."""
import json, os, threading, time
from pathlib import Path


class Journal:
    """Nhật ký cả trận (nhat_ky.jsonl): màn hình hiện gì, người chơi bấm gì, mỗi vòng đọc mất bao lâu.
    Mỗi dòng có "k": hien (chữ / nhãn đổi), bam (bấm chuột), doc (một vòng đọc). Xem bằng tft/xem_nhat_ky.py."""
    def __init__(self): self.lock, self.dir = threading.Lock(), None

    def write(self, kind, **kv):
        d = self.dir
        if not d: return
        line = json.dumps({"t": round(time.time(), 2), "k": kind, **kv}, ensure_ascii=False) + "\n"
        try:
            with self.lock, open(d / "nhat_ky.jsonl", "a", encoding="utf8") as f: f.write(line)
        except OSError: pass


def stage(rnd):
    return int(rnd[0])


class Recorder:
    """Từ vòng 2-1: mỗi vòng lưu 1 ảnh có shop, thêm tối đa 1 ảnh nếu có ô đọc không chắc."""

    def __init__(self, root, quiet=180, resume=2700, now=None):
        self.root, self.quiet = Path(root), quiet
        self.root.mkdir(parents=True, exist_ok=True)
        self.state_file = self.root / "state.json"
        self.left = 0
        self.clear()
        now = time.time() if now is None else now
        try:
            s = json.loads(self.state_file.read_text(encoding="utf8"))
            d = self.root / s["dir"]
            if d.is_dir() and not (d / "done.txt").exists():
                self.dir, self.seen, self.top, self.last = d, s["seen"], s["top"], s["last"]
                self.resumed = now - self.seen <= resume
                if self.resumed: self.seen = now       # cho thêm thời gian vào lại game
                else: self.finish()                    # để quá lâu: coi như trận cũ đã xong
        except (OSError, ValueError, KeyError, TypeError):
            pass

    def clear(self):
        self.dir, self.prev, self.seen, self.top, self.last, self.resumed = None, None, 0, "1-1", None, False

    def save_state(self):
        tmp = self.state_file.with_suffix(".tmp")       # ghi file tạm rồi đổi tên: không bị hỏng nếu tắt giữa chừng
        tmp.write_text(json.dumps(dict(dir=self.dir.name, seen=self.seen, top=self.top, last=self.last),
                                  ensure_ascii=False), encoding="utf8")
        os.replace(tmp, self.state_file)

    def finish(self):
        (self.dir / "done.txt").write_text(f"{len(list(self.dir.glob('*.png')))} ảnh", encoding="utf8")
        self.clear()

    def feed(self, img, r, now):
        if img is None:                                 # chuyển sang cửa sổ khác: tạm dừng, chưa coi là hết trận
            self.left = self.left or now
            if self.dir and now - self.left > 900: self.finish()
            return
        if self.left:
            if self.dir: self.seen = max(self.seen, now)
            self.left = 0
        if self.dir and now - self.seen > self.quiet: self.finish()
        rnd = r["round"]
        if not rnd or (r["hp"] is None and not self.dir): return   # chưa thấy máu thì chưa tin là đã vào trận
        same, self.prev = rnd == self.prev, rnd
        if not same: return                             # hai lần liền đọc cùng vòng mới tin
        if self.dir and stage(rnd) < stage(self.top): self.finish(); self.prev = rnd   # vòng tụt về đầu = trận mới
        self.seen = now
        if not self.dir:
            self.dir = self.root / time.strftime("tran_%Y%m%d_%H%M%S")
            n = 1
            while self.dir.exists():
                n += 1; self.dir = self.root / (time.strftime("tran_%Y%m%d_%H%M%S") + f"_{n}")
            self.dir.mkdir()
        self.top = max(self.top, rnd)
        if r != self.last:
            with open(self.dir / "log.jsonl", "a", encoding="utf8") as f:
                f.write(json.dumps({"t": round(now, 1), **r}, ensure_ascii=False) + "\n")
            self.last = r
        self.save_state()
        if stage(rnd) < 2 or r["shop"] is None: return
        unsure = any(r[k] is None for k in ("level", "xp", "gold", "hp")) or None in r["shop"]
        for tag, want in (("shop", True), ("chua_chac", unsure)):
            path = self.dir / f"{rnd}_{tag}.png"
            if not want or path.exists(): continue      # file đã có thì không chụp lại, kể cả sau khi mở lại app
            path.with_suffix(".json").write_text(json.dumps(r, ensure_ascii=False), encoding="utf8")
            tmp = path.with_suffix(".part")
            img.save(tmp, "PNG"); os.replace(tmp, path)
            break
