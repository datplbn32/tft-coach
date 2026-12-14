# Bộ nhớ dự án TFT Coach (Cập nhật: 12/12/2026)

## 1. Bản cập nhật game hiện tại
- **TFT Mùa 19 (Prismatic Tour) — Patch 19.1c** (≈8–9/12/2026). Người chơi đang ở **rank Bạc**.
- 19.1c ảnh hưởng 4 bài: ⬆ Pentakill 15/35/40%, Morde 1250 Máu (Kayle cũng tăng ở 19.1b) · ⬇ Smeech ST diện rộng 315/475→225/350 (bù Ionic Spark 5 mạnh hơn) · ⬇ Vayne chống chịu 50%→40%, TF Tứ Quý 8v→6v · ⬇ Zeri xuyên giáp 40%→35%.
- Đồ 19.1c: ⬆ Cuồng Đao/Mũ Phù Thủy 60%, Shojin 18%, Bùa Xanh, Ionic Spark, Crownguard · ⬇ Huyết Kiếm 15%, The Collector.
- Thứ tự ưu tiên trong tool (cột cây, phím 1–5, thẻ Chọn Lõi): **mk → jh → ky → sm → vn**. Đã bỏ `nk` (Neeko K/DA Reroll) ngày 13/12/2026. Thêm/bỏ bài: làm theo checklist trong `README.md`.

## 2. Thói quen & Yêu cầu của người chơi
- Người mới chơi, không phải lập trình viên, **lười đọc chữ dài** → mọi hướng dẫn trên tool phải **siêu ngắn gọn (1 dòng/ý)**, chỉ rõ từng bước.
- Chơi linh hoạt bộ **6 bài** (mục 3), chốt bài trong `Bắt đầu trận`. Người chơi muốn **chốt khi đã đủ dữ kiện** (lõi 2-1, tướng, mảnh đồ, tộc / Ấn, tướng shop hay ra), không chốt vội.
- Người chơi **rất khó chịu khi AI đọc sai ảnh guide hoặc nói bừa**: trước khi sửa số liệu của một bài phải mở lại ảnh guide và đối chiếu từng chi tiết (mốc lên cấp, số vàng roll, số sao, đồ). Không chắc thì nói rõ là chưa chắc.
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

5. **(ĐÃ BỎ 13/12/2026: người chơi thấy yếu ở Bạc I; MetaTFT 19.1c Bạc+: TB 4.67, top 4 46.6%, 608k trận. Giữ lại ghi chú để tra cứu)** **`nk` — Neeko K/DA Reroll (Neeko's Fan Club · Reroll Cấp 5–6 · Bậc S · TB 4.29 · Top 4 53.3% · C7 2.53 / C9 1.66)** — thêm 11/12/2026, bài dễ nhất cho rank Bạc.
   - **When to play**: Lõi `Sức Mạnh Siêu Sao` / `Tả Xung Hữu Đột` (cho Lillia + Neeko) / `Vòng Tròn K/DA` (cho Kai'Sa) hoặc mở `Lillia · Neeko · Gragas` + đồ `Đai → Nước Mắt → Gậy`.
   - **Lên cấp**: 4 ở 2-3 (Evelynn tự mở bằng 3 K/DA), 5 ở 3-2 bắt đầu roll tiền dư trên 50v, 6 ở 4-2 (Leona) roll tới khi 3★ Lillia/Neeko/Gragas, 7 ở 5-1.
   - **Mở khóa**: `Akali` (trước Cấp 7: 12★ K/DA khác nhau = 3 con 3★ + Leona 1★ + Evelynn 2★).
   - **Đồ chuẩn**: `Neeko` (`Găng Bảo Thạch` + `Shojin` + `Striker's Flail`), `Gragas` (`Giáp Tâm Linh`…), `Akali` (`Áo Choàng Bóng Tối` + `Bàn Tay Công Lý` + 1 món đỏ — chưa chắc là Huyết Kiếm).

6. **`jh` — Jhin Cổ Điển (Jhin's Fourth Movement · Fast 9 · Bậc S · TB 3.90 · Top 4 60.3% · C9 2.12 / C10 1.67)** — thêm 11/12/2026.
   - **When to play**: không cần lõi; mở 3–4 Cổ Điển (`Katarina · Nasus · Renata · Samira`) + `Kiếm B.F.`. Lõi tốt: `Lưu Danh Nhà Hát` (Immortalized in Theater), `Khiên Đơn Đấu` (Solo Plate), `May Mắn Nhân Bốn`.
   - **Mở khóa**: `Samira` (2 đồ trên tướng Cổ Điển — Katarina cầm), `Thresh` (địch bị Cổ Điển Mê Hoặc tổng 275 giây → đặt đủ 4 Cổ Điển từ đầu), `Vladimir` (Cấp 8, 2 hàng đầu chỉ 1 tướng = Thresh), `Smeech` (9 hệ, thêm Senna/Xayah).
   - **Đồ chuẩn (OP.GG 19.1c)**: `Jhin` (`Kiếm Tử Thần` + `Vô Cực` + `Cung Xanh`), `Thresh` (`Thú Tượng` + `Giáp Tâm Linh` + `Vương Miện Hộ Vệ`), `Vladimir` (`Quỷ Thư Morello` + `Găng Bảo Thạch` + `Ngọn Giáo Shojin`, theo ảnh guide Blitz).
7. **`ky` — Kayle Pentakill Rock (Kayle's Stairway to Hell · Fast 9 · Bậc S · TB 4.04 · Top 4 59.7% · C9 2.58 / C10 1.95)** — thêm 11/12/2026.
   - **When to play**: không cần lõi; mở giống Morde (`Karthus · Olaf · Gnar`). **Có lõi Pentakill → Morde; không có → Kayle.** Đồ `Gậy + Cung` (Cuồng Đao), đi chợ ưu tiên `Đai x5`. Lõi Blitz gợi ý: `Lò Rèn Thần Thoại`.
   - **Lên cấp**: 4 ở 2-1 (Annie/Taric), 5 ở 2-5 (Varus + Camille), 6 ở 3-2 (Bard), 7 ở 3-5 (Kayle thay Gnar, + Galio, Swain), 8 ở 4-2 xả ~60v (Yorick + Mel, bỏ Karthus), 9 Viego → Smeech.
   - **Mở khóa**: `Kayle` (Cấp 7: 4 tướng Pentakill/Tốc Kích khác nhau = Karthus + Olaf + Gnar + Bard), `Smeech` (9 hệ, Viego 2 Đồ Tể với Camille).
8. **`zc` — Zac Beach Pop (gộp Blitz "Zac's Belly Flop" (chính) + "Zac's Cannonball Drop" (bản Taliyah) · xả Cấp 8 · TB 4.40 · Top 4 52.8% · C8 3.43 / C9 2.86)** — thêm 13/12/2026.
   - Người chơi gửi 3 guide: 2 guide Zac (cùng 1 bài) + "Renata's Hostile Measures". **Không thêm Renata**: số liệu guide là cả cụm Vệ Sĩ Reroll, người chơi chê "vệ sĩ reroll chán", bản Renata còn kém bản Seraphine (Cấp 6 TB 4.16 vs 3.75).
   - **When to play**: không cần lõi; mở 3–4 Beach Pop (`Taric · Zoe · Renekton · Ashe`) + `Đai / Kiếm B.F.`. Lõi: `Cứu Hộ Sẵn Sàng`, `Vòng Tròn / Vương Miện Beach Pop`, `Lò Rèn Thần Thoại` (lấy Giáp Đại Hãn), `U.R.F` (Xẻng + Nước Mắt = Ấn Beach Pop).
   - **Lên cấp (theo chữ + số liệu guide)**: 4 ở 2-1, 5 ở 2-5 (Syndra), 6 ở 3-2 (Swain, roll ~28v cho Syndra + Ashe 2★), 7 ở 3-5 (mở Zac, roll ~28v), 8 ở 4-2 xả ~54v (Graves, Zac + Graves 2★, dư thì Renekton + Ashe 3★). **Ô "Lên Cấp" của Blitz ghi 7 ở 4-1, 8 ở 5-1: mâu thuẫn với chữ, tool dùng 3-5 / 4-2.**
   - **Mở khóa**: `Ashe` (1 tướng Beach Pop cầm 2 đồ → 2 đồ đầu cho Renekton), `Zac` (Cấp 7: 5 Beach Pop/Dũng Sĩ khác nhau), `Taliyah` (mỗi mức giá 1–5v có 1 tướng bắt đầu giao tranh kề nhạc cụ; 5v: Pyke hoặc tướng 5v bất kỳ 1 vòng), `Pyke` (Cấp 7, kết thúc vòng với ≥ 85v).
   - **Đồ chuẩn (theo chữ guide)**: `Zac` (`Thú Tượng` + `Giáp Tâm Linh` + `Warmog`), `Renekton` (`Kiếm Tử Thần` + `Bàn Tay Công Lý` + `Vô Cực`), `Graves` (`Huyết Kiếm` + `Sterak` + `Quyền Năng`), `Ashe` (`Kiếm Tử Thần` + `Vô Cực` + `Cung Xanh`, **món giữa chưa chắc**: biểu tượng viền vàng không có mảnh, có thể là tạo tác), `Taliyah` (`Găng Bảo Thạch` + `Rabadon` + `Shojin` theo TFTAcademy). Ô "Chủ Lực và Trang Bị" của Blitz vẽ đồ khác chữ (Zac: Evenshroud/Protector's Vow; Graves: tạo tác…): tool theo chữ.
   - **Luật mới `GIUMANH`** (data-comps.js): guide dặn giữ mảnh đồ tank trên ghế chờ Zac (và mảnh Graves) → tool không bảo ghép thả tạm cho Taric / Renekton, không ghép tạm món giữ máu ăn mất mảnh đó; máu thấp (≤ 40) thì bỏ luật. Đồ ĐÃ ghép sẵn của Zac vẫn được bảo gắn tạm cho tướng trên sân.
   - Cấp 9: tool thêm Taliyah vào đội Cấp 8 (số liệu guide TB 2.86); chữ guide bảo đổi Zoe + Swain lấy Taliyah + Pyke + Yuumi nhưng số liệu cùng guide cho bản đó TB 3.20. Vị trí Cấp 9–10 AI tự xếp theo bàn Cannonball.

## 4. Quét màn hình (shop, lõi, vàng, máu)
- `chup.py` (cổng `18765`) + `quet.py`. Tướng của cả 6 bài đều tự học vào `data/cards.npz`.
- **Shop:** khoanh tướng nên mua, tự tick tướng vừa mua, đếm số lượt mỗi tướng hiện ở shop (`seen`) để gợi ý bài và xếp đội giữ máu tạm.
- **Lõi:** `rank_augments` chấm theo lượt (`pick` 1/2/3 = 2-1/3-2/4-2), bậc theo lượt (`AUGST`), lõi hợp bài (`AUGFIT`), loại lõi nên lấy từng lượt (`AUGSETUP`), lõi đã chọn (đã có 2 lõi kinh tế thì trừ điểm), số đồ đang có (đủ đồ thì lõi trang bị kém đi). Hai luật cuối là suy luận của AI, không phải từ nguồn.
- **Vòng + cấp (12/12/2026):** `read_round` (thanh trên cùng) và `read_level` (số sau chữ `Cấp`, chỉ game tiếng Việt). Thử trên ảnh 5 trận cũ (465 ảnh): vòng chỉ tiến, cấp chỉ tăng, không có số lạ; khớp với phần soát tay trận 11/12 (Cấp 5 ở 2-3, Cấp 6 ở 3-6). Trang tự theo cấp, nhắc mốc lên cấp (`capMoc` rút từ `RT` / `ROWS`), máy quét khoanh nút Mua XP. Chưa có ảnh nào ở Cấp 10 nên số 2 chữ số chưa được thử.
- **Vàng + máu (12/12/2026):** `read_gold` đọc số cạnh đồng vàng trên shop, `read_hp` đọc số máu to của mình ở bảng xếp hạng bên phải (tìm hàng của mình nhờ vòng vàng quanh ảnh đại diện). So mẫu chữ số, không dùng tesseract, khoảng 1 ms. Đã thử trên ảnh 5 trận cũ: máu luôn bắt đầu 100 và chỉ giảm. Máu ≤ 40 → tool bảo ghép hết đồ, đừng giữ lãi (ngưỡng 40 là AI chọn).
- **Điện thoại:** `chup.py` nhận kết nối trong mạng Wi-Fi nhà, in địa chỉ `http://192.168.x.x:18765` ra cửa sổ. Máy tính và điện thoại dùng chung một trạng thái giữ ở `chup.py` (`/state`).
- **Nhắc bài reroll:** bài `kieu: "reroll"` (trước là Neeko, hiện chưa có) ở Cấp 5–6, vàng dưới 50, máu trên 40 → khoanh cam nút Đổi lại + dòng "CHƯA đổi shop".
- **XP + khung roll / Mua XP (14/12/2026):** `read_xp` đọc "40/68" (mẫu riêng, khớp 457 khung của 6 trận). Khung Mua XP ghi "BẤM MUA XP k lần (…v) → còn …v" + "rồi ROLL ~Nv". Khung Đổi lại theo kế hoạch roll từng cấp (`rollPlan` đọc từ chữ `ECO`): "ROLL tới còn Xv / Tìm: …", "DỪNG ROLL", "KHÔNG roll ở Cấp n" khi vừa bấm Đổi lại sai lúc. Chữ đặt bên TRÁI nút (chỗ trống của bản đồ).
- **Màn hình "Chọn Một" dưới đáy (14/12/2026):** lò rèn / tạo tác / ánh sáng / ấn: đọc tên thẻ, khoanh xanh "CHỌN → tướng", đỏ thẻ không hợp bài. Bảng điểm do trang tính (`doChonXep`, dữ liệu `data-items.js`). Đọc đúng 62/62 thẻ trên 15 màn hình thật. Luật chấm là của AI, chưa có số liệu thống kê tạo tác theo bài.
- **Phần đồ dạng hình (14/12/2026):** người dùng nói "lười đọc chữ, cùng lắm hover chuột". Bảng ghép đồ kiểu cheat sheet, đồ → mặt tướng, chữ chỉ hiện khi rê chuột / chạm (`data-tip`). Làm thêm phần nào trên trang cũng nên theo kiểu này.

## 4b. Bài học từ trận `anh/2026-12-11_1612` (Neeko, hạng 6–7, xem lại ngày 12/12/2026)
- Người chơi lên **Cấp 5 ở 2-3** (guide: 3-2), **đổi shop ở 3-2 từ 42v xuống 6v** và ở 4-1 từ 30v xuống 1v, từ 4-2 đến 4-6 gần như 0 vàng. Cả trận **không lần nào có 50v**. Thua liên tục từ 2-7 (máu 92 → 13 ở 5-1), đến 5-1 vẫn Cấp 6, K/DA mới 10★/13.
- **Ấn Beach Pop và Ấn Tốc Kích không dùng cả trận**; Cung Gỗ, Kiếm B.F., 2 máy sao chép tướng nằm trong kho nhiều vòng.
- Lỗi của tool (đã sửa 12/12): AI đổi `COMP_VER` giữa trận làm mất hết ô đã tick 2 lần; 2 trang cùng mở gửi 2 bài khác nhau cho máy quét; lúc đó tool hiện mốc lên cấp chung cho Neeko; log lõi lặp.
- Điều người chơi cần nhớ nhất: **bài reroll chỉ tiêu phần vàng trên 50**, và **Ấn / mảnh đồ phải dùng ngay** khi đang thua.

## 4c. Trận `anh/2026-12-13_1545` (Morde Pentakill, HẠNG 1, +75 điểm, xem lại ngày 13/12/2026)
- Lên cấp đúng hết mốc của tool: Cấp 4 ở 2-1, 5 ở 2-5, 6 ở 3-2, 7 ở 3-5, 8 ở 4-2 (xả về 0v). Giữ trên 50v từ 3-3 đến 4-2. **Máu 100 tới 5-2**, chuỗi thắng 16, 7/7 Pentakill từ 5-2, kết thúc 83 máu. Lõi: Lò Rèn Tiềm Ẩn → Kim Long Lấp Lánh+ → Khảm Bảo Thạch II (cả 3 đều là lõi tool khuyên CHỌN).
- Cấp 9 lên ở 5-5 (tool: 4-7 / 5-1; ở 5-1 đã có 56v). Máu đầy nên không sao.
- Mở bài bằng Kayle rồi đổi sang Morde ở 2-1 theo `goi_y_chot` (không có lõi Pentakill) mà vẫn hạng 1.
- Lỗi tool tìm ra: Taric đứng tạm ô Viego bị bảo bán (đã sửa), lỡ bấm Nam Châm 5 lần (đã sửa nút), nhật ký thiếu hạng cuối trận / lúc tool nhắc (đã thêm), máu tụt ghi 2 dòng (đã gộp), "nhắc lên Cấp 10" khi đang Cấp 8 (đã sửa: nhắc cấp kế tiếp).
- Ảnh trận này có khoảng trống 1-1 → 1-4 (người chơi rời cửa sổ game) nên phép thử `test_vc` báo "nhảy lạ": không phải đọc sai.

## 4d. Trận `anh/2026-12-13_1651` (Neeko, HẠNG 4, +11 điểm, Bạc II, xem lại ngày 13/12/2026)
- Chốt Neeko ở 2-1 đúng gợi ý (Lillia + Neeko + shop hay ra). Lõi: Đặt Cược Rủi Ro → Cắm Rễ Phân Tán+ → (4-2) tool khuyên Một Bùa, Hai Bùa. Đồ Neeko đủ 3 món chuẩn, Gragas 2 món chuẩn.
- **Lỗi chính: giai đoạn 3 ở Cấp 5 giữ 46–66v mà gần như không roll, thua liên tục, máu 78 → 28.** Guide: Cấp 5 roll chậm phần vàng trên 50 (bảng Blitz ~64v). Vào 4-2 roll sạch 86v → thắng liền 4-3 tới 5-4 (máu đứng 28) ⇒ roll sớm hơn thì giữ được ~40 máu. Thua 5-5 (−15), chết 6-2.
- Trận này chạy bản trang `top1_9d_log` và `chup.py` cũ (chưa có khung "ROLL tới còn 50v", chưa ghi hạng / mốc lõi).
- Lỗi tool tìm ra (đã sửa 14/12): "Đồ → gắn cho ai" xếp 5 món cho Neeko; không có chỗ nhập Ấn (người chơi có 2 Ấn từ lõi mà không biết gắn đâu); Akali / Renata / Seraphine thiếu ảnh; bàn cờ chỉ vẽ đồ chuẩn, không vẽ đồ đang có; máu ≤ 40 thì khung roll bài reroll tắt hẳn (giờ là khung đỏ bảo roll tới 3★).

## 4e. Trận `anh/2026-12-13_1738` (Jhin, đang chơi lúc sửa, 13/12/2026)
- Người chơi hỏi "mất tool check shop?": máy quét VẪN chạy (log có dòng shop tới 18:12, khoanh Samira 18:06, Thresh 18:10). Bài Jhin giữa trận ít tướng cần mua nên ít khung. `chup.py` đang chạy là bản mở từ 12/12 22:00 (chưa có khung roll / XP / Chọn Một).
- Cấp 8 (Jhin 2★ + Thresh 2★) tool vẫn hiện "Nên đổi sang Smeech": số lần hiện ở shop đếm cả trận, tướng 1–2v của Smeech (Yunara ×36, Annie ×22) càng cuối trận càng nhiều. Đã sửa: ô "Nên đổi sang" chỉ hiện tới Cấp 5 (hạn chốt) và khi bài kia hơn ≥ 3 điểm (hoặc ra lõi mở bài).
- Máy quét đọc tên thẻ "Renata Glasc", tool gọi "Renata" → Renata không được khoanh, mua không tự tick, không đếm shop. Đã thêm `TEN_GAME` (data-comps.js) + `tenTool` / `tenGame`. COST thêm Draven, Amumu (3v) máy quét có thấy.
- Lỗi chia đồ (đã sửa): Giáp Tâm Linh (ghép tạm) bị xếp cho K'Sante thay vì Thresh đã có; đồ Jhin "cầm hộ" bởi Samira / Katarina là tướng tool đang bảo thay ra / bán.

- **Kết quả: hạng 2.** Mốc: Cấp 6 ở 3-2, Cấp 7 ở 3-6, Cấp 8 ở **4-3** (tool: 4-2; 4-2 còn 58v ở Cấp 7, mất 15 máu ở 4-3), Cấp 9 ở 6-1, Cấp 10 ở 6-7. Mất 54 máu ở giai đoạn 3–4 (94 → 40), rồi thắng liền 4-4 → 6-4 (Cấp 8 roll dần cả giai đoạn 5).
- Từ 6-5 còn 2 người (mình 40, Shaco 48): thua 6-5 (−18), 6-6 (−6), thắng 6-7, thua 7-1. Shaco = đội reroll 5 tướng 3★ + 3 đồ mỗi tướng; mình 10 tướng 2★. Thresh đứng 1 mình hàng đầu (đúng bàn cờ guide), có Giáp Tâm Linh + Thú Tượng + Vương Miện nên hồi máu tốt.
- Người chơi: 2 Shojin nên cho Vladimir 1 cái → đúng (Shojin là món thứ 3 của Vladimir, Lucian). Tool cũ chỉ tính 2 món chuẩn đầu của tướng phụ + coi đồ phép là sai loại trong bài vật lý. Đã sửa `doChoAi`. Bảng ghép đồ: Huyết Kiếm (đồ chuẩn Smeech) sáng dù không có mảnh → giờ đồ chuẩn chưa đủ mảnh chỉ mờ + viền vàng.
- **Lỗi máy quét (đã sửa 13/12):** "Shop hay ra" ghi Vi ×19, Mel ×20. Thật: Vi hiện 1 lần. `cards.npz` có 1 mẫu chữ "Vi" bị lưu tên "Mel" (học nhầm khi OCR đọc sai) → thẻ Vi nằm yên bị đọc Vi / Mel xen kẽ mỗi giây, mỗi lần đổi bị đếm 1 thẻ mới. Trận top 1 lúc 15:45 cũng bị (Vi 56). Sửa trong `quet.py`: `ShopDeck.bo_hoc_nham` (1 lần mỗi lần mở, bỏ mẫu giống chữ tướng khác hơn chữ cùng tên: bỏ Mel#3 ≈ Vi, Kayle#1 ≈ Kayn), `learn` không học mẫu giống chữ tướng khác (< 0.3), `ScreenScanner.dem_moi` chỉ đếm khi ≥ 3 ô đổi cùng lúc (Đổi lại / vòng mới) + ô đọc chậm trong 3 giây sau đó.

## 5. Việc còn dở / chưa chắc (12/12/2026)
- Chưa thử trong **trận thật** các phần mới: quét vàng / máu, đội giữ máu tạm, hỏi "bạn vừa chọn lõi nào", phần đồ. Chưa thử trên **iPhone thật**.
- Quét vàng / máu mới thử ở màn hình **1920×1080**. Độ phân giải khác có thể không đọc được (khi đó tool chỉ không hiện số, không báo sai).
- Mốc tộc Beach Pop: 3 / 5 / 7 (đọc từ guide Zac 13/12, đã ghi vào `TBP`).
- Aatrox trên bàn cờ bài Kayle được thêm theo số tướng Rock. Ảnh guide Blitz **không vẽ Aatrox** nên không đối chiếu được; ô đang đặt (hàng 2, giữa) không trùng tướng nào trong guide.
- Phần đồng bộ máy tính ↔ điện thoại và khung cam "chưa đủ 50v" mới thử bằng máy chủ giả và ảnh trận cũ, chưa thử trong trận thật / trên iPhone thật.
- Đọc vòng + cấp, tự theo cấp, khoanh nút Mua XP: mới thử trên ảnh trận cũ và dữ liệu giả, **chưa thử trong trận thật**. Luật "Cấp 7+ chỉ giục khi có 50v hoặc máu ≤ 40" và "bài reroll không giục Cấp 7+" là AI tự đặt.
- Mốc lên cấp của Jhin: phần chữ trong guide ghi Cấp 7 ở 3-6, Cấp 8 ở 4-2 (tool đang dùng), còn bảng "Lên Cấp" chung của Blitz ghi 4-1 và 5-1. Hai chỗ trong cùng guide không khớp nhau.
- Đọc hạng cuối trận (13/12): đúng trên 6 trận cũ (hạng 1, 2, 3, 4, 5, 7), không đọc nhầm ảnh nào trong 1741 ảnh, nhưng **chưa thử trong trận thật** và chỉ ở 1920×1080. Màn hình "BẠN ĐÃ ĐẠT HẠNG n" trong game (khi bị loại) chưa đọc; tool chờ màn hình bảng 8 người.
- Tool chưa đọc được **tướng trên bàn / số sao** và chưa biết người chơi **chọn món nào** ở màn hình Chọn Một (chỉ biết tool khuyên gì).
- Khung roll / Mua XP / Chọn Một (14/12): mới thử trên ảnh trận cũ và giả lập, **chưa thử trong trận thật**. Ảnh trận cách 15 giây nên phần "vừa bấm Đổi lại" chỉ thử được bằng giả lập. Số vàng trong khung roll là số guide ghi trong `ECO` (vd. Morde Cấp 8 ~42v); cấp guide không ghi số thì khung chỉ ghi "Tìm: …".
- Chia đồ thừa / Ấn (14/12) là luật AI đặt; người chơi không nhập đồ thì tool không biết. Chưa đọc được đồ trên bàn từ màn hình.
- Bài **Exodia** (người dùng xin 13/12): chưa làm, chờ người dùng gửi ảnh guide (không tìm được guide Exodia Mùa 19 trên mạng).
- Đồ món thứ 3 của Kayle: guide Kayle gợi ý `Đai + Găng`, ô đồ vẫn là `Trượng Hư Vô` (dùng chung với bài Morde).
- Hai lõi có tên tiếng Việt trùng nhau (`Nhân Bản`, `Cộng Mệt Nghỉ`) chưa phân biệt được khi quét.

## 4f. 13/12/2026 tối: gọn Bảng theo dõi, giữ khung lên cấp, bỏ Neeko
- Người chơi: "tool báo lên cấp nhưng ấn xuống còn dưới 50 thì lại không báo nữa" → `quet.py` nhớ `_xp_bat = (cấp, vòng)`: khung LÊN CẤP đã hiện thì giữ tới khi lên xong trong vòng đó (luật cũ: Cấp 7+ chỉ nhắc khi ≥ 50v, nên bấm vài lần là khung tắt). Vòng mới chưa nhắc thì vẫn cần ≥ 50v.
- "Đỡ phải scroll": `Bảng theo dõi` đưa việc cần làm (ghép ngay · gắn cho ai · giữ lại) lên TRƯỚC bảng nhập đồ; màn hình ≥ 1500px chia **2 cột** (620px: trái việc cần làm + tướng, phải bảng đồ), cây chừa lề theo bề rộng thật (`trkLe()` trong `tree.js`). Hàng Ấn chỉ hiện Ấn đúng tộc bài + Ấn đang có, còn lại thu vào "Ấn khác".
- Bỏ Neeko (`nk`) theo checklist. Số liệu MetaTFT 19.1c (Bạc trở lên, tải 13/12) để chọn bài thêm: Ocean Song Ashe/Annie (reroll Cấp 6) TB 4.02 · top 4 60.9%; Jhin 4.04 / 58.4%; Ocean Song Zac Graves (Fast 8) 4.14 / 57.6%; Kayle Pentakill (Mel) 4.14; Morde Pentakill 4.17; Vệ Sĩ Renata (Cấp 6) 4.18 / 55%; Vệ Sĩ Jax chỉ 4.96 / 41.8%; K/DA Neeko 4.67 / 46.6%. TFTAcademy: Ashe Lulu bậc A (trung bình), JAXDD bậc A (dễ).

## 4g. 13/12/2026 tối: hỏi lõi theo lượt (trận `anh/2026-12-13_1939`, Vayne)
- Người chơi: "Mới thấy hỏi 1 lõi nhỉ?" (đang 3-2, tool ghi 1/3). Nhật ký: lượt 2-1 tool đọc được Cung Dự Phòng · Lò Rèn Tiềm Ẩn · Giữ Nhịp (khuyên Lò Rèn Tiềm Ẩn) nhưng không có lần bấm nào; lượt 3-2 thanh hỏi bị 3 lõi mới ĐÈ MẤT câu hỏi 2-1, người chơi bấm Kết Nối Gián Đoạn → tool tưởng là lõi thứ 1.
- Sửa (`live.js`): mỗi lượt giữ câu hỏi riêng trong `EARLY.agq` tới khi bấm chọn / ✕ (dùng chung máy tính ↔ điện thoại, mất khi Ván mới); thanh hỏi dạng **3 ảnh lõi** (★ = tool khuyên, tên khi rê chuột), "+1" khi còn lượt khác chưa bấm; dòng "Lõi đã chọn" thêm nút **+** (hỏi lại lượt đã bỏ qua, hoặc gõ tên lõi cho lượt chưa quét); lõi lưu kèm lượt `l`; lượt gửi máy quét (`pick`) tính theo vòng nên thiếu 1 lõi vẫn chấm đúng lượt 4-2. Nhật ký: `hoi_loi`, `bo_qua_loi`, `da_chon_loi.luot/nguon` (README mục F).
- Cùng trận: trận trước kết thúc lúc TFT không ở trước màn hình (không có dòng `ket_thuc` / hạng), trận sau bắt đầu chưa tới 3 phút nên **ghi chung thư mục** `anh/2026-12-13_1939` (chup.py chỉ tách thư mục khi ngắt chụp > 3 phút). Khi xem lại thư mục này: trận 1 tới 20:09:45 (Vayne, 10 máu ở 5-3), trận 2 từ 20:12:51 (vòng 1-1).

