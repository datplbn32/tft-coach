# TFT Coach: hướng dẫn cho Claude

Người dùng không phải lập trình viên. Trả lời ngắn, tiếng Việt dễ hiểu. Lời khuyên trong tool phải là lệnh dứt khoát (MUA, BÁN, GẮN, ĐỔI SHOP), không "xem xét".

## Giới hạn
- Chỉ chụp màn hình và hiện chữ. Không đọc bộ nhớ game, không bấm chuột/phím hộ, không né chặn chụp màn hình.
- Chỉ chụp khi TFT đang ở trước (`in_game()`), để không dính nội dung riêng.
- Không đẩy `captures/`, `shots/` lên git: có tên người chơi khác và thông báo riêng.

## Cài trên máy mới
1. Làm theo README (Python 3.12 có tkinter, 3 thư viện, Tesseract và 4 file ngôn ngữ). Hỏi người dùng trước khi tải; đây có thể là máy công ty.
2. Kiểm tra: `tools/tesseract/tesseract.exe --list-langs --tessdata-dir tools/tesseract/tessdata` phải có đủ `vie`, `vie_best`, `eng_fast`, `eng_best`.
3. Màn hình và game phải 1920x1080, client tiếng Việt, mùa 19. Mọi tọa độ viết cứng theo cỡ này; cỡ khác là đọc sai hết.
4. Chạy `chay_overlay.bat`. Đúng thì góc trái trên hiện "TFT Coach: chờ trận...". Ctrl+Alt+H ẩn/hiện, Ctrl+Alt+Q thoát.
5. Tạo lối tắt "TFT Coach" trên Desktop trỏ tới `chay_overlay.bat`, icon `tft/coach.ico`.

`tft/check.py` và phần lớn `test/` cần ảnh riêng nên không chạy được ở máy mới; đừng coi đó là lỗi cài.

## Code
- `tft/overlay.py`: chương trình chính. `reader.py`: đọc số, shop. `recorder.py`: tự lưu ảnh vào `captures/` từ vòng 2-1.
- `roster.py`: đội hình, mua/bán/xếp. `units.py`: nhận tướng 3D, học vào `data/units/`. `bench.py`: hàng chờ.
- `meta.py`: tướng và đội hình 19.1 (sửa khi có bản mới). `items.py`, `carousel.py`, `augment.py`, `pool.py`, `enemy.py`: đồ, đi chợ, lõi, tỉ lệ shop, đối thủ.
- `data/arena.png`, `empty_bench.png` đã che tên người chơi, phần đen là cố ý.

## Yếu đã biết
- Đếm quân địch thường thiếu. Nhận tướng còn sót.
- Lệnh HÚT/ĐẬP chưa hiện trong trận nào, chưa được kiểm chứng.
- Chọn đội hình hướng tới khi mới trùng 2 tướng là quá sớm, nên từ 3.

## Sau mỗi trận
Xem ảnh mới trong `captures/`, so với lời khuyên, sửa chỗ đọc sai. Commit code và `data/units`, `data/*.json` (không ảnh chụp) để máy kia lấy về bằng `git pull`.
