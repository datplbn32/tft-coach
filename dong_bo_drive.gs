// =========================================================================
// TFT Coach — Đồng bộ bài tự chế qua Google Drive của chính bạn (Apps Script)
// Cách dùng (làm 1 lần duy nhất, mất ~1 phút):
//   1. Mở https://script.google.com  -> bấm "Dự án mới" (New project)
//   2. Xóa hết chữ cũ, dán toàn bộ đoạn mã này vào rồi bấm Lưu (Ctrl+S)
//   3. Bấm "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment)
//      - Loại: "Ứng dụng web" (Web app)
//      - Thực thi với tư cách: "Tôi" (Me)
//      - Ai có quyền truy cập: "Bất kỳ ai" (Anyone)
//   4. Bấm "Triển khai" -> cấp quyền Drive -> chép "URL ứng dụng web" dán vào
//      mục "☁ Đồng bộ Drive" trong TFT Coach. Xong! Từ đó chỉ cần Mã + Mật khẩu!
// =========================================================================

var FOLDER_NAME = "TFT Coach Sync";

function getSyncFolder_() {
  var it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function cleanUser_(u) {
  return String(u || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
}

function hashPass_(user, pass) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    "tftcoach:" + user + ":" + String(pass || ""),
    Utilities.Charset.UTF_8
  );
  return bytes.map(function (b) {
    return ("0" + ((b + 256) % 256).toString(16)).slice(-2);
  }).join("");
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonOut_({ ok: true, app: "TFT Coach Drive Sync", ver: 1 });
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var user = cleanUser_(body.user);
    var pass = String(body.pass || "");
    var action = String(body.action || "sync");
    if (user.length < 2) return jsonOut_({ ok: false, err: "Mã đăng nhập cần ít nhất 2 ký tự (chữ không dấu hoặc số)." });
    if (pass.length < 1) return jsonOut_({ ok: false, err: "Vui lòng nhập mật khẩu." });

    var folder = getSyncFolder_();
    var fileName = "tft_" + user + ".json";
    var files = folder.getFilesByName(fileName);
    var passHash = hashPass_(user, pass);
    var incoming = body.data && typeof body.data === "object" ? body.data : null;

    if (!files.hasNext()) {
      var initData = incoming || { luc: Date.now(), bai: [], an: [] };
      var recNew = { user: user, passHash: passHash, updatedAt: Date.now(), data: initData };
      folder.createFile(fileName, JSON.stringify(recNew), MimeType.PLAIN_TEXT);
      return jsonOut_({ ok: true, created: true, dir: "push", user: user, data: initData });
    }

    var file = files.next();
    var rec = JSON.parse(file.getBlob().getDataAsString("UTF-8") || "{}");
    if (rec.passHash && rec.passHash !== passHash) {
      return jsonOut_({ ok: false, err: "Sai mật khẩu cho mã đăng nhập \"" + user + "\"." });
    }
    var saved = rec.data || { luc: 0, bai: [], an: [] };

    if (action === "pull") {
      return jsonOut_({ ok: true, dir: "pull", user: user, data: saved });
    }

    if (action === "push" && incoming) {
      rec.data = incoming;
      rec.updatedAt = Date.now();
      file.setContent(JSON.stringify(rec));
      return jsonOut_({ ok: true, dir: "push", user: user, data: incoming });
    }

    // action === "sync": so dấu thời gian `luc` để bản mới hơn thắng
    var localLuc = Number((incoming && incoming.luc) || 0);
    var remoteLuc = Number(saved.luc || 0);
    var localCount = (incoming && Array.isArray(incoming.bai)) ? incoming.bai.length : 0;
    var remoteCount = Array.isArray(saved.bai) ? saved.bai.length : 0;

    if (incoming && (localLuc > remoteLuc || (remoteCount === 0 && localCount > 0 && localLuc >= remoteLuc))) {
      rec.data = incoming;
      rec.updatedAt = Date.now();
      file.setContent(JSON.stringify(rec));
      return jsonOut_({ ok: true, dir: "push", user: user, data: incoming });
    }
    if (remoteLuc > localLuc || (localCount === 0 && remoteCount > 0)) {
      return jsonOut_({ ok: true, dir: "pull", user: user, data: saved });
    }
    return jsonOut_({ ok: true, dir: "same", user: user, data: saved });
  } catch (err) {
    return jsonOut_({ ok: false, err: "Lỗi Drive: " + String(err) });
  }
}
