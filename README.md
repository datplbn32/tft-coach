# TFT Coach — Trợ lý Đấu Trường Chân Lý (Tân thủ A→Z & Cao thủ)

- **Cách mở nhanh nhất:** Bấm đúp **`TFT Coach.exe`** (hoặc biểu tượng **TFT Coach** trên Desktop / Start Menu) — tự kiểm tra môi trường, khởi động máy quét và mở giao diện web.
- **Cài đặt / Gỡ cài đặt trên Windows:** Chạy file cài đặt **`TFT-Coach-Setup-v2.3.0.exe`** (tải ở mục Releases trên GitHub) để cài 1 chạm có icon & gỡ sạch trong Windows Settings.
- **Overlay nổi trên điện thoại (iOS & Android):**
  - **iOS (iPhone/iPad) & Android (không cần cài app):** Mở web trên Safari/Chrome → bấm nút **`📺 Nổi`** để bật cửa sổ nổi Picture-in-Picture (PiP) đè trực tiếp lên TFT Mobile.
  - **Android (Bong bóng nổi & Xuyên chạm thật):** Tải file **`TFT-Coach-Android.apk`** (ở GitHub Releases / Actions) cài lên máy Android của bạn → cấp quyền *Hiển thị trên ứng dụng khác* → chạm bong bóng để mở full TFT Coach hoặc bật **👻 Mờ xuyên chạm** ngay trong game!
- **Đồng bộ bài tự chế qua Google Drive:** Mở `➕ Bài của tôi` → `☁ Đồng bộ Drive` (dùng file `dong_bo_drive.gs` chạy trong chính Drive của bạn, đăng nhập nhanh bằng Mã đăng nhập + Mật khẩu).
- `html/Cây lên cấp TFT.html`: giao diện chính, code và dữ liệu nằm trong `html/app/`.
- `chup.bat` / `TFT Coach.exe`: chụp màn hình khi chơi & quét trực tiếp shop / lõi / chọn đồ / vàng / máu / vòng / cấp.
  - Tự chụp mỗi 15 giây khi TFT đang ở trước màn hình.
  - `Ctrl+Alt+S`: chụp ngay lúc muốn hỏi (ảnh có đuôi `_HOI`).
  - `Ctrl+Alt+O`: tắt/bật khung khoanh. `Ctrl+Alt+Q`: tắt TFT Coach.
  - Ảnh nằm ở `anh/<ngày_giờ>/`, mỗi trận một thư mục.

Cài thủ công trên máy khác: Python 3.12+ và `python -m pip install pillow numpy` (hoặc để `TFT Coach.exe` tự cài).

## Tool làm được gì (tóm tắt)

- **Ô tìm kiếm 🔍 (19/12/2026):** 3 chỗ nhập có ô tìm: `Bắt đầu trận` (mảnh đồ, tộc, tướng), phần tướng của `Bảng theo dõi` (kể cả tướng ngoài bài), `Bảng đồ`. Gõ không dấu cũng được, Enter = bấm ô đầu tiên còn khớp, Esc = xóa. **Ô "🔍 Tìm nhanh" trên thanh trên cùng (19/12/2026 khuya)** tìm trong cả 3 chỗ đó mà không phải cuộn: kết quả hiện ngay dưới ô, bấm kết quả = bấm ô gốc (bấm lần 2 = 2★), Enter = bấm kết quả đầu rồi xóa chữ; tên hiện trong kết quả lấy từ `data-hien` (không có thì `data-ten`). Lưới nhập mới muốn có tìm kiếm: `timHtml(id, gợi ý)` + `data-timbox="id"` trên khối + `data-ten="tên"` trên từng ô (`html/app/tree.js`).
- **Chốt bài khi đủ dữ kiện:** hộp `Bắt đầu trận` hiện dòng "Dữ kiện chốt bài" (lõi 2-1, tướng, mảnh đồ, tộc / Ấn, tướng shop hay ra). Chưa đủ thì tool chỉ nói "nghiêng về", chưa bảo chốt.
  - **Từ 17/12/2026:** đủ dữ kiện (gồm cả qua vòng đi chợ 2-4) **và** có 1 bài hơn hẳn (`HON_HAN`) mới bảo chốt; hạn chót vòng 3-2. Điểm từng bài (`wtpEval` trong `drawer.js`) so với **mức trúng tình cờ** của số tướng / mảnh đồ đang cầm, để bài có nhiều tướng mở bài rẻ không lấn bài khác. Trọng số do AI đặt. Thử lại bằng trận giả: xem PROJECT_MEMORY mục 4m.
- **Shop hay ra:** `chup.py` đếm số lượt mỗi tướng hiện ở shop (`seen`). Tướng phải mở khóa thì bỏ lượt hiện đầu tiên.
- **Đội giữ máu tạm:** qua 2-1 chưa chốt được thì tool xếp một đội tạm từ tướng đang có + shop hay ra; chốt xong thì hiện "Bắt đầu xoay" (giữ ai, bán dần ai).
- **Mua ai trước khi ít vàng (17/12/2026):** trang tính điểm mua từng tướng (`html/app/early.js` → `diemMua`, gửi máy quét ở `aug.diem_mua`), `quet.py` → `uu_tien_mua` chọn nhóm thẻ đáng nhất trong số vàng đang có rồi ghi **ƯU TIÊN 1, 2, 3** ngay trên thẻ shop; thẻ quá tầm vàng thì khung xám "hết vàng". Đủ vàng mua hết thì khoanh như cũ.
- **Bảng 🛡 Giữ máu (17/12/2026):** chưa chốt bài thì đầu Bảng theo dõi là bàn cờ nhỏ (ai đứng trước / sau, ai cầm đồ), hàng 🛒 mua ai trước, hàng 💰 bán được ai (bấm ✕ khi đã bán).
- **➕ Bài của tôi (22/12/2026, `html/app/builder.js` + `custom.js`):** người chơi tự xếp bài bằng cách bấm hình (từ đầu hoặc chép bài có sẵn): tướng, chỗ đứng, sao, đồ, chủ lực, đỡ đòn, Giữ vàng / Roll theo từng cấp, lõi. Lưu xong bài hiện cạnh các bài có sẵn, tool nhắc và khoanh shop như thường. Máy tính và điện thoại dùng chung.
- **Mở khóa tướng (17/12/2026, `html/app/unlock.js`):** cấp nào còn tướng khóa thì bàn cờ có 2 thẻ **🔒 Chưa mở** (người đứng thay viền cam, xếp sao cho đủ điều kiện mở) và **✓ Đã mở** (đúng guide). Dưới bàn cờ là dải hình cách mở từng tướng, ô nào xong thì ✓ xanh, đủ hết thì khung xanh. Thấy tướng đó ở shop là tool tự đánh dấu đã mở. Người đứng thay được khoanh ở shop, được chia đồ, không bị bảo bán.
- **Lõi:** chấm theo lượt (2-1 / 3-2 / 4-2), theo bài, theo lõi đã chọn và số đồ đang có. Số liệu ở `html/app/data-augfit.js` (xem mục "Số liệu lõi").
- **Đồ** (`html/app/items.js`): món nào ghép ngay, mảnh nào giữ, đồ nhặt được gắn cho ai, đồ dùng 1 lần (Máy Sao Chép Tướng Tí Hon / Cỡ Nhỏ / thường, Búa Rèn = đập đồ, Nam Châm Ma Thuật = hút đồ; tên lấy từ bản dịch trong game), mẹo xếp theo tộc (Aatrox của Rock, nhạc cụ của Beach Pop).
- **Vàng và máu:** `quet.py` đọc số vàng (cạnh đồng vàng trên shop) và máu của mình (bảng xếp hạng bên phải) ngay trên màn hình. Nút trạng thái hiện `💰 vàng · ❤ máu`; đầu `Bảng theo dõi` có 1 câu nên làm gì; máu ≤ 40 thì tool bảo ghép hết đồ, không giữ lãi.
- **Xem trên điện thoại:** điện thoại cùng Wi-Fi mở Safari / Chrome, gõ địa chỉ `http://192.168.x.x:18765` hiện trong cửa sổ TFT Coach (và trên nút trạng thái xanh của trang). Lần đầu Windows hỏi tường lửa thì người dùng tự bấm Cho phép (mạng riêng). **Không** gửi file `.html` sang điện thoại: iPhone chỉ hiện chữ.
- **Vòng + cấp (12/12/2026):** `quet.py` đọc vòng đang chơi (thanh trên cùng, ví dụ `3-2`) và cấp của mình (chữ `Cấp n` trên nút Mua XP). Từ đó:
  - trang **tự chuyển sang ô của cấp** vừa lên (người chơi không phải bấm cấp; bấm xem trước ô khác vẫn được, tool chỉ kéo về khi cấp trong game đổi lần nữa);
  - dòng đầu `Bảng theo dõi` ghi **cấp tiếp theo lên ở vòng nào**, "ĐẾN LÚC LÊN CẤP n" khi đã qua mốc, hoặc "lên cấp sớm hơn mốc" (sớm từ 2 vòng trở lên);
  - `quet.py` khoanh xanh nút **Mua XP** khi đã qua mốc mà cấp còn thấp. Cấp 7 trở lên chỉ khoanh khi đã có 50v hoặc máu ≤ 40; bài reroll không giục lên Cấp 7+ (chỉ lên khi đủ 3★). **Hai luật này do AI đặt cho rank thấp, không lấy từ guide**;
  - lượt chọn lõi (2-1 / 3-2 / 4-2) lấy theo vòng đọc được, không còn đoán theo cấp;
  - luật "bài reroll chưa đủ 50v" dùng cấp thật, không phụ thuộc ô người chơi đang bấm.
  - Mốc lên cấp lấy từ chữ đầu dòng của `RT[k][i]` (không có thì `ROWS[i].r`), hàm `capMoc` trong `html/app/items.js`.
- **Bài reroll chưa đủ 50 vàng (12/12/2026):** bài có `AB[k].kieu === "reroll"` (trước là Neeko, đã bỏ 13/12/2026) ở Cấp 5 tới cấp reroll (`AB[k].rrCap`, mặc định 6; cả 3 bài reroll Ashe / Illaoi / Baron đã bỏ 19/12/2026, code vẫn để) mà vàng dưới 50 và máu trên 40 → `Bảng theo dõi` ghi "CHƯA đổi shop, còn thiếu Nv", và `quet.py` khoanh cam nút **Đổi lại** trong game. Lý do: trận 11/12 người chơi đổi shop từ 42v xuống 6v ở 3-2, cả trận không chạm 50v.
- **Máy tính và điện thoại dùng chung dữ liệu (12/12/2026):** mọi trang đang mở gửi trạng thái (bài, cấp, tướng, đồ, lõi…) lên `chup.py` (`POST /state`) và tải về khi trang khác đổi (`/live` có `state_rev`, `state_by`; `GET /state`). Code ở cuối `html/app/live.js` (`stSnap`, `stApply`, `stPush`). Trạng thái chỉ nằm trong bộ nhớ của `chup.py`: đóng TFT Coach thì mỗi máy quay về bản lưu riêng của nó. Riêng việc bảng mở / đóng, nằm trái / phải (`TRK`) là của từng máy.
- **Phần đồ dạng hình (14/12/2026):** người dùng lười đọc chữ, nên phần đồ trong `Bảng theo dõi` chủ yếu là **hình**; chữ giải thích nằm trong `data-tip` và chỉ hiện khi rê chuột (máy tính) hoặc chạm (điện thoại) (`#tipbox`, đoạn đầu `html/app/items.js`). Gồm:
  - **Bảng ghép đồ** kiểu "item cheat sheet" (`bangGhepHtml`): hàng trên = mảnh đang có (bấm để thêm, `−` để bớt), ô = đồ ghép ra; viền vàng = đồ chuẩn của bài, sáng xanh = ghép được ngay, mờ = bài không dùng. Thay ô "Mảnh đồ đang có" cũ.
  - "Ghép đồ ngay" / "Giữ lại" / "Đồ cần ghép tiếp": mảnh + mảnh → đồ → mặt tướng, không còn chữ tên đồ.
  - "Đồ → gắn cho ai" gom theo tướng (mặt tướng ← các món); viền đỏ = sai loại (nên đập), viền đứt = cầm hộ tướng chưa mua. Đồ chống chịu lẻ đi tới **đỡ đòn chính** của bài trước (19/12/2026), trừ khi nó cần ô cho món chuẩn đã có mảnh.
  - "🎁 Quà fan → dùng cho ai" (19/12/2026, `quaFanHtml`): chỉ hiện khi đủ 7 Ionic Spark; hình món quà dùng 1 lần → mặt tướng nên nhận (chủ lực / tướng phép / đỡ đòn chính / tướng nên nhân bản).
  - "Đồ dùng 1 lần": biểu tượng 👤 (Sao Chép) / Búa Rèn / 🧲 (Nam Châm) + số lượng; cách dùng hiện thành chuỗi hình (biểu tượng → tướng).
  - **Bảng đồ gộp (14/12/2026, sau trận Neeko hạng 4):** bảng ghép đồ là chỗ nhập MỌI món: bấm 1 ô đồ = có thêm món đó (đủ 2 mảnh thì tính là vừa ghép: trừ mảnh, nhớ ở `EARLY.gh` để bấm `−` trả lại; không đủ thì là vừa nhặt: `EARLY.g`). Nhặt / ghép đúng đồ chuẩn của ai thì đánh dấu luôn người đó (`IH`). Dưới bảng có hàng **Ấn** (22 Ấn, Ấn đúng tộc bài viền vàng), mục thu gọn **Tạo tác · Ánh sáng · Hỗ trợ**, và hàng **Đồ dùng 1 lần**. Ô "Đồ nhặt được" riêng đã bỏ.
  - **Chia đồ (`doChoAi`):** mỗi tướng **tối đa 3 món** (trận 13/12 Neeko bị xếp 5 món). Chỉ chia cho tướng đã có và đang đứng trên bàn cờ của cấp đang chơi (kể cả tướng đứng thay / đứng tạm). Món thừa: tướng có ≥ 2 đồ chuẩn cùng loại trước, rồi đúng vai, rồi tướng không có đồ chuẩn dự kiến. Ấn đúng tộc: tướng CHƯA có tộc đó, mỗi tướng 1 Ấn cùng tộc. Ấn khác tộc / không còn ô → "📦 để kho". Tướng sắp thay ra (ô "XUỐNG BENCH" / "BÁN NGAY", tức `swapPairs`) không nhận đồ, đồ của nó chia lại.
  - **Đếm "Shop hay ra"** (`quet.py` `ScreenScanner.dem_moi`): thẻ shop chỉ đổi khi CẢ shop đổi, nên chỉ đếm khi ≥ 3 ô đổi tên cùng lúc (+ ô đọc chậm trong 3 giây sau đó, mỗi ô 1 lần). 1–2 ô đổi lẻ = đọc nhầm, không đếm. Mẫu chữ học nhầm tên (`data/cards.npz`) được `ShopDeck.bo_hoc_nham` tự bỏ khi mở TFT Coach (13/12: Vi bị lưu thành Mel → Vi ×19).
  - **Tên tướng trên thẻ shop khác tên trong tool** (vd "Renata Glasc" / "Renata"): thêm vào `TEN_GAME` đầu `data-comps.js`. Trang gửi máy quét cả 2 tên (khoanh / đã có) và đổi tên máy quét về tên tool (đếm shop, tướng vừa mua). Tướng mới máy quét thấy mà tool chưa có → thêm vào `COST`.
  - **"Nên đổi sang …"** (Bảng theo dõi): chỉ hiện tới Cấp 5 (hạn chốt) và khi bài kia hơn bài đang chơi ≥ 3 điểm `wtpEval` (hoặc ra lõi mở bài). Từ Cấp 6 bị tranh / roll hụt thì dùng ô "Bấm xoay bài".
  - **Món thừa là đồ chuẩn (cả món thứ 3 trong `UB`) của tướng đang đứng trên bàn** → đưa tướng đó trước, kể cả khi khác loại sát thương của bài (13/12: Shojin là món thứ 3 của Vladimir / Lucian trong bài Jhin, từng bị coi là "đồ phép, sai loại"). Đồ khác loại chỉ bị coi là SAI khi không tướng nào trên bàn dùng loại đó.
  - **Bảng ghép đồ:** chỉ ô làm được ngay mới sáng (viền xanh = đủ mảnh, viền trắng có số = đang có); đồ chuẩn chưa đủ mảnh chỉ viền vàng, mờ.
  - **Món trùng đồ chuẩn của nhiều tướng** (`markDoneList`, `tracker.js`): chủ lực trước, rồi tướng ĐÃ CÓ (đắt hơn trước), rồi tướng chưa có (cầm hộ). Trận 13/12 (Jhin): Giáp Tâm Linh ghép tạm bị xếp cho K'Sante dù đã có Thresh 4v. Bảng đồ không tự gắn tên người nhận, để hàm này chia.
  - **Bàn cờ hiện đồ đang cầm:** ô cấp đang chơi của bài đang chọn vẽ đồ theo `doChoAi` (sáng), đồ chuẩn chưa có thì mờ. Các ô cấp khác vẫn vẽ đồ chuẩn như cũ.
  - **Shop hay ra** (`shopRaIcons`): mặt tướng + `×số lần`, viền màu = tướng mở bài. Hiện ở hộp `Bắt đầu trận` và trong `Bảng theo dõi`.
- **Khung roll / Mua XP trong game (14/12/2026, `quet.py` mục 1d–1e):**
  - Trang gửi `aug.roll` = kế hoạch roll từng ô cấp, **đọc từ chữ trong bảng `ECO`** (`rollPlan` trong `items.js`): `khong` / `nhe` (~v) / `xa` (xả tiền chính, ~v) / `reroll` (chỉ tiêu phần trên 50v) / `roll` (guide không ghi số). Sửa chữ `ECO` là kế hoạch roll đổi theo.
  - Tới mốc của cấp (`lv_moc` có thêm vòng sớm `[cấp, vòng muộn, lượt, dk, vòng sớm, lượt]`), nút **Đổi lại** được khoanh tím, chữ bên trái nút: "ROLL tới còn Xv (~Nv) / Tìm: A, B, C" (X = vàng lúc vào lượt roll − số vàng guide ghi; Tìm = 3 tướng đầu của `aug.tim`, do `timRoll` trong `live.js` xếp: chủ lực trước, rồi con cầm đồ; trống thì lấy `wanted`). Tướng có trong `aug.sao3` (đã 2★, bài cần 3★) được khoanh "↑ LÊN 3★". Về tới X thì "DỪNG ROLL · giữ …v" (xanh). Mỗi cấp chỉ khoanh trong **1 vòng** (vòng đầu tới mốc). Bài reroll: "ROLL tới còn 50v" khi có từ 52v.
  - Bài reroll máu ≤ 40 và có từ 14v: khung đỏ "MÁU n: ROLL tới khi đủ 3★ / giữ ~10v" (`loai` = `roll_mau_thap`). Luật do AI đặt sau trận 13/12 (Neeko giữ 50–66v cả giai đoạn 3, máu 78 → 28, hạng 4).
  - Vừa bấm Đổi lại (cả shop đổi + vàng giảm đúng 2 trong cùng vòng) ở cấp guide ghi KHÔNG roll, hoặc đã qua lượt roll của cấp → khung cam "KHÔNG roll ở Cấp n" 4 giây. Máu ≤ 40 thì thôi nhắc.
  - Khung **Mua XP** ghi "LÊN CẤP n (mốc) / BẤM MUA XP k lần (4k v) → còn Xv" (đọc XP "40/68" bằng `read_xp`; thiếu vàng thì khung cam "Thiếu …v") và "rồi ROLL ~Nv" nếu cấp tới có lượt roll.
  - Chữ nhiều dòng bên trái nút: phần tử thứ 7 của khung `{"cho": "trai", "loai": …}` (`vien.py`). Khung cũ 6 phần tử vẫn chạy.
  - **Mở Pyke (16/12/2026, bài `jv`):** trang gửi `aug.pyke` = 1 khi Pyke chưa mở (`locked("Pyke")`). Cấp 7, đã tới mốc Cấp 8, máu > 50, chưa quá 4-7 → khung vàng `om_pyke` ở nút Mua XP "ÔM VÀNG MỞ PYKE x/85v" (đủ 85v: "GIỮ NGUYÊN … vòng sau LÊN CẤP 8") thay cho khung lên cấp. Máy quét tự nhận ra đã mở (mục 1b3: sang vòng mới, số nhỏ hơn trong 2 lần đọc vàng cuối của vòng trước ≥ 85 ở Cấp ≥ 7) → `mo_khoa` gửi trang qua `/live`, trang tự tick ô `pkjv`; khung Mua XP ghi "ĐÃ MỞ PYKE → LÊN CẤP 8" (không đỏ). Máu ≤ 50 / quá 4-7 thì như cũ. Hai mốc này do AI đặt.
  - **Chủ lực chưa 2★ (16/12/2026):** trang gửi `aug.chu_1` = tên chủ lực (`CARRY`, giá ≤ 4v, bài không phải reroll) khi chưa 2★. Đã tới mốc Cấp 9 mà máu < 50 → không nhắc lên cấp (trừ khi lên xong còn ≥ 30v), khung đỏ `roll_chu_1` ở nút Đổi lại "MÁU n: X chưa 2★ / CHƯA lên 9 · ROLL nâng 2★ / giữ ~10v". Mốc 50 do AI đặt (trận Vayne 16/12: 5-5 máu 43, Vayne 1★ vì bị tranh, lên 9 xong còn 7v).
  - **Chờ lấy lãi (19/12/2026, người chơi chọn "Chờ khi máu cao"):** từ Cấp 7, đã tới mốc lên cấp, đủ vàng lên, nhưng **máu ≥ 70** và lên xong **còn < 10v**, chưa trễ mốc quá 1 vòng → khung vàng `cho_lai` ở nút Mua XP "CHƯA LÊN CẤP n · máu h còn cao / lên bây giờ chỉ còn Xv / giữ vàng lấy lãi · vòng sau lên" (chỉ hiện khi đang ≥ 50v). XP tăng ≥ 4 trong vòng (người chơi đã bấm Mua XP) → chuyển sang `len_cap` cho bấm nốt. Không áp khi đang `om_vang` / `om_pyke` / `roll_chu_1`. Mốc 70 máu / 10v / 2 vòng do AI đặt (trận Kayle 19/12: 4-2 máu 84, 55v → lên Cấp 8 còn 3v → hết lãi 12 vòng, Cấp 9 trễ 1 giai đoạn). Dòng "rồi ROLL ~Nv" trong nhãn LÊN CẤP: lên xong không đủ N vàng thì ghi "rồi ROLL Xv còn lại (guide ~Nv)", còn < 2v thì bỏ dòng.
  - `pushSync` chỉ gửi lại máy quét khi "chữ ký" đổi: tướng, đồ, lõi, lượt lõi, **ô mở khóa đã tick (`DONE`) và nhạc cụ Baron đã mua (`EARLY.nc`)**. Thêm dữ liệu mới vào gói gửi mà phụ thuộc thứ khác thì nhớ thêm vào chữ ký.
- **Đi chợ (18/12/2026, `items.js` → `diCho`):** Bảng theo dõi có dòng hình **🛒 Đi chợ**: mảnh nên lấy từ trái sang phải (viền xanh = ghép được ngay, hình nhỏ ở góc = món ghép ra), từ giai đoạn 5 đổi thành đồ hoàn chỉnh. Vòng x-3, x-4 thì dòng này nhảy lên đầu bảng, trong game hiện bảng chữ ở góc dưới trái (`quet.py` → `chu_di_cho`, dữ liệu ở `aug.cho`). Luật: **đồ trước, tướng sau**; chỉ đổi thành "tướng trước" khi đồ chính (món 1–2 của chủ lực và đỡ đòn chính) đã đủ và có chủ lực chưa mua / con thiếu 1 bản là lên sao. Thứ tự mảnh lấy từ `P.next` rồi `IR`, nên bài mới **phải có `IR`**.
- **Ai cầm hộ đồ (18/12/2026, `tracker.js` → `xepHo`):** chưa mua được chủ của món đồ thì giao cho tướng cùng vai: không có Nam Châm → người sẽ bán (`HOLD`, hoặc không có trong đội cuối) vì bán là đồ về kho; có Nam Châm → người khỏe nhất (nhiều sao nhất).
- **KHÔNG roll báo sẵn (18/12/2026, `quet.py` mục 1e):** Cấp 6, 7 mà bài không roll thì nút Đổi lại khoanh xám "KHÔNG roll · để dành lên Cấp n" từ trước khi bấm. Máu ≤ 40, đang nhắc Mua XP hoặc đang ôm vàng mở Pyke thì không hiện.
- **Màn hình "Chọn Một" dưới đáy (14/12/2026):** lò rèn / tạo tác / đồ ánh sáng / ấn hiện 2–6 thẻ thay chỗ shop. `quet.read_item_choice` nhận ra bảng (biểu tượng cách nhau 240 điểm, thân thẻ màu nâu), dò dòng tên rồi đọc bằng tesseract; `rank_item_choice` ghép tên với bảng điểm trang gửi (`aug.do_chon`, hàm `doChonXep` trong `items.js`) rồi khoanh xanh thẻ điểm cao nhất "CHỌN → tướng", đỏ thẻ điểm ≤ 3. Luật chấm **do AI đặt**: đồ chuẩn còn thiếu (10) > ánh sáng của đồ chuẩn (11) > tạo tác TFTAcademy hay dùng cho tướng của bài (8,5) > ấn đúng tộc (8) > mảnh ghép ra đồ chuẩn (6–7,5) > còn lại theo độ hợp chỉ số. Tên + loại + chỉ số của 149 món: `html/app/data-items.js` (sinh tự động từ MetaTFT + TFTAcademy, xem mục "Số liệu lõi" để tải lại khi đổi patch). Đã thử trên 15 màn hình thật của 12 trận: đọc đúng 62/62 thẻ, không nhận nhầm màn hình nào khác (kể cả màn hình chờ vào trận).
- **Thử không cần `chup.py`:** thêm `?nolive=1` vào địa chỉ trang. Trang không gọi cổng `18765`, không ghi log; dữ liệu giả đặt ở `window.LIVE_MOCK`, log thử nằm ở `window.TEST_LOG`. **Luôn dùng chế độ này khi thử**, để không làm bẩn log trận thật của người dùng.
- **Thử phần cần máy chủ** (đồng bộ 2 trang, mua tướng): đừng dùng cổng thật. Chạy một máy chủ giả ở cổng khác (ví dụ `chup.MayChu(("127.0.0.1", 18797), chup.NhatKy)` trong một script riêng, **thay `chup.log_file` bằng đường dẫn tạm** để không ghi vào `anh/`), rồi mở trang kèm `?liveport=18797`.
- Sau khi sửa `chup.py` / `quet.py`, người dùng phải **đóng rồi mở lại TFT Coach** mới chạy bản mới.
- **Đừng cập nhật tool khi người dùng đang trong trận** nếu không thật cần: trang đang mở vẫn là bản cũ, và bản mới của `chup.py` chưa chạy.

---

- **Khung LÊN CẤP giữ tới khi lên xong (13/12/2026):** `quet.py` nhớ `_xp_bat = (cấp cần lên, vòng)` lúc khung hiện. Trong cùng vòng đó khung vẫn hiện dù vàng xuống dưới 50 (Cấp 7+ chỉ BẮT ĐẦU nhắc khi ≥ 50v hoặc máu ≤ 40). Lên xong cấp hoặc sang vòng mới thì xóa.
- **Bảng theo dõi gọn (13/12/2026):** thứ tự: bán / đứng tạm → ghép ngay → gắn cho ai → giữ lại → bảng nhập đồ. Màn hình ≥ 1500px: 2 cột (`.tc1` việc cần làm + tướng, `.tc2` bảng đồ), rộng 620px; cây chừa lề bằng `trkLe()` (bề rộng thật của khung). Hàng Ấn chỉ hiện Ấn đúng tộc bài + Ấn đang có, còn lại trong `<details data-dk="bgan">` "Ấn khác".

# Checklist thêm / bỏ đội hình (dành cho AI)

Mỗi bài có một **mã 2 chữ** (ví dụ `mk`, `sm`, `jh`). Gần như mọi bảng dữ liệu dùng mã này làm khóa.
**Thiếu một bảng là tool lỗi im lặng:** thẻ trống, cây mất cột, lõi bị báo "sai bài".
Làm đủ từng mục dưới đây, rồi chạy bước **Kiểm tra** ở cuối.

Mẹo: trước khi sửa, chạy lệnh dưới để thấy mọi chỗ đang dùng một mã bài cũ, rồi làm theo y hệt cho bài mới:
`grep -n '\bmk\b' html/app/*.js`

## A. `html/app/data-comps.js`: dữ liệu chính

| Bảng | Nội dung | Ghi chú |
|---|---|---|
| Chú thích đầu file | Danh sách bài + patch + thứ tự ưu tiên | Viết lại cho khớp |
| `COST` | Giá vàng **mọi tướng** trong bài | Tướng mới phải có ở đây, nếu không: không có ảnh, quét shop không nhận ra |
| `BR` | Tên, màu, dòng tóm tắt, điều kiện mở bài | **Thứ tự khóa = thứ tự ưu tiên** = phím `1–9` = thẻ Chọn Lõi |
| `WTP` | When to play: `augs`, `units`, `minU`, `items`, `needAug`, `note` | |
| `POS` | Mẹo xếp vị trí đội hình cuối | |
| `SUMMON` | Tướng triệu hồi (nếu bài có) | Chỉ khi cần |
| `HEX` | Bàn cờ lục giác 4×7 theo từng cấp | Cấp nào có **3 tướng Rock trở lên** thì phải vẽ thêm `Aatrox` (ô `[1,3]`, hàng 2 sau tướng đỡ đòn). **Vẽ bàn đã mở khóa hết (đúng guide); kiểu "🔒 Chưa mở" tool tự làm từ bảng `THAY` (xem mục A2).** Chỉ khi lúc chưa mở phải xếp hẳn một kiểu khác thì mới viết tay `pre:{khi:"<tướng cần mở khóa>", u:[…], tip}` (hiện có `jh` Cấp 8 Vladimir, `bn` Cấp 7 Zac, `bn` Cấp 8–10 Baron). `hexOf(b,row)` trong `tree.js` tự chọn kiểu theo `locked()`; thẻ phía trên bàn cờ để xem kiểu còn lại. Thêm `alt:{u,tip,nhan,title,goc,gocNhan,mat}` (tùy chọn `mac:1` = mặc định theo kiểu này; `ra` / `vao` / `note` / `tips` / `eco` = tướng bỏ, thêm và chữ riêng, xem `mk` Cấp 8–10) = kiểu xếp NGƯỜI CHƠI tự chọn bằng thẻ (`nhan` = chữ trên thẻ, `mat` = hình trên thẻ, `goc` / `gocNhan` = hình / chữ của kiểu gốc; lưu ở `EARLY.hxa`): `jh` Cấp 8 "⬆ Lên hàng 1", `io` Cấp 10 "🎲 10 Ionic" |
| `UTR`, `UFRONT` | Tộc của từng tướng; tướng nào đứng hàng đầu | **Tướng mới phải có trong `UTR`**, nếu không: đội giữ máu tạm và mẹo xếp theo tộc không tính tướng đó |
| `TBP`, `TVI0`, `TIPTOC` | Mốc kích hoạt tộc; tên tộc tiếng Việt; mẹo xếp theo tộc | Chỉ thêm khi bài có tộc mới |
| `ITALL`, `XTRA` | Mọi món ghép được (tên Việt, 2 mảnh, loại AD/AP/tank); đồ dùng 1 lần | Không theo bài. Chỉ sửa khi game đổi đồ |
| `NOW_TIPS` | Hộp xanh "Làm gì ngay lúc này" theo cấp | |
| `GRP` | `ad` / `ap` | |
| `ROWS` | Lời dặn chung từng cấp | Có nhắc tên bài: sửa chữ |
| `N` | Các nút trên cây: `{b, c, row, ch, bench, note}` | `c` = cột, **phải trùng thứ tự trong `BR`** (0,1,2…), mỗi bài đủ `row` 0–7 |
| `UB` | 3 đồ chuẩn của từng chủ lực / tank | Theo tên tướng |
| `HOLD` | Tướng cầm hộ đồ → chuyển cho ai | |
| `GIUMANH` | Tướng mà guide dặn **giữ mảnh trên ghế** chờ mua (không ghép thả tạm cho tướng khác) | Không bắt buộc. Hiện để trống `{}` (trước 14/12/2026 bài Zac cũ dùng `zc: ["Zac","Graves"]`) |
| `LOCKT`, `LHINT`, `TASKS` | Tướng cần mở khóa (unlock) | `TASKS.id` nối với `LOCKT`. `TASKS.a` = ô cấp bắt đầu nhắc; từ 17/12/2026 nhiệm vụ **nhắc tới khi mở được** (không hết hạn ở `z` nếu tướng còn được vẽ ở cấp sau). Làm theo **mục A2** |
| `GOI` | Gợi ý tướng theo cấp: khóa `<mã>3`, `<mã>4`, `<mã>5` | |
| `RL` | Vai trò tướng: `f` tuyến trước / `c` tuyến sau | Theo tên tướng |
| `ECO`, `ECOKT` | Kinh tế / lên cấp / roll từng cấp | `ECO[k]` đủ 8 dòng; `ECOKT` khi có lõi kinh tế |
| `CAP10` | Gợi ý thêm tướng ở Cấp 10+ (`c10`, `c11`, `c12`, `sp`) | |
| `RT` | Mốc giai đoạn RIÊNG từng cấp (8 ô, `null` = dùng mốc chung `ROWS[i].r`). **Bắt buộc đối chiếu với mục "Lên Cấp" trong ảnh guide**, nhất là bài reroll (lên cấp chậm hơn mốc chung). **Mỗi ô phải BẮT ĐẦU bằng vòng lên cấp đó, dạng `3-2 → …` hoặc `5-1 (…)`**: tool đọc vòng đầu tiên này để tự nhắc lên cấp (`capMoc`). Mốc của bài khác mốc chung mà chỉ ghi trong chữ của `ROWS` thì tool sẽ nhắc sai | Neeko từng bị hiện "Cấp 6 · 3-2" trong khi guide là 4-2 |
| `EMB` | Ấn tộc nên dùng | |
| `META` | Hạng trung bình | |
| `IR` | Mảnh đồ mở bài | |
| `FLEX` | Đồ dùng chung nhiều bài (cột 3 = `"all"` hoặc mã bài) | Kiểm tra chú thích có nhắc bài bị bỏ |
| `CARRY`, `TANKFIRST` | Chủ lực chính, có ưu tiên đồ tank trước không | |
| `SANTOP` | Bài **có điều kiện** (săn Top 1, hiện có `gf`, `io`; `il`, `bn` đã bỏ 19/12/2026): `dk()` = danh sách ô điều kiện `[hình / chữ, đã đủ?, lời giải thích]`, `manh` = các tướng là "mảnh" của bài, `dang()` = đã bắt đầu gom chưa (đúng thì mảnh đang cầm KHÔNG bị bảo bán), `gom()` = mảnh nên MUA GIỮ lúc này (khoanh ở shop kể cả khi đang theo bài thường; trả `[]` khi chưa đáng mua), `raSan` / `raSanTip` = mảnh phải ĐỨNG SÂN mới tích được (trước là Illaoi của bài `il` đã bỏ, hiện không bài nào dùng): đội Giữ máu xếp vào trước, `re:true` = mảnh rẻ, gom song song với bài 🎲 khác (xem `santopTheo` / `santopMua` / `santopGiu`, PROJECT_MEMORY mục 4q), `giuLoi` = có lõi này thì giữ thêm các tướng kia | Bài thường thì KHÔNG thêm. Bài có trong `SANTOP` không được xếp hạng trong "Nên đi" (trừ khi đã chốt bằng lõi), chỉ hiện dòng 🎲 (`santopHtml` trong `drawer.js`) tới Cấp 6. Mốc máu 60, "2 con 2★", "2 mảnh đồ" là AI đặt |
| `IMGU` | Ảnh đặc biệt khi tên tướng không khớp CDN | Chỉ khi ảnh lỗi |
| `NHACCU`, `nhacCan` | 5 nhạc cụ Baron (tên thẻ shop → giá) | Không phải tướng, không có trong `COST`. Bài `bn` dùng nó đã bỏ 19/12/2026: `nhacCan()` giờ luôn trả `[]`, `NHACCU` giữ lại để máy quét vẫn nhận ra thẻ nhạc cụ. Tướng chiếm 2 ô đội hình (Baron) khai ở `O2` trong `tree.js` |

## A2. `html/app/unlock.js`: tướng cần mở khóa (BẮT BUỘC với mọi bài mới)

Người dùng dặn 17/12/2026: **"chưa mở khóa phải chỉ cách xếp khi chưa mở, mở rồi thì lại 1 cách xếp khác"**. Thêm bài nào cũng phải làm đủ:

1. **Tìm tướng khóa của bài.** Tải `https://data.metatft.com/lookups/TFTSet19_latest_en_us.json`, xem `units[].unlock` (`levelRequired`, `manual_conditions`). Bản tiếng Việt: `…_vi_vn.json`. So với **mọi** tướng vẽ trong `HEX` của bài, kể cả con ghi sau dấu ` / ` (Rakan từng bị sót vì vậy). Tướng khóa trong game 19.2: Akali, Alistar, Alune, Aphelios, Ashe, Baron, Evelynn, Gwen, Janna, Jinx, Kayle, Kobuko, Lee Sin, Lulu, Mordekaiser, Pyke, Rakan, Samira, Seraphine, Smeech, Sona, Taliyah, Teemo, Thresh, Tibbers, Tristana, Vayne, Vladimir, Wukong, Yasuo, Zac.
2. **`data-comps.js`:** thêm mã nhiệm vụ vào `LOCKT`, câu ngắn vào `LHINT`, dòng `TASKS` (`k` = tướng phải giữ để mở được, tool sẽ không bảo bán).
3. **`MOKHOA[mã nhiệm vụ]`:** cách mở vẽ bằng **hình** (người dùng lười đọc chữ). Các kiểu ô ghi ở đầu file. `con` / `sao` / `he` tự lấy mặt tướng từ bàn cờ nên không phải ghi tên.
4. **`THAY[mã bài]`:** tướng khóa → ai đứng thay. Chọn người giúp **đủ điều kiện mở khóa** trước, rồi mới tới mạnh. Tool tự xếp chỗ (đỡ đòn hàng 1, đánh xa hàng 4), tự bỏ Aatrox / nhạc cụ khi không đủ 3 Rock / 3 Beach Pop. Cần đổi thêm 1 con không khóa thì ghi `THEM`; cần ô đứng riêng thì ghi `CHO`.
5. **Kiểm:** mở trang `?nolive=1`, gõ `kiemBai("mã")` trong console. Hàm thử mọi tổ hợp đã mở / chưa mở ở cả 8 cấp. Phải hết dòng không có chữ "(lưu ý)".

Tool tự đánh dấu đã mở khi **thấy tướng đó ở shop** (`live.js`, log `mo_khoa_thay_o_shop`), hoặc khi người chơi tick "Đã mở" / tick đã mua.

## A3. Lõi hợp đội hình (BẮT BUỘC với mọi bài mới)

Người dùng dặn 17/12/2026: thêm đội hình mới thì **phải có luôn lõi phù hợp đội hình đó**. Làm đủ, theo thứ tự:

1. **Tìm lõi hợp bài từ nguồn thật**, không đoán theo tên: TFTAcademy (lõi guide khuyên), TFT Flow (lõi làm bài lên bậc + Augment Setup), Blitz, MetaTFT `comp_augment_tiers?cluster_id=<cụm của bài>`. Địa chỉ và cách tính điểm ở mục "Số liệu lõi". Nguồn nào không có bài này thì ghi rõ trong `AUGSRC`.
2. **`AB[k]`** (mục B): `tr` = mọi tộc bài có bật; `rec` = **ít nhất 8 lõi**, ghi lý do ngắn; `avoid`; `advEarly` (2-1 / 3-2), `advLate` (4-2), `txt`, `kieu`.
3. **`AUGFIT[k]`** (ít nhất 8 lõi, có tên nguồn), **`AUGSETUP[k]`** (loại lõi cho 3 lượt), **`AUGSRC[k]`** (mục B2).
4. **`LOIH`:** lõi nào mở ra bài này (cho sẵn tướng / Ấn của bài) thì thêm mã bài vào. **`TRB`:** thêm mã bài vào tộc chính.
5. **`WTP[k].augs`:** lõi 2-1 đủ để chốt bài; **`EMB[k]`**: Ấn nên dùng.
6. **Kiểm:** `kiemBai("mã")` báo thiếu bảng, ít hơn 8 lõi, sai tên lõi. Rồi mở tab Chọn Lõi: lõi của tộc mình không bị báo "sai bài".
7. Bài "tự chế" không có số liệu: vẫn phải có đủ các bảng trên, và **nói rõ phần nào AI tự chọn**.
8. **Lõi Ấn của tộc chính** ("<Tộc> Crown / Circlet"): ghi vào `rec` với ★ ở đầu lý do. Tool tự xét mốc tộc (`anMoc` trong `live.js`): đội chưa đủ mốc thì đẩy lõi này lên trên lõi chiến đấu, đủ mốc rồi thì hạ xuống lõi hợp bài thường. Không cần ghi tay "đủ 7 … sớm".

## A4. Bài người chơi tự chế (`custom.js`, `builder.js`, `bai-tu-che.js`)

- **Không làm checklist này cho bài tự chế**: `napBai` trong `custom.js` tự đổ bài vào mọi bảng. Thêm bảng mới cho bài có sẵn (kiểu `HOLD`, `TASKS`…) thì nhớ đổ thêm trong `napBai`.
- `bai-tu-che.js` là **dữ liệu của người chơi**, `chup.py` ghi (`POST /bai`), đừng sửa tay hay xóa. Bản sao trong trình duyệt: `tftBaiTuChe`; bài xếp dở: `tftBaiNhap`. Mã bài: `xa` … `xz`.
- Đồ của bài tự chế nằm ở `UB_BAI`; `dungDo(mã)` tráo vào `UB` trước khi tính phần đồ.
- Có tướng khóa mới thì thêm cách mở vào `MO_TUONG` (`custom.js`).
- **Người chơi bỏ bài có sẵn** (nút 🗑 Bỏ, bật lại được): mã nằm ở `an` trong `bai-tu-che.js`; `custom.js` gỡ bài đó khỏi các bảng lúc mở trang, dữ liệu gốc còn nguyên. Muốn thử đủ 7 bài thì mở trang chưa bỏ bài nào (`BAI.an` rỗng).

## B. `html/app/data-augments.js`: lõi

| Bảng | Nội dung | Ghi chú |
|---|---|---|
| `AB` | Mỗi bài: `tr` (tộc), `rec` (lõi nên lấy), `avoid`, `pri`, `advEarly`, `advLate`, `txt`, `stat` | **`tr` quyết định lõi tộc nào bị báo "ĐỔI (sai bài)"** trong `quet.py`. Ví dụ thêm bài K/DA thì phải có `"K/DA"` trong `tr` |
| `AUGB` | Bài mở sẵn ở tab Chọn Lõi | Đặt bằng bài ưu tiên số 1 |
| `LOIH` | "Ra lõi này thì đi bài nào" | Xóa mã bài bỏ khỏi mọi mảng; dòng nào rỗng thì xóa cả dòng |
| `TRB` | Tộc → các bài dùng tộc đó | |
| `TRAIT_SPEC` | Lõi đặc thù tộc → tộc | Thêm lõi của tộc mới nếu thiếu. **Đối chiếu với dữ liệu game** (mục `associatedTraits` của lõi), đừng đoán theo tên: 15/12/2026 thấy 2 lõi gán sai tộc |

Trong `AB[k]` còn có `kieu`: `"fast9"` / `"chuan"` / `"reroll"` (quyết định lõi lên cấp nhanh có bị trừ điểm không). Bài reroll có thêm `rrCap` = cấp reroll (mặc định 6; hiện không còn bài reroll nào, 3 bài reroll đã bỏ 19/12/2026): quyết định cấp nào còn nhắc "chưa đủ 50v, đừng đổi shop" (`aug.rr_o` gửi máy quét), cấp nào trở lên mới "có điều kiện" (đủ 3★ mới lên).

### B2. `html/app/data-augfit.js`: số liệu lõi theo bài

| Bảng | Nội dung | Ghi chú |
|---|---|---|
| `AUGFIT[k]` | Lõi hợp bài `k`: `[điểm cộng, lý do có tên nguồn]` | **Thêm bài: phải thêm khóa `k`** (tải lại theo mục "Số liệu lõi"). Bỏ bài: xóa khóa |
| `AUGSETUP[k]` | Loại lõi nên lấy ở lượt 1, 2, 3 | Như trên |
| `AUGSRC[k]` | Bài tương ứng ở từng trang nguồn | Như trên |
| `AUGST` | Bậc của từng lõi ở 2-1 / 3-2 / 4-2 | Không theo bài |

### B3. `html/app/early.js`: giữ máu khi chưa chốt + điểm mua
- `MANH` (sức mạnh từng tướng ở Cấp 4–5) và `MANHT` (tộc đang bật): tính bằng hồi quy trên **383 đội hình đầu trận thật** (MetaTFT 19.2, tỉ lệ thắng ở Cấp 4–5). Thử trên phần dữ liệu để riêng: tương quan với tỉ lệ thắng thật 0,65 (Cấp 4) / 0,58 (Cấp 5), cách chấm cũ chỉ 0,29 / 0,22. Đổi patch lớn thì tính lại.
- `SM`: các hệ số **AI đặt** (lên 2★, lên 3★, có đôi, bài đang nghiêng có dùng…), không có trong số liệu.
- Không theo bài: thêm / bỏ bài không phải sửa file này. Tướng mới chưa có trong `MANH` thì tính 0 điểm (4v trở lên: `SM.dat`).

## C. Chỗ ghi chữ cứng

- `html/app/drawer.js` → `helpHtml()`: danh sách "Nguyên tắc vàng" đánh số 1., 2., … (đánh lại số) và "phím **1–n**".
- `html/app/data-comps.js` → `ROWS[0]`: dòng thứ tự ưu tiên + mảnh đồ mở bài (`t`).
- `html/Cây lên cấp TFT.html` → thẻ `<title>`: "**n Bài** Săn Top 1".
- `quet.py`: câu thông báo có nhắc số bài (tìm `grep -n "bài" quet.py`).
- `html/app/live.js` → `ALL_TRAITS`: thêm tộc mới nếu chưa có.

## D. Bắt trình duyệt tải bản mới

- `html/Cây lên cấp TFT.html`: đổi mọi `?v=...` sang mã mới (12 chỗ). Lệnh nhanh, chạy trong `html/app/`: `sed -i 's/MÃ_CŨ/MÃ_MỚI/g' tree.js "../Cây lên cấp TFT.html"`.
- `html/app/tree.js` → `COMP_VER`: đổi cùng mã đó. Mã này ghi vào mỗi dòng log (`phien_ban`).
- **Dữ liệu người dùng đã lưu** (bài đã chốt, cấp, tướng, đồ): từ 12/12/2026 chỉ bị xóa khi **danh sách mã bài đổi** (`Object.keys(BR)` khác `tftCompKeys` đã lưu), tức là khi thêm / bỏ bài. Đổi `COMP_VER` đơn thuần **không** xóa nữa (trước đây mỗi lần cập nhật giữa trận là người dùng mất hết ô đã tick). Nếu đổi **cấu trúc** dữ liệu lưu (không phải thêm / bỏ bài) thì phải tự viết đoạn chuyển đổi hoặc xóa khóa đó.

## E. Python (quét shop)

- **Ảnh tướng:** `face(n)` trong `data-comps.js` đoán mã ảnh MetaTFT là `da_<tên>19`. Tướng có mã khác (Akali → `da_akalikda19`, Renata → `da_renataglasc19`, Seraphine → `da_seraphine19_indie`, Nunu) phải thêm vào `IMGU`. Thêm tướng mới thì so tên với `apiName` trong file tra cứu MetaTFT.

- `quet.py` không ghi tên bài, mọi thứ đến từ HTML qua cổng `18765`.
- **Tốc độ (19/12/2026):** 1 lần quét phải xong trong vài chục ms. `tesseract` (`ocr()`) mất 0,3–1 giây mỗi lần nên CHỈ được gọi khi đã chắc có chữ cần đọc (tên thẻ lõi, thẻ Chọn Một, thẻ shop chưa có mẫu). Muốn biết "màn hình X có đang mở không" thì so mặt nạ chữ như `do_dx` (chữ "Cấp") và `co_tieu_de_chon` (chữ "Chọn Một"), đừng đọc chữ ở mọi khung hình. Kiểm tra lại bằng `quet_ms` / `quet_khung` trong dòng mốc vòng của log (mục F).
- `data/cards.npz`: mẫu chữ tên tướng. Tướng mới chỉ cần có trong `COST` là `quet.py` **tự học** sau vài lần thấy trên shop. Không cần sửa tay.
- Vòng / cấp (`read_round`, `read_level` trong `quet.py`): dùng chung bộ mẫu chữ số `_SO_HEX`. Vòng: tìm mẫu `số - gạch - số` trong `VONG_BOX` (giai đoạn 1 chữ nằm lệch phải vì thanh ngắn hơn; số 1 nhận theo bề rộng 5–6 điểm). Cấp: số ngay sau 3 chữ `Cấp` (`CAP_CHU`, `CAP_BOX`, cộng độ lệch `dx` của shop) nên **chỉ đúng với game tiếng Việt**. Thanh vòng mờ đi lúc chọn lõi / đi chợ: khi đó giữ số cũ. Khung khoanh nút Mua XP / Đổi lại (`NUT_XP`, `NUT_DOI`) không vẽ khi nút bị bảng bán tướng che (`_nut_hien`).
- XP (`read_xp`, 14/12/2026): phông chữ XP khác phông vàng nên có bộ mẫu riêng `_XP_HEX` (ảnh xám 11×9 của từng chữ số, gom từ 457 khung của 6 trận). Mẫu số (`XP_MAX`: Cấp 4 → 10, 5 → 20, 6 → 36, 7 → 60, 8 → 68, 9 → 68) phải khớp đúng thì mới nhận. Riot đổi số XP cần lên cấp thì sửa `XP_MAX`.
- Vàng / máu (`read_gold`, `read_hp` trong `quet.py`) không theo bài. Cách đọc: so từng chữ số với mẫu 10×14 trong `_SO_HEX` (học từ ảnh 1920×1080 của 14 trận), không dùng tesseract. Hàng của mình trong bảng xếp hạng nhận ra nhờ **vòng vàng** quanh ảnh đại diện. Chỉ nhận số khi 2 khung liền nhau đọc giống nhau. Game đổi phông / vị trí thì đọc ra `None` (tool chỉ mất phần vàng / máu, không báo sai).

## F. Nhật ký (log) để cải thiện tool

Mọi thứ ghi chung vào `anh/<trận>/html_log.jsonl` (ngoài trận: `anh/html_log/<ngày>.jsonl`). Mỗi dòng là 1 JSON:
- Từ HTML (`tracker.js` → `logState`): `mo_tool`, `phien_ban` (= `COMP_VER`), `doi_nhanh`, `doi_cap`, `goi_y_chot`, `toc` (tộc người chơi bấm), `nen_di` (bài tool khuyên đi), `loi_mo_bai`, `them_tuong`/`bo_tuong`, `manh`, `da_ghep`, `xong`, `van_moi`, `loi_tool` (lỗi JS).
  - Thêm từ 12/12/2026: `thieu_du_kien` (dữ kiện chốt bài còn thiếu), `shop_hay_ra`, `doi_tam` (đội giữ máu tạm), `da_chon_loi` (lõi người chơi bấm đã chọn), `do_nhat` (đồ nhặt được), `do_dung_1_lan`, và `vang` / `mau` lúc bấm (khi quét được).
- Từ máy quét (`chup.py` → `log_quet`, có `"nguon":"quet"`): `shop` + `khoanh` (tướng được khoanh), `mua`, `loi` (3 lõi: tên, hạng, điểm, CHỌN/ĐỔI/TRÁNH, lý do) + `khuyen`. Dòng `loi` chỉ ghi lại khi **bộ 3 lõi, lời khuyên hoặc bài đổi** (trước 12/12/2026 một màn chọn lõi ghi lặp hơn 10 dòng).
  - Thêm từ 12/12/2026: `dem` (số lượt mỗi tướng đã hiện ở shop), `luot_loi` (1 = 2-1, 2 = 3-2, 3 = 4-2), `da_chon`, `do`, `vang`, `mau`. Mỗi lần **máu đổi** có 1 dòng riêng `{"mau": mới, "mau_truoc": cũ, "vang": …}`: đọc các dòng này là biết thua vòng nào, mất bao nhiêu máu.

  - Thêm từ 17/12/2026 (máy quét): `uu_tien` trong dòng `shop` = thứ tự mua tool đã đánh số khi không đủ vàng mua hết.
  - `dem` **trước 17/12/2026 bị đếm dư** (kéo tướng là bảng "Bán được n vàng" che shop, thả ra đếm lại từ đầu: trận 14/12 đếm 360 lượt, thật ra 167), và có thể có dòng `mua` ảo. Đừng tin `dem` / `shop_hay_ra` của trận cũ.
  - Thêm từ 13/12/2026 (máy quét):
    - **Hạng cuối trận:** `{"ket_thuc": true, "hang": 1, "bai", "vong", "cap", "mau", "vang"}` đọc từ màn hình kết thúc trận (hàng của mình tô vàng, `quet.read_hang`). Mỗi trận 1 dòng, ghi vào log **của chính trận đó**; nếu màn hình kết thúc bị chụp sang thư mục mới (để lâu hơn 3 phút) thì dòng có thêm `"tran": "<thư mục trận>"`. **Đọc dòng này đầu tiên** khi xem lại trận.
    - **Tool nhắc:** `{"nhac": "LÊN CẤP 9 (mốc 4-7)\nBẤM MUA XP 4 lần (16v) → còn 36v" | "CHƯA ĐỦ 50v (…)\nđừng đổi shop" | "ROLL tới còn 4v (~42v)\nTìm: …" | "DỪNG ROLL · giữ 5v" | "KHÔNG roll ở Cấp 5\n…", "vong", "cap", "vang", "mau"}` (từ 14/12/2026 loại nhắc lấy từ `loai` của khung và ghi vào dòng log ở trường `loai`: `len_cap`, `om_vang`, `khong_doi_shop`, `roll`, `dung_roll`, `khong_roll`, `roll_mau_thap`; từ 16/12/2026 thêm `om_pyke`, `roll_chu_1`; từ 19/12/2026 thêm `cho_lai`), mỗi loại tối đa 1 dòng mỗi vòng → so với dòng `len_cap` là biết người chơi có làm theo không. Nhắc lên cấp luôn là **cấp kế tiếp** (Cấp 8 mà đã qua mốc cả Cấp 9 lẫn 10 vẫn nhắc "Cấp 9").
    - **Sửa 14/12/2026 tối (sau trận Vayne hạng 7 + Jhin hạng 1 trong `anh/2026-12-13_1939`):**
      - `read_hang` đọc được cả bảng kết thúc trận **Đấu Thường** (thanh của 8 người dài hơn, hàng của mình tô vàng ở khúc khác; hằng số `HANG_T_*`). Thử lại trên mọi ảnh kết thúc đã lưu: ra đúng hạng 7, 1, 2, 4, 5, 5.
      - `chup.py` → `tach_tran()`: thấy vòng quay về 1-x với máu 100 thì mở **thư mục trận mới**, không chờ ngừng chụp 3 phút (trước đó 2 trận liền nhau ghi chung 1 thư mục).
      - Khung đỏ **`om_vang`** ở nút Mua XP: "MÁU n: LÊN CẤP k NGAY (trễ mốc …) / BẤM MUA XP … / rồi ROLL số vàng còn lại · ĐỪNG ôm vàng". Hiện khi đã QUA vòng mốc, đủ vàng lên cấp ngay, và máu ≤ 60 hoặc vàng thừa hẳn 30v. Luật do AI đặt (trận Vayne: 4-5 → 5-1 vàng 57 → 101, máu 49 → 27).
      - Cấp 7 trở lên còn thiếu hơn 12v thì **thôi nhắc lên cấp** (trận Jhin: 7v vẫn bị nhắc "thiếu 50v" 9 vòng liền). Máu ≤ 40 mà cấp kế là 9+: chỉ nhắc lên cấp khi lên xong còn ≥ 30v, không thì khung đỏ `roll_mau_thap` "ROLL nâng 2★ / giữ ~10v" ở nút Đổi lại (bài thường, từ Cấp 6, còn ≥ 20v).
      - Dòng `chon_do` không còn ghi lặp 5–11 dòng cho cùng một màn hình.
    - **Mở khóa (16/12/2026):** `{"mo_khoa": "Pyke", "vong", "cap", "vang", "mau"}` = lúc máy quét nhận ra vừa mở Pyke (dòng `vong` là vòng SAU vòng mở). Mỗi trận 1 dòng.
    - **Màn hình Chọn Một dưới đáy (14/12/2026):** `{"chon_do": [{"doc": chữ đọc được, "ten": tên khớp, "diem", "cho": tướng, "ly_do"}], "khuyen": {"ten", "cho"}, "vong", "cap", "vang", "mau"}`, 1 dòng mỗi màn hình. Chưa biết người chơi chọn món nào (chỉ biết tool khuyên gì).
    - Dòng lõi có `moc` ("2-1" / "3-2" / "4-2"); `vong` của dòng lõi thường là vòng TRƯỚC (màn chọn lõi hiện trước khi thanh vòng đổi).
    - Dòng máu chỉ ghi khi số máu **đứng yên 2,5 giây** (số tụt dần 100 → 93 → 83 chỉ ghi 1 dòng 100 → 83) và **không ghi lần đọc đầu** (dòng mốc vòng đã có máu).
  - Thêm từ 13/12/2026 tối (HTML, hỏi lõi theo lượt): `hoi_loi` ("2-1" / "3-2" / "4-2") + `the` (3 lõi tool đọc được) + `tool_khuyen` = lúc thanh hỏi hiện ra; `bo_qua_loi` = người chơi bấm ✕; dòng `da_chon_loi` thêm `luot` (lượt của lõi đó) và `nguon` (`hoi` = bấm ảnh trên thanh hỏi, `tay` = gõ tên qua nút +). Có `hoi_loi` mà không có `da_chon_loi` / `bo_qua_loi` cùng lượt = người chơi không thấy thanh hỏi. Lượt chọn lõi giờ tính theo **vòng đọc từ màn hình** (1-x / 2-x → 2-1, 3-x → 3-2, 4-x trở đi → 4-2), không theo số lõi đã bấm. Vòng sang lượt mới là gửi máy quét ngay (không chờ đổi cấp).
  - Thêm từ 13/12/2026 (HTML): dòng `da_chon_loi` có `vong`, `cap_quet`, `vang`, `mau`. Nút "Đồ dùng 1 lần": bấm tên 1 lần = có 1 (bấm lại không cộng), có thêm bấm `+`, dùng rồi bấm `−`.
  - Thêm từ 13/12/2026 (HTML): `dung_tam` (tướng ĐÃ CÓ đang đứng tạm ô của tướng chưa mua, dạng `"Taric>Viego"`) và `khuyen_ban` (tướng tool đang bảo bán dần). Tướng đang đứng tạm **không bao giờ** nằm trong `khuyen_ban`; cả hai cùng tính bằng `tuongThua()` (`tracker.js`) + `ownedSubsOf()` (`tree.js`), giống ô "tạm …" trên thẻ cấp và ô "tạm" trên bàn cờ.
  - Thêm vòng + cấp (12/12/2026): mỗi lần **sang vòng mới** có 1 dòng mốc `{"vong": "3-2", "cap": 5, "vang": …, "mau": …}`; mỗi lần **lên cấp** có 1 dòng `{"len_cap": 6, "cap_truoc": 5, "vong": "3-6", "vang": …}`. Dòng máu và dòng lõi có thêm `vong` (dòng lõi thêm `cap`). Dòng từ HTML có thêm `vong` và `cap_quet` (cấp đọc từ màn hình; `doi_cap` vẫn là ô đang hiện trên trang). Xem lại trận: lọc các dòng có `vong` là ra bảng "vòng nào, cấp mấy, bao nhiêu vàng, còn bao nhiêu máu".

  - Thêm từ 19/12/2026 (HTML): `gom_top1` = mảnh bài 🎲 tool đang lo (`"mua: Illaoi,Draven | giữ: Illaoi"`: "mua" = đang khoanh MUA GIỮ ở shop, "giữ" = đang cầm và không bảo bán; `"(thôi gom)"` = hết cửa). `khuyen_ban` giờ ghi cả lúc CHƯA chốt bài (hàng 💰 của bảng Giữ máu). Trang gửi máy quét thêm `aug.thu` (mảnh 🎲 cần nhãn tím "★ MUA GIỮ · săn Top 1").

  - Thêm từ 19/12/2026 tối (HTML, "tool đang bảo gì", chỉ ghi khi đổi; người chơi dặn "làm phần log kĩ tí"):
    - `ghep_ngay`: món tool bảo GHÉP NGAY, dạng `"Vương Miện Hoàng Gia>Thresh@Nasus"` = món của Thresh, Nasus cầm hộ (`@kho` = chưa ai cầm được; không có `@` = gắn thẳng cho chủ).
    - `ghep_tam`: món ghép tạm giữ máu (`"món@người cầm"`), chỉ từ mảnh rảnh. `giu_manh`: mảnh đang giữ cho đồ chủ lực / đỡ đòn chính (`"Kiếm B.F.>Kiếm Tử Thần(Jhin)"`).
    - `gan_do`: đồ đang có gắn cho ai (`"Nasus: Vương Miện Hoàng Gia(hộ Thresh) | kho: …"`), `do_co`: số món hoàn chỉnh đang có.
    - `muon_mua`: TOÀN BỘ tướng tool đang muốn khoanh (dòng `khoanh` của máy quét chỉ có con đang nằm ở shop). `mua_tam`: con mua tạm lấp ô trống. `o_trong`: ô của cấp đang chơi chưa ai đứng.
    - Chưa chốt: `diem_bai` (điểm 4 bài đứng đầu, `✓` = đã khớp điều kiện mở bài: xem vì sao tool chưa chốt), `do_tam` (món bảo ghép / mảnh bảo giữ), `mo_bai` (tướng mở bài đang khoanh, con cho ra sân tích).
    - `sao`: tướng đã 2★ / 3★ (`"Kayn:2,Jax:2"`). `da_ghep` có thể có khóa `"@Nasus | da_crownguard"` = món đang nằm trên Nasus (không phải 1 món mới).
  - Thêm từ 19/12/2026 tối (máy quét): dòng mốc vòng có `doi_shop_vong_truoc` = số lần bấm Đổi lại đếm được trong vòng vừa xong (bấm thật nhanh có thể đếm hụt: coi là "ít nhất"). `nhac` có thêm loại `khong_roll` / `giu_vang` lúc CHƯA chốt ở giai đoạn 2. Trang gửi thêm `aug.mo` + `aug.mo_ten` (nhãn "★ MUA · mở bài Jhin") và `aug.tam` (nhãn "MUA TẠM · lấp ô trống").

  - Thêm từ 19/12/2026 đêm (máy quét): dòng mốc vòng có **tốc độ quét của vòng vừa xong**: `quet_ms` (trung bình 1 lần quét, gồm chụp màn hình + đọc), `quet_max` (lần chậm nhất), `quet_lan` (số lần quét), `quet_khung` (số lần quét lâu hơn 0,5 giây, chỉ ghi khi có). Bình thường `quet_ms` khoảng 40–70; `quet_max` vài trăm ms là lúc đọc chữ thẻ lõi / thẻ Chọn Một (bình thường). `quet_khung` lớn hoặc `quet_ms` vài trăm = máy quét lại bị khựng, tìm lệnh `ocr()` nào đang chạy ở mọi khung hình. `/live` cũng trả `quet_ms` của lần quét gần nhất.

Khi thêm bài mới: **đổi `COMP_VER`** để log phân biệt được bản cũ / mới. Khi thêm loại thông tin mới, ghi thêm khóa mới, **đừng đổi tên khóa cũ**.

## Số liệu lõi (`html/app/data-augfit.js`): tải lại khi đổi patch hoặc thêm bài

File do AI tổng hợp ngày 12/12/2026 (patch 19.1c), **không sửa tay từng dòng**. Nguồn (đều là JSON / HTML công khai, không cần đăng nhập):
- **TFTAcademy:** `https://tftacademy.com/api/tierlist/augments?set=19` (bậc S/A/B/C riêng cho 2-1, 3-2, 4-2 → `AUGST`) và `https://tftacademy.com/api/tierlist/comps?set=19` (lõi khuyên theo bài).
- **TFT Flow:** `https://tftflow.com/composition/set19/<bài>` (lõi làm bài lên bậc + "Augment Setup" → `AUGSETUP`).
- **Blitz:** trang guide từng bài và "đội hình hàng đầu" của từng lõi.
- **MetaTFT:** `https://api-hc.metatft.com/tft-stat-api/augments_tiers` và `…/tft-comps-api/comp_augment_tiers?cluster_id=…`.

Cách tính điểm cộng trong `AUGFIT`: TFT Flow 1.5 + 0.7 × số bậc bài tăng; guide TFTAcademy 2.0; guide Blitz 2.0; số liệu bài Blitz 1.5; MetaTFT S/A/B = 2.0/1.4/0.7; lấy nguồn cao nhất + 0.4 cho mỗi nguồn thêm, tối đa 4.0.

Phải biết khi dùng:
- Không trang nào có **hạng trung bình của lõi theo từng lượt**. Bậc theo lượt là đánh giá của người chơi giỏi (TFTAcademy), không phải thống kê.
- Bài ở các trang nguồn **không trùng hẳn** bài trong tool (xem `AUGSRC`, nhất là Kayle).
- Hai luật "đã có 2 lõi kinh tế thì trừ điểm" và "đủ đồ rồi thì lõi trang bị kém đi" trong `quet.py` là **suy luận của AI**, không lấy từ nguồn.
- Dữ liệu tải về là dữ liệu lạ: để thư mục riêng, đọc bằng `python -I`.

**Dữ liệu đồ (`html/app/data-items.js`, 14/12/2026):** cũng sinh tự động, **không sửa tay**. `ITDB` (tên tiếng Việt đúng chữ trong game → tên EN, mã ảnh MetaTFT, loại, nhóm chỉ số) lấy từ `https://data.metatft.com/lookups/TFTSet19_latest_vi_vn.json` (phần `items`; loại theo `tags`, nhóm chỉ số theo biểu tượng trong `statLine`, 8 tạo tác không ghi chỉ số được gán tay theo mô tả). `UALT` (tướng → đồ thay thế hay dùng, gồm tạo tác) lấy từ `altBuilds` của TFTAcademy `…/api/tierlist/comps?set=19`. Đổi patch / mùa: tải lại 2 file đó rồi chạy lại script sinh (lần đầu nằm ở scratchpad `items_gen/gen.py`; nếu mất thì viết lại theo mô tả này).

## G. Ghi chú dự án

- `CLAUDE.md` → mục "Hiện tại": tên + mã các bài, thứ tự ưu tiên, patch.
- `PROJECT_MEMORY.md` → mục 1 (patch), mục 3 (mô tả từng bài), mục 4 (shop & lõi).

## Kiểm tra (bắt buộc)

1. `grep -n '\b<mã_bài_bỏ>\b' html/app/*.js`: **không còn kết quả** nào (khi bỏ bài).
2. `python -c "import ast;ast.parse(open('chup.py',encoding='utf-8').read())"` (và `quet.py`) nếu có sửa Python.
3. Chạy máy chủ tạm: `python -m http.server 8799 --directory html` (hoặc cấu hình `tft-html` trong `.claude/launch.json`), mở trang **kèm `?nolive=1`** để không ghi vào log trận thật.
4. Trong console: `Object.keys(BR)`, và với mỗi mã `k` kiểm tra có đủ `AB[k]` (có `kieu`), `WTP[k]`, `HEX[k]`, `NOW_TIPS[k]`, `ECO[k]`, `AUGFIT[k]`, `AUGSETUP[k]`, `N.filter(n=>n.b===k).length === 8`; mọi tướng trong `COST` có trong `UTR`. **Nhanh nhất: gõ `kiemBai()`** (hoặc `kiemBai("mã")`): tự kiểm các bảng, lõi hợp bài, cách mở khóa và đội đứng thay. Chỉ được còn dòng "(lưu ý)".
5. Không có lỗi đỏ trong console (lỗi `ERR_CONNECTION_REFUSED` tới `18765` là bình thường khi `chup.py` chưa bật).
6. Bấm từng phím `1…n`: cây hiện đúng cột, bàn cờ và hộp xanh có nội dung, tab Chọn Lõi đúng bài.
7. Nếu thêm bài có tộc mới: chọn bài đó, xem lõi của tộc đó **không** bị báo "sai bài".
8. Nếu sửa `quet.py` phần vàng / máu: chạy `read_gold` / `read_hp` trên ảnh của 1 trận trong `anh/<trận>/` theo thứ tự giờ. Máu phải bắt đầu ở 100 và **chỉ giảm**, không có số lạ.
9. Nếu sửa phần đồng bộ (`/state`, `stApply`, `stPush`): mở trang với `?liveport=<cổng máy chủ giả>`, gửi `POST /state` với `by` khác (giả làm điện thoại) → trang phải đổi theo trong 1–2 giây; trang tự đổi → `GET /state` phải có bản mới; lượt mua do máy quét báo không bị tính 2 lần.
10. Nếu sửa `quet.py` phần vòng / cấp, hoặc đổi `RT` / `ROWS[i].r`: chạy `ScreenScanner.step` trên ảnh của vài trận theo thứ tự giờ. Vòng phải **chỉ tiến lên** (1-1, 1-2, … không nhảy lùi), cấp **chỉ tăng**. Trên trang (`?nolive=1`), đặt `window.LIVE_MOCK = {in_game:true, round:"4-2", level:5, gold:30, hp:71, …}` rồi gọi `pollLive()`: trang phải tự sang ô Cấp 5 và hiện lời khuyên lên cấp đúng mốc của bài (xem `LAST_SYNC.aug.lv_moc` sau `pushSync(true)`).
