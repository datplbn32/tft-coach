# TFT: cách chơi và ảnh trận

- `html/Cây lên cấp TFT.html`: cách chơi, mở bằng trình duyệt. Code và dữ liệu nằm trong `html/app/`.
- `chup.bat` (hoặc shortcut `TFT Coach`): chụp màn hình khi chơi để gửi Claude xem lại.
  - Tự chụp mỗi 15 giây khi TFT đang ở trước màn hình.
  - Ctrl+Alt+S: chụp ngay lúc muốn hỏi (ảnh có đuôi `_HOI`).
  - Ctrl+Alt+O: tắt/bật khung khoanh. Ctrl+Alt+Q: tắt.
  - Ảnh nằm ở `anh/<ngày_giờ>/`, mỗi trận một thư mục.

Cài trên máy khác: Python 3.12 và `python -m pip install pillow`.

---

# Checklist thêm / bỏ đội hình (dành cho AI)

Mỗi bài có một **mã 2 chữ** (ví dụ `mk`, `sm`, `vn`, `zv`). Gần như mọi bảng dữ liệu dùng mã này làm khóa.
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
| `HEX` | Bàn cờ lục giác 4×7 theo từng cấp | |
| `NOW_TIPS` | Hộp xanh "Làm gì ngay lúc này" theo cấp | |
| `GRP` | `ad` / `ap` | |
| `ROWS` | Lời dặn chung từng cấp | Có nhắc tên bài: sửa chữ |
| `N` | Các nút trên cây: `{b, c, row, ch, bench, note}` | `c` = cột, **phải trùng thứ tự trong `BR`** (0,1,2…), mỗi bài đủ `row` 0–7 |
| `UB` | 3 đồ chuẩn của từng chủ lực / tank | Theo tên tướng |
| `HOLD` | Tướng cầm hộ đồ → chuyển cho ai | |
| `LOCKT`, `LHINT`, `TASKS` | Tướng cần mở khóa (unlock) | `TASKS.id` nối với `LOCKT` |
| `GOI` | Gợi ý tướng theo cấp: khóa `<mã>3`, `<mã>4`, `<mã>5` | |
| `RL` | Vai trò tướng: `f` tuyến trước / `c` tuyến sau | Theo tên tướng |
| `ECO`, `ECOKT` | Kinh tế / lên cấp / roll từng cấp | `ECO[k]` đủ 8 dòng; `ECOKT` khi có lõi kinh tế |
| `CAP10` | Gợi ý thêm tướng ở Cấp 10+ (`c10`, `c11`, `c12`, `sp`) | |
| `RT` | Mốc giai đoạn RIÊNG từng cấp (8 ô, `null` = dùng mốc chung `ROWS[i].r`). **Bắt buộc đối chiếu với mục "Lên Cấp" trong ảnh guide**, nhất là bài reroll (lên cấp chậm hơn mốc chung) | Neeko từng bị hiện "Cấp 6 · 3-2" trong khi guide là 4-2 |
| `EMB` | Ấn tộc nên dùng | |
| `META` | Hạng trung bình | |
| `IR` | Mảnh đồ mở bài | |
| `FLEX` | Đồ dùng chung nhiều bài (cột 3 = `"all"` hoặc mã bài) | Kiểm tra chú thích có nhắc bài bị bỏ |
| `CARRY`, `TANKFIRST` | Chủ lực chính, có ưu tiên đồ tank trước không | |
| `IMGU` | Ảnh đặc biệt khi tên tướng không khớp CDN | Chỉ khi ảnh lỗi |

## B. `html/app/data-augments.js`: lõi

| Bảng | Nội dung | Ghi chú |
|---|---|---|
| `AB` | Mỗi bài: `tr` (tộc), `rec` (lõi nên lấy), `avoid`, `pri`, `advEarly`, `advLate`, `txt`, `stat` | **`tr` quyết định lõi tộc nào bị báo "ĐỔI (sai bài)"** trong `quet.py`. Ví dụ thêm bài K/DA thì phải có `"K/DA"` trong `tr` |
| `AUGB` | Bài mở sẵn ở tab Chọn Lõi | Đặt bằng bài ưu tiên số 1 |
| `LOIH` | "Ra lõi này thì đi bài nào" | Xóa mã bài bỏ khỏi mọi mảng; dòng nào rỗng thì xóa cả dòng |
| `TRB` | Tộc → các bài dùng tộc đó | |
| `TRAIT_SPEC` | Lõi đặc thù tộc → tộc | Thêm lõi của tộc mới nếu thiếu |

## C. Chỗ ghi chữ cứng

- `html/app/drawer.js` → `helpHtml()`: danh sách "Nguyên tắc vàng" đánh số 1., 2., … (đánh lại số) và "phím **1–n**".
- `html/app/data-comps.js` → `ROWS[0]`: dòng thứ tự ưu tiên + mảnh đồ mở bài (`t`).
- `html/Cây lên cấp TFT.html` → thẻ `<title>`: "**n Bài** Săn Top 1".
- `quet.py`: câu thông báo có nhắc số bài (tìm `grep -n "bài" quet.py`).
- `html/app/live.js` → `ALL_TRAITS`: thêm tộc mới nếu chưa có.

## D. Bắt trình duyệt tải bản mới

- `html/Cây lên cấp TFT.html`: đổi mọi `?v=...` sang mã mới (7 chỗ).
- `html/app/tree.js` → `COMP_VER`: đổi giá trị mới để xóa lựa chọn cũ đã lưu (bài đã chốt, cấp, đồ). **Bắt buộc khi thêm hoặc bỏ bài**, nếu không người dùng có thể kẹt ở mã bài đã bị xóa.

## E. Python (quét shop)

- `quet.py` không ghi tên bài, mọi thứ đến từ HTML qua cổng `18765`.
- `data/cards.npz`: mẫu chữ tên tướng. Tướng mới chỉ cần có trong `COST` là `quet.py` **tự học** sau vài lần thấy trên shop. Không cần sửa tay.

## F. Nhật ký (log) để cải thiện tool

Mọi thứ ghi chung vào `anh/<trận>/html_log.jsonl` (ngoài trận: `anh/html_log/<ngày>.jsonl`). Mỗi dòng là 1 JSON:
- Từ HTML (`tracker.js` → `logState`): `mo_tool`, `phien_ban` (= `COMP_VER`), `doi_nhanh`, `doi_cap`, `goi_y_chot`, `toc` (tộc người chơi bấm), `nen_di` (bài tool khuyên đi), `loi_mo_bai`, `them_tuong`/`bo_tuong`, `manh`, `da_ghep`, `xong`, `van_moi`, `loi_tool` (lỗi JS).
- Từ máy quét (`chup.py` → `log_quet`, có `"nguon":"quet"`): `shop` + `khoanh` (tướng được khoanh), `mua`, `loi` (3 lõi: tên, hạng, điểm, CHỌN/ĐỔI/TRÁNH, lý do) + `khuyen`.

Khi thêm bài mới: **đổi `COMP_VER`** để log phân biệt được bản cũ / mới. Khi thêm loại thông tin mới, ghi thêm khóa mới, **đừng đổi tên khóa cũ**.

## G. Ghi chú dự án

- `CLAUDE.md` → mục "Hiện tại": tên + mã các bài, thứ tự ưu tiên, patch.
- `PROJECT_MEMORY.md` → mục 1 (patch), mục 3 (mô tả từng bài), mục 4 (shop & lõi).

## Kiểm tra (bắt buộc)

1. `grep -n '\b<mã_bài_bỏ>\b' html/app/*.js`: **không còn kết quả** nào (khi bỏ bài).
2. `python -c "import ast;ast.parse(open('chup.py',encoding='utf-8').read())"` (và `quet.py`) nếu có sửa Python.
3. Chạy máy chủ tạm: `python -m http.server 8799 --directory html` (hoặc cấu hình `tft-html` trong `.claude/launch.json`), mở trang.
4. Trong console: `Object.keys(BR)`, và với mỗi mã `k` kiểm tra có đủ `AB[k]`, `WTP[k]`, `HEX[k]`, `NOW_TIPS[k]`, `ECO[k]`, `N.filter(n=>n.b===k).length === 8`.
5. Không có lỗi đỏ trong console (lỗi `ERR_CONNECTION_REFUSED` tới `18765` là bình thường khi `chup.py` chưa bật).
6. Bấm từng phím `1…n`: cây hiện đúng cột, bàn cờ và hộp xanh có nội dung, tab Chọn Lõi đúng bài.
7. Nếu thêm bài có tộc mới: chọn bài đó, xem lõi của tộc đó **không** bị báo "sai bài".
