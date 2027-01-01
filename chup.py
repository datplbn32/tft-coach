"""Chụp màn hình & quét trực tiếp TFT (chạy bằng chup.bat):
- Tự chụp ảnh mỗi 15 giây khi TFT ở trước màn hình (Ctrl+Alt+S chụp tay, Ctrl+Alt+Q thoát).
- Quét 5 ô Shop + 3 thẻ Lõi nâng cấp liên tục (~0.4 giây/lần) khi TFT đang mở:
  + Khoanh xanh tướng nên mua trong shop & khoanh Lõi nên chọn/đổi trực tiếp trên màn hình (Ctrl+Alt+O tắt/bật khung).
  + Tự gửi tướng bạn vừa mua và gợi ý Lõi về trang Cây lên cấp TFT.html qua cổng 18765.
- Phát luôn trang tool qua Wi-Fi nhà: điện thoại (cùng Wi-Fi) mở http://<IP máy tính>:18765 là xem được.
"""
import ctypes, ipaddress, json, os, re, socket, sys, threading, time, urllib.error, urllib.parse, urllib.request, winsound
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from ctypes import wintypes
from datetime import datetime
from pathlib import Path

APP_VER = "2.3.0"
GH_RELEASE_API = "https://api.github.com/repos/datplbn32/tft-coach/releases/latest"

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ctypes.windll.kernel32.SetConsoleOutputCP(65001)
ROOT = Path(__file__).resolve().parent
sys.path[:0] = [str(ROOT / "libs"), str(ROOT / "libs_cv")]
from PIL import ImageGrab

import quet, vien

PORT = 18765        # dùng 18765 để không đụng cổng 8765 của Windows HTTP.sys
TU_DONG = 15        # giây giữa 2 ảnh tự chụp
TRAN_MOI = 180      # rời TFT lâu hơn chừng này giây thì tính là trận mới
QUET_MOI = 0.10     # nhịp quét: 1 vòng (chụp ~80 ms + đọc ~15 ms) rồi nghỉ cho đủ chừng này giây → ~9 lần/giây
                    # (trước 19/12/2026 nghỉ cứng 0,08 giây SAU mỗi vòng nên thật ra chỉ ~5 lần/giây)
u32 = ctypes.windll.user32

try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    try:
        u32.SetProcessDPIAware()
    except Exception:
        pass


def in_game():
    b = ctypes.create_unicode_buffer(64)
    u32.GetWindowTextW(u32.GetForegroundWindow(), b, 64)
    return b.value.strip() == "TFT"


lock = threading.Lock()
tran = {"thu_muc": None, "lan_cuoi": 0.0}

HTML_DIR = (ROOT / "html").resolve()
TRANG = "Cây lên cấp TFT.html"
MIME = {".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon",
        ".json": "application/manifest+json; charset=utf-8"}


def ip_lan():
    """Địa chỉ của máy tính trong mạng Wi-Fi nhà (không gửi gói tin nào ra ngoài)."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return ""
    finally:
        s.close()


class MayChu(ThreadingHTTPServer):
    allow_reuse_address = False     # Windows: để mở lần 2 thì báo trùng cổng, không chạy 2 bản cùng lúc
    daemon_threads = True


live_lock = threading.Lock()
ctx = {"roster": [], "wanted": [], "have": [], "costs": {}, "aug": {}}
live = {"in_game": False, "shop": None, "augments": None, "bought": [], "seq": 0, "seen": {}, "events": [], "lan": "", "gold": None, "hp": None, "round": None, "level": None, "mo_khoa": [], "streak": 0, "update": None}  # seen: tướng → số lượt đã hiện ở shop trong trận
overlay = vien.VienOverlay()


def chup(tay=False):
    with lock:
        if not in_game():
            if tay:
                print("Không chụp: TFT không ở trước màn hình.")
            return
        now = time.time()
        if tran["thu_muc"] is None or now - tran["lan_cuoi"] > TRAN_MOI:
            tran["thu_muc"] = ROOT / "anh" / datetime.now().strftime("%Y-%m-%d_%H%M")
            tran["thu_muc"].mkdir(parents=True, exist_ok=True)
            print(f"Trận mới: {tran['thu_muc']}")
        tran["lan_cuoi"] = now
        ten = datetime.now().strftime("%H%M%S") + ("_HOI" if tay else "") + ".jpg"
        ImageGrab.grab().convert("RGB").save(tran["thu_muc"] / ten, quality=85)
    if tay:
        winsound.Beep(1200, 120)
        print(f"Đã chụp: {ten}")


def tach_tran():
    """Vòng quay về 1-x với máu 100 = TRẬN MỚI, dù chưa nghỉ quá 3 phút → mở thư mục ảnh + nhật ký mới.
    (13/12/2026: trận Jhin bắt đầu sau trận Vayne chưa tới 3 phút nên 2 trận ghi chung 1 thư mục.)"""
    with lock:
        moi = ROOT / "anh" / datetime.now().strftime("%Y-%m-%d_%H%M")
        if tran["thu_muc"] is None or moi == tran["thu_muc"]:
            return False
        tran["thu_muc"] = moi
        tran["lan_cuoi"] = time.time()
        moi.mkdir(parents=True, exist_ok=True)
    print(f"Trận mới (vòng về 1-1): {moi}")
    return True


def log_file():
    with lock:
        if tran["thu_muc"] and time.time() - tran["lan_cuoi"] <= TRAN_MOI:
            return tran["thu_muc"] / "html_log.jsonl"
    d = ROOT / "anh" / "html_log"
    d.mkdir(parents=True, exist_ok=True)
    return d / (datetime.now().strftime("%Y-%m-%d") + ".jsonl")


# Trạng thái tool (bài đã chốt, cấp, tướng đã có, đồ...) dùng CHUNG cho mọi trang đang mở (máy tính + điện thoại).
# Trang nào đổi gì thì gửi lên đây; trang khác thấy "rev" đổi sẽ tải về → 2 nơi luôn giống nhau, máy quét không bị 2 trang giành nhau.
chung = {"rev": 0, "by": "", "seq": 0, "data": None}


# Bài người chơi tự chế (trang "Bài của tôi"): 1 file .js để mở bằng file, qua máy chủ hay trên điện thoại đều đọc được.
BAI_FILE = HTML_DIR / "app" / "bai-tu-che.js"
DRIVE_CFG_FILE = ROOT / "data" / "drive_sync.json"
bai_lock = threading.Lock()


def _sem_gt(a, b):
    def p(s):
        return tuple(int(x) for x in re.findall(r"\d+", str(s or ""))[:3]) or (0, 0, 0)
    return p(a) > p(b)


def kiem_cap_nhat():
    """Kiểm tra nhẹ bản phát hành mới nhất trên GitHub 1 lần lúc mở tool (timeout 4s, mất mạng bỏ qua im lặng)."""
    try:
        req = urllib.request.Request(GH_RELEASE_API, headers={"User-Agent": f"TFT-Coach/{APP_VER}", "Accept": "application/vnd.github+json"})
        with urllib.request.urlopen(req, timeout=4) as r:
            d = json.loads(r.read().decode("utf-8", "replace"))
        tag = str(d.get("tag_name") or "").lstrip("vV")
        if tag and _sem_gt(tag, APP_VER):
            exe = ""
            for a in d.get("assets") or []:
                nm = str(a.get("name") or "")
                if nm.lower().endswith(".exe"):
                    exe = a.get("browser_download_url") or ""
                    break
            with live_lock:
                live["update"] = {
                    "ver": tag,
                    "title": str(d.get("name") or f"TFT Coach v{tag}")[:120],
                    "body": str(d.get("body") or "")[:1800],
                    "url": str(d.get("html_url") or ""),
                    "exe_url": exe,
                }
            print(f"✨ Đã có bản mới trên GitHub: v{tag} ({d.get('html_url') or ''})")
    except Exception:
        pass


def doc_drive_cfg():
    try:
        if DRIVE_CFG_FILE.is_file():
            d = json.loads(DRIVE_CFG_FILE.read_text(encoding="utf-8"))
            if isinstance(d, dict):
                return {"url": str(d.get("url") or ""), "user": str(d.get("user") or ""), "pass": str(d.get("pass") or ""), "auto": bool(d.get("auto", True))}
    except Exception:
        pass
    return {"url": "", "user": "", "pass": "", "auto": True}


def ghi_drive_cfg(d):
    DRIVE_CFG_FILE.parent.mkdir(parents=True, exist_ok=True)
    obj = {
        "url": str(d.get("url") or "").strip()[:300],
        "user": str(d.get("user") or "").strip()[:32],
        "pass": str(d.get("pass") or "")[:64],
        "auto": bool(d.get("auto", True)),
    }
    DRIVE_CFG_FILE.write_text(json.dumps(obj, ensure_ascii=False), encoding="utf-8")
    return obj


def goi_drive_proxy(d):
    url = str(d.get("url") or "").strip()
    if not url.startswith("https://script.google.com/macros/s/") or "/exec" not in url:
        return {"ok": False, "err": "Link Apps Script không hợp lệ (chỉ nhận https://script.google.com/macros/s/.../exec)."}
    body = json.dumps({
        "action": str(d.get("action") or "sync"),
        "user": str(d.get("user") or ""),
        "pass": str(d.get("pass") or ""),
        "data": d.get("data"),
    }, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "text/plain; charset=utf-8", "User-Agent": f"TFT-Coach/{APP_VER}"})
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            txt = r.read().decode("utf-8", "replace")
            return json.loads(txt)
    except urllib.error.HTTPError as e:
        return {"ok": False, "err": f"Google Drive trả lỗi HTTP {e.code}. Kiểm tra lại quyền 'Bất kỳ ai' (Anyone) khi triển khai Apps Script."}
    except Exception as e:
        return {"ok": False, "err": f"Không kết nối được Google Drive: {e}"}


def doc_lich_su():
    """Tổng hợp lịch sử trận đấu + nhận xét sau trận từ các thư mục anh/<ngày_giờ>/html_log.jsonl."""
    anh_dir = ROOT / "anh"
    matches = []
    if anh_dir.is_dir():
        dirs = sorted([p for p in anh_dir.iterdir() if p.is_dir() and re.match(r"^\d{4}-\d{2}-\d{2}_\d{4}$", p.name)], reverse=True)[:35]
        for d in dirs:
            lf = d / "html_log.jsonl"
            if not lf.is_file():
                continue
            bai, hang, max_cap, vong_cuoi, rolls = "", None, 0, "", 0
            augs, pts_map, ms_list = [], {}, []
            nhac_cnt = {}
            c8_vong = ""
            min_hp_top4 = 100
            try:
                for line in lf.read_text(encoding="utf-8", errors="replace").splitlines():
                    if not line.strip():
                        continue
                    try:
                        o = json.loads(line)
                    except Exception:
                        continue
                    if o.get("nhanh") and o["nhanh"] not in ("(chưa chốt)", "all"):
                        bai = str(o["nhanh"])
                    if o.get("doi_nhanh") and o["doi_nhanh"] not in ("(chưa chốt)", "all"):
                        bai = str(o["doi_nhanh"])
                    if o.get("bai") and o["bai"] != "(chưa chốt)":
                        bai = str(o["bai"])
                    if o.get("ket_thuc") and isinstance(o.get("hang"), int):
                        hang = o["hang"]        # dòng kết thúc cuối cùng mới là hạng đúng
                    if o.get("da_chon_loi"):
                        nm = str(o["da_chon_loi"])
                        if nm not in augs:
                            augs.append(nm)
                    if o.get("loai"):
                        lo = str(o["loai"])
                        nhac_cnt[lo] = nhac_cnt.get(lo, 0) + 1
                    v = o.get("vong")
                    if isinstance(v, str) and re.match(r"^\d-\d$", v):
                        vong_cuoi = v
                        p = pts_map.setdefault(v, {"r": v})
                        if isinstance(o.get("mau"), int):
                            p["hp"] = o["mau"]
                            min_hp_top4 = min(min_hp_top4, o["mau"])
                        if isinstance(o.get("vang"), int):
                            p["g"] = o["vang"]
                    cp = o.get("cap") or o.get("len_cap")
                    if isinstance(cp, int):
                        max_cap = max(max_cap, cp)
                        if cp == 8 and not c8_vong and isinstance(v, str):
                            c8_vong = v
                    if isinstance(o.get("doi_shop_vong_truoc"), int):
                        rolls += o["doi_shop_vong_truoc"]
                    if isinstance(o.get("quet_ms"), (int, float)) and o["quet_ms"] > 0:
                        ms_list.append(float(o["quet_ms"]))
            except Exception:
                continue
            if not pts_map and hang is None and not bai:
                continue
            pts = [pts_map[k] for k in sorted(pts_map.keys(), key=lambda s: tuple(int(x) for x in s.split("-")))]
            if len(pts) > 22:
                step = max(1, len(pts) // 20)
                pts = pts[::step] + ([pts[-1]] if pts[-1] is not pts[::step][-1] else [])
            review = []
            if nhac_cnt.get("om_vang"):
                review.append(f"💸 Có {nhac_cnt['om_vang']} lần ôm vàng trễ mốc lên cấp — thử bấm Mua XP dứt khoát hơn.")
            if nhac_cnt.get("khong_roll"):
                review.append(f"🎲 Bấm Đổi lại {nhac_cnt['khong_roll']} lần ở giai đoạn nên giữ lãi 50v.")
            if nhac_cnt.get("roll_bu"):
                review.append("⚡ Có kích hoạt ROLL BÙ để tìm nốt tướng thiếu.")
            if c8_vong and tuple(int(x) for x in c8_vong.split("-")) > (4, 3):
                review.append(f"⏱ Lên Cấp 8 khá muộn (vòng {c8_vong} so với mốc chuẩn 4-2).")
            if hang and hang <= 4 and min_hp_top4 <= 25:
                review.append(f"🔥 Lội ngược dòng cực đỉnh từ {min_hp_top4} máu để vào Top {hang}!")
            if not review:
                review.append("✓ Nhịp lên cấp & kinh tế ổn định, không mắc lỗi lớn nào bị cảnh báo!" if (hang and hang <= 4) else "💡 Ghi thêm đồ & lõi để Coach phân tích sâu hơn ở trận sau.")
            ngay = f"{d.name[8:10]}/{d.name[5:7]} {d.name[11:13]}:{d.name[13:15]}"
            matches.append({
                "id": d.name, "ngay": ngay, "bai": bai.split(" (")[0] if bai else "",
                "hang": hang, "max_cap": max_cap, "vong_cuoi": vong_cuoi, "rolls": rolls,
                "augs": augs[:3], "pts": pts, "review": review,
                "avg_ms": round(sum(ms_list) / len(ms_list)) if ms_list else None,
            })
    ranked = [m for m in matches if isinstance(m.get("hang"), int)]
    avg = sum(m["hang"] for m in ranked) / len(ranked) if ranked else None
    top4 = round(100 * sum(1 for m in ranked if m["hang"] <= 4) / len(ranked)) if ranked else None
    top1 = round(100 * sum(1 for m in ranked if m["hang"] == 1) / len(ranked)) if ranked else None
    all_ms = [m["avg_ms"] for m in matches if m.get("avg_ms")]
    by_comp = {}
    for m in ranked:
        t = m["bai"] or "Chưa chốt"
        by_comp.setdefault(t, []).append(m["hang"])
    comps = sorted([
        {
            "ten": t, "n": len(hs), "avg": sum(hs) / len(hs),
            "top4": round(100 * sum(1 for h in hs if h <= 4) / len(hs)),
            "top1": round(100 * sum(1 for h in hs if h == 1) / len(hs)),
        }
        for t, hs in by_comp.items()
    ], key=lambda x: (-x["n"], x["avg"]))
    return {
        "matches": matches,
        "comps": comps,
        "stats": {
            "total": len(matches), "avg": avg, "top4_pct": top4, "top1_pct": top1,
            "avg_ms": round(sum(all_ms) / len(all_ms)) if all_ms else None,
        },
    }


def doc_luc_bai():
    try:
        m = re.search(r'"luc":\s*(\d+)', BAI_FILE.read_text(encoding="utf-8"))
        return int(m.group(1)) if m else 0
    except (OSError, ValueError):
        return 0


bai_luc = {"luc": doc_luc_bai()}


def ghi_bai(d):
    """Ghi bộ bài mới nếu mới hơn bản đang có. Trả về số hiệu đang giữ. Trang web tự lọc lại từng ô khi đọc (sachBai)."""
    luc, bai = d.get("luc"), d.get("bai")
    an = [str(k)[:4] for k in (d.get("an") or [])][:30]      # bài có sẵn người chơi đã bỏ
    if type(luc) is not int or luc <= 0 or not isinstance(bai, list) or len(bai) > 30 or not all(isinstance(b, dict) for b in bai):
        raise ValueError("bài tự chế sai kiểu")
    with bai_lock:
        if luc > bai_luc["luc"]:
            tam = BAI_FILE.with_suffix(".tmp")
            tam.write_text("window.BAI_FILE=" + json.dumps({"luc": luc, "bai": bai, "an": an}) + ";\n", encoding="utf-8")
            os.replace(tam, BAI_FILE)
            bai_luc["luc"] = luc
        return bai_luc["luc"]


class NhatKy(BaseHTTPRequestHandler):
    def _cors(self, code, ctype=None):
        self.send_response(code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        if ctype:
            self.send_header("Content-Type", ctype)
        self.end_headers()

    def _noi_bo(self):
        """Chỉ nhận máy này và thiết bị trong mạng nhà (điện thoại cùng Wi-Fi); máy ngoài Internet bị từ chối."""
        try:
            ip = ipaddress.ip_address(self.client_address[0])
            return ip.is_loopback or ip.is_private
        except ValueError:
            return False

    def do_OPTIONS(self):
        self._cors(204 if self._noi_bo() else 403)

    def do_GET(self):
        if not self._noi_bo():
            self._cors(403)
            return
        url = urllib.parse.urlsplit(self.path)
        if url.path == "/live":
            q = urllib.parse.parse_qs(url.query)
            with live_lock:
                payload = {
                    "in_game": live["in_game"],
                    "shop": live["shop"],
                    "augments": live["augments"],
                    "seq": live["seq"],
                    "seen": dict(live["seen"]),
                    "lan": live["lan"],
                    "gold": live["gold"],       # số vàng / máu của mình đọc từ màn hình (None = chưa đọc được)
                    "hp": live["hp"],
                    "quet_ms": live.get("quet_ms"),     # lần quét gần nhất mất bao nhiêu ms (chụp + đọc)
                    "round": live["round"],     # vòng đang chơi ("3-2") và cấp của mình, đọc từ màn hình
                    "level": live["level"],
                    "mo_khoa": list(live["mo_khoa"]),   # tướng mở khóa máy quét tự nhận ra (Pyke): trang web tự tick ô nhiệm vụ
                    "streak": live.get("streak", 0),    # chuỗi thắng (+N) / thua (-N)
                    "update": live.get("update"),       # bản phát hành mới hơn trên GitHub (nếu có)
                    "state_rev": chung["rev"],  # trạng thái dùng chung: số hiệu + trang vừa gửi
                    "state_by": chung["by"],
                    "bai_luc": bai_luc["luc"],  # số hiệu bộ bài tự chế: trang khác thấy mới hơn thì tải lại
                }
                if "since" in q:
                    # Trang mới: mỗi trang (máy tính / điện thoại) tự nhớ đã nhận tới lượt mua nào → mở 2 nơi không mất lượt
                    try:
                        since = int(q["since"][0])
                    except ValueError:
                        since = live["seq"]
                    payload["bought"] = [n for i, n in live["events"] if i > since] if since >= 0 else []
                else:
                    payload["bought"] = list(live["bought"])
                    live["bought"].clear()
            data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self._cors(200, "application/json; charset=utf-8")
            self.wfile.write(data)
            return
        if url.path == "/state":
            with live_lock:
                data = json.dumps(chung, ensure_ascii=False).encode("utf-8")
            self._cors(200, "application/json; charset=utf-8")
            self.wfile.write(data)
            return
        if url.path == "/history":
            data = json.dumps(doc_lich_su(), ensure_ascii=False).encode("utf-8")
            self._cors(200, "application/json; charset=utf-8")
            self.wfile.write(data)
            return
        if url.path == "/drive/cfg":
            data = json.dumps(doc_drive_cfg(), ensure_ascii=False).encode("utf-8")
            self._cors(200, "application/json; charset=utf-8")
            self.wfile.write(data)
            return
        # Phát trang tool (thư mục html/) để điện thoại cùng Wi-Fi mở được
        path = urllib.parse.unquote(url.path)
        if path in ("", "/"):
            self.send_response(302)
            self.send_header("Location", "/" + urllib.parse.quote(TRANG) + ("?" + url.query if url.query else ""))
            self.end_headers()
            return
        f = (HTML_DIR / path.lstrip("/")).resolve()
        if HTML_DIR in f.parents and f.is_file() and f.suffix.lower() in MIME:
            data = f.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", MIME[f.suffix.lower()])
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(data)
            return
        self._cors(404)

    def do_POST(self):
        if not self._noi_bo():
            self._cors(403)
            return
        length = min(int(self.headers.get("Content-Length") or 0), 500_000)
        body = self.rfile.read(length)
        if self.path == "/log":
            try:
                e = json.loads(body.decode("utf-8"))
                with open(log_file(), "a", encoding="utf-8") as f:
                    f.write(json.dumps(e, ensure_ascii=False) + "\n")
                print("Html:", " ".join(f"{k}={v}" for k, v in e.items() if k != "gio"))
            except Exception as ex:
                print("Lỗi nhật ký html:", ex)
            self._cors(204)
            return
        if self.path == "/state":
            try:
                d = json.loads(body.decode("utf-8"))
                if not isinstance(d.get("data"), str):
                    raise ValueError("thiếu data")
                with live_lock:
                    chung["rev"] += 1
                    chung["by"] = str(d.get("by") or "")[:32]
                    chung["seq"] = int(d.get("seq") or 0)
                    chung["data"] = d["data"]
                    rev = chung["rev"]
            except Exception as ex:
                print("Lỗi trạng thái chung:", ex)
                self._cors(400)
                return
            self._cors(200, "application/json; charset=utf-8")
            self.wfile.write(json.dumps({"rev": rev}).encode("utf-8"))
            return
        if self.path == "/bai":
            try:
                luc = ghi_bai(json.loads(body.decode("utf-8")))
            except Exception as ex:
                print("Lỗi lưu bài tự chế:", ex)
                self._cors(400)
                return
            self._cors(200, "application/json; charset=utf-8")
            self.wfile.write(json.dumps({"luc": luc}).encode("utf-8"))
            return
        if self.path == "/drive/cfg":
            try:
                cfg = ghi_drive_cfg(json.loads(body.decode("utf-8")))
            except Exception as ex:
                print("Lỗi lưu cấu hình Drive:", ex)
                self._cors(400)
                return
            self._cors(200, "application/json; charset=utf-8")
            self.wfile.write(json.dumps({"ok": True, "user": cfg["user"]}).encode("utf-8"))
            return
        if self.path == "/drive":
            try:
                res = goi_drive_proxy(json.loads(body.decode("utf-8")))
            except Exception as ex:
                res = {"ok": False, "err": str(ex)}
            self._cors(200, "application/json; charset=utf-8")
            self.wfile.write(json.dumps(res, ensure_ascii=False).encode("utf-8"))
            return
        if self.path == "/sync":
            try:
                data = json.loads(body.decode("utf-8"))
                with live_lock:
                    if data.get("van_moi"):
                        live["seen"].clear()      # bấm "Ván mới" trên web → đếm shop lại từ đầu
                        live["gold"] = live["hp"] = live["round"] = live["level"] = None
                        live["mo_khoa"] = []
                        live["van_moi"] = True    # vòng quét thấy cờ này sẽ quên vàng / máu trận trước
                    if "roster" in data:
                        ctx["roster"] = data["roster"]
                    if "wanted" in data:
                        ctx["wanted"] = data["wanted"]
                    if "have" in data:
                        ctx["have"] = data["have"]
                    if "costs" in data:
                        ctx["costs"] = data["costs"]
                    if "aug" in data:
                        ctx["aug"] = data["aug"]
            except Exception as ex:
                print("Lỗi đồng bộ html:", ex)
            self._cors(204)
            return
        self._cors(404)

    def log_message(self, *a):
        pass


def tu_dong():
    while True:
        time.sleep(TU_DONG)
        try:
            chup()
        except Exception as e:
            print("Lỗi chụp:", e)


def ghi_log(e, file=None):
    """Ghi 1 dòng nhật ký vào cùng file với log HTML (anh/<trận>/html_log.jsonl), hoặc vào file chỉ định."""
    try:
        e = {"gio": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), **e}
        with open(file or log_file(), "a", encoding="utf-8") as f:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
    except Exception as ex:
        print("Lỗi ghi nhật ký quét:", ex)


def log_quet(res, cur_ctx, nho, seen=None):
    """Ghi lại những gì tool quét được & khuyên (shop, lõi, mua, vàng, máu) để cải thiện tool về sau."""
    aug = cur_ctx.get("aug") or {}
    seen = seen or {}
    bai = aug.get("comp_name") or "(chưa chốt)"
    shop = res.get("shop")
    vang, mau = res.get("gold"), res.get("hp")
    vong, cap = res.get("round"), res.get("level")
    cuoi = nho.setdefault("cuoi", {})
    for k, v in (("vong", vong), ("cap", cap), ("vang", vang), ("mau", mau)):
        if v is not None:
            cuoi[k] = v
    cuoi["bai"] = bai if bai != "(chưa chốt)" else cuoi.get("bai", bai)
    # Màn hình kết thúc trận → 1 dòng hạng cuối (mỗi trận 1 lần; vòng mới của trận sau mới cho ghi lại)
    # Đọc lại ra hạng khác (lần đầu nhầm vào hoạt cảnh) → ghi thêm dòng "sua": dòng ket_thuc CUỐI CÙNG là đúng
    if res.get("hang") and res["hang"] != nho.get("hang"):
        e = {"nguon": "quet", "ket_thuc": True, "hang": res["hang"]}
        if nho.get("hang"):
            e["sua"] = nho["hang"]
        nho["hang"] = res["hang"]
        e.update({k: cuoi[k] for k in ("bai", "vong", "cap", "mau", "vang") if k in cuoi})
        # Ghi vào log của CHÍNH trận đó (màn hình cuối đôi khi bị chụp sang thư mục mới khi để lâu hơn 3 phút)
        tm = cuoi.get("thu_muc")
        if tm is not None and tm != tran["thu_muc"]:
            e["tran"] = tm.name
        ghi_log(e, tm / "html_log.jsonl" if tm is not None else None)
        print(f"Kết thúc trận: HẠNG {res['hang']}")
    # Sang vòng mới → 1 dòng mốc (vòng, cấp, vàng, máu): xem lại trận là thấy ngay từng vòng mình có gì
    if vong and vong != nho.get("vong"):
        # Đang ở giai đoạn 3 trở lên (hoặc vừa ghi hạng cuối trận) mà vòng về lại 1-x, máu 100, cấp ≤ 3 → trận mới
        cu = str(nho.get("vong") or "")
        # (hoặc vừa bấm "Ván mới" trên trang lúc đang từ giai đoạn 2 trở lên: cờ cho_tach. 17/12: bấm Ván mới làm quên vòng cũ nên không tách.)
        cho_tach = nho.pop("cho_tach", False)
        if (str(vong).startswith("1-") and ((cu[:1] != "" and cu[:1] in "3456789") or nho.get("hang") or cho_tach)
                and mau in (None, 100) and (cap or 1) <= 3 and tach_tran()):
            nho["tach"] = True          # vòng quét thấy thư mục đổi sẽ quên shop / vàng / máu trận trước (giữ vòng: dòng mốc ghi ngay dưới đây)
            nho.pop("cap", None)
            nho.pop("mau", None)
            cuoi.clear()
        nho["vong"] = vong
        nho.pop("hang", None)
        nho["nhac"] = set()
        if tran["thu_muc"] is not None:
            cuoi["thu_muc"] = tran["thu_muc"]   # thư mục ảnh của trận đang chơi (không phải thư mục chỉ chụp màn hình cuối)
        e = {"nguon": "quet", "vong": vong, "bai": bai}
        for k, v in (("cap", cap), ("vang", vang), ("mau", mau)):
            if v is not None:
                e[k] = v
        # Số lần bấm Đổi lại máy quét đếm được trong vòng VỪA XONG (bấm thật nhanh có thể đếm hụt: coi là "ít nhất")
        so_roll = res.get("so_roll")
        if so_roll is not None:
            n = so_roll - nho.get("so_roll", 0)
            if n > 0:
                e["doi_shop_vong_truoc"] = n
            nho["so_roll"] = so_roll
        # Tốc độ quét của vòng VỪA XONG: trung bình / chậm nhất 1 lần quét (ms), số lần quét, số lần khựng quá nửa giây
        do = nho.pop("do", None)
        if do and do["n"]:
            e["quet_ms"] = round(do["tong"] / do["n"])
            e["quet_max"] = round(do["max"])
            e["quet_lan"] = do["n"]
            if do["cham"]:
                e["quet_khung"] = do["cham"]
        ghi_log(e)
    # Vừa lên cấp → 1 dòng riêng: biết lên cấp ở vòng nào (đúng / sai mốc của bài)
    if cap and cap != nho.get("cap"):
        e = {"nguon": "quet", "len_cap": cap, "bai": bai}
        if nho.get("cap"):
            e["cap_truoc"] = nho["cap"]
        for k, v in (("vong", vong), ("vang", vang)):
            if v is not None:
                e[k] = v
        nho["cap"] = cap
        ghi_log(e)
    # Máy quét vừa nhận ra mở khóa tướng (Pyke: hết 1 vòng giao tranh còn ≥ 85v từ Cấp 7) → 1 dòng mo_khoa
    for u in res.get("mo_khoa") or []:
        if u not in nho.setdefault("mo_khoa", set()):
            nho["mo_khoa"].add(u)
            e = {"nguon": "quet", "mo_khoa": u, "bai": bai}
            for k, v in (("vong", vong), ("cap", cap), ("vang", vang), ("mau", mau)):
                if v is not None:
                    e[k] = v
            ghi_log(e)
    # Máu đổi (vừa thua 1 vòng / trận mới) → ghi 1 dòng riêng: biết mất bao nhiêu máu, lúc đó còn bao nhiêu vàng
    if mau is not None and nho.get("mau") is None:
        nho["mau"] = mau
    elif mau is not None and mau != nho["mau"]:
        cho = nho.get("mau_cho")
        if not cho or cho[0] != mau:
            nho["mau_cho"] = (mau, time.time())
        elif time.time() - cho[1] >= 2.5:
            e = {"nguon": "quet", "mau": mau, "mau_truoc": nho["mau"], "bai": bai}
            if vang is not None:
                e["vang"] = vang
            if vong:
                e["vong"] = vong
            nho["mau"] = mau
            nho.pop("mau_cho", None)
            ghi_log(e)
    elif mau is not None:
        nho.pop("mau_cho", None)
    # Tool vừa khoanh nút nhắc (Mua XP: "ĐẾN LÚC LÊN CẤP n", Đổi lại: "CHƯA ĐỦ 50v") → ghi 1 lần mỗi vòng:
    # xem lại trận biết tool có nhắc không, nhắc ở vòng nào, mình làm theo hay không
    for b in res.get("boxes") or []:
        nhan = b[5] if len(b) > 5 else ""
        opt = b[6] if len(b) > 6 and isinstance(b[6], dict) else {}
        # loại nhắc: len_cap (Mua XP) · khong_doi_shop (bài reroll chưa đủ 50v) · roll / dung_roll / khong_roll (kế hoạch roll)
        k = opt.get("loai") or ("len_cap" if nhan.startswith("ĐẾN LÚC LÊN CẤP") else "khong_doi_shop" if nhan.startswith("CHƯA ĐỦ 50v") else None)
        if k == "chon_do":
            k = None            # thẻ Chọn Một đã có dòng chon_do riêng
        if k and k not in nho.setdefault("nhac", set()):
            nho["nhac"].add(k)
            e = {"nguon": "quet", "nhac": nhan, "loai": k, "bai": bai}
            for kk, v in (("vong", vong), ("cap", cap), ("vang", vang), ("mau", mau)):
                if v is not None:
                    e[kk] = v
            ghi_log(e)
    # Chỉ ghi khi shop KHÁC lần ghi trước (shop bị che rồi hiện lại không ghi lặp)
    if shop is not None and any(shop) and tuple(shop) != nho.get("shop"):
        nho["shop"] = tuple(shop)
        muon = set(cur_ctx.get("wanted") or [])
        e = {"nguon": "quet", "shop": shop, "khoanh": [n for n in shop if n and n in muon], "bai": bai}
        dem = {n: seen.get(n, 0) for n in shop if n}
        if dem:
            e["dem"] = dem      # số lượt mỗi tướng đã hiện ở shop từ đầu trận
        if res.get("uu_tien"):
            e["uu_tien"] = res["uu_tien"]       # không đủ vàng mua hết: thứ tự tool đã đánh số ƯU TIÊN 1, 2, 3
        if vang is not None:
            e["vang"] = vang
        if mau is not None:
            e["mau"] = mau
        ghi_log(e)
    if res.get("bought"):
        e = {"nguon": "quet", "mua": res["bought"], "bai": bai}
        if vang is not None:
            e["vang"] = vang
        ghi_log(e)
    a = res.get("augments")
    sig = a and (a.get("pick"), bai, tuple((c.get("name"), c.get("action")) for c in a.get("cards", [])))
    if a is not None and sig != nho.get("aug"):
        nho["aug"] = sig
        ghi_log({
            "nguon": "quet", "bai": bai, "giai_doan": aug.get("stage"), "luot_loi": a.get("pick"),
            "moc": {1: "2-1", 2: "3-2", 3: "4-2"}.get(a.get("pick")), "vong": vong, "cap": cap, "vang": vang, "mau": mau,
            "da_chon": [x.get("en") for x in aug.get("chosen") or []], "do": aug.get("items"),
            "loi": [{"ten": c.get("name"), "en": c.get("en"), "hang": c.get("tier"), "diem": c.get("score"),
                     "lam": c.get("action"), "ly_do": c.get("why")} for c in a.get("cards", [])],
            "khuyen": a.get("advice"),
        })
    # Màn hình "Chọn Một" dưới đáy (lò rèn / tạo tác / ánh sáng / ấn): ghi các thẻ + điểm + thẻ tool khuyên, 1 lần mỗi màn hình
    ch = res.get("chon")
    sig = ch and tuple((c.get("ten") or "?", c.get("diem")) for c in ch)
    if ch:
        nho["chon_luc"] = time.time()
    if ch and sig != nho.get("chon") and any(c.get("ten") for c in ch):
        nho["chon"] = sig
        co = [c for c in ch if "diem" in c]
        tot = max(co, key=lambda c: c["diem"]) if co else None
        ghi_log({
            "nguon": "quet", "chon_do": [{"doc": c.get("name"), "ten": c.get("ten"), "diem": c.get("diem"), "cho": c.get("u"),
                                          "ly_do": c.get("ly")} for c in ch],
            "khuyen": tot and {"ten": tot.get("ten"), "cho": tot.get("u")}, "bai": bai,
            "vong": vong, "cap": cap, "vang": vang, "mau": mau,
        })
    elif not ch and time.time() - nho.get("chon_luc", 0) > 3:
        nho.pop("chon", None)


def vong_quet():
    scanner = quet.ScreenScanner()
    nho = {}
    t_vong = time.perf_counter()
    while True:
        time.sleep(max(0.02, QUET_MOI - (time.perf_counter() - t_vong)))
        t_vong = time.perf_counter()
        if not in_game():
            overlay.update([], False)
            with live_lock:
                live["in_game"] = False
            time.sleep(0.3)             # TFT không ở trước màn hình: không cần dò dày
            continue
        try:
            img = ImageGrab.grab()
            if img.mode != "RGB":
                img = img.convert("RGB")
            t_chup = time.perf_counter()
            with live_lock:
                cur_ctx = {"roster": list(ctx["roster"]), "wanted": list(ctx["wanted"]), "have": list(ctx["have"]), "costs": dict(ctx["costs"]), "aug": dict(ctx["aug"])}
            # Trận mới (thư mục ảnh đổi) → đếm shop lại từ đầu, quên vàng / máu của trận trước
            thu_muc = tran["thu_muc"]
            tran_moi = thu_muc is not None and nho.get("tran") is not None and thu_muc != nho["tran"]
            with live_lock:
                van_moi = live.pop("van_moi", False)
            if tran_moi or van_moi:
                scanner.quen_tran()
                giu_vong = nho.pop("tach", False)      # trận mới nhận ra nhờ vòng về 1-1: dòng mốc 1-1 đã ghi, đừng ghi lần nữa
                if tran_moi:
                    nho.pop("cho_tach", None)
                elif str(nho.get("vong") or "")[:1] in tuple("23456789"):
                    nho["cho_tach"] = True              # bấm Ván mới: lần tới vòng về 1-x thì mở thư mục mới
                for k in ("mau", "vong", "cap", "mau_cho", "mo_khoa"):
                    if not (giu_vong and k == "vong"):
                        nho.pop(k, None)
            res = scanner.step(img, cur_ctx)
            overlay.update(res["boxes"], True)
            # Đo tốc độ quét (ms): chụp màn hình + đọc. Ghi vào dòng mốc mỗi vòng của nhật ký (quet_ms) và /live để biết máy quét có khựng không
            t_xong = time.perf_counter()
            ms = (t_xong - t_vong) * 1000
            do = nho.setdefault("do", {"n": 0, "tong": 0.0, "max": 0.0, "cham": 0, "chup": 0.0})
            do["n"] += 1
            do["tong"] += ms
            do["chup"] += (t_chup - t_vong) * 1000
            do["max"] = max(do["max"], ms)
            do["cham"] += ms > 500
            with live_lock:
                if tran_moi:
                    live["seen"].clear()
                if thu_muc is not None:
                    nho["tran"] = thu_muc
                for n in res.get("moi") or []:
                    live["seen"][n] = live["seen"].get(n, 0) + 1
                seen = dict(live["seen"])
            log_quet(res, cur_ctx, nho, seen)
            with live_lock:
                live["in_game"] = True
                live["shop"] = res["shop"]
                live["augments"] = res["augments"]
                live["gold"] = res.get("gold")
                live["hp"] = res.get("hp")
                live["round"] = res.get("round")
                live["level"] = res.get("level")
                live["mo_khoa"] = res.get("mo_khoa") or []
                live["streak"] = res.get("streak", 0)
                live["quet_ms"] = round(ms)
                if res["bought"]:
                    live["bought"].extend(res["bought"])
                    del live["bought"][:-50]
                    for n in res["bought"]:
                        live["seq"] += 1
                        live["events"].append((live["seq"], n))
                    del live["events"][:-200]
                    print("Mua tướng:", ", ".join(res["bought"]))
        except Exception as e:
            print("Lỗi quét màn hình:", e)


def main():
    ctypes.windll.kernel32.SetConsoleTitleW("TFT Coach — ĐANG CHẠY (quét Shop & Lõi)")
    # Chỉ cho chạy 1 bản: khóa tên riêng của Windows (mở lần 2 sẽ thấy khóa đã có)
    k32 = ctypes.WinDLL("kernel32", use_last_error=True)
    k32.CreateMutexW(None, False, "TFTCoach_chup_py_1_ban")
    da_chay = ctypes.get_last_error() == 183        # ERROR_ALREADY_EXISTS
    srv = None
    if not da_chay:
        # 0.0.0.0 = nhận cả điện thoại cùng Wi-Fi; không được thì chỉ nhận máy này
        for host in ("0.0.0.0", "127.0.0.1"):
            try:
                srv = MayChu((host, PORT), NhatKy)
                break
            except OSError:
                continue
    if srv is None:
        print("TFT Coach đang chạy sẵn rồi! (Đóng cửa sổ này sau 2 giây...)")
        time.sleep(2)
        return
    ip = ip_lan() if srv.server_address[0] == "0.0.0.0" else ""
    if ip and ipaddress.ip_address(ip).is_private:
        live["lan"] = f"http://{ip}:{PORT}"
    MOD = 0x0001 | 0x0002 | 0x4000          # Alt + Ctrl, không lặp khi giữ phím
    hk_s = bool(u32.RegisterHotKey(None, 1, MOD, ord("S")))
    hk_q = bool(u32.RegisterHotKey(None, 2, MOD, ord("Q")))
    hk_o = bool(u32.RegisterHotKey(None, 3, MOD, ord("O")))
    hk_any = hk_s or hk_q or hk_o
    if not (hk_s and hk_q and hk_o):
        print("Lưu ý: có phím tắt bị cửa sổ khác dùng, vẫn quét shop & nối web bình thường.")
    overlay.start()
    threading.Thread(target=kiem_cap_nhat, daemon=True).start()
    threading.Thread(target=tu_dong, daemon=True).start()
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    threading.Thread(target=vong_quet, daemon=True).start()
    print("=== TFT COACH ĐANG CHẠY ===")
    print(f"Mở trên máy tính: http://127.0.0.1:{PORT}")
    print("Quét shop tức thì (~1ms) + khoanh chủ lực/dự phòng + đọc Lõi + nhắc mốc lãi + tự chụp 15s.")
    print("Phím tắt: Ctrl+Alt+S chụp tay | Ctrl+Alt+O tắt/bật khung khoanh | Ctrl+Alt+Q thoát.")
    if live["lan"]:
        print(f"Xem trên ĐIỆN THOẠI (cùng Wi-Fi): mở Safari / Chrome, gõ  {live['lan']}")
        print("  (Lần đầu Windows hỏi 'Cho phép Python truy cập mạng' → chọn mạng Riêng tư (Private) → Allow.)")
    if not hk_any:
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            overlay.stop()
            return
    msg = wintypes.MSG()
    while u32.GetMessageW(ctypes.byref(msg), None, 0, 0) > 0:
        if msg.message == 0x0312:            # WM_HOTKEY
            if msg.wParam == 2:
                overlay.stop()
                break
            if msg.wParam == 3:
                on = overlay.toggle()
                winsound.Beep(900 if on else 500, 100)
                print("Khung khoanh:", "BẬT" if on else "TẮT")
                continue
            try:
                chup(tay=True)
            except Exception as e:
                print("Lỗi chụp:", e)


if __name__ == "__main__":
    main()
