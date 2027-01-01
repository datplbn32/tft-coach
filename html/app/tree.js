// ===== 1. Trạng thái lưu trong localStorage =====
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function saveJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
}

// Tự dọn dữ liệu cũ trong localStorage khi đổi bộ đội hình
const COMP_VER = "top7_23_mobile";
const APP_VER = "2.3.0";
// Đổi giao diện Sáng / Tối (lưu vào localStorage "tftTheme")
(function () {
  let th = "";
  try { th = localStorage.getItem("tftTheme") || ""; } catch (_) {}
  if (th === "dark" || th === "light") document.documentElement.dataset.theme = th;
  const bt = document.getElementById("bTheme");
  const isDark = () => {
    const t = document.documentElement.dataset.theme;
    return t ? t === "dark" : matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  };
  const ve = () => {
    if (!bt) return;
    const d = isDark();
    bt.textContent = d ? "☀" : "🌙";
    bt.title = d ? "Đổi sang giao diện Sáng" : "Đổi sang giao diện Tối (dịu mắt ban đêm)";
    bt.setAttribute("aria-pressed", d);
  };
  ve();
  if (bt) bt.onclick = () => {
    const nx = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = nx;
    try { localStorage.setItem("tftTheme", nx); } catch (_) {}
    ve();
  };
})();
// Chỉ xóa khi BỘ BÀI đổi (thêm / bỏ / đổi thứ tự bài). Bản cập nhật lặt vặt thì GIỮ dữ liệu đang chơi:
// trận 11/12/2026 người chơi bị mất hết ô đã tick 2 lần giữa trận vì tool được cập nhật lúc đang chơi.
// Bài tự chế (custom.js) không tính vào đây: người chơi thêm / xóa bài của mình thì dữ liệu đang chơi vẫn còn.
const COMP_KEYS = BAI_SAN.join(",");      // gồm cả bài người chơi đã bỏ: bỏ / hiện lại bài không làm mất dữ liệu đang chơi
try {
  if (localStorage.getItem("tftCompVer") !== COMP_VER) {
    if (localStorage.getItem("tftCompKeys") !== COMP_KEYS)
      ["tftBranch", "tftPick", "tftDone", "tftHave", "tftL2", "tftStg", "tftAll", "tftEarly", "tftItHave", "tftBuilt"].forEach(k => localStorage.removeItem(k));
    localStorage.setItem("tftCompKeys", COMP_KEYS);
    localStorage.setItem("tftCompVer", COMP_VER);
  }
} catch (_) {}

// Chế độ thử (thêm ?nolive=1 vào địa chỉ): KHÔNG gửi / nhận gì với chup.py → thử tool không làm bẩn nhật ký trận thật.
const NOLIVE = /[?&]nolive=1\b/.test(location.search);
// Địa chỉ chup.py: mở trang qua chup.py (http://<máy tính>:18765 — kể cả từ điện thoại cùng Wi-Fi) thì nối thẳng về máy đó;
// mở bằng file trên máy tính thì nối 127.0.0.1.
// Màn hình hẹp (điện thoại): xếp dọc 1 cột, Bảng theo dõi rộng hết màn hình
const MOBI = () => innerWidth <= 700;
// ?liveport=<cổng>: chỉ để thử với một chup.py giả ở cổng khác (không đụng chup.py thật của người chơi).
const _LIVE_PORT = (location.search.match(/[?&]liveport=(\d{4,5})\b/) || [])[1];
const LIVE_URL = _LIVE_PORT ? "http://127.0.0.1:" + _LIVE_PORT
  : location.protocol === "http:" && location.port === "18765" ? location.origin : "http://127.0.0.1:18765";

// ===== Ô tìm kiếm cho các lưới nhập liệu (tướng / đồ / tộc) =====
// Người chơi (19/12/2026): "các ô nhập liệu ở web nên có tìm kiếm". Mỗi lưới có 1 ô 🔍, gõ không dấu cũng được ("thu tuong", "ksante").
// Enter = bấm ô ĐẦU TIÊN còn khớp rồi xóa chữ để gõ con tiếp theo · Esc = xóa chữ.
// Ô / nút muốn tìm được thì có data-ten="tên"; khối chứa chúng có data-timbox="<id ô tìm>" (thêm data-timkieu="mo": làm mờ thay vì ẩn).
// Trang vẽ lại liên tục (innerHTML) nên chữ đang gõ nằm ở TIM; mỗi lần trang đổi thì lọc lại và trả con trỏ về ô đang gõ.
const TIM = {};
let TIM_F = null;
const boDau = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
function timHtml(id, goi) {
  return `<input type="search" class="tim" data-tim="${id}" placeholder="🔍 ${esc(goi)}" value="${esc(TIM[id] || "")}" autocomplete="off" spellcheck="false" enterkeyhint="go" aria-label="${esc(goi)}">`;
}
function timKhop(ten, q) {
  const t = boDau(ten), ql = q.replace(/[^a-z0-9]/g, "");
  return q.split(/\s+/).filter(Boolean).every(w => t.includes(w)) || (ql.length >= 2 && t.replace(/[^a-z0-9]/g, "").includes(ql));
}
function timAp() {
  document.querySelectorAll("input.tim").forEach(inp => {
    const id = inp.dataset.tim, q = boDau(TIM[id] || "").trim();
    if (id === "q") { timNhanh(); return; }
    let n = 0;
    document.querySelectorAll(`[data-timbox="${id}"]`).forEach(box => {
      const mo = box.dataset.timkieu === "mo";
      box.querySelectorAll("[data-ten]").forEach(el => {
        const ok = !q || timKhop(el.dataset.ten, q);
        if (ok) n++;
        el.classList.toggle(mo ? "tim-mo" : "tim-an", !ok);
        el.classList.toggle("tim-co", !!q && ok);
      });
      // Ngăn gập có ô khớp thì tự mở (đánh dấu timmo để không ghi nhớ là người chơi mở); xóa chữ thì gập lại
      [...box.querySelectorAll("details"), box.closest("details")].forEach(d => {
        if (!d || d.contains(inp)) return;
        const co = !!q && !!d.querySelector("[data-ten].tim-co");
        if (co && !d.open) { d.dataset.timmo = "1"; d.open = true; }
        else if (!co && d.dataset.timmo && d.open) d.open = false;
      });
    });
    inp.classList.toggle("tim-0", !!q && !n);
  });
  if (TIM_F) {
    const inp = document.querySelector(`input.tim[data-tim="${TIM_F}"]`);
    if (inp && document.activeElement !== inp && inp.offsetParent) {
      inp.focus({ preventScroll: true });
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {}
    }
  }
}
const laTim = t => !!(t && t.classList && t.classList.contains("tim"));
// ===== Ô "Tìm nhanh" cố định trên thanh trên cùng (19/12/2026 khuya, PROJECT_MEMORY mục 4w) =====
// Người chơi: "Phần tìm kiếm tướng đang không ấn được và tôi phải scroll lên để nhập mệt quá". Ô này luôn nằm trên cùng,
// gõ là hiện kết quả NGAY DƯỚI ô (tướng, mảnh, đồ, Ấn, tộc…); bấm kết quả = bấm đúng ô gốc trong Bảng theo dõi / Bắt đầu trận
// (ô gốc nằm trong ngăn gập hay ngoài màn hình vẫn bấm được). Bấm xong chữ vẫn còn để bấm tiếp (lần 2 = 2★), gõ chữ mới là thay.
let TIMQ = [], TIMQ_H = null, TIMQ_AN = false;
const timqO = () => document.getElementById("timq");
const timqKq = () => document.getElementById("timkq") || (document.body.insertAdjacentHTML("beforeend", '<div id="timkq" hidden></div>'), document.getElementById("timkq"));
const timqTim = x => { for (const box of document.querySelectorAll(`[data-timbox="${x.box}"]`)) { const el = [...box.querySelectorAll("[data-ten]")].find(y => y.dataset.ten === x.ten); if (el) return el; } return null; };
function timNhanh() {
  const inp = timqO();
  if (!inp) return;
  const kq = timqKq(), q = boDau(TIM.q || "").trim();
  let h = "";
  TIMQ = [];
  if (q) {
    const thay = new Set();
    // Bảng theo dõi trước (đang theo bài thì đó là nơi nhập chính), rồi tới khung Bắt đầu trận
    const boxes = [...document.querySelectorAll("[data-timbox]")].sort((a, b) => (a.dataset.timbox === "bd") - (b.dataset.timbox === "bd"));
    for (const box of boxes) {
      for (const el of box.querySelectorAll("[data-ten]")) {
        if (TIMQ.length >= 14) break;
        if (!timKhop(el.dataset.ten, q)) continue;
        const img = el.querySelector("img"), src = img ? img.getAttribute("src") || "" : "";
        const key = src || boDau(el.dataset.ten);
        if (thay.has(key)) continue;
        thay.add(key);
        const b = el.querySelector(":scope > b, :scope > .nb");             // số đang có: <b> (Bảng theo dõi) hoặc .nb (ô ở Bắt đầu trận)
        const co = el.classList.contains("on") || el.classList.contains("co") || el.classList.contains("tl") && !el.classList.contains("off");
        TIMQ.push({ box: box.dataset.timbox, ten: el.dataset.ten, hien: el.dataset.hien || el.dataset.ten, src, co, so: b ? b.textContent : "" });
      }
    }
    h = TIMQ.length
      ? TIMQ.map((x, i) => `<button type="button" class="tq${x.co ? " on" : ""}" data-tq="${i}">${x.src ? `<img src="${esc(x.src)}" alt="" ${typeof FBI !== "undefined" ? FBI : ""}>` : `<i></i>`}<span>${esc(x.hien)}</span>${x.co ? `<b>${esc(x.so || "✓")}</b>` : ""}</button>`).join("")
      : `<div class="tq0">Không thấy “${esc(TIM.q)}”</div>`;
  }
  if (h !== TIMQ_H) { TIMQ_H = h; kq.innerHTML = h; }
  kq.hidden = !h || TIMQ_AN;
  if (!kq.hidden) {
    const r = inp.getBoundingClientRect();
    kq.style.top = Math.round(r.bottom + 4) + "px";
    kq.style.left = Math.max(6, Math.min(Math.round(r.left), innerWidth - kq.offsetWidth - 6)) + "px";
  }
  inp.classList.toggle("tim-0", !!q && !TIMQ.length);
}
function timqBam(i, xoa) {
  const x = TIMQ[i], inp = timqO();
  if (!x || !inp) return;
  const el = timqTim(x);
  const nut = el && (el.matches("button") ? el : el.querySelector("button, input[type=checkbox]"));
  if (xoa) TIM.q = inp.value = "";
  TIM_F = "q"; TIMQ_AN = false;
  if (nut) nut.click();
  timAp();
  inp.focus({ preventScroll: true });
  if (!xoa) inp.select();
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-tq]");
  if (b) timqBam(+b.dataset.tq, false);
});
document.addEventListener("input", e => { if (laTim(e.target)) { TIM[e.target.dataset.tim] = e.target.value; TIM_F = e.target.dataset.tim; TIMQ_AN = false; timAp(); } });
document.addEventListener("focusin", e => { if (laTim(e.target)) { TIM_F = e.target.dataset.tim; if (TIM_F === "q" && TIMQ_AN) { TIMQ_AN = false; timNhanh(); } } });
document.addEventListener("focusout", e => { if (laTim(e.target) && e.relatedTarget) TIM_F = null; });
document.addEventListener("pointerdown", e => {
  if (laTim(e.target)) return;
  if (e.target.closest && e.target.closest("#timkq")) return;             // bấm kết quả Tìm nhanh: giữ ô đang gõ
  TIM_F = null;
  if (!TIMQ_AN && TIMQ_H) { TIMQ_AN = true; timNhanh(); }                 // bấm ra ngoài: cất bảng kết quả (bấm lại vào ô là hiện)
}, true);
document.addEventListener("keydown", e => {
  const t = e.target;
  if (!laTim(t)) return;
  const id = t.dataset.tim;
  if (e.key === "Escape") { TIM[id] = t.value = ""; timAp(); e.preventDefault(); return; }
  if (e.key !== "Enter") return;
  e.preventDefault();
  if (!boDau(TIM[id] || "").trim()) return;
  if (id === "q") { if (TIMQ.length) timqBam(0, true); return; }          // Enter = bấm kết quả đầu tiên rồi xóa chữ để gõ con tiếp
  let el = null;
  for (const box of document.querySelectorAll(`[data-timbox="${id}"]`)) { el = box.querySelector("[data-ten].tim-co"); if (el) break; }
  if (!el) return;
  const nut = el.matches("button") ? el : el.querySelector("button, input[type=checkbox]");
  TIM[id] = t.value = "";
  TIM_F = id;
  if (nut) nut.click();
  timAp();
});
new MutationObserver(() => timAp()).observe(document.documentElement, { childList: true, subtree: true });

let PICK = loadJSON("tftPick", {});
let DONE = loadJSON("tftDone", {});
let HAVE = loadJSON("tftHave", {});
let L2 = "";
let STG = 0;
let ALL = false;
// Bài đang chọn. PHẢI khai báo ở đây, trước lần vẽ cây đầu tiên: can3() đọc sel khi có tướng 2★ đã lưu,
// khai báo muộn hơn thì mở lại trang là lỗi, vỡ cả trang (lỗi thấy 17/12/2026).
let sel = "all";
try {
  L2 = localStorage.getItem("tftL2") || "";
  STG = Math.min(ROWS.length - 1, +localStorage.getItem("tftStg") || 0);
  ALL = localStorage.getItem("tftAll") === "1";
} catch (_) {}

var EARLY = Object.assign({ c: {}, u: {}, t: {} }, loadJSON("tftEarly", {}));
if (EARLY.lk && !BR[EARLY.lk]) delete EARLY.lk;          // bài tự chế đã xóa
if (!EARLY.t) EARLY.t = {};
var IH = loadJSON("tftItHave", {});
var BUILT = loadJSON("tftBuilt", {});
// Đồ ÁNH SÁNG là bản mạnh hơn của đồ thường: tính như món gốc (Quyền Trượng Ánh Sáng = đã có Quyền Trượng)
function gocDo(f) { return String(f).replace(/_?radiant$/, ""); }
function soDo(f) { return Object.keys(BUILT).reduce((s, k) => s + (gocDo(k) === f ? +BUILT[k] || 0 : 0), 0); }      // số món đang có, kể cả bản ánh sáng
if (!Object.keys(BUILT).length && Object.keys(IH).length) {
  Object.keys(IH).forEach(k => {
    const f = k.split("|")[1];
    if (f && k[0] !== "@") BUILT[f] = (BUILT[f] || 0) + 1;      // "@tướng|món" chỉ là ghi nhớ món đang nằm trên ai, không phải 1 món
  });
}

var TRK = Object.assign({ open: innerWidth > 700, side: "l", seen: false }, loadJSON("tftTrk", {}));
var trk = document.createElement("aside");
trk.id = "trk";
document.body.appendChild(trk);

function saveE() { saveJSON("tftEarly", EARLY); }
function saveT() {
  saveJSON("tftItHave", IH);
  saveJSON("tftBuilt", BUILT);
  saveJSON("tftTrk", TRK);
}

// ===== 2. Helper dữ liệu & nhánh =====
const AP_SLUGS = new Set([
  "da_jeweledgauntlet", "da_rabadonsdeathcap", "da_voidstaff",
  "da_morellonomicon", "da_bluebuff", "da_archangelsstaff", "da_hextechgunblade"
]);

const isFront = name => RL[split(name)[0]] === "f";
const haveAny = name => !!name && split(name).some(u => HAVE[u]);
const locked = u => !!LOCKT[u] && !LOCKT[u].some(id => DONE[id]) && !HAVE[u];

// Bàn cờ của 1 cấp có thể có NHIỀU KIỂU XẾP (thẻ chọn phía trên bàn cờ):
//   🔒 Chưa mở (0) = bàn guide, tướng đang khóa đổi thành người đứng thay (unlock.js: THAY); có `pre` thì lấy bàn `pre` khi `pre.khi` còn khóa
//   ✓ Đã mở (1)   = `u` / `tip`, đúng guide
//   `alt` (2)     = kiểu thay thế (vd. kéo tank lên hàng 1), người chơi tự chọn; nhớ theo bài trong `EARLY.hxa` (hết khi Ván mới).
//                   `alt.can` = tướng phải mở xong mới được dùng kiểu này (Vladimir).
// Tool tự chọn kiểu ĐANG ÁP DỤNG (ap) theo trạng thái mở khóa + lựa chọn alt; bấm thẻ khác lúc chưa mở chỉ là xem tạm (HEXV, không lưu).
// thuc = true: bỏ qua phần xem tạm (phần chia đồ luôn tính theo bàn cờ đang áp dụng).
const HEXV = {};
// Người chơi đang theo kiểu `alt` (hoặc 1 trong nhiều Đội dự phòng ưu tiên #1 → #4 trong `hd.alts`) của bài b không?
// Trả về chỉ số 1..N (1 = alts[0], 2 = alts[1]…) hoặc 0 (Đội chính / gốc).
const altsOf = hd => (hd && Array.isArray(hd.alts) && hd.alts.length ? hd.alts : (hd && hd.alt ? [hd.alt] : []));
const altKey = (b, a, row) => (a && a.rieng ? b + ":" + row : b);
function altIdxChon(b, alts, row) {
  if (!alts.length) return 0;
  const a0 = alts[0], v = (EARLY.hxa || {})[altKey(b, a0, row)];
  if (v !== undefined) {
    const n = +v;
    return n >= 1 && n <= alts.length ? n : 0;
  }
  if (a0.thieu && a0.thieu.length && a0.thieu.some(u => !HAVE[u])) {
    // Tự chọn đội dự phòng theo ưu tiên từ cao → thấp (#1 thắng mặc định; chỉ chuyển sang #2/#3 nếu đang cầm nhiều tướng của đội đó hơn hẳn)
    let best = 0, bestS = -1;
    alts.forEach((a, idx) => {
      if (a.can && locked(a.can)) return;
      const co = (a.dsU || []).filter(u => HAVE[u]).length;
      const sc = (alts.length - idx) * 1.6 + co;
      if (sc > bestS) { bestS = sc; best = idx + 1; }
    });
    return best;
  }
  return a0.mac ? 1 : 0;
}
function altDang(b, row) {
  const hd = typeof HEX !== "undefined" && HEX[b] && HEX[b][row];
  const alts = altsOf(hd);
  const idx = altIdxChon(b, alts, row);
  const a = idx > 0 ? alts[idx - 1] : null;
  return a && !(a.can && locked(a.can)) ? a : null;
}
function hexOf(b, row, thuc) {
  const hd = typeof HEX !== "undefined" && HEX[b] && HEX[b][row];
  if (!hd) return null;
  const alts = altsOf(hd);
  const coPre = hd.pre && locked(hd.pre.khi);
  const khoa = khoaTren(hd.u);                                           // tướng của bàn guide còn đang khóa
  if (coPre && !khoa.includes(hd.pre.khi)) khoa.push(hd.pre.khi);
  if (!khoa.length && !alts.length) return hd;
  const k = b + row, tu = khoa.length ? 0 : 1;                            // 0 = còn tướng chưa mở, 1 = đã mở hết
  const altOks = alts.map(a => !(a.can && locked(a.can)));
  const aIdx = altIdxChon(b, alts, row);
  const ap = aIdx > 0 && altOks[aIdx - 1] ? (1 + aIdx) : tu;             // kiểu đang áp dụng (2 = #1, 3 = #2…)
  if (HEXV[k] && (HEXV[k][0] !== khoa.join() || (HEXV[k][1] >= 2 && HEXV[k][1] > 1 + alts.length))) delete HEXV[k];
  const v = !thuc && HEXV[k] ? HEXV[k][1] : ap;
  const kq = { alt: alts[0] || null, alts, altOks, altOk: !!altOks[0], khoa, tabs: true, v, tu, ap, tip: hd.tip, u: hd.u, thay: new Map(), du: [] };
  if (v === 1) {                                                        // đúng guide: ô "Smeech / Rell" vẽ hẳn tướng đã mở
    if (khoa.length) kq.u = hd.u.map(x => khoa.includes(split(x[2])[0]) ? [x[0], x[1], split(x[2])[0]] : x);
    return kq;
  }
  const goc = v >= 2 ? (alts[v - 2] || hd) : coPre ? hd.pre : hd;
  const bm = banChuaMo(b, row, goc.u, khoa);
  kq.u = bm.u; kq.thay = bm.thay; kq.du = bm.du;
  kq.tip = v >= 2 || goc === hd.pre ? goc.tip : "";
  return kq;
}

function hexTabsHtml(n, hd) {
  if (!hd.tabs) return "";
  const tabs = [], ten = hd.khoa.join(" · "), alts = hd.alts || (hd.alt ? [hd.alt] : []);
  if (hd.tu === 0) tabs.push([0, hd.khoa, "🔒 Chưa mở", "Kiểu xếp khi CHƯA mở " + ten]);
  tabs.push(hd.tu === 0 ? [1, hd.khoa, "✓ Đã mở", "Kiểu xếp khi ĐÃ mở " + ten + " (theo guide)"] : [1, (alts[0] && alts[0].goc) || [], (alts[0] && alts[0].gocNhan) || "Theo guide", "Kiểu xếp đội chính"]);
  alts.forEach((a, idx) => {
    const ok = hd.altOks ? hd.altOks[idx] : hd.altOk;
    tabs.push([2 + idx, a.mat || [], a.nhan || `🛡 #${idx + 1}`, (a.title || "Đội dự phòng") + (ok ? "" : ". Phải mở " + a.can + " trước")]);
  });
  return `<div class="hxv">${tabs.map(([i, mat, nhan, tt]) => {
    const okAlt = i >= 2 && (hd.altOks ? hd.altOks[i - 2] : hd.altOk);
    return `<button type="button" class="hxvb${hd.v === i ? " on" : ""}${hd.ap === i ? " dung" : ""}" data-hexv="${esc(n.b + n.row)}:${i}" title="${esc(tt + (hd.ap === i ? " (đang áp dụng)" : i === hd.tu || okAlt ? " (bấm để chọn)" : " (bấm để xem)"))}">${mat.map(u => `<img src="${face(u)}" alt="" ${FBI}>`).join("")}${esc(nhan)}</button>`;
  }).join("")}</div>`;
}

const lockTag = u => locked(u) ? `<div class="it lk"><span>🔒 chưa mở</span></div>` : "";

function branchNodes(branch, minRow = 0) {
  return N.filter(q => q.b === branch && q.row >= minRow).sort((a, b) => a.row - b.row);
}

function parentNode(n) {
  return N.find(q => q.b === n.b && q.row === n.row - 1);
}

function activeUnlockTasks(branch, row) {
  // Từ 17/12/2026: nhiệm vụ giữ tới khi MỞ ĐƯỢC (conCanMo), không tự hết hạn ở ô `z` nữa
  // (trận Ashe 17/12: lên Cấp 6 chưa mở Lulu mà tool thôi nhắc, còn bảo bán Kobuko).
  return TASKS.filter(t => t.b === branch && row >= t.a && conCanMo(t, row) && !DONE[t.id] && (!t.u || !HAVE[t.u]));
}

function pickedOf(name) {
  if (!name.includes(" / ")) return name;
  if (PICK[name]) return PICK[name];
  const m = moChon()[name];
  if (m) return m.u;
  return macDinh(name);
}
// Lựa chọn mặc định của ô "A / B": con đang có, đắt hơn
function macDinh(name) {
  const owned = split(name).filter(x => HAVE[x]).sort((a, b) => (COST[b] || 0) - (COST[a] || 0));
  return owned[0] || "";
}
// ===== Ô "A / B" chọn theo ĐIỀU KIỆN MỞ KHÓA (trận Kayle 19/12/2026, hạng 3: PROJECT_MEMORY mục 4v) =====
// Cấp 9 bài Kayle: ô "Camille / Locke" mặc định vẽ Locke (đắt hơn) → đội chỉ bật 8/9 tộc, Smeech không mở được
// (cả trận Smeech không ra shop lần nào), trong khi chữ guide ghi "Viego (2 Đồ Tể với Camille)".
// Giờ: ở ô cấp đang chơi còn tướng khóa mà đội đang vẽ CHƯA đủ điều kiện xếp đội, đổi lựa chọn của ô 2 lựa chọn là đủ
// → tool tự vẽ lựa chọn đó. MOCHON[ô] = { u: con nên đứng, vi: tướng đang khóa }. Mở xong (thấy ở shop / tick "Đã mở")
// thì về mặc định. Người chơi đã chọn tay (PICK) thì thôi.
// MOSAU: như trên nhưng tính cho cấp KẾ TIẾP, chỉ để đừng bảo bán con sắp cần (Camille lúc còn ở Cấp 8).
let MOCHON = {}, MOSAU = {}, MOCHON_K = null, MOCHON_DANG = false;
function tinhMoChon(row) {
  MOCHON = {};
  const hd = typeof HEX !== "undefined" && HEX[sel] && HEX[sel][row];
  if (!hd || typeof mkTask !== "function") return {};
  const xem = () => { const h = hexOf(sel, row, true) || {}; return { khoa: h.khoa || [], du: h.du || [] }; };
  const g = xem();
  const can = g.khoa.filter(u => !g.du.includes(u) && mkTask(sel, u) && dkCua(mkTask(sel, u).id).some(d => d.he || d.con || d.sao || d.san));
  if (!can.length) return {};
  const os = [...new Set(hd.u.map(x => x[2]))].filter(s => s.includes(" / ") && !PICK[s] && split(s).every(u => COST[u] && !locked(u)));
  let tot = null;
  const de = (i, chon) => {
    if (i === os.length) {
      if (!Object.keys(chon).length) return;
      MOCHON = chon;
      const du = xem().du, mo = can.filter(u => du.includes(u));
      const diem = mo.length * 100 - Object.keys(chon).length * 10 + Object.values(chon).filter(c => HAVE[c.u]).length * 5;
      if (mo.length && (!tot || diem > tot.diem)) tot = { diem, chon, vi: mo[0] };
      return;
    }
    de(i + 1, chon);
    const mac = macDinh(os[i]) || split(os[i])[0];
    split(os[i]).forEach(u => { if (u !== mac) de(i + 1, Object.assign({}, chon, { [os[i]]: { u, vi: "" } })); });
  };
  de(0, {});
  MOCHON = {};
  if (!tot) return {};
  Object.values(tot.chon).forEach(c => { c.vi = tot.vi; });
  return tot.chon;
}
function moChon() {
  if (MOCHON_DANG) return MOCHON;                                         // đang thử từng phương án
  if (sel === "all") return {};
  const k = sel + "|" + STG + "|" + JSON.stringify([HAVE, DONE, PICK, (EARLY || {}).hxa || 0]);
  if (k !== MOCHON_K) {
    MOCHON_K = k; MOCHON_DANG = true;
    let a = {}, s = {};
    try { a = tinhMoChon(STG); s = tinhMoChon(STG + 1); } catch (_) { a = {}; s = {}; }
    MOCHON = a; MOSAU = s; MOCHON_DANG = false;
  }
  return MOCHON;
}
// Các con thuộc ô đang / sắp phải đổi lựa chọn để mở khóa: giữ cả hai, đừng bảo bán (mở xong con mạnh hơn vào lại)
function moGiu() {
  moChon();
  return new Set([...Object.keys(MOCHON), ...Object.keys(MOSAU)].flatMap(o => split(o)));
}

function altHtml(name) {
  const parts = split(name);
  if (parts.length < 2) return esc(name);
  const picked = pickedOf(name);
  return parts.map(x =>
    `<button type="button" class="alt${picked === x ? " on" : picked ? " off" : ""}" data-alt="${esc(name)}" data-v="${esc(x)}">${esc(x)}</button>`
  ).join("");
}

function itemIcons(name, items, holdFor) {
  if (!items || (holdFor && HAVE[holdFor])) return "";
  const build = UB[holdFor || name];
  const cats = items.filter(x => CATS.includes(x));
  const texts = items.filter(x => !CATS.includes(x));
  const mustHtml = cats.length && build
    ? `<div class="must">${build.slice(0, 3).map(([f, v]) =>
        `<img src="${CDNI("items/" + f)}" alt="${esc(v)}" title="Đồ chuẩn: ${esc(v)}" ${FBI}>`
      ).join("")}</div>`
    : "";
  const holdHtml = holdFor && mustHtml ? `<div class="it"><span>cầm hộ ${esc(holdFor)}</span></div>` : "";
  const extraHtml = (texts.length || (cats.length && !build))
    ? `<div class="it">${(build ? texts : items).map(x => `<span>${esc(x)}</span>`).join("")}</div>`
    : "";
  return mustHtml + holdHtml + extraHtml;
}

// ===== 3. Gợi ý tướng tạm & ô tướng (chip) =====
// Ô 2 lựa chọn ("Varus / Galio") mà đang cầm CẢ HAI: 1 con giữ ô (pickedOf), con kia là "dự phòng" của cấp này.
// Dự phòng KHÔNG tính là đang đứng sân: nó được đứng tạm ô còn thiếu của cấp (hơn tướng ngoài bài cùng số sao), và chừng nào
// cấp này còn ô chưa có tướng thật thì tool không bảo bán nó (tracker.js tuongThua).
// (19/12/2026, trận Kayle Cấp 5: có Galio + Varus, thiếu Camille → bàn cờ vẽ Varus mà "Bán tướng thừa" lại ghi Varus.)
function duPhong(n) {
  const giu = new Set(), dp = new Set();
  if (!n) return dp;
  n.ch.forEach(c => {
    const ps = split(c[0]);
    if (ps.length < 2) { giu.add(ps[0]); return; }
    const p = pickedOf(c[0]);
    if (p) giu.add(p);
    if (!p || !HAVE[p] && !moChon()[c[0]]) return;                       // ô đổi lựa chọn để mở khóa mà chưa mua con đó: con kia đứng tạm
    ps.forEach(x => { if (x !== p && HAVE[x] && COST[x]) dp.add(x); });
  });
  giu.forEach(x => dp.delete(x));
  return dp;
}
// Tướng tính là ĐANG ĐỨNG SÂN ở cấp n (không được chọn làm người đứng tạm nữa): tướng của các ô (trừ con dự phòng) + người thay sớm + ô tự chọn
function dangDung(n, swMap) {
  const dp = duPhong(n);
  return new Set([...n.ch.flatMap(c => split(c[0])).filter(x => !dp.has(x)), ...swMap.values(), ...fillers(n)]);
}
function tempSub(n, u, onBoard, usedSubs) {
  // Tướng đang KHÓA: người đứng thay lấy theo bàn cờ "Chưa mở" (unlock.js) để thẻ và bàn cờ nói cùng 1 người
  if (locked(u)) {
    const th = [...thayDang(n.b, n.row)].find(([, k]) => k === u);
    if (th && !usedSubs.has(th[0])) {
      usedSubs.add(th[0]);
      return { own: !!HAVE[th[0]], u: th[0], txt: `tạm ${th[0]}`, tip: `${u} chưa mở khóa: ${th[0]} đứng thay. Cách mở xem hình dưới bàn cờ` };
    }
  }
  const front = RL[u] === "f";
  const tierTxt = n.row <= 2
    ? (front ? "hàng đầu 2★" : "đánh xa 2★")
    : n.row <= 4
      ? (front ? "tank 3–4v" : "xa 3–4v")
      : (front ? "tank 4–5v" : "carry 4–5v");
  const valid = x => COST[x] && !onBoard.has(x) && !usedSubs.has(x) && (RL[x] === "f") === front;

  const later = branchNodes(n.b, n.row)
    .flatMap(q => [...(q.row > n.row ? q.ch.flatMap(c => split(c[0])) : []), ...(q.bench || [])])
    .filter(x => COST[x])
    .sort((a, b) => COST[b] - COST[a]);
  const par = parentNode(n);
  const prev = par ? par.ch.flatMap(c => split(c[0])) : [];
  const early5 = Object.keys(HAVE).filter(x => HAVE[x] && COST[x] >= 5 && valid(x)).sort((a, b) => COST[b] - COST[a]);

  // Vừa mở khóa mà chưa mua được: người đứng thay lúc khóa vẫn đứng tạm (Kobuko chờ Lulu), đừng bán vội
  const thayCu = (theoCap((THAY[n.b] || {})[u], n.row) || []).find(x => HAVE[x] && !locked(x) && !onBoard.has(x) && !usedSubs.has(x));
  // Người đứng tạm = con MẠNH NHẤT đang cầm mà chưa đứng sân, KỂ CẢ tướng ngoài bài (đội giữ máu lúc chưa chốt: Kayn 2★, Jax 2★…).
  // Nhiều sao hơn trước, rồi cùng vai (đỡ đòn / sát thương), rồi con của bài. Trước 19/12/2026 chỉ tướng của bài mới được đứng tạm:
  // trận Jhin 19/12 vừa chốt ở Cấp 5 là tool bảo bán cả 3 con 2★, sân còn toàn 1★, máu 86 → 9. Thứ tự do AI đặt.
  const cuaBai = new Set([...later, ...prev]);
  const dp = duPhong(n);      // con dự phòng của chính cấp này (guide có ghi tên): hơn tướng ngoài bài cùng số sao. Mức +.5 do AI đặt.
  const sm = x => (typeof manhU === "function" ? manhU(x, HAVE[x]) : (HAVE[x] || 0) * .6) + (laTruoc(x) === front ? .2 : 0) + (cuaBai.has(x) ? .15 : 0) + (dp.has(x) ? .5 : 0);
  const manhNhat = Object.keys(HAVE).filter(x => HAVE[x] && COST[x] && COST[x] < 5 && !onBoard.has(x) && !usedSubs.has(x) && !locked(x))
    .sort((a, b) => sm(b) - sm(a) || COST[b] - COST[a] || a.localeCompare(b))[0];
  const owned = early5[0] || thayCu || manhNhat;
  if (owned) {
    usedSubs.add(owned);
    return {
      own: true,
      u: owned,
      txt: `tạm ${owned}`,
      tip: `Chưa có ${u} (KHÔNG cần roll): bạn đang có ${owned}${COST[owned] >= 5 ? " (5 vàng cực khỏe!)" : HAVE[owned] >= 2 ? " " + HAVE[owned] + "★" : ""}, đặt tạm lên sân tới khi gặp ${u}`
    };
  }
  const prevSub = prev.find(x => valid(x) && !locked(x));
  if (prevSub) {
    usedSubs.add(prevSub);
    return {
      own: false,
      txt: `tạm ${prevSub} / ${tierTxt}`,
      tip: `Chưa có ${u} (KHÔNG cần roll): giữ tạm ${prevSub} từ cấp trước hoặc tướng ${tierTxt} bất kỳ`
    };
  }
  return {
    own: false,
    txt: `tạm ${tierTxt}`,
    tip: `Chưa có ${u} (KHÔNG cần roll): đặt tạm 1 tướng ${tierTxt} bất kỳ (ưu tiên 4–5v 1★ hoặc 2–3v 2★) tới khi shop ra ${u}`
  };
}

function chonTuongToc(t, used) {
  return Object.keys(HAVE).filter(u => HAVE[u] && COST[u] && !used.has(u) && (UTR[u] || []).includes(t))
    .sort((a, b) => (HAVE[b] || 0) - (HAVE[a] || 0) || (COST[b] || 0) - (COST[a] || 0) || a.localeCompare(b))[0] || "";
}
function chip([name, stars, items, holdFor], node, onBoard, usedSubs) {
  if (typeof laOToc === "function" && laOToc(name)) {
    const t = tocCuaO(name), ten = (typeof TVI0 !== "undefined" && TVI0[t]) || t;
    const img = `https://cdn.metatft.com/file/metatft/traits/tft19_${t.toLowerCase().replace(/[^a-z0-9]/g, "")}.png`;
    const uCo = chonTuongToc(t, new Set([...onBoard, ...usedSubs]));
    if (uCo) {
      usedSubs.add(uCo);
      const mk = HAVE[uCo] >= 2 ? ` <span class="okm s2">${HAVE[uCo]}★</span>` : ` <span class="okm">✓</span>`;
      return `<div class="ch"><div class="st s1">bất kỳ</div><div class="nm hasf tog" style="--k:${KC[COST[uCo]]}" data-tog="${esc(uCo)}" data-tt="u:${esc(uCo)}" title="${esc(uCo)} (đáp ứng ô Bất kỳ ${ten})"><img class="fc" src="${face(uCo)}" alt="" ${FBI}>${esc(uCo)}${mk}</div><div class="it sub own"><span>đủ ${esc(ten)}</span></div></div>`;
    }
    return `<div class="ch"><div class="st s1">bất kỳ</div><div class="nm unk otoc" style="--k:#06b6d4" data-tt="t:${esc(t)}" title="Đặt bất kỳ tướng thuộc tộc ${esc(ten)} vào ô này"><img class="fc" src="${img}" alt="" ${FBI}>${esc(ten)}</div></div>`;
  }
  const picked = pickedOf(name);
  const c = cost(picked || name);
  const borderCol = KC[c] || "#8a94a6";
  const isAlt = name.includes(" / ");
  const single = isAlt ? picked : name;
  const parts = split(name);
  const hasIt = parts.some(x => HAVE[x]);
  const canTog = !isAlt && !!COST[single];
  const showMiss = node && SLOTS[node.row] > 0 && c && !hasIt;

  const sub = showMiss ? tempSub(node, single || parts[0], onBoard, usedSubs) : null;
  const subTag = sub ? `<div class="it sub${sub.own ? " own" : ""}" title="${esc(sub.tip)}"><span>${esc(sub.txt)}</span></div>` : "";
  const title = canTog
    ? (HAVE[single] >= 2 ? `${single} (đã ${HAVE[single]}★ — bấm để ${HAVE[single] === 2 && can3(single) ? "đánh dấu 3★" : "bỏ"})` : hasIt ? `${single} (1★ — bấm lần nữa để đánh dấu 2★)` : `${single} (chưa có — bấm nếu đã mua)`)
    : "";
  const faceImg = single && COST[single] && !isAlt ? `<img class="fc" src="${face(single)}" alt="" ${FBI}>` : "";
  const mark = HAVE[single] >= 2 ? ` <span class="okm s2">${HAVE[single]}★</span>` : hasIt ? ` <span class="okm">✓</span>` : "";
  const label = isAlt ? altHtml(name) : `${esc(name)}${mark}`;

  const starHtml = stars >= 3
    ? `<div class="st s2" title="Cần nâng lên 3★">★★★</div>`
    : stars === 2
    ? `<div class="st s2" title="Cần nâng lên 2★">★★</div>`
    : `<div class="st s1" title="1★ là đủ — KHÔNG cố đốt tiền roll 2★">1★ đủ</div>`;
  return `<div class="ch">
    ${starHtml}
    <div class="nm${c ? "" : " unk"}${isAlt ? " alts" : ""}${single && COST[single] ? " hasf" : ""}${canTog ? " tog" : ""}${showMiss ? " miss" : ""}" style="--k:${borderCol}"${canTog ? ` data-tog="${esc(single)}" data-tt="u:${esc(single)}" title="${esc(title)}"` : ""}>${faceImg}${label}</div>
    ${lockTag(single || name)}${subTag}${itemIcons(single || name, items, holdFor)}
  </div>`;
}

// Tướng ĐÃ CÓ đang đứng tạm thay tướng chưa mua ở cấp n: Map(tướng chưa có → tướng đứng tạm), ví dụ Viego → Taric.
// Tính y như ô tướng trong thẻ cấp (board0 + chip + tempSub) để thẻ, bàn cờ và bảng theo dõi nói cùng 1 điều.
// Dùng để: bàn cờ vẽ tướng tạm vào đúng ô; bảng theo dõi KHÔNG bảo bán tướng đang đứng tạm.
// trong: các ô của cấp n CHƯA có ai đứng (chưa mua được tướng đó, cũng không có con nào đứng tạm) → gợi ý mua tạm (early.js lapO)
function subsOf(n) {
  const out = new Map(), trong = [];
  if (!n || !SLOTS[n.row]) return { tam: out, trong };
  const swMap = new Map(swapPairs(n).map(([x, a]) => [x, a]));
  const onBoard = dangDung(n, swMap);
  const usedSubs = new Set();
  n.ch.forEach(c => {
    if (swMap.get(PICK[c[0]] || c[0])) return;
    const picked = pickedOf(c[0]);
    const parts = split(c[0]);
    const single = c[0].includes(" / ") ? picked : c[0];
    if (!cost(picked || c[0]) || parts.some(x => HAVE[x])) return;
    const u = single || parts[0];
    const s = tempSub(n, u, onBoard, usedSubs);
    if (s.own) out.set(u, s.u); else trong.push(u);
  });
  return { tam: out, trong };
}
function ownedSubsOf(n) { return subsOf(n).tam; }
// Tướng đứng hàng trước (đỡ đòn)? Bảng RL thiếu vài tướng ngoài bài nên hỏi thêm UFRONT
function laTruoc(u) { return RL[u] ? RL[u] === "f" : (typeof UFRONT !== "undefined" && UFRONT.has(u)); }

// ===== 4. Tính toán ô trống, tự đưa tướng 4–7v có sớm lên sân, bán/đổi tướng =====
// Tướng chiếm nhiều ô đội hình (Baron Nashor: 2 ô) → đếm số ô thật của 1 cấp
const O2 = { "Baron Nashor": 2 };
const soO = ch => ch.reduce((s, c) => s + (O2[PICK[c[0]] || split(c[0])[0]] || 1), 0);
function slotPool(n) {
  const real = n.ch;
  const realHas = x => real.some(c => split(c[0]).includes(x));
  const g = (GOI[n.b + n.row] || []).filter(x => !realHas(x));
  const later = branchNodes(n.b, n.row + 1)
    .flatMap(q => q.ch.flatMap(c => split(c[0])))
    .filter(x => COST[x] && !realHas(x));

  const hold = new Set(activeUnlockTasks(n.b, n.row).flatMap(t => t.k || []));
  const rank = x => hold.has(x) ? 0 : later.includes(x) ? 1 : 2;
  const own0 = [...new Set([...g, ...later])]
    .filter(x => HAVE[x])
    .sort((a, b) => rank(a) - rank(b) || (rank(a) === 1 ? COST[b] - COST[a] : 0));

  return { g, later, own0, k: Math.max(0, (SLOTS[n.row] || 0) - soO(real)) };
}

function fillers(n) {
  const P = slotPool(n);
  return SLOTS[n.row] && P.k ? P.own0.slice(0, P.k) : [];
}

function swapPairs(n) {
  if (!SLOTS[n.row] || n.row >= 6) return [];
  const real = n.ch.filter(c => COST[split(c[0])[0]]);
  const rn = real.map(c => PICK[c[0]] || c[0]);
  const allCur = new Set(real.flatMap(c => split(c[0])));

  const laterNodes = branchNodes(n.b, n.row + 1);
  const laterSet = new Set(laterNodes.flatMap(q => [...q.ch.flatMap(c => split(c[0])), ...(GOI[n.b + q.row] || [])]));
  const fillSet = new Set(fillers(n));
  const pool = slotPool(n).own0.filter(x => !fillSet.has(x) && !allCur.has(x) && laterSet.has(x));
  if (!pool.length) return [];

  const anyLater = new Set(laterNodes.flatMap(q => q.ch.flatMap(c => split(c[0]))));
  const fin6 = new Set(laterNodes.filter(q => q.row >= 6).flatMap(q => q.ch.flatMap(c => split(c[0]))));
  const nextNodes = laterNodes.filter(q => q.row === n.row + 1);
  const nextSet = new Set([...nextNodes.flatMap(q => q.ch.flatMap(c => split(c[0]))), ...nextNodes.flatMap(fillers)]);
  const hold = new Set(activeUnlockTasks(n.b, n.row).flatMap(t => t.k || []));

  const doomedSet = new Set(rn.filter(x => !split(x).some(y => nextSet.has(y) || hold.has(y))));
  const holdMap = HOLD[n.b] || {};
  const usedOut = new Set();
  const rows = [];

  const canOut = x => !usedOut.has(x) && !split(x).some(y => hold.has(y));
  const hasOwnItem = u => {
    const c = real.find(r => (PICK[r[0]] || r[0]) === u);
    return !!(c && c[2] && !(c[3] && HAVE[c[3]]));
  };

  pool.forEach(a => {
    // 1. Thay tướng đang cầm hộ đồ cho a
    let x = rn.find(u => canOut(u) && split(u).some(y => holdMap[y] === a));
    // 2. Thay tướng sắp rời sân ở cấp sau (ưu tiên không cầm đồ & cùng hàng)
    if (!x) {
      x = rn.find(u => canOut(u) && doomedSet.has(u) && !hasOwnItem(u) && isFront(u) === isFront(a))
        || rn.find(u => canOut(u) && doomedSet.has(u) && !hasOwnItem(u))
        || rn.find(u => canOut(u) && doomedSet.has(u) && isFront(u) === isFront(a))
        || rn.find(u => canOut(u) && doomedSet.has(u));
    }
    // 3. Tướng 4–7 vàng có sớm: chỉ thay tướng KHÔNG nằm trong đội hình cuối (fin6) & rẻ hơn!
    if (!x && COST[a] >= 4) {
      const cands = rn.filter(u => canOut(u) && cost(u) < COST[a] && !split(u).some(y => fin6.has(y))).sort((u, v) => {
        const uIt = hasOwnItem(u) ? 1 : 0, vIt = hasOwnItem(v) ? 1 : 0;
        const uRole = isFront(u) === isFront(a) ? 0 : 1, vRole = isFront(v) === isFront(a) ? 0 : 1;
        return uIt - vIt || uRole - vRole || cost(u) - cost(v);
      });
      x = cands[0];
    }
    if (!x) return;
    usedOut.add(x);
    const keepBench = split(x).some(y => anyLater.has(y));
    const wasHolder = split(x).some(y => holdMap[y] === a);
    rows.push([x, a, keepBench, wasHolder]);
  });
  return rows;
}

function futureItems(n, unit) {
  const hit = branchNodes(n.b, n.row + 1)
    .map(q => q.ch.find(c => split(c[0]).includes(unit) && c[2]))
    .find(Boolean);
  return hit ? hit[2] : [];
}

function defaultItemCat(u) {
  if (RL[u] === "f") return "Đồ chống chịu";
  const apCnt = (UB[u] || []).filter(j => AP_SLUGS.has(j[0])).length;
  return apCnt >= 2 ? "Đồ AP" : "Đồ AD";
}

function itemMove(n, real, own, futIt) {
  const stay = new Set(branchNodes(n.b, n.row + 1).flatMap(q => q.ch.flatMap(c => split(c[0]))));
  const lines = [];
  own.forEach(x => futIt(x).forEach(it => {
    const from = real.find(c => c[2] && c[2].includes(it) && !split(c[0]).some(y => stay.has(y)));
    lines.push(from ? `${it}: chuyển từ ${from[0]} sang ${x}` : `${it}: đưa cho ${x}`);
  }));
  return lines.length ? `<div class="mv"><b>Chia đồ</b> ${lines.map(esc).join(" · ")}<small>theo đội cấp sau</small></div>` : "";
}

function board0(n) {
  const lv = SLOTS[n.row];
  const real = n.ch;
  const fillLabel = "Tự chọn";
  const swMap = new Map(swapPairs(n).map(([x, a]) => [x, a]));
  const onBoard = dangDung(n, swMap);
  const usedSubs = new Set();
  const futIt = x => futureItems(n, x);

  const renderChip = c => {
    const key = PICK[c[0]] || c[0];
    const swapIn = swMap.get(key);
    if (!swapIn) return chip(c, n, onBoard, usedSubs);
    const col = KC[cost(swapIn)] || "#8a94a6";
    const it = futIt(swapIn);
    return `<div class="ch">
      ${c[1] >= 3 ? `<div class="st s2">★★★</div>` : c[1] >= 2 ? `<div class="st s2">★★</div>` : `<div class="st s1">1★ đủ</div>`}
      <div class="nm hasf tog" style="--k:${col}" data-tog="${esc(swapIn)}" title="${esc(swapIn)} (${HAVE[swapIn] >= 2 ? "đã lên sao — bấm để bỏ" : "1★ — bấm lần nữa để đánh dấu 2★"})"><img class="fc" src="${face(swapIn)}" alt="" ${FBI}>${esc(swapIn)} ${HAVE[swapIn] >= 2 ? `<span class="okm s2">2★</span>` : `<span class="okm">✓</span>`}</div>
      <div class="was">${pic(key)}<s>${esc(key)}</s></div>
      ${itemIcons(swapIn, it.length ? it : [defaultItemCat(swapIn)])}
    </div>`;
  };

  if (!lv) {
    return `<div class="cap">Mua nếu gặp</div>
      <div class="chips">${n.ch.map(c => chip(c, n, onBoard, usedSubs)).join("")}</div>`;
  }

  const k = Math.max(0, lv - soO(real));
  const missF = real.filter(c => { const key = PICK[c[0]] || c[0]; return !swMap.has(key) && !haveAny(c[0]) && isFront(c[0]); }).length;
  const missB = real.filter(c => { const key = PICK[c[0]] || c[0]; return !swMap.has(key) && !haveAny(c[0]) && !isFront(c[0]); }).length;
  const needTxt = (missF || missB)
    ? ` · Thiếu: ${missF ? missF + " hàng đầu" : ""}${missF && missB ? ", " : ""}${missB ? missB + " hàng sau" : ""}`
    : " · Đủ tướng ✓";
  const cap = (soO(real) > lv
    ? `Sân ${lv} ô: chọn ${lv}/${real.length}`
    : k ? `Sân ${lv} ô: ${real.length} chính + ${k} ${fillLabel === "Tự chọn" ? "tự chọn" : "Cổ Điển"}` : `Sân ${lv} ô`) + needTxt;
  const { g, own0 } = slotPool(n);

  if (k && (g.length || own0.length)) {
    const full = own0.length >= k;
    const show = full ? own0.slice(0, k) : [...own0, ...g.filter(x => !HAVE[x])];
    const c2 = full
      ? `${k} ô trống: dùng tướng đã có (${own0.slice(0, k).join(", ")})`
      : own0.length ? `Gợi ý ${k} ô trống: đã có ${own0.join(", ")}, chọn thêm ${k - own0.length}:` : `Gợi ý ${k} ô trống (chọn ${k}):`;
    const fillChips = show.map(x => {
      const col = KC[cost(x)] || "#8a94a6";
      if (HAVE[x]) {
        const mk = HAVE[x] >= 2 ? `<span class="okm s2">${HAVE[x]}★</span>` : `<span class="okm">✓</span>`;
        return `<div class="ch"><div class="nm hasf tog" style="--k:${col}" data-tog="${esc(x)}" title="${esc(x)} (${HAVE[x] >= 2 ? "đã lên sao — bấm để bỏ" : "1★ — bấm lần nữa để đánh dấu 2★"})"><img class="fc" src="${face(x)}" alt="" ${FBI}>${esc(x)} ${mk}</div>${futIt(x).length ? itemIcons(x, futIt(x)) : '<div class="it"><span>đã có</span></div>'}</div>`;
      }
      return `<div class="ch"><div class="nm sug hasf tog" style="--k:${col}" data-tog="${esc(x)}" title="${esc(x)} (bấm nếu đã mua)"><img class="fc" src="${face(x)}" alt="" ${FBI}>${esc(x)}</div></div>`;
    }).join("");
    return `<div class="cap">${esc(`Sân ${lv} ô: ${real.length} tướng chính + ${k} ô gợi ý`)}</div>
      <div class="chips">${real.map(renderChip).join("")}</div>
      <div class="cap" style="margin-top:8px">${esc(c2)}</div>
      <div class="chips">${fillChips}</div>
      ${itemMove(n, real, show.filter(x => HAVE[x]), futIt)}`;
  }

  const blanks = Array.from({ length: k }, () => `<div class="ch"><div class="st"></div><div class="nm unk fill">${esc(fillLabel)}</div></div>`).join("");
  return `<div class="cap">${esc(cap)}</div><div class="chips">${real.map(renderChip).join("")}${blanks}</div>`;
}

function heldItems(n, unit) {
  const c = N.filter(q => q.b === n.b && q.row < n.row)
    .sort((a, b) => b.row - a.row)
    .map(q => q.ch.find(x => x[2] && split(x[0]).includes(unit)))
    .find(Boolean);
  if (!c) return [];
  const out = [];
  c[2].forEach(t => {
    if (CATS.includes(t)) (UB[unit] || []).slice(0, 2).forEach(i => out.push(i));
    else if (IVN[t]) out.push([IVN[t], t]);
  });
  return out;
}

function itemFlow(n, gone) {
  const cur = [
    ...(GOI[n.b + n.row] || []).filter(x => HAVE[x]).map(x => [x, ["*"]]),
    ...n.ch.filter(c => COST[split(c[0])[0]]).map(c => [PICK[c[0]] || split(c[0])[0], c[2]])
  ];
  const lat = branchNodes(n.b, n.row + 1).flatMap(q => q.ch.map(c => [split(c[0])[0], c[2]]));
  const rows = [];

  gone.forEach(x => {
    const u0 = split(x)[0];
    heldItems(n, u0).forEach(([f, v]) => {
      const wants = u => u[0] !== u0 && (UB[u[0]] || []).some(i => i[0] === f);
      const r = cur.find(u => u[1] && wants(u)) || cur.find(wants) || lat.find(u => u[1] && wants(u)) || lat.find(wants);
      const onNow = r && cur.some(u => u[0] === r[0]);
      const msg = r
        ? (onNow ? `${esc(x)} rời sân: đưa ${esc(v)} cho ${esc(r[0])}` : `để ${esc(v)} lại cho ${esc(r[0])} (cấp sau)`)
        : `gỡ ${esc(v)} khi có Kéo Tháo Đồ hoặc cho tướng gánh tạm`;
      rows.push(`<div class="sw"><b class="dd">Đồ</b>${pic(u0)}<img class="ic" src="${CDNI("items/" + f)}" alt="" ${FBI}><span>${esc(v)}</span><span class="ar">→</span>${r ? pic(r[0]) + `<span>${esc(r[0])}</span>` : ""}<em class="${r ? (onNow ? "ok" : "wt") : ""}">${msg}</em></div>`);
    });
  });
  return rows.join("");
}

function sellHtml(n) {
  const par = parentNode(n);
  if (!par) return "";

  const nm = c => split(c[0]).length > 1 ? [PICK[c[0]] || c[0]] : split(c[0]);
  const curSet = new Set([
    ...n.ch.flatMap(c => split(c[0])),
    ...fillers(n),
    ...(slotPool(n).k > fillers(n).length ? (GOI[n.b + n.row] || []) : [])
  ]);
  const laterSet = new Set(branchNodes(n.b, n.row + 1).flatMap(q => q.ch.flatMap(c => split(c[0]))));

  const pf = fillers(par);
  const swPar = swapPairs(par);
  const swCur = swapPairs(n);
  const curSwOut = new Set(swCur.flatMap(r => split(r[0])));
  const curSwIn = new Set(swCur.map(r => r[1]));
  const swOut = new Set(swPar.map(r => r[0]));
  const swOutUnits = new Set(swPar.flatMap(r => split(r[0])));

  const gone = [...par.ch.flatMap(nm), ...pf]
    .filter(x => !swOut.has(x) && split(x).every(y => COST[y] && !curSet.has(y) && !curSwIn.has(y)) && !noteCua(n).includes("bán " + x));
  const parOnBoard = new Set([
    ...par.ch.flatMap(c => split(c[0])).filter(y => !swOutUnits.has(y)),
    ...pf,
    ...swPar.map(r => r[1])
  ]);
  const arr = n.ch
    .filter(c => COST[split(c[0])[0]] && !split(c[0]).some(y => parOnBoard.has(y) || curSwOut.has(y) || curSwIn.has(y)))
    .map(c => PICK[c[0]] || c[0]);

  if (!gone.length && !arr.length) return "";
  const flow = itemFlow(n, gone);

  const uKeep = new Map();
  activeUnlockTasks(n.b, n.row).forEach(t => {
    [...(t.k || []), ...(UHOLD[t.id] || [])].forEach(u => { if (!uKeep.has(u)) uKeep.set(u, t.u || t.id); });
  });
  const whyKeep = x => split(x).map(y => uKeep.get(y)).find(Boolean);
  const sell = gone.filter(x => !split(x).some(y => laterSet.has(y)) && !whyKeep(x));
  const keep = gone.filter(x => !sell.includes(x));

  const prevEver = new Set(N.filter(q => q.b === n.b && q.row < n.row).flatMap(q => q.ch.flatMap(c => split(c[0]))));
  const fromBench = x => !!x && split(x).some(y => swOutUnits.has(y) || (HAVE[y] && prevEver.has(y)));

  const used = new Set();
  const rows = [];
  [...sell, ...keep].forEach(x => {
    const a = arr.find(y => !used.has(y) && isFront(y) === isFront(x)) || arr.find(y => !used.has(y));
    if (a) used.add(a);
    const uk = whyKeep(x);
    const fb = fromBench(a);
    const lab = a && !haveAny(a) ? `<b class="kp">TẠM GIỮ</b>` : keep.includes(x) ? `<b class="kp">XUỐNG BENCH</b>` : `<b>BÁN NGAY</b>`;
    if (a) {
      const putTxt = fb ? `đưa ${esc(a)} từ bench lên sân` : `đưa ${esc(a)} lên sân`;
      const msg = haveAny(a)
        ? (uk ? `đã có, ${putTxt}; cho ${esc(x)} xuống bench mở ${esc(uk)}`
          : keep.includes(x) ? `đã có, ${putTxt}; cho ${esc(x)} xuống bench (cấp sau dùng lại)`
          : fb ? `${putTxt}, bán ${esc(x)}` : "đã có, đổi ngay")
        : `chưa có ${esc(a)}: giữ ${esc(x)} trên sân tới khi mua được`;
      rows.push(`<div class="sw">${lab}${pic(x)}<s>${esc(x)}</s><span class="ar">→</span>${pic(a)}<span>${esc(a)}</span><em class="${haveAny(a) ? "ok" : "wt"}">${msg}</em></div>`);
    } else {
      const msg = uk ? `xuống bench, giữ mở ${esc(uk)}` : keep.includes(x) ? "rời sân, cấp sau dùng lại" : "không cần nữa, bán luôn";
      rows.push(`<div class="sw">${lab}${pic(x)}<s>${esc(x)}</s><em>${msg}</em></div>`);
    }
  });

  arr.filter(a => !used.has(a)).forEach(a => {
    const fb = fromBench(a);
    const badge = fb ? `<b class="kp">TỪ BENCH LÊN</b>` : `<b class="ad">Thêm</b>`;
    const msg = fb ? `đưa ${esc(a)} từ bench lên sân lại` : haveAny(a) ? "đã có, đưa lên sân" : "ô mới khi lên cấp";
    rows.push(`<div class="sw">${badge}${pic(a)}<span>${esc(a)}</span><em class="${haveAny(a) || fb ? "ok" : "wt"}">${msg}</em></div>`);
  });

  return `<div class="sell">${rows.join("")}${flow}</div>`;
}

function swapHtml(n) {
  const rows = swapPairs(n).map(([x, a, kp, held]) =>
    `<div class="sw">${kp ? `<b class="kp">XUỐNG BENCH</b>` : `<b>BÁN NGAY</b>`}${pic(x)}<s>${esc(x)}</s><span class="ar">→</span>${pic(a)}<span>${esc(a)}</span><em class="ok">Đưa ${esc(a)} lên sân (có sớm${held ? `, chuyển đồ từ ${esc(x)}` : ""}). ${esc(x)} ${kp ? "xuống bench, cấp sau dùng lại" : "bán luôn"}.</em></div>`
  );
  return rows.length ? `<div class="sell">${rows.join("")}</div>` : "";
}

function planHtml(n) {
  if (n.row > 2) return "";
  const src = branchNodes(n.b, 6);
  const wantMap = new Map();
  const used = new Set();

  src.forEach(q => q.ch.forEach(c => {
    if (!c[2]) return;
    const u = PICK[c[0]] || split(c[0])[0];
    if (wantMap.has(u)) return;
    const its = [];
    c[2].forEach(t => {
      if (CATS.includes(t)) (UB[u] || []).filter(i => !used.has(i[0])).slice(0, 2).forEach(i => its.push(i));
      else if (IVN[t]) its.push([IVN[t], t]);
    });
    its.forEach(i => used.add(i[0]));
    if (its.length) wantMap.set(u, { its, tk: c[2].includes("Đồ chống chịu"), cat: c[2].find(x => CATS.includes(x)) });
  }));
  if (!wantMap.size) return "";

  const cur = n.ch.filter(c => COST[split(c[0])[0]]).map(c => ({ u: PICK[c[0]] || split(c[0])[0], it: c[2], h: c[3] }));
  const mem = {};
  const taken = new Set(cur.filter(c => c.h).map(c => c.u));
  wantMap.forEach((_, u) => {
    if (!cur.some(c => c.u === u || c.h === u)) {
      const hc = cur.find(c => HOLD[n.b] && HOLD[n.b][c.u] === u);
      if (hc && !taken.has(hc.u)) { hc.h = u; taken.add(hc.u); }
    }
  });

  const tmpFor = (u, tk, its, cat) => {
    if (HAVE[u] || cur.some(c => c.u === u)) return null;
    const hc = cur.find(c => c.h === u);
    if (hc) return hc.u;
    let cand = cur.filter(c => c.u !== u && !c.h && (RL[c.u] === "f") === tk && !(c.it && c.it.some(x => CATS.includes(x) && x !== cat)));
    const free = cand.filter(c => !taken.has(c.u));
    if (free.length) cand = free;
    const isTk = c => (UB[c.u] || []).some(j => j[0] === "da_gargoylestoneplate");
    const c2 = cand.filter(c => isTk(c) === tk);
    if (c2.length) cand = c2;
    if (!tk && cat) {
      const isAP = x => (UB[x] || []).filter(j => AP_SLUGS.has(j[0])).length >= 2;
      const c3 = cand.filter(c => isAP(c.u) === (cat === "Đồ AP"));
      if (c3.length) cand = c3;
    }
    const sc = c => its.filter(i => (UB[c.u] || []).some(j => j[0] === i[0])).length;
    const best = cand.slice().sort((a, b) => sc(b) - sc(a))[0];
    const r = (best && sc(best) > 0 ? best : null) || cand.find(c => c.it && c.it.includes(cat)) || cand.find(c => c.u === mem[cat]) || cand[0];
    if (r) { mem[cat] = r.u; taken.add(r.u); }
    return r ? r.u : null;
  };

  const rows = [...wantMap].slice(0, 3).sort((a, b) => b[1].tk - a[1].tk).map(([u, h]) => {
    const t = tmpFor(u, h.tk, h.its, h.cat);
    const icons = h.its.map(([f, v]) => `<img class="ic" src="${CDNI("items/" + f)}" alt="${esc(v)}" title="${esc(v)}" ${FBI}>`).join("");
    return `<div class="gpr">${pic(u)}${icons}${t && COST[t] ? `<span class="ar">⇐</span>${pic(t)}<small class="gtm">tạm</small>` : ""}</div>`;
  }).join("");
  return `<div class="gp"><b title="Mỗi món 1 cái, đồ chống chịu trước">Ghép đồ</b>${rows}</div>`;
}

function benchHtml(n) {
  const on = new Set(n.ch.flatMap(c => split(c[0])));
  const names = new Set();
  const needed = new Set();
  const futNodes = branchNodes(n.b, n.row);

  futNodes.forEach(q => {
    q.ch.forEach(c => {
      const ps = split(c[0]);
      ps.forEach(x => { if (COST[x]) names.add(x); });
      if (ps.length > 1) {
        const ch = pickedOf(c[0]);
        if (ch && COST[ch]) needed.add(ch);
        else ps.forEach(x => { if (COST[x]) needed.add(x); });
      } else if (COST[ps[0]]) {
        needed.add(ps[0]);
      }
    });
    (q.bench || []).forEach(x => {
      if (!COST[x]) return;
      names.add(x);
      const inAlt = futNodes.some(r => r.ch.some(c => split(c[0]).length > 1 && split(c[0]).includes(x)));
      if (!inAlt) needed.add(x);
    });
  });

  on.forEach(x => names.delete(x));
  const notes = (n.bench || []).filter(x => !COST[x]);
  if (!names.size && !notes.length) return "";

  const sorted = [...names].sort((a, b) => COST[a] - COST[b] || a.localeCompare(b));
  const rows = sorted.map(x => {
    const skip = !HAVE[x] && !needed.has(x);
    const hint = skip
      ? `<small class="lh">không cần nữa</small>`
      : (LHINT[x] && locked(x) ? `<small class="lh">${esc(LHINT[x])}</small>` : "");
    return `<label class="hv${skip ? " skip" : ""}"${skip ? ' title="Đã chọn tướng kia trong cặp 1-trong-2"' : ""}>
      <input type="checkbox" data-have="${esc(x)}"${HAVE[x] ? " checked" : ""}>
      <img class="bf" style="border-color:${KC[COST[x]]}" src="${face(x)}" alt="" ${FBI}>
      <span>${esc(x)}${locked(x) ? " 🔒" : ""}${hint}</span><em>${COST[x]}</em>
    </label>`;
  }).join("");

  return `<h3>Bench</h3>${notes.length ? `<ul>${notes.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${sorted.length ? rows : ""}`;
}

function forkHtml(n) {
  if (n.row === 3) {
    return `<div class="fork"><b>Rẽ theo lõi 2 (3-2)</b>${Object.entries(L2N).map(([k, v]) =>
      `<button type="button" data-l2="${k}" aria-pressed="${L2 === k}">${esc(v)}</button>`
    ).join("")}</div>`;
  }
  if (n.row < 4 || !L2) return "";
  const txt = L2 === "an" ? EMB[n.b] : L2 === "kt" ? "Đã đổi lịch lên cấp ở ô trên." : "Đi tiếp như cũ, ghép đồ sớm giữ máu.";
  return txt && (L2 !== "an" || n.row <= 5) ? `<div class="fork on"><b>Lõi 2: ${esc(L2N[L2])}</b><small>${esc(txt)}</small></div>` : "";
}

const noteCua = n => (altDang(n.b, n.row) || {}).note || n.note || "";
function ecoHtml(n) {
  const kt = ECOKT[n.b] || ECOKT;
  const eList = ECO[n.b] || ECO.f8 || [];
  const t = (L2 === "kt" && kt[n.row]) || eList[n.row];
  return t ? `<div class="eco ${t[0] === "r" ? "roll" : "save"}"><b>${t[0] === "r" ? "Đổi shop" : "Tích vàng"}</b> ${esc((!(L2 === "kt" && kt[n.row]) && (altDang(n.b, n.row) || {}).eco) || t[1])}</div>` : "";
}

function cap10Html(n) {
  if (n.row !== ROWS.length - 1) return "";
  const x = CAP10[n.b];
  return x ? `<div class="cap10"><b>Cấp 10–12 (Xẻng / Chảo / Vương Miện)</b><div><b>+1 (C10):</b> ${esc(x.c10)} · <b>+2 (C11):</b> ${esc(x.c11)} · <b>+3 (C12):</b> ${esc(x.c12)}</div><small>${esc(x.sp)}</small></div>` : "";
}

function board(n) {
  return board0(n) + planHtml(n) + swapHtml(n) + sellHtml(n);
}

function hexGridHtml(n) {
  const hd = hexOf(n.b, n.row);
  if (!hd) return "";
  const swMap = new Map(swapPairs(n).map(([x, a]) => [x, a]));
  const tam = hd.tu === 0 && hd.v === 1 ? new Map() : ownedSubsOf(n);     // (xem trước kiểu "Đã mở": vẽ đúng tướng của guide) Viego → Taric: ô của Viego vẽ Taric (đang đứng tạm)
  // Ô cấp đang chơi của bài đang chọn: vẽ ĐỒ ĐANG CÓ trên từng tướng (theo mục "Đồ → gắn cho ai"), đồ chuẩn chưa có thì mờ
  let coDo = null;
  if (n.row === STG && n.b === sel && typeof doChoAi === "function" && typeof trkPlan === "function") {
    coDo = new Map();
    try { doChoAi(trkPlan()).forEach(x => { if (x.to) { if (!coDo.has(x.to)) coDo.set(x.to, []); coDo.get(x.to).push(x.f); } }); } catch (_) { coDo = null; }
  }
  const tenDo = f => (typeof itTen === "function" ? itTen(f) : f);
  const occ = new Map();
  // Bàn cờ ghi 1 tên ("Varus") nhưng ô của cấp là 2 lựa chọn ("Varus / Galio"): vẽ con ĐANG GIỮ ô đó (pickedOf), để bàn cờ,
  // thẻ cấp và "Bán tướng thừa" nói cùng một điều. Con còn lại (dự phòng) chỉ hiện nếu đang đứng tạm ô khác.
  const coTren = new Set(hd.u.flatMap(x => split(x[2])));
  const oCua = raw => {
    if (raw.includes(" / ") || !COST[raw]) return raw;
    const c = n.ch.find(q => q[0].includes(" / ") && split(q[0]).includes(raw));
    return c && split(c[0]).every(x => x === raw || !coTren.has(x)) ? c[0] : raw;
  };
  const trenBan = new Set(hd.u.flatMap(x => { if (typeof laOToc === "function" && laOToc(x[2])) return []; const o = oCua(x[2]), p = o.includes(" / ") ? pickedOf(o) : ""; return p && HAVE[p] ? [p] : split(o); }));
  const usedToc = new Set(trenBan);
  hd.u.forEach(([r, c, raw]) => occ.set(r + "," + c, oCua(raw)));
  const sx = 50, sy = 41, pad = 6;
  const cells = [];

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 7; c++) {
      const left = pad + c * sx + (r % 2 ? sx / 2 : 0);
      const top = pad + r * sy;
      const raw = occ.get(r + "," + c);
      if (!raw) {
        cells.push(`<div class="hx emp" style="left:${left}px;top:${top}px"></div>`);
        continue;
      }
      if (typeof laOToc === "function" && laOToc(raw)) {
        const t = tocCuaO(raw), ten = (typeof TVI0 !== "undefined" && TVI0[t]) || t;
        const uCo = chonTuongToc(t, usedToc);
        if (uCo) {
          usedToc.add(uCo);
          const sN = (typeof SHORT_NM !== "undefined" && SHORT_NM[uCo]) || uCo, st = HAVE[uCo] || 1;
          cells.push(`<div class="hx occ tog" style="left:${left}px;top:${top}px;--k:${KC[COST[uCo]] || "#06b6d4"}" data-tog="${esc(uCo)}" data-tt="u:${esc(uCo)}" title="${esc(uCo)} đang đáp ứng ô Bất kỳ ${ten}">
            <div class="hxf"><div class="hxi"><img src="${face(uCo)}" alt="${esc(uCo)}" ${FBI}><span class="hxn">${esc(sN)}</span></div></div>
            <span class="hxst${st >= 2 ? " s2" : ""}">${st >= 2 ? st + "★" : "✓"}</span>
          </div>`);
        } else {
          const img = `https://cdn.metatft.com/file/metatft/traits/tft19_${t.toLowerCase().replace(/[^a-z0-9]/g, "")}.png`;
          cells.push(`<div class="hx occ otoc" style="left:${left}px;top:${top}px;--k:#06b6d4" data-tt="t:${esc(t)}" title="Đặt bất kỳ tướng thuộc tộc ${esc(ten)} vào ô này">
            <div class="hxf"><div class="hxi otoc-i"><img src="${img}" alt="${esc(ten)}" ${FBI}><span class="hxn">${esc(ten)}</span></div></div>
            <span class="hxst otoc-b">bất kỳ</span>
          </div>`);
        }
        continue;
      }
      const sm = typeof SUMMON !== "undefined" && SUMMON[raw];
      if (sm) {
        cells.push(`<div class="hx occ sum" style="left:${left}px;top:${top}px;--k:${sm.col}" title="${esc(sm.tip)}">
          <div class="hxf"><div class="hxi"><img src="${CDNI("champions/" + sm.img)}" alt="${esc(raw)}" ${FBI}><span class="hxn">${esc(raw)}</span></div></div>
          <span class="hxst sum">${esc(sm.badge)}</span>
        </div>`);
        continue;
      }
      const picked = pickedOf(raw) || split(raw)[0];
      const sw = swMap.get(picked) || swMap.get(raw);
      const u = sw || picked;
      const col = KC[COST[u]] || "#8a94a6";
      const st = HAVE[u] || 0;
      const sName = (typeof SHORT_NM !== "undefined" && SHORT_NM[u]) || u;
      const badge = st >= 2 ? `<span class="hxst s2">${st}★</span>` : st === 1 ? `<span class="hxst">✓</span>` : "";

      let its = [];
      if (sw) {
        if (futureItems(n, u).length || (COST[u] || 0) >= 5) its = (UB[u] || []).slice(0, 3);
      } else {
        const ch = n.ch.find(x => x[0] === raw || split(x[0]).includes(picked));
        const r6 = n.row >= 7 ? N.find(q => q.b === n.b && q.row === 6) : null;
        const r6ch = r6 && r6.ch.find(x => split(x[0]).includes(u) && x[2]);
        if (ch && ch[2] && !(ch[3] && HAVE[ch[3]])) its = (UB[ch[3] || u] || []).slice(0, 3);
        else if (r6ch) its = (UB[u] || []).slice(0, 3);
      }
      const t0 = !sw && !st ? tam.get(u) : null;
      const t = t0 && !trenBan.has(t0) ? t0 : null;     // tướng đã có ô riêng trên bàn này thì không vẽ thêm lần nữa ở ô "tạm"
      let itHtml = its.length
        ? `<div class="hxits">${its.map(([f, v]) => `<img src="${CDNI("items/" + f)}" alt="${esc(v)}" data-tt="i:${esc(f)}" ${FBI}>`).join("")}</div>`
        : "";
      if (coDo) {
        const dang = (coDo.get(t || u) || []).slice(0, 3);
        const thieu = its.filter(([f]) => !dang.includes(f)).slice(0, Math.max(0, 3 - dang.length));
        itHtml = dang.length || thieu.length
          ? `<div class="hxits">${dang.map(f => `<img class="co" src="${CDNI("items/" + f)}" alt="" data-tt="i:${esc(f)}" ${FBI}>`).join("")}${thieu.map(([f, v]) => `<img class="thieu" src="${CDNI("items/" + f)}" alt="" data-tt="i:${esc(f)}" ${FBI}>`).join("")}</div>`
          : "";
      }
      if (t) {
        // Bấm vẫn là đánh dấu ĐÃ MUA tướng chính (u); tướng tạm (t) đã có sẵn nên không cần bấm
        const tN = (typeof SHORT_NM !== "undefined" && SHORT_NM[t]) || t;
        cells.push(`<div class="hx occ tog tam" style="left:${left}px;top:${top}px;--k:${KC[COST[t]] || "#8a94a6"}" data-tog="${esc(u)}" data-tt="u:${esc(t)}" title="${esc(`${t} đứng TẠM ở ô của ${u} (chưa có ${u}). Mua được ${u} thì đặt vào ô này, bán ${t}. Bấm khi đã mua ${u}.`)}">
          <div class="hxf"><div class="hxi"><img src="${face(t)}" alt="${esc(t)}" ${FBI}><span class="hxn">${esc(tN)}</span></div></div>
          <span class="hxst tam">tạm</span>${itHtml}
        </div>`);
        continue;
      }
      const khoaCua = hd.thay && hd.thay.get(u);                          // đang đứng thay tướng chưa mở khóa
      if (khoaCua) {
        const bd = st >= 2 ? `<b>${st}★</b>` : st === 1 ? "<b>✓</b>" : "";
        cells.push(`<div class="hx occ tog thk${st ? "" : " miss"}" style="left:${left}px;top:${top}px;--k:${col}" data-tog="${esc(u)}" data-tt="u:${esc(u)}" title="${esc(`${u} đứng thay ${khoaCua} (chưa mở khóa). Mở được ${khoaCua} thì đổi vào. Bấm để đánh dấu đã có ${u}.`)}">
          <div class="hxf"><div class="hxi"><img src="${face(u)}" alt="${esc(u)}" ${FBI}><span class="hxn">${esc(sName)}</span></div></div>
          <span class="hxst thk">${bd}🔒<img src="${face(khoaCua)}" alt="${esc(khoaCua)}" ${FBI}></span>${itHtml}
        </div>`);
        continue;
      }
      const tip = `${u}${sw ? ` (thay sớm cho ${picked})` : ""} · ${COST[u]}v (${st >= 2 ? `đã ${st}★ — bấm ${st === 2 && can3(u) ? "đánh dấu 3★" : "bỏ"}` : st === 1 ? "1★ — bấm lên 2★" : "chưa có — bấm đánh dấu"})`;
      cells.push(`<div class="hx occ tog${st ? "" : " miss"}" style="left:${left}px;top:${top}px;--k:${col}" data-tog="${esc(u)}" data-tt="u:${esc(u)}" title="${esc(tip)}">
        <div class="hxf"><div class="hxi"><img src="${face(u)}" alt="${esc(u)}" ${FBI}><span class="hxn">${esc(sName)}</span></div></div>
        ${badge}${itHtml}
      </div>`);
    }
  }
  return `<div class="hgrid">${cells.join("")}</div>`;
}

function hexTraitsHtml(n, hd) {
  if (typeof demToc !== "function" || typeof mocToc !== "function") return "";
  const us = hd.u.map(x => (typeof laOToc === "function" && laOToc(x[2])) ? x[2] : (pickedOf(x[2]) || split(x[2])[0])).filter(u => COST[u] || (typeof laOToc === "function" && laOToc(u)));
  if (!us.length) return "";
  const anT = (typeof BAI_TC !== "undefined" && BAI_TC[n.b] && BAI_TC[n.b].anT) || {};
  const d = demToc(us, anT);
  const ds = Object.keys(d).map(t => {
    const m = mocToc(t), v = d[t], dat = m.filter(x => x <= v).pop() || 0, ke = m.find(x => x > v) || 0;
    return { t, m, v, dat, ke };
  }).filter(x => x.dat).sort((a, b) => b.m.indexOf(b.dat) - a.m.indexOf(a.dat) || b.v - a.v);
  if (!ds.length) return "";
  const btr = esc(us.join(","));
  const ten = t => (typeof TVI0 !== "undefined" && TVI0[t]) || t;
  const img = t => `https://cdn.metatft.com/file/metatft/traits/tft19_${t.toLowerCase().replace(/[^a-z0-9]/g, "")}.png`;
  return `<div class="hxtr" data-btr="${btr}">${ds.map(x => {
    const lv = x.m.length === 1 ? 3 : !x.ke ? 3 : x.m.indexOf(x.dat) ? 2 : 1;
    return `<span class="t${lv}" data-tt="t:${esc(x.t)}" data-btr="${btr}"><i><img src="${img(x.t)}" alt="" ${FBI}></i><b>${x.v}</b>${esc(ten(x.t))}</span>`;
  }).join("")}</div>`;
}

function hexBoxHtml(n) {
  const hd = hexOf(n.b, n.row);
  if (!hd) return "";
  const curR = ROWS[n.row] || ROWS[0];
  const altD = altDang(n.b, n.row);
  const tipList = altD && altD.tips ? altD.tips : Array.isArray(NOW_TIPS) ? (NOW_TIPS[n.row] || []) : ((NOW_TIPS[n.b] && NOW_TIPS[n.b][n.row]) || []);
  const tips = [...tipList];                                              // cách mở khóa vẽ bằng hình ở moKhoaHtml (unlock.js)
  const trenBan = new Set(hd.u.flatMap(x => split(x[2])));     // kiểu xếp "chưa mở khóa" không vẽ ô của tướng chưa mở → không nhắc "đứng tạm"
  if (n.row === STG && (sel === "all" || n.b === sel)) ownedSubsOf(n).forEach((t, u) => trenBan.has(u) && tips.unshift(`${t} đứng TẠM ở ô của ${u} (ô ghi "tạm" trên bàn cờ). Mua được ${u} thì đổi vào, rồi mới bán ${t}.`));
  if (n.row === STG && typeof mauThap === "function" && mauThap()) tips.unshift(`⚠ Máu còn ${mauHienTai()}: dùng vàng để mạnh lên NGAY, ghép hết đồ, đừng giữ lãi.`);
  const nowBox = tips.length
    ? `<div class="nowbox"><b>Làm gì ngay lúc này (${esc(curR.l)} · ${esc(rowR(n.b, n.row))})</b><ul>${tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`
    : "";
  return `<h3>Xếp đội hình · ${esc(curR.l)} <small>Hàng 1 trên · Hàng 4 dưới</small></h3>
    ${hexTabsHtml(n, hd)}
    ${hexGridHtml(n)}
    ${hexTraitsHtml(n, hd)}
    ${moKhoaHtml(n, hd)}
    ${hd.tip ? `<div class="hxtip">${esc(hd.tip)}</div>` : ""}
    ${typeof tipTocHtml === "function" ? tipTocHtml(hd.u.flatMap(x => split(x[2]).slice(0, 1))) : ""}
    ${nowBox}`;
}

function nodeHtml(n) {
  const [bn, , tag] = BR[n.b];
  return `<h2>${esc(bn)} <span style="font-size:12px;color:var(--mute);font-weight:400">${esc(tag)}</span></h2>
    ${ecoHtml(n)}${forkHtml(n)}${board(n)}${noteCua(n) ? `<div class="note">${esc(noteCua(n))}</div>` : ""}${cap10Html(n)}`;
}

// ===== 5. Chuẩn bị dữ liệu kế thừa đồ & khởi tạo DOM cây =====
const GUT = 260, NW = 300, BW = 150, BG = 18, HW = 412, HG = 18, PITCH = NW + BW + BG + HW + HG + 46, X0 = GUT + 40;
const w = document.getElementById("w");
const svg = document.getElementById("ln");
const vp = document.getElementById("vp");

function addBox(cls, html, attrs = {}) {
  const d = document.createElement("div");
  d.className = "box " + cls;
  d.innerHTML = html;
  Object.assign(d.dataset, attrs);
  w.appendChild(d);
  return d;
}
const nx = c => X0 + c * PITCH + BW + BG;

const root = addBox("root", `<h2>Bắt đầu trận</h2>`);
root.style.width = "760px";
const bands = ROWS.map(() => { const d = document.createElement("div"); d.className = "band"; w.prepend(d); return d; });
const lvs = ROWS.map((R, ri) => {
  const od = typeof SHOP_ODDS !== "undefined" && SHOP_ODDS[ri];
  const odHtml = od ? `<div class="odds" title="Tỉ lệ % ra tướng theo bậc (1v → 5v) ở cấp này">${od.map((p, j) => `<span style="--k:${KC[j + 1]}" class="${p ? "" : "z"}">${j + 1}v <b>${p}%</b></span>`).join("")}</div>` : "";
  const d = addBox("lv", `<b>${esc(R.l)}</b><div class="r">${esc(R.r)}</div>${odHtml}<ul>${R.g.map(x => `<li>${esc(x)}</li>`).join("")}</ul>${R.t ? `<div class="note" style="margin-top:6px;color:var(--mute)">${esc(R.tl)}</div><div class="tags">${R.t.map(x => `<span>${esc(x)}</span>`).join("")}</div>` : ""}`);
  d.style.width = GUT + "px";
  return d;
});

// Kế thừa đồ cầm giữa các cấp trong cùng 1 nhánh
N.slice().sort((x, y) => x.row - y.row).forEach(n => {
  const par = parentNode(n);
  if (!par) return;
  n.ch = n.ch.map(c => {
    if (c[2]) return c;
    const target = (HOLD[n.b] || {})[c[0]];
    if (target && n.ch.some(x => split(x[0]).includes(target))) return c;
    const pc = par.ch.find(x => x[0] === c[0]);
    return pc && pc[2] ? [c[0], c[1], pc[2]] : c;
  });
});
N.forEach(n => n.ch.forEach(c => {
  const target = (HOLD[n.b] || {})[c[0]];
  if (c[2] && target && c[2].some(x => CATS.includes(x))) c[3] = target;
}));
N.forEach(n => { n.ch0 = n.ch; });

function applyLocks() {
  N.forEach(n => {
    const L = LOCKU[n.b] || {};
    const a = altDang(n.b, n.row), ra = (a && a.ra) || [];
    n.ch = (a && a.vao ? [...n.ch0.filter(c => !ra.includes(c[0])), ...a.vao] : n.ch0).map(c => {
      const r = L[c[0]];
      return r && !DONE[r[0]] && !HAVE[c[0]] ? [r[1], c[1]] : c;
    });
  });
}
applyLocks();

const els = N.map(n => {
  dungDo(n.b);                                            // bài tự chế có bảng đồ riêng (custom.js)
  const [, col] = BR[n.b];
  const node = addBox("node", nodeHtml(n), { b: n.b });
  node.style.cssText += `--c:${col};width:${NW}px`;
  const bh = benchHtml(n);
  let bench = null;
  if (bh) {
    bench = addBox("bench", bh, { b: n.b });
    bench.style.width = BW + "px";
  }
  const hh = hexBoxHtml(n);
  let hex = null;
  if (hh) {
    hex = addBox("hexbox", hh, { b: n.b });
    hex.style.cssText += `--c:${col};width:${HW}px`;
  }
  return { n, node, bench, hex };
});

// ===== 6. Bố cục, nối dây SVG & điều khiển góc nhìn =====
let W = 0, H = 0, rowY = [];
let tx = 0, ty = 70, z = 1;
const TOP = () => document.querySelector(".bar").offsetHeight + 10;
const trkLe = () => { const t = document.getElementById("trk"); return (t && t.offsetWidth ? t.offsetWidth : 310) + 20; };

const showTree = () => ALL || sel !== "all";
const rowOn = i => showTree() && (ALL || (i >= STG && i <= STG + 1));
const vis = n => rowOn(n.row) && (ALL || n.b === sel);

function centerRoot() {
  if (MOBI()) { z = Math.max(0.3, Math.min(1, (innerWidth - 12) / root.offsetWidth)); tx = 6; ty = TOP(); apply(); return; }
  const lp = TRK.open && TRK.side === "l" ? trkLe() : 16;
  const rp = TRK.open && TRK.side === "r" ? trkLe() : 16;
  tx = Math.max(lp, lp + (innerWidth - lp - rp - root.offsetWidth * z) / 2);
  ty = TOP();
  apply();
}

function layout() {
  syncRowR();
  let y = 40;
  const visible = els.filter(e => vis(e.n));
  // Điện thoại: mọi ô rộng bằng bàn cờ (HW) và xếp dọc; máy tính: bố cục ngang như cũ
  const mobi = MOBI();
  root.style.width = (mobi ? HW + 28 : 760) + "px";
  lvs.forEach(d => { d.style.width = (mobi ? HW : GUT) + "px"; });
  els.forEach(e => { e.node.style.width = (mobi ? HW : NW) + "px"; if (e.bench) e.bench.style.width = (mobi ? HW : BW) + "px"; });
  if (mobi) y = 8;
  els.forEach(e => {
    const hide = !vis(e.n);
    e.node.classList.toggle("hid", hide);
    if (e.bench) e.bench.classList.toggle("hid", hide);
    if (e.hex) e.hex.classList.toggle("hid", hide);
  });

  if (!showTree()) {
    ROWS.forEach((_, i) => { lvs[i].classList.add("hid"); bands[i].classList.add("hid"); });
    root.style.left = "0px";
    root.style.top = y + "px";
    W = root.offsetWidth + 40;
    H = y + root.offsetHeight + 80;
    w.style.width = W + "px";
    w.style.height = H + "px";
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.innerHTML = "";
    return;
  }

  if (mobi) {
    // Xếp dọc từng cấp: nhãn cấp → (ô đội hình → bàn cờ → hàng chờ) của từng bài đang hiện
    root.style.left = "0px";
    root.style.top = y + "px";
    y += root.offsetHeight + 24;
    ROWS.forEach((_, i) => {
      const on = rowOn(i);
      lvs[i].classList.toggle("hid", !on);
      bands[i].classList.toggle("hid", !on);
      if (!on) return;
      const y0 = y;
      lvs[i].style.left = "0px";
      lvs[i].style.top = y + "px";
      y += lvs[i].offsetHeight + 10;
      visible.filter(e => e.n.row === i).forEach(e => {
        [e.node, e.hex, e.bench].forEach(d => {
          if (!d) return;
          d.style.left = "0px";
          d.style.top = y + "px";
          y += d.offsetHeight + 10;
        });
        y += 8;
      });
      bands[i].style.top = (y0 - 6) + "px";
      bands[i].style.height = (y - y0 + 6) + "px";
      bands[i].style.opacity = i % 2 ? 0 : 1;
      rowY.push([y0 - 10, y + 10, i]);
      y += 22;
    });
    W = HW + 32;
    H = y;
    bands.forEach(b => { b.style.width = W + "px"; });
    w.style.width = W + "px";
    w.style.height = H + "px";
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.innerHTML = "";
    return;
  }

  const cols = [...new Set(visible.map(e => e.n.c))].sort((a, b) => a - b);
  if (!cols.length) cols.push(0);
  const colIdx = c => Math.max(0, cols.indexOf(c));
  const hasHex = visible.some(e => e.hex);
  const cx = (nx(0) + nx(cols.length - 1) + NW + (hasHex ? HG + HW : 0) - BW - BG) / 2;
  root.style.left = Math.max(16, cx - 380) + "px";
  root.style.top = y + "px";
  y += root.offsetHeight + 80;

  ROWS.forEach((_, i) => {
    const on = rowOn(i);
    lvs[i].classList.toggle("hid", !on);
    bands[i].classList.toggle("hid", !on);
    if (!on) return;
    const items = visible.filter(e => e.n.row === i);
    let h = lvs[i].offsetHeight;
    items.forEach(e => {
      h = Math.max(h, e.node.offsetHeight, e.bench ? e.bench.offsetHeight : 0, e.hex ? e.hex.offsetHeight + 10 : 0);
    });
    lvs[i].style.left = "16px";
    lvs[i].style.top = y + "px";
    items.forEach(e => {
      const x = nx(colIdx(e.n.c));
      e.node.style.left = x + "px";
      e.node.style.top = y + "px";
      if (e.bench) {
        e.bench.style.left = (x - BW - BG) + "px";
        e.bench.style.top = (y + 10) + "px";
      }
      if (e.hex) {
        e.hex.style.left = (x + NW + HG) + "px";
        e.hex.style.top = (y + 10) + "px";
      }
    });
    bands[i].style.top = (y - 30) + "px";
    bands[i].style.height = (h + 60) + "px";
    bands[i].style.opacity = i % 2 ? 0 : 1;
    rowY.push([y - 45, y + h + 45, i]);
    y += h + 90;
  });

  W = Math.max(nx(cols.length - 1) + NW + (hasHex ? HG + HW : 0) + 40, cx + 360);
  H = y;
  bands.forEach(b => { b.style.width = W + "px"; });
  w.style.width = W + "px";
  w.style.height = H + "px";
  svg.setAttribute("width", W);
  svg.setAttribute("height", H);
  draw();
}

function draw() {
  const V = els.filter(e => vis(e.n));
  if (!V.length) { svg.innerHTML = ""; return; }
  const paths = [];
  const bot = el => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight];
  const top = el => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop];
  const curve = (a, b, br) => {
    const m = (a[1] + b[1]) / 2;
    paths.push(`<path d="M${a[0]} ${a[1]}C${a[0]} ${m},${b[0]} ${m},${b[0]} ${b[1]}" data-b="${br || ""}"/>`);
  };

  const r0 = Math.min(...V.map(e => e.n.row));
  V.filter(e => e.n.row === r0).forEach(e => curve(bot(root), top(e.node), e.n.b));
  V.forEach(e => {
    V.filter(f => f.n.b === e.n.b && f.n.row === e.n.row + 1).forEach(f => curve(bot(e.node), top(f.node), e.n.b));
    if (e.bench) {
      const y = e.bench.offsetTop + 28;
      paths.push(`<path class="bl" d="M${e.bench.offsetLeft + BW} ${y}H${e.node.offsetLeft}" data-b="${e.n.b}"/>`);
    }
    if (e.hex) {
      const y = e.hex.offsetTop + 28;
      paths.push(`<path class="hl" d="M${e.node.offsetLeft + NW} ${y}H${e.hex.offsetLeft}" data-b="${e.n.b}"/>`);
    }
  });

  svg.innerHTML = `<g fill="none" stroke="var(--line)" stroke-width="3.5" stroke-linecap="round">${paths.join("")}</g>`;
  svg.querySelectorAll(".bl").forEach(p => p.setAttribute("stroke", "var(--bench)"));
  svg.querySelectorAll(".hl").forEach(p => p.setAttribute("stroke", (BR[p.dataset.b] && BR[p.dataset.b][1]) || "var(--line)"));
}

function apply() {
  w.style.transform = `translate(${tx}px,${ty}px) scale(${z})`;
  const cy = (innerHeight / 2 - ty) / z;
  const r = rowY.find(([a, b]) => cy >= a && cy <= b);
  document.getElementById("now").textContent = r ? `${ROWS[r[2]].l} · ${rowR(sel, r[2])}` : "Bắt đầu trận";
}

function zoomAt(f, px, py) {
  const nz = Math.min(2, Math.max(0.25, z * f));
  tx = px - (px - tx) * nz / z;
  ty = py - (py - ty) * nz / z;
  z = nz;
  apply();
}

const fit = () => { z = Math.max(0.25, Math.min(1, (innerWidth - 20) / W)); tx = 10; ty = TOP(); apply(); };

vp.addEventListener("wheel", e => {
  e.preventDefault();
  if (e.ctrlKey) zoomAt(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX, e.clientY);
  else if (e.shiftKey) tx -= e.deltaY || e.deltaX;
  else { tx -= e.deltaX; ty -= e.deltaY; }
  apply();
}, { passive: false });

let drag = null;
vp.addEventListener("pointerdown", e => {
  if (e.button !== 0 && e.button !== 1) return;
  // input: ô "Tìm" trong khung Bắt đầu trận nằm trên bản đồ, trước 19/12/2026 bấm vào bị coi là kéo bản đồ nên không gõ được
  if (e.button === 0 && e.target.closest(".task,.alt,.hv,.tog,button,label,input,select,textarea")) return;
  e.preventDefault();
  drag = { x: e.clientX, y: e.clientY, tx, ty };
  vp.setPointerCapture(e.pointerId);
  vp.classList.add("drag");
});
vp.addEventListener("pointermove", e => {
  if (!drag) return;
  tx = drag.tx + e.clientX - drag.x;
  ty = drag.ty + e.clientY - drag.y;
  apply();
});
const endDrag = () => { drag = null; vp.classList.remove("drag"); };
vp.addEventListener("pointerup", endDrag);
vp.addEventListener("pointercancel", endDrag);
vp.addEventListener("auxclick", e => e.preventDefault());
vp.addEventListener("mousedown", e => { if (e.button === 1) e.preventDefault(); });

document.getElementById("zi").onclick = () => zoomAt(1.15, innerWidth / 2, innerHeight / 2);
document.getElementById("zo").onclick = () => zoomAt(1 / 1.15, innerWidth / 2, innerHeight / 2);
document.getElementById("fit").onclick = fit;
document.getElementById("home").onclick = () => { ty = TOP(); apply(); };

// ===== 7. Thanh chọn nhánh, giai đoạn & 1 điểm cập nhật UI duy nhất =====
const fl = document.getElementById("fl");
const onlyOne = Object.keys(BR).length === 1;
const brKeys = onlyOne
  ? Object.entries(BR).map(([k, v], i) => [k, v[0], v[1], String(i + 1)])
  : [["all", "Tất cả", "var(--ink)", "0"], ...Object.entries(BR).map(([k, v], i) => [k, v[0], v[1], String(i + 1)])];
fl.innerHTML = brKeys.map(([k, l, c, hk]) =>
  `<button data-k="${k}" style="color:${c}" aria-pressed="${onlyOne || k === "all"}" title="${+hk <= 9 ? "Phím " + hk + (BR[k] ? " · " : "") : ""}${BR[k] ? BR[k][3] : ""}">${esc(l)}${onlyOne ? "" : `<span class="key">${hk}</span>`}</button>`
).join(" ");

const stg = document.getElementById("stg");
const stgHtml = () =>
  `<button id="stP" title="Lùi 1 giai đoạn"${ALL || STG <= 0 ? " disabled" : ""}>◀</button>` +
  `<button id="stN" class="stn" title="Bấm (hoặc Space) khi lên cấp mới"${ALL || STG >= ROWS.length - 1 ? " disabled" : ""}>Sang cấp tiếp ▶</button>` +
  `<button id="stA" aria-pressed="${ALL}" title="Hiện toàn bộ cây từ cấp 1 đến 9">Cả cây</button>`;
stg.innerHTML = stgHtml();

function rerenderChips() {
  applyLocks();
  els.forEach(x => {
    dungDo(x.n.b);
    x.node.innerHTML = nodeHtml(x.n);
    if (x.bench) x.bench.innerHTML = benchHtml(x.n);
    if (x.hex) x.hex.innerHTML = hexBoxHtml(x.n);
  });
  dungDo(sel);
}

// Thẻ cấp bên trái: hiện mốc giai đoạn của bài đang chọn
function syncRowR() {
  lvs.forEach((d, i) => { const e = d.querySelector(".r"); if (e) e.textContent = rowR(sel, i) + (RT[sel] && RT[sel][i] ? " · " + BR[sel][0].split(" ")[0] : ""); });
}
function refreshUI() {
  dungDo(sel);
  if (typeof viTriDon === "function" && viTriDon()) saveT();      // tướng đã bán: bỏ ghi nhớ "món đang nằm trên tướng đó"
  rerenderChips();
  if (typeof rootHtml === "function") root.innerHTML = rootHtml();
  rowY = [];
  layout();
  apply();
  if (typeof renderTrk === "function") renderTrk();
}

function pick(k) {
  sel = k;
  dungDo(k);
  if (k !== "all" && typeof AUGB !== "undefined" && AB[k]) AUGB = k;
  fl.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k));
  w.querySelectorAll("[data-b]").forEach(el => el.classList.toggle("dim", k !== "all" && el.dataset.b !== k));
  if (W) { rowY = []; layout(); }
  if (k !== "all" && MOBI()) {
    // Điện thoại: phóng vừa bề ngang 1 cột, nhảy tới cấp đang chơi
    z = Math.max(0.3, Math.min(1, (innerWidth - 12) / W));
    tx = 6;
    const r = rowY.find(x => x[2] === STG);
    ty = r && !ALL ? TOP() - (r[0] + 6) * z : TOP();
    apply();
  } else if (k !== "all") {
    const e = els.find(x => x.n.b === k && !x.node.classList.contains("hid")) || els.find(x => x.n.b === k);
    if (e) {
      const lp = TRK.open && TRK.side === "l" ? trkLe() : 16;
      const rp = TRK.open && TRK.side === "r" ? trkLe() : 16;
      const span = e.hex ? (e.hex.offsetLeft + HW) : (e.node.offsetLeft + NW);
      tx = Math.max(lp - 12 * z, lp + (innerWidth - lp - rp - span * z) / 2);
    }
    apply();
  } else if (!ALL) {
    centerRoot();
  } else {
    apply();
  }
  try { localStorage.setItem("tftBranch", k); } catch (_) {}
  if (typeof DR !== "undefined" && DR === "aug" && typeof openDr === "function") openDr("aug");
  if (typeof renderTrk === "function") renderTrk();
}

function goStg() {
  try {
    localStorage.setItem("tftStg", STG);
    localStorage.setItem("tftAll", ALL ? "1" : "0");
  } catch (_) {}
  stg.innerHTML = stgHtml();
  if (typeof logState === "function") { try { logState(); } catch (_) {} }
  rowY = [];
  layout();
  const r = rowY.find(x => x[2] === STG);
  ty = r && !ALL && STG > 0 ? TOP() - (r[0] + 10) * z : TOP();
  if (sel !== "all") pick(sel);
  else if (!ALL) centerRoot();
  else { apply(); if (typeof renderTrk === "function") renderTrk(); }
}

function syncHave(u, val) {
  const lv = val === true ? 1 : val === false ? 0 : (+val || 0);
  if (lv >= 3) {
    HAVE[u] = 3;
    EARLY.u[u] = Math.max(9, EARLY.u[u] || 0);
  } else if (lv === 2) {
    HAVE[u] = 2;
    EARLY.u[u] = Math.min(8, Math.max(3, EARLY.u[u] || 0));
  } else if (lv === 1) {
    HAVE[u] = 1;
    EARLY.u[u] = Math.min(2, Math.max(1, EARLY.u[u] || 1));
  } else {
    delete HAVE[u];
    delete EARLY.u[u];
  }
  saveJSON("tftHave", HAVE);
  saveE();
}

// Bài đang chọn có cần tướng này lên 3★ không (Ashe · Annie · Lulu của bài reroll; Shyvana · Jinx ở Cấp 10 của Ionic Spark)
function can3(u) { return sel !== "all" && N.some(n => n.b === sel && n.ch.some(c => c[1] >= 3 && split(c[0]).includes(u))); }
function cycleHave(u) {
  const cur = HAVE[u] || 0;
  syncHave(u, cur === 0 ? 1 : cur === 1 ? 2 : cur === 2 && can3(u) ? 3 : 0);
}

fl.addEventListener("click", e => { const b = e.target.closest("button"); if (b) pick(b.dataset.k); });
stg.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.id === "stN") STG = Math.min(ROWS.length - 1, STG + 1);
  else if (b.id === "stP") STG = Math.max(0, STG - 1);
  else if (b.id === "stA") ALL = !ALL;
  goStg();
});

w.addEventListener("change", e => {
  const hv = e.target.dataset && e.target.dataset.have;
  if (hv) { syncHave(hv, e.target.checked); refreshUI(); return; }
  const id = e.target.dataset && e.target.dataset.task;
  if (!id) return;
  if (e.target.checked) DONE[id] = 1; else delete DONE[id];
  saveJSON("tftDone", DONE);
  refreshUI();
});

w.addEventListener("click", e => {
  const hv = e.target.closest("[data-hexv]");
  if (hv) {                                                              // đổi kiểu xếp trên bàn cờ
    const [k, i0] = hv.dataset.hexv.split(":"), i = +i0, m = /^([a-z]+)(\d)$/.exec(k), hd = m && hexOf(m[1], +m[2]);
    if (hd && hd.tabs) {
      delete HEXV[k];
      const alts = hd.alts || (hd.alt ? [hd.alt] : []);
      const okAlt = i >= 2 && i <= 1 + alts.length && (hd.altOks ? hd.altOks[i - 2] : hd.altOk);
      if (alts.length && (okAlt || i === hd.tu)) {                        // chọn hẳn đội chính / đội dự phòng #1..#4 (nhớ trong ván)
        EARLY.hxa = EARLY.hxa || {};
        const a0 = alts[0], ak = altKey(m[1], a0, +m[2]);
        if (okAlt) EARLY.hxa[ak] = i - 1;
        else if (a0.mac || (a0.thieu && a0.thieu.length)) EARLY.hxa[ak] = 0;
        else delete EARLY.hxa[ak];
        saveE();
      } else if (i !== hd.ap) HEXV[k] = [hd.khoa.join(), i];             // còn lại: chỉ xem tạm
      refreshUI();
    }
    return;
  }
  const tg = e.target.closest(".tog");
  if (tg) { cycleHave(tg.dataset.tog); refreshUI(); return; }

  const f = e.target.closest("[data-l2]");
  if (f) {
    L2 = L2 === f.dataset.l2 ? "" : f.dataset.l2;
    try { localStorage.setItem("tftL2", L2); } catch (_) {}
    refreshUI();
    return;
  }

  const alt = e.target.closest(".alt");
  if (alt) {
    const key = alt.dataset.alt, v = alt.dataset.v;
    if (PICK[key] === v) delete PICK[key];
    else {
      PICK[key] = v;
      if (AUTO[v]) DONE[AUTO[v]] = 1;
      if (COST[v]) syncHave(v, true);
    }
    saveJSON("tftPick", PICK);
    saveJSON("tftDone", DONE);
    refreshUI();
  }
});

document.getElementById("newg").onclick = () => {
  STG = 0; ALL = false; L2 = "";
  DONE = {}; PICK = {}; HAVE = {};
  const giuKieu = (EARLY.hxa || {}).mk === 0 ? { hxa: { mk: 0 } } : {};      // đã chọn kiểu 5 Pentakill thì ván sau vẫn theo
  EARLY = { c: {}, u: {}, t: {}, ...giuKieu }; IH = {}; BUILT = {};
  if (typeof vanMoiLive === "function") vanMoiLive();
  try {
    localStorage.setItem("tftL2", "");
    localStorage.setItem("tftStg", "0");
    localStorage.setItem("tftAll", "0");
    localStorage.removeItem("tftDone");
    localStorage.removeItem("tftPick");
    localStorage.removeItem("tftHave");
  } catch (_) {}
  saveE();
  saveT();
  stg.innerHTML = stgHtml();
  if (typeof DR !== "undefined" && DR && typeof openDr === "function") openDr(DR);
  refreshUI();
  pick(onlyOne ? Object.keys(BR)[0] : "all");
};

addEventListener("keydown", e => {
  if (e.target.closest && e.target.closest("input,textarea")) return;
  if (e.code === "Space" && !ALL) { e.preventDefault(); if (STG < ROWS.length - 1) { STG++; goStg(); } return; }
  if (e.key === "0") { pick(onlyOne ? Object.keys(BR)[0] : "all"); return; }
  const bks = Object.keys(BR);
  if (/^[1-9]$/.test(e.key) && +e.key <= bks.length) { pick(bks[+e.key - 1]); return; }
  const lk = e.key.toLowerCase();
  if (lk === "f") { fit(); return; }
  if (lk === "t") { TRK.open = !TRK.open; saveT(); if (typeof renderTrk === "function") renderTrk(); return; }
  if (lk === "a" && typeof openDr === "function") { DR === "aug" ? closeDr() : openDr("aug"); return; }
  if (lk === "h" && typeof openDr === "function") { DR === "help" ? closeDr() : openDr("help"); return; }
  const step = 80;
  if (e.key === "ArrowDown") ty -= step;
  else if (e.key === "ArrowUp") ty += step;
  else if (e.key === "ArrowLeft") tx += step;
  else if (e.key === "ArrowRight") tx -= step;
  else return;
  apply();
});
