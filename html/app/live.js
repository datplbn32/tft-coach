// Kết nối trực tiếp với chup.py (127.0.0.1:18765):
// - Gửi danh sách tướng cần mua & dữ liệu Lõi để khoanh trên màn hình TFT.
// - Nhận tướng vừa mua (tự tick Đã có) & kết quả quét 3 thẻ Lõi (tư vấn chọn/đổi).
const AUG_DB = AUG.map(a => ({ en: a.n, vi: (AV[a.n] && AV[a.n][0]) || a.n, tier: a.t, types: a.ty }));
const ROSTER_ALL = [...Object.keys(COST), ...Object.keys(typeof NHACCU !== "undefined" ? NHACCU : {})];     // + nhạc cụ Baron (để máy quét nhận ra thẻ)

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

// Mảnh bài 🎲 mà phần khoanh THƯỜNG không khoanh: máy quét ghi nhãn tím "★ MUA GIỮ · săn Top 1" chỉ cho mấy con này
// (con vừa là mảnh 🎲 vừa là tướng của bài đang theo thì giữ nhãn thường). getWantedUnits() cập nhật mỗi lần chạy.
var THU_RIENG = [];
const themGom = s => { THU_RIENG = santopMua().filter(u => !s.has(u)); THU_RIENG.forEach(u => s.add(u)); };
// Hai nhóm khoanh có nhãn riêng trong game (19/12/2026), getWantedUnits() cập nhật mỗi lần chạy:
//  MO_RIENG  = tướng MỞ BÀI của bài đang nghiêng lúc chưa chốt (early.js nghiengMo) → "★ MUA · mở bài Jhin"
//  TAM_RIENG = đã chốt, sân còn ô trống không ai đứng tạm được → con rẻ để lấp (early.js lapO) → "MUA TẠM · lấp ô trống"
var MO_RIENG = [], MO_TEN = "", TAM_RIENG = [];
function getWantedUnits() {
  if (sel === "all") {
    const s = new Set();
    const rec = typeof chot === "function" ? chot() : null;
    if (rec && EARLYU[rec.b]) {
      // Tool đã bảo chốt mà chưa bấm: khoanh tướng của bài đó + con đang có 1★
      EARLYU[rec.b].forEach(u => { if ((HAVE[u] || 0) < 2) s.add(u); });
      Object.keys(HAVE).forEach(x => { if (HAVE[x] === 1 && COST[x]) s.add(x); });
    } else if (typeof muaTruoc === "function") {
      // CHƯA chốt: khoanh những con làm đội MẠNH LÊN NGAY để giữ máu + tướng mở bài của bài đang nghiêng (early.js)
      const mt = muaTruoc();
      mt.slice(0, 16).forEach(x => s.add(x.u));
      mt.filter(x => x.mo).forEach(x => s.add(x.u));
    }
    const d = typeof doiTam === "function" && !rec ? doiTam() : null;
    MO_RIENG = d && d.mo ? d.mo.ds.filter(u => s.has(u)) : [];
    MO_TEN = d && d.mo ? BR[d.mo.b][0].split(" ")[0] : "";
    TAM_RIENG = [];
    // Bài 🎲 còn cửa: khoanh mảnh nên mua giữ (Illaoi, Xayah…), xem santopMua ở data-comps.js
    themGom(s);
    return [...s];
  }
  const { s, need2, need3 } = tamMua();
  themGom(s);                                // đang theo bài thường mà bài 🎲 còn cửa: vẫn khoanh mảnh của nó
  MO_RIENG = []; MO_TEN = "";
  TAM_RIENG = typeof lapO === "function" ? lapO().ds.filter(u => !s.has(u)) : [];
  // Ô "Bất kỳ tộc" (@Trait) trên bàn cờ cấp hiện tại chưa có tướng đáp ứng → khoanh các tướng hợp tầm giá của tộc đó
  const hdNow = typeof hexOf === "function" ? hexOf(sel, STG) : null;
  if (hdNow && typeof laOToc === "function") {
    const fixed = new Set(hdNow.u.flatMap(x => laOToc(x[2]) ? [] : split(x[2])).filter(u => COST[u]));
    const used = new Set(fixed);
    const maxG = (typeof GIA_CAP !== "undefined" && GIA_CAP[STG]) || 4;
    hdNow.u.forEach(x => {
      if (!laOToc(x[2])) return;
      const t = tocCuaO(x[2]);
      const co = typeof chonTuongToc === "function" ? chonTuongToc(t, used) : "";
      if (co) { used.add(co); return; }
      Object.keys(COST).forEach(u => {
        if (COST[u] <= maxG && (UTR[u] || []).includes(t) && !fixed.has(u) && !(typeof locked === "function" && locked(u)) && !s.has(u)) {
          TAM_RIENG.push(u);
          s.add(u);
        }
      });
    });
  }
  TAM_RIENG.forEach(u => s.add(u));          // sân còn ô trống: con rẻ để lấp tạm
  // Bỏ khoanh tướng đã 2★ (trừ con cần 3★); tướng 4–5v chỉ cần 1★ (như Leona, Rell) có 1 con là ngừng khoanh để đỡ tốn vàng!
  return [...s].filter(u => {
    const cur = HAVE[u] || 0;
    if (cur >= 3) return false;
    if (cur === 2) return need3.has(u);
    if (cur >= 1 && (COST[u] || 0) >= 4 && !need2.has(u)) return false;
    return true;
  });
}
// Tướng của bài đang theo nằm TRONG TẦM mua lúc này (chưa xét đã đủ sao hay chưa). Ô "bán tướng thừa" (tuongThua) dùng chung:
// con của bài mà chưa tới tầm, mới 1★ lẻ → bán được, tới gần mua lại. Như vậy "tool không khoanh" khớp với "mua rồi thì bảo bán".
function tamMua() {
  const s = new Set();
  const futNodes = branchNodes(sel, STG);
  const need2 = new Set();
  const need3 = new Set();      // cần 3★ ở cấp này / cấp kế tiếp: đã 2★ vẫn khoanh tiếp (trước 15/12/2026 bài Ashe tới 2★ là ngừng khoanh)
  // Tướng 1–3 vàng chỉ khoanh khi cần trong 2 cấp tới (đỡ ôm tướng của cấp rất xa); tướng 4–5 vàng thấy là khoanh.
  // Con chỉ vào đội từ Cấp 10 (ô 7 trở đi): chưa tới Cấp 9 thì KHÔNG khoanh, dù đắt hay đang nằm trong danh sách ghế dự bị
  // (17/12/2026: trận Smeech Hạng 2, mới Cấp 7 đã khoanh Yone + Bard, 17v nằm chết trên ghế từ 4-2 nên lên Cấp 8 trễ)
  const dau = {};
  branchNodes(sel).forEach(n => n.ch.forEach(c => split(c[0]).forEach(x => { if (dau[x] === undefined) dau[x] = n.row; })));
  const xa10 = (n, x) => STG < 6 && (dau[x] === undefined ? n.row >= 6 : dau[x] >= 7);
  const gan = (n, x) => !xa10(n, x) && ((COST[x] || 0) >= 4 || n.row <= STG + 2);
  futNodes.forEach(n => {
    n.ch.forEach(c => {
      const ps = split(c[0]);
      if (c[1] >= 2) ps.forEach(x => need2.add(x));
      if (c[1] >= 3 && n.row <= STG + 1) ps.forEach(x => need3.add(x));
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
  thayDang(sel, STG).forEach((_, u) => { if (!HAVE[u]) s.add(u); });     // người đứng thay tướng chưa mở khóa
  giuTheoLoi(sel).forEach(u => s.add(u));     // lõi Nhạc Hội Ionic Spark: cần đủ cả 10 con
  nhacCan(sel).forEach(u => s.add(u));       // bài Ban Nhạc: nhạc cụ Baron chưa mua (Baron chưa mở khóa)
  return { s, need2, need3 };
}

// Roll ở cấp này là để TÌM AI: con cần lên sao mà chưa đủ, chủ lực trước, rồi con cầm đồ, rồi con đắt tiền
function timRoll() {
  const n = sel !== "all" && N.find(x => x.b === sel && x.row === STG);
  if (!n) return [];
  const diem = (u, c) => (u === CARRY[sel] ? 100 : 0) + (c[2] ? 20 : 0) + (c[1] >= 3 ? 10 : 0) + (COST[u] || 0);
  const ds = n.ch.filter(c => c[1] >= 2)
    .map(c => ({ c, u: split(c[0]).length > 1 ? pickedOf(c[0]) : c[0] }))
    .filter(x => x.u && COST[x.u] && (HAVE[x.u] || 0) < x.c[1] && !locked(x.u))
    .sort((a, b) => diem(b.u, b.c) - diem(a.u, a.c)).map(x => x.u);
  // Tướng còn KHÓA của bàn cờ cấp này không roll ra được: ghi lên đầu kèm cách mở (trận Kayle 19/12: tool ghi "Tìm: Smeech"
  // suốt giai đoạn 6 trong khi Smeech chưa mở, người chơi roll hết vàng mà không thể gặp)
  const kh = (hexOf(sel, STG, true) || {}).khoa || [];
  const mo = kh.map(u => { const c = Object.values(moChon()).find(v => v.vi === u); return c ? `${u} (chưa mở: cho ${c.u} lên sân)` : `${u} (chưa mở)`; });
  return [...mo, ...ds];
}

// Tướng của ô cấp đang chơi mà CHƯA có con nào (bỏ tướng còn khóa): máy quét dùng để nhắc ROLL BÙ ở cấp xả tiền
function thieuBan() {
  const n = N.find(x => x.b === sel && x.row === STG);
  return n ? n.ch.filter(c => !haveAny(c[0]) && !split(c[0]).every(locked)).map(c => pickedOf(c[0]) || split(c[0])[0]).flatMap(tenGame) : [];
}

const ALL_TRAITS = ["Classical","Hitmaker","Jazz","Pentakill","Swiftstriker","Rock","Beach Pop","Choreographer","Heartsteel","K/DA","Ionic Spark","True Damage","Arcanist","Illbeats","Renegade","Slayer","Bodyguard","Frontman","Manager","Juggernaut","Prodigy","Encore","Hyperpop","Trickshot","Gu Feng"];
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

// Đoán lượt chọn lõi theo cấp đang đứng (bài reroll Cấp 6 đứng Cấp 5–6 lâu hơn các bài khác; reroll Cấp 7 thì như bài thường)
function augPickTheoCap() {
  if (STG <= 1) return 1;
  const a = AB[sel] || {};
  return STG <= (a.kieu === "reroll" && (a.rrCap || 6) <= 6 ? 2 : 3) ? 2 : 3;
}
const TYV2 = { Econ: "Kinh tế", Items: "Trang bị", Combat: "Chiến đấu", Traits: "Tộc/hệ", Scaling: "Tăng tiến" };
var _luotGui = 0;           // lượt chọn lõi đã gửi máy quét lần cuối
var AUG_HOI = null;      // 3 thẻ lõi vừa quét (cũ; câu hỏi giờ lưu theo lượt trong EARLY.agq)
// ----- Hỏi "lõi lượt này bạn chọn cái nào?" -----
// Trận 13/12 19:39: câu hỏi lượt 2-1 chưa bấm thì bị 3 lõi lượt 3-2 đè mất → tool chỉ biết 1/3 lõi.
// Giờ: mỗi lượt (2-1 / 3-2 / 4-2) giữ câu hỏi riêng trong EARLY.agq tới khi bấm chọn (hoặc Bỏ qua); bỏ qua rồi vẫn bấm + để hỏi lại.
const AUG_EN = new Set(AUG_DB.map(a => a.en));
const LUOT_TEN = { 1: "2-1", 2: "3-2", 3: "4-2" };
// Lượt chọn lõi theo VÒNG đọc từ màn hình. Lúc màn chọn lõi hiện, thanh vòng còn ghi vòng trước (1-4 → lượt 2-1, 3-1 → 3-2, 4-1 → 4-2).
function luotLoi() {
  const v = typeof vongHienTai === "function" ? vongHienTai() : null;
  if (v) return v[0] <= 2 ? 1 : v[0] === 3 ? 2 : 3;
  return Math.min(3, Math.max(augCo().length + 1, augPickTheoCap()));
}
const augCo = () => EARLY.ag || [];
const luotCua = (a, i) => a.l || i + 1;                                   // lõi lưu từ bản cũ không có lượt: đoán theo thứ tự
const daTraLoi = l => augCo().some((a, i) => luotCua(a, i) === l);
const augImg = en => { const v = AV[en]; return v && v[1] ? `<img src="https://cdn.metatft.com/file/metatft/augments/${v[1]}.png" alt="" onerror="this.replaceWith(document.createTextNode(this.parentNode.dataset.ten||''))">` : esc((v && v[0]) || en); };
// Máy quét vừa đọc 3 thẻ lõi → ghi vào câu hỏi của lượt này (đổi thẻ thì cập nhật đúng ô thẻ đó)
function hoiNhan(cards) {
  const l = luotLoi();
  if (daTraLoi(l)) return;
  const q = EARLY.agq = EARLY.agq || [];
  let e = q.find(x => x.l === l);
  const truoc = JSON.stringify(e || null);
  if (!e) { e = { l, c: [null, null, null] }; q.push(e); q.sort((a, b) => a.l - b.l); }
  cards.forEach((x, i) => {
    if (!x || !x.en || !AUG_EN.has(x.en)) return;                       // chữ đọc nhầm (không có trong danh sách lõi) → bỏ
    const k = Number.isInteger(x.idx) && x.idx >= 0 && x.idx < 3 ? x.idx : i;
    e.c[k] = { en: x.en, vi: x.name || (AV[x.en] || [x.en])[0], ty: x.types || [], tier: x.tier, act: x.action };
  });
  if (!e.c.some(Boolean)) { EARLY.agq = q.filter(x => x !== e); return; }
  e.bq = 0;
  if (JSON.stringify(e) !== truoc) { e.hoi = 0; saveE(); }
}
// Các lượt đã quét lõi mà chưa bấm chọn (cũ nhất trước)
const augHoiCho = () => (EARLY.agq || []).filter(q => !daTraLoi(q.l) && q.c && q.c.some(Boolean));
function chonLoi(c, l, nguon) {
  EARLY.ag = augCo().map((a, i) => Object.assign({}, a, { l: luotCua(a, i) }))
    .concat([{ en: c.en, vi: c.vi, ty: c.ty || [], tier: c.tier, l }])
    .sort((a, b) => a.l - b.l).slice(0, 3);
  EARLY.agq = (EARLY.agq || []).filter(x => x.l !== l);
  EARLY.a1 = 1;
  const e = { gio: new Date().toLocaleString("sv-SE"), phien_ban: COMP_VER, da_chon_loi: c.en, loai: c.ty || [], tool_khuyen: c.act || "", luot: LUOT_TEN[l], lan: EARLY.ag.length, nguon };
  try {
    const v = vongHienTai(), cp = capHienTai(), g = vangHienTai(), h = mauHienTai();
    if (v) e.vong = v[0] + "-" + v[1];
    if (cp) e.cap_quet = cp;
    if (g >= 0) e.vang = g;
    if (h) e.mau = h;
  } catch (_) {}
  sendLog(e);
  saveE();
}
// Lượt còn thiếu đầu tiên (để bổ sung tay)
const luotThieu = () => [1, 2, 3].find(l => !daTraLoi(l)) || 0;
function augChonHtml() {
  const ag = augCo();
  const cho = augHoiCho();
  if (!ag.length && !cho.length) return "";
  const them = ag.length < 3
    ? `<button type="button" class="agadd" data-agadd="1"${tipA(cho.length ? "Hỏi lại lõi lượt " + LUOT_TEN[cho[0].l] + " (bấm ảnh lõi bạn đã chọn)" : "Thêm lõi đã chọn mà tool chưa biết")}>+</button>`
    : "";
  return `<div class="ag-ds"><b>Lõi đã chọn (${ag.length}/3):</b> ${ag.map((a, i) =>
    `<span data-ten="${esc(a.vi || a.en)}"${tipA((a.vi || a.en) + " · " + ((a.ty || []).map(t => TYV2[t] || t).join("+") || "?"))}>${a.l ? `<small>${LUOT_TEN[a.l]}</small>` : ""}${augImg(a.en)}<button type="button" data-agx="${i}" title="Bỏ lõi này">×</button></span>`).join("")}${them}</div>`;
}
// Bấm + : còn lượt đã quét mà chưa trả lời → hiện lại thanh hỏi; không thì ô gõ tên lõi
function augThem() {
  const cho = augHoiCho();
  if (cho.length) { cho.forEach(q => { q.bq = 0; q.hoi = 0; }); saveE(); renderAugAsk(true); return; }
  const l = luotThieu();
  if (!l) return;
  let dl = document.getElementById("agdl");
  if (!dl) {
    dl = document.createElement("datalist");
    dl.id = "agdl";
    dl.innerHTML = AUG_DB.map(a => `<option value="${esc(a.vi)}">${esc(a.en)}</option>`).join("");
    document.body.appendChild(dl);
  }
  EARLY.agTay = l;                                                         // đang bổ sung tay lõi lượt l
  renderAugAsk(true);
}
// Thanh hỏi nổi dưới thanh trên: bấm lõi vừa chọn để tool nhớ (tránh khuyên quá nhiều lõi cùng loại)
function renderAugAsk() {
  let el = document.getElementById("augask");
  const cho = augHoiCho().filter(q => !q.bq);
  const tay = EARLY.agTay && !daTraLoi(EARLY.agTay) ? EARLY.agTay : 0;
  const need = (cho.length || tay) && !LIVE_STATE.augments && augCo().length < 3;
  if (!need) { if (el) el.remove(); if (EARLY.agTay && !tay) delete EARLY.agTay; return; }
  if (!el) {
    el = document.createElement("div");
    el.id = "augask";
    document.body.appendChild(el);
    el.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      const l = +(b.dataset.agl || 0);
      const q = (EARLY.agq || []).find(x => x.l === l);
      if (b.dataset.agp != null && q && q.c[+b.dataset.agp]) chonLoi(q.c[+b.dataset.agp], l, "hoi");
      else if (b.dataset.agq != null) {
        if (q) { q.bq = 1; sendLog({ gio: new Date().toLocaleString("sv-SE"), phien_ban: COMP_VER, bo_qua_loi: LUOT_TEN[l] }); }
        if (EARLY.agTay === l) delete EARLY.agTay;
        saveE();
      } else return;
      refreshUI();
    });
    el.addEventListener("change", e => {
      const ip = e.target.closest("input[data-agtay]");
      if (!ip) return;
      const t = ip.value.trim().toLowerCase();
      const a = AUG_DB.find(x => x.vi.toLowerCase() === t || x.en.toLowerCase() === t);
      if (!a) return;
      const l = +ip.dataset.agtay;
      chonLoi({ en: a.en, vi: a.vi, ty: a.types || [], tier: a.tier }, l, "tay");
      delete EARLY.agTay;
      saveE();
      refreshUI();
    });
  }
  el.style.top = (document.querySelector(".bar").offsetHeight + 6) + "px";
  if (!cho.length) {                                                       // bổ sung tay: gõ tên lõi
    if (el.contains(document.activeElement) && document.activeElement.dataset.agtay === String(tay)) return;      // đang gõ dở: đừng vẽ lại
    el.innerHTML = `<b>Lõi ${LUOT_TEN[tay]}:</b> <input data-agtay="${tay}" list="agdl" placeholder="gõ tên lõi…" autocomplete="off"> <button type="button" class="bq" data-agl="${tay}" data-agq="1" title="Thôi">✕</button>`;
    return;
  }
  const q = cho[0];
  if (!q.hoi) {                                                            // ghi nhật ký: tool hỏi lượt này lúc nào, 3 lõi nào, khuyên gì
    q.hoi = 1;
    const k = q.c.find(c => c && c.act === "CHỌN");
    sendLog({ gio: new Date().toLocaleString("sv-SE"), phien_ban: COMP_VER, hoi_loi: LUOT_TEN[q.l], the: q.c.map(c => c ? c.en : ""), tool_khuyen: k ? k.en : "" });
    saveE();
  }
  // Dạng hình: 3 ảnh lõi (giống trong game), tên chỉ hiện khi rê chuột / chạm. ★ = tool khuyên chọn
  el.innerHTML = `<b${tipA("Lõi lượt " + LUOT_TEN[q.l] + ": bấm ảnh lõi bạn đã chọn trong game")}>Lõi ${LUOT_TEN[q.l]}?</b>` + q.c.map((c, i) => c
    ? `<button type="button" class="agp${c.act === "CHỌN" ? " ok" : ""}" data-agl="${q.l}" data-agp="${i}" data-ten="${esc(c.vi)}"${tipA(c.vi + (c.act === "CHỌN" ? " · tool khuyên CHỌN" : ""))}>${augImg(c.en)}${c.act === "CHỌN" ? "<i>★</i>" : ""}</button>`
    : "").join("") + (cho.length > 1 ? `<small${tipA("Còn lượt " + cho.slice(1).map(x => LUOT_TEN[x.l]).join(", ") + " chưa bấm")}>+${cho.length - 1}</small>` : "")
    + `<button type="button" class="bq" data-agl="${q.l}" data-agq="1"${tipA("Bỏ qua (bấm + ở dòng Lõi đã chọn để hỏi lại)")}>✕</button>`;
}

// Lõi Ấn của bài ("<Tộc> Crown / Circlet", đang có ★): giá trị tùy mốc tộc đó ĐÃ bật hay chưa (19/12/2026, PROJECT_MEMORY mục 4x).
// Trận Ionic Spark 19/12: 4-2 ra "Vòng Tròn Ionic Spark" lúc đã đủ 7 Ionic Spark, tool vẫn ghi "đủ 7 Ionic Spark sớm".
//  - mốc của bài chưa bật (đang n < mốc)  → "★★…": máy quét cộng thêm điểm để Ấn thắng lõi chiến đấu thường
//  - mốc đã bật (Ấn không mở thêm mốc nào) → bỏ ★, ghi rõ; máy quét coi như lõi hợp bài bình thường
// Mốc của bài = mốc cao nhất mà (số tướng tộc đó ở đội Cấp 9 + 1 Ấn) với tới. Cách tính này do AI đặt, guide không ghi.
function anMoc(en, why) {
  const m = /^(.+) (Crown|Circlet)$/.exec(en);
  if (!m || !TBP[m[1]] || !String(why).startsWith("★") || sel === "all") return why;
  const t = m[1], co = u => (UTR[u] || []).includes(t);
  const cuoi = N.filter(n => n.b === sel && n.row === 6).flatMap(n => n.ch.map(c => pickedOf(c[0]))).filter(co).length;
  const moc = TBP[t].filter(x => x <= cuoi + 1).pop();
  if (!moc) return why;
  const an = Object.keys(BUILT || {}).reduce((s, f) => s + (anToc(f) === t ? BUILT[f] || 0 : 0), 0);
  const n = tuongTrenBan().filter(co).length + an;
  const ten = (typeof TVI !== "undefined" && TVI[t]) || t;
  // Chữ ngắn (máy quét chỉ vẽ lý do tới 46 ký tự dưới thẻ lõi)
  if (n >= moc) return `đủ ${moc} ${ten} rồi, Ấn không mở thêm mốc`;
  const bat = TBP[t].filter(x => x <= n + 1).pop() || 0, dang = TBP[t].filter(x => x <= n).pop() || 0;
  return `★★ đang ${n}/${moc} ${ten} → ` + (bat > dang ? `Ấn bật mốc ${bat} ngay` : `có Ấn còn thiếu ${moc - n - 1}`);
}
function pushSync(force) {
  const hasB = sel !== "all";
  const C = hasB ? (AB[sel] || {}) : {};
  const wanted = getWantedUnits();
  const have = Object.keys(HAVE).filter(x => HAVE[x]);
  const ag = EARLY.ag || [];
  const doXong = Object.values(BUILT || {}).reduce((s, n) => s + (+n || 0), 0);
  const doManh = Object.values(EARLY.c || {}).reduce((s, n) => s + (+n || 0), 0);
  const diem = typeof diemMua === "function" ? diemMua(wanted) : {};      // mua ai trước khi không đủ vàng (early.js)
  const cho = typeof diChoGui === "function" ? diChoGui() : null;        // đi chợ: nên lấy mảnh / món / tướng nào (items.js)
  const altD = hasB && typeof altDang === "function" ? altDang(sel, STG) : null;
  const dpU = altD && altD.rieng && altD.vao ? altD.vao.map(c => split(c[0])[0]).filter(u => COST[u]) : [];
  const dpTen = altD && altD.rieng ? (altD.nhan || "🛡 Dự phòng") : "";
  const chinhU = hasB ? [...new Set([CARRY[sel], ...(typeof BAI_TC !== "undefined" && BAI_TC[sel] ? [BAI_TC[sel].tank, BAI_TC[sel].carry2, BAI_TC[sel].tank2] : [])].filter(u => u && COST[u]))] : [];
  const sig = sel + "|" + STG + "|" + wanted.join(",") + "|" + have.map(x => x + ":" + HAVE[x]).join(",")
    + "|" + ag.map(a => a.en).join(",") + "|" + doXong + "/" + doManh + "|" + luotLoi()
    + "|" + Object.keys(DONE).filter(k => DONE[k]).join(",") + "|" + (EARLY.nc || []).join(",") + "|" + JSON.stringify(diem) + JSON.stringify(cho) + "|" + THU_RIENG.join(",") + "|" + MO_RIENG.join(",") + MO_TEN + "|" + TAM_RIENG.join(",") + "|" + dpTen + "|" + dpU.join(",");
  if (!force && sig === _lastSyncSig) return;
  _lastSyncSig = sig;
  const spec = typeof TRAIT_SPEC !== "undefined" ? TRAIT_SPEC : {};
  // Chưa chốt bài: bài có điều kiện chỉ góp TỘC CHÍNH (tộc phụ của nó không làm lõi lạc tộc thành "hợp")
  const allOurTraits = new Set(Object.entries(AB).flatMap(([k, x]) => SANTOP[k] ? (x.tr || []).slice(0, 1) : x.tr || []));
  const myTrSet = hasB ? new Set(C.tr || []) : allOurTraits;
  const recNames = new Set((C.rec || []).map(x => x[0]));
  const recWhy = Object.fromEntries((C.rec || []).map(([n, w]) => [n, anMoc(n, w)]));
  const mySpec = Object.entries(spec).filter(([n, t]) => myTrSet.has(t) && !recNames.has(n)).map(([n]) => n);
  const avoid = [...new Set([
    ...(hasB ? (C.avoid || []) : []),
    ...Object.entries(spec).filter(([n, t]) => !myTrSet.has(t) && !recNames.has(n)).map(([n]) => n)
  ])];
  const costsG = { ...COST };
  Object.entries(TEN_GAME).forEach(([g, t]) => { if (COST[t]) costsG[g] = COST[t]; });
  Object.assign(costsG, typeof NHACCU !== "undefined" ? NHACCU : {});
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
      // Tướng đã 2★ và đang cần lên 3★: máy quét ghi "↑ LÊN 3★" thay vì "↑ LÊN 2★"
      sao3: wanted.filter(u => HAVE[u] === 2).flatMap(tenGame),
      tim: hasB ? timRoll() : [],
      thieu: hasB ? thieuBan() : [],
      // Mảnh của bài 🎲 còn cửa: máy quét ghi "★ MUA GIỮ · săn Top 1" (mua thử, không hợp thì bán lại không lỗ)
      thu: THU_RIENG.flatMap(tenGame),
      // Tướng mở bài của bài đang nghiêng (chưa chốt) → "★ MUA · mở bài <tên>" · con mua tạm lấp ô trống (đã chốt) → "MUA TẠM"
      mo: MO_RIENG.flatMap(tenGame), mo_ten: MO_TEN,
      tam: TAM_RIENG.flatMap(tenGame),
      chinh: chinhU.flatMap(tenGame),
      dp: dpU.flatMap(tenGame), dp_ten: dpTen,
      // {tướng: [số bản đang cầm, điểm mua bản 1, 2, 3]}: không đủ vàng mua hết thì máy quét đánh số ƯU TIÊN 1, 2, 3 theo điểm này
      diem_mua: Object.fromEntries(Object.entries(diem).flatMap(([u, d]) => tenGame(u).map(g => [g, d]))),
      // Mốc lên cấp của bài: [cấp, vòng, lượt, có điều kiện?]. Máy quét đọc được vòng + cấp thì khoanh nút Mua XP khi đã qua mốc
      lv_moc: typeof capMoc === "function" ? capMoc(sel).map(m => [m.cap, m.muon[0], m.muon[1], m.dk ? 1 : 0, m.som[0], m.som[1]]) : [],
      // Kế hoạch roll từng ô cấp (rollPlan trong items.js): máy quét khoanh nút "Đổi lại" ghi roll tới còn bao nhiêu vàng + tìm ai
      roll: hasB && typeof rollPlan === "function" ? rollPlan(sel) : [],
      // Điểm từng món ở màn hình "Chọn Một" dưới đáy (lò rèn / tạo tác / ánh sáng / ấn): {tên VN: [điểm, tướng, lý do]}
      do_chon: hasB && typeof doChonXep === "function" ? doChonXep() : {},
      // Đi chợ (vòng x-4): mảnh / món nên lấy theo thứ tự + tướng đáng lấy (items.js diCho) → máy quét ghi ở góc màn hình
      cho,
      // Lượt chọn lõi thứ mấy (1 = 2-1 · 2 = 3-2 · 3 = 4-2): theo số lõi đã bấm "đã chọn", không thì đoán theo cấp
      pick: luotLoi(),
      chosen: ag.map(a => ({ en: a.en, types: a.ty || [] })),
      items: { xong: doXong, manh: doManh },
      kieu: C.kieu || "",
      // Bài reroll: ô (hàng) cao nhất còn nhắc "chưa đủ 50v, đừng đổi shop" (Ashe: Cấp 6 → 3 · Illaoi / Baron: Cấp 7 → 4)
      rr_o: C.kieu === "reroll" ? capHang(C.rrCap || 6) : 3,
      // Nhạc cụ Baron còn thiếu (bài Ban Nhạc, đã bỏ 19/12/2026 nên luôn rỗng): máy quét ghi "♪ NHẠC CỤ BARON" thay vì "★ MUA"
      nhac: hasB ? nhacCan(sel) : [],
      // Bài Vayne chưa mở Pyke: ở Cấp 7 máy quét nhắc "ÔM VÀNG MỞ PYKE x/85v" thay cho "LÊN CẤP 8 · ĐỪNG ôm vàng"
      pyke: hasB && sel === "jv" && typeof locked === "function" && locked("Pyke") ? 1 : 0,
      // Chủ lực của bài còn 1★ (chưa tới 2★): máu < 50 ở mốc Cấp 9 thì máy quét bảo ở lại roll nâng 2★ trước
      chu_1: hasB && typeof chuMot === "function" ? chuMot() : "",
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
    const stTxt = LIVE_STATE.streak >= 2 ? ` · 🔥+${LIVE_STATE.streak}` : LIVE_STATE.streak <= -2 ? ` · ❄${LIVE_STATE.streak}` : "";
    el.textContent = !LIVE_STATE.ok
      ? "● Quét Shop/Lõi: CHƯA BẬT"
      : LIVE_STATE.in_game
        ? "● Đang quét TFT" + (LIVE_STATE.round ? " · " + LIVE_STATE.round : "") + (LIVE_STATE.level ? " · Cấp " + LIVE_STATE.level : "") + (LIVE_STATE.gold != null ? " · 💰" + LIVE_STATE.gold : "") + (LIVE_STATE.hp ? " · ❤" + LIVE_STATE.hp : "") + stTxt + dt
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
  if (o.early && o.early.lk && !BR[o.early.lk]) delete EARLY.lk;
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
    if (baiDoi(d.bai_luc)) return;                    // trang kia vừa thêm / sửa bài tự chế → tải lại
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
    const augThe = d.augments && d.augments.cards && d.augments.cards.length ? d.augments.cards : null;
    if (wasOff) { pushSync(true); guiBai(); }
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
    LIVE_STATE.level = typeof d.level === "number" && d.level >= 1 && d.level <= 11 ? d.level : null;
    LIVE_STATE.streak = typeof d.streak === "number" ? d.streak : 0;
    if (d.update && typeof hienCapNhatXa === "function") hienCapNhatXa(d.update);
    if (augThe) hoiNhan(augThe);
    // Máy quét tự nhận ra đã mở khóa tướng (Pyke: hết 1 vòng giao tranh còn ≥ 85v từ Cấp 7) → tự tick ô nhiệm vụ mở khóa đó
    let moDoi = false;
    // Mỗi tướng chỉ tự tick 1 lần: người chơi bỏ tick thì không tick lại nữa
    const mk0 = LIVE_STATE.moKhoa || (LIVE_STATE.moKhoa = new Set());
    (Array.isArray(d.mo_khoa) ? d.mo_khoa : []).forEach(u => {
      if (mk0.has(u)) return;
      mk0.add(u);
      (typeof LOCKT !== "undefined" && LOCKT[u] || []).forEach(id => { if (!DONE[id]) { DONE[id] = 1; moDoi = true; } });
    });
    // Tướng khóa đã HIỆN Ở SHOP thì chắc chắn đã mở khóa → tự tick (17/12/2026)
    const moShop = [];
    Object.keys(LIVE_STATE.seen || {}).forEach(u0 => {
      const u = typeof tenTool === "function" ? tenTool(u0) : u0;
      if (!LIVE_STATE.seen[u0] || !LOCKT[u] || mk0.has(u)) return;
      mk0.add(u);
      if (!LOCKT[u].some(id => DONE[id])) { LOCKT[u].forEach(id => { DONE[id] = 1; }); moShop.push(u); moDoi = true; }
    });
    if (moDoi) saveJSON("tftDone", DONE);
    if (moShop.length && typeof sendLog === "function") sendLog({ gio: new Date().toLocaleString("sv-SE"), mo_khoa_thay_o_shop: moShop });
    // Sang lượt chọn lõi mới (theo vòng) → gửi máy quét ngay, kể cả khi cấp không đổi (không thì lượt 4-2 bị chấm như 3-2)
    if (LIVE_STATE.round && luotLoi() !== _luotGui) { _luotGui = luotLoi(); pushSync(false); }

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
        if (typeof NHACCU !== "undefined" && NHACCU[u]) {          // mua nhạc cụ Baron: ghi lại để thôi khoanh
          if (!(EARLY.nc || []).includes(u)) { EARLY.nc = [...(EARLY.nc || []), u]; notes.push(`nhạc cụ ${u} (${EARLY.nc.length}/5)`); changed = true; }
          return;
        }
        if (!COST[u]) return;
        const cnt = (EARLY.u[u] || 0) + 1;
        EARLY.u[u] = cnt;
        if (cnt >= 9) {
          HAVE[u] = 3;
          notes.push(`${u} (đã lên 3★!)`);
        } else if (cnt >= 3) {
          if (!(HAVE[u] >= 3)) HAVE[u] = 2;
          notes.push(cnt === 3 ? `${u} (đã lên 2★!)` : `${u} (${cnt}/9)`);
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
    if ((seenDoi && sel === "all") || a1Doi || wasOff || thapDoi || capDoi || moDoi) { refreshUI(); return; }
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
  LIVE_STATE.moKhoa = null;
  LIVE_STATE.gold = LIVE_STATE.hp = LIVE_STATE.round = LIVE_STATE.level = LIVE_STATE.capTheo = null;
  if (NOLIVE) { if (window.LIVE_MOCK) { window.LIVE_MOCK.seen = {}; window.LIVE_MOCK.round = window.LIVE_MOCK.level = null; } return; }
  fetch(LIVE_URL + "/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ van_moi: true }) }).catch(() => {});
}

pushSync(true);
pollLive();
setInterval(pollLive, 800);
