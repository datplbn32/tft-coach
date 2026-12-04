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
4. Chạy `chay_overlay.bat`. Đúng thì góc trái trên hiện "TFT Coach: chờ trận...". Ctrl+Alt+H ẩn/hiện, Ctrl+Alt+N hiện tên tướng, Ctrl+Alt+R quét lại, Ctrl+Alt+T đổi tab LỆNH/XẾP TƯỚNG, Ctrl+Alt+Q thoát.
5. Tạo lối tắt "TFT Coach" trên Desktop trỏ tới `chay_overlay.bat`, icon `tft/coach.ico`.

`tft/check.py` và phần lớn `test/` cần ảnh riêng nên không chạy được ở máy mới; đừng coi đó là lỗi cài.

## Code
- `tft/overlay.py`: chương trình chính. `reader.py`: đọc số, shop. `reader.gate`: cột tộc hệ, tỉ lệ shop, chuỗi, nút đổi có nền trong suốt nhấp nháy theo sân nên ảnh không bao giờ giống hệt; chỉ đọc lại khi chữ sáng đổi (đừng bỏ, mất ~1 giây mỗi vòng).
- Đồ lẻ: `Items.lend` khuyên GẮN cho tướng đúng vai (ưu tiên tướng đang cầm món lẻ ghép thành đồ hợp); không ai hợp mới GIỮ. Đi chợ: `carousel.Steady` nhớ món thấy trong 5 giây, đổi gợi ý khi món mới được chọn liền 2 giây. `recorder.py`: tự lưu ảnh vào `captures/` từ vòng 2-1; `watch_film` quay cả trận từ 1-1 vào `captures/<trận>/phim/`, kèm `phim.jsonl` (tool đọc gì, bảo gì). Xem xong trận thì được xóa thư mục `phim/` của trận đó.
- `steady.py`: bộ nhớ trận và kế hoạch. Kế hoạch giữ nguyên tới khi sang vòng, đổi shop, người chơi làm khác, hoặc làm xong hết. `arrows.py`: mũi tên. `cards.py`: nhận thẻ shop tức thì.
- `meta.py` `STYLES`: chiến thuật (lên 8 nhanh, lên 9, đứng cấp đổi shop), `goal`, `roll`.
- Đi chợ cần `captures/ten_minh.png` (ảnh cắt tên người chơi trên thanh máu, không đẩy lên git) để biết đã lấy đồ; thiếu thì lệnh LẤY không tự tắt.
- `roster.py`: đội hình, mua/bán/xếp. `units.py`: nhận tướng 3D, học vào `data/units/`. `bench.py`: hàng chờ.
- `meta.py`: tướng và đội hình 19.1 (sửa khi có bản mới). Chỉ 5 đội người chơi đã duyệt 4/12: Hyperpop Ziggs (cấp 5), Viego (cấp 7), Vệ Sĩ Renata, Annie (cấp 6), Pentakill Kayle. Chọn đội: tướng 2 sao trước, rồi đồ; từ 3-2 chốt đội. `items.py`, `carousel.py`, `augment.py`, `pool.py`, `enemy.py`: đồ, đi chợ, lõi, tỉ lệ shop, đối thủ.
- `data/arena.png`, `empty_bench.png` đã che tên người chơi, phần đen là cố ý.

## Yếu đã biết
- Đếm quân địch thường thiếu. Nhận tướng còn sót.
- Một món đồ hình xoáy cam (trận 04/12, từ 4-2) chưa có trong `data/items`, ô đó hiện "?".
- Lệnh HÚT/ĐẬP chưa hiện trong trận nào, chưa được kiểm chứng.
- Còn sót 1-3 tướng mỗi vòng, phải bấm vào con có dấu ?.
- Kế hoạch giữ nguyên, trạng thái nút đổi shop, chiến thuật, chuỗi thắng/thua: mới thử bằng ảnh cũ, chưa qua trận thật.

## Sau mỗi trận
Chạy `python tft/xem_nhat_ky.py` (trận mới nhất): tốc độ đọc, lệnh nhấp nháy, lệnh đứng yên lâu, dòng thông báo chiếm chỗ, đi chợ đổi ý, bấm xong bao lâu màn hình mới đổi. Nhật ký thô ở `captures/<trận>/nhat_ky.jsonl` (hien: đúng chữ/nhãn người chơi thấy; bam: chỗ bấm; doc: thời gian mỗi vòng đọc). Dùng nó để bỏ dần động tác thừa, chỗ gây khó chịu.
Xem ảnh mới trong `captures/`, so với lời khuyên, sửa chỗ đọc sai. Commit code và `data/units`, `data/*.json` (không ảnh chụp) để máy kia lấy về bằng `git pull`.
