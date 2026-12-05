# TFT: hướng dẫn cho Claude

Người dùng không phải lập trình viên. Trả lời ngắn, tiếng Việt dễ hiểu.

## Hiện tại
Người dùng chơi theo 2 file trong `html/` (Cây lên cấp, Luyện phản xạ). Từ 05/12 chỉ còn 2 nhánh: Jhin Cổ Điển (mặc định, dùng cả đồ AD/AP/chống chịu) và Jinx (khi ra nhiều Ionic Spark). Đã bỏ K/DA, Heartsteel, Zeri (meta 19.1b yếu hoặc khó); Annie cần đúng lõi anh hùng nên không thêm.
Html gửi nhật ký thao tác về `chup.py` (cổng 8765), lưu `html_log.jsonl` trong thư mục trận. Tool coach cũ đã bỏ (còn trong lịch sử git, trước commit "Bỏ tool coach").
`chup.py` (mở bằng `chup.bat`) chỉ chụp màn hình vào `anh/<trận>/`: tự chụp mỗi 15 giây, Ctrl+Alt+S chụp tay (`_HOI`), Ctrl+Alt+Q tắt.

## Khi người dùng gửi trận
Xem ảnh trong `anh/<trận>/` theo giờ. Chỉ ra chỗ làm sai so với html: giữ máu, lên cấp, đổi shop, đội hình, đồ. Ảnh `_HOI` là chỗ người dùng muốn hỏi.
Nếu cách chơi trong html chưa rõ hay sai, sửa thẳng file html cho dễ làm theo.

## Giới hạn
- Chỉ chụp khi TFT ở trước màn hình. Không đọc bộ nhớ game, không bấm hộ.
- Không đẩy `anh/`, `captures/`, `shots/` lên git: có tên người chơi khác.
