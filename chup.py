"""Chụp màn hình TFT để gửi Claude xem lại.

- Tự chụp mỗi 15 giây khi cửa sổ TFT đang ở trước.
- Ctrl+Alt+S: chụp ngay (có tiếng bíp), dùng lúc muốn hỏi riêng.
- Ctrl+Alt+Q: thoát.
Ảnh lưu vào anh/<ngày_giờ bắt đầu trận>/. Rời TFT quá 3 phút thì lần sau là trận mới.
"""
import ctypes, sys, threading, time, winsound
from ctypes import wintypes
from datetime import datetime
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ctypes.windll.kernel32.SetConsoleOutputCP(65001)
ROOT = Path(__file__).resolve().parent
sys.path[:0] = [str(ROOT / "libs")]
from PIL import ImageGrab

TU_DONG = 15        # giây giữa 2 ảnh tự chụp
TRAN_MOI = 180      # rời TFT lâu hơn chừng này giây thì tính là trận mới
u32 = ctypes.windll.user32

def in_game():
    b = ctypes.create_unicode_buffer(64)
    u32.GetWindowTextW(u32.GetForegroundWindow(), b, 64)
    return b.value.strip() == "TFT"

lock = threading.Lock()
tran = {"thu_muc": None, "lan_cuoi": 0.0}

def chup(tay=False):
    with lock:
        if not in_game():
            if tay: print("Không chụp: TFT không ở trước màn hình.")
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

def tu_dong():
    while True:
        time.sleep(TU_DONG)
        try: chup()
        except Exception as e: print("Lỗi chụp:", e)

def main():
    MOD = 0x0001 | 0x0002 | 0x4000          # Alt + Ctrl, không lặp khi giữ phím
    if not u32.RegisterHotKey(None, 1, MOD, ord("S")) or not u32.RegisterHotKey(None, 2, MOD, ord("Q")):
        print("Không đăng ký được phím tắt (có thể tool đang mở ở cửa sổ khác)."); input(); return
    threading.Thread(target=tu_dong, daemon=True).start()
    print("Đang chạy. Tự chụp mỗi 15 giây khi chơi TFT. Ctrl+Alt+S chụp ngay, Ctrl+Alt+Q thoát.")
    msg = wintypes.MSG()
    while u32.GetMessageW(ctypes.byref(msg), None, 0, 0) > 0:
        if msg.message == 0x0312:            # WM_HOTKEY
            if msg.wParam == 2: break
            try: chup(tay=True)
            except Exception as e: print("Lỗi chụp:", e)

if __name__ == "__main__":
    main()
