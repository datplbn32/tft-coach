"""Overlay vẽ khung khoanh trong suốt (click-through, không cản chuột) trên màn hình TFT."""
import ctypes, threading
import tkinter as tk

TRANSPARENT = "#010101"
GWL_EXSTYLE = -20
WS_EX_LAYERED = 0x00080000
WS_EX_TRANSPARENT = 0x00000020
WS_EX_TOPMOST = 0x00000008
WS_EX_TOOLWINDOW = 0x00000080
WS_EX_NOACTIVATE = 0x08000000


class VienOverlay:
    """Chạy trong luồng riêng, nhận danh sách khung [(x1, y1, x2, y2, color, label[, tuỳ chọn])] ở hệ 1920x1080.
    Tuỳ chọn {"cho": "trai"}: chữ (nhiều dòng, cách bằng "\\n") đặt bên TRÁI khung, chữ to hơn, không che nút.
    {"cho": "bang"}: không vẽ khung, chỉ vẽ bảng chữ nền tối, góc trên trái ở (x1, y1) (vòng đi chợ)."""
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

        root.update_idletasks()
        hwnd = ctypes.windll.user32.GetParent(root.winfo_id()) or root.winfo_id()
        style = ctypes.windll.user32.GetWindowLongW(hwnd, GWL_EXSTYLE)
        ctypes.windll.user32.SetWindowLongW(
            hwnd, GWL_EXSTYLE,
            style | WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_TOPMOST | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE,
        )

        last_drawn = None
        last_vis = True

        def tick():
            nonlocal last_drawn, last_vis
            if self._stop:
                root.destroy()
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
                    if opt.get("cho") == "bang":
                        dong = label.split("\n")
                        rong = max(len(d) for d in dong) * 9.5 + 28
                        canvas.create_rectangle(ax1, ay1, ax1 + rong, ay1 + 27 * len(dong) + 14, fill="#0f172a", outline=color, width=3)
                        for i, d in enumerate(dong):
                            canvas.create_text(ax1 + 14, ay1 + 20 + 27 * i, text=d, anchor="w", fill=color if i == 0 else "#ffffff",
                                               font=("Segoe UI", 13, "bold"))
                        continue
                    canvas.create_rectangle(ax1, ay1, ax2, ay2, outline=color, width=5)
                    txt_col = "#111827" if color in ("#facc15", "#22c55e", "#38bdf8") else "#ffffff"
                    if label and opt.get("cho") == "trai":
                        dong = label.split("\n")
                        cao = 23 * len(dong) + 8
                        rong = max(len(d) for d in dong) * 8.5 + 20     # Segoe UI 11–12 đậm: ~8,5 điểm mỗi chữ
                        rx2 = ax1 - 8
                        ry1 = max(4, (ay1 + ay2) / 2 - cao / 2)
                        canvas.create_rectangle(max(2, rx2 - rong), ry1, rx2, ry1 + cao, fill=color, outline="")
                        for i, d in enumerate(dong):
                            canvas.create_text(rx2 - 10, ry1 + 15 + 23 * i, text=d, anchor="e", fill=txt_col,
                                               font=("Segoe UI", 12 if i == 0 else 11, "bold"))
                    elif label and opt.get("cho") == "duoi":            # nhãn ở đáy khung (thẻ Chọn Một: không che biểu tượng đồ)
                        tw = max(56, len(label) * 9 + 14)
                        tx, ty = (ax1 + ax2) / 2 - tw / 2, ay2 - 30
                        canvas.create_rectangle(tx, ty, tx + tw, ty + 24, fill=color, outline="")
                        canvas.create_text(tx + tw / 2, ty + 12, text=label, anchor="center", fill=txt_col, font=("Segoe UI", 11, "bold"))
                    elif label:
                        tx, ty = ax1 + 6, ay1 + 5
                        tw = max(56, len(label) * 9 + 14)
                        txt_col = "#111827" if color in ("#facc15", "#94a3b8") else "#ffffff"
                        canvas.create_rectangle(tx - 3, ty - 2, tx + tw, ty + 20, fill=color, outline="")
                        canvas.create_text(tx + 3, ty + 9, text=label, anchor="w", fill=txt_col, font=("Segoe UI", 10, "bold"))
                last_drawn = boxes
            elif not vis and last_drawn:
                canvas.delete("all")
                last_drawn = None
            root.after(45, tick)

        root.withdraw()
        last_vis = False
        root.after(120, tick)
        root.mainloop()
