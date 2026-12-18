# Bộ nhớ dự án TFT Coach (Cập nhật: 17/12/2026)

## 1. Bản cập nhật game hiện tại
- **TFT Mùa 19 (Prismatic Tour) — Patch 19.2** (17/12/2026). Người chơi đang ở **rank Bạc**. Bậc 10 bài + thay đổi: mục 4m.
- Trước đó: Patch 19.1c (≈8–9/12/2026).
- 19.1c ảnh hưởng 4 bài: ⬆ Pentakill 15/35/40%, Morde 1250 Máu (Kayle cũng tăng ở 19.1b) · ⬇ Smeech ST diện rộng 315/475→225/350 (bù Ionic Spark 5 mạnh hơn) · ⬇ Vayne chống chịu 50%→40%, TF Tứ Quý 8v→6v · ⬇ Zeri xuyên giáp 40%→35%.
- Đồ 19.1c: ⬆ Cuồng Đao/Mũ Phù Thủy 60%, Shojin 18%, Bùa Xanh, Ionic Spark, Crownguard · ⬇ Huyết Kiếm 15%, The Collector.
- Thứ tự ưu tiên trong tool (cột cây, phím 1–6, thẻ Chọn Lõi) từ 14/12/2026: **jh → ah → ky → jv → mk → sm** (bậc S trước, rồi bậc A của MetaTFT). Đã bỏ `vn`, `zc` (14/12), `nk` (13/12), `zv` (11/12). Chi tiết ở mục 4h. Thêm/bỏ bài: làm theo checklist trong `README.md`.

## 2. Thói quen & Yêu cầu của người chơi
- Người mới chơi, không phải lập trình viên, **lười đọc chữ dài** → mọi hướng dẫn trên tool phải **siêu ngắn gọn (1 dòng/ý)**, chỉ rõ từng bước.
- Chơi linh hoạt bộ **6 bài thường + 4 bài có điều kiện** (mục 3, 4j, 4k), chốt bài trong `Bắt đầu trận`. Người chơi muốn **chốt khi đã đủ dữ kiện** (lõi 2-1, tướng, mảnh đồ, tộc / Ấn, tướng shop hay ra), không chốt vội.
- Người chơi **rất khó chịu khi AI đọc sai ảnh guide hoặc nói bừa**: trước khi sửa số liệu của một bài phải mở lại ảnh guide và đối chiếu từng chi tiết (mốc lên cấp, số vàng roll, số sao, đồ). Không chắc thì nói rõ là chưa chắc.
- Bố cục giao diện:
  - Bên phải mỗi cấp: bàn cờ **lục giác 4×7 (`Xếp đội hình`)** kèm hộp xanh **`Làm gì ngay lúc này`** ngay phía dưới.
  - Bên trái (`Bảng theo dõi`): thu gọn chỉ còn Mảnh đồ, Ghép đồ, Tướng trong bài và Toàn bộ đồ bài (**đã bỏ `Xếp đội hình` và `Làm gì ngay lúc này`** khỏi bảng theo dõi).
  - Phân biệt rõ `1★ đủ` vs `★★` (tướng 4–5v phụ chỉ cần 1★ là ngừng khoanh shop).
  - Tool **Chọn Lõi** (HTML + quét trực tiếp `quet.py`) tự nhận diện lõi mở bài ở 2-1 và tự chấm điểm / đuổi lõi sai tộc ngay khi chọn nhánh.

## 3. Bộ 10 đội hình (Blitz 19.1b–19.1c; `ah`, `jv` lấy từ MetaTFT + TFTAcademy, xem mục 4h; `gf`, `io` là bài có điều kiện, xem mục 4j; `il`, `bn` là bài có điều kiện tự chế, xem mục 4k)
> **Bộ bài hiện tại (16/12/2026): `jh`, `ah`, `ky`, `jv`, `mk`, `sm`, và 4 bài có điều kiện `gf`, `io`, `il`, `bn`.** Mô tả `vn`, `zc`, `nk`, `zv` bên dưới là bài ĐÃ BỎ, chỉ để tra cứu.
> **Đã bỏ `zv` Zeri Vi (11/12/2026)**: Fast 10 khó, Zeri bị giảm ở 19.1c. Mô tả cũ bên dưới chỉ để tham khảo, không còn trong tool.
1. **`sm` — Smeech Session (Ionic Spark Jazz Jinx · Fast 9, xả chính ở Cấp 8 · TB C9 2.58 / C10 1.90)**
   - **When to play**: Lõi `Tận Hưởng Nào` / `Song Sát Tốc Hành` / `May Mắn Nhân Bốn`, mở `3 Ionic Spark` (`Elise · Yunara · Annie`) hoặc đồ `Cung · Đai · Nước Mắt`. **Bài dự phòng khỏe nhất** khi không có lõi đặc thù của 3 bài kia.
   - **Mở khóa**: `Jinx 4v` (Cấp 7 + 3 đồ hoàn chỉnh trên tướng `Ionic Spark`/`Hitmaker`), `Smeech 7v` (Cấp 9 + 9 hệ không duy nhất — 8 con Cấp 8 đã sáng sẵn **9/9** tự mở ngay khi lên 9!).
   - **Đồ chuẩn**: `Jinx` (`Cuồng Đao` + `Vô Cực` + `Cung Xanh`), `Shyvana` (`Thú Tượng` + `Giáp Tâm Linh` + `Warmog`), `Mel` (`Bùa Xanh` + `Quỷ Thư` + `Trượng Hư Vô`), `Smeech` (`Huyết Kiếm` + `Sterak` + `Quyền Năng`).

2. **`zv` — Tốc Kích Jazz Zeri Vi (Fast 10, xả chính ở Cấp 9 · Top 1 27.5% / C10 TB 1.57)**
   - **When to play**: **BẮT BUỘC** có Lõi Kinh Tế / cho 5v ở 2-1 hoặc 3-2 (`Thăng Tiến Cuối Trận`, `Hàng Chờ Đấu Đôi`, `Gói Tăng Cường++`, `Thăng Cấp!`, `Quỹ Phòng Hộ`) + `3 Heartsteel` (`Kayn · Sett · Ezreal`) + `Kiếm · Găng · Đai`.
   - **Điểm then chốt**: Cấp 7 đặt `Bard` và **bán Meep lấy XP**; Cấp 8 chỉ giữ `Leona 1★` (không đốt tiền roll) rồi phi thẳng Cấp 9 ở 4-7 xả ~66v.
   - **Đồ chuẩn**: `Zeri` (`Vô Cực` + `Cung Xanh` + `Shojin`), `Vi` (`Huyết Kiếm` + `Sterak` + `Quyền Năng`), `Dr. Mundo` (`Giáp Gai` + `Giáp Tâm Linh` + `Warmog`).

3. **`mk` — Mordekaiser Pentakill** (mô tả dưới là bản 19.1; **từ 19.2 bàn Cấp 8–10 đổi sang Garen · Mel · Nidalee, xem mục 4m**)
   - **When to play**: Mở `3 Pentakill` (`Olaf · Gnar · Karthus`) hoặc Lõi `Cuồng Phong Tích Tụ` / `Nhạc Hội Muôn Màu Pentakill` / `Ấn Pentakill` + đồ `Gậy · Cung · Đai`.
   - **Mở khóa**: `Kayle 4v` (Cấp 7 + 4 tướng Pentakill duy nhất), `Mordekaiser 5v` (9★ Pentakill duy nhất → lên 2★ `Olaf + Gnar + Karthus` = 6★ + `Viego/Kayle/Yorick` = 3★ là mở ngay ở 7!).
   - **Đồ chuẩn**: `Kayle` (`Cuồng Đao` + `Găng Bảo Thạch` + `Trượng Hư Vô`), `Yorick` (`Thú Tượng` + `Giáp Tâm Linh` + `Warmog`), `Mordekaiser` (`Huyết Kiếm` + `Áo Choàng Bóng Tối` + `Quyền Năng`).

4. **(ĐÃ BỎ 14/12/2026: MetaTFT 19.1c bậc D · TB 5.08; người chơi hạng 7 với bài này tối 13/12)** **`vn` — Vayne 7 Rock (Devil Horns · Tiêu chuẩn · TB C8 3.43 / C9 2.49 / C10 1.89)**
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
8. **(ĐÃ BỎ 14/12/2026: MetaTFT 19.1c bậc D · TB 5.48, số 4.40 của guide Blitz là nguồn khác)** **`zc` — Zac Beach Pop (gộp Blitz "Zac's Belly Flop" (chính) + "Zac's Cannonball Drop" (bản Taliyah) · xả Cấp 8 · TB 4.40 · Top 4 52.8% · C8 3.43 / C9 2.86)** — thêm 13/12/2026.
   - Người chơi gửi 3 guide: 2 guide Zac (cùng 1 bài) + "Renata's Hostile Measures". **Không thêm Renata**: số liệu guide là cả cụm Vệ Sĩ Reroll, người chơi chê "vệ sĩ reroll chán", bản Renata còn kém bản Seraphine (Cấp 6 TB 4.16 vs 3.75).
   - **When to play**: không cần lõi; mở 3–4 Beach Pop (`Taric · Zoe · Renekton · Ashe`) + `Đai / Kiếm B.F.`. Lõi: `Cứu Hộ Sẵn Sàng`, `Vòng Tròn / Vương Miện Beach Pop`, `Lò Rèn Thần Thoại` (lấy Giáp Đại Hãn), `U.R.F` (Xẻng + Nước Mắt = Ấn Beach Pop).
   - **Lên cấp (theo chữ + số liệu guide)**: 4 ở 2-1, 5 ở 2-5 (Syndra), 6 ở 3-2 (Swain, roll ~28v cho Syndra + Ashe 2★), 7 ở 3-5 (mở Zac, roll ~28v), 8 ở 4-2 xả ~54v (Graves, Zac + Graves 2★, dư thì Renekton + Ashe 3★). **Ô "Lên Cấp" của Blitz ghi 7 ở 4-1, 8 ở 5-1: mâu thuẫn với chữ, tool dùng 3-5 / 4-2.**
   - **Mở khóa**: `Ashe` (1 tướng Beach Pop cầm 2 đồ → 2 đồ đầu cho Renekton), `Zac` (Cấp 7: 5 Beach Pop/Dũng Sĩ khác nhau), `Taliyah` (mỗi mức giá 1–5v có 1 tướng bắt đầu giao tranh kề nhạc cụ; 5v: Pyke hoặc tướng 5v bất kỳ 1 vòng), `Pyke` (Cấp 7, kết thúc vòng với ≥ 85v).
   - **Đồ chuẩn (theo chữ guide)**: `Zac` (`Thú Tượng` + `Giáp Tâm Linh` + `Warmog`), `Renekton` (`Kiếm Tử Thần` + `Bàn Tay Công Lý` + `Vô Cực`), `Graves` (`Huyết Kiếm` + `Sterak` + `Quyền Năng`), `Ashe` (`Kiếm Tử Thần` + `Vô Cực` + `Cung Xanh`, **món giữa chưa chắc**: biểu tượng viền vàng không có mảnh, có thể là tạo tác), `Taliyah` (`Găng Bảo Thạch` + `Rabadon` + `Shojin` theo TFTAcademy). Ô "Chủ Lực và Trang Bị" của Blitz vẽ đồ khác chữ (Zac: Evenshroud/Protector's Vow; Graves: tạo tác…): tool theo chữ.
   - **Luật mới `GIUMANH`** (data-comps.js): guide dặn giữ mảnh đồ tank trên ghế chờ Zac (và mảnh Graves) → tool không bảo ghép thả tạm cho Taric / Renekton, không ghép tạm món giữ máu ăn mất mảnh đó; máu thấp (≤ 40) thì bỏ luật. Đồ ĐÃ ghép sẵn của Zac vẫn được bảo gắn tạm cho tướng trên sân.
   - Cấp 9: tool thêm Taliyah vào đội Cấp 8 (số liệu guide TB 2.86); chữ guide bảo đổi Zoe + Swain lấy Taliyah + Pyke + Yuumi nhưng số liệu cùng guide cho bản đó TB 3.20. Vị trí Cấp 9–10 AI tự xếp theo bàn Cannonball.

## 4. Quét màn hình (shop, lõi, vàng, máu)
- `chup.py` (cổng `18765`) + `quet.py`. Tướng của cả 6 bài đều tự học vào `data/cards.npz` (tướng mới 14/12: Kobuko, Lulu… sẽ tự học sau vài lần thấy trên shop).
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
- Cùng trận: trận trước (Vayne) **có** chụp màn hình kết thúc (hạng 7) nhưng là trận **Đấu Thường**, bảng kết quả xếp khác bảng Xếp Hạng nên tool không đọc ra hạng (câu "TFT không ở trước màn hình" AI nói lúc đầu là SAI; đã sửa 14/12, mục 4h). Trận sau bắt đầu chưa tới 3 phút nên **ghi chung thư mục** `anh/2026-12-13_1939` (chup.py chỉ tách thư mục khi ngắt chụp > 3 phút). Khi xem lại thư mục này: trận 1 tới 20:09:45 (Vayne, 10 máu ở 5-3), trận 2 từ 20:12:51 (vòng 1-1).

## 4h. 14/12/2026 tối: đổi bộ bài theo bậc MetaTFT, sửa 4 lỗi máy quét, cảnh báo ôm vàng
- Người chơi: "Sửa đi, và bỏ các bài yếu, thêm vào tool của mình full bài mạnh" rồi "Chơi bài hạng S thôi, ít bài S quá thì lấy thêm A".
- **Nguồn (tải 14/12, 19.1c, 3 ngày, Bạch Kim+):** MetaTFT `api-hc.metatft.com/tft-comps-api` + `data.metatft.com/lookups/TFTSet19_latest_en_us.json`; TFTAcademy `tftacademy.com/api/tierlist/comps?set=19`. Người chơi ở Bạc nên số có thể lệch.
- **MetaTFT chỉ có 4 bài bậc S:** Ashe reroll 4.13 · Jhin (Classical Thresh) 4.20 · Kayle (Swiftstriker Kayle) 4.20 · Bodyguard Jax. **Bỏ qua Jax** vì người chơi chê Vệ Sĩ Reroll chán (chưa hỏi lại; có thể mời thêm). Bậc A lấy thêm: Vayne Dũng Sĩ 4.36 · Morde 4.39 (cụm 430025; lúc đầu AI nói "không thấy trên MetaTFT" là sai) · Smeech (Jazz Jinx) 4.42. Bậc A chưa thêm: Kobuko reroll 4.36, K/DA Ahri 4.37, Zac Graves Fast 8 (4.48). **TFTAcademy không xếp bài nào bậc S** (mấy bài này đều bậc A ở đó).
- **Bỏ:** `vn` Vayne 7 Rock (D · 5.08), `zc` Zac Beach Pop (D · 5.48).
- **`ah` — Ashe Reroll (Ashe · Lulu), `kieu:"reroll"`:** lên 4 ở 2-1, 5 tự lên ở 3-1 (không mua XP), 6 ở 3-2 rồi roll phần vàng trên 50v tới khi Ashe · Annie · Lulu 3★, sau đó 7 ở 5-1, 8 ở 5-6. Chuỗi mở khóa: `Kobuko` (Ziggs 2★ cầm 1 đồ) → `Lulu` (bật Hyperpop = Ziggs + Kobuko, tung chiêu 10 lần) ; `Ashe` (1 tướng Beach Pop cầm 2 đồ, Renekton cầm hộ) ; `Zac` (Cấp 7, 5 Beach Pop / Dũng Sĩ khác nhau). MetaTFT: dừng Cấp 7 TB 5.27, tới Cấp 8 TB 3.38. **Độ khó Trung bình** (MetaTFT + TFTAcademy); AI từng nói "dễ" là sai.
- **`jv` — Vayne Dũng Sĩ (Vayne · Graves), `kieu:"chuan"`:** mốc như bài thường, xả ~50v ở Cấp 8 (4-2) tìm Vayne · Zac · Graves 2★, **phải lên Cấp 9** (dừng Cấp 8 TB 6.17, tới Cấp 9 TB 3.75). Mở khóa: `Samira` (2 đồ trên tướng Cổ Điển / Renegade / Xạ Thuật), `Vayne` (Cấp 7, 5 mức sao Rock / Xạ Thuật), `Zac`, `Pyke` (85 vàng cuối giao tranh).
- `jh`, `ky`: cách chơi giữ nguyên (đã khớp bản "Fast 8" bậc S của MetaTFT), chỉ đổi chữ "Fast 9" thành "Xả ở Cấp 8 rồi lên 9".
- **AI tự đặt, guide không ghi:** ô Aatrox `[1,5]` và ô nhạc cụ trên bàn `jv`; ô Taliyah `[3,2]` ở Cấp 9 của `ah`; `HOLD` (Taric cầm hộ Zac, Gnar cầm hộ Vayne, Renekton cầm hộ Ashe, Ziggs cầm hộ Lulu); `TIPTOC` Beach Pop `n` 2 → 3. Bàn cờ có thêm vật triệu hồi `"Nhạc cụ"` trong `SUMMON` (ảnh `tft19_maracas`). `GIUMANH` giờ để trống.
- **Máy quét (chi tiết ở README mục F):** đọc hạng trận Đấu Thường (`HANG_T_*`); `tach_tran()` mở thư mục mới khi vòng về 1-x; khung đỏ `om_vang`; thôi nhắc lên Cấp 7+ khi thiếu hơn 12v; `roll_mau_thap` cho bài thường; dòng `chon_do` hết ghi lặp. Dòng `nhac` có thêm trường `loai`.
- **Đã thử:** trang (`?nolive=1`) không lỗi console, đủ 6 bài × 8 cấp, phím 1–6, bề rộng điện thoại, dữ liệu giả vòng / cấp / vàng cho `ah` và `jv`; máy quét chạy trên ảnh trận 13/12 với dữ liệu 2 bài mới (bài reroll hiện "đừng đổi shop" dưới 50v, `om_vang` hiện đúng đoạn 4-5 → 5-1). **Chưa thử trong trận thật.** Máy này không có `node`, kiểm tra JS phải qua trình duyệt.
- Đã sửa tên 2 món trong `UB` cho khớp `ITALL` (đồ có sẵn từ trước, hiện sai tên): `da_crownguard` = Vương Miện Hoàng Gia, `da_strikersflail` = Chùy Đoản Côn.

## 4i. 15/12/2026: bài Jhin, Cấp 8 có 2 kiểu xếp (chưa mở / đã mở Vladimir)
- Người chơi: "hình như team cổ điển cách xếp bài trước khi hoàn thành nhiệm vụ vladimir và sau khác nhau á".
- **Điều kiện mở Vladimir (dữ liệu game):** Cấp 8, "Only 1 champion in the 2 front rows". Tool cũ vẽ Cấp 8 có sẵn Vladimir trong lúc dặn "chỉ Thresh ở 2 hàng đầu để mở Vladimir" (sai: lúc đó chưa có Vladimir, Renata còn đứng).
- **Sau khi mở thì sao (đã tra 15/12):** TFTAcademy (bàn cuối "Jazz Jhin") và ảnh guide Blitz đều vẽ Thresh một mình hàng 1 kể cả khi đã có Vladimir; TFTAcademy ghi "Positioning in this way will naturally unlock Vlad but you can move up units if needed". MetaTFT (bàn cuối trận, Bạch Kim+, ~98% bàn đã có Vladimir): Thresh 99% hàng 1; đứng hàng 1 cùng Thresh: K'Sante 44% · Nasus 41% · Galio 24%; Vladimir 84% hàng 3, 16% hàng 2. Không có số liệu kiểu nào thắng nhiều hơn. Trận top 1 của người chơi (13/12) vẫn giữ Thresh một mình sau khi mua Vladimir.
- **Sửa:** `HEX.jh[5]` thêm `pre` (chưa mở: Thresh một mình, K'Sante · Nasus · Galio hàng 3, Jhin · Mel · Renata · Lucian hàng cuối); `u` (đã mở) giữ kiểu guide, lời nhắc ghi "hết bắt buộc, cần thì kéo K'Sante · Nasus lên hàng 1". `tree.js`: `hexOf()` + `HEXV` + 2 thẻ "🔒 Chưa mở / ✓ Đã mở" (chấm xanh = kiểu đang áp dụng, tự đổi khi tick Vladimir hoặc tick nhiệm vụ `vljh`). Phần chia đồ (`doChoAi`) luôn tính theo kiểu đang áp dụng. Ô Renata trong bàn "chưa mở" là AI đặt (hàng cuối, cạnh Mel).
- **Đã vẽ thêm (người chơi: "Có, vẽ thêm"):** thẻ thứ 3 "⬆ Lên hàng 1" ở Cấp 8 (`HEX.jh[5].alt`, nhớ lựa chọn ở `EARLY.hxa`), chỉ dùng sau khi đã mở Vladimir.

## 4j. 15/12/2026: 2 bài CÓ ĐIỀU KIỆN để săn Top 1 (`gf` Xayah Cổ Phong, `io` Ionic Spark)
- Người chơi: "Bài mà mình muốn là bài kiểu dễ top 1 nếu đủ điều kiện ấy (nhiều vàng hoặc điều kiện gì đó) … kiểu dễ ra 4,5 vàng 3 sao. Nếu bạn nghĩ ra nhiều bài có thể tự thêm vào nhé", và dặn kiểm tra lại tướng / lõi / đồ ở thời điểm hiện tại.
- **Đây KHÔNG phải bài AI tự nghĩ ra từ đầu:** là 2 cụm bài có thật (TFTAcademy "BEAST Gu Feng", "Ionic Spark"), AI chọn vì tỉ lệ về nhất cao khi đủ điều kiện, rồi ghép cách đi theo điều kiện.
- **Số liệu (tải 15/12, MetaTFT 19.1c, 3 ngày; Sắt–Vàng / Bạch Kim+):** `gf` (cụm 430022) TB 4.35 · nhất 19.0% / 4.66 · 15.8%. `io` (430028) TB 4.22 · nhất 13.1% / 4.48 · 12.8%. So sánh ở Sắt–Vàng: Vayne Dũng Sĩ 4.16 · 13.0%, Ashe 3.96 · 12.8%. Nghĩa là `gf` về nhất nhiều hơn nhưng trung bình kém hơn.
- **`gf`:** Xayah trên sân để mở Wukong (đồng minh gây 25.000 sát thương), Janna (25 vàng lợi tức), Lee Sin (40 sát thương lên người chơi); Alune (Cấp 7, 4 tướng Heartsteel / Phi Thường). Đủ 4 Cổ Phong được chọn 1 trong 2 Cuộn: **Quái Thú** (XP, đường lên Cấp 11; thua 2 trận người chơi liên tiếp = bị loại) hoặc **Thỉnh Nguyện** (TB 3.27, an toàn). Dừng Cấp 8 TB 6.61 · 9: 4.35 · 10: 2.14 · 11: 1.00 (99,7% nhất).
- **`io`:** 7 Ionic Spark từ Cấp 7 (cần Jinx), cứ 2 trận người chơi được vàng + 1 vật phẩm (có Encore nhân bản tướng). **10 Ionic Spark chỉ có tác dụng khi có lõi Nhạc Hội Muôn Màu + đủ chữ ký (10 vòng giữ 7 Ionic Spark)**: 93% về nhất. Không có lõi đó thì xếp 10 con không chắc kích mốc 10 (lúc đầu AI nói nhầm là cứ 10 con là 93%).
- **Tướng 4–5v 3★:** chỉ khoảng 3/100 ván. Không có bài nào "dễ" ra; tool ghi là đích khi dư vàng, không phải bắt buộc.
- **AI tự đặt (guide không ghi):** bàn cờ Cấp 3–7 (tướng theo bàn đầu trận MetaTFT, ô đứng do AI), ô con thứ 10, bàn 10 Ionic, các mốc trong `SANTOP` (máu 60, 2 mảnh đồ, 2 con 2★), `HOLD`, lời dặn chọn Cuộn nào.
- **Sửa kèm:** (1) bài Ashe tới 2★ là ngừng khoanh dù cần 3★ → giờ khoanh tiếp "↑ LÊN 3★" (`need3`, `aug.sao3`, `HAVE` có mức 3, bấm lần 3 = 3★); (2) lõi Hành Trình Bất Tử gán sai tộc Heartsteel (đúng: Cổ Phong), Lưu Danh Nhà Hát gán sai True Damage (đúng: Cổ Điển); (3) dòng "Tìm: …" lúc roll xếp chủ lực trước (`timRoll`, `aug.tim`), trước đây theo thứ tự bàn cờ nên ghi K'Sante trước Jhin / Xayah; (4) dòng "Chưa rõ thì nghiêng Morde" → bài ưu tiên số 1; (5) thêm tộc cho Amumu.
- **Nguồn tra lại được:** `api-hc.metatft.com/tft-comps-api` (cụm bài), `data.metatft.com/lookups/TFTSet19_latest_en_us.json` (tướng, điều kiện mở khóa), `tftacademy.com` (guide `set-19-gu-feng`, `set-19-ionic-spark`). MetaTFT không có số liệu theo lõi, đừng ghi hạng trung bình của lõi. mobalytics / blitz.gg chặn tải tự động.
- **Đã thử:** trang (`?nolive=1`) không lỗi console, 8 bài × 8 cấp khớp bàn cờ, phím 1–8, điều kiện đủ / thiếu / quá muộn, bề rộng điện thoại; chấm lõi 8 bài; máy quét trên ảnh trận 13/12. **Chưa thử trong trận thật.** Khi chạy bản sao `quet.py` ở thư mục khác phải trỏ lại `quet.TESS`, không thì không đọc được cấp / vàng.

## 4k. 16/12/2026: 2 bài có điều kiện "tự chế" (`il` Illaoi Máy In Tiền, `bn` Ban Nhạc Gọi Baron)
- Người chơi: thích **tự chế** hơn ("mùa mới nên nhiều bài có thể chế lắm"), lấy ví dụ trên TikTok "illaoi 3 sao kiếm tiền, kathus lõi mũ phù thủy". Đồng ý thêm cả 2 bài ("Có, thêm cả 2"). Bài Karthus lõi Mũ Tử Thần **chưa thêm** (người chơi chưa bảo).
- **Nói thật về nguồn:** `il` KHÔNG hoàn toàn tự chế: là cụm có thật (MetaTFT 430032 "Illbeats Draven", TB 4.46 Bạch Kim+; TFTAcademy "Draven Kai'Sa" bậc B), AI đặt điều kiện chơi + cách ôm vàng cho Illaoi. `bn` mới là **tự chế thật**: MetaTFT không có cụm riêng (gần nhất 430011 "Malzahar lvl 7 reroll or 9 push for Baron", TB 4.66; TFTAcademy "Malzahar Prodigy" bậc B); bàn Cấp 6–10 + chỗ đứng do AI ghép. Cả 2 bài **chưa ai thử trong trận thật**.
- **Số liệu rank thấp (Sắt–Vàng, MetaTFT 3 ngày, đội cuối):** `il`: Draven + Kai'Sa 3★ Cấp 7 TB 3.80 · Cấp 8 TB 2.11, nhất 38% · Cấp 9 TB 1.57, nhất 57%; cả hai mới 2★ ở Cấp 8 TB 4.61. `bn`: Malzahar + Syndra 3★ Cấp 7 TB 4.42 · + Baron Cấp 8 TB 2.20, nhất 34% (225 ván) · Cấp 9 TB 1.58, nhất 58% (177 ván) · không Baron Cấp 8 TB 2.81. Đây là số của **ván đã đạt** 3★, không phải xác suất đạt được.
- **Illaoi (tiếng Việt: "Tiền Bản Quyền Bom Tấn"):** tung chiêu trong trận với người chơi được Danh Vọng theo vàng đang giữ (+1 mỗi 10v, tối đa 70v); đủ thì thành "Đĩa Bạch Kim": thêm Chống Chịu và mỗi lần tung chiêu ra vàng. Vì vậy bài `il` ôm 50–70v ở Cấp 6 rồi chỉ roll phần trên 50v ở Cấp 7. Bàn Phối Nhạc (2 Illbeats): giai đoạn 2–3 dồn vào VÀNG, từ 4-1 chuyển MÁU cho Braum (guide MetaTFT). Vayne mở bằng Draven 2★ + Kai'Sa 2★ + Olaf 2★ (`vyil`).
- **Baron:** 5 **nhạc cụ Baron** là đơn vị trong shop (tên tiếng Việt lấy từ dữ liệu MetaTFT: Trống 1v · Phong Cầm 2v · Cello 3v · Trumpet 4v · Sứ Giả Khe Nứt 5v), nằm ghế, không ra sân. Có đủ 5 cùng lúc + Malzahar mạnh nhất gây 60.000 sát thương → mở Baron 7v, **chiếm 2 ô đội hình** (`O2` / `soO` trong `tree.js`). Khác với "nhạc cụ Beach Pop" (triệu hồi trên bàn cờ). Zac (Cấp 7) mở bằng 5 Beach Pop / Dũng Sĩ khác nhau → Annie đứng thay khi chưa mở (`zcbn`).
- **Code mới:** `AB[k].rrCap` = cấp reroll (mặc định 6). `items.js` (`capMoc` dk, `cham`), `live.js` (`augPickTheoCap`, `aug.rr_o` = ô cao nhất còn nhắc "đừng đổi shop"), `quet.py` (luật 1c đọc `rr_o`). `NHACCU` + `nhacCan()` (data-comps.js): từ Cấp 6 khi Baron chưa mở, gửi `aug.nhac` + thêm vào `wanted` / `roster` / `costs` → máy quét khoanh "♪ NHẠC CỤ BARON"; mua rồi ghi `EARLY.nc` để thôi khoanh.
- **AI tự đặt:** điều kiện `SANTOP` (Illaoi 2★ trước 3-2, Draven / Kai'Sa, máu 60; Malzahar, Syndra, 1 Gậy, máu 60), bàn `bn` Cấp 6–10, ô con thứ 9–10 của `il`, Ấn Beach Pop cho Braum / Ekko, số vàng roll ở Cấp 8–9 (= số lần đổi shop TB của cụm × 2v).
- **Đã thử:** trang (`?nolive=1`) không lỗi console, 10 bài × 8 cấp khớp bàn cờ / số ô (Baron 2 ô), 2 kiểu xếp chưa mở Zac / Baron, phím 9, `capMoc` (Cấp 8+ có điều kiện), `rollPlan`, gói gửi máy quét (`rr_o` 4, `nhac`), Ashe vẫn `rr_o` 3, bề rộng điện thoại; máy quét bản sao trên ảnh trận 13/12: Cấp 7 dưới 50v bài `il` / `bn` nhắc "đừng đổi shop", Jhin không. **Chưa thử:** đọc chữ thẻ nhạc cụ thật trong shop (chưa có ảnh nào), tự ghi "đã mua nhạc cụ".

## 4l. 16/12/2026 tối: xem 2 trận (Baron hạng 8, Vayne hạng 3) → mở Pyke, cảnh báo bài 🎲, chủ lực chưa 2★
- **Trận `anh/2026-12-16_0126`** (Ban Nhạc Gọi Baron, hạng 8, chết 4-7 ở Cấp 7): chọn bài từ 1-2 khi chưa có Malzahar / Syndra; 3-2 Cấp 6 roll 31 → 1v dù tool nhắc "đừng đổi shop"; cả trận không lúc nào quá 26v, thua liên tục từ 2-3. Lỗi tool: đã chọn bài 🎲 là không còn báo thiếu điều kiện. Bài `bn` mới chơi 1 trận, chưa chứng minh được mạnh.
- **Trận `anh/2026-12-16_0155`** (Vayne Dũng Sĩ, hạng 3, Cấp 9): bị 1 nhà tranh Vayne (Vayne 1★ tới hết giai đoạn 5). Người chơi ôm 59 → 97v từ 4-3 tới 4-6 để **mở Pyke** (đúng guide: từ Cấp 7, hết 1 vòng giao tranh còn ≥ 85v) mà tool vẫn nhắc đỏ "LÊN CẤP 8 NGAY · ĐỪNG ôm vàng". AI xem trận lúc đầu cũng chê nhầm chỗ này; người chơi sửa lại ("Chỗ này cần để mở pyke").
- Người chơi hỏi tướng mở khóa có khó roll hơn không. Số đếm shop Cấp 8–9 trận này (Zac 3, Vayne 2, trung bình ~4 mỗi tướng 4v; Mel / Yorick / Yone không phải mở khóa cũng chỉ 2) chưa cho thấy vậy. 1 trận quá ít, chưa có nguồn chắc chắn về luật ra tướng mở khóa.
- **Sửa:**
  1. **Ôm vàng mở Pyke** (`quet.py` mục 1b3 + 1d, `items.js` `choPyke`): bài `jv`, Cấp 7, Pyke chưa mở (`aug.pyke`), máu > 50, chưa quá 4-7 → khung vàng `om_pyke` ở nút Mua XP "ÔM VÀNG MỞ PYKE x/85v" / "ĐỦ 85v: GIỮ NGUYÊN" thay cho khung lên Cấp 8. Máy quét tự nhận ra đã mở (sang vòng mới, số nhỏ hơn trong 2 lần đọc vàng cuối của vòng trước ≥ 85 ở Cấp ≥ 7) → `mo_khoa` gửi trang, trang tự tick ô `pkjv`, log có dòng `mo_khoa`; khung Mua XP ghi "ĐÃ MỞ PYKE → LÊN CẤP 8". Mốc máu 50 và 4-7 do AI đặt.
  2. **Cảnh báo bài 🎲 chưa đủ điều kiện** (`drawer.js` `santopThieu` / `santopCanhBaoHtml`): đang theo bài 🎲 (không phải chốt bằng lõi mở bài của nó), tới Cấp 6, còn thiếu ô nào → khung đỏ "⚠ 🎲 CHƯA ĐỦ" + hình ô thiếu → nút bài thường đang nghiêng nhất. Hiện ở `Bảng theo dõi` và ô `Nên đi`.
  3. **Chủ lực chưa 2★ + máu < 50 ở mốc Cấp 9** (`items.js` `chuMot`, `aug.chu_1`, `quet.py`): không nhắc lên 9, khung đỏ `roll_chu_1` ở nút Đổi lại "MÁU n: Vayne chưa 2★ / CHƯA lên 9 · ROLL nâng 2★". Bài reroll và chủ lực 5v không tính. Mốc 50 do AI đặt.
  4. Lỗi cũ: `pushSync` chỉ gửi lại máy quét khi tướng / đồ / lõi đổi → tick ô mở khóa hay mua nhạc cụ Baron không tới máy quét. Giờ tính cả `DONE` và `EARLY.nc`.
- **Đã thử:** trang `?nolive=1` không lỗi console (cảnh báo 🎲 hiện / ẩn đúng, bấm nút đổi sang Jhin; lời khuyên Pyke ở 62v / 92v / máu 45 / đã mở; chủ lực chưa 2★ máu 43; mua nhạc cụ làm `aug.nhac` bớt 1). Máy quét bản sao trên ảnh trận Vayne 16/12: 4-2 → 4-5 "ÔM VÀNG MỞ PYKE 46…79/85v", 4-6 "ĐỦ 85v", 4-7 nhận ra mở Pyke → "ĐÃ MỞ PYKE → LÊN CẤP 8"; 5-5 máu 43 → "CHƯA lên 9"; ép máu 45 thì bỏ Pyke, nhắc lên 8 như cũ; máu 55 ở 5-5 vẫn nhắc lên 9. **Chưa thử trong trận thật.**

## 4m. 17/12/2026: Patch 19.2, sửa đếm shop, chốt bài công bằng hơn, giữ máu + mua ai trước
- **Bậc MetaTFT 19.2 (3 ngày, Bạch Kim+; trong ngoặc là Sắt–Vàng):** S: `ah` 4.10 (3.95). A: `il` 4.26 (4.02) · `ky` 4.30 (4.20) · `jv` 4.30 (4.20) · `mk` bản mới 4.31 (4.01) · `jh` 4.33 (4.06, tụt từ S) · `bn` ≈ 4.35 (cụm gần nhất) · `io` 4.40 (4.20) · `sm` 4.40 (4.17) · `gf` 4.49 (4.28). Cả 10 bài còn trong danh sách S / A nên không bỏ bài nào. Bậc S chưa có trong tool: Vệ Sĩ Jax (người chơi chê chán), **Ngoại Đạo Qiyana** (reroll Cấp 6, TB 4.17, Sắt–Vàng 4.06; mới đề xuất, chưa thêm).
- **`mk` đổi bàn (cụm 431001):** Cấp 7 Olaf · Gnar · Karthus · Viego · Kayle · Yorick · Mordekaiser (TB 3.76); Cấp 8 bỏ Gnar, thêm Garen · Mel (xả ~30v, Yorick 2★ trước); Cấp 9 thêm Nidalee (TB 3.43; không có thì Rell 3.76); Cấp 10 Rell / Rakan. Bàn cũ (Locke · Swain) TB 4.52, rớt khỏi danh sách. `CARRY.mk` = Mordekaiser. Số TB trong ghi chú các bài khác vẫn là của 19.1c.
- **Người chơi nghi "tướng ra nhiều ở shop bị đếm sai": ĐÚNG.** Kéo tướng → bảng "Bán được n vàng" che shop → tool tưởng 5 ô đã mua → thả ra đếm lại. Trận 14/12 đếm 360 lượt, thật 167, có cả "mua" ảo. Sửa ở `quet.py` (`bi_che`, `slot_is_empty`, `dem_moi`), chạy lại ảnh kéo tướng: hết đếm lặp.
- **Người chơi hỏi "có chốt mấy bài dễ quá sớm không": ĐÚNG.** 2.000 trận giả, cách cũ: `jv` 38% · `sm` 21 · `ah` 20 · `ky` 11 · `jh` 6 · `mk` 4, chốt luôn ở 2-3. Cách mới (800 trận giả): `sm` 26 · `jh` 25 · `ky` 22 · `ah` 12 · `jv` 9 · `mk` 6 (chưa tính lõi Pentakill, có lõi thì chốt Morde thẳng), đa số chốt ở 3-2. Người mua tướng ngẫu nhiên: 4–27%. Trận giả do AI dựng, chưa phải trận thật.
- **`early.js` mới:** đội giữ máu theo tỉ lệ thắng thật ở Cấp 4–5, điểm mua từng tướng, "ƯU TIÊN 1, 2, 3" trên thẻ shop khi ít vàng. README mục B3.
- **Lỗi nhỏ đã sửa:** bỏ tick mở khóa (Pyke) bị tick lại; đọc được Cấp 11; gõ tên lõi bị xóa giữa chừng; nút "Xóa đồ & tướng" làm mất lõi mà còn đồ ghép; trang khuyên "chưa lên 9" dù đủ vàng (khác máy quét); tick đồ không làm mới hộp bên phải.
- **Đã thử:** trang `?nolive=1` 10 bài × 8 cấp không lỗi, máy quét chạy lại ảnh trận 14/12. **Chưa thử trong trận thật.**

## 4n. 17/12/2026 tối: cách mở khóa bằng hình + 2 kiểu xếp "Chưa mở" / "Đã mở"
- Người chơi: "1 đống tướng cần mở khóa mà đang không có hướng dẫn, chưa mở khóa phải chỉ cách xếp khi chưa mở, mở rồi thì lại 1 cách xếp khác chứ". **Đúng:** nhiệm vụ mở khóa hết hạn theo ô cấp (trận Ashe tối 17/12: lên Cấp 6 chưa có Lulu thì tool thôi nhắc, bàn cờ cũng không có Kobuko), và chỉ 4 bàn cờ có kiểu "chưa mở".
- **Sửa:** file mới `html/app/unlock.js` (`MOKHOA` cách mở, `THAY` / `THEM` / `CHO` đội đứng thay, `banChuaMo`, `moKhoaHtml`, `kiemMoKhoa`, `kiemBai`); `hexOf` trong `tree.js` tự đổi tướng khóa thành người đứng thay; nhiệm vụ nhắc tới khi mở được (`conCanMo`); thấy tướng ở shop thì tự đánh dấu đã mở. Dòng chữ nhiệm vụ cũ trong thẻ cấp đã bỏ, thay bằng hình dưới bàn cờ.
- **Đối chiếu dữ liệu game 19.2** (MetaTFT `units[].unlock`): điều kiện trong tool đúng hết, chỉ **sót Rakan 7v** (từ Cấp 8: thắng 4 trận liền hoặc thua 3 trận liền). Đã thêm.
- **AI tự chọn:** ai đứng thay và ô đứng (guide chỉ vẽ đội đã mở). Luật chọn: đủ điều kiện mở khóa → tướng đã có → thứ tự ghi trong `THAY`.
- Smeech cần 9 tộc / hệ: Heartsteel và R&B tính từ 1 tướng. Khi còn khóa cả Smeech lẫn Vladimir / Thresh / Kayle / Jinx thì chưa đủ 9, phải mở con kia trước.
- Người chơi dặn thêm: ghi README để lần sau có đội hình mới thì nhớ làm đủ phần này **và lõi phù hợp đội hình** → README mục A2, A3 và hàm `kiemBai("mã")`.
- **Đã thử:** trang `?nolive=1`, `kiemBai()` không thiếu gì, 320 lượt (10 bài × 8 cấp × 4 tình huống) không lỗi, không bảo bán người đứng thay; giả máy quét thấy Lulu ở shop thì tự đánh dấu; màn hình điện thoại. **Chưa thử trong trận thật.**

## 4o. 17/12/2026 tối: xem trận Smeech Session, HẠNG 2 (`anh/2026-12-17_2203`, từ 22:25; phần trước đó là trận Ashe hạng 6)
- **Mạch trận:** 2-1 tới 3-1 thua 5 vòng (100 → 66), Annie 3★ ở 3-2 rồi thắng 7 vòng liền. 4-1 đang 29v ở Cấp 7 thì đổi shop 6 lần trong 11 giây còn 1v, nên Cấp 8 trễ tới 5-1 (mốc 4-2; ước tính giữ vàng thì lên được ở 4-5). Không bao giờ tới Cấp 9 nên không có Smeech. Chung kết: 8 tướng (đủ 2★, Annie 3★) thua người Cấp 10.
- **Đã sửa (trang):** `getWantedUnits` trong `live.js` không khoanh con chỉ vào đội từ Cấp 10 khi chưa tới Cấp 9 (trận này khoanh Yone + Bard lúc Cấp 7, kẹt 17v trên ghế).
- **5 lỗi máy quét, ĐÃ SỬA rạng sáng 18/12/2026** (chạy lại 2548 ảnh cũ: mọi số máu đọc được trước đây giữ nguyên, đọc thêm 60 ảnh; hạng đọc thêm 9 ảnh, đúng cả 9). Chưa thử trong trận thật:
  1. **Hạng cuối trận** (`read_hang`): từ 19.2 màn hình Xếp hạng dùng hàng cách 100.7 như Đấu Thường nhưng thanh ngắn. Luật mới: đúng 1 hàng 60–95, các hàng khác -30 tới 28. Nút CHƠI LẠI nới mốc xanh lá 90 → 80.
  2. **Máu** (`find_my_frame`, `_co_dau_tru`): tìm hàng của mình bằng khung vàng 6 cạnh, không bằng vòng vàng quanh ảnh (còn 7 máu thì vòng chỉ còn 1 mẩu). Ô đang hiện "-19" (có dấu trừ) thì bỏ.
  3. **Tách trận** (`chup.py`): bấm "Ván mới" lúc đang từ giai đoạn 2 thì đặt cờ `cho_tach`, vòng về 1-x là mở thư mục mới.
  4. **Đếm mua** (`step`): 2–3 ô trống cùng lúc, hoặc mua xong đổi shop ngay, thì xét vàng giảm đủ tiền (+ 2v đổi shop) mới nhận.
  5. **KHÔNG roll** (mục 1e): Cấp 6, 7 khoanh xám sẵn "KHÔNG roll · để dành lên Cấp n" trước khi bấm (log `nhac` loại `giu_vang`); bấm rồi thì khung cam như cũ.
- **Vì sao Annie 3★ không có đồ:** tool giao đồ đỡ đòn của Shyvana cho Elise cầm hộ (guide ghi ở `HOLD`: Elise sẽ bán nên đồ tự về kho). Về lâu dài vẫn đúng: cụm Smeech trên MetaTFT (431014) Annie 0 món TB 4.45, đủ 3 món TB 4.56; Shyvana 0 món TB 5.75, đủ 3 món TB 4.30. Nhưng trận này có 4 Nam Châm từ 3-5 mà Shyvana tới khoảng 5-1 mới có → đáng ra để Annie 3★ cầm rồi hút về. Đã sửa: `xepHo` (`tracker.js`) có Nam Châm thì chọn người khỏe nhất cùng vai, không có thì chọn người sẽ bán.
- **Đi chợ (người dùng hỏi "ưu tiên tướng hay trang bị"):** thêm `diCho` (`items.js`) + bảng chữ trong game (`chu_di_cho` ở `quet.py`, log `nhac` loại `di_cho`). Đồ trước, tướng sau; chỉ lấy tướng trước khi đồ chính đã đủ và con đó là chủ lực chưa có / thiếu 1 bản lên sao. Thứ tự này do AI đặt, thứ tự mảnh lấy từ `IR` (guide).
- Găng Đạo Tặc: chỉ gợi ý cho tướng phụ đang tay không (trước đây có lúc xếp 1 tướng 4–5 món).

## 4p. 18/12/2026: xem trận Ashe Reroll, HẠNG 4 (`anh/2026-12-18_0041`)
- Trận này **vẫn chạy máy quét bản cũ** (TFT Coach mở lại lúc 01:17, sau trận): không có bảng đi chợ trong game, không có dòng `ket_thuc`. Trang thì bản mới từ 01:00.
- **Mạch trận:** vàng tốt, chạm 51v ở 3-5, máu 83 tới 3-7. Ở 3-6 đổi shop 21 lần trong 35 giây, 65v → 0v (khung ghi "ROLL tới còn 50v", xuống dưới 50 thì "CHƯA ĐỦ 50v, đừng đổi shop"). Mất khoảng 20v lãi từ 3-7 tới 4-6, tức khoảng 10 lần đổi shop. Thua 4-1, 4-2, 4-3, 4-6 (83 → 38). Lulu 3★ ở 5-1, Annie 3★ ở 5-2, **Ashe dừng ở 8/9 bản**. Cả trận khoảng 10 shop mới ra 1 Ashe. Lên Cấp 7 ở 5-3 lúc Ashe mới 7/9 (guide: đủ 3★ mới lên).
- **2 lỗi chia đồ của trang, ĐÃ SỬA 18/12 (bản trang `top1_19_ghepdo`):**
  1. Giữ mảnh quá lâu: từ 4-2 tới 4-6 có Gậy + 3 Nước Mắt + Áo Choàng mà trang không bảo ghép gì (giữ Gậy chờ Vương Miện của Annie), trong khi Lulu 2★ mới cầm 1 món. Giờ `thoiGiuManh` (`tracker.js`) thôi giữ khi: ôm ≥ 4 mảnh lẻ · giai đoạn 4 mà máu ≤ 75 · từ giai đoạn 5 (mốc do AI đặt, guide không ghi). Chỉ ghép **đồ chuẩn cho tướng đã có, đang trên bàn, còn ô trống**, kể cả món thứ 3 của tướng phụ (Bùa Xanh cho Lulu).
  2. Đồ ánh sáng giờ tính như món gốc: `gocDo(f)` / `soDo(f)` trong `tree.js` (Quyền Trượng Ánh Sáng = đã có Quyền Trượng, giao Lulu). Viết phần mới đếm đồ thì dùng `soDo`, đừng đọc thẳng `BUILT[f]`.
  - Kèm theo: xếp đồ của tướng đã có trước, đồ cầm hộ sau (trước đây hiếm khi 1 tướng bị xếp 4 món); bấm "Đã ghép" cho ai thì món đó ở yên người đó. Thử 15.000 ca ngẫu nhiên trên 10 bài: không lỗi.
