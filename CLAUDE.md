# TFT: hướng dẫn cho AI

Người dùng không phải lập trình viên. Trả lời ngắn, tiếng Việt dễ hiểu. Đọc thêm [PROJECT_MEMORY.md](PROJECT_MEMORY.md).

## Hiện tại
- Người dùng chơi linh hoạt **6 bài (Patch 19.1c, rank Bạc)** trong `html/Cây lên cấp TFT.html`: theo thứ tự ưu tiên **`Mordekaiser Pentakill` (`mk`, 19.1c mạnh lên)**, **`Jhin Cổ Điển` (`jh`, Fast 9)**, **`Kayle Pentakill Rock` (`ky`, Fast 9, mở giống Morde)**, **`Smeech Session` (`sm`)**, **`Vayne 7 Rock` (`vn`)**, **`Zac Beach Pop` (`zc`, xả Cấp 8, thêm 13/12/2026: gộp 2 guide Blitz Zac; không thêm guide Renata vì thật ra là Vệ Sĩ Reroll, người chơi chê chán)** (đã bỏ Zeri Vi `zv` ngày 11/12/2026: khó, bị giảm ở 19.1c; bỏ Neeko K/DA Reroll `nk` ngày 13/12/2026: người chơi thấy yếu ở Bạc, MetaTFT TB 4.67 · top 4 46.6%), chốt bài theo bảng **When to play** trong `Bắt đầu trận`.
- Mỗi cấp có bàn cờ lục giác 4×7 (`Xếp đội hình`) bên phải kèm hộp xanh **`Làm gì ngay lúc này`** ngay phía dưới; `Bảng theo dõi` bên trái đã bỏ `Xếp đội hình` và `Làm gì ngay lúc này` cho gọn.
- Trang HTML kết nối `chup.py` qua cổng **`18765`** để đồng bộ quét shop, khoanh tướng (`1★ đủ` cho 4–5v phụ, `2★` cho chủ lực), tư vấn & khoanh Lõi (2-1 nhận diện lõi mở bài; sau khi chọn nhánh lọc sạch lõi sai tộc), và ghi nhật ký `anh/<trận>/html_log.jsonl` (thao tác HTML + kết quả quét shop/lõi, xem README mục F). Khi người dùng gửi trận, đọc file này cùng ảnh.
- Từ 12/12/2026 tool còn có (chi tiết ở README mục "Tool làm được gì"): chốt bài **khi đủ dữ kiện** (kể cả tướng shop hay ra), **đội giữ máu tạm** khi qua 2-1 chưa chốt rồi "Bắt đầu xoay", tư vấn lõi theo lượt 2-1 / 3-2 / 4-2 + lõi đã chọn + đồ đang có (`html/app/data-augfit.js`), phần **đồ** (`html/app/items.js`: ghép ngay / giữ, đồ nhặt được, gắn cho ai, nhân bản / đập đồ / hút đồ, Aatrox của Rock, nhạc cụ của Beach Pop), **quét vàng + máu** trên màn hình (`quet.py`), và **xem trên điện thoại** cùng Wi-Fi qua địa chỉ `http://192.168.x.x:18765`.
- Tool **tự đọc vòng (3-2) và cấp** trên màn hình: trang tự chuyển sang ô của cấp đang chơi, nhắc cấp tiếp theo lên ở vòng nào, khoanh xanh nút Mua XP khi tới mốc. Log có dòng mốc mỗi vòng (`vong`, `cap`, `vang`, `mau`), dòng `len_cap`, dòng `nhac` (lúc tool khoanh nhắc lên cấp / đừng đổi shop) và từ 13/12/2026 dòng **`ket_thuc` + `hang`** (hạng cuối trận, đọc từ màn hình kết thúc): khi xem lại trận, **đọc các dòng này trước** rồi mới mở ảnh.
- Từ 14/12/2026: phần đồ trên trang là **hình** (bảng ghép đồ kiểu cheat sheet, chữ chỉ hiện khi rê chuột / chạm: người dùng lười đọc chữ, làm thêm gì cũng theo kiểu này); trong game tool khoanh nút **Đổi lại** ("ROLL tới còn Xv / Tìm: …", "DỪNG ROLL", "KHÔNG roll") và nút **Mua XP** ("bấm k lần → còn Xv", nhờ đọc XP), và khoanh thẻ nên chọn ở màn hình **Chọn Một** dưới đáy (lò rèn / tạo tác / ấn, dữ liệu `html/app/data-items.js`). Log có dòng `chon_do` và `nhac` loại `roll` / `dung_roll` / `khong_roll` / `roll_mau_thap`. Bảng ghép đồ là chỗ nhập **mọi** món (mảnh, đồ nhặt / ghép, Ấn, tạo tác, đồ dùng 1 lần); mỗi tướng tối đa 3 món; bàn cờ của cấp đang chơi vẽ đồ đang cầm.
- Máy tính và điện thoại **dùng chung dữ liệu** qua `chup.py` (tick ở đâu, bên kia đổi theo). Dữ liệu đã tick **không còn bị xóa** khi cập nhật tool, chỉ xóa khi thêm / bỏ bài. Bài reroll (`AB[k].kieu === "reroll"`, hiện chưa có bài nào) ở Cấp 5–6 chưa đủ 50v: tool nhắc **đừng đổi shop** và khoanh cam nút Đổi lại. Khung **LÊN CẤP** (Mua XP) đã hiện thì giữ tới khi lên xong trong vòng đó, dù bấm làm vàng xuống dưới 50.
- Khi thử tool trên trình duyệt: **luôn mở kèm `?nolive=1`** để không ghi vào log trận thật (cần máy chủ thì dùng máy chủ giả + `?liveport=`, xem README). **Không cập nhật tool khi người dùng đang trong trận.** Sau khi sửa `chup.py` / `quet.py`, nhắc người dùng đóng rồi mở lại TFT Coach.
- `chup.py` (mở bằng shortcut `TFT Coach` hoặc `chup.bat`) chụp màn hình mỗi 15 giây vào `anh/<trận>/` (`Ctrl+Alt+S` chụp tay `_HOI`, `Ctrl+Alt+O` tắt/bật khung, `Ctrl+Alt+Q` tắt).

## Khi người dùng gửi trận
- Xem ảnh trong `anh/<trận>/` theo giờ. Chỉ ra chỗ làm sai so với `html/Cây lên cấp TFT.html`: điều kiện chốt bài (When to play), giữ máu, lên cấp, đổi shop, đội hình, đồ. Ảnh `_HOI` là chỗ người dùng muốn hỏi.
- Nếu cách chơi trong tool chưa rõ hay sai, sửa thẳng file trong `html/app/` cho dễ làm theo.

## Khi thêm / bỏ đội hình
- **Bắt buộc** làm đủ checklist trong [README.md](README.md) (mục "Checklist thêm / bỏ đội hình"), kể cả bước Kiểm tra.

## Giới hạn
- Chỉ chụp khi TFT ở trước màn hình. Không đọc bộ nhớ game, không bấm hộ.
- Không đẩy `anh/`, `captures/`, `shots/` lên git: có tên người chơi khác.
