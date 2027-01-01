// ===== Nhật ký phiên bản (hiện 1 lần mỗi khi có bản mới) =====
const CHANGELOG = [
  {
    ver: "2.3.0",
    ngay: "01/01/2027",
    tieuDe: "Overlay nổi đè lên TFT Mobile cho cả iOS (PiP) & Android (APK bong bóng nổi)",
    muc: [
      ["📺", "Cửa sổ nổi Picture-in-Picture (PiP) cho iPhone (iOS) & Android", "Bấm nút 📺 Nổi trên thanh công cụ để hiện cửa sổ nổi mini (bàn cờ 4×7 + việc cần làm + đồ ghép + tướng mua) đè trực tiếp lên TFT Mobile — không cần jailbreak hay cài app!"],
      ["🤖", "App Android Overlay bong bóng nổi + xuyên chạm (TFT-Coach-Android.apk)", "Cài file APK trên GitHub Releases lên máy Android: bong bóng nổi ở góc màn hình TFT Mobile, chạm mở bảng xếp đội hình, có nút 👻 Mờ xuyên chạm để bấm xuyên vào game! Chạy được cả Offline + đồng bộ Google Drive lẫn kết nối PC Wi-Fi."],
      ["📱", "Cài ra Màn hình chính như ứng dụng thật (PWA)", "Thêm manifest.json & icon 192/512px cho Safari iOS (Chia sẻ → Thêm vào MH chính) và Chrome Android."],
    ],
  },
  {
    ver: "2.2.1",
    ngay: "01/01/2027",
    tieuDe: "Nhiều Đội dự phòng xếp theo thứ tự ưu tiên #1 → #4",
    muc: [
      ["🛡", "Tạo tối đa 4 Đội dự phòng mỗi cấp (ưu tiên cao → thấp)", "Trong ➕ Bài của tôi, bấm + Dự phòng để thêm 🛡 #1, 🛡 #2, 🛡 #3, 🛡 #4; đặt tên gợi nhớ, bấm ⬆ Lên / ⬇ Xuống để đổi thứ tự ưu tiên bất kỳ lúc nào!"],
      ["🎯", "Tự chọn đội dự phòng thông minh trong trận", "Khi chưa ra tướng đắt của Đội chính, cây chính tự ưu tiên #1 trước và tự chuyển sang #2/#3 nếu bạn cầm sẵn nhiều tướng của đội đó hơn — hoặc bấm chuyển tay từng thẻ ngay trên bàn cờ!"],
      ["🏷", "Kết hợp trọn vẹn với ô \"Bất kỳ tộc\" & 1 trong 2 tướng", "Mỗi đội dự phòng đều có thể dùng ô 🏷 Bất kỳ tộc, cặp A / B, hoặc chỉ định tộc hệ dự phòng riêng để tool tự điền tướng ≤ 3v."],
    ],
  },
  {
    ver: "2.2.0",
    ngay: "01/01/2027",
    tieuDe: "Thông báo bản mới, Lịch sử phân tích trận, Giao diện Tối & Máy quét thông minh hơn",
    muc: [
      ["✨", "Báo thay đổi 1 lần khi lên bản mới", "Mỗi khi có phiên bản mới (hoặc phát hiện bản cài mới trên GitHub), tool hiện tóm tắt thay đổi đúng 1 lần; bấm Đã hiểu là không làm phiền lại."],
      ["🏷", "Điền ô \"Bất kỳ tướng thuộc tộc/hệ\" thẳng lên bàn cờ", "Trong ➕ Bài của tôi, bấm vào bất kỳ tướng nào (vd: Camille) → bấm 🏷 Đổi thành tộc bất kỳ (hoặc bấm 🏷 + Thả ô Bất kỳ tộc…) để đặt 1 ô nhận mọi tướng thuộc tộc đó, tự tính tộc và tự khoanh shop!"],
      ["☁", "Đồng bộ bài tự chế qua Google Drive", "Vào ➕ Bài của tôi → ☁ Đồng bộ Drive: đăng nhập nhanh bằng Mã đăng nhập + Mật khẩu, tự đồng bộ 2 chiều giữa máy tính, laptop và điện thoại trên chính Drive của bạn!"],
      ["📊", "Trung tâm Lịch sử & Chấm điểm sau trận", "Bấm 📊 Lịch sử trên thanh công cụ để xem Hạng TB, % Top 4, thống kê từng bài, biểu đồ Máu & Vàng theo vòng và nhận xét sai sót sau mỗi trận!"],
      ["🌙", "Giao diện Tối / Sáng (Dark Mode)", "Bấm nút 🌙 trên thanh trên cùng để chuyển sang giao diện tối dịu mắt khi chơi ban đêm trên màn 1920×1080."],
      ["🧩", "Dải Tộc kích hoạt + Rê chuột soi chiêu toàn trang", "Mỗi bàn cờ lục giác trên cây chính nay hiện luôn dải tộc đang bật; rê chuột vào bất kỳ tướng, đồ, tộc hay lõi nào ở đâu cũng hiện chỉ số & chiêu!"],
      ["🎓", "Tân thủ & Cao thủ nâng cấp", "Tân thủ thêm nhận diện vòng Quái / Đi chợ / Lõi + từ điển thuật ngữ A→Z; Cao thủ tính luôn xác suất roll đủ 1 / 2 / 3 bản theo vàng thật."],
      ["🔍", "Máy quét phát hiện shop ra Đôi, Vòng quái & Chuỗi thắng/thua", "Shop ra 2 bản cùng tướng giúp lên sao báo ngay ⚡ LÊN 2★ NGAY! (×2); HUD góc trái hiện chuỗi thắng 🔥 / thua ❄, vòng quái 👾 và cảnh báo tụt máu sâu."],
    ],
  },
  {
    ver: "2.1.0",
    ngay: "01/01/2027",
    tieuDe: "Nâng cấp toàn diện Bài của tôi, Tân thủ ↔ Cao thủ & Bộ cài Windows .exe",
    muc: [
      ["🎯", "Tự điền thông minh & Đội dự phòng", "Tick ★ tộc chơi chính để tự điền tướng lợi đội nhất; hỗ trợ 🛡 Đội dự phòng (đặc biệt Cấp 6 chưa ra 4v) và ô ⇄ 1 trong 2 tướng (A / B)."],
      ["📊", "% ra tướng & Số liệu live Patch 19.2b", "Hiện tỉ lệ 1v–5v ở từng cấp, chuẩn hóa toàn bộ chỉ số (0 dấu ?), chỉ số tướng gọn dạng icon SVG."],
      ["⚔", "4 vai trò, nhiều bộ đồ ưu tiên, linh kiện & đồ cần né", "Hỗ trợ Chủ lực / Phụ / Tank chính / Tank phụ, Bộ 1/2/3 + gắn đồ trùng, 🧩 Tổng hợp linh kiện, 🚫 Đồ cần né và lọc tướng theo hiệu ứng."],
      ["🚀", "Launcher 1 chạm & File cài .exe", "Icon mới, khởi động bằng TFT Coach.exe (Desktop / Start Menu) và bộ cài Windows dễ cài, dễ gỡ."],
    ],
  },
];

function semGt(a, b) {
  const p = s => String(s || "").replace(/^v/i, "").split(".").map(x => parseInt(x, 10) || 0);
  const x = p(a), y = p(b);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}

let _wnEl = null;
function dongBanMoi(luuKey, luuVal) {
  if (_wnEl) { _wnEl.remove(); _wnEl = null; }
  if (luuKey && luuVal) { try { localStorage.setItem(luuKey, luuVal); } catch (_) {} }
}

function moBanMoi(opts) {
  const o = opts || {};
  const remote = o.remote || null;
  const ver = typeof APP_VER !== "undefined" ? APP_VER : CHANGELOG[0].ver;
  const prev = o.prev || "";
  const luuKey = remote ? "tftSeenRemoteVer" : "tftSeenVer";
  const luuVal = remote ? remote.ver : ver;
  if (_wnEl) _wnEl.remove();
  const el = document.createElement("div");
  el.className = "wn-bg";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  if (remote) el.dataset.rver = remote.ver;
  el.setAttribute("aria-label", remote ? `Có bản cập nhật mới v${remote.ver}` : `Có gì mới ở TFT Coach v${ver}`);
  let body = "";
  if (remote) {
    const lines = String(remote.body || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 14);
    body = `<div class="wn-hd"><span class="wn-tag rem">🚀 BẢN MỚI TRÊN GITHUB</span><h2>${esc(remote.title || ("TFT Coach v" + remote.ver))}</h2><small>Bạn đang dùng v${esc(ver)} · Đã có bản v${esc(remote.ver)}</small></div>
      <div class="wn-list">${lines.length ? lines.map(l => `<p class="wn-rm">${esc(l.replace(/^#+\s*/, "").replace(/\*\*/g, ""))}</p>`).join("") : `<p class="wn-rm">Bản cập nhật mới đã sẵn sàng trên GitHub Releases.</p>`}</div>
      <div class="wn-ft">
        ${remote.exe_url ? `<a class="wn-go" href="${esc(remote.exe_url)}" target="_blank" rel="noopener">⬇ Tải bản cài mới (.exe)</a>` : ""}
        ${remote.url ? `<a class="wn-sec" href="${esc(remote.url)}" target="_blank" rel="noopener">Xem chi tiết trên GitHub ↗</a>` : ""}
        <button type="button" class="wn-ok" data-wnok="1">✓ Đã đọc</button>
      </div>`;
  } else {
    const moi = prev ? CHANGELOG.filter(c => semGt(c.ver, prev)) : [CHANGELOG[0]];
    const show = moi.length ? moi : [CHANGELOG[0]];
    const cu = CHANGELOG.filter(c => !show.includes(c));
    const renderVer = c => `<div class="wn-secb"><div class="wn-vh"><b>v${esc(c.ver)}</b><span>${esc(c.tieuDe)}</span><small>${esc(c.ngay)}</small></div>
      <ul>${c.muc.map(([ic, ten, ct]) => `<li><i>${ic}</i><div><b>${esc(ten)}</b><span>${esc(ct)}</span></div></li>`).join("")}</ul></div>`;
    body = `<div class="wn-hd"><span class="wn-tag">✨ CÓ GÌ MỚI · v${esc(ver)}</span><h2>TFT Coach vừa được nâng cấp!</h2><small>Thông báo này chỉ hiện 1 lần cho phiên bản v${esc(ver)} (mở lại bất kỳ lúc nào trong ? Hướng dẫn)</small></div>
      <div class="wn-list">${show.map(renderVer).join("")}${cu.length ? `<details class="wn-cu"><summary>Xem thay đổi các bản trước (${cu.length})</summary>${cu.map(renderVer).join("")}</details>` : ""}</div>
      <div class="wn-ft"><button type="button" class="wn-ok" data-wnok="1">✓ Đã hiểu, vào chơi luôn!</button></div>`;
  }
  el.innerHTML = `<div class="wn-box"><button type="button" class="wn-x" data-wnok="1" aria-label="Đóng">✕</button>${body}</div>`;
  el.addEventListener("click", e => {
    if (e.target === el || e.target.closest("[data-wnok]")) dongBanMoi(luuKey, luuVal);
  });
  document.body.appendChild(el);
  _wnEl = el;
}

function kiemBanMoi() {
  const ver = typeof APP_VER !== "undefined" ? APP_VER : CHANGELOG[0].ver;
  let prev = "";
  try { prev = localStorage.getItem("tftSeenVer") || ""; } catch (_) {}
  if (prev === ver) return;
  // Không đè lên khi đang mở màn hình Bài của tôi
  if (typeof bld !== "undefined" && !bld.hidden) return;
  moBanMoi({ prev });
}

function hienCapNhatXa(u) {
  if (!u || !u.ver) return;
  const ver = typeof APP_VER !== "undefined" ? APP_VER : CHANGELOG[0].ver;
  if (!semGt(u.ver, ver)) return;
  let da = "";
  try { da = localStorage.getItem("tftSeenRemoteVer") || ""; } catch (_) {}
  if (da === u.ver || _wnEl) return;
  moBanMoi({ remote: u });
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && _wnEl) {
    const isRem = !!_wnEl.querySelector(".wn-tag.rem");
    const ver = typeof APP_VER !== "undefined" ? APP_VER : CHANGELOG[0].ver;
    dongBanMoi(isRem ? "tftSeenRemoteVer" : "tftSeenVer", isRem ? (_wnEl.dataset.rver || ver) : ver);
  }
});
setTimeout(kiemBanMoi, 260);

// ===== Ngăn kéo Chọn Lõi, Hướng dẫn người mới / cao thủ & Hộp Bắt đầu trận =====
var HTAB = null;

function helpHtml() {
  const tab = HTAB || (typeof CHE_DO !== "undefined" && CHE_DO === "pro" ? "pro" : "moi");
  const ver = typeof APP_VER !== "undefined" ? APP_VER : "2.2.0";
  const tabs = `<div class="htabs">
    <button type="button" data-htab="moi" aria-pressed="${tab === "moi"}">🎓 Mới chơi TFT (từ số 0)</button>
    <button type="button" data-htab="tool" aria-pressed="${tab === "tool"}">🎯 Dùng TFT Coach</button>
    <button type="button" data-htab="pro" aria-pressed="${tab === "pro"}">⚔ Cẩm nang Cao thủ</button>
    <button type="button" data-wnopen="1" title="Xem lại nhật ký thay đổi phiên bản">✨ v${esc(ver)}</button>
  </div>`;
  const bangTiLe = typeof SHOP_ODDS !== "undefined" ? `<table class="htbl"><thead><tr><th>Cấp</th><th>1v</th><th>2v</th><th>3v</th><th>4v</th><th>5v</th></tr></thead><tbody>${SHOP_ODDS.map((o, i) => `<tr><td><b>Cấp ${i + 3}</b></td>${o.map(v => `<td>${v ? v + "%" : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table>` : "";

  if (tab === "moi") return tabs + `
<div class="help-card"><b>1. TFT (Đấu Trường Chân Lý) chơi thế nào trong 30 giây?</b>
<ul>
<li>8 người đấu vòng tròn. Ai hết <b>100 máu</b> trước bị loại, sống vào <b>Top 4</b> là thắng điểm!</li>
<li>Mỗi vòng bạn nhận <b>vàng</b> → dùng vàng <b>Mua tướng</b> ở cửa hàng bên dưới → kéo tướng lên bàn cờ; vào trận tướng <b>tự đánh</b>.</li>
<li><b>Lên sao:</b> mua đủ <b>3 con 1★ giống nhau</b> → tự gộp thành <b>2★</b> (mạnh gần gấp đôi); 3 con 2★ → <b>3★</b>.</li>
<li><b>Tộc / Hệ:</b> đặt nhiều tướng chung biểu tượng tộc lên bàn → kích hoạt sức mạnh chung cho cả đội (nhìn cột bên trái màn hình game).</li>
<li><b>Trang bị:</b> 2 <b>mảnh đồ</b> lắp lên cùng 1 tướng tự ghép thành <b>1 đồ hoàn chỉnh</b>. Mỗi tướng cầm tối đa <b>3 đồ</b>. Bán tướng 1★ <b>không lỗ vàng</b>, đồ trên tướng đó tự rơi về kho để lắp cho con khác!</li>
</ul></div>
<div class="help-card"><b>2. Luật Vàng &amp; Lợi tức (bí quyết lên rank nhanh nhất)</b>
<ul>
<li>Cuối mỗi vòng, cứ có <b>10 vàng</b> trong túi bạn được thưởng thêm <b>+1 vàng lãi</b>, tối đa <b>50 vàng = +5 vàng mỗi vòng</b>.</li>
<li><b>Đừng bấm Đổi lại (Roll) linh tinh ở đầu trận!</b> Hãy tích lên <b>50 vàng</b> rồi chỉ tiêu phần thừa trên 50v để mua XP lên cấp.</li>
<li><b>Ngoại lệ sống còn:</b> khi <b>Máu ≤ 40</b>, NGỪNG giữ lãi — dùng hết vàng lên cấp / roll nâng 2★ và ghép hết đồ ngay để khỏi bị loại!</li>
</ul></div>
<div class="help-card"><b>3. Khi nào bấm "Mua XP" lên cấp? (Mốc chuẩn mọi trận)</b>
<ul>
<li><b>Cấp 4</b> ở vòng <code>2-1</code> (khi có đội mạnh muốn thắng chuỗi) · <b>Cấp 5</b> ở <code>2-5</code> · <b>Cấp 6</b> ở <code>3-2</code> · <b>Cấp 7</b> ở <code>3-5</code> hoặc <code>4-1</code>.</li>
<li><b>Cấp 8</b> ở vòng <code>4-2</code>: đây là lúc <b>xả tiền (roll)</b> để tìm chủ lực 4 vàng lên 2★ và hoàn thiện đội hình!</li>
<li><b>Cấp 9</b> ở <code>5-1 / 5-2</code> (sau khi đội Cấp 8 đã 2★ ổn định) để thêm tướng 5 vàng gánh đội.</li>
</ul></div>
<div class="help-card"><b>4. Xếp vị trí &amp; Chia đồ cực dễ nhớ</b>
<ul>
<li><b>Tướng Đỡ đòn (Tank):</b> máu trâu / cận chiến (Vệ Sĩ, Dũng Sĩ, Cổ Điển…) → đứng <b>hàng 1 (trên cùng)</b> chắn đòn, cầm <b>đồ Giáp / Máu / Kháng phép</b>.</li>
<li><b>Chủ lực (Carry):</b> đánh xa / gây sát thương chính → đứng <b>hàng 4 (góc dưới cùng)</b>, cầm <b>đồ Sát thương (Kiếm/Cung/Găng) hoặc Phép (Gậy/Nước Mắt)</b>.</li>
<li>Đầu trận chưa ra chủ lực 4 vàng? Cứ cho 1 tướng rẻ <b>cầm hộ đồ</b> (tool đánh dấu sẵn), sau này mua được chủ lực thì bán con cầm hộ đi để chuyển đồ sang!</li>
</ul></div>
<div class="help-card"><b>5. Bảng % ra tướng theo cấp (Mùa 19)</b>
<small class="sm">Cấp 6 chỉ có 5% ra tướng 4v — chưa ra chủ lực là bình thường, cứ dùng <b>🛡 Đội dự phòng</b> trước!</small>
${bangTiLe}</div>
<div class="help-card"><b>6. Cách chơi với TFT Coach cho người mới (chỉ cần 3 bước!)</b>
<ul>
<li><b>Bước 1:</b> Bật nút <b>🎓 Tân thủ</b> trên thanh trên cùng → đầu <b>Bảng theo dõi</b> sẽ hiện khung xanh <b>"Hướng dẫn từng bước"</b> chỉ bạn làm gì ngay vòng này.</li>
<li><b>Bước 2:</b> Đầu trận chưa cần chốt bài: cứ mua tướng theo khung <b>★ MUA</b> mà tool khoanh trên màn hình game để giữ máu.</li>
<li><b>Bước 3:</b> Sau vòng <b>2-4</b> (hoặc khi ra lõi mở bài), bấm chốt bài tool gợi ý → từ đó cứ xếp đúng bàn cờ lục giác bên phải, ghép đồ theo bảng và bấm <b>Mua XP / Roll</b> đúng lúc tool khoanh khung!</li>
</ul></div>
<div class="help-card"><b>7. 📖 Từ điển nhanh các thuật ngữ hay gặp</b>
<ul>
<li><b>Lợi tức (Lãi):</b> Tiền thưởng cuối mỗi vòng — giữ 50v được tối đa +5v/vòng.</li>
<li><b>Roll (Đổi lại):</b> Tốn 2v làm mới 5 ô cửa hàng để tìm tướng cần.</li>
<li><b>Fast 8 / Fast 9:</b> Ít roll đầu trận, tích tiền đẩy nhanh lên Cấp 8–9 tìm tướng 4–5 vàng gánh đội.</li>
<li><b>Reroll:</b> Ở lại cấp thấp (5–6–7) dùng tiền dư trên 50v roll tướng 1–3 vàng lên 3★.</li>
<li><b>Chủ lực (Carry) / Đỡ đòn (Tank):</b> Con gây sát thương chính (đứng sau) và con chịu đòn chính (đứng hàng 1).</li>
<li><b>Slam đồ:</b> Ghép đồ sớm để thắng giao tranh giữ máu thay vì ôm mảnh chờ quá lâu.</li>
<li><b>Cầm hộ đồ:</b> Cho tướng rẻ mang đồ của chủ lực trước, sau mua được chủ lực thì bán tướng rẻ đi để chuyển đồ.</li>
<li><b>Bể tướng:</b> Tổng số bản mỗi tướng dùng chung cả 8 nhà — nhiều nhà tranh cùng 1 con sẽ khó roll ra hơn.</li>
</ul></div>`;

  if (tab === "pro") return tabs + `
<div class="help-card"><b>1. Chế độ ⚔ Cao thủ &amp; Máy tính Xác suất Roll</b>
<ul>
<li>Bấm nút <b>🎓 Tân thủ</b> trên thanh trên cùng để chuyển sang <b>⚔ Cao thủ</b>: mở khóa máy tính <b>⚡ Xác suất Roll trực tiếp</b> ngay trong Bảng theo dõi (tự cập nhật theo cấp thật và vàng thật từ màn hình game).</li>
<li>Chọn mức giá (<code>1v–5v</code>) và số bản bị lobby tranh để xem xác suất ra ít nhất 1 bản sau <b>1 / 5 / 10 / 15 / 20 lần roll</b> và chi phí trung bình — giúp quyết định roll ở Cấp 8 hay đẩy thẳng Cấp 9.</li>
<li><b>Bể tướng Mùa 19:</b> <code>1v: 30</code> · <code>2v: 25</code> · <code>3v: 18</code> · <code>4v: 10</code> · <code>5v: 9</code> bản mỗi tướng (tướng đã mở khóa mới vào bể).</li>
</ul>${bangTiLe}</div>
<div class="help-card"><b>2. Tối ưu Kinh tế, Nhịp lên cấp &amp; Giữ mảnh đồ</b>
<ul>
<li><b>Chờ lấy lãi (máu ≥ 70):</b> tới mốc Cấp 7–8 mà lên xong còn <code>&lt; 10v</code>, tool tự báo <code>CHƯA LÊN CẤP</code> để ăn thêm 1–2 vòng lãi 50v (trừ khi bạn chủ động bấm Mua XP).</li>
<li><b>Roll nâng 2★ trước khi lên 9:</b> máu <code>&lt; 50</code> mà chủ lực 4v vẫn 1★ thì ở lại Cấp 8 roll nâng 2★ trước, tránh lên 9 cạn vàng rồi chết ngay.</li>
<li><b>Đồ chuẩn vs Slam giữ máu:</b> tool giữ mảnh cho <b>3 đồ Chủ lực + Tank chính</b>; khi ôm ≥ 4 mảnh lẻ, giai đoạn 4 máu ≤ 75, hoặc từ giai đoạn 5 thì tự xả luật giữ mảnh để slam giữ máu.</li>
<li><b>Đội dự phòng &amp; ô A / B:</b> trong <b>➕ Bài của tôi</b>, tạo sẵn <b>🛡 Đội dự phòng</b> cho Cấp 6 (khi chưa ra 4v) và gắn <b>⇄ 1 trong 2 tướng</b> (<code>A / B</code>) để xoay linh hoạt không chết bài khi bị tranh.</li>
</ul></div>
<div class="help-card"><b>3. Tối ưu Bài của tôi &amp; Quét trực tiếp</b>
<ul>
<li><b>Tự lấy tướng thông minh:</b> tick <b>★ tộc chơi chính</b> (hoặc đặt Carry/Tank chính) rồi bấm <b>✓ Lấy luôn</b> — thuật toán beam-search tự tối ưu kích tối đa tộc hệ lợi cả đội (Biên Đạo, Vệ Sĩ, Hát Chính, Tốc Kích, Phi Thường, Jazz, R&amp;B…) + giữ mạch chuyển bài mượt.</li>
<li><b>Nhiều bộ đồ ưu tiên &amp; Đồ trùng:</b> đặt <code>Bộ 1 ★ / Bộ 2 / Bộ 3</code> (hỗ trợ 2–3 món giống nhau) + đánh dấu <b>🚫 Đồ cần né</b> để máy quét tự né ngay ở màn hình <b>Chọn Một</b> (Lò Rèn / Tạo Tác).</li>
<li><b>HUD mini trên game:</b> góc trên trái màn hình game hiện bài đang chơi, đội dự phòng, thiếu bao nhiêu vàng chạm mốc lãi tiếp theo và mốc lên cấp kế tiếp; thẻ shop nổi bật <b>⚡ LÊN 2★ / 3★ NGAY!</b> và <b>★ CHỦ LỰC</b>.</li>
</ul></div>
<div class="help-card"><b>4. Phím tắt nhanh</b>
<ul>
<li><code>1–9</code>: Chọn bài · <code>0</code>: Bắt đầu trận · <code>Space</code>: Sang cấp tiếp · <code>T</code>: Bảng theo dõi · <code>A</code>: Chọn Lõi · <code>H</code>: Hướng dẫn.</li>
<li>Trong game: <code>Ctrl+Alt+S</code> chụp ảnh hỏi (<code>_HOI</code>) · <code>Ctrl+Alt+O</code> ẩn/hiện khung · <code>Ctrl+Alt+Q</code> tắt TFT Coach.</li>
</ul></div>`;

  return tabs + `<div class="help-card"><b>Nguyên tắc vàng: Chốt 1 bài khi ĐỦ dữ kiện + khớp "When to play"</b>
<ul>
<li><b>1. Jhin Cổ Điển (bậc A · xả Cấp 8 rồi lên 9):</b> Không cần lõi. Mở <code>Katarina · Nasus · Renata · Samira</code> (4 Cổ Điển, đặt đủ từ đầu để mở Thresh) + <code>Kiếm B.F.</code>. Katarina cầm 2 đồ mở Samira; Cấp 8 để <b>Thresh đứng một mình hàng đầu</b> mở Vladimir!</li>
<li><b>2. Kayle Pentakill Rock (bậc A · xả Cấp 8 rồi lên 9):</b> Mở giống Morde (<code>Karthus · Olaf · Gnar</code>) nhưng <b>KHÔNG có lõi Pentakill</b>. Thêm Bard ở Cấp 6 → Cấp 7 mở Kayle; Cấp 8 xả ~60v roll Kayle · Yorick · Mel 2★.</li>
<li><b>3. Vayne Dũng Sĩ (bậc A · xả Cấp 8 rồi lên 9):</b> Không cần lõi. Mở <code>Olaf · Gnar · Taric</code> + đồ <code>Cung/Kiếm B.F./Găng</code>. Gnar cầm 2 đồ mở Samira. Cấp 7: <b>5★ Rock / Xạ Thuật Sư mở Vayne</b>, <b>5 Dũng Sĩ / Beach Pop khác nhau mở Zac</b>, <b>85v cuối 1 vòng mở Pyke</b>. Cấp 8 xả ~50v roll Vayne · Zac · Graves 2★, rồi <b>phải lên Cấp 9</b> thêm Twisted Fate sát Vayne.</li>
<li><b>4. Mordekaiser Pentakill (bậc A · xả Cấp 8 rồi lên 9):</b> Mở <code>3 Pentakill</code> (<code>Olaf · Gnar · Karthus</code>) hoặc ra <code>Cuồng Phong Tích Tụ / Nhạc Hội Pentakill</code> + <code>Gậy/Cung/Đai</code>. Lên 2★ <code>Olaf + Gnar + Karthus</code> đạt 9★ mở Morde ở 7! Cấp 8 thêm <b>Garen · Mel</b>, Cấp 9 thêm <b>Nidalee</b>.</li>
<li><b>5. Smeech Session (bậc A · Jazz Jinx):</b> Lõi <code>Tận Hưởng Nào / Song Sát Tốc Hành</code>, mở <code>3 Ionic Spark</code> hoặc đồ <code>Cung/Đai/Nước Mắt</code> (bài dự phòng khi không hợp bài nào ở trên).</li>
<li><b>6. 🎲 Xayah Cổ Phong (có điều kiện · săn Top 1):</b> CHỈ chơi khi có <code>Xayah</code> <b>trước vòng đi chợ 3-4</b> + đồ <code>Nước Mắt/Kiếm B.F.</code> + đang thắng. Để Xayah trên sân suốt để mở <b>Wukong · Janna · Lee Sin</b>. Đủ 4 Cổ Phong thì chọn Cuộn: <b>Quái Thú</b> = đường lên Cấp 11 (thua 2 trận liên tiếp là bị loại), <b>Thỉnh Nguyện</b> = an toàn.</li>
<li><b>7. 🎲 Ionic Spark (có điều kiện · săn Top 1):</b> CHỈ chơi khi ra <code>lõi Ionic Spark</code>, hoặc có 3 Ionic Spark mà 2 con đã 2★ và đang thắng. Cấp 7 mở Jinx = <b>7 Ionic Spark</b> (được vàng + Encore). Có lõi <code>Nhạc Hội Muôn Màu</code>: giữ 7 Ionic Spark 10 vòng rồi xếp đủ 10.</li>
</ul></div>
<div class="help-card"><b>➕ Bài của tôi: tự xếp bài, đội dự phòng &amp; bộ đồ ưu tiên</b>
<ul>
<li>Bấm <b>➕ Bài của tôi</b> trên thanh trên cùng để tự tạo bài hoặc sửa từ bài có sẵn.</li>
<li>Hỗ trợ: <b>★ Tộc chơi chính</b> + <b>✓ Lấy luôn</b> tự điền tướng lợi đội nhất, <b>🛡 Đội dự phòng</b> (cho Cấp 6 chưa ra 4v hoặc theo tộc bất kỳ), ô <b>⇄ 1 trong 2 tướng</b> (<code>A / B</code>), 4 vai trò (<b>⭐ Chủ lực · ☆ Phụ · 🛡 Tank chính · 🛡 Tank phụ</b>), <b>nhiều bộ đồ ưu tiên</b> + gắn <b>nhiều món giống nhau</b>, lọc tướng theo hiệu ứng (🔥 Giảm hồi máu, 🔮💔 Giảm kháng phép, ⚡ Khống chế…), <b>🧩 Tổng hợp linh kiện</b> và <b>🚫 Đồ cần né</b>.</li>
</ul></div>
<div class="help-card"><b>Khi nào chốt bài? Khi ĐỦ dữ kiện</b>
<ul>
<li>Hộp <b>Bắt đầu trận</b> có hàng <b>Dữ kiện chốt bài</b>: <code>Lõi 2-1</code> · <code>Tướng 3/3</code> · <code>Mảnh đồ 2/2</code> · <code>Shop 6/6 lượt</code>. Chưa đủ thì tool ghi <b>CHƯA CHỐT</b> và chỉ nói đang nghiêng bài nào.</li>
<li>Đủ hết (thường sau vòng đi chợ 2-4) → tool ghi <b>CHỐT ĐƯỢC</b>. Hạn chót là lên Cấp 5 (≈ 3-2). Ra <b>lõi mở bài</b> thì chốt luôn.</li>
<li><b>Shop hay ra:</b> TFT Coach tự đếm tướng hiện ở shop. Tướng hiện sớm / hiện nhiều thì sau này roll dễ ra, nên bài có tướng đó được cộng điểm. Tướng phải mở khóa: không tính lần hiện đầu tiên.</li>
</ul></div>
<div class="help-card"><b>Chọn lõi &amp; Ghép đồ</b>
<ul>
<li>Tool chấm lõi theo: <b>hợp bài</b> → <b>giai đoạn</b> (2-1 kinh tế / đồ, 4-2 chiến đấu) → <b>lõi đã chọn</b> → <b>đồ đang có</b>. Chọn xong bấm vào 1 trong <b>3 ảnh lõi</b> để tool nhớ.</li>
<li><b>Bảng theo dõi</b> chia rõ: <b>Ghép đồ ngay</b>, <b>Giữ lại</b> và <b>Đồ → gắn cho ai</b>. Dùng ô <b>🔍 Tìm nhanh</b> trên thanh trên cùng để bấm tướng/mảnh/đồ ngay mà không cần cuộn trang.</li>
</ul></div>
<div class="help-card"><b>Vòng, cấp, vàng, máu &amp; Xem trên điện thoại</b>
<ul>
<li>Ô xanh trên thanh công cụ hiện <b>vòng · cấp · 💰 vàng · ❤ máu</b>. Trang tự chuyển cấp theo game, khoanh khung Mua XP / Roll / Shop / Chọn Một + hiện thanh HUD nhỏ góc trên trái game.</li>
<li>Điện thoại <b>cùng Wi-Fi</b> mở Safari / Chrome vào địa chỉ <code>http://192.168.x.x:18765</code> để xem và tick đồng bộ thời gian thực với máy tính.</li>
<li><b>📺 Nổi đè lên TFT Mobile (iOS &amp; Android):</b> Bấm nút <b>📺 Nổi</b> trên thanh công cụ để mở cửa sổ Picture-in-Picture nổi ngay trên game (hiện bàn cờ mini, đồ ghép, tướng cần mua). Trên iPhone: dùng Safari và bấm <i>Chia sẻ → Thêm vào MH chính</i> để chạy toàn màn hình.</li>
<li><b>🤖 Android Overlay bong bóng nổi (APK riêng):</b> Tải <code>TFT-Coach-Android.apk</code> ở GitHub Releases cài lên máy Android để có bong bóng kéo thả, mở full bảng TFT Coach và chế độ <b>👻 Mờ xuyên chạm</b> ngay trên TFT Mobile!</li>
</ul></div>
<div class="help-card"><b>Phím tắt</b>
<ul>
<li><code>1–9</code>: Chọn bài · <code>0</code>: Bắt đầu trận · <code>Space</code>: Sang cấp tiếp · <code>T</code>: Bảng theo dõi · <code>A</code>: Chọn Lõi · <code>H</code>: Hướng dẫn.</li>
</ul></div>`;
}

// ----- Chọn Lõi (Drawer) -----
function loiAll() {
  const fromHero = LOIH.map(([n, bs, why]) => [AUG.find(a => a.n === n), bs, why]);
  const fromTrait = AUG
    .filter(a => !LOIH.some(x => x[0] === a.n))                           // đã ghi riêng ở LOIH thì không lặp lại theo tộc
    .filter(a => / (Crown|Circlet|Prismatic Tour\+?)$/.test(a.n) && Object.keys(TRB).some(t => a.n.startsWith(t + " ")))
    .map(a => {
      const t = Object.keys(TRB).find(k => a.n.startsWith(k + " "));
      return [a, TRB[t], `Lõi tộc ${t}`];
    });
  return [...fromHero, ...fromTrait].filter(x => x[0]);
}

// Bậc của lõi theo lượt chọn (TFTAcademy): "2-1 S · 3-2 A"
function augGd(n) {
  const g = typeof AUGST !== "undefined" ? AUGST[n] : "";
  if (!g) return "";
  return ["2-1", "3-2", "4-2"].map((l, i) => g[i] && g[i] !== "-" ? `${l} <b>${g[i]}</b>` : "").filter(Boolean).join(" · ");
}
function agRow(a, tag) {
  const v = AV[a.n];
  const img = v && v[1] ? `<img class="ai" src="https://cdn.metatft.com/file/metatft/augments/${v[1]}.png" alt="" onerror="this.remove()">` : "";
  return `<div class="ag" data-tt="l:${esc(a.n)}">${img}<span class="tr t-${a.t}">${a.t}</span><div><b>${esc(v ? v[0] : a.n)}</b>${tag ? `<em>${esc(tag)}</em>` : ""}<small>${RV[a.r] || "?"} · ${a.ty.map(x => TYV[x] || x).join(", ")}${v ? " · " + esc(a.n) : ""}${augGd(a.n) ? `<br>Theo lượt: ${augGd(a.n)}` : ""}</small></div></div>`;
}

function loiHtml(ok) {
  if (Object.keys(BR).length <= 1) return "";
  const list = loiAll().filter(x => ok(x[0]));
  if (!list.length) return "";
  const lockedNote = EARLY.lk && BR[EARLY.lk]
    ? ` Đang chốt theo lõi: <b style="color:${BR[EARLY.lk][1]}">${esc(BR[EARLY.lk][0])}</b> <button type="button" data-lk="">Bỏ chốt</button>`
    : "";
  const rows = list.map(([a, bs, why]) =>
    `<div class="lo">${agRow(a, why)}<span class="lb">${bs.map(b =>
      `<button type="button" data-lk="${b}" style="color:${BR[b][1]}" aria-pressed="${EARLY.lk === b}">${esc(BR[b][0])}</button>`
    ).join("") || "<i>bỏ qua</i>"}</span></div>`
  ).join("");
  return `<details class="loi"${AUGQ ? " open" : ""}><summary>Ra lõi này thì đi bài nào (${list.length} lõi)</summary><div class="sm">Bấm tên bài = chốt theo lõi.${lockedNote}</div>${rows}</details>`;
}

function augList() {
  const C = AB[AUGB];
  const q = AUGQ.trim().toLowerCase();
  const ok = a => (!AUGR || a.r === AUGR) && (!q || a.n.toLowerCase().includes(q) || (AV[a.n] && AV[a.n][0].toLowerCase().includes(q)));
  const recNames = new Set(C.rec.map(x => x[0]));
  const avoidSet = new Set(C.avoid || []);
  const myTrSet = new Set(C.tr || []);
  const spec = typeof TRAIT_SPEC !== "undefined" ? TRAIT_SPEC : {};
  const otherTr = typeof ALL_TRAITS !== "undefined" ? ALL_TRAITS.filter(t => !myTrSet.has(t)) : [];
  const isMyTr = a => C.tr.some(t => a.n.startsWith(t + " ")) || (spec[a.n] && myTrSet.has(spec[a.n]));
  const isBad = a => !recNames.has(a.n) && (avoidSet.has(a.n) || (spec[a.n] && !myTrSet.has(spec[a.n])) || otherTr.some(t => a.n.startsWith(t + " ")));

  const rec = C.rec.map(([n, tag]) => [AUG.find(a => a.n === n), tag]).filter(([a]) => a && ok(a));
  const trait = AUG.filter(a => !recNames.has(a.n) && isMyTr(a) && ok(a)).sort((a, b) => TR[a.t] - TR[b.t]);
  const bad = AUG.filter(a => isBad(a) && ok(a)).sort((a, b) => TR[a.t] - TR[b.t] || a.n.localeCompare(b.n));
  const priOf = a => Math.min(...a.ty.map(x => { const i = C.pri.indexOf(x); return i < 0 ? 9 : i; }));
  const rest = AUG.filter(a => !recNames.has(a.n) && !trait.includes(a) && !bad.includes(a) && ok(a)).sort((a, b) => TR[a.t] - TR[b.t] || priOf(a) - priOf(b) || a.n.localeCompare(b.n));
  const lim = q ? rest.length : 60;
  return `${loiHtml(ok)}
    ${rec.length ? `<h4>★ Khuyên dùng cho bài này (${rec.length})</h4>${rec.map(([a, tag]) => agRow(a, tag)).join("")}` : ""}
    ${trait.length ? `<h4>Lõi tộc/hệ của bài (${trait.length})</h4>${trait.map(a => agRow(a, "Đúng tộc/hệ")).join("")}` : ""}
    <h4>Lõi chung hợp bài (xếp theo bậc MetaTFT)</h4>${rest.slice(0, lim).map(a => agRow(a, "")).join("") || '<div class="sm">Không tìm thấy.</div>'}
    ${rest.length > lim ? `<div class="sm">…còn ${rest.length - lim} lõi, gõ tên để tìm.</div>` : ""}
    ${bad.length ? `<details class="loi" style="margin-top:10px"${q ? " open" : ""}><summary>✗ Lõi sai tộc/hệ — bỏ qua / đổi ngay (${bad.length})</summary>${bad.map(a => agRow(a, "Sai bài — ĐỔI")).join("")}</details>` : ""}`;
}

function augHtml() {
  if (!AUGB || !BR[AUGB]) AUGB = sel !== "all" ? sel : Object.keys(BR)[0];
  const C = AB[AUGB];
  const brBtns = Object.keys(BR).length > 1
    ? `<div class="seg" id="agb">${Object.entries(BR).map(([k, v]) =>
        `<button type="button" data-ab="${k}" style="color:${v[1]}" aria-pressed="${k === AUGB}">${esc(v[0])}</button>`
      ).join("")}</div>`
    : "";
  const rarBtns = [["", "Mọi bậc"], ["S", "Bạc"], ["G", "Vàng"], ["P", "Lăng kính"]].map(([k, l]) =>
    `<button type="button" data-ar="${k}" aria-pressed="${k === AUGR}">${l}</button>`
  ).join("");
  return `${brBtns}
    <div class="sm" style="margin:6px 0">${esc(C.stat)}<br>${esc(C.txt)}</div>
    <input id="aq" type="search" placeholder="Gõ tên lõi, ví dụ: thăng cấp, xúc xắc..." value="${esc(AUGQ)}" autocomplete="off">
    <div class="seg" id="agr">${rarBtns}</div>
    <div id="agl">${augList()}</div>`;
}

const dr = document.getElementById("dr");
const drb = document.getElementById("drb");
var DR = null;

function openDr(kind) {
  DR = kind;
  dr.hidden = false;
  dr.style.top = document.querySelector(".bar").offsetHeight + "px";
  document.getElementById("drt").textContent = kind === "help" ? "Hướng dẫn nhanh" : "Chọn Lõi theo bài";
  drb.innerHTML = kind === "help" ? helpHtml() : augHtml();
  document.getElementById("bAug").setAttribute("aria-pressed", kind === "aug");
  document.getElementById("bHelp").setAttribute("aria-pressed", kind === "help");
}

function closeDr() {
  DR = null;
  dr.hidden = true;
  document.getElementById("bAug").setAttribute("aria-pressed", false);
  document.getElementById("bHelp").setAttribute("aria-pressed", false);
}

document.getElementById("bAug").onclick = () => DR === "aug" ? closeDr() : openDr("aug");
document.getElementById("bHelp").onclick = () => DR === "help" ? closeDr() : openDr("help");
document.getElementById("drx").onclick = closeDr;

dr.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.wnopen) { moBanMoi({}); return; }
  if (b.dataset.htab) { HTAB = b.dataset.htab; drb.innerHTML = helpHtml(); dr.scrollTop = 0; return; }
  if (b.dataset.lk !== undefined) {
    if (b.dataset.lk) EARLY.lk = b.dataset.lk; else delete EARLY.lk;
    saveE();
    if (EARLY.lk) { AUGB = EARLY.lk; pick(EARLY.lk); }
    renderRoot();
    const st = dr.scrollTop;
    openDr("aug");
    dr.scrollTop = st;
    const d = dr.querySelector("details.loi");
    if (d) d.open = true;
    return;
  }
  if (b.dataset.go) { pick(b.dataset.go); AUGB = b.dataset.go; return; }
  if (b.dataset.ab !== undefined) {
    AUGB = b.dataset.ab;
    if (BR[AUGB] && sel !== AUGB) pick(AUGB);
    else openDr("aug");
    return;
  }
  if (b.dataset.ar !== undefined) {
    AUGR = b.dataset.ar;
    dr.querySelectorAll("[data-ar]").forEach(x => x.setAttribute("aria-pressed", x.dataset.ar === AUGR));
    document.getElementById("agl").innerHTML = augList();
  }
});
dr.addEventListener("input", e => {
  if (e.target.id === "aq") { AUGQ = e.target.value; document.getElementById("agl").innerHTML = augList(); }
});

// ----- Hộp Bắt đầu trận (root) & gợi ý bài -----
// 19/12/2026: lưới "Tướng có" hiện MỌI tướng (trước chỉ có tướng 1–3v của 10 bài). Người chơi nhặt được Zoe từ quái mà không có
// chỗ báo: tướng nhặt được không qua shop nên máy quét không thấy, phải tick tay. Con không thuộc bài nào: viền đứt (lớp "ngoai").
var MO = {};                                        // ngăn <details> đang mở (vẽ lại không bị tự đóng)
const _EUSET = new Set(EU);
const tuongCoTiles = (tu, den) => Object.keys(COST).filter(x => COST[x] >= tu && COST[x] <= den)
  .sort((a, b) => COST[a] - COST[b] || a.localeCompare(b))
  .map(x => { const h = tile("u", x, KC[COST[x]], uimg(x), ""); return COST[x] <= 3 && !_EUSET.has(x) ? h.replace('class="tl', 'class="tl ngoai') : h; }).join("");
document.addEventListener("toggle", e => { const d = e.target; if (d && d.dataset && d.dataset.mo && !d.dataset.timmo) MO[d.dataset.mo] = d.open; }, true);
function tile(kind, name, col, src, tag) {
  const v = (kind === "c" ? EARLY.c : EARLY.u)[name] || 0;
  return `<div class="tl${v ? "" : " off"}" style="--k:${col}" data-ten="${esc(name)}">
    <button type="button" class="tp" data-rk="${kind}" data-n="${esc(name)}" data-d="1" title="${esc(name)}" aria-label="Thêm ${esc(name)}"><img src="${src}" alt="${esc(name)}" loading="lazy" ${FB}>${tag ? `<span class="tg">${tag}</span>` : ""}</button>
    ${v ? `<span class="nb">${v}</span><button type="button" class="mn" data-rk="${kind}" data-n="${esc(name)}" data-d="-1" aria-label="Bớt ${esc(name)}">−</button>` : ""}
    <small>${esc(name)}</small>
  </div>`;
}

// Tộc nhìn thấy trong bảng tộc của game (bấm = +1 tướng có tộc đó)
// Tên tiếng Việt game đang hiện (thêm khi biết)
const TVI = { ...(typeof TVI0 !== "undefined" ? TVI0 : {}), Classical: "Cổ Điển", Frontman: "Hát Chính", Swiftstriker: "Tốc Kích", Slayer: "Đồ Tể", Arcanist: "Pháp Sư", Marksman: "Xạ Thuật Sư", Bodyguard: "Vệ Sĩ" };
const tocTen = t => TVI[t] ? `${TVI[t]} (${t})` : t;
// Tộc của các bài trong tool trước (tộc chính đứng đầu), sau đó các tộc khác của game
const TOC = (() => {
  const seen = [];
  for (let i = 0; i < 9; i++) Object.keys(BR).forEach(b => {
    const t = AB[b] && AB[b].tr[i];
    if (t && !seen.includes(t)) seen.push(t);
  });
  return seen;
})();
const TOC_KHAC = [...new Set(Object.values(typeof TRAIT_SPEC !== "undefined" ? TRAIT_SPEC : {}))].filter(t => t && !TOC.includes(t)).sort();
// Trọng số: tộc chính của bài (vị trí 1) nặng nhất, tộc phụ nhẹ dần
function tocHit(b) {
  const tr = (AB[b] && AB[b].tr) || [];
  return Object.entries(EARLY.t || {}).filter(([t, n]) => n && tr.includes(t)).map(([t, n]) => {
    const i = tr.indexOf(t);
    return { t, n, w: i === 0 ? 3 : i === 1 ? 1 : 0.6 };
  });
}
// Luôn trả lời "Nên đi bài nào" (kể cả khi chưa đủ điều kiện chốt)
function nghieng() {
  const ks = Object.keys(BR);
  if (ks.length <= 1) return null;
  const empty = !Object.keys(EARLY.u).length && !Object.keys(EARLY.c).length
    && !Object.values(EARLY.t || {}).some(Boolean) && !Object.keys(HAVE).length && !EARLY.lk
    && !ks.some(b => shopHit(b).some(x => x.n >= 2));
  if (empty) return { empty: true };
  // Bài có điều kiện (SANTOP) không xếp hạng chung: có dòng 🎲 riêng, trừ khi đã chốt theo lõi của bài đó
  const list = ks.filter(b => !SANTOP[b] || EARLY.lk === b).map(wtpEval).filter(Boolean)
    .map(x => ({ ...x, s2: x.score + (x.ready ? .6 : 0) - ks.indexOf(x.b) * 0.01 }))
    .sort((a, b) => b.s2 - a.s2);
  const why = x => [
    x.augOk ? "đúng lõi mở bài" : "",
    x.tHit.length ? x.tHit.map(h => h.n + " " + tocTen(h.t)).join(", ") : "",
    x.uHit.length ? "có " + x.uHit.join(", ") : "",
    x.iHit ? x.iHit + " mảnh đồ hợp" : "",
    x.sHit.length ? "shop hay ra " + x.sHit.map(h => h.u + " ×" + h.n).join(", ") : ""
  ].filter(Boolean).join(" · ") || "chưa khớp gì";
  const le = Object.entries(EARLY.t || {}).filter(([t, n]) => n && !TOC.includes(t)).map(([t]) => tocTen(t));
  return { top: list[0], alt: list[1], why, le };
}
function nghiengHtml() {
  const g = nghieng();
  if (!g) return "";
  // Đã bấm chốt bài: đứng yên ở bài đó, KHÔNG xếp hạng lại theo shop nữa (trước đây nhảy Morde ↔ Kayle / Vayne liên tục)
  if (sel !== "all" && BR[sel]) return `<div class="rs"><span class="rl">Nên đi</span><div class="pc" style="flex-direction:column;align-items:flex-start;gap:4px">
    <div><b style="color:var(--bench)">✓ ĐÃ CHỐT:</b> <button type="button" class="gob" style="--c:${BR[sel][1]}" data-go="${sel}" aria-pressed="true"><b>${esc(BR[sel][0])}</b></button> <span class="sm">cứ theo bài này tới cuối, tool không đổi gợi ý theo shop nữa.</span></div>
    ${santopCanhBaoHtml()}
    <small class="sm">Muốn đổi bài thật thì bấm <b>Chốt bài này</b> ở bảng When to play bên dưới.</small>
  </div></div>`;
  if (g.empty) return `<div class="rs"><span class="rl">Nên đi</span><div class="pc"><span class="sm" style="padding-top:6px">Chưa có dữ kiện. Đầu trận cứ <b>mua tướng mạnh giữ máu</b>; bấm tộc / tướng / mảnh đồ đang có để tool chọn bài. Chưa rõ thì nghiêng <b>${esc(BR[Object.keys(BR)[0]][0])}</b> (ưu tiên số 1).</span></div></div>`;
  const t = g.top, a = g.alt;
  const thieu = duKien().filter(x => !x.ok);
  const du = !!chot();
  const tt = du
    ? `<b style="color:var(--bench)">✓ CHỐT ĐƯỢC${EARLY.lk ? " (lõi mở bài)" : roRang(g) ? " (hơn hẳn)" : " (tới hạn 3-2)"}:</b>`
    : `<b style="color:#b45309">⏳ CHƯA CHỐT</b> <small>${esc(thieu.length ? "còn thiếu " + thieu.map(x => x.t).join(" · ") : "chưa bài nào hơn hẳn")}. Tạm nghiêng:</small>`;
  const btn = x => `<button type="button" class="gob" style="--c:${BR[x.b][1]}" data-go="${x.b}" aria-pressed="${sel === x.b}"><b>${esc(BR[x.b][0])}</b></button>`;
  return `<div class="rs"><span class="rl">Nên đi</span><div class="pc" style="flex-direction:column;align-items:flex-start;gap:4px">
    <div>${tt} ${btn(t)} <span class="sm">${esc(g.why(t))}${t.ready ? " · <b>khớp điều kiện mở bài</b>" : ""}</span></div>
    ${a && a.s2 > 0 ? `<div style="opacity:.8"><small>Dự phòng:</small> ${btn(a)} <span class="sm">${esc(g.why(a))}</span></div>` : ""}
    ${g.le.length ? `<small class="sm">${esc(g.le.join(", "))}: không thuộc bài nào trong tool → Ấn này gắn tạm cho ai cũng được, không quyết định bài.</small>` : ""}
    <small class="sm">${esc(t.r.note)}</small>
  </div></div>`;
}
// Dòng 🎲 "Săn Top 1": bài có điều kiện nào ĐỦ điều kiện thì hiện hình + nút bấm. Chưa đủ: hiện mờ còn thiếu gì (chữ nằm ở data-tip).
// gon = true: bản gọn cho Bảng theo dõi khi đang theo bài khác (chỉ hiện khi ĐỦ và chưa có chủ lực của bài đang theo).
function santopHtml(gon) {
  if (typeof SANTOP === "undefined" || STG > 3) return "";
  if (gon && (sel === "all" || SANTOP[sel] || HAVE[CARRY[sel]])) return "";
  const rows = Object.keys(SANTOP).filter(b => BR[b]).map(b => ({ b, dk: SANTOP[b].dk(), du: santopDu(b) })).filter(x => gon ? x.du : true);
  if (!rows.length) return "";
  const ic = ([ten, ok, tip]) => `<span class="stk${ok ? " ok" : ""}"${tipA((ok ? "✓ " : "Còn thiếu: ") + tip)}>${COST[ten] ? faceIc(ten) : `<b>${esc(ten)}</b>`}<i>${ok ? "✓" : "?"}</i></span>`;
  const body = rows.map(x => `<div class="str${x.du ? " du" : ""}" style="--c:${BR[x.b][1]}">${x.dk.map(ic).join("")}<span class="ar">→</span>${x.dk.some(d => d[0] === CARRY[x.b]) ? "" : faceIc(CARRY[x.b])}<button type="button" class="gob" style="--c:${BR[x.b][1]}" data-go="${x.b}" aria-pressed="${sel === x.b}"${tipA(SANTOP[x.b].loi)}><b>${esc(BR[x.b][0].split(" (")[0])}</b></button></div>`).join("");
  return gon
    ? `<div class="stb"><b${tipA("Bài có điều kiện: về nhất nhiều hơn nhưng thua cũng đậm hơn. Muốn liều thì bấm, không thì cứ theo bài đang chơi.")}>🎲 Đủ điều kiện săn Top 1</b>${body}</div>`
    : `<div class="rs"><span class="rl"${tipA("Bài có điều kiện: chỉ chơi khi đủ hết các ô ✓. Về nhất nhiều hơn nhưng thua cũng đậm hơn bài thường.")}>🎲 Săn Top 1</span><div class="pc" style="flex-direction:column;align-items:flex-start;gap:5px">${body}</div></div>`;
}
// Dòng "🎲 Đang gom": bài 🎲 còn cửa và đã cầm mảnh đầu tiên nhưng CHƯA đủ điều kiện. Hình: ô ✓ / ? → chủ lực, kèm con nên mua thêm.
// Hiện ở Bảng theo dõi (cả lúc chưa chốt lẫn lúc đang theo bài thường) để người chơi biết vì sao mấy con này không bị bảo bán.
function santopGomHtml() {
  if (typeof santopTheo !== "function") return "";
  const rows = santopTheo().filter(b => SANTOP[b].dang() && !santopDu(b));
  if (!rows.length) return "";
  const mua = new Set(santopMua());
  const ic = ([ten, ok, tip]) => `<span class="stk${ok ? " ok" : ""}"${tipA((ok ? "✓ " : "Còn thiếu: ") + tip)}>${COST[ten] ? faceIc(ten) : `<b>${esc(ten)}</b>`}<i>${ok ? "✓" : "?"}</i></span>`;
  const body = rows.map(b => {
    const them = SANTOP[b].gom().filter(u => mua.has(u));
    const dk = SANTOP[b].dk(), ten = BR[b][0].split(" (")[0];
    return `<div class="str du" style="--c:${BR[b][1]}">${dk.map(ic).join("")}<span class="ar"${tipA("Đủ hết ô ✓ thì đi được bài " + ten)}>→</span>${dk.some(d => d[0] === CARRY[b]) ? `<b class="gomt" style="color:${BR[b][1]}">${esc(ten)}</b>` : `<span${tipA("Bài " + ten)}>${faceIc(CARRY[b])}</span>`}`
      + ((SANTOP[b].raSan || []).filter(u => HAVE[u]).map(u => `<span class="gomm rs2"${tipA("Cho " + u + " RA SÂN ngay" + (sel === "all" ? "" : " (thay con yếu nhất đang đứng)") + ". " + (SANTOP[b].raSanTip || ""))}><b>RA SÂN</b>${faceIc(u)}</span>`).join(""))
      + (them.length ? `<span class="gomm"${tipA("Gặp ở shop thì MUA GIỮ: " + them.join(", ") + " (trong game tool khoanh ★ MUA GIỮ). Không gom đủ thì bán lại, 1★ bán không lỗ.")}>🛒${them.map(faceIc).join("")}</span>` : "") + `</div>`;
  }).join("");
  return `<div class="stb gom"><b${tipA("Bạn đang cầm mảnh của bài săn Top 1. GIỮ, đừng bán: đủ hết ô ✓ thì tool báo \"Đủ điều kiện\" để bạn đổi bài. Tới Cấp 7 hoặc máu dưới 60 mà chưa đủ thì tool thôi giữ, lúc đó bán đi.")}>🎲 Đang gom · giữ, đừng bán</b>${body}</div>`;
}
// Đang theo bài 🎲 mà CHƯA đủ điều kiện (chỉ xét tới Cấp 6; chốt theo lõi mở bài của chính bài đó thì thôi) → danh sách ô còn thiếu.
// Trận 16/12/2026: chọn Ban Nhạc Gọi Baron từ 1-2 khi chưa có Malzahar / Syndra → hạng 8; trước đây tool coi "đã chọn" là đủ, không báo gì.
function santopThieu() {
  if (typeof SANTOP === "undefined" || !SANTOP[sel] || STG > 3 || EARLY.lk === sel) return null;
  const th = SANTOP[sel].dk().filter(x => !x[1]);
  return th.length ? th : null;
}
// Khung đỏ: hình các ô còn thiếu → bài thường nên đi (chữ giải thích chỉ hiện khi rê chuột / chạm)
function santopCanhBaoHtml() {
  const th = santopThieu();
  if (!th) return "";
  const g = nghieng();
  const t = (g && g.top && g.top.b) || Object.keys(BR).find(b => !SANTOP[b]);
  if (!t) return "";
  const ic = ([ten, , tip]) => `<span class="stk"${tipA("Còn thiếu: " + tip)}>${COST[ten] ? faceIc(ten) : `<b>${esc(ten)}</b>`}<i>?</i></span>`;
  return `<div class="stw"${tipA("Bài 🎲 chỉ chơi khi đủ HẾT điều kiện. Chưa đủ mà vẫn chơi thì dễ về chót (16/12: Baron chưa có Malzahar / Syndra → hạng 8). Bấm bài bên phải để đổi sang bài thường.")}><b>⚠ 🎲 CHƯA ĐỦ</b>${th.map(ic).join("")}<span class="ar">→</span>${faceIc(CARRY[t])}<button type="button" class="gob" style="--c:${BR[t][1]}" data-go="${t}"><b>${esc(BR[t][0].split(" (")[0])}</b></button></div>`;
}
function tocChip(t) {
  const n = (EARLY.t || {})[t] || 0;
  const owners = Object.keys(BR).filter(b => AB[b].tr[0] === t);
  const col = owners.length ? BR[owners[0]][1] : TOC.includes(t) ? "var(--ink, #888)" : "var(--edge)";
  // Dùng kiểu "viên thuốc" (.pl): rộng theo chữ, không đè lên nhau
  return `<span class="pl${n ? " on" : ""}" style="--k:${col}" data-ten="${esc(tocTen(t) + " " + t)}" data-hien="${esc(tocTen(t))}"><button type="button" data-rk="t" data-n="${esc(t)}" data-d="1" title="Bấm thêm 1 tướng / Ấn ${esc(t)}">${esc(tocTen(t))}${n ? `<b>${n}</b>` : ""}</button>${n ? `<button type="button" class="mn" data-rk="t" data-n="${esc(t)}" data-d="-1" aria-label="Bớt ${esc(t)}">−</button>` : ""}</span>`;
}

// ----- Tướng hay ra ở shop (chup.py tự đếm từng thẻ mới hiện ở shop) -----
// Tướng hiện sớm / hiện nhiều = sau này roll rất dễ ra → cũng là 1 dữ kiện để chốt bài.
// Tướng phải MỞ KHÓA: lần ĐẦU hiện ở shop là do vừa mở khóa (vô tình) → không tính; các lần sau tính như tướng thường.
const KHOA = new Set([...Object.keys(typeof LHINT !== "undefined" ? LHINT : {}), ...(typeof TASKS !== "undefined" ? TASKS.map(t => t.u) : [])]);
const shopSeen = () => {
  const raw = (typeof LIVE_STATE !== "undefined" && LIVE_STATE.seen) || {}, out = {};
  Object.entries(raw).forEach(([u, n]) => { const t = tenTool(u); out[t] = (out[t] || 0) + n; });
  return out;
};
const shopN = u => { const n = shopSeen()[u] || 0; return KHOA.has(u) ? Math.max(0, n - 1) : n; };
const shopTotal = () => Object.values(shopSeen()).reduce((s, n) => s + n, 0);
function shopHit(b) {
  const r = typeof WTP !== "undefined" && WTP[b];
  return r ? r.units.map(u => ({ u, n: shopN(u) })).filter(x => x.n) : [];
}
function shopHtml() {
  const on = typeof LIVE_STATE !== "undefined" && LIVE_STATE.ok;
  const list = Object.keys(shopSeen()).filter(u => COST[u]).map(u => ({ u, n: shopN(u) })).filter(x => x.n >= 2)
    .sort((a, b) => b.n - a.n || COST[a.u] - COST[b.u]).slice(0, 10);
  const own = u => Object.keys(BR).find(b => WTP[b] && WTP[b].units.includes(u));
  const body = list.length
    ? `<div class="shr">${shopRaIcons(12)}</div>`
    : `<span class="sm" style="padding-top:6px">${on || shopTotal() ? "Chưa có tướng nào hiện ≥ 2 lần." : "Bật <b>TFT Coach</b> (icon chữ T) để tool tự đếm tướng hiện ở shop."}</span>`;
  return `<div class="rs"><span class="rl"${tipA("TFT Coach tự đếm số lần mỗi tướng hiện ở shop từ đầu trận. Hiện nhiều = sau này roll dễ ra. Viền màu = tướng mở bài của bài đó. (Tướng mở khóa: bỏ lần hiện đầu tiên.)")}>🔁 Shop hay ra</span><div class="pc">${body}</div></div>`;
}

// ----- Dữ kiện để chốt bài: ĐỦ HẾT + một bài HƠN HẲN mới chốt (hạn chót: vòng 3-2) -----
// Trước 17/12/2026 đủ dữ kiện là chốt luôn bài đứng đầu (thường ở 2-3, hơn kém nhau chút xíu cũng chốt) → cứ ra mấy bài dễ khớp.
const HON_HAN = 1;                               // bài đứng đầu phải hơn bài thứ nhì từng này điểm (AI đặt, thử bằng trận giả)
function duKien() {
  const nU = Object.keys(HAVE).filter(u => HAVE[u] && COST[u]).length;
  const nC = Object.values(EARLY.c).reduce((s, n) => s + n, 0) + 2 * Object.values(BUILT || {}).reduce((s, n) => s + (+n || 0), 0);
  const nS = shopTotal();
  const v = typeof vongHienTai === "function" ? vongHienTai() : null;
  const L = [
    { k: "loi", ok: !!(EARLY.lk || EARLY.a1), t: "Lõi 2-1", tip: "Chọn xong lõi đầu (vòng 2-1) thì bấm ô này. TFT Coach quét được lõi thì tự tick." },
    { k: "tuong", ok: nU >= 3, t: `Tướng ${Math.min(nU, 3)}/3`, tip: "Bấm tướng đang có ở hàng Tướng có (TFT Coach tự tick khi bạn mua)." },
    { k: "do", ok: nC >= 2, t: `Mảnh đồ ${Math.min(nC, 2)}/2`, tip: "Bấm mảnh đồ đang có. Nên chờ sau vòng đi chợ 2-4." }
  ];
  // Bài đứng đầu đã khớp điều kiện mở bài VÀ có nhiệm vụ phải tích từ đầu trận (TASKS ra:1: 4 Cổ Điển → Thresh): không chờ đếm đủ
  // shop nữa, chốt sớm để tích sớm (19/12/2026, người chơi: "chốt bài muộn nên mở Thresh lâu"). Mốc do AI đặt.
  const g0 = nghieng(), som = !!(g0 && g0.top && g0.top.ready && TASKS.some(t => t.b === g0.top.b && t.ra && !DONE[t.id]));
  if (nS > 0 || (typeof LIVE_STATE !== "undefined" && LIVE_STATE.ok))
    L.push({ k: "shop", ok: nS >= 30 || som, t: som && nS < 30 ? "Shop: không chờ (bài cần tích sớm)" : `Shop ${Math.min(6, Math.floor(nS / 5))}/6 lượt`, tip: "TFT Coach tự đếm tướng hiện ở shop (đủ 6 lượt là khoảng vòng 2-3). Bài phải tích nhiệm vụ từ đầu trận (Jhin: 4 Cổ Điển mở Thresh) đã khớp điều kiện mở bài thì không chờ ô này." });
  if (v) L.push({ k: "cho", ok: vongThu(v) > vongThu([2, 4]), t: "Đi chợ 2-4", tip: "Chờ qua vòng đi chợ 2-4: lấy thêm 1 tướng + 1 mảnh đồ rồi mới chốt." });
  return L;
}
// Hết hạn chờ: vòng 3-2 (đọc trên màn hình), không đọc được vòng thì tính từ ô Cấp 6
const hetHan = () => { const v = typeof vongHienTai === "function" ? vongHienTai() : null; return v ? vongThu(v) >= vongThu([3, 2]) : STG >= 3; };
// Bài đứng đầu đã rõ ràng chưa: khớp điều kiện mở bài VÀ hơn hẳn bài thứ nhì
const roRang = g => !!(g && g.top && g.top.ready && (!g.alt || g.top.s2 - g.alt.s2 >= HON_HAN));
function duKienHtml() {
  if (Object.keys(BR).length <= 1) return "";
  const L = duKien(), thieu = L.filter(x => !x.ok);
  const chips = L.map(x => x.k === "loi"
    ? `<button type="button" class="${x.ok ? "ok" : ""}" data-a1="1" title="${esc(x.tip)}">${x.ok ? "✓" : "○"} ${esc(x.t)}</button>`
    : `<span class="${x.ok ? "ok" : ""}" title="${esc(x.tip)}">${x.ok ? "✓" : "○"} ${esc(x.t)}</span>`).join("");
  const kl = EARLY.lk ? "Đã ra lõi mở bài → chốt luôn."
    : hetHan() ? "<b>Tới hạn (3-2) → chốt bài đang nghiêng nhất.</b>"
    : thieu.length ? "Chưa đủ → <b>CHƯA chốt</b>, lo giữ máu trước. Hạn chót: 3-2."
    : roRang(nghieng()) ? "<b>ĐỦ, có 1 bài hơn hẳn → chốt được rồi.</b>"
    : "Đủ dữ kiện nhưng <b>chưa bài nào hơn hẳn</b> → giữ máu tiếp, hạn chót 3-2.";
  return `<div class="rs"><span class="rl">Dữ kiện chốt bài</span><div class="pc dk">${chips}<small class="sm" style="width:100%">${kl}</small></div></div>`;
}

// ----- Chấm điểm "hợp bài nào" (viết lại 17/12/2026 cho CÔNG BẰNG) -----
// Trước đây cộng điểm theo số tướng trúng: bài có 5 tướng mở bài rẻ (Vayne, Ashe, Smeech) gần như lúc nào cũng trúng nhiều,
// bài có 3 tướng (Jhin) hay tướng 3v (Morde, Kayle) thua oan. Đo 2000 trận giả: Vayne 38%, Jhin 6%, Morde 4%.
// Giờ so với MỨC TRÚNG TÌNH CỜ: "đang có nhiều hơn bao nhiêu so với người cầm bừa ngần ấy tướng / mảnh đồ". Trúng con khó gặp thì nhiều điểm hơn.
// Trọng số (tướng 1 · đồ 0,8 · shop 0,4 · Ấn 0,6 · lõi 0,5) do AI đặt.
const BE_TUONG = c => Object.keys(COST).filter(u => COST[u] === c && !KHOA.has(u)).length;
const _BE = [1, 2, 3, 4, 5].reduce((m, c) => (m[c] = Math.max(1, BE_TUONG(c)), m), {});
// Đồ chuẩn của từng bài (để món ĐÃ GHÉP cũng tính là dữ kiện)
const DO_BAI = Object.fromEntries(Object.keys(BR).map(b => [b, new Set(N.filter(n => n.b === b && n.row >= 4).flatMap(n => n.ch.filter(c => c[2]).flatMap(c => split(c[0]).flatMap(u => ((UB_BAI[b] || {})[u] || UB[u] || []).slice(0, 3).map(x => x[0])))))]));
// Lõi hợp bài: trừ đi điểm trung bình của bài đó, để bài có danh sách lõi dài không được lợi
const LOI_TB = Object.fromEntries(Object.keys(BR).map(b => [b, typeof AUGFIT !== "undefined" && AUGFIT[b] ? Object.values(AUGFIT[b]).reduce((s, x) => s + x[0], 0) / Math.max(1, AUG.length) : 0]));
function tiLeCo() {                                // người cầm ngần này tướng thì trung bình có sẵn 1 con giá c với xác suất bao nhiêu
  const p = {};
  [1, 2, 3, 4, 5].forEach(c => {
    const n = Object.keys(COST).filter(u => COST[u] === c && !KHOA.has(u) && (HAVE[u] || (EARLY.u || {})[u])).length;
    p[c] = Math.max(.04, Math.min(.6, (n + .5) / (_BE[c] + 2)));
  });
  return p;
}
function wtpEval(b) {
  const r = typeof WTP !== "undefined" && WTP[b];
  if (!r) return null;
  const co = u => HAVE[u] || EARLY.u[u];
  const augOk = EARLY.lk === b;
  const uHit = r.units.filter(co);
  const iHit = r.items.reduce((s, c) => s + (EARLY.c[c] || 0), 0);
  // 1. Tướng: có / không có so với mức tình cờ. Con phải mở khóa thì không có cũng không trừ.
  const p = tiLeCo();
  let tong = 0, lech = 0;
  r.units.forEach(u => {
    if (KHOA.has(u) && !co(u)) return;
    const q = p[COST[u]] || .1;
    tong += (co(u) ? (HAVE[u] >= 2 ? 1.5 : 1) : 0) - q;
    lech += q * (1 - q);
  });
  const zU = lech ? tong / Math.sqrt(lech + .1) : 0;
  // 2. Đồ: mảnh đang có + món đã ghép
  const L = r.items.length / 8;
  let nC = Object.entries(EARLY.c || {}).reduce((s, [c, n]) => s + (c === "Xẻng" || c === "Chảo" ? 0 : n), 0), hC = iHit;
  Object.entries(BUILT || {}).forEach(([f0, n]) => { const f = gocDo(f0); if (REC[f] && n) { nC += 2 * n; if (DO_BAI[b].has(f)) hC += 2 * n; else hC += n * REC[f].filter(c => r.items.includes(c)).length * .5; } });
  const zI = (hC - nC * L) / Math.sqrt(nC * L * (1 - L) + .5);
  // 3. Shop hay ra: so với số lượt trung bình của tướng cùng giá
  const sHit = shopHit(b), seen = shopSeen(), tc = {};
  Object.keys(seen).forEach(u => { if (COST[u] && !KHOA.has(u)) tc[COST[u]] = (tc[COST[u]] || 0) + seen[u]; });
  let sT = 0, sE = 0;
  r.units.forEach(u => { if (KHOA.has(u)) return; const e = (tc[COST[u]] || 0) / _BE[COST[u]]; sT += Math.min(shopN(u), 5) - e; sE += e; });
  const sScore = Math.max(-2, Math.min(2, sT / Math.sqrt(sE + 1)));
  // 4. Ấn / tộc đã bấm · 5. Lõi đã chọn · 6. bài mạnh hơn ở rank thấp thì nhỉnh hơn chút
  const tHit = tocHit(b);
  const tScore = tHit.reduce((s, x) => s + x.w * x.n, 0) * .6;
  const lScore = Math.max(-1, Math.min(2, (EARLY.ag || []).reduce((s, a) => s + (((typeof AUGFIT !== "undefined" && AUGFIT[b] || {})[a.en] || [0])[0] - LOI_TB[b]), 0) * .5));
  const nen = METAL[b] ? (4.1 - METAL[b]) * 1.5 : 0;
  const unitOk = uHit.length >= r.minU, itemOk = iHit >= 2;
  const sao2 = uHit.some(u => HAVE[u] >= 2);
  // Khớp điều kiện mở bài: đủ số tướng VÀ (1 con đã 2★ hoặc có đồ hợp) · hoặc thiếu 1 con nhưng đủ đồ + 1 con 2★
  const ready = SANTOP[b] ? santopDu(b)
    : augOk || (!r.needAug && ((unitOk && (sao2 || hC >= 1)) || (uHit.length >= Math.max(2, r.minU - 1) && hC >= 2 && sao2)));
  // Morde và Kayle mở bài giống hệt nhau: chọn lõi 2-1 xong mà KHÔNG phải lõi Pentakill thì nghiêng Kayle (ghi chú WTP)
  const doi = (EARLY.a1 || (EARLY.ag || []).length) && !EARLY.lk ? (b === "mk" ? -.4 : b === "ky" ? .4 : 0) : 0;
  const score = doi + (augOk ? 10 : 0) + zU + zI * .8 + sScore * .4 + tScore + lScore + nen - (r.needAug && !augOk ? 3 : 0);
  return { b, r, augOk, uHit, iHit, tHit, sHit, sScore, unitOk, itemOk, ready, score, z: { zU, zI, sScore, tScore, lScore, nen } };
}

function wtpHtml() {
  if (typeof WTP === "undefined" || Object.keys(BR).length <= 1) return "";
  // Đã chốt: bài đang chọn đứng đầu, các bài khác giữ thứ tự cố định (không xếp lại theo điểm → bảng không nhảy)
  const ks = Object.keys(BR);
  const cards = ks.map(wtpEval).filter(Boolean).sort(sel !== "all" && BR[sel]
    ? (a, b) => ((b.b === sel) - (a.b === sel)) || (ks.indexOf(a.b) - ks.indexOf(b.b))
    : (a, b) => (b.ready - a.ready) || (b.score - a.score));
  return `<div class="wtp-wrap"><div class="wtp-hd"><b>Điều kiện chốt bài (When to play)</b><small>Đủ <b>dữ kiện</b> rồi mới chốt bài khớp nhất (ra lõi mở bài thì bấm trong <b>Chọn Lõi</b> để chốt luôn!)</small></div>
  <div class="wtp-grid">${cards.map(x => {
    const [nm, col] = BR[x.b];
    const stBadge = x.augOk
      ? `<span class="wtp-st ok">★ ĐÚNG LÕI MỞ BÀI!</span>`
      : x.ready
        ? `<span class="wtp-st ok">✓ KHỚP ĐIỀU KIỆN MỞ BÀI</span>`
        : SANTOP[x.b] ? `<span class="wtp-st warn">🎲 Chưa đủ điều kiện</span>`
        : (x.r.needAug ? `<span class="wtp-st warn">Cần Lõi Kinh Tế / 5v</span>` : `<span class="wtp-st">Chưa đủ</span>`);
    return `<div class="wtp-c${x.ready ? " rdy" : ""}${sel === x.b ? " on" : ""}" style="--c:${col}">
      <div class="wtp-top"><b>${esc(nm)}</b>${stBadge}</div>
      <div class="wtp-l"><i class="${x.augOk ? "ok" : ""}">Lõi:</i> ${esc(x.r.augTxt)}</div>
      <div class="wtp-l"><i class="${x.unitOk ? "ok" : ""}">Tướng (${x.uHit.length}/${x.r.minU}):</i> ${esc(x.r.unitTxt)}</div>
      <div class="wtp-l"><i class="${x.itemOk ? "ok" : ""}">Đồ (${x.iHit} mảnh):</i> ${esc(x.r.itemTxt)}</div>
      ${x.sHit.length ? `<div class="wtp-l"><i class="ok">Shop hay ra:</i> ${esc(x.sHit.map(h => h.u + " ×" + h.n).join(" · "))}</div>` : ""}
      <div class="wtp-ft"><small>${esc(x.r.note)}</small><button type="button" class="gob" style="--c:${col}" data-go="${x.b}" aria-pressed="${sel === x.b}">${sel === x.b ? "Đang chọn ✓" : "Chốt bài này ▶"}</button></div>
    </div>`;
  }).join("")}</div></div>`;
}

// (Đội giữ máu tạm + điểm mua: early.js)
// Đã chốt được (hoặc đã bấm chọn bài): chỉ cách xoay từ đội tạm sang bài
function xoayHtml(b) {
  if (!b || !BR[b] || STG > 3) return "";
  const cu = compU(b);
  const own = Object.keys(HAVE).filter(u => HAVE[u] && COST[u] && COST[u] < 5);
  const ban = own.filter(u => !cu.has(u)), giu = own.filter(u => cu.has(u));
  if (!ban.length) return "";
  return `<div class="rs"><span class="rl">Bắt đầu xoay</span><div class="pc" style="flex-direction:column;align-items:flex-start;gap:3px">
    <div class="sm"><b style="color:var(--bench)">Đã chốt được ${esc(BR[b][0])} → xoay dần, không bán hết một lúc.</b></div>
    <div class="sm">${giu.length ? `<b>Giữ:</b> ${esc(giu.join(", "))} · ` : ""}<b>Bán dần:</b> ${esc(ban.join(", "))}.</div>
    <div class="sm">Mỗi lần mua được 1 tướng của bài thì bán 1 tướng tạm (bàn luôn đủ người). Đồ trên tướng bị bán sẽ rơi về hàng chờ, gắn lại cho tướng của bài.</div>
  </div></div>`;
}

function chot() {
  if (Object.keys(BR).length <= 1) return null;
  if (EARLY.lk && BR[EARLY.lk]) return { b: EARLY.lk, why: "đúng Lõi mở bài (When to play)" };
  // Chỉ chốt khi ĐỦ HẾT dữ kiện (lõi 2-1, tướng, mảnh đồ, shop, qua đi chợ 2-4) và 1 bài hơn hẳn — hoặc đã tới hạn 3-2
  const han = hetHan();
  if (!han && duKien().some(x => !x.ok)) return null;
  const g = nghieng();
  if (!g || g.empty || (!han && !roRang(g))) return null;
  return { b: g.top.b, why: (roRang(g) ? "hơn hẳn các bài khác · " : "tới hạn 3-2 · ") + g.why(g.top) };
}

function rootHtml() {
  const ICOL = { AP: "#c2185b", AD: "#2f8fe0" };
  const c = chot();
  const early45Html = ERLY45.map(x =>
    `<div class="tl${HAVE[x] ? "" : " off"}" style="--k:${KC[COST[x]]}" data-ten="${esc(x)}">
      <label class="tp" style="position:relative;width:48px;height:48px;border:2.5px solid var(--k);border-radius:9px;overflow:hidden;display:grid;place-items:center;background:var(--panel)" title="${esc(x)} (${COST[x]} vàng)">
        <input type="checkbox" data-have="${esc(x)}"${HAVE[x] ? " checked" : ""}><img src="${uimg(x)}" alt="${esc(x)}" loading="lazy" ${FB}>
      </label>${HAVE[x] ? `<span class="nb" style="background:var(--bench)">✓</span>` : ""}<small>${esc(x)}</small>
    </div>`
  ).join("");

  return `<h2>Bắt đầu trận</h2>
<div class="rs"><span class="rl"${tipA("Gõ tên tướng / mảnh đồ / tộc (không dấu cũng được). Enter = bấm ô đầu tiên còn hiện, Esc = xóa.")}>Tìm</span><div class="pc">${timHtml("bd", "tìm tướng, đồ, tộc… rồi Enter")}</div></div>
<div class="rs"><span class="rl">Mảnh đồ</span><div class="pc big" data-timbox="bd">${CMP.map(([n, t]) => tile("c", n, ICOL[t] || "var(--edge)", cimg(n), t)).join("")}</div></div>
<div class="rs"><span class="rl">Tộc / Ấn đang có</span><div class="pc" data-timbox="bd">${TOC.map(tocChip).join("")}<details style="width:100%"><summary class="sm" style="cursor:pointer">Tộc khác (không thuộc bài nào)</summary><div class="pc" style="margin-top:4px">${TOC_KHAC.map(tocChip).join("")}</div></details></div></div>
<div class="rs"><span class="rl"${tipA("Bấm tướng đang có (mua ở shop thì TFT Coach tự tick). Tướng NHẶT ĐƯỢC từ quái / quả cầu thì tool không thấy: tự bấm ở đây, kể cả con không thuộc bài nào (viền đứt).")}>Tướng có</span><div class="pc big" data-timbox="bd">${tuongCoTiles(1, 3)}<details class="mo45" data-mo="u45"${MO.u45 ? " open" : ""} style="width:100%"><summary class="sm" style="cursor:pointer">Tướng 4–5 vàng (nhặt được từ quái / quả cầu)</summary><div class="pc big" style="margin-top:4px">${tuongCoTiles(4, 5)}</div></details></div></div>
${typeof augChonHtml === "function" && augChonHtml() ? `<div class="rs"><span class="rl">Lõi</span><div class="pc">${augChonHtml()}</div></div>` : ""}
${shopHtml()}
${duKienHtml()}
${nghiengHtml()}
${sel === "all" || SANTOP[sel] ? santopHtml(false) : ""}
${!c && sel === "all" && Object.keys(BR).length > 1 ? doiTamHtml() + doTamHtml(doiTam()) : ""}
${c && sel === "all" ? `<div class="rs"><span class="rl">Chốt bài</span><div class="pc"><button type="button" class="gob" style="--c:${BR[c.b][1]}" data-go="${c.b}" aria-pressed="${sel === c.b}"><b>CHỐT ${esc(BR[c.b][0])}</b></button><span class="sm" style="padding-top:6px">${esc(c.why)}</span></div></div>` : ""}
${xoayHtml(sel !== "all" ? sel : c ? c.b : "")}
${wtpHtml()}
<div class="rs"><span class="rl">Ra 4–5 vàng sớm</span><div class="pc big" data-timbox="bd">${early45Html}</div></div>
<button type="button" class="clr" data-rclr="1">Xóa đồ &amp; tướng đã bấm</button>`;
}

function renderRoot() {
  root.innerHTML = rootHtml();
  if (W) { rowY = []; layout(); apply(); }
}

root.style.textAlign = "left";
root.innerHTML = rootHtml();

root.addEventListener("click", e => {
  const tg = e.target.closest(".tog");
  if (tg && tg.dataset.tog) { cycleHave(tg.dataset.tog); refreshUI(); return; }
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.bantam) { syncHave(b.dataset.bantam, false); refreshUI(); return; }
  if (b.dataset.rk) {
    const isU = b.dataset.rk === "u";
    if (!EARLY.t) EARLY.t = {};
    const box = isU ? EARLY.u : b.dataset.rk === "t" ? EARLY.t : EARLY.c;
    const n = b.dataset.n;
    box[n] = Math.max(0, (box[n] || 0) + +b.dataset.d);
    if (!box[n]) delete box[n];
    if (isU) {
      if (box[n] >= 9) HAVE[n] = 3;
      else if (box[n] >= 3) HAVE[n] = 2;
      else if (box[n]) HAVE[n] = 1;
      else delete HAVE[n];
      saveJSON("tftHave", HAVE);
    }
    saveE();
    refreshUI();
    return;
  }
  if (b.dataset.agx != null) { (EARLY.ag || []).splice(+b.dataset.agx, 1); saveE(); refreshUI(); return; }
  if (b.dataset.agadd != null) { if (typeof augThem === "function") augThem(); return; }
  if (b.dataset.rslam) {                          // đã ghép món dùng chung lúc chưa chốt bài
    const f = b.dataset.rslam, to = b.dataset.to || "";
    if (to) IH[viTriKey(to, f)] = 1; else IH["Flex|" + f] = 1;      // nhớ món đang nằm trên ai (bàn Giữ máu và lúc chốt bài vẽ đúng người đó)
    BUILT[f] = (BUILT[f] || 0) + 1;
    REC[f].forEach(c => { EARLY.c[c] = Math.max(0, (EARLY.c[c] || 0) - 1); if (!EARLY.c[c]) delete EARLY.c[c]; });
    saveE(); saveT(); refreshUI();
    return;
  }
  if (b.dataset.a1) {
    if (EARLY.a1) delete EARLY.a1; else EARLY.a1 = 1;
    saveE();
    refreshUI();
    return;
  }
  if (b.dataset.rclr) {
    // Xóa hết đồ + tướng đã bấm (cả món đã ghép / đã gắn), GIỮ lõi đã chọn (trước đây ngược lại: mất lõi, còn đồ ghép)
    EARLY = { ...EARLY, c: {}, u: {}, t: {} };
    HAVE = {}; IH = {}; BUILT = {};
    if (typeof saveT === "function") saveT();
    try { localStorage.removeItem("tftHave"); } catch (_) {}
    saveE();
    refreshUI();
    return;
  }
  if (b.dataset.go) {
    pick(b.dataset.go);
    root.querySelectorAll(".gob").forEach(x => x.setAttribute("aria-pressed", x.dataset.go === sel));
  }
});

const ro = new ResizeObserver(() => { if (W) { rowY = []; layout(); apply(); } });
ro.observe(document.body);
