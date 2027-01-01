// ===== Cửa sổ nổi Picture-in-Picture (PiP) cho iOS (Safari), Android (Chrome) & Máy tính =====
// Vẽ bảng tóm tắt HD 640×360 lên <canvas> → phát ra <video> → bật PiP đè trực tiếp lên TFT Mobile!
// Hoạt động không cần jailbreak (iOS) và không cần cài app (Android/iOS). Chạm lại nút để tắt.

(function () {
  let _cv = null, _ctx = null, _vid = null, _on = false, _timer = 0, _hb = 0;

  function taoMedia() {
    if (_cv) return;
    _cv = document.createElement("canvas");
    _cv.width = 640;
    _cv.height = 360;
    _ctx = _cv.getContext("2d");

    _vid = document.createElement("video");
    _vid.id = "pipVid";
    _vid.muted = true;
    _vid.autoplay = true;
    _vid.playsInline = true;
    _vid.setAttribute("muted", "");
    _vid.setAttribute("autoplay", "");
    _vid.setAttribute("playsinline", "");
    _vid.setAttribute("webkit-playsinline", "");
    // Phải nằm TRONG khung nhìn (không âm tọa độ) để Safari iOS cho phép bật PiP
    _vid.style.cssText = "position:fixed;right:2px;bottom:2px;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:0";
    document.body.appendChild(_vid);

    const setSt = on => {
      _on = !!on;
      const b = document.getElementById("bPip");
      if (b) {
        b.textContent = _on ? "📺 Đang nổi" : "📺 Nổi";
        b.setAttribute("aria-pressed", _on);
      }
      clearInterval(_timer);
      if (_on) _timer = setInterval(vePip, 1200);
    };
    _vid.addEventListener("enterpictureinpicture", () => setSt(true));
    _vid.addEventListener("leavepictureinpicture", () => setSt(false));
    _vid.addEventListener("webkitpresentationmodechanged", () => {
      setSt(_vid.webkitPresentationMode === "picture-in-picture");
    });

    vePip();
    if (typeof _cv.captureStream === "function") {
      try {
        _vid.srcObject = _cv.captureStream(4);
        const p = _vid.play();
        if (p && p.catch) p.catch(() => {});
        setTimeout(vePip, 150);
      } catch (_) {}
    }
  }

  // Khởi động sẵn luồng video ẩn ngay ở cú chạm đầu tiên để lúc bấm "📺 Nổi" trên iOS Safari
  // có thể gọi PiP ĐỒNG BỘ (không await) mà không bị lỗi "not triggered by a user activation"
  function khoiDongSan() {
    taoMedia();
    vePip();
    if (_vid && _vid.paused) {
      try {
        const p = _vid.play();
        if (p && p.catch) p.catch(() => {});
      } catch (_) {}
    }
  }
  setTimeout(taoMedia, 400);
  ["touchstart", "pointerdown"].forEach(ev => document.addEventListener(ev, khoiDongSan, { once: true, passive: true }));

  function veHex(c, x, y, r, fill, stroke, dash) {
    c.save();
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      const px = x + r * Math.cos(a), py = y + r * Math.sin(a);
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (dash) c.setLineDash(dash);
    c.strokeStyle = stroke;
    c.lineWidth = 2.2;
    c.stroke();
    c.restore();
  }

  function bocDong(c, txt, maxW, maxLines) {
    const words = String(txt || "").split(/\s+/).filter(Boolean);
    const out = [];
    let cur = "";
    for (const w of words) {
      const t = cur ? cur + " " + w : w;
      if (c.measureText(t).width <= maxW) cur = t;
      else {
        if (cur) out.push(cur);
        cur = w;
        if (out.length >= maxLines) break;
      }
    }
    if (cur && out.length < maxLines) out.push(cur);
    return out;
  }

  function vePip() {
    if (!_ctx) return;
    const c = _ctx, W = 640, H = 360;
    const hasB = typeof sel !== "undefined" && sel !== "all" && typeof BR !== "undefined" && BR[sel];
    const col = hasB ? BR[sel][1] : "#38bdf8";
    const tenBai = hasB ? BR[sel][0].split(" (")[0] : "Chưa chốt bài";
    const cap = (typeof capHienTai === "function" && capHienTai()) || [3, 4, 5, 6, 7, 8, 9, 10][typeof STG !== "undefined" ? STG : 0] || 3;
    const vong = typeof LIVE_STATE !== "undefined" && LIVE_STATE.round ? LIVE_STATE.round : "";
    const vang = typeof LIVE_STATE !== "undefined" && LIVE_STATE.gold != null ? LIVE_STATE.gold : null;
    const mau = typeof LIVE_STATE !== "undefined" && LIVE_STATE.hp ? LIVE_STATE.hp : null;
    const streak = typeof LIVE_STATE !== "undefined" ? (LIVE_STATE.streak || 0) : 0;
    const altD = hasB && typeof altDang === "function" ? altDang(sel, STG) : null;

    // Nền tối độ tương phản cao
    c.fillStyle = "#0b1220";
    c.fillRect(0, 0, W, H);
    c.strokeStyle = col;
    c.lineWidth = 4;
    c.strokeRect(2, 2, W - 4, H - 4);

    // Thanh tiêu đề
    c.fillStyle = "#151f33";
    c.fillRect(4, 4, W - 8, 48);
    c.fillStyle = col;
    c.fillRect(4, 48, W - 8, 3);

    c.font = "800 20px 'Segoe UI', system-ui, sans-serif";
    c.fillStyle = "#f8fafc";
    c.textBaseline = "middle";
    const hdLeft = `${tenBai} · Cấp ${cap}${altD && altD.nhan ? " · " + altD.nhan.replace(/^🛡\s*/, "🛡") : ""}`;
    c.fillText(hdLeft.slice(0, 34), 16, 27);

    // Bên phải tiêu đề: Vòng · Vàng · Máu · Chuỗi
    const statParts = [];
    if (vong) statParts.push(vong);
    if (vang !== null) statParts.push("💰" + vang + "v");
    if (mau !== null) statParts.push("❤" + mau);
    if (streak >= 3) statParts.push("🔥+" + streak);
    else if (streak <= -3) statParts.push("❄" + streak);
    if (statParts.length) {
      c.font = "800 17px 'Segoe UI', system-ui, sans-serif";
      c.fillStyle = mau !== null && mau <= 40 ? "#f87171" : "#facc15";
      c.textAlign = "right";
      c.fillText(statParts.join("  "), W - 16, 27);
      c.textAlign = "left";
    }

    // ===== NỬA TRÁI: BÀN CỜ MINI 4×7 LỤC GIÁC =====
    c.fillStyle = "#11192b";
    c.fillRect(14, 62, 336, 284);
    c.strokeStyle = "#24324d";
    c.lineWidth = 1.5;
    c.strokeRect(14, 62, 336, 284);

    const hd = hasB && typeof hexOf === "function" ? hexOf(sel, STG, true) : null;
    const occ = new Map();
    if (hd && Array.isArray(hd.u)) hd.u.forEach(x => occ.set(x[0] + "," + x[1], x[2]));

    const R = 21, dx = 42, dy = 38, x0 = 46, y0 = 96;
    for (let r = 0; r < 4; r++) {
      for (let colI = 0; colI < 7; colI++) {
        const cx = x0 + colI * dx + (r % 2 ? dx / 2 : 0);
        const cy = y0 + r * dy;
        const raw = occ.get(r + "," + colI);
        if (!raw) {
          veHex(c, cx, cy, R - 1.5, "#192338", "#2a3855");
          continue;
        }
        const isToc = typeof laOToc === "function" && laOToc(raw);
        if (isToc) {
          const t = tocCuaO(raw), tn = ((typeof TVI0 !== "undefined" && TVI0[t]) || t).slice(0, 5);
          veHex(c, cx, cy, R - 1, "#0e4d64", "#22d3ee", [4, 3]);
          c.font = "800 11px 'Segoe UI', system-ui, sans-serif";
          c.fillStyle = "#e0f2fe";
          c.textAlign = "center";
          c.fillText(tn, cx, cy + 1);
          c.textAlign = "left";
          continue;
        }
        const u = (typeof pickedOf === "function" ? pickedOf(raw) : "") || (typeof split === "function" ? split(raw)[0] : raw);
        const g = (typeof COST !== "undefined" && COST[u]) || 1;
        const kc = (typeof KC !== "undefined" && KC[g]) || "#64748b";
        const hv = (typeof HAVE !== "undefined" && HAVE[u]) || 0;
        veHex(c, cx, cy, R - 1, hv ? kc : "#1e293b", kc);
        c.font = "800 11px 'Segoe UI', system-ui, sans-serif";
        c.fillStyle = "#ffffff";
        c.textAlign = "center";
        const sn = ((typeof SHORT_NM !== "undefined" && SHORT_NM[u]) || u).slice(0, 5);
        c.fillText(sn, cx, cy + (hv ? 4 : 1));
        if (hv) {
          c.font = "800 10px 'Segoe UI', system-ui, sans-serif";
          c.fillStyle = hv >= 2 ? "#fde047" : "#bbf7d0";
          c.fillText(hv >= 2 ? hv + "★" : "✓", cx, cy - 9);
        }
        c.textAlign = "left";
      }
    }

    // Dải tộc kích hoạt dưới bàn cờ mini
    if (hd && typeof demToc === "function" && typeof mocToc === "function") {
      const us = hd.u.map(x => (typeof laOToc === "function" && laOToc(x[2])) ? x[2] : ((typeof pickedOf === "function" ? pickedOf(x[2]) : "") || split(x[2])[0])).filter(u => COST[u] || (typeof laOToc === "function" && laOToc(u)));
      const anT = (typeof BAI_TC !== "undefined" && BAI_TC[sel] && BAI_TC[sel].anT) || {};
      const d = demToc(us, anT);
      const act = Object.keys(d).map(t => ({ t, n: d[t], m: mocToc(t) }))
        .filter(x => x.n >= x.m[0]).sort((a, b) => b.n - a.n).slice(0, 4);
      c.font = "700 13px 'Segoe UI', system-ui, sans-serif";
      c.fillStyle = "#cbd5e1";
      const trStr = act.map(x => `${x.n} ${(typeof TVI0 !== "undefined" && TVI0[x.t]) || x.t}`).join(" · ");
      c.fillText(trStr || "Chưa bật tộc", 24, 326);
    } else {
      c.font = "700 13px 'Segoe UI', system-ui, sans-serif";
      c.fillStyle = "#94a3b8";
      c.fillText("Chọn 1 bài để hiện bàn cờ xếp sẵn", 24, 326);
    }

    // ===== NỬA PHẢI: 3 THẺ HÀNH ĐỘNG NGAY =====
    const rx = 362, rw = 264;
    const veThe = (y, h, border, title, lines, tCol) => {
      c.fillStyle = "#131d31";
      c.fillRect(rx, y, rw, h);
      c.strokeStyle = border;
      c.lineWidth = 2;
      c.strokeRect(rx, y, rw, h);
      c.font = "800 13px 'Segoe UI', system-ui, sans-serif";
      c.fillStyle = tCol || border;
      c.fillText(title, rx + 10, y + 17);
      c.font = "600 14px 'Segoe UI', system-ui, sans-serif";
      c.fillStyle = "#f1f5f9";
      lines.forEach((ln, i) => c.fillText(ln, rx + 10, y + 38 + i * 20));
    };

    // Thẻ 1: Làm gì ngay lúc này
    let lamNgay = "Giữ máu, tích 50v lấy lãi.";
    if (mau !== null && mau <= 40) lamNgay = `MÁU ${mau} — XẢ TIỀN nâng 2★ & ghép hết đồ!`;
    else if (hasB) {
      const tips = altD && altD.tips ? altD.tips : (typeof NOW_TIPS !== "undefined" && NOW_TIPS[sel] && NOW_TIPS[sel][STG]) || [];
      if (tips.length) lamNgay = tips[0];
    } else if (typeof chot === "function") {
      const c0 = chot();
      if (c0) lamNgay = `Đủ dữ kiện → CHỐT ${BR[c0.b][0].split(" (")[0]}!`;
    }
    c.font = "600 14px 'Segoe UI', system-ui, sans-serif";
    veThe(62, 86, mau !== null && mau <= 40 ? "#ef4444" : "#38bdf8", "⚡ LÀM NGAY", bocDong(c, lamNgay, rw - 20, 2), mau !== null && mau <= 40 ? "#fca5a5" : "#38bdf8");

    // Thẻ 2: Ghép đồ / Đi chợ
    let doTxt = "Chưa có mảnh đồ ghép ngay.";
    if (hasB && typeof trkPlan === "function") {
      try {
        const P = trkPlan();
        if (P.now && P.now.length) {
          doTxt = "✓ Ghép: " + P.now.slice(0, 2).map(x => `${x.v} → ${x.u}`).join(" · ");
        } else if (P.next && P.next.length) {
          doTxt = "Chờ mảnh: " + P.next.slice(0, 2).map(x => `${x.v} (${x.need.join("+")})`).join(" · ");
        } else {
          doTxt = "✓ Đã đủ đồ chính của bài!";
        }
      } catch (_) {}
    }
    veThe(158, 90, "#22c55e", "⚔ ĐỒ GHÉP & ĐI CHỢ", bocDong(c, doTxt, rw - 20, 2), "#4ade80");

    // Thẻ 3: Tướng cần mua / tìm
    let muaTxt = "Mở TFT Coach để tự động gợi ý.";
    if (typeof getWantedUnits === "function") {
      const ws = getWantedUnits().slice(0, 6);
      if (ws.length) muaTxt = ws.join(" · ");
      else muaTxt = "✓ Đủ tướng cho cấp này — giữ vàng!";
    }
    veThe(258, 88, "#f59e0b", "🛒 TƯỚNG CẦN MUA", bocDong(c, muaTxt, rw - 20, 2), "#fbbf24");
    // Nhịp 1px giúp luồng captureStream trên Safari iOS luôn có khung hình mới
    _hb = (_hb + 1) & 1;
    c.fillStyle = _hb ? "#0b1220" : "#0c1322";
    c.fillRect(W - 3, H - 3, 2, 2);
  }

  function batPip() {
    taoMedia();
    vePip();
    if (!_vid.srcObject && typeof _cv.captureStream === "function") {
      try { _vid.srcObject = _cv.captureStream(4); } catch (_) {}
    }
    // Tắt nếu đang nổi
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture().catch(() => {});
      return;
    }
    if (_vid.webkitPresentationMode === "picture-in-picture") {
      try { _vid.webkitSetPresentationMode("inline"); } catch (_) {}
      return;
    }
    // Bắt buộc gọi play() KHÔNG await để KHÔNG mất user activation trên iOS Safari!
    if (_vid.paused) {
      try {
        const p = _vid.play();
        if (p && p.catch) p.catch(() => {});
      } catch (_) {}
    }
    if (_vid.readyState < 2) {
      const b = document.getElementById("bPip");
      if (b) { b.textContent = "📺 Bấm lại"; setTimeout(() => { if (!_on && b) b.textContent = "📺 Nổi"; }, 2500); }
      return;
    }
    // Gọi PiP ĐỒNG BỘ ngay trong cú bấm (ưu tiên API Safari iOS trước)
    try {
      if (typeof _vid.webkitSetPresentationMode === "function" &&
          (!_vid.webkitSupportsPresentationMode || _vid.webkitSupportsPresentationMode("picture-in-picture"))) {
        _vid.webkitSetPresentationMode("picture-in-picture");
        return;
      }
      if (document.pictureInPictureEnabled && typeof _vid.requestPictureInPicture === "function") {
        _vid.requestPictureInPicture().catch(err => {
          alert("Chưa bật được PiP: " + (err && err.message ? err.message : err) + "\nHãy thử bấm nút 📺 Nổi thêm 1 lần nữa!");
        });
        return;
      }
      alert("Trình duyệt này chưa hỗ trợ PiP.\n• Trên iPhone/iPad: mở bằng Safari (iOS 15+) và bấm 📺 Nổi.\n• Trên Android: mở bằng Chrome hoặc cài TFT-Coach-Android.apk!");
    } catch (err) {
      alert("Chưa bật được PiP: " + (err && err.message ? err.message : err) + "\nHãy bấm nút 📺 Nổi thêm 1 lần nữa!");
    }
  }

  const btn = document.getElementById("bPip");
  if (btn) btn.onclick = batPip;
  window.vePipOverlay = vePip;
  window.batPipOverlay = batPip;

  // Tự vẽ lại khung PiP mỗi khi bảng theo dõi cập nhật
  if (typeof renderTrk === "function") {
    const _orig = renderTrk;
    renderTrk = function () {
      _orig();
      if (_on) vePip();
    };
  }
})();
