// ===== Bảng theo dõi (ghép đồ, flex slam, xoay bài, bán tướng thừa) & Nhật ký =====

const PIVOT = {};

function trkUnits(b) {
  const s = new Set();
  const put = x => { if (COST[x]) s.add(x); };
  N.filter(n => n.b === b).forEach(n => {
    n.ch.forEach(c => split(c[0]).forEach(put));
    (n.bench || []).forEach(put);
  });
  Object.entries(GOI).forEach(([k, v]) => { if (k.startsWith(b)) v.forEach(put); });
  TASKS.filter(t => t.b === b && t.u).forEach(t => put(t.u));
  thayDang(b, STG).forEach((_, u) => put(u));                          // người đang đứng thay tướng chưa mở khóa
  return [...s].sort((a, c) => COST[a] - COST[c] || a.localeCompare(c));
}

function curUnits(b) {
  return new Set([
    ...N.filter(n => n.b === b && n.row >= STG)
      .flatMap(n => [...n.ch.flatMap(c => split(c[0])), ...(n.bench || [])]),
    ...thayDang(b, STG).keys()                                         // đang đứng thay tướng chưa mở khóa: giữ, cho cầm đồ
  ].filter(x => COST[x]));
}

// Tướng thừa nên bán + tướng đang đứng tạm (GIỮ) của bài b ở cấp đang chơi.
// tamMap: Map(tướng chưa mua → tướng đã có đứng tạm), ví dụ Viego → Taric: KHÔNG bảo bán Taric, có Viego rồi mới bán.
// Tướng NGOÀI bài đang cầm (nhặt được từ quái / quả cầu: không qua shop nên máy quét không thấy). Ngăn gập: mở ra bấm con đang có.
// Tick rồi thì tool tự xử như mọi con khác: cho đứng tạm thay ô còn thiếu, hoặc đưa vào "Bán tướng thừa".
function ngoaiBaiHtml(us) {
  const trong = new Set(us);
  const ds = Object.keys(COST).filter(x => !trong.has(x)).sort((a, b) => COST[a] - COST[b] || a.localeCompare(b));
  const co = ds.filter(x => HAVE[x]);
  const nut = x => {
    const st = HAVE[x] || 0;
    return `<button type="button" class="tf${st ? " on" : ""}${st >= 2 ? " s2" : ""}" style="--k:${KC[COST[x]]}" data-cyc="${esc(x)}" data-ten="${esc(x)}" title="${esc(x)} (${COST[x]}v) · ${st ? "đang có " + st + "★, bấm để đổi sao / bỏ" : "bấm nếu đang có"}"><img src="${face(x)}" alt="" ${FBI}><span>${esc(x)}</span>${st >= 2 ? `<b>${st}★</b>` : ""}</button>`;
  };
  return `<details data-mo="ngoai"${typeof MO !== "undefined" && MO.ngoai ? " open" : ""}><summary${tipA("Nhặt được tướng từ quái / quả cầu mà không thuộc bài? Mở ra rồi bấm con đó. Tool sẽ cho nó đứng tạm hoặc bảo bán.")}>➕ Tướng ngoài bài${co.length ? ` (đang có ${co.length})` : " · nhặt được từ quái thì bấm ở đây"}</summary><div class="tg" style="margin-top:4px" data-timbox="tu">${ds.map(nut).join("")}</div></details>`;
}
function tuongThua(b, actTasks) {
  actTasks = actTasks || activeUnlockTasks(b, STG);
  const gom = typeof santopGiu === "function" ? santopGiu() : new Map();      // mảnh bài 🎲 đang gom: chưa bán
  const keepU = new Set([...giuTheoLoi(b), ...actTasks.flatMap(t => [...(t.k || []), ...(UHOLD[t.id] || [])]), ...gom.keys()]);
  const curSet = curUnits(b);
  const nNow = N.find(q => q.b === b && q.row === STG);
  const sO = nNow && typeof subsOf === "function" ? subsOf(nNow) : { tam: new Map(), trong: [] };
  const tamMap = sO.tam;
  const tamSet = new Set(tamMap.values());
  // Con dự phòng của cấp đang chơi (ô "Varus / Galio" mà cầm cả hai): cấp này còn ô chưa có tướng thật thì CHƯA bán
  const dp = nNow && typeof duPhong === "function" ? duPhong(nNow) : new Set();
  const conThieu = tamMap.size + sO.trong.length > 0;
  // Con của bài nhưng CHƯA TỚI TẦM (tool chưa khoanh: vào đội sau hơn 2 cấp nữa / chỉ vào ở Cấp 10), mới 1★ lẻ → bán được,
  // tới gần mua lại (1★ bán không lỗ). Trước 19/12/2026 tool không khoanh mà mua rồi cũng không bảo bán: người chơi thấy khó hiểu,
  // và 17/12 từng ôm Yone + Bard 17v trên ghế từ Cấp 7.
  const tam = b === sel && typeof tamMua === "function" ? tamMua().s : null;
  const le = x => HAVE[x] === 1 && (typeof soBan !== "function" || soBan(x) < 2);
  const giuMo = b === sel && typeof moGiu === "function" ? moGiu() : new Set();      // con của ô phải đổi lựa chọn để mở khóa (Camille / Locke → Smeech)
  const xa = new Set(tam ? [...curSet].filter(x => HAVE[x] && !tam.has(x) && le(x) && !(dp.has(x) && conThieu) && !giuMo.has(x)) : []);
  const extra = Object.keys(HAVE)
    .filter(x => HAVE[x] && COST[x] && COST[x] < 5 && (!curSet.has(x) || xa.has(x)) && !keepU.has(x) && !tamSet.has(x))
    .sort((a, b2) => COST[a] - COST[b2] || a.localeCompare(b2));
  return { extra, tamMap, xa, gom, dp };
}

// Ai CẦM HỘ đồ của tướng u (chưa mua được u)? Cùng vai (đỡ đòn / sát thương) trước, rồi:
//  - Không có Nam Châm (hút đồ): người sẽ BÁN (guide ghi ở HOLD, hoặc không có trong đội cuối): bán là đồ về lại kho, chuyển cho u.
//  - Có Nam Châm: lấy đồ về lúc nào cũng được → người KHỎE nhất (nhiều sao hơn, đắt hơn).
// Trận 17/12 (Smeech hạng 2): có 4 Nam Châm, Annie 3★ từ 3-2 mà tool vẫn giao đồ đỡ đòn của Shyvana cho Elise cầm.
function xepHo(ds, u) {
  const hut = typeof xCnt === "function" && xCnt("rm") > 0;
  const cuoi = new Set(N.filter(n => n.b === sel && n.row >= 6).flatMap(n => n.ch.flatMap(c => split(c[0]))));
  const ban = x => hut ? 0 : (HOLD[sel] || {})[x] === u ? 2 : cuoi.has(x) ? 0 : 1;
  return ds.slice().sort((a, b) => (vaiU(b) === vaiU(u)) - (vaiU(a) === vaiU(u)) || ban(b) - ban(a)
    || (HAVE[b] || 0) - (HAVE[a] || 0) || COST[b] - COST[a]);
}
// 3 hàm dưới đây chỉ là GỢI Ý BAN ĐẦU cho doChoAi (items.js): doChoAi mới là nơi DUY NHẤT quyết định món nào gắn cho ai
// (xét thêm ai đã đủ 3 món, món đang nằm sẵn trên ai). Cả 3 đều chọn trong tuongTrenBan(): tướng đang có VÀ đang đứng trên bàn.
const vaiU = u => (typeof laTruoc === "function" ? laTruoc(u) : RL[u] === "f") ? "f" : "c";
function holder(u) {
  if (HAVE[u]) return null;
  return xepHo(tuongTrenBan(), u)[0] || null;
}
// Người khỏe nhất đúng vai: cho đồ ghép tạm / đồ chống chịu không thuộc đồ chuẩn của ai
function holderManh(rl) {
  return tuongTrenBan().sort((a, b) => (vaiU(b) === rl) - (vaiU(a) === rl) || (HAVE[b] || 0) - (HAVE[a] || 0) || COST[b] - COST[a])[0] || null;
}
function holderByRole(rl) {
  const own = tuongTrenBan();
  return own.find(x => vaiU(x) === rl) || own[0] || null;
}

function trkWant(b) {
  const fin = new Set(N.filter(n => n.b === b && n.row >= 6).flatMap(n => n.ch.flatMap(c => split(c[0]))));
  const map = new Map();
  // Tướng ĐỠ ĐÒN CHÍNH của bài = con có nhãn "Đồ chống chịu" ở ô cao nhất (tới Cấp 9), trùng ô thì con đắt hơn (bài Jhin: Thresh).
  // Con có nhãn đó ở cấp thấp hơn (Nasus, K'Sante) chỉ là người CẦM HỘ lúc đầu: không có đồ riêng trong danh sách.
  // Trước 19/12/2026 cả 3 con đều là "đỡ đòn chính": tool đòi 3 Thú Tượng + 3 Giáp Tâm Linh, ưu tiên ngang đồ của Jhin.
  // Trận Jhin 19/12 ghép 2 Thú Tượng + 2 Cung Xanh, Jhin không có Kiếm Tử Thần / Vô Cực, Thresh không có Vương Miện.
  const tkRow = {};
  branchNodes(b, 0).forEach(n => n.ch.forEach(c => {
    if (!c[2] || c[3] || n.row > 6 || !c[2].includes("Đồ chống chịu")) return;
    const u = PICK[c[0]] || split(c[0])[0];
    if (COST[u] && fin.has(u)) tkRow[u] = n.row;
  }));
  const tkMax = Math.max(-1, ...Object.values(tkRow));
  const tcTank = typeof BAI_TC !== "undefined" && BAI_TC[b] && BAI_TC[b].tank;
  const tkChinh = (tcTank && tkRow[tcTank] !== undefined ? tcTank : "") || Object.keys(tkRow).filter(u => tkRow[u] === tkMax).sort((x, y) => COST[y] - COST[x] || x.localeCompare(y))[0] || "";
  branchNodes(b, 0).forEach(n => n.ch.forEach(c => {
    if (!c[2] || c[3]) return;
    const u = PICK[c[0]] || split(c[0])[0];
    if (!COST[u] || !fin.has(u) || map.has(u)) return;
    if (tkRow[u] !== undefined && tkRow[u] < tkMax) return;             // đỡ đòn lúc đầu: chỉ cầm hộ
    const its = [];
    const isMain = CARRY[b] === u || u === tkChinh;
    c[2].forEach(t => {
      if (CATS.includes(t)) (UB[u] || []).slice(0, isMain ? 3 : 2).forEach(i => its.push(i));
      else if (IVN[t]) its.push([IVN[t], t]);
    });
    if (its.length) map.set(u, { its, row: n.row, tk: c[2].includes("Đồ chống chịu") });
  }));

  const list = [];
  map.forEach((h, u) => {
    const demF = {};
    h.its.forEach(([f, v], idx) => {
      if (!REC[f]) return;
      demF[f] = (demF[f] || 0) + 1;
      const k = u + "|" + f + (demF[f] > 1 ? "#" + demF[f] : "");
      const isCarry = CARRY[b] === u;
      const isMainTk = u === tkChinh;
      const tf = TANKFIRST[b];
      const core = (isCarry || isMainTk) && idx < 2;
      const third = (isCarry || isMainTk) && idx >= 2;
      const pr = core ? 2 * idx + (isCarry ? (tf ? 1 : 0) : (tf ? 0 : 1)) : third ? 6 + (isCarry ? 0 : 1) + idx / 10 : 10 + h.row + idx / 10 + (locked(u) ? 20 : 0);
      list.push({ u, f, v, k, row: h.row, tk: h.tk, pr, chinh: isCarry || isMainTk, lv: core ? 0 : third ? 1 : locked(u) ? 3 : 2 });
    });
  });
  return list.sort((a, c) => a.pr - c.pr);
}

function markDoneList(allWant) {
  const usedB = {};
  const doneSet = new Set();
  allWant.forEach(w => {
    const k = w.k || (w.u + "|" + w.f);
    if (IH[w.u + "|" + w.f] && !k.includes("#")) { doneSet.add(k); usedB[w.f] = (usedB[w.f] || 0) + 1; }
  });
  const nhom = w => w.u === CARRY[sel] ? 0 : HAVE[w.u] ? 1 : 2;
  allWant.map((w, i) => [w, i]).sort((a, b) => nhom(a[0]) - nhom(b[0]) || (nhom(a[0]) === 1 ? COST[b[0].u] - COST[a[0].u] : 0) || a[1] - b[1]).forEach(([w]) => {
    const k = w.k || (w.u + "|" + w.f);
    if (!doneSet.has(k) && soDo(w.f) > (usedB[w.f] || 0)) {
      doneSet.add(k);
      usedB[w.f] = (usedB[w.f] || 0) + 1;
    }
  });
  return doneSet;
}

// Lúc nào THÔI giữ mảnh chờ món quan trọng hơn: đang ôm ≥ 4 mảnh lẻ; giai đoạn 4 mà máu ≤ 75; từ giai đoạn 5 (khi đó ≥ 2 mảnh).
// Mốc do AI đặt sau trận Ashe 18/12 hạng 4: từ 4-2 tới 4-6 có Gậy + 3 Nước Mắt mà tool giữ Gậy chờ Vương Miện của Annie,
// trong khi Lulu mới cầm 1 món và đang thua 4 vòng.
// Từ 19/12/2026 (người chơi: "gần như luôn phải giữ mảnh đồ để lấy đồ quan trọng cho tướng carry"):
//  0. Đồ của CHỦ LỰC / ĐỠ ĐÒN CHÍNH ghép được từ mảnh đang ôm (kể cả mảnh đang giữ cho món khác của chính 2 con đó) → ghép,
//     chưa có chủ thì người khác cầm hộ. Ví dụ ôm Gậy + Giáp Lưới (giữ Giáp Lưới chờ Thú Tượng) → ghép Vương Miện cho Thresh.
//  1–2. Đồ của tướng PHỤ đang đứng trên bàn: chỉ được dùng mảnh RẢNH (không phải mảnh giữ cho 2 con trên). Máu ≤ 40 thì hết giữ.
function thoiGiuManh({ allWant, doneSet, now, next, left, giuCho, thap }) {
  const giuC = () => thap ? {} : manhGiu(next.filter(w => w.chinh), left).giu;
  const dem = g => Object.entries(left).reduce((s, [c, n]) => s + (c === "Xẻng" || c === "Chảo" ? 0 : Math.max(0, n - (g[c] || 0))), 0);
  const v = typeof vongHienTai === "function" ? vongHienTai() : null, hp = typeof mauHienTai === "function" ? mauHienTai() : 0;
  const gap = !!v && (v[0] >= 5 || v[0] === 4 && hp > 0 && hp <= 75);
  const nguong = gap ? 2 : 4;
  if (dem({}) < nguong || typeof doChoAi !== "function") return;
  const duoc = (f, g) => { const [a, b] = REC[f] || [], co = c => (left[c] || 0) - (g[c] || 0); return !!a && (a === b ? co(a) >= 2 : co(a) >= 1 && co(b) >= 1); };
  const lay = w => { REC[w.f].forEach(c => { left[c]--; }); now.push(w); };
  [...next].forEach(w => {                                              // 0. đồ của chủ lực / đỡ đòn chính
    if (dem({}) < nguong || !w.chinh || giuCho.has(w.u) || !duoc(w.f, {})) return;
    next.splice(next.indexOf(w), 1); lay(w);
  });
  const tha = () => dem(giuC()) >= nguong;                              // từ đây chỉ tính mảnh RẢNH
  if (!tha()) return;
  const cam = {};                                                       // tướng → các món đang cầm (theo mục Đồ → gắn cho ai)
  doChoAi({ allWant, doneSet }).forEach(x => { if (x.to) (cam[x.to] = cam[x.to] || []).push(x.f); });
  const o = u => 3 - (cam[u] || []).length - ((cam[u] || []).includes("da_thiefsgloves") ? 2 : 0) - now.filter(w => w.u === u).length;
  const ban = new Set(tuongTrenBan());
  [...next].forEach(w => {                                              // 1. đồ chuẩn còn thiếu của tướng phụ đang trên bàn
    if (!tha() || w.chinh || giuCho.has(w.u) || !ban.has(w.u) || o(w.u) <= 0 || !duoc(w.f, giuC())) return;
    next.splice(next.indexOf(w), 1); lay(w);
  });
  const doNe = new Set((typeof BAI_TC !== "undefined" && BAI_TC[sel] && BAI_TC[sel].doNe) || []);
  const tt = [...new Set([...allWant.map(w => w.u), ...ban])].filter(u => ban.has(u));
  tt.forEach(u => (UB[u] || []).forEach(([f, ten]) => {                 // 2. món còn lại trong đồ chuẩn của tướng trên bàn
    if (!tha() || doNe.has(f) || !duoc(f, giuC()) || allWant.some(w => w.u === u && w.f === f)) return;
    if ((cam[u] || []).some(x => gocDo(x) === f) || now.some(w => w.u === u && w.f === f)) return;
    if (o(u) - next.filter(w => w.u === u).length <= 0) return;         // chừa ô cho món chuẩn chưa ghép được
    lay({ u, f, v: ten, row: STG, tk: vaiU(u) === "f", pr: 50, lv: 2 });
  }));
}

function trkPlan() {
  const allWant = trkWant(sel);
  const doneSet = markDoneList(allWant);
  const left = { ...EARLY.c };
  const want = allWant.filter(w => !doneSet.has(w.k || (w.u + "|" + w.f)));
  const now = [], next = [], keep = [{}, {}, {}, {}];
  const thap = typeof mauThap === "function" && mauThap();
  const giuCho = new Set(thap ? [] : ((typeof GIUMANH !== "undefined" && GIUMANH[sel]) || []).filter(u => !HAVE[u]));     // guide dặn giữ mảnh chờ tướng này
  const giuF = new Set(want.filter(w => giuCho.has(w.u)).map(w => w.f));
  const keptBefore = (lv, x) => { let n = 0; for (let i = 0; i < lv; i++) n += keep[i][x] || 0; return n; };

  // món của tướng phải giữ mảnh xét SAU (tướng đang trên sân như Renekton được ghép trước, guide: "build them as the components drop")
  [...want].sort((x, y) => giuCho.has(x.u) - giuCho.has(y.u)).forEach(w => {
    const [a, b] = REC[w.f];
    const canCraft = a === b ? (left[a] || 0) >= 2 : (left[a] || 0) >= 1 && (left[b] || 0) >= 1;
    const reserved = !(typeof mauThap === "function" && mauThap()) && [a, b].some(x => { const k = keptBefore(w.lv, x); return k && (left[x] || 0) <= k; });
    if (canCraft && !reserved && !giuCho.has(w.u)) {
      left[a]--; left[b]--;
      now.push(w);
    } else {
      if (giuCho.has(w.u)) {                                            // giữ mảnh trên ghế: không cho món ghép tạm / món khác lấy mất
        w.giu = true;
        if (a === b) left[a] = Math.max(0, (left[a] || 0) - 2); else [a, b].forEach(x => { if ((left[x] || 0) > 0) left[x]--; });
        next.push(w);
        return;
      }
      next.push(w);
      [a, b].forEach(x => { if (left[x]) keep[w.lv][x] = (keep[w.lv][x] || 0) + 1; });
    }
  });

  thoiGiuManh({ allWant, doneSet, now, next, left, giuCho, thap });

  // GIỮ mảnh cho đồ còn thiếu của chủ lực + đỡ đòn chính (cả 3 món mỗi con). Người chơi 19/12/2026: "gần như luôn phải giữ mảnh đồ
  // để lấy đồ quan trọng cho tướng carry, hiện tại đang dùng nhiều mảnh đồ để giữ máu, sau không có đồ cho carry".
  // Món ghép tạm (FLEX) chỉ được dùng mảnh RẢNH. Máu ≤ 40 thì thôi giữ (ghép hết để sống).
  const G = thap ? { giu: {}, cho: [] } : manhGiu(next.filter(w => w.chinh), left);
  const ranh = c => (left[c] || 0) - (G.giu[c] || 0);
  const slams = [];
  const grp = GRP[sel] || "ap";
  const leftCnt = Object.keys(left).reduce((s, c) => s + Math.max(0, ranh(c)), 0);      // số mảnh rảnh (không tính mảnh đang giữ)
  const doNe = new Set((typeof BAI_TC !== "undefined" && BAI_TC[sel] && BAI_TC[sel].doNe) || []);
  if (!now.length && leftCnt >= 2) {
    const tam = { ...left };
    FLEX.forEach(([f, rl, g, why]) => {
      if (slams.length >= 2 || soDo(f) > 0 || giuF.has(f) || doNe.has(f)) return;
      if (g !== "all" && g !== grp) return;
      const [a, b] = REC[f], co = c => (tam[c] || 0) - (G.giu[c] || 0);
      const ok = a === b ? co(a) >= 2 : co(a) >= 1 && co(b) >= 1;
      if (ok) { tam[a]--; tam[b]--; slams.push({ f, v: INM[f] || f, rl, why }); }
    });
  }
  return { now, next, want, allWant, doneSet, slams, leftCnt, giu: G.cho };
}
// Giữ mảnh cho danh sách món ds (đã xếp theo ưu tiên): mỗi món giữ các mảnh ĐANG CÓ của nó. Trả { giu: {mảnh: số}, cho: [{c, w}] }
function manhGiu(ds, left) {
  const giu = {}, cho = [];
  ds.forEach(w => (REC[w.f] || []).forEach(c => {
    if ((left[c] || 0) - (giu[c] || 0) > 0) { giu[c] = (giu[c] || 0) + 1; cho.push({ c, w }); }
  }));
  return { giu, cho };
}
// Đồ của chủ lực + đỡ đòn chính của bài b còn THIẾU (dùng cả lúc chưa chốt, cho bài đang nghiêng)
function doChinhThieu(b) {
  const all = trkWant(b), done = markDoneList(all);
  return all.filter(w => w.chinh && !done.has(w.k || (w.u + "|" + w.f)));
}

// ----- Nhật ký gửi chup.py -----
var LAST_LOG = null;
const snapLog = () => {
  let goiy = "";
  try { const c = typeof chot === "function" ? chot() : null; goiy = c ? BR[c.b][0] + " (" + c.why + ")" : ""; } catch (_) {}
  let nen = "";
  try { const g = typeof nghieng === "function" ? nghieng() : null; nen = g && g.top ? BR[g.top.b][0] + " (" + g.why(g.top) + ")" : ""; } catch (_) {}
  let thieu = "", shopRa = "", tam = "", dungTam = "", ban = "", gom = "";
  try {
    if (sel === "all" && typeof doiTam === "function" && !(typeof chot === "function" && chot())) { const d = doiTam(); tam = d ? d.team.join(",") : ""; ban = d ? d.ban.join(",") : ""; }
    if (typeof santopMua === "function") { const m = santopMua().join(","), g = [...santopGiu().keys()].join(","); gom = m || g ? "mua: " + (m || "-") + " | giữ: " + (g || "-") : ""; }
    thieu = typeof duKien === "function" ? duKien().filter(x => !x.ok).map(x => x.k).join(",") : "";
    if (sel !== "all") { const t = tuongThua(sel); dungTam = [...t.tamMap].map(([u, x]) => x + ">" + u).join(","); ban = t.extra.join(","); }
    shopRa = typeof shopN === "function" ? Object.keys(shopSeen()).map(u => [u, shopN(u)]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0] + "×" + x[1]).join(" ") : "";
  } catch (_) {}
  // 19/12/2026 (người chơi: "làm phần log kĩ tí"): ghi thêm tool đang BẢO GÌ về đồ / mua tướng, để xem lại trận biết tool nói gì lúc đó
  const X = { ghepNgay: "", ghepTam: "", giuManh: "", ganDo: "", muaTam: "", thieuT: "", muon: "", diemBai: "", doTam: "", moBai: "" };
  try {
    const ten = f => (typeof itTen === "function" ? itTen(f) : f);
    if (sel !== "all") {
      const P = trkPlan();
      // "Kiếm Tử Thần>Jhin@Katarina" = ghép Kiếm Tử Thần (đồ của Jhin), gắn cho Katarina cầm hộ · "@kho" = chưa có ai cầm
      X.ghepNgay = P.now.map(w => { const to = ganThu(w.f, w.u).to; return ten(w.f) + ">" + w.u + (to === w.u ? "" : "@" + (to || "kho")); }).join(", ");
      X.ghepTam = P.slams.map(s => ten(s.f) + "@" + (ganThu(s.f, "").to || "?")).join(", ");
      X.giuManh = (P.giu || []).map(x => x.c + ">" + ten(x.w.f) + "(" + x.w.u + ")").join(", ");
      const nh = {};
      doChoAi(P).forEach(x => { const k = x.to || "kho"; (nh[k] = nh[k] || []).push(ten(x.f) + (x.hoCho ? "(hộ " + x.hoCho + ")" : "")); });
      X.ganDo = Object.entries(nh).map(([u, l]) => u + ": " + l.join(" + ")).join(" | ");
      const lo = typeof lapO === "function" ? lapO() : { trong: [], ds: [] };
      X.muaTam = lo.ds.join(",");
      const nd = N.find(q => q.b === sel && q.row === STG);
      X.thieuT = nd && typeof subsOf === "function" ? subsOf(nd).trong.join(",") : "";
    } else if (typeof doiTam === "function") {
      const d = doiTam();
      if (d && typeof doTamList === "function") {
        const D = doTamList(d);
        X.doTam = [D.ghep.map(x => "ghép " + ten(x.f) + (x.chu ? ">" + x.chu : "") + "@" + (x.to || "?")).join(", "), (D.giu || []).map(x => "giữ " + x.c + ">" + ten(x.w.f) + "(" + x.w.u + ")").join(", ")].filter(Boolean).join(" | ");
      }
      if (d && d.mo) X.moBai = BR[d.mo.b][0].split(" (")[0] + ": " + d.mo.ds.join(",") + (d.mo.ra.length ? " | ra sân: " + d.mo.ra.join(",") : "");
      // điểm từng bài (✓ = khớp điều kiện mở bài): biết vì sao tool nghiêng / chưa chốt
      if (typeof wtpEval === "function") X.diemBai = Object.keys(BR).map(wtpEval).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 4)
        .map(x => BR[x.b][0].split(" ")[0] + " " + (Math.round(x.score * 10) / 10) + (x.ready ? "✓" : "")).join(" · ");
    }
    if (typeof getWantedUnits === "function") X.muon = getWantedUnits().slice(0, 20).join(",");
  } catch (_) {}
  return {
    ...X, sao: Object.keys(HAVE).filter(u => HAVE[u] >= 2).sort().map(u => u + ":" + HAVE[u]).join(","),
    thieu, shopRa, tam, dungTam, ban, gom, nhat: { ...(EARLY.g || {}) }, dung1: { ...(EARLY.x || {}) },
    nen, toc: { ...(EARLY.t || {}) },
    nhanh: sel === "all" ? "" : BR[sel][0], cap: ROWS[STG] ? ROWS[STG].l : "", goiy, loi_mo: EARLY.lk || "",
    tuong: Object.keys(HAVE).sort(), manh: { ...EARLY.c }, ghep: Object.keys(IH).sort(), xong: Object.keys(DONE).sort(), doCo: { ...BUILT }
  };
};
const diffArr = (a, b) => [b.filter(x => !a.includes(x)), a.filter(x => !b.includes(x))];

function logState() {
  const S = snapLog();
  if (!LAST_LOG) {
    LAST_LOG = S;
    sendLog({ gio: new Date().toLocaleString("sv-SE"), mo_tool: true, phien_ban: COMP_VER, bai: Object.keys(BR), nhanh: S.nhanh, cap: S.cap });
    return;
  }
  if (JSON.stringify(S) === JSON.stringify(LAST_LOG)) return;
  const e = { gio: new Date().toLocaleString("sv-SE"), nhanh: S.nhanh };
  if (S.nhanh !== LAST_LOG.nhanh) e.doi_nhanh = LAST_LOG.nhanh + " -> " + S.nhanh;
  e.phien_ban = COMP_VER;
  if (typeof vangHienTai === "function") { const g = vangHienTai(), h = mauHienTai(); if (g >= 0) e.vang = g; if (h) e.mau = h; }
  if (typeof capHienTai === "function") { const c = capHienTai(), v = vongHienTai(); if (c) e.cap_quet = c; if (v) e.vong = v[0] + "-" + v[1]; }
  if (S.cap !== LAST_LOG.cap) e.doi_cap = LAST_LOG.cap + " -> " + S.cap;
  if (S.goiy !== LAST_LOG.goiy) e.goi_y_chot = S.goiy || "(chưa đủ dữ kiện)";
  if (S.loi_mo !== LAST_LOG.loi_mo) e.loi_mo_bai = S.loi_mo;
  if (JSON.stringify(S.toc) !== JSON.stringify(LAST_LOG.toc)) e.toc = S.toc;
  if (S.nen !== LAST_LOG.nen) e.nen_di = S.nen;
  if (S.thieu !== LAST_LOG.thieu) e.thieu_du_kien = S.thieu || "(đủ)";
  if (S.tam !== LAST_LOG.tam) e.doi_tam = S.tam || "(hết: đã chốt / đã chọn bài)";
  if (S.dungTam !== LAST_LOG.dungTam) e.dung_tam = S.dungTam || "(không ai)";      // "Taric>Viego" = Taric đứng tạm ô của Viego
  if (S.ban !== LAST_LOG.ban) e.khuyen_ban = S.ban || "(không ai)";               // tướng tool đang bảo bán (bán dần); từ 19/12 có cả lúc chưa chốt (hàng 💰)
  if (S.gom !== LAST_LOG.gom) e.gom_top1 = S.gom || "(thôi gom)";                 // mảnh bài 🎲: "mua: …" = đang khoanh MUA GIỮ, "giữ: …" = đang cầm, không bảo bán
  // --- tool đang bảo gì (thêm 19/12/2026, xem README mục F) ---
  const doi = (k, ten, rong) => { if (S[k] !== LAST_LOG[k]) e[ten] = S[k] || rong; };
  doi("ghepNgay", "ghep_ngay", "(không)");      // món tool bảo GHÉP NGAY: "món>chủ@người cầm hộ"
  doi("ghepTam", "ghep_tam", "(không)");        // món ghép tạm giữ máu (chỉ từ mảnh rảnh): "món@người cầm"
  doi("giuManh", "giu_manh", "(không)");        // mảnh đang GIỮ cho đồ chủ lực / đỡ đòn chính: "mảnh>món(chủ)"
  doi("ganDo", "gan_do", "(không có đồ)");      // đồ đang có gắn cho ai: "tướng: món + món | kho: …"
  doi("muaTam", "mua_tam", "(không)");          // đã chốt, sân còn ô trống: con tool bảo mua tạm
  doi("thieuT", "o_trong", "(đủ người)");       // ô của cấp đang chơi chưa có ai đứng (kể cả đứng tạm)
  doi("muon", "muon_mua", "(không)");           // TOÀN BỘ tướng tool đang muốn khoanh (dòng "khoanh" của máy quét chỉ có con đang ở shop)
  doi("diemBai", "diem_bai", "(đã chốt)");      // chưa chốt: điểm 4 bài đứng đầu, ✓ = khớp điều kiện mở bài
  doi("doTam", "do_tam", "(không)");            // chưa chốt: món bảo ghép / mảnh bảo giữ
  doi("moBai", "mo_bai", "(không)");            // chưa chốt: tướng mở bài của bài đang nghiêng đang được khoanh / cho ra sân
  doi("sao", "sao", "(không ai 2★)");           // tướng đã 2★ / 3★
  if (JSON.stringify(S.doCo) !== JSON.stringify(LAST_LOG.doCo)) e.do_co = S.doCo;      // số món hoàn chỉnh đang có
  if (JSON.stringify(S.nhat) !== JSON.stringify(LAST_LOG.nhat)) e.do_nhat = S.nhat;
  if (JSON.stringify(S.dung1) !== JSON.stringify(LAST_LOG.dung1)) e.do_dung_1_lan = S.dung1;
  if (S.nen !== LAST_LOG.nen || S.goiy !== LAST_LOG.goiy) { if (S.shopRa) e.shop_hay_ra = S.shopRa; }
  const [t1, t0] = diffArr(LAST_LOG.tuong, S.tuong);
  if (t1.length) e.them_tuong = t1;
  if (t0.length) e.bo_tuong = t0;
  if (JSON.stringify(S.manh) !== JSON.stringify(LAST_LOG.manh)) e.manh = S.manh;
  const [g1, g0] = diffArr(LAST_LOG.ghep, S.ghep);
  if (g1.length) e.da_ghep = g1.map(k => k.replace(/\|da_/, " | "));      // "@Kayn | x" = món x đang nằm trên Kayn (cầm hộ / ghép tạm)
  if (g0.length) e.bo_ghep = g0.map(k => k.replace(/\|da_/, " | "));
  const [x1, x0] = diffArr(LAST_LOG.xong, S.xong);
  if (x1.length) e.xong = x1;
  if (x0.length) e.bo_xong = x0;
  if (!S.tuong.length && LAST_LOG.tuong.length > 2) e.van_moi = true;
  LAST_LOG = S;

  try {
    const L = loadJSON("tftLog", []);
    L.push(e);
    saveJSON("tftLog", L.slice(-3000));
  } catch (_) {}
  sendLog(e);
}

// Gửi 1 dòng nhật ký sang chup.py (ghi vào anh/<trận>/html_log.jsonl) + lưu dự phòng trong trình duyệt
function sendLog(e) {
  if (NOLIVE) { (window.TEST_LOG = window.TEST_LOG || []).push(e); return; }
  try {
    fetch(LIVE_URL + "/log", { method: "POST", mode: "no-cors", body: JSON.stringify(e) }).catch(() => {});
  } catch (_) {}
}

// Ghi lại lỗi JS của tool để sửa về sau
addEventListener("error", ev => {
  const e = { gio: new Date().toLocaleString("sv-SE"), phien_ban: typeof COMP_VER !== "undefined" ? COMP_VER : "", loi_tool: String(ev.message || ev), file: (ev.filename || "").split("/").pop() + ":" + (ev.lineno || 0) };
  try { const L = loadJSON("tftLog", []); L.push(e); saveJSON("tftLog", L.slice(-3000)); } catch (_) {}
  sendLog(e);
});

function recPills(slug) {
  const rem = { ...EARLY.c };
  return REC[slug].map(c => {
    const has = (rem[c] || 0) > 0;
    if (has) rem[c]--;
    return `<i class="${has ? "hv" : "ms"}">${cIcon(c)}</i>`;
  }).join("+");
}

// ===== Chế độ Tân thủ (hướng dẫn từng bước) ↔ Cao thủ (máy tính xác suất roll & bể tướng) =====
let CHE_DO = "moi";
try { CHE_DO = localStorage.getItem("tftCheDo") === "pro" ? "pro" : "moi"; } catch (_) {}
const PRO_CALC = { g: 4, tranh: 0, can: 1 };
const POOL_SZ = { 1: 30, 2: 25, 3: 18, 4: 10, 5: 9 };
const TIER_CNT = (() => {
  const c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  Object.entries(COST).forEach(([u, g]) => { const k = g >= 5 ? 5 : g; if (c[k] !== undefined && !(typeof MO_TUONG !== "undefined" && MO_TUONG[u])) c[k]++; });
  return c;
})();
function capNhatNutMode() {
  const b = document.getElementById("bMode");
  if (!b) return;
  b.textContent = CHE_DO === "pro" ? "⚔ Cao thủ" : "🎓 Tân thủ";
  b.setAttribute("aria-pressed", CHE_DO === "pro");
}
(function () {
  const b = document.getElementById("bMode");
  if (!b) return;
  capNhatNutMode();
  b.onclick = () => {
    CHE_DO = CHE_DO === "pro" ? "moi" : "pro";
    try { localStorage.setItem("tftCheDo", CHE_DO); } catch (_) {}
    capNhatNutMode();
    renderTrk();
    if (typeof HTAB !== "undefined") { HTAB = null; if (typeof DR !== "undefined" && DR === "help") openDr("help"); }
  };
})();

function huongDanBuocHtml(P) {
  if (CHE_DO !== "moi") return "";
  const g = typeof vangHienTai === "function" ? vangHienTai() : -1;
  const hp = typeof mauHienTai === "function" ? mauHienTai() : 0;
  const v = typeof vongHienTai === "function" ? vongHienTai() : null;
  const streak = typeof LIVE_STATE !== "undefined" ? (LIVE_STATE.streak || 0) : 0;
  const cap = (typeof capHienTai === "function" && capHienTai()) || [3, 4, 5, 6, 7, 8, 9, 10][STG] || 3;
  const laQuai = v && (v[0] === 1 || v[1] === 7);
  const laCho = v && v[0] >= 2 && v[1] === 4;
  const laLoi = v && ((v[0] === 2 && v[1] === 1) || (v[0] === 3 && v[1] === 2) || (v[0] === 4 && v[1] === 2));
  const buoc = [];
  if (laQuai) {
    buoc.push(`<b>👾 Vòng Quái (${v[0]}-${v[1]}):</b> Không cần bấm Mua XP hay Đổi lại! Hãy dọn ghế chờ chạm mốc lãi (10/20/30/40/50v) và chuẩn bị nhặt mảnh đồ mới.`);
  } else if (laCho) {
    buoc.push(`<b>🛒 Vòng Đi Chợ (${v[0]}-${v[1]}):</b> Ưu tiên lấy <b>mảnh đồ</b> theo mục Đi chợ bên dưới trước; cùng mảnh mới ưu tiên tướng đắt hoặc tướng của bài.`);
  } else if (hp && hp <= 40) {
    buoc.push(`<b>❤ Máu còn ${hp} (nguy hiểm):</b> Thôi giữ 50v! Bấm Đổi lại nâng tướng lên 2★ và ghép hết đồ ngay để giữ Top 4.`);
  } else if (streak >= 4) {
    buoc.push(`<b>🔥 Đang chuỗi thắng ${streak}:</b> Giữ đội hình mạnh nhất (có thể ghép đồ / đẩy cấp giữ chuỗi) để ăn thêm +3v thưởng mỗi vòng!`);
  } else if (streak <= -3 && hp > 45) {
    buoc.push(`<b>❄ Đang chuỗi thua ${Math.abs(streak)}:</b> Đừng vội xả tiền lung tung — giữ mốc 50v và chờ mốc lên cấp (3-2 hoặc 4-2) xoay đội một thể.`);
  } else if (g >= 0 && g < 50 && g % 10 >= 8) {
    const moc = (Math.floor(g / 10) + 1) * 10;
    buoc.push(`<b>🪙 Đang ${g}v:</b> Bán 1–2 con không dùng để chạm <b>${moc}v</b> lấy thêm +1v lãi cuối vòng!`);
  } else if (STG <= 3) {
    buoc.push(`<b>💰 Tích vàng (50v):</b> Không bấm Đổi lại, chỉ mua tướng shop tự ra và giữ mốc 10→50v để ăn tối đa +5v lãi/vòng.`);
  } else if (STG === 5) {
    buoc.push(`<b>🎲 Cấp 8 xả tiền:</b> Bấm Đổi lại tìm Chủ lực 2★ + Tank chính 2★, đủ rồi dừng để tích tiền lên Cấp 9.`);
  } else {
    buoc.push(`<b>⬆ Nhịp trận (Cấp ${cap}):</b> Theo khung khoanh trên nút Mua XP / Đổi lại trong game để lên cấp và roll đúng lúc.`);
  }
  if (laLoi) buoc.push(`<b>💎 Vòng Chọn Lõi (${v[0]}-${v[1]}):</b> Làm theo khung xanh <b>★ CHỌN</b> trên màn hình game, chọn xong bấm ảnh lõi để tool nhớ.`);
  if (sel === "all") {
    buoc.push(`<b>🛡 Giữ máu &amp; Chốt bài:</b> Đặt Đỡ đòn hàng 1, Đánh xa hàng 4. Gom 3 con giống nhau tự lên 2★. Khi hộp "Bắt đầu trận" báo đủ dữ kiện thì bấm <b>CHỐT BÀI</b>.`);
  } else {
    const altD = typeof altDang === "function" ? altDang(sel, STG) : null;
    if (altD && altD.rieng) buoc.push(`<b>🛡 Đang dùng ${esc(altD.nhan || "Dự phòng")}:</b> Chưa ra tướng đắt ở Cấp ${cap} thì cứ đánh đội dự phòng giữ máu, đừng xả tiền roll sớm.`);
    else buoc.push(`<b>♟ Xếp bàn:</b> Xếp đúng vị trí bàn cờ bên phải (rê chuột lên từng tướng để xem chiêu). Ô ghi <b>tạm</b> = tướng bạn đang có đứng tạm.`);
  }
  if (P && P.now && P.now.length) {
    buoc.push(`<b>⚔ Ghép đồ ngay:</b> Đủ mảnh ghép <b>${esc(P.now[0].v)}</b>! Chưa có ${esc(P.now[0].u)} thì cho người cầm hộ mang trước — sau bán đi đồ tự rớt lại kho.`);
  } else if (sel !== "all") {
    buoc.push(`<b>🧩 Trang bị:</b> Mảnh có dấu ✋ là đang giữ cho đồ Chủ lực / Tank chính, đừng ghép bừa. Nhấn vào <b>? Hướng dẫn</b> để xem luật A→Z &amp; từ điển.`);
  }
  return `<div class="gdmoi"><b>🎓 Hướng dẫn từng bước (Cấp ${cap}${v ? ` · ${v[0]}-${v[1]}` : ""})</b><ol>${buoc.map(x => `<li>${x}</li>`).join("")}</ol></div>`;
}

// Xác suất nhị thức trúng ít nhất `k` bản trong `N` ô shop với xác suất mỗi ô `p`
function binomAtLeast(N, k, p) {
  if (k <= 0) return 1;
  if (p <= 0 || N < k) return 0;
  if (p >= 1) return 1;
  let miss = 0, c = 1;
  for (let i = 0; i < k; i++) {
    if (i > 0) c = c * (N - i + 1) / i;
    miss += c * Math.pow(p, i) * Math.pow(1 - p, N - i);
  }
  return Math.max(0, Math.min(1, 1 - miss));
}

function proCalcHtml() {
  if (CHE_DO !== "pro" || typeof SHOP_ODDS === "undefined") return "";
  const cap = (typeof capHienTai === "function" && capHienTai()) || [3, 4, 5, 6, 7, 8, 9, 10][STG] || 8;
  const row = Math.max(0, Math.min(7, cap - 3));
  const od = SHOP_ODDS[row] || SHOP_ODDS[5];
  const g = PRO_CALC.g, can = PRO_CALC.can || 1, pTier = (od[g - 1] || 0) / 100;
  const maxPool = POOL_SZ[g] || 10, soTuong = Math.max(8, TIER_CNT[g] || 12);
  const conLai = Math.max(0, maxPool - PRO_CALC.tranh);
  const tongBe = Math.max(1, soTuong * maxPool - PRO_CALC.tranh);
  const pSlot = pTier * (conLai / tongBe);
  const pRoll = 1 - Math.pow(1 - pSlot, 5);
  const avgGold = pSlot > 0.0001 ? Math.round((2 * can) / (5 * pSlot)) : 0;
  const vang = typeof vangHienTai === "function" && vangHienTai() >= 2 ? vangHienTai() : 40;
  const nRoll = Math.floor(vang / 2);
  const pVang1 = pRoll > 0 ? Math.round((1 - Math.pow(1 - pRoll, nRoll)) * 100) : 0;
  const pVangK = conLai >= can ? Math.round(binomAtLeast(nRoll * 5, can, pSlot) * 100) : 0;
  const canh = conLai < can
    ? `<div class="pc-w">🚫 Bể chỉ còn ${conLai}/${maxPool} bản — KHÔNG đủ để roll ${can} bản!</div>`
    : conLai <= Math.ceil(maxPool * 0.4)
      ? `<div class="pc-w">⚠ Bể chỉ còn ${conLai}/${maxPool} bản — bị tranh nặng, cân nhắc lên cấp hoặc xoay bài!</div>`
      : "";
  return `<div class="probox"><div class="pro-h"><b>⚡ Cao thủ · Xác suất Roll (Cấp ${cap})</b><span class="pro-o">${od.map((p, j) => `<i style="--k:${KC[j + 1]}" class="${j + 1 === g ? "on" : ""}">${j + 1}v ${p}%</i>`).join("")}</span></div>
    <div class="pro-r"><span>Tìm bậc:</span>${[1, 2, 3, 4, 5].map(v => `<button type="button" data-pcg="${v}" aria-pressed="${g === v}">${v}v</button>`).join("")}
      <span style="margin-left:5px">Cần:</span>${[1, 2, 3].map(k => `<button type="button" data-pck="${k}" aria-pressed="${can === k}">${k} bản</button>`).join("")}
      <span style="margin-left:5px">Bị tranh:</span>${[0, 2, 4, 6].map(t => `<button type="button" data-pct="${t}" aria-pressed="${PRO_CALC.tranh === t}">${t}</button>`).join("")}</div>
    <div class="pro-s"><span>Bể còn: <b>${conLai}/${maxPool}</b></span><span>1 lượt roll: <b>${(pRoll * 100).toFixed(1)}%</b></span><span>TB ${can} bản: <b>${avgGold && conLai >= can ? "~" + avgGold + "v" : "0%"}</b></span><span>Roll ${vang}v (${nRoll} lượt): <b>${can === 1 ? pVang1 + "%" : `≥1: ${pVang1}% · đủ ${can}: ${pVangK}%`}</b></span></div>${canh}</div>`;
}

function renderTrk() {
  if (!trk) return;
  try { logState(); } catch (_) {}
  const sc = trk.scrollTop;
  const top = document.querySelector(".bar").offsetHeight + 8;
  trk.style.top = top + "px";
  trk.style.maxHeight = (innerHeight - top - 10) + "px";
  trk.className = (TRK.open ? "" : "min ") + "s" + TRK.side;
  document.getElementById("bTrk").setAttribute("aria-pressed", TRK.open);

  const head = `<div class="th"><b>Bảng theo dõi</b>${sel !== "all" ? `<span style="color:${BR[sel][1]};font-weight:700">${esc(BR[sel][0])}</span>` : ""}<span class="gap"></span><button type="button" data-t="side" title="Đổi sang bên kia">⇄</button><button type="button" data-t="open">${TRK.open ? "Thu gọn" : "Mở"}</button></div>`;
  if (!TRK.open) { trk.innerHTML = head; return; }

  if (sel === "all") {
    const pickBtns = Object.entries(BR).map(([k, v]) =>
      `<button type="button" data-go="${k}" style="border-color:${v[1]};color:${v[1]}"><b>${esc(v[0])}</b><small>${esc(v[3])} · ${esc(v[2])}</small></button>`
    ).join("");
    // Chưa chốt: việc quan trọng nhất là giữ máu → bàn cờ giữ máu + mua ai trước đứng ĐẦU bảng
    const c0 = typeof chot === "function" ? chot() : null;
    const tam = !c0 && typeof doiTamHtml === "function" ? (typeof santopGomHtml === "function" ? santopGomHtml() : "") + doiTamHtml() + doTamHtml(doiTam()) : "";
    const di = c0 ? `<button type="button" class="gob chotn" style="--c:${BR[c0.b][1]}" data-go="${c0.b}"><b>✓ CHỐT ${esc(BR[c0.b][0])}</b></button>` : "";
    trk.innerHTML = head + huongDanBuocHtml(null) + proCalcHtml() + di + (typeof diChoHtml === "function" && choSapToi() ? diChoHtml(null) : "") + tam + `<details data-dk="bp"${TRK.bp !== false && !tam ? " open" : TRK.bp ? " open" : ""}><summary>Chọn bài</summary><div class="bpick">${pickBtns}</div></details>`;
    trk.scrollTop = sc;
    return;
  }

  const us = trkUnits(sel);
  const P = trkPlan();
  const actTasks = activeUnlockTasks(sel, STG);

  const rec = typeof chot === "function" ? chot() : null;
  // Từ Cấp 6 đã chốt & đầu tư bài → không khuyên đổi (bị tranh / roll hụt thì dùng ô "Bấm xoay bài").
  // Trước đó: chỉ khuyên khi bài kia hơn hẳn (≥ 2 điểm) — trận 13/12: Cấp 8 Jhin 2★ + Thresh 2★ vẫn bị bảo đổi Smeech
  // vì shop cả trận ra nhiều tướng 1–2 vàng của Smeech.
  const hon = rec && rec.b !== sel && typeof wtpEval === "function" ? (wtpEval(rec.b) || { score: 0 }).score - (wtpEval(sel) || { score: 0 }).score : 0;
  const recBox = rec && rec.b !== sel && STG <= 2 && (EARLY.lk === rec.b || hon >= 2)
    ? `<div class="recb" style="--c:${BR[rec.b][1]}"><div><b>💡 Nên đổi sang ${esc(BR[rec.b][0])}</b><small>${esc(rec.why)}</small></div><button type="button" data-go="${rec.b}">Đổi ngay ▶</button></div>`
    : "";

  const { extra, tamMap, xa, dp: dpThua } = tuongThua(sel, actTasks);
  const sellBox = extra.length
    ? `<div class="sellb"><b>${STG <= 2 ? "Xoay từ đội tạm: bán DẦN tướng thừa (có tướng của bài thay vào mới bán)" : "Bán tướng thừa (tích 50v)"}</b><div class="sb-l">${extra.map(x => `<button type="button" data-sell="${esc(x)}"${xa.has(x) ? ' class="xa"' : ""} title="${xa.has(x) ? (dpThua.has(x) ? `${esc(x)}: ô của nó đã có con khác đứng và sân đã đủ người, mới 1★ → bán lấy vàng. ` : `${esc(x)}: bài có dùng nhưng còn xa, mới 1★ → bán lấy vàng, tới gần mua lại. `) : ""}Bấm sau khi đã bán ${esc(x)} trong game">${pic(x)}<span>${esc(x)}</span><i>Đã bán ✕</i></button>`).join("")}</div></div>`
    : "";

  const pivList = (STG === 4 || STG === 5) ? (PIVOT[sel] || []) : [];
  const pivBox = pivList.length
    ? `<div class="pivb"><b>Bị tranh / Roll hụt ${esc(CARRY[sel])}? Bấm xoay bài:</b><div class="pv-l">${pivList.map(([nb, nu, why]) => `<button type="button" data-piv="${esc(nb + "|" + nu)}">${pic(nu)}<span><strong>Ra ${esc(nu)} → ${esc(BR[nb][0])}</strong><small>${esc(why)}</small></span><i>Xoay ▶</i></button>`).join("")}</div></div>`
    : "";

  // Gắn cho ai: hỏi ganThu() (items.js) = đúng tướng mà mục "Đồ → gắn cho ai" và bàn cờ sẽ vẽ sau khi bấm "Đã ghép"
  const gj = P.now.map(w => {
    const g = ganThu(w.f, w.u), to = g.to;
    const loi = to === w.u ? `gắn cho ${w.u}` : to ? `gắn TẠM cho ${to} (cầm hộ ${w.u}${HAVE[w.u] ? ", " + w.u + " đang không đứng trên bàn" : ", chưa có " + w.u})` : `chưa có tướng nào còn ô trống: để kho, chờ ${w.u}`;
    return `<div class="gj"${tipA(`Ghép ${w.v} → ${loi}`)}>${cIcon(REC[w.f][0])}+${cIcon(REC[w.f][1])}<span class="ar">→</span>${itIc(w.f)}<span class="ar">→</span>${to ? `<span class="cai-i${to === w.u ? "" : " ho"}">${faceIc(to)}${to === w.u ? "" : `<i class="cai-h">${faceIc(w.u)}</i>`}</span>` : "<b>📦</b>"}<button type="button" class="go2" data-built="${esc(w.u + "|" + w.f)}" data-to="${esc(to || "")}">✓ Đã ghép</button></div>`;
  }).join("");
  const slm = P.slams.map(s => {
    const h = ganThu(s.f, "").to;
    const who = h || (s.rl === "f" ? "tướng hàng đầu" : "tướng sát thương");
    return `<div class="gj slam"${tipA(`Ghép tạm ${s.v} giữ máu → ${who} (${s.why}). Chỉ dùng mảnh KHÔNG phải giữ cho đồ của chủ lực / đỡ đòn chính.`)}>${cIcon(REC[s.f][0])}+${cIcon(REC[s.f][1])}<span class="ar">→</span>${itIc(s.f)}${h ? `<span class="ar">→</span>${faceIc(h)}` : ""}<button type="button" class="go2" data-slam="${esc(s.f)}" data-to="${esc(h || "")}">✓ Đã ghép</button></div>`;
  }).join("");

  const warn = P.leftCnt >= 4 && !P.now.length && P.slams.length ? `<div class="warn">Đang ôm ${P.leftCnt} mảnh rảnh — ghép 1 món giữ máu ngay!</div>` : "";
  const nxList = P.next.some(w => w.lv === 0) ? P.next.filter(w => w.lv === 0) : P.next;
  const nx = nxList.slice(0, 3).map(w =>
    `<div class="gj need"${tipA(`${w.v} cho ${w.u} = ${REC[w.f] ? REC[w.f].join(" + ") : ""}. Bấm "Có rồi" nếu đã nhặt được món hoàn chỉnh.`)}>${itIc(w.f)}${faceIc(w.u)}<em class="rc">= ${recPills(w.f)}</em><button type="button" class="go2" data-hasit="${esc(w.u + "|" + w.f)}">Có rồi</button></div>`
  ).join("");

  const hasBurn = soDo("da_sunfirecape") > 0 || soDo("da_morellonomicon") > 0;
  const isAd = GRP[sel] === "ad";
  const hasShred = soDo(isAd ? "da_lastwhisper" : "da_voidstaff") > 0;
  // Chỉ nhắc món mà bài này thật sự có trong đồ chuẩn (vd Neeko không dùng Trượng Hư Vô → không nhắc)
  const compItems = new Set(trkWant(sel).map(w => w.f));
  const needBurn = compItems.has("da_sunfirecape") || compItems.has("da_morellonomicon");
  const needShred = compItems.has(isAd ? "da_lastwhisper" : "da_voidstaff");
  const chk = `<div class="chk">${needBurn ? `<span class="${hasBurn ? "ok" : ""}">${hasBurn ? "✓ Đủ Đốt máu" : "○ Thiếu Đốt máu"}</span>` : ""}${needShred ? `<span class="${hasShred ? "ok" : ""}">${hasShred ? "✓ Đủ Xuyên" : "○ Thiếu " + (isAd ? "Cung Xanh" : "Trượng Hư Vô")}</span>` : ""}</div>`;

  const comps = CMP.filter(([n]) => n !== "Xẻng").map(([n]) => {
    const v = EARLY.c[n] || 0;
    return `<div class="cc${v ? " on" : ""}"><button type="button" class="ci" data-cp="${esc(n)}" data-d="1" title="Thêm ${esc(n)}">${cIcon(n)}</button>${v ? `<b>${v}</b><button type="button" class="cm" data-cp="${esc(n)}" data-d="-1" title="Bớt ${esc(n)}">−</button>` : ""}</div>`;
  }).join("");
  const allIt = P.allWant.map(w => {
    const k = w.k || (w.u + "|" + w.f), ok = P.doneSet.has(k);
    return `<label class="ti${ok ? " ok" : ""}"${tipA(`${w.v} cho ${w.u}${ok ? " (đã có)" : ""}`)}><input type="checkbox" data-ih="${esc(w.u + "|" + w.f)}"${ok ? " checked" : ""}>${pic(w.u)}${itIc(w.f)}</label>`;
  }).join("");

  const craftBox = (warn || gj || slm) ? `<h4>Ghép đồ ngay</h4>${warn}${gj || slm}` : "";
  const tamBox = tamMap.size
    ? `<div class="tamb"><b>Đang đứng tạm: GIỮ, chưa bán</b>${[...tamMap].map(([u, t]) => `<div>${pic(t)}<span><b>${esc(t)}</b> đứng ô của <b>${esc(u)}</b>: mua được ${esc(u)} thì đổi vào rồi mới bán ${esc(t)}</span></div>`).join("")}</div>`
    : "";
  // 13/12: việc cần làm (ghép ngay · gắn cho ai · giữ lại) đứng TRƯỚC bảng nhập đồ để mở ra là thấy, đỡ phải cuộn
  const cho = typeof diChoHtml === "function" ? diChoHtml(P) : "", sapCho = cho && choSapToi();     // sắp / đang đi chợ: đưa lên đầu bảng
  trk.innerHTML = head + huongDanBuocHtml(P) + proCalcHtml() + `<div class="tc"><div class="tc1">` + (sapCho ? cho : "") + recBox + (typeof santopCanhBaoHtml === "function" ? santopCanhBaoHtml() : "") + (typeof santopHtml === "function" ? santopHtml(true) : "") + (typeof santopGomHtml === "function" ? santopGomHtml() : "") + tamBox + sellBox + pivBox
    + (typeof lapOHtml === "function" ? lapOHtml() : "") + craftBox + choAiHtml(P) + (typeof quaFanHtml === "function" ? quaFanHtml(P) : "") + giuHtml(P) + (sapCho ? "" : cho) + chk
    + (nx ? `<h4>Đồ cần ghép tiếp</h4>${nx}` : P.want.length ? "" : `<div class="sm" style="margin-top:6px">✓ Đủ hết đồ chính!</div>`)
    + `<h4>Tướng trong bài <span style="text-transform:none">(${us.filter(x => HAVE[x]).length}/${us.length} · bấm lần 2 = 2★)</span></h4>`
    + timHtml("tu", "tìm tướng (cả ngoài bài)… rồi Enter")
    + `<div class="tg" data-timbox="tu">${us.map(x => {
      const st = HAVE[x] || 0;
      const tip = st >= 2 ? `${x} (đã ${st}★ — bấm để ${st === 2 && can3(x) ? "đánh dấu 3★" : "bỏ"})` : st === 1 ? `${x} (1★ — bấm đánh dấu 2★)` : `${x} (${COST[x]}v — bấm nếu đã có)`;
      return `<button type="button" class="tf${st ? " on" : ""}${st >= 2 ? " s2" : ""}" style="--k:${KC[COST[x]]}" data-cyc="${esc(x)}" data-ten="${esc(x)}" data-tt="u:${esc(x)}" title="${esc(tip)}"><img src="${face(x)}" alt="" ${FBI}><span>${esc(x)}</span>${st >= 2 ? `<b>${st}★</b>` : ""}</button>`;
    }).join("")}</div>`
    + ngoaiBaiHtml(us)
    + (shopRaIcons(12) ? `<h4${tipA("TFT Coach tự đếm số lần mỗi tướng hiện ở shop từ đầu trận. Hiện nhiều = sau này roll dễ ra. Viền màu = tướng mở bài của bài đó.")}>🔁 Shop hay ra</h4><div class="shr">${shopRaIcons(12)}</div>` : "")
    + `</div><div class="tc2">` + bangGhepHtml(P)
    + `<details${TRK.det ? " open" : ""}><summary>Toàn bộ đồ bài (thiếu ${P.want.length} món)</summary><div class="tig">${allIt}</div></details>`
    + `</div></div>`;
  trk.scrollTop = sc;
}

trk.addEventListener("click", e => {
  const tg = e.target.closest(".tog");
  if (tg && tg.dataset.tog) { cycleHave(tg.dataset.tog); refreshUI(); return; }
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.pcg) { PRO_CALC.g = +b.dataset.pcg; PRO_CALC.tranh = Math.min(PRO_CALC.tranh, (POOL_SZ[PRO_CALC.g] || 10) - 1); renderTrk(); return; }
  if (b.dataset.pck) { PRO_CALC.can = +b.dataset.pck; renderTrk(); return; }
  if (b.dataset.pct !== undefined) { PRO_CALC.tranh = +b.dataset.pct; renderTrk(); return; }
  if (b.dataset.agx != null) { (EARLY.ag || []).splice(+b.dataset.agx, 1); saveE(); refreshUI(); return; }
  if (b.dataset.agadd != null) { if (typeof augThem === "function") augThem(); return; }
  if (b.dataset.t === "open") { TRK.open = !TRK.open; saveT(); renderTrk(); return; }
  if (b.dataset.t === "side") { TRK.side = TRK.side === "l" ? "r" : "l"; saveT(); renderTrk(); return; }
  if (b.dataset.t === "seen") { TRK.seen = true; saveT(); renderTrk(); return; }
  if (b.dataset.go) { pick(b.dataset.go); return; }
  if (b.dataset.bantam) { syncHave(b.dataset.bantam, false); refreshUI(); return; }
  if (b.dataset.rslam) { const x = root.querySelector(`[data-rslam="${b.dataset.rslam}"]`); if (x) x.click(); return; }
  if (b.dataset.cyc) { cycleHave(b.dataset.cyc); refreshUI(); return; }
  if (b.dataset.sell) { syncHave(b.dataset.sell, false); refreshUI(); return; }
  if (b.dataset.piv) { const [nb, nu] = b.dataset.piv.split("|"); syncHave(nu, true); refreshUI(); pick(nb); return; }
  if (b.dataset.cp) {
    const n = b.dataset.cp;
    EARLY.c[n] = Math.max(0, (EARLY.c[n] || 0) + +b.dataset.d);
    if (!EARLY.c[n]) delete EARLY.c[n];
    saveE();
    refreshUI();
    return;
  }
  if (b.dataset.gc) {                             // bảng đồ: bấm 1 ô = có thêm món đó
    const f = b.dataset.gc, rc = RECALL[f], C = EARLY.c;
    const duoc = rc && (rc[0] === rc[1] ? (C[rc[0]] || 0) >= 2 : (C[rc[0]] || 0) > 0 && (C[rc[1]] || 0) > 0);
    if (duoc) {                                   // đủ 2 mảnh → vừa GHÉP: trừ mảnh (đồ chuẩn của ai: markDoneList tự chia theo ưu tiên)
      rc.forEach(c => { C[c] = Math.max(0, (C[c] || 0) - 1); if (!C[c]) delete C[c]; });
      EARLY.gh = EARLY.gh || {}; EARLY.gh[f] = (EARLY.gh[f] || 0) + 1;      // nhớ để bấm "−" thì trả lại 2 mảnh
    } else {                                      // không đủ mảnh → vừa NHẶT được món hoàn chỉnh (đồ chuẩn của ai thì đánh dấu người đó)
      EARLY.g = EARLY.g || {}; EARLY.g[f] = (EARLY.g[f] || 0) + 1;
    }
    BUILT[f] = (BUILT[f] || 0) + 1;
    saveE(); saveT(); refreshUI();
    return;
  }
  if (b.dataset.gcx) {                            // bảng đồ: bớt 1 món (bấm nhầm / đã bán)
    const f = b.dataset.gcx;
    if (!(BUILT[f] > 0)) return;
    BUILT[f]--; if (!BUILT[f]) delete BUILT[f];
    if ((EARLY.g || {})[f] > 0) { EARLY.g[f]--; if (!EARLY.g[f]) delete EARLY.g[f]; }
    else if ((EARLY.gh || {})[f] > 0) {           // món ghép từ bảng: trả lại 2 mảnh
      EARLY.gh[f]--; if (!EARLY.gh[f]) delete EARLY.gh[f];
      (RECALL[f] || []).forEach(c => { EARLY.c[c] = (EARLY.c[c] || 0) + 1; });
    }
    const ks = Object.keys(IH).filter(k => k.endsWith("|" + f) && k[0] !== "@");
    if (ks.length > (BUILT[f] || 0)) delete IH[ks.find(k => k.startsWith("Flex|")) || ks[ks.length - 1]];
    const vt = Object.keys(IH).filter(k => k.endsWith("|" + f) && k[0] === "@");      // chỗ đang cầm: không nhiều hơn số món đang có
    if (vt.length > (BUILT[f] || 0)) delete IH[vt[vt.length - 1]];
    saveE(); saveT(); refreshUI();
    return;
  }
  if (b.dataset.got || b.dataset.gotx) {          // đồ hoàn chỉnh nhặt được: thêm / bỏ
    const f = b.dataset.got || b.dataset.gotx, d = b.dataset.got ? 1 : -1;
    if (!EARLY.g) EARLY.g = {};
    if (d < 0 && !(EARLY.g[f] > 0)) return;
    EARLY.g[f] = (EARLY.g[f] || 0) + d;
    if (!EARLY.g[f]) delete EARLY.g[f];
    BUILT[f] = Math.max(0, (BUILT[f] || 0) + d);
    if (!BUILT[f]) delete BUILT[f];
    saveE(); saveT(); refreshUI();
    return;
  }
  if (b.dataset.xt) {                             // đồ dùng 1 lần đang có
    if (!EARLY.x) EARLY.x = {};
    const k = b.dataset.xt;
    if (+b.dataset.d === 0) return;               // bấm lại tên món đang có: không cộng thêm (dùng nút +)
    EARLY.x[k] = Math.max(0, (EARLY.x[k] || 0) + +b.dataset.d);
    if (!EARLY.x[k]) delete EARLY.x[k];
    saveE(); refreshUI();
    return;
  }
  if (b.dataset.hasit) {
    const k = b.dataset.hasit, f = k.split("|")[1];
    IH[k] = 1; BUILT[f] = (BUILT[f] || 0) + 1;
    saveT(); refreshUI();
    return;
  }
  if (b.dataset.built || b.dataset.slam) {
    const isSlam = !!b.dataset.slam;
    const f = isSlam ? b.dataset.slam : b.dataset.built.split("|")[1];
    const to = b.dataset.to || "", chu = isSlam ? "" : b.dataset.built.split("|")[0];
    if (!isSlam) IH[b.dataset.built] = 1;
    // món đang NẰM TRÊN tướng `to` (người cầm hộ / người cầm món ghép tạm): còn đứng trên bàn thì tool để yên ở đó
    if (to && to !== chu) IH[viTriKey(to, f)] = 1; else if (isSlam) IH["Flex|" + f] = 1;
    BUILT[f] = (BUILT[f] || 0) + 1;
    REC[f].forEach(c => { EARLY.c[c] = Math.max(0, (EARLY.c[c] || 0) - 1); if (!EARLY.c[c]) delete EARLY.c[c]; });
    saveE(); saveT(); refreshUI();
  }
});

trk.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.th) { syncHave(t.dataset.th, t.checked); refreshUI(); return; }
  if (t.dataset.ih) {
    const k = t.dataset.ih, f = k.split("|")[1];
    if (t.checked) { IH[k] = 1; BUILT[f] = (BUILT[f] || 0) + 1; }
    else { delete IH[k]; if (BUILT[f]) { BUILT[f]--; if (!BUILT[f]) delete BUILT[f]; } }
    saveT(); refreshUI();
  }
});

// (ngăn có data-mo do drawer.js nhớ; ngăn ô tìm kiếm tự mở (timmo) thì không nhớ)
trk.addEventListener("toggle", e => { const d = e.target; if (d.tagName === "DETAILS" && !d.dataset.mo && !d.dataset.timmo) { TRK[d.dataset.dk || "det"] = d.open; saveT(); } }, true);
document.getElementById("bTrk").onclick = () => { TRK.open = !TRK.open; saveT(); renderTrk(); };
addEventListener("resize", renderTrk);
renderTrk();

// Khởi động bố cục cây sau khi font sẵn sàng
function start() {
  layout();
  const freeW = innerWidth - (TRK.open ? 344 : 32);
  z = innerWidth < 700 ? 0.55 : Math.min(0.92, Math.max(0.62, freeW / 1220));
  const bks = Object.keys(BR);
  let k = bks.length === 1 ? bks[0] : "all";
  try {
    const saved = localStorage.getItem("tftBranch");
    if (saved && (saved === "all" || BR[saved])) k = saved;
  } catch (_) {}
  if (k !== "all" && BR[k]) { tx = 10; ty = TOP(); pick(k); }
  else if (!ALL) { centerRoot(); }
  else { tx = 10; ty = TOP(); apply(); }
  if (STG > 0 && !ALL && sel !== "all") {
    const r = rowY.find(x => x[2] === STG);
    if (r) { ty = TOP() - (r[0] + 10) * z; apply(); }
  }
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
else start();
