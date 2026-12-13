// Kết nối trực tiếp với chup.py (127.0.0.1:18765):
// - Gửi danh sách tướng cần mua & dữ liệu Lõi để khoanh trên màn hình TFT.
// - Nhận tướng vừa mua (tự tick Đã có) & kết quả quét 3 thẻ Lõi (tư vấn chọn/đổi).
const AUG_DB = AUG.map(a => ({ en: a.n, vi: (AV[a.n] && AV[a.n][0]) || a.n, tier: a.t, types: a.ty }));
const ROSTER_ALL = Object.keys(COST);

var LIVE_STATE = { ok: false, in_game: false, augments: null, lastBuy: "", lastBuyAt: 0, seen: {} };  // seen: tướng → số lượt đã hiện ở shop (chup.py đếm)
var _lastSyncSig = "";

// Chấm trạng thái kết nối trên thanh công cụ
(function () {
  const bar = document.querySelector(".bar");
  const nowEl = document.getElementById("now");
  if (!bar || !nowEl) return;
  const st = document.createElement("span");
  st.id = "lstat";
  st.className = "lstat";
  st.title = "Bấm icon TFT Coach (chữ T) để bật quét shop, khoanh tướng và tư vấn Lõi";
  st.textContent = "● Quét Shop/Lõi: CHƯA BẬT";
  bar.insertBefore(st, nowEl);
})();

function getWantedUnits() {
  if (sel === "all") {
    const s = new Set(Object.keys(HAVE).filter(x => HAVE[x] === 1 && COST[x]));
    // Chưa chốt: khoanh tướng đầu trận của bài đã đủ dữ kiện, hoặc bài đang nghiêng rõ (≥ 4 điểm)
    let rec = typeof chot === "function" ? chot() : null;
    if (!rec && typeof nghieng === "function") {
      const g = nghieng();
      if (g && g.top && g.top.score >= 4) rec = { b: g.top.b };
    }
    if (rec && EARLYU[rec.b]) EARLYU[rec.b].forEach(u => { if ((HAVE[u] || 0) < 2) s.add(u); });
    // Chưa chốt được: khoanh thêm tướng của "Đội giữ máu tạm" (đang có + shop hay ra) để mua đôi lên 2★
    if (typeof chot === "function" && !chot() && typeof doiTam === "function") {
      const dt = doiTam();
      if (dt) dt.team.forEach(u => { if ((HAVE[u] || 0) < 2) s.add(u); });
    }
    return [...s];
  }
  const s = new Set();
  const futNodes = branchNodes(sel, STG);
  const need2 = new Set();
  // Tướng 1–3 vàng chỉ khoanh khi cần trong 2 cấp tới (đỡ ôm tướng của cấp rất xa); tướng 4–5 vàng thấy là khoanh.
  const gan = (n, x) => (COST[x] || 0) >= 4 || n.row <= STG + 2;
  futNodes.forEach(n => {
    n.ch.forEach(c => {
      const ps = split(c[0]);
      if (c[1] >= 2) ps.forEach(x => need2.add(x));
      if (ps.length > 1) {
        const ch = pickedOf(c[0]);
        if (ch && COST[ch]) { if (gan(n, ch)) s.add(ch); }
        else ps.forEach(x => { if (COST[x] && gan(n, x)) s.add(x); });
      } else if (COST[ps[0]] && gan(n, ps[0])) {
        s.add(ps[0]);
      }
    });
    (n.bench || []).forEach(x => {
      if (!COST[x] || !gan(n, x)) return;
      const inAlt = futNodes.some(r => r.ch.some(c => split(c[0]).length > 1 && split(c[0]).includes(x)));
      if (!inAlt) s.add(x);
    });
  });
  activeUnlockTasks(sel, STG).forEach(t =>
    [...(t.k || []), ...(UHOLD[t.id] || [])].forEach(u => { if (COST[u]) s.add(u); })
  );
  // Bỏ khoanh tướng đã 2★; tướng 4–5v chỉ cần 1★ (như Leona, Rell) có 1 con là ngừng khoanh để đỡ tốn vàng!
  return [...s].filter(u => {
    const cur = HAVE[u] || 0;
    if (cur >= 2) return false;
    if (cur >= 1 && (COST[u] || 0) >= 4 && !need2.has(u)) return false;
    return true;
  });
}

const ALL_TRAITS = ["Classical","Hitmaker","Jazz","Pentakill","Swiftstriker","Rock","Beach Pop","Choreographer","Heartsteel","K/DA","Ionic Spark","True Damage","Arcanist","Illbeats","Renegade","Slayer","Bodyguard","Frontman","Manager","Juggernaut","Prodigy","Encore"];
// Lõi mở bài: chỉ lõi hợp 1–2 bài mới QUYẾT ĐỊNH bài ("chốt bài X"); lõi hợp ≥ 3 bài chỉ là "hợp nhiều bài".
const tenNgan = k => BR[k][0].split(" ")[0];
const [LOI_HINTS, LOI_NHE] = (() => {
  const m = {}, nhe = {};
  if (typeof loiAll === "function") {
    loiAll().forEach(([a, bs]) => {
      if (!a || !bs || !bs.length) return;
      if (bs.length <= 2) m[a.n] = "lõi mở bài → chốt " + bs.map(k => BR[k][0]).join(" / ");
      else nhe[a.n] = "hợp nhiều bài (" + bs.map(tenNgan).join(" / ") + ") — không quyết định bài";
    });
  }
  return [m, nhe];
})();

// Đoán lượt chọn lõi theo cấp đang đứng (bài reroll đứng Cấp 5–6 lâu hơn các bài khác)
function augPickTheoCap() {
  if (STG <= 1) return 1;
  return STG <= ((AB[sel] || {}).kieu === "reroll" ? 2 : 3) ? 2 : 3;
}
const TYV2 = { Econ: "Kinh tế", Items: "Trang bị", Combat: "Chiến đấu", Traits: "Tộc/hệ", Scaling: "Tăng tiến" };
var AUG_HOI = null;      // 3 thẻ lõi vừa quét (để hỏi "bạn đã chọn lõi nào?" sau khi màn chọn lõi đóng)
function augChonHtml() {
  const ag = EARLY.ag || [];
  if (!ag.length) return "";
  return `<div class="ag-ds"><b>Lõi đã chọn (${ag.length}/3):</b> ${ag.map((a, i) =>
    `<span>${esc(a.vi || a.en)} <small>${esc((a.ty || []).map(t => TYV2[t] || t).join("+") || "?")}</small><button type="button" data-agx="${i}" title="Bỏ lõi này">×</button></span>`).join("")}</div>`;
}
// Thanh hỏi nổi dưới thanh trên: bấm lõi vừa chọn để tool nhớ (tránh khuyên quá nhiều lõi cùng loại)
function renderAugAsk() {
  let el = document.getElementById("augask");
  const need = AUG_HOI && !LIVE_STATE.augments && (EARLY.ag || []).length < 3;
  if (!need) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement("div");
    el.id = "augask";
    document.body.appendChild(el);
    el.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.agp != null && AUG_HOI) {
        const c = AUG_HOI[+b.dataset.agp];
        if (c) {
          EARLY.ag = (EARLY.ag || []).concat([{ en: c.en, vi: c.name, ty: c.types || [], tier: c.tier }]).slice(0, 3);
          EARLY.a1 = 1;
          const e = { gio: new Date().toLocaleString("sv-SE"), phien_ban: COMP_VER, da_chon_loi: c.en, loai: c.types || [], tool_khuyen: c.action, lan: EARLY.ag.length };
          try {
            const v = vongHienTai(), cp = capHienTai(), g = vangHienTai(), h = mauHienTai();
            if (v) e.vong = v[0] + "-" + v[1];
            if (cp) e.cap_quet = cp;
            if (g >= 0) e.vang = g;
            if (h) e.mau = h;
          } catch (_) {}
          sendLog(e);
        }
      }
      AUG_HOI = null;
      saveE();
      refreshUI();
    });
  }
  el.style.top = (document.querySelector(".bar").offsetHeight + 6) + "px";
  el.innerHTML = `<b>Bạn vừa chọn lõi nào?</b> ` + AUG_HOI.map((c, i) =>
    `<button type="button" data-agp="${i}">${esc(c.name)}</button>`).join("") + `<button type="button" class="bq" data-agq="1">Bỏ qua</button>`;
}

function pushSync(force) {
  const hasB = sel !== "all";
  const C = hasB ? (AB[sel] || {}) : {};
  const wanted = getWantedUnits();
  const have = Object.keys(HAVE).filter(x => HAVE[x]);
  const ag = EARLY.ag || [];
  const doXong = Object.values(BUILT || {}).reduce((s, n) => s + (+n || 0), 0);
  const doManh = Object.values(EARLY.c || {}).reduce((s, n) => s + (+n || 0), 0);
  const sig = sel + "|" + STG + "|" + wanted.join(",") + "|" + have.map(x => x + ":" + HAVE[x]).join(",")
    + "|" + ag.map(a => a.en).join(",") + "|" + doXong + "/" + doManh;
  if (!force && sig === _lastSyncSig) return;
  _lastSyncSig = sig;
  const spec = typeof TRAIT_SPEC !== "undefined" ? TRAIT_SPEC : {};
  const allOurTraits = new Set(Object.values(AB).flatMap(x => x.tr || []));
  const myTrSet = hasB ? new Set(C.tr || []) : allOurTraits;
  const recNames = new Set((C.rec || []).map(x => x[0]));
  const recWhy = Object.fromEntries((C.rec || []).map(([n, w]) => [n, w]));
  const mySpec = Object.entries(spec).filter(([n, t]) => myTrSet.has(t) && !recNames.has(n)).map(([n]) => n);
  const avoid = [...new Set([
    ...(hasB ? (C.avoid || []) : []),
    ...Object.entries(spec).filter(([n, t]) => !myTrSet.has(t) && !recNames.has(n)).map(([n]) => n)
  ])];
  const costsG = { ...COST };
  Object.entries(TEN_GAME).forEach(([g, t]) => { if (COST[t]) costsG[g] = COST[t]; });
  const payload = {
    roster: ROSTER_ALL,
    wanted: wanted.flatMap(tenGame),
    have: have.flatMap(tenGame),
    costs: costsG,
    aug: {
      branch: hasB ? sel : "",
      comp_name: hasB && BR[sel] ? BR[sel][0] : "",
      db: AUG_DB,
      rec: [...recNames],
      rec_why: recWhy,
      traits: [...myTrSet],
      my_spec: mySpec,
      avoid,
      all_traits: ALL_TRAITS,
      loi: LOI_HINTS,
      loi_nhe: LOI_NHE,
      pri: C.pri || [],
      adv_early: C.advEarly || "",
      adv_late: C.advLate || "",
      stage: STG,
      // Mốc lên cấp của bài: [cấp, vòng, lượt, có điều kiện?]. Máy quét đọc được vòng + cấp thì khoanh nút Mua XP khi đã qua mốc
      lv_moc: typeof capMoc === "function" ? capMoc(sel).map(m => [m.cap, m.muon[0], m.muon[1], m.dk ? 1 : 0, m.som[0], m.som[1]]) : [],
      // Kế hoạch roll từng ô cấp (rollPlan trong items.js): máy quét khoanh nút "Đổi lại" ghi roll tới còn bao nhiêu vàng + tìm ai
      roll: hasB && typeof rollPlan === "function" ? rollPlan(sel) : [],
      // Điểm từng món ở màn hình "Chọn Một" dưới đáy (lò rèn / tạo tác / ánh sáng / ấn): {tên VN: [điểm, tướng, lý do]}
      do_chon: hasB && typeof doChonXep === "function" ? doChonXep() : {},
      // Lượt chọn lõi thứ mấy (1 = 2-1 · 2 = 3-2 · 3 = 4-2): theo số lõi đã bấm "đã chọn", không thì đoán theo cấp
      pick: Math.min(3, Math.max(ag.length + 1, augPickTheoCap())),
      chosen: ag.map(a => ({ en: a.en, types: a.ty || [] })),
      items: { xong: doXong, manh: doManh },
      kieu: C.kieu || "",
      // Số liệu từ các trang (data-augfit.js): bậc lõi theo lượt · lõi hợp bài đang chơi · loại lõi bài nên lấy từng lượt
      by_stage: typeof AUGST !== "undefined" ? AUGST : {},
      fit: sel !== "all" && typeof AUGFIT !== "undefined" ? AUGFIT[sel] || {} : {},
      setup: sel !== "all" && typeof AUGSETUP !== "undefined" ? AUGSETUP[sel] || [] : [],
    },
  };
  if (NOLIVE) { window.LAST_SYNC = payload; return; }
  fetch(LIVE_URL + "/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

function renderLiveBox() {
  const el = document.getElementById("lstat");
  if (el) {
    el.className = "lstat " + (!LIVE_STATE.ok ? "off" : LIVE_STATE.in_game ? "on" : "wait");
    // Đang mở trên máy tính (bằng file) và chup.py cho biết địa chỉ Wi-Fi → hiện để gõ vào điện thoại
    const dt = LIVE_STATE.ok && LIVE_STATE.lan && location.protocol === "file:" ? " · 📱 " + LIVE_STATE.lan.replace("http://", "") : "";
    el.textContent = !LIVE_STATE.ok
      ? "● Quét Shop/Lõi: CHƯA BẬT"
      : LIVE_STATE.in_game
        ? "● Đang quét TFT" + (LIVE_STATE.round ? " · " + LIVE_STATE.round : "") + (LIVE_STATE.level ? " · Cấp " + LIVE_STATE.level : "") + (LIVE_STATE.gold != null ? " · 💰" + LIVE_STATE.gold : "") + (LIVE_STATE.hp ? " · ❤" + LIVE_STATE.hp : "") + dt
        : "● Quét Shop/Lõi: ĐANG CHẠY" + dt;
    if (dt) el.title = "Xem trên điện thoại (cùng Wi-Fi): mở Safari / Chrome, gõ " + LIVE_STATE.lan;
  }
  renderAugAsk();
  if (!trk || !TRK.open) return;
  let box = trk.querySelector("#livebox");
  const aug = LIVE_STATE.augments;
  const buyTxt = Date.now() - LIVE_STATE.lastBuyAt < 5000 ? LIVE_STATE.lastBuy : "";
  const dsLoi = augChonHtml();
  const vm = LIVE_STATE.in_game && typeof vmHtml === "function" ? vmHtml() : "";
  if (!aug && !buyTxt && !dsLoi && !vm) {
    if (box) box.remove();
    return;
  }
  if (!box) {
    box = document.createElement("div");
    box.id = "livebox";
    const th = trk.querySelector(".th");
    if (th) th.insertAdjacentElement("afterend", box);
    else trk.prepend(box);
  }
  let html = vm + dsLoi;
  if (buyTxt) {
    html += `<div class="lb-buy">✓ Vừa tự tick từ shop: <b>${esc(buyTxt)}</b></div>`;
  }
  if (aug && aug.cards && aug.cards.length) {
    html += `<div class="lb-aug"><b>Lõi vừa quét trên màn hình</b><small class="lb-adv">${esc(aug.advice || "")}</small>`
      + aug.cards.map(c => {
        const cls = c.action === "CHỌN" ? "best" : (c.action === "ĐỔI" || c.action === "TRÁNH") ? "roll" : "";
        const act = c.action === "CHỌN" ? "★ CHỌN" : c.action === "ĐỔI" ? "↻ ĐỔI" : c.action === "TRÁNH" ? "✗ TRÁNH" : "Giữ";
        return `<div class="la ${cls}"><span class="lp">${esc(c.place)}</span><span class="tr t-${esc(c.tier)}">${esc(c.tier)}</span><div><strong>${esc(c.name)}</strong><small>${esc((c.why || []).join(" · ") || "Chưa rõ mô tả")}</small></div><em>${act}</em></div>`;
      }).join("")
      + `</div>`;
  }
  box.innerHTML = html;
}

// Tự đồng bộ sang chup.py mỗi khi Bảng theo dõi cập nhật
const _origRenderTrk = renderTrk;
renderTrk = function () {
  _origRenderTrk();
  renderLiveBox();
  pushSync(false);
  stPush();
};

// ===== Trạng thái dùng CHUNG giữa các trang đang mở (máy tính + điện thoại), giữ ở chup.py =====
// Trang nào đổi gì (chốt bài, đổi cấp, tick tướng, ghép đồ...) thì gửi lên; trang kia thấy số hiệu đổi sẽ tải về.
// Nhờ vậy 2 nơi luôn giống nhau và máy quét không bị 2 trang gửi 2 bài khác nhau (lỗi thấy trong log trận 11/12/2026).
const PAGE_ID = Math.random().toString(36).slice(2, 10);
let _stSent = "";    // trạng thái (JSON) đã gửi lên / vừa nhận về gần nhất
let _stRev = -1;     // số hiệu trạng thái trên chup.py mà trang này đã biết (-1 = chưa nối được lần nào)
const stSnap = () => JSON.stringify({ b: sel, pick: PICK, done: DONE, have: HAVE, l2: L2, stg: STG, all: ALL, early: EARLY, ih: IH, built: BUILT });
function stApply(o) {
  PICK = o.pick || {}; DONE = o.done || {}; HAVE = o.have || {};
  L2 = o.l2 || ""; STG = Math.max(0, Math.min(ROWS.length - 1, +o.stg || 0)); ALL = !!o.all;
  EARLY = Object.assign({ c: {}, u: {}, t: {} }, o.early || {});
  IH = o.ih || {}; BUILT = o.built || {};
  sel = o.b === "all" || BR[o.b] ? o.b : "all";
  saveJSON("tftPick", PICK); saveJSON("tftDone", DONE); saveJSON("tftHave", HAVE);
  try { localStorage.setItem("tftL2", L2); localStorage.setItem("tftBranch", sel); } catch (_) {}
  saveE(); saveT();
  _stSent = stSnap();
  if (typeof snapLog === "function" && LAST_LOG) LAST_LOG = snapLog();   // trang kia đã ghi nhật ký rồi, không ghi lặp
  refreshUI();
  goStg();
}
function stPush() {
  if (NOLIVE || _stRev < 0) return;      // chưa nối được chup.py lần nào: chưa biết bên nào mới hơn, khoan gửi
  const s = stSnap();
  if (s === _stSent) return;
  _stSent = s;
  fetch(LIVE_URL + "/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ by: PAGE_ID, seq: LIVE_STATE.seq || 0, data: s }) })
    .then(r => r.json()).then(j => { if (j && typeof j.rev === "number" && j.rev > _stRev) _stRev = j.rev; })
    .catch(() => { _stSent = ""; });
}

async function pollLive() {
  try {
    let d;
    if (NOLIVE) {
      if (!window.LIVE_MOCK) throw new Error("nolive");
      d = JSON.parse(JSON.stringify(window.LIVE_MOCK));
      window.LIVE_MOCK.bought = [];
    } else {
      // since = lượt mua cuối trang này đã nhận (mỗi trang tự nhớ → mở cả máy tính lẫn điện thoại không mất lượt)
      const r = await fetch(LIVE_URL + "/live?since=" + (LIVE_STATE.seq == null ? -1 : LIVE_STATE.seq), { cache: "no-store" });
      if (!r.ok) throw new Error("http");
      d = await r.json();
    }
    LIVE_STATE.seq = typeof d.seq === "number" ? d.seq : null;
    LIVE_STATE.lan = d.lan || "";
    // Trạng thái dùng chung: trang khác vừa đổi (hoặc trang này vừa mở mà chup.py đã có sẵn) → lấy về cho giống nhau
    if (!NOLIVE && typeof d.state_rev === "number" && d.state_rev !== _stRev) {
      const cuaMinh = d.state_by === PAGE_ID;
      if (!cuaMinh && d.state_rev > 0) {
        const j = await (await fetch(LIVE_URL + "/state", { cache: "no-store" })).json();
        _stRev = j.rev;
        let o = null;
        if (typeof j.data === "string" && j.data && j.data !== stSnap()) { try { o = JSON.parse(j.data); } catch (_) {} }
        if (o) {
          LIVE_STATE.ok = true;
          LIVE_STATE.in_game = !!d.in_game;
          if (typeof j.seq === "number") LIVE_STATE.seq = j.seq;    // lượt mua SAU mốc của trang kia sẽ nhận ở lần hỏi kế tiếp
          stApply(o);
          return;
        }
        _stSent = stSnap();     // đã giống nhau → không cần gửi lại
      } else {
        _stRev = d.state_rev;   // của chính trang này, hoặc chup.py vừa mở lại (chưa có gì) → trang này gửi lên ở cuối hàm
        if (!cuaMinh) _stSent = "";
      }
    }
    const wasOff = !LIVE_STATE.ok;
    LIVE_STATE.ok = true;
    LIVE_STATE.in_game = !!d.in_game;
    const hadAug = !!LIVE_STATE.augments;
    LIVE_STATE.augments = d.augments || null;
    if (d.augments && d.augments.cards && d.augments.cards.length) AUG_HOI = d.augments.cards.filter(c => c.en);
    if (wasOff) pushSync(true);
    // Tướng hiện ở shop (chup.py đếm): đổi thì vẽ lại hộp Bắt đầu trận
    const seenSig = JSON.stringify(d.seen || {});
    const seenDoi = seenSig !== JSON.stringify(LIVE_STATE.seen || {});
    if (seenDoi) LIVE_STATE.seen = d.seen || {};
    // Vàng / máu đọc từ màn hình. Máu vừa xuống ≤ 40 (hoặc hồi lại) → vẽ lại để lời khuyên đồ đổi theo
    const thapTruoc = typeof mauThap === "function" && mauThap();
    LIVE_STATE.gold = typeof d.gold === "number" ? d.gold : null;
    LIVE_STATE.hp = typeof d.hp === "number" ? d.hp : null;
    const thapDoi = typeof mauThap === "function" && mauThap() !== thapTruoc;
    // Vòng ("3-2") + cấp đọc từ màn hình. Cấp vừa đổi → tool TỰ chuyển sang ô của cấp đó (người chơi không phải bấm cấp nữa;
    // muốn xem trước ô khác vẫn bấm được, tool chỉ kéo về khi cấp trong game đổi lần nữa)

    LIVE_STATE.round = typeof d.round === "string" && /^\d-\d$/.test(d.round) ? d.round : null;
    LIVE_STATE.level = typeof d.level === "number" && d.level >= 1 && d.level <= 10 ? d.level : null;

    let capDoi = false;
    if (LIVE_STATE.level && LIVE_STATE.level !== LIVE_STATE.capTheo && typeof capHang === "function") {
      LIVE_STATE.capTheo = LIVE_STATE.level;
      const hg = capHang(LIVE_STATE.level);
      if (hg !== STG) { STG = hg; capDoi = true; goStg(); }
    }
    // Vừa chọn xong lõi (màn chọn lõi biến mất) → tự tick dữ kiện "Lõi 2-1"
    let a1Doi = false;
    if (hadAug && !LIVE_STATE.augments && !EARLY.a1) { EARLY.a1 = 1; saveE(); a1Doi = true; }
    if (d.bought && d.bought.length) {
      let changed = false;
      const notes = [];
      d.bought.forEach(u0 => {
        const u = tenTool(u0);
        if (!COST[u]) return;
        const cnt = (EARLY.u[u] || 0) + 1;
        EARLY.u[u] = cnt;
        if (cnt >= 3) {
          HAVE[u] = 2;
          notes.push(`${u} (đã lên 2★!)`);
        } else {
          if (!HAVE[u]) HAVE[u] = 1;
          notes.push(`${u} (${cnt}/3)`);
        }
        changed = true;
      });
      if (changed) {
        saveJSON("tftHave", HAVE);
        saveE();
        LIVE_STATE.lastBuy = notes.join(", ");
        LIVE_STATE.lastBuyAt = Date.now();
        refreshUI();
        return;
      }
    }
    if ((seenDoi && sel === "all") || a1Doi || wasOff || thapDoi || capDoi) { refreshUI(); return; }
    renderLiveBox();
    stPush();
  } catch (_) {
    LIVE_STATE.ok = false;
    LIVE_STATE.in_game = false;
    LIVE_STATE.augments = null;
    LIVE_STATE.gold = LIVE_STATE.hp = LIVE_STATE.round = LIVE_STATE.level = null;
    renderLiveBox();
  }
}

// Bấm "Ván mới": báo chup.py đếm shop lại từ đầu
function vanMoiLive() {
  LIVE_STATE.seen = {};
  LIVE_STATE.gold = LIVE_STATE.hp = LIVE_STATE.round = LIVE_STATE.level = LIVE_STATE.capTheo = null;
  if (NOLIVE) { if (window.LIVE_MOCK) { window.LIVE_MOCK.seen = {}; window.LIVE_MOCK.round = window.LIVE_MOCK.level = null; } return; }
  fetch(LIVE_URL + "/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ van_moi: true }) }).catch(() => {});
}

pushSync(true);
pollLive();
setInterval(pollLive, 800);
