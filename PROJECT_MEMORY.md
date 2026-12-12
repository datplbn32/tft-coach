# Bộ nhớ dự án TFT Coach (Cập nhật: 11/12/2026)

## 1. Bản cập nhật game hiện tại
- **TFT Mùa 19 (Prismatic Tour) — Patch 19.1c** (≈8–9/12/2026). Người chơi đang ở **rank Bạc**.
- 19.1c ảnh hưởng 4 bài: ⬆ Pentakill 15/35/40%, Morde 1250 Máu (Kayle cũng tăng ở 19.1b) · ⬇ Smeech ST diện rộng 315/475→225/350 (bù Ionic Spark 5 mạnh hơn) · ⬇ Vayne chống chịu 50%→40%, TF Tứ Quý 8v→6v · ⬇ Zeri xuyên giáp 40%→35%.
- Đồ 19.1c: ⬆ Cuồng Đao/Mũ Phù Thủy 60%, Shojin 18%, Bùa Xanh, Ionic Spark, Crownguard · ⬇ Huyết Kiếm 15%, The Collector.
- Thứ tự ưu tiên trong tool (cột cây, phím 1–6, thẻ Chọn Lõi): **mk → nk → jh → ky → sm → vn**. Thêm/bỏ bài: làm theo checklist trong `README.md`.

## 2. Thói quen & Yêu cầu của người chơi
- Người mới chơi, không phải lập trình viên, **lười đọc chữ dài** → mọi hướng dẫn trên tool phải **siêu ngắn gọn (1 dòng/ý)**, chỉ rõ từng bước.
- Chơi linh hoạt bộ **4 bài săn Top 1 (Blitz 19.1b)**, chốt bài trong `Bắt đầu trận` khi thỏa điều kiện **When to play** (lõi mở bài, tướng đầu trận, mảnh đồ).
- Bố cục giao diện:
  - Bên phải mỗi cấp: bàn cờ **lục giác 4×7 (`Xếp đội hình`)** kèm hộp xanh **`Làm gì ngay lúc này`** ngay phía dưới.
  - Bên trái (`Bảng theo dõi`): thu gọn chỉ còn Mảnh đồ, Ghép đồ, Tướng trong bài và Toàn bộ đồ bài (**đã bỏ `Xếp đội hình` và `Làm gì ngay lúc này`** khỏi bảng theo dõi).
  - Phân biệt rõ `1★ đủ` vs `★★` (tướng 4–5v phụ chỉ cần 1★ là ngừng khoanh shop).
  - Tool **Chọn Lõi** (HTML + quét trực tiếp `quet.py`) tự nhận diện lõi mở bài ở 2-1 và tự chấm điểm / đuổi lõi sai tộc ngay khi chọn nhánh.

## 3. Bộ 6 đội hình (Blitz 19.1b–19.1c)
> **Đã bỏ `zv` Zeri Vi (11/12/2026)**: Fast 10 khó, Zeri bị giảm ở 19.1c. Mô tả cũ bên dưới chỉ để tham khảo, không còn trong tool.
1. **`sm` — Smeech Session (Ionic Spark Jazz Jinx · Fast 9, xả chính ở Cấp 8 · TB C9 2.58 / C10 1.90)**
   - **When to play**: Lõi `Tận Hưởng Nào` / `Song Sát Tốc Hành` / `May Mắn Nhân Bốn`, mở `3 Ionic Spark` (`Elise · Yunara · Annie`) hoặc đồ `Cung · Đai · Nước Mắt`. **Bài dự phòng khỏe nhất** khi không có lõi đặc thù của 3 bài kia.
   - **Mở khóa**: `Jinx 4v` (Cấp 7 + 3 đồ hoàn chỉnh trên tướng `Ionic Spark`/`Hitmaker`), `Smeech 7v` (Cấp 9 + 9 hệ không duy nhất — 8 con Cấp 8 đã sáng sẵn **9/9** tự mở ngay khi lên 9!).
   - **Đồ chuẩn**: `Jinx` (`Cuồng Đao` + `Vô Cực` + `Cung Xanh`), `Shyvana` (`Thú Tượng` + `Giáp Tâm Linh` + `Warmog`), `Mel` (`Bùa Xanh` + `Quỷ Thư` + `Trượng Hư Vô`), `Smeech` (`Huyết Kiếm` + `Sterak` + `Quyền Năng`).

2. **`zv` — Tốc Kích Jazz Zeri Vi (Fast 10, xả chính ở Cấp 9 · Top 1 27.5% / C10 TB 1.57)**
   - **When to play**: **BẮT BUỘC** có Lõi Kinh Tế / cho 5v ở 2-1 hoặc 3-2 (`Thăng Tiến Cuối Trận`, `Hàng Chờ Đấu Đôi`, `Gói Tăng Cường++`, `Thăng Cấp!`, `Quỹ Phòng Hộ`) + `3 Heartsteel` (`Kayn · Sett · Ezreal`) + `Kiếm · Găng · Đai`.
   - **Điểm then chốt**: Cấp 7 đặt `Bard` và **bán Meep lấy XP**; Cấp 8 chỉ giữ `Leona 1★` (không đốt tiền roll) rồi phi thẳng Cấp 9 ở 4-7 xả ~66v.
   - **Đồ chuẩn**: `Zeri` (`Vô Cực` + `Cung Xanh` + `Shojin`), `Vi` (`Huyết Kiếm` + `Sterak` + `Quyền Năng`), `Dr. Mundo` (`Giáp Gai` + `Giáp Tâm Linh` + `Warmog`).

3. **`mk` — Mordekaiser Pentakill (7 Pentakill 3 Rock · Xả ở Cấp 8 · TB C9 2.87 / C10 2.03)**
   - **When to play**: Mở `3 Pentakill` (`Olaf · Gnar · Karthus`) hoặc Lõi `Cuồng Phong Tích Tụ` / `Nhạc Hội Muôn Màu Pentakill` / `Ấn Pentakill` + đồ `Gậy · Cung · Đai`.
   - **Mở khóa**: `Kayle 4v` (Cấp 7 + 4 tướng Pentakill duy nhất), `Mordekaiser 5v` (9★ Pentakill duy nhất → lên 2★ `Olaf + Gnar + Karthus` = 6★ + `Viego/Kayle/Yorick` = 3★ là mở ngay ở 7!).
   - **Đồ chuẩn**: `Kayle` (`Cuồng Đao` + `Găng Bảo Thạch` + `Trượng Hư Vô`), `Yorick` (`Thú Tượng` + `Giáp Tâm Linh` + `Warmog`), `Mordekaiser` (`Huyết Kiếm` + `Áo Choàng Bóng Tối` + `Quyền Năng`).

4. **`vn` — Vayne 7 Rock (Devil Horns · Tiêu chuẩn · TB C8 3.43 / C9 2.49 / C10 1.89)**
   - **When to play**: Mở `4 Rock` ở Cấp 4 (`Olaf · Varus · Camille · Swain`) hoặc Lõi `Rock Xuyên Màn Đêm` / `Tử Thần` / `Vòng Tròn Rock` + đồ `Cung · Kiếm · Áo Choàng · Đai`.
   - **Mở khóa**: `Vayne 4v` (Cấp 7 + 5★ Rock/Xạ Thuật Sư → 2★ `Olaf + Varus + Camille` = 6★ tự mở!), `Pyke 5v` (Cấp 7 + kết thúc 1 giao tranh với **≥ 85 vàng**).
   - **Xếp bài bắt buộc**: Luôn đặt `Twisted Fate` **sát cạnh `Vayne`** để Tango buff `+15% Tốc đánh`.
   - **Đồ chuẩn**: `Vayne` (`Cuồng Đao` + `Vô Cực` + `Thịnh Nộ Thủy Quái`), `Swain` (`Thú Tượng` + `Giáp Tâm Linh` + `Warmog`), `Pyke` (`Huyết Kiếm` + `Sterak` + `Quyền Năng`), `Locke` (`Áo Choàng Bóng Tối` + `Bàn Tay Công Lý` + `Găng Bảo Thạch`).

5. **`nk` — Neeko K/DA Reroll (Neeko's Fan Club · Reroll Cấp 5–6 · Bậc S · TB 4.29 · Top 4 53.3% · C7 2.53 / C9 1.66)** — thêm 11/12/2026, bài dễ nhất cho rank Bạc.
   - **When to play**: Lõi `Sức Mạnh Siêu Sao` / `Tả Xung Hữu Đột` (cho Lillia + Neeko) / `Vòng Tròn K/DA` (cho Kai'Sa) hoặc mở `Lillia · Neeko · Gragas` + đồ `Đai → Nước Mắt → Gậy`.
   - **Lên cấp**: 4 ở 2-3 (Evelynn tự mở bằng 3 K/DA), 5 ở 3-2 bắt đầu roll tiền dư trên 50v, 6 ở 4-2 (Leona) roll tới khi 3★ Lillia/Neeko/Gragas, 7 ở 5-1.
   - **Mở khóa**: `Akali` (trước Cấp 7: 12★ K/DA khác nhau = 3 con 3★ + Leona 1★ + Evelynn 2★).
   - **Đồ chuẩn**: `Neeko` (`Găng Bảo Thạch` + `Shojin` + `Striker's Flail`), `Gragas` (`Giáp Tâm Linh`…), `Akali` (`Áo Choàng Bóng Tối` + `Bàn Tay Công Lý` + 1 món đỏ — chưa chắc là Huyết Kiếm).

6. **`jh` — Jhin Cổ Điển (Jhin's Fourth Movement · Fast 9 · Bậc S · TB 3.90 · Top 4 60.3% · C9 2.12 / C10 1.67)** — thêm 11/12/2026.
   - **When to play**: không cần lõi; mở 3–4 Cổ Điển (`Katarina · Nasus · Renata · Samira`) + `Kiếm B.F.`. Lõi tốt: `Lưu Danh Nhà Hát` (Immortalized in Theater), `Khiên Đơn Đấu` (Solo Plate), `May Mắn Nhân Bốn`.
   - **Mở khóa**: `Samira` (2 đồ trên tướng Cổ Điển — Katarina cầm), `Thresh` (địch bị Cổ Điển Mê Hoặc tổng 275 giây → đặt đủ 4 Cổ Điển từ đầu), `Vladimir` (Cấp 8, 2 hàng đầu chỉ 1 tướng = Thresh), `Smeech` (9 hệ, thêm Senna/Xayah).
   - **Đồ chuẩn (OP.GG 19.1c)**: `Jhin` (`Kiếm Tử Thần` + `Vô Cực` + `Cung Xanh`), `Thresh` (`Thú Tượng` + `Giáp Tâm Linh` + `Vương Miện Hộ Vệ`), `Vladimir` (`Quỷ Thư Morello` + `Bùa Xanh` + `Mũ Thích Nghi`).
7. **`ky` — Kayle Pentakill Rock (Kayle's Stairway to Hell · Fast 9 · Bậc S · TB 4.04 · Top 4 59.7% · C9 2.58 / C10 1.95)** — thêm 11/12/2026.
   - **When to play**: không cần lõi; mở giống Morde (`Karthus · Olaf · Gnar`). **Có lõi Pentakill → Morde; không có → Kayle.** Đồ `Gậy + Cung` (Cuồng Đao), đi chợ ưu tiên `Đai x5`. Lõi Blitz gợi ý: `Lò Rèn Thần Thoại`.
   - **Lên cấp**: 4 ở 2-1 (Annie/Taric), 5 ở 2-5 (Varus + Camille), 6 ở 3-2 (Bard), 7 ở 3-5 (Kayle thay Gnar, + Galio, Swain), 8 ở 4-2 xả ~60v (Yorick + Mel, bỏ Karthus), 9 Viego → Smeech.
   - **Mở khóa**: `Kayle` (Cấp 7: 4 tướng Pentakill/Tốc Kích khác nhau = Karthus + Olaf + Gnar + Bard), `Smeech` (9 hệ, Viego 2 Đồ Tể với Camille).

## 4. Shop & Augment Scanner
- 100% tướng của cả 4 bài đều có sẵn trong `data/cards.npz` (0 thiếu).
- `live.js` gửi `rec`, `rec_why`, `traits`, `my_spec`, `avoid`, `pri`, `adv_early`, `adv_late` và `loi` (lõi mở bài) sang `chup.py` (`quet.py`).
- Khi chưa chọn bài (2-1): `quet.py` ưu tiên mạnh các lõi mở bài của 4 đội hình và báo `ĐỔI (sai bài)` với các lõi tộc ngoài 4 bài (như `K/DA`, `True Damage`, `Beach Pop`, `Biên Đạo`, `Cổ Điển`, lõi tướng).
