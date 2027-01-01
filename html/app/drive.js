// ===== Đồng bộ bài tự chế qua Google Drive (đăng nhập nhanh bằng Mã đăng nhập + Mật khẩu) =====
// Dùng Google Apps Script chạy ngay trong Google Drive của chính người dùng (xem dong_bo_drive.gs).
// Khi chup.py đang bật: đi qua proxy nội bộ POST /drive và lưu cấu hình chung ở data/drive_sync.json (máy tính & điện thoại dùng chung).
// Khi mở file trực tiếp (không có chup.py): trình duyệt gọi thẳng Apps Script URL bằng text/plain CORS.

const DRIVE_KEY = "tftDriveSync";
// Bạn có thể dán sẵn link Web App mặc định vào dòng dưới rồi build lại để máy khác chỉ cần gõ Mã + Mật khẩu:
const DRIVE_DEFAULT_URL = "";

const DRIVE_GS_CODE = `// TFT Coach — Đồng bộ bài tự chế qua Google Drive của bạn
var FOLDER_NAME = "TFT Coach Sync";
function getSyncFolder_() { var it = DriveApp.getFoldersByName(FOLDER_NAME); return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME); }
function cleanUser_(u) { return String(u || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32); }
function hashPass_(u, p) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "tftcoach:" + u + ":" + String(p || ""), Utilities.Charset.UTF_8).map(function (b) { return ("0" + ((b + 256) % 256).toString(16)).slice(-2); }).join(""); }
function jsonOut_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return jsonOut_({ ok: true, app: "TFT Coach Drive Sync", ver: 1 }); }
function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var user = cleanUser_(body.user), pass = String(body.pass || ""), action = String(body.action || "sync");
    if (user.length < 2) return jsonOut_({ ok: false, err: "Mã đăng nhập cần ít nhất 2 ký tự (chữ không dấu hoặc số)." });
    if (pass.length < 1) return jsonOut_({ ok: false, err: "Vui lòng nhập mật khẩu." });
    var folder = getSyncFolder_(), fileName = "tft_" + user + ".json", files = folder.getFilesByName(fileName);
    var passHash = hashPass_(user, pass), incoming = body.data && typeof body.data === "object" ? body.data : null;
    if (!files.hasNext()) {
      var initData = incoming || { luc: Date.now(), bai: [], an: [] };
      folder.createFile(fileName, JSON.stringify({ user: user, passHash: passHash, updatedAt: Date.now(), data: initData }), MimeType.PLAIN_TEXT);
      return jsonOut_({ ok: true, created: true, dir: "push", user: user, data: initData });
    }
    var file = files.next(), rec = JSON.parse(file.getBlob().getDataAsString("UTF-8") || "{}");
    if (rec.passHash && rec.passHash !== passHash) return jsonOut_({ ok: false, err: "Sai mật khẩu cho mã đăng nhập \\"" + user + "\\"." });
    var saved = rec.data || { luc: 0, bai: [], an: [] };
    if (action === "pull") return jsonOut_({ ok: true, dir: "pull", user: user, data: saved });
    if (action === "push" && incoming) { rec.data = incoming; rec.updatedAt = Date.now(); file.setContent(JSON.stringify(rec)); return jsonOut_({ ok: true, dir: "push", user: user, data: incoming }); }
    var lLuc = Number((incoming && incoming.luc) || 0), rLuc = Number(saved.luc || 0);
    var lCnt = (incoming && Array.isArray(incoming.bai)) ? incoming.bai.length : 0, rCnt = Array.isArray(saved.bai) ? saved.bai.length : 0;
    if (incoming && (lLuc > rLuc || (rCnt === 0 && lCnt > 0 && lLuc >= rLuc))) { rec.data = incoming; rec.updatedAt = Date.now(); file.setContent(JSON.stringify(rec)); return jsonOut_({ ok: true, dir: "push", user: user, data: incoming }); }
    if (rLuc > lLuc || (lCnt === 0 && rCnt > 0)) return jsonOut_({ ok: true, dir: "pull", user: user, data: saved });
    return jsonOut_({ ok: true, dir: "same", user: user, data: saved });
  } catch (err) { return jsonOut_({ ok: false, err: "Lỗi Drive: " + String(err) }); }
}`;

let DRV = { url: DRIVE_DEFAULT_URL, user: "", pass: "", auto: true, last: 0, lastMsg: "" };
try {
  const s = JSON.parse(localStorage.getItem(DRIVE_KEY) || "null");
  if (s && typeof s === "object") DRV = Object.assign(DRV, s);
} catch (_) {}
if (!DRV.url && DRIVE_DEFAULT_URL) DRV.url = DRIVE_DEFAULT_URL;

function saveDrv(pushLocal) {
  try { localStorage.setItem(DRIVE_KEY, JSON.stringify(DRV)); } catch (_) {}
  if (pushLocal && !NOLIVE && typeof LIVE_STATE !== "undefined" && LIVE_STATE.ok) {
    fetch(LIVE_URL + "/drive/cfg", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: DRV.url, user: DRV.user, pass: DRV.pass, auto: !!DRV.auto }),
    }).catch(() => {});
  }
}

const drvDaLogin = () => !!(DRV.url && DRV.user && DRV.pass);
const drvDataNow = () => ({ luc: BAI.luc || Date.now(), bai: BAI.bai || [], an: BAI.an || [] });

async function drvCall(action, data, override) {
  const cfg = Object.assign({}, DRV, override || {});
  const url = String(cfg.url || "").trim();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/.test(url)) {
    return { ok: false, err: "Link Google Apps Script chưa đúng (phải có dạng https://script.google.com/macros/s/.../exec)." };
  }
  const payload = { url, action, user: String(cfg.user || "").trim(), pass: String(cfg.pass || ""), data: data || drvDataNow() };
  // Chế độ thử (?nolive=1) với mock
  if (NOLIVE && window.DRIVE_MOCK) return window.DRIVE_MOCK(payload);
  // Ưu tiên proxy qua chup.py để tránh mọi lỗi CORS / tường lửa trình duyệt
  if (!NOLIVE && typeof LIVE_STATE !== "undefined" && LIVE_STATE.ok) {
    try {
      const r = await fetch(LIVE_URL + "/drive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return await r.json();
    } catch (_) {}
  }
  // Dự phòng: gọi thẳng Apps Script bằng text/plain (simple CORS request)
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: payload.action, user: payload.user, pass: payload.pass, data: payload.data }),
    });
    return await r.json();
  } catch (e) {
    return { ok: false, err: "Không kết nối được Google Drive. Kiểm tra lại mạng và quyền 'Bất kỳ ai' (Anyone) khi triển khai Apps Script." };
  }
}

function apDungBaiDrive(g, bao) {
  if (!g || !Array.isArray(g.bai)) return false;
  const sach = g.bai.map(sachBai).filter(Boolean);
  const an = Array.isArray(g.an) ? g.an.filter(k => typeof k === "string") : [];
  const obj = { luc: Math.max(Number(g.luc) || Date.now(), BAI.luc + 1), bai: sach, an };
  try { localStorage.setItem(BAI_KEY, JSON.stringify(obj)); } catch (_) {}
  BAI.luc = obj.luc; BAI.bai = obj.bai; BAI.an = obj.an; BAI.moiHonFile = true;
  if (bao) { try { sessionStorage.setItem("tftBaiBao", bao); } catch (_) {} }
  const p = typeof guiBai === "function" ? guiBai() : Promise.resolve(false);
  Promise.race([p, new Promise(r => setTimeout(r, 1200))]).then(() => location.reload());
  return true;
}

function driveAutoPush(g) {
  if (!drvDaLogin() || !DRV.auto || NOLIVE) return;
  drvCall("push", g).then(res => {
    if (res && res.ok) { DRV.last = Date.now(); DRV.lastMsg = "Đã tự đẩy lên Drive"; saveDrv(false); }
  }).catch(() => {});
}

// Khởi động: kéo cấu hình Drive chung từ chup.py (nếu trình duyệt này chưa có) rồi tự đồng bộ nền 1 lần
(function () {
  if (NOLIVE) return;
  setTimeout(async () => {
    if (!drvDaLogin() && typeof LIVE_STATE !== "undefined" && LIVE_STATE.ok) {
      try {
        const r = await fetch(LIVE_URL + "/drive/cfg", { cache: "no-store" });
        if (r.ok) {
          const c = await r.json();
          if (c && c.url && c.user && c.pass) {
            DRV = Object.assign(DRV, c);
            saveDrv(false);
          }
        }
      } catch (_) {}
    }
    if (!drvDaLogin() || !DRV.auto) return;
    const res = await drvCall("sync", drvDataNow());
    if (!res || !res.ok) return;
    DRV.last = Date.now();
    if (res.dir === "pull" && res.data && Number(res.data.luc || 0) > (BAI.luc || 0)) {
      DRV.lastMsg = `Đã tải ${(res.data.bai || []).length} bài mới từ Drive`;
      saveDrv(false);
      if (!document.body.classList.contains("xepbai")) {
        apDungBaiDrive(res.data, `☁ Đã tự đồng bộ ${(res.data.bai || []).length} bài từ Google Drive (${DRV.user}).`);
      }
    } else {
      DRV.lastMsg = res.dir === "push" ? "Đã đẩy bản mới nhất lên Drive" : "Đã khớp với Drive";
      saveDrv(false);
    }
  }, 2400);
})();

// ----- Hộp thoại ☁ Đồng bộ Google Drive -----
let _drvEl = null, _drvMsg = "", _drvErr = "", _drvBusy = false, _drvShowUrl = false, _drvShowPass = false;

function dongDrive() {
  if (_drvEl) { _drvEl.remove(); _drvEl = null; }
}

function veDrive() {
  if (!_drvEl) return;
  const ok = drvDaLogin();
  const timeStr = DRV.last ? new Date(DRV.last).toLocaleString("vi-VN") : "chưa đồng bộ";
  const msgHtml = _drvErr ? `<div class="drv-err">⚠ ${esc(_drvErr)}</div>` : _drvMsg ? `<div class="drv-ok">✓ ${esc(_drvMsg)}</div>` : "";
  const guideHtml = `<details class="drv-gd"${!DRV.url ? " open" : ""}>
    <summary>📖 Cách lấy link Google Drive cá nhân (làm 1 lần duy nhất, ~1 phút)</summary>
    <ol>
      <li>Bấm nút bên dưới để chép mã, rồi mở <a href="https://script.google.com" target="_blank" rel="noopener">script.google.com ↗</a> → bấm <b>Dự án mới</b>.</li>
      <li>Xóa hết chữ có sẵn, dán mã vừa chép vào rồi bấm <b>Lưu</b> (<code>Ctrl+S</code>).</li>
      <li>Bấm <b>Triển khai (Deploy)</b> → <b>Tùy chọn triển khai mới</b> → chọn loại <b>Ứng dụng web (Web app)</b>.<br>
          Mục <i>Thực thi với tư cách</i> chọn <b>Tôi (Me)</b> · Mục <i>Ai có quyền truy cập</i> chọn <b>Bất kỳ ai (Anyone)</b> → bấm <b>Triển khai</b> và cấp quyền Drive.</li>
      <li>Chép <b>URL ứng dụng web</b> (dạng <code>https://script.google.com/macros/s/.../exec</code>) dán vào ô bên trên. Xong! Từ đó chỉ cần gõ <b>Mã đăng nhập + Mật khẩu</b> ở bất kỳ máy hay điện thoại nào.</li>
    </ol>
    <button type="button" class="drv-cp" data-drva="copy">📋 Chép mã Google Apps Script</button>
  </details>`;

  let body = "";
  if (ok) {
    body = `<div class="drv-card">
      <div class="drv-st"><span class="drv-dot"></span><b>Đã kết nối Drive: <u>${esc(DRV.user)}</u></b><small>Đồng bộ gần nhất: ${esc(timeStr)}${DRV.lastMsg ? " · " + esc(DRV.lastMsg) : ""}</small></div>
      <label class="drv-chk"><input type="checkbox" data-drva="auto"${DRV.auto ? " checked" : ""}> Tự đồng bộ mỗi khi Lưu bài / Mở trang</label>
      <div class="drv-btns">
        <button type="button" class="chinh" data-drva="sync"${_drvBusy ? " disabled" : ""}>${_drvBusy ? "⏳ Đang đồng bộ…" : "🔄 Đồng bộ 2 chiều"}</button>
        <button type="button" data-drva="push"${_drvBusy ? " disabled" : ""}>⬆ Đẩy máy lên Drive</button>
        <button type="button" data-drva="pull"${_drvBusy ? " disabled" : ""}>⬇ Tải từ Drive về máy</button>
        <button type="button" class="do" data-drva="logout">Đăng xuất</button>
      </div>
      <div class="drv-meta">Hiện trên máy: <b>${BAI.bai.length} bài tự chế</b> · Dữ liệu lưu trong thư mục <code>TFT Coach Sync</code> trên Google Drive của bạn.</div>
    </div>${msgHtml}${guideHtml}`;
  } else {
    const canHideUrl = !!(DRV.url && !_drvShowUrl);
    body = `<p class="drv-sub">Lưu và đồng bộ các bài tự chế qua <b>Google Drive của chính bạn</b>. Lần đầu gõ mã bất kỳ là tự tạo tài khoản mới luôn — không cần đăng ký rườm rà!</p>
      <form class="drv-form" autocomplete="off">
        <label><span>Mã đăng nhập</span><input id="drvUser" type="text" placeholder="vd: dat, yasuo99 (không dấu)" value="${esc(DRV.user)}" maxlength="32" required></label>
        <label><span>Mật khẩu</span><div class="drv-pw"><input id="drvPass" type="${_drvShowPass ? "text" : "password"}" placeholder="Nhập mật khẩu dễ nhớ" value="${esc(DRV.pass)}" maxlength="64" required><button type="button" data-drva="eye" title="Hiện / ẩn mật khẩu">${_drvShowPass ? "🙈" : "👁"}</button></div></label>
        ${canHideUrl
          ? `<div class="drv-urlok">✓ Đã lưu sẵn link Drive Web App <button type="button" data-drva="showurl">Đổi link</button></div>`
          : `<label><span>Link Google Drive Web App <small>(dán 1 lần duy nhất)</small></span><input id="drvUrl" type="url" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(DRV.url)}" required></label>`}
        <button type="submit" class="drv-subm"${_drvBusy ? " disabled" : ""}>${_drvBusy ? "⏳ Đang kết nối Google Drive…" : "☁ Đăng nhập & Đồng bộ ngay"}</button>
      </form>${msgHtml}${guideHtml}`;
  }

  _drvEl.innerHTML = `<div class="wn-box drv-box">
    <button type="button" class="wn-x" data-drva="close" aria-label="Đóng">✕</button>
    <div class="wn-hd"><span class="wn-tag">☁ GOOGLE DRIVE SYNC</span><h2>Đồng bộ bài tự chế qua Google Drive</h2></div>
    ${body}
  </div>`;
}

function moDrive() {
  _drvErr = ""; _drvMsg = ""; _drvBusy = false; _drvShowUrl = false;
  if (_drvEl) _drvEl.remove();
  const el = document.createElement("div");
  el.className = "wn-bg";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Đồng bộ Google Drive");
  el.addEventListener("click", async e => {
    if (e.target === el) { dongDrive(); return; }
    const b = e.target.closest("[data-drva]");
    if (!b) return;
    const act = b.dataset.drva;
    if (act === "close") { dongDrive(); return; }
    if (act === "eye") {
      const u = el.querySelector("#drvUser"), p = el.querySelector("#drvPass"), l = el.querySelector("#drvUrl");
      if (u) DRV.user = u.value; if (p) DRV.pass = p.value; if (l) DRV.url = l.value;
      _drvShowPass = !_drvShowPass; veDrive(); return;
    }
    if (act === "showurl") { _drvShowUrl = true; veDrive(); return; }
    if (act === "auto") { DRV.auto = !!b.checked; saveDrv(true); return; }
    if (act === "copy") {
      try { await navigator.clipboard.writeText(DRIVE_GS_CODE); _drvMsg = "Đã chép mã Google Apps Script vào bộ nhớ tạm! Mở script.google.com và nhấn Ctrl+V."; _drvErr = ""; }
      catch (_) { _drvErr = "Không chép tự động được — hãy mở file dong_bo_drive.gs trong thư mục TFT Coach để chép."; }
      veDrive(); return;
    }
    if (act === "logout") {
      DRV.user = ""; DRV.pass = ""; DRV.last = 0; DRV.lastMsg = "";
      saveDrv(true); _drvMsg = "Đã đăng xuất khỏi Drive (bài trên máy vẫn giữ nguyên)."; _drvErr = "";
      veDrive(); if (typeof veBld === "function" && !bld.hidden) veBld(); return;
    }
    if (act === "sync" || act === "push" || act === "pull") {
      _drvBusy = true; _drvErr = ""; _drvMsg = ""; veDrive();
      const res = await drvCall(act, drvDataNow());
      _drvBusy = false;
      if (!res || !res.ok) { _drvErr = (res && res.err) || "Đồng bộ thất bại."; veDrive(); return; }
      DRV.last = Date.now();
      if (res.dir === "pull" && res.data) {
        DRV.lastMsg = `Đã tải ${(res.data.bai || []).length} bài từ Drive`;
        saveDrv(true);
        apDungBaiDrive(res.data, `☁ Đã tải ${(res.data.bai || []).length} bài từ Google Drive (${DRV.user}).`);
        return;
      }
      DRV.lastMsg = res.dir === "push" ? `Đã lưu ${BAI.bai.length} bài lên Drive` : "Máy và Drive đã giống nhau";
      _drvMsg = DRV.lastMsg + "!";
      saveDrv(true); veDrive();
    }
  });
  el.addEventListener("submit", async e => {
    e.preventDefault();
    const u = (el.querySelector("#drvUser") || {}).value || "";
    const p = (el.querySelector("#drvPass") || {}).value || "";
    const lEl = el.querySelector("#drvUrl");
    const l = lEl ? lEl.value : DRV.url;
    DRV.user = u.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    DRV.pass = p;
    DRV.url = (l || "").trim();
    if (DRV.user.length < 2) { _drvErr = "Mã đăng nhập cần ít nhất 2 ký tự (chữ không dấu hoặc số)."; veDrive(); return; }
    _drvBusy = true; _drvErr = ""; _drvMsg = ""; veDrive();
    const res = await drvCall("sync", drvDataNow());
    _drvBusy = false;
    if (!res || !res.ok) { _drvErr = (res && res.err) || "Không đăng nhập được."; DRV.pass = ""; veDrive(); return; }
    DRV.last = Date.now();
    DRV.lastMsg = res.created ? "Đã tạo mới & lưu bài lên Drive" : res.dir === "pull" ? "Đã tải bài từ Drive" : "Đã đồng bộ lên Drive";
    saveDrv(true);
    if (typeof veBld === "function" && !bld.hidden) veBld();
    if (res.dir === "pull" && res.data && (res.data.bai || []).length) {
      apDungBaiDrive(res.data, `☁ Đã đăng nhập "${DRV.user}" và tải ${(res.data.bai || []).length} bài từ Google Drive!`);
      return;
    }
    _drvMsg = res.created
      ? `Đã tạo mã "${DRV.user}" trên Google Drive và lưu ${BAI.bai.length} bài của bạn!`
      : `Đã đăng nhập "${DRV.user}" và đồng bộ xong!`;
    veDrive();
  });
  document.body.appendChild(el);
  _drvEl = el;
  veDrive();
}

document.addEventListener("keydown", e => { if (e.key === "Escape" && _drvEl) dongDrive(); });
