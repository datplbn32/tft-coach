"""Overlay vẽ khung khoanh trong suốt (click-through, không cản chuột) trên màn hình TFT."""
import ctypes, threading
import tkinter as tk
import tkinter.font as tkfont

TRANSPARENT = "#010101"
GWL_EXSTYLE = -20
WS_EX_LAYERED = 0x00080000
WS_EX_TRANSPARENT = 0x00000020
WS_EX_TOPMOST = 0x00000008
WS_EX_TOOLWINDOW = 0x00000080
WS_EX_NOACTIVATE = 0x08000000


class VienOverlay:
    """Chạy trong luồng riêng, nhận danh sách khung [(x1, y1, x2, y2, color, label[, tuỳ chọn])] ở hệ 1920x1080.
    Tuỳ chọn:
      {"cho": "trai"}: chữ (nhiều dòng, cách bằng "\\n") đặt bên TRÁI khung, không che nút.
      {"cho": "duoi"}: nhãn ở đáy khung (thẻ Chọn Một: không che biểu tượng đồ).
      {"cho": "bang"}: bảng chữ nền tối, góc trên trái ở (x1, y1) (vòng đi chợ).
      {"cho": "goc"}:  thanh trạng thái nhỏ gọn 1 dòng ở góc trên trái (không che thanh vòng)."""
    def __init__(self):
        self._lock = threading.Lock()
        self._boxes = []
        self._visible = False
        self._enabled = True
        self._stop = False
        self._thread = threading.Thread(target=self._run, daemon=True)

    def start(self):
        self._thread.start()

    def update(self, boxes, visible):
        with self._lock:
            self._boxes = list(boxes) if visible and self._enabled else []
            self._visible = bool(visible and self._enabled and boxes)

    def toggle(self):
        with self._lock:
            self._enabled = not self._enabled
            if not self._enabled:
                self._boxes = []
                self._visible = False
            return self._enabled

    def stop(self):
        self._stop = True
        if self._thread.is_alive() and threading.current_thread() is not self._thread:
            self._thread.join(timeout=0.8)

    def _run(self):
        try:
            ctypes.windll.shcore.SetProcessDpiAwareness(2)
        except Exception:
            try:
                ctypes.windll.user32.SetProcessDPIAware()
            except Exception:
                pass

        root = tk.Tk()
        root.overrideredirect(True)
        root.attributes("-topmost", True)
        root.attributes("-transparentcolor", TRANSPARENT)
        root.configure(bg=TRANSPARENT)

        sw = root.winfo_screenwidth()
        sh = root.winfo_screenheight()
        sx, sy = sw / 1920.0, sh / 1080.0
        root.geometry(f"{sw}x{sh}+0+0")

        canvas = tk.Canvas(root, width=sw, height=sh, bg=TRANSPARENT, highlightthickness=0)
        canvas.pack(fill="both", expand=True)

        f10 = tkfont.Font(root=root, family="Segoe UI", size=10, weight="bold")
        f11 = tkfont.Font(root=root, family="Segoe UI", size=11, weight="bold")
        f12 = tkfont.Font(root=root, family="Segoe UI", size=12, weight="bold")
        f13 = tkfont.Font(root=root, family="Segoe UI", size=13, weight="bold")

        root.update_idletasks()
        hwnd = ctypes.windll.user32.GetParent(root.winfo_id()) or root.winfo_id()
        style = ctypes.windll.user32.GetWindowLongW(hwnd, GWL_EXSTYLE)
        ctypes.windll.user32.SetWindowLongW(
            hwnd, GWL_EXSTYLE,
            style | WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_TOPMOST | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE,
        )

        last_drawn = None
        last_vis = True

        def do_rong(dong, fn):
            return max((fn.measure(d) for d in dong), default=0)

        def tick():
            nonlocal last_drawn, last_vis
            if self._stop:
                root.quit()
                return
            with self._lock:
                boxes = list(self._boxes)
                vis = self._visible
            if vis != last_vis:
                if vis:
                    root.deiconify()
                    root.attributes("-topmost", True)
                else:
                    root.withdraw()
                last_vis = vis
            if vis and boxes != last_drawn:
                canvas.delete("all")
                for b in boxes:
                    x1, y1, x2, y2, color, label = b[:6]
                    opt = b[6] if len(b) > 6 and isinstance(b[6], dict) else {}
                    ax1, ay1, ax2, ay2 = x1 * sx, y1 * sy, x2 * sx, y2 * sy
                    cho = opt.get("cho")
                    if cho == "goc":
                        tw = f10.measure(label) + 32
                        rx1 = max(4, min(ax1, sw - tw - 4))
                        ry1 = max(4, ay1)
                        canvas.create_rectangle(rx1, ry1, rx1 + tw, ry1 + 26, fill="#0b1220", outline=color, width=2)
                        canvas.create_oval(rx1 + 9, ry1 + 9, rx1 + 17, ry1 + 17, fill=color, outline="")
                        canvas.create_text(rx1 + 23, ry1 + 13, text=label, anchor="w", fill="#f8fafc", font=f10)
                        continue
                    if cho == "bang":
                        dong = label.split("\n")
                        rong = do_rong(dong, f13) + 28
                        cao = 26 * len(dong) + 16
                        rx1 = max(4, min(ax1, sw - rong - 4))
                        ry1 = max(4, min(ay1, sh - cao - 4))
                        canvas.create_rectangle(rx1, ry1, rx1 + rong, ry1 + cao, fill="#0f172a", outline=color, width=3)
                        for i, d in enumerate(dong):
                            canvas.create_text(rx1 + 14, ry1 + 21 + 26 * i, text=d, anchor="w",
                                               fill=color if i == 0 else "#ffffff", font=f13)
                        continue
                    # Khung viền chính (viền đen mỏng ngoài + viền màu đậm trong để nổi rõ trên nền sáng)
                    canvas.create_rectangle(ax1 - 2, ay1 - 2, ax2 + 2, ay2 + 2, outline="#0b1220", width=2)
                    canvas.create_rectangle(ax1, ay1, ax2, ay2, outline=color, width=5)
                    txt_col = "#0f172a" if color in ("#facc15", "#22c55e", "#38bdf8", "#10b981", "#06b6d4") else "#ffffff"
                    if label and cho == "trai":
                        dong = label.split("\n")
                        cao = 22 * len(dong) + 10
                        rong = max(do_rong(dong[:1], f12), do_rong(dong[1:], f11)) + 22
                        rx2 = max(rong + 4, ax1 - 8)
                        rx1 = max(4, rx2 - rong)
                        ry1 = max(4, min((ay1 + ay2) / 2 - cao / 2, sh - cao - 4))
                        canvas.create_rectangle(rx1, ry1, rx2, ry1 + cao, fill=color, outline="#0b1220", width=2)
                        for i, d in enumerate(dong):
                            canvas.create_text(rx2 - 11, ry1 + 15 + 22 * i, text=d, anchor="e", fill=txt_col,
                                               font=f12 if i == 0 else f11)
                    elif label and cho == "duoi":
                        tw = max(64, f11.measure(label) + 18)
                        tx = max(4, min((ax1 + ax2) / 2 - tw / 2, sw - tw - 4))
                        ty = min(ay2 - 30, sh - 30)
                        canvas.create_rectangle(tx, ty, tx + tw, ty + 25, fill=color, outline="#0b1220", width=2)
                        canvas.create_text(tx + tw / 2, ty + 12.5, text=label, anchor="center", fill=txt_col, font=f11)
                    elif label:
                        dong = label.split("\n")
                        tw = max(62, do_rong(dong, f10) + 16)
                        th = 19 * len(dong) + 6
                        tx = max(4, min(ax1 + 4, sw - tw - 4))
                        ty = max(4, ay1 + 4)
                        txt_col2 = "#0f172a" if color in ("#facc15", "#94a3b8", "#38bdf8", "#06b6d4") else "#ffffff"
                        canvas.create_rectangle(tx, ty, tx + tw, ty + th, fill=color, outline="#0b1220", width=1)
                        for i, d in enumerate(dong):
                            canvas.create_text(tx + 8, ty + 12 + 19 * i, text=d, anchor="w", fill=txt_col2, font=f10)
                last_drawn = boxes
            elif not vis and last_drawn:
                canvas.delete("all")
                last_drawn = None
            root.after(45, tick)

        root.withdraw()
        last_vis = False
        root.after(120, tick)
        root.mainloop()
        try:
            del f10, f11, f12, f13, canvas
            root.destroy()
            if getattr(tk, "_default_root", None) is root:
                tk._default_root = None
            del root
        except Exception:
            pass
