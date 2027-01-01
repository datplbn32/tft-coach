// ===== Trung tâm Lịch sử Trận đấu & Phân tích sau trận (📊 Lịch sử) =====
// Đọc dữ liệu tổng hợp từ GET /history của chup.py (phân tích anh/<trận>/html_log.jsonl).
// Chế độ thử (?nolive=1): dùng window.HIST_MOCK nếu có, hoặc hiện hướng dẫn gọn.

let _hsEl = null, _hsData = null, _hsOpen = 0, _hsErr = "";

function dongHist() {
  if (_hsEl) { _hsEl.remove(); _hsEl = null; }
}

function hsChartSvg(pts) {
  if (!pts || pts.length < 2) return `<div class="sm">Chưa đủ dữ liệu đường máu/vàng cho trận này.</div>`;
  const W = 440, H = 132, P = { l: 28, r: 12, t: 12, b: 22 };
  const iw = W - P.l - P.r, ih = H - P.t - P.b;
  const maxG = Math.max(60, ...pts.map(p => p.g || 0));
  const x = i => P.l + (i / (pts.length - 1)) * iw;
  const yHp = v => P.t + ih - (Math.max(0, Math.min(100, v || 0)) / 100) * ih;
  const yG = v => P.t + ih - (Math.max(0, Math.min(maxG, v || 0)) / maxG) * ih;
  const line = fn => pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${fn(p).toFixed(1)}`).join(" ");
  const hpPts = pts.filter(p => typeof p.hp === "number");
  const gPts = pts.filter(p => typeof p.g === "number");
  const ticks = [0, Math.floor((pts.length - 1) / 2), pts.length - 1].filter((v, i, a) => a.indexOf(v) === i);
  return `<svg class="hs-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ Máu và Vàng theo vòng">
    <line x1="${P.l}" y1="${P.t}" x2="${P.l}" y2="${H - P.b}" stroke="var(--edge)"/>
    <line x1="${P.l}" y1="${H - P.b}" x2="${W - P.r}" y2="${H - P.b}" stroke="var(--edge)"/>
    <line x1="${P.l}" y1="${yHp(40).toFixed(1)}" x2="${W - P.r}" y2="${yHp(40).toFixed(1)}" stroke="#ef4444" stroke-dasharray="3 3" opacity=".45"/>
    <text x="${P.l - 4}" y="${P.t + 8}" text-anchor="end" font-size="9" fill="var(--mute)">100</text>
    <text x="${P.l - 4}" y="${yHp(40) + 3}" text-anchor="end" font-size="9" fill="#ef4444">40</text>
    <text x="${P.l - 4}" y="${H - P.b}" text-anchor="end" font-size="9" fill="var(--mute)">0</text>
    ${hpPts.length >= 2 ? `<path d="${line(p => yHp(p.hp))}" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-linejoin="round"/>` : ""}
    ${gPts.length >= 2 ? `<path d="${line(p => yG(p.g))}" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 2" stroke-linejoin="round"/>` : ""}
    ${ticks.map(i => `<text x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="9.5" fill="var(--mute)">${esc(pts[i].r || "")}</text>`).join("")}
  </svg>
  <div class="hs-leg"><span><i style="background:#ef4444"></i>Máu (❤)</span><span><i style="background:#f59e0b"></i>Vàng (💰)</span><span><i style="background:#ef4444;opacity:.45"></i>Ngưỡng xả tiền (40 máu)</span></div>`;
}

function hsHangBadge(h) {
  if (!h) return `<span class="hs-rk u">?</span>`;
  const cls = h === 1 ? "r1" : h <= 4 ? "r4" : "r8";
  const ic = h === 1 ? "🥇" : h === 2 ? "🥈" : h === 3 ? "🥉" : "#" + h;
  return `<span class="hs-rk ${cls}">${ic}</span>`;
}

function veHist() {
  if (!_hsEl) return;
  const d = _hsData;
  let body = "";
  if (_hsErr) {
    body = `<div class="drv-err">⚠ ${esc(_hsErr)}</div><p class="sm" style="margin-top:8px">Bật <b>TFT Coach</b> (icon chữ T / <code>TFT Coach.exe</code>) để đọc nhật ký trận đấu trong thư mục <code>anh/</code>.</p>`;
  } else if (!d) {
    body = `<p class="sm">⏳ Đang tải lịch sử trận đấu…</p>`;
  } else if (!d.matches || !d.matches.length) {
    body = `<div class="hs-emp"><b>Chưa có trận nào được ghi nhận</b><p>Chỉ cần bật <b>TFT Coach</b> khi vào trận TFT: sau mỗi ván, tool tự động lưu Hạng, Bài đã chơi, đường Máu / Vàng và nhận xét sai sót tại đây!</p></div>`;
  } else {
    const s = d.stats || {};
    const comps = d.comps || [];
    const cur = d.matches[_hsOpen] || d.matches[0];
    body = `<div class="hs-kpi">
      <div><b>${s.total || 0}</b><span>Số trận</span></div>
      <div><b>${s.avg ? s.avg.toFixed(2) : "—"}</b><span>Hạng TB</span></div>
      <div class="ok"><b>${s.top4_pct != null ? s.top4_pct + "%" : "—"}</b><span>Tỉ lệ Top 4</span></div>
      <div class="gold"><b>${s.top1_pct != null ? s.top1_pct + "%" : "—"}</b><span>Tỉ lệ Top 1</span></div>
      <div><b>${s.avg_ms ? s.avg_ms + "ms" : "—"}</b><span>Quét TB</span></div>
    </div>
    ${comps.length ? `<div class="hs-sec"><h4>Hiệu suất theo từng bài</h4><table class="htbl"><thead><tr><th>Bài</th><th>Trận</th><th>Hạng TB</th><th>Top 4</th><th>Top 1</th></tr></thead><tbody>${comps.map(c => `<tr><td><b>${esc(c.ten)}</b></td><td>${c.n}</td><td>${c.avg ? c.avg.toFixed(2) : "—"}</td><td>${c.top4}%</td><td>${c.top1}%</td></tr>`).join("")}</tbody></table></div>` : ""}
    <div class="hs-grid">
      <div class="hs-list"><h4>Trận gần đây (${d.matches.length})</h4>${d.matches.map((m, i) => `
        <button type="button" class="hs-it${i === _hsOpen ? " on" : ""}" data-hsi="${i}">
          ${hsHangBadge(m.hang)}
          <div><b>${esc(m.bai || "Chưa chốt bài")}</b><small>${esc(m.ngay)} · Cấp ${m.max_cap || "?"}${m.rolls ? ` · ${m.rolls} roll` : ""}</small></div>
        </button>`).join("")}</div>
      <div class="hs-det">
        <div class="hs-dh">${hsHangBadge(cur.hang)}<div><b>${esc(cur.bai || "Chưa chốt bài")}</b><small>${esc(cur.ngay)} · Vòng cuối ${esc(cur.vong_cuoi || "?")} · Cấp cao nhất ${cur.max_cap || "?"}${cur.rolls ? ` · ${cur.rolls} lượt roll` : ""}</small></div></div>
        ${cur.augs && cur.augs.length ? `<div class="hs-augs"><b>Lõi:</b> ${cur.augs.map(a => `<span>${esc(a)}</span>`).join("")}</div>` : ""}
        ${hsChartSvg(cur.pts)}
        ${cur.review && cur.review.length ? `<div class="hs-rev"><b>🎯 Coach nhận xét sau trận</b><ul>${cur.review.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}
      </div>
    </div>`;
  }
  _hsEl.innerHTML = `<div class="wn-box hs-box">
    <button type="button" class="wn-x" data-hsx="1" aria-label="Đóng">✕</button>
    <div class="wn-hd"><span class="wn-tag">📊 LỊCH SỬ &amp; PHÂN TÍCH SAU TRẬN</span><h2>Thống kê phong độ TFT của bạn</h2></div>
    <div class="hs-body">${body}</div>
  </div>`;
}

async function moHist() {
  _hsErr = ""; _hsData = null; _hsOpen = 0;
  if (_hsEl) _hsEl.remove();
  const el = document.createElement("div");
  el.className = "wn-bg";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Lịch sử trận đấu");
  el.addEventListener("click", e => {
    if (e.target === el || e.target.closest("[data-hsx]")) { dongHist(); return; }
    const b = e.target.closest("[data-hsi]");
    if (b) { _hsOpen = +b.dataset.hsi; veHist(); }
  });
  document.body.appendChild(el);
  _hsEl = el;
  veHist();

  if (NOLIVE) {
    _hsData = window.HIST_MOCK || { matches: [], comps: [], stats: {} };
    veHist();
    return;
  }
  try {
    const r = await fetch(LIVE_URL + "/history", { cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    _hsData = await r.json();
  } catch (_) {
    _hsErr = "Chưa kết nối được máy chủ TFT Coach (cổng 18765).";
  }
  veHist();
}

const _bHist = document.getElementById("bHist");
if (_bHist) _bHist.onclick = moHist;
document.addEventListener("keydown", e => { if (e.key === "Escape" && _hsEl) dongHist(); });
