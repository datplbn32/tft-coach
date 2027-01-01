// ===== Bài người chơi TỰ CHẾ: đọc bài đã lưu rồi đổ vào đúng các bảng mà bài có sẵn đang dùng =====
// Người dùng dặn 22/12/2026: "tôi muốn tự chế bài... làm trang web để tôi tự chế vài bài theo format hiện tại".
// Nạp SAU data-*.js, unlock.js và TRƯỚC tree.js (các bảng tính sẵn lúc nạp trang đã thấy bài tự chế). Trang xếp bài: builder.js.
//
// 1 bài tự chế: { ma:"xa", ten, mau, carry, tank, carry2, tank2, tocChinh:[], cap:[8 ô cấp], doc:{tướng:[mã đồ ≤3]}, doc2:{tướng:[[...]]}, anT:{tướng:[Ấn]}, doNe:[], loi:[tên lõi], ghi }
//   cap[i] = { u:[[hàng, cột, "Tướng" hoặc "A / B", sao]], roll:0|1, ghi:"", dp?:{ u:[...], toc:[...] } }.
// Mã bài: "x" + 1 chữ thường (tree.js cần mã chỉ có chữ; GOI dò theo tiền tố nên phải đúng 2 chữ).
// Lưu ở localStorage "tftBaiTuChe" + file bai-tu-che.js (chup.py ghi, để điện thoại và máy tính cùng có). Bản mới hơn (luc) thắng.

const BAI_KEY = "tftBaiTuChe", BAI_MAX = 12;
const BAI_TC = {};                    // mã → bài tự chế (gốc người chơi nhập)
const UB_BAI = {};                    // mã → {tướng: đồ chuẩn} người chơi chọn, chỉ dùng khi đang tính cho bài đó
const MAU_BAI = ["#2563eb", "#16a34a", "#c026d3", "#ea580c", "#0891b2", "#ca8a04", "#e11d48", "#475569"];

// ----- 3 tướng bài có sẵn chưa dùng nên tool chưa có (giá, tộc: dữ liệu MetaTFT 19.2) -----
[["Alistar", 4, ["Country"], "f"], ["Sona", 7, ["Producer", "Collab"], "c"], ["Teemo", 5, ["Hyperpop", "Hype Man"], "c"]].forEach(([u, g, t, r]) => {
  if (!COST[u]) { COST[u] = g; UTR[u] = t; RL[u] = r; if (r === "f") UFRONT.add(u); }
});

// ----- Điều kiện mở khóa của MỌI tướng khóa (MetaTFT lookups 19.2) -----
const MO_TUONG = {
  Akali: { t: "12★ tướng K/DA khác nhau", dk: [{ sao: 12, toc: ["K/DA"] }] },
  Alistar: { t: "Từ Cấp 7: 1 Giáp Lưới gắn cho Thuật Sư hoặc Xạ Thủ", dk: [{ cap: 7 }, { dem: "1 Giáp Lưới", ic: "🛡", t: "Gắn 1 mảnh Giáp Lưới cho Thuật Sư hoặc Xạ Thủ (tướng đánh xa)" }] },
  Alune: { t: "Từ Cấp 7: 4 tướng Heartsteel hoặc Phi Thường khác nhau", dk: [{ cap: 7 }, { con: 4, toc: ["Heartsteel", "Prodigy"] }] },
  Aphelios: { t: "Alune hoặc Yone 2★", dk: [{ dem: "Alune / Yone 2★", ic: "⭐", t: "Có Alune 2★ hoặc Yone 2★" }] },
  Ashe: { t: "1 tướng Beach Pop mang 2 món", dk: [{ do: 2, toc: ["Beach Pop"] }] },
  "Baron Nashor": { ngay: 1, t: "Đủ 5 nhạc cụ Baron · Malzahar gây 60.000 sát thương", dk: [{ nhac: 5 }, { dem: "60.000", ic: "💥", t: "Malzahar mạnh nhất gây tổng 60.000 sát thương" }] },
  Evelynn: { t: "3 tướng K/DA hoặc Ngoại Đạo khác nhau", dk: [{ con: 3, toc: ["K/DA", "Renegade"] }] },
  Gwen: { ngay: 1, t: "Người hâm mộ Ionic Spark cổ vũ 250 lần (giữ tộc bật từ đầu trận)", dk: "gwio" },
  Janna: { ngay: 1, t: "Nhận 25 vàng lợi tức khi Xayah trên sân", dk: "jngf" },
  Jinx: { t: "Từ Cấp 7: 1 tướng Ionic Spark hoặc Hitmaker cầm 3 món", dk: [{ cap: 7 }, { do: 3, toc: ["Ionic Spark", "Hitmaker"] }] },
  Kayle: { t: "Từ Cấp 7: 4 tướng Pentakill hoặc Tốc Kích khác nhau", dk: [{ cap: 7 }, { con: 4, toc: ["Pentakill", "Swiftstriker"] }] },
  Kobuko: { t: "Ziggs 2★ cầm 1 món", dk: [{ do: 1, u: ["Ziggs"], s: 2 }] },
  "Lee Sin": { ngay: 1, t: "Trừ 40 máu người chơi khác khi Xayah trên sân", dk: "lsgf" },
  Lulu: { ngay: 1, t: "Tướng Hyperpop tung chiêu 10 lần khi tộc đang bật", dk: [{ con: 2, toc: ["Hyperpop"] }, { dem: "10 chiêu", ic: "✨", t: "Tướng Hyperpop tung chiêu 10 lần khi tộc đang bật" }] },
  Mordekaiser: { t: "9★ tướng Pentakill khác nhau", dk: [{ sao: 9, toc: ["Pentakill"] }] },
  Pyke: { t: "Từ Cấp 7: hết giao tranh còn ≥ 85 vàng", dk: [{ cap: 7 }, { vang: 85 }] },
  Rakan: { t: "Từ Cấp 8: thắng 4 liền hoặc thua 3 liền", dk: "rk" },
  Samira: { t: "1 tướng Cổ Điển, Ngoại Đạo hoặc Xạ Thuật Sư cầm 2 món", dk: [{ do: 2, toc: ["Classical", "Renegade", "Trickshot"] }] },
  Seraphine: { ngay: 1, t: "Đổi shop 4 lần trước vòng đi chợ giai đoạn 2", dk: [{ dem: "Đổi shop 4 lần", ic: "🔄", t: "Đổi shop 4 lần trước vòng đi chợ của giai đoạn 2" }] },
  Smeech: { t: "Từ Cấp 9: bật 9 tộc / hệ", dk: [{ cap: 9 }, { he: 9 }] },
  Sona: { t: "Từ Cấp 10: tướng Collab được truyền cảm hứng 20 lần", dk: [{ cap: 10 }, { dem: "20 cảm hứng", ic: "🎶", t: "Tướng Collab được truyền cảm hứng 20 lần khi đánh người chơi" }] },
  Taliyah: { t: "1 tướng mỗi mức giá 1–5v đứng ở ô Beach Pop", dk: [{ gia: 5 }] },
  Teemo: { ngay: 1, t: "Thu thập 900 Phấn Khích Hyperpop", dk: [{ con: 2, toc: ["Hyperpop"] }, { dem: "900 phấn khích", ic: "🎉", t: "Thu thập 900 Phấn Khích Hyperpop" }] },
  Thresh: { ngay: 1, t: "Địch bị tướng Cổ Điển Mê Hoặc tổng 275 giây (giữ 4 Cổ Điển từ sớm)", dk: "thjh" },
  Tibbers: { t: "Annie 2★ cầm 1 món", dk: "tbio" },
  Tristana: { t: "5 lần hạ gục khi Hyperpop đang bật", dk: [{ con: 2, toc: ["Hyperpop"] }, { dem: "5 hạ gục", ic: "⚔️", t: "Hạ gục 5 lần khi Hyperpop đang bật" }] },
  Vayne: { t: "Từ Cấp 7: 5★ tướng Rock hoặc Xạ Thuật Sư khác nhau", dk: [{ cap: 7 }, { sao: 5, toc: ["Rock", "Trickshot"] }] },
  Vladimir: { t: "Từ Cấp 8: 2 hàng đầu chỉ có 1 tướng", dk: [{ cap: 8 }, { mot: 1 }] },
  Wukong: { ngay: 1, t: "Cả đội gây 25.000 sát thương khi Xayah trên sân", dk: "wkgf" },
  Yasuo: { t: "Từ Cấp 7: 6★ tướng True Damage hoặc Đồ Tể khác nhau", dk: [{ cap: 7 }, { sao: 6, toc: ["True Damage", "Slayer"] }] },
  Zac: { t: "Từ Cấp 7: 5 tướng Beach Pop hoặc Dũng Sĩ khác nhau", dk: [{ cap: 7 }, { con: 5, toc: ["Beach Pop", "Juggernaut"] }] },
};
["Alistar", "Sona", "Teemo"].forEach(u => { if (!LHINT[u]) LHINT[u] = MO_TUONG[u].t; });

// ----- Làm sạch dữ liệu đọc vào (chữ người chơi gõ được chèn vào trang) -----
const chuSach = (s, n) => String(s == null ? "" : s).replace(/[<>"'&`\\\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const tenChinh = s => split(String(s || ""))[0] || "";
const tenPhu = s => split(String(s || ""))[1] || "";
const ghepCap = (a, b) => b && b !== a ? a + " / " + b : a;
// Ấn → tộc: { mã Ấn: tộc }. data-items.js nạp trước file này
const ANTOC = Object.fromEntries(Object.values(ITDB).filter(v => v[2] === "n").map(v => { const n = v[0].replace(/ Emblem$/, ""); return [v[1], Object.keys(TBP).find(t => t.toLowerCase() === n.toLowerCase())]; }).filter(v => v[1]));
const TOC_HOP = new Set(Object.keys(TBP));
// Ô tộc hệ bất kỳ trên bàn cờ: dạng "@<Tên tộc tiếng Anh>" (vd "@Bodyguard", "@Slayer") = đặt 1 tướng bất kỳ thuộc tộc đó
const laOToc = s => typeof s === "string" && s[0] === "@" && TOC_HOP.has(s.slice(1));
const tocCuaO = s => laOToc(s) ? s.slice(1) : "";
const tocTruoc = t => /Bodyguard|Juggernaut|Frontman|Slayer|Choreographer|Pentakill|Rock|Beach Pop|Heartsteel/.test(t);
const tenOHien = raw => laOToc(raw) ? "Bất kỳ " + (TVI0[tocCuaO(raw)] || tocCuaO(raw)) : raw;
function sachO(ds) {
  const co = new Set(), oDa = new Set(), u = [];
  (Array.isArray(ds) ? ds : []).forEach(q => {
    if (!Array.isArray(q)) return;
    const [r, c, raw, s] = q, k = r + "," + c;
    const sRaw = String(raw || "").trim();
    if (laOToc(sRaw)) {
      if (![0, 1, 2, 3].includes(r) || ![0, 1, 2, 3, 4, 5, 6].includes(c) || oDa.has(k)) return;
      oDa.add(k); u.push([r, c, sRaw, 1]); return;
    }
    const ps = [...new Set(split(sRaw).map(t => t.trim()))].filter(t => Object.hasOwn(COST, t)).slice(0, 2);
    if (![0, 1, 2, 3].includes(r) || ![0, 1, 2, 3, 4, 5, 6].includes(c) || !ps.length || co.has(ps[0]) || oDa.has(k)) return;
    co.add(ps[0]); oDa.add(k); u.push([r, c, ps.join(" / "), [1, 2, 3].includes(s) ? s : 1]);
  });
  return u;
}
const sachDp1 = d => {
  if (!d || typeof d !== "object") return null;
  const du = sachO(d.u), dt = [...new Set(Array.isArray(d.toc) ? d.toc : [])].filter(t => TOC_HOP.has(t)).slice(0, 4);
  const ten = chuSach(d.ten, 24);
  return (du.length || dt.length || ten) ? { ten, u: du, toc: dt } : null;
};
function sachBai(x) {
  if (!x || typeof x !== "object" || !/^x[a-z]$/.test(x.ma)) return null;
  const cap = Array.from({ length: 8 }, (_, i) => {
    const o = (Array.isArray(x.cap) && x.cap[i]) || {};
    const out = { u: sachO(o.u), roll: o.roll ? 1 : 0, ghi: chuSach(o.ghi, 160) };
    const rawDps = Array.isArray(o.dps) ? o.dps : (o.dp ? [o.dp] : []);
    const dps = rawDps.map(sachDp1).filter(Boolean).slice(0, 4);
    if (dps.length) out.dps = dps;
    return out;
  });
  // Đồ: cho phép cầm nhiều món GIỐNG NHAU (vd 2 Warmog, 2 Cuồng Đao); tối đa 3 món mỗi bộ
  const doc = {};
  Object.entries(x.doc || {}).forEach(([u, ds]) => {
    if (!Object.hasOwn(COST, u) || !Array.isArray(ds)) return;
    const l = ds.filter(f => Object.hasOwn(ITALL, f)).slice(0, 3);
    if (l.length) doc[u] = l;
  });
  // Các bộ đồ ưu tiên tiếp theo (Bộ 2, Bộ 3)
  const doc2 = {};
  Object.entries(x.doc2 || {}).forEach(([u, sets]) => {
    if (!Object.hasOwn(COST, u) || !Array.isArray(sets)) return;
    const l = sets.map(ds => Array.isArray(ds) ? ds.filter(f => Object.hasOwn(ITALL, f)).slice(0, 3) : []).filter(ds => ds.length).slice(0, 2);
    if (l.length) doc2[u] = l;
  });
  // Ấn: anT[tướng] = [mã Ấn]. Tướng có sẵn tộc đó thì không gắn được; đồ Bộ 1 + Ấn tối đa 3 ô
  const anT = {};
  Object.entries(x.anT || {}).forEach(([u, ds]) => {
    if (!Object.hasOwn(COST, u) || !Array.isArray(ds)) return;
    const l = [...new Set(ds)].filter(f => Object.hasOwn(ANTOC, f) && !(UTR[u] || []).includes(ANTOC[f])).slice(0, 3 - (doc[u] || []).length);
    if (l.length) anT[u] = l;
  });
  const tuong = u => (typeof u === "string" && Object.hasOwn(COST, u) ? u : "");
  const tocChinh = [...new Set(Array.isArray(x.tocChinh) ? x.tocChinh : [])].filter(t => TOC_HOP.has(t)).slice(0, 4);
  const doNe = [...new Set(Array.isArray(x.doNe) ? x.doNe : [])].filter(f => Object.hasOwn(ITALL, f)).slice(0, 15);
  return {
    ma: x.ma, ten: chuSach(x.ten, 40) || "Bài của tôi", mau: MAU_BAI.includes(x.mau) ? x.mau : MAU_BAI[0],
    carry: tuong(x.carry), tank: tuong(x.tank), carry2: tuong(x.carry2), tank2: tuong(x.tank2),
    kc: (Array.isArray(x.kc) ? x.kc : []).map(tuong).filter(Boolean), kt: (Array.isArray(x.kt) ? x.kt : []).map(tuong).filter(Boolean),
    tocChinh, cap, doc, doc2, anT, doNe,
    loi: [...new Set(Array.isArray(x.loi) ? x.loi : [])].filter(n => Object.hasOwn(AV, n) || AUG.some(a => a.n === n)).slice(0, 12),
    ghi: chuSach(x.ghi, 200),
  };
}
function docBai() {
  const F = window.BAI_FILE || {};
  let L = {};
  try { L = JSON.parse(localStorage.getItem(BAI_KEY) || "{}") || {}; } catch (_) {}
  const g = (+L.luc || 0) > (+F.luc || 0) ? L : F, ma = new Set();
  const bai = (Array.isArray(g.bai) ? g.bai : []).map(sachBai).filter(x => x && !ma.has(x.ma) && ma.add(x.ma)).slice(0, BAI_MAX);
  const an = [...new Set(Array.isArray(g.an) ? g.an : [])].filter(k => BAI_SAN.includes(k));
  return { luc: +g.luc || 0, bai, an, moiHonFile: g === L };
}
const BAI_SAN = Object.keys(BR);
const BAI = docBai();

// ----- Luật xếp bàn dùng chung (trang xếp bài cũng gọi) -----
const choNgoi = u => (tenChinh(u) === "Baron Nashor" ? 2 : 1);
const soCho = us => us.reduce((s, x) => s + choNgoi(x[2]), 0);
const choCap = row => SLOTS[row] || 3;                                        // Đầu (Cấp 3): tối đa 3
const GIA_CAP = [2, 3, 3, 3, 4, 5, 7, 7];                                     // tướng đắt nhất tool tự điền ở mỗi ô cấp
const GIA_DP  = [2, 3, 3, 3, 4, 4, 5, 5];                                     // tầm giá an toàn của Đội dự phòng (Cấp 6 tối đa 3v!)
// anT: Ấn đang gắn { tướng: [mã Ấn] } → tướng đó tính thêm tộc của Ấn. Ô "@Tộc" cộng +1 thẳng vào tộc đó
const demToc = (us, anT) => {
  const d = {}, seen = new Set();
  us.forEach(raw => {
    if (laOToc(raw)) { const t = tocCuaO(raw); d[t] = (d[t] || 0) + 1; return; }
    const u = tenChinh(raw);
    if (!u || seen.has(u)) return;
    seen.add(u);
    [...(UTR[u] || []), ...((anT || {})[u] || []).map(f => ANTOC[f])].forEach(t => { if (t) d[t] = (d[t] || 0) + 1; });
  });
  return d;
};
const mocToc = t => (t === "Heartsteel" || t === "R&B" ? [1, ...(TBP[t] || [])] : TBP[t] || [1]);
// Ô trống hợp vai: đỡ đòn hàng 1 từ giữa ra, đánh xa hàng 4 từ góc vào
function oTrong(us, u, muon) {
  const ban = new Set(us.map(x => x[0] + "," + x[1])), tr = (r, c) => !ban.has(r + "," + c);
  if (muon && tr(muon[0], muon[1])) return [muon[0], muon[1]];
  const t = laOToc(u) ? tocTruoc(tocCuaO(u)) : dungTruoc(tenChinh(u));
  for (const r of t ? [0, 1, 2, 3] : [3, 2, 1, 0]) for (const c of t ? [3, 2, 4, 1, 5, 0, 6] : [0, 6, 1, 5, 2, 4, 3]) if (tr(r, c)) return [r, c];
  return null;
}

// ----- Sức mạnh tộc hệ có lợi cho CẢ TEAM (để tự điền tối ưu tộc buff đội + tộc chơi chính) -----
// [điểm mốc đầu, điểm mỗi mốc thêm, loại: "all" | "ap" | "ad" | "tk" | "self"]
const TOC_LOI = {
  Choreographer: [3.6, 1.8, "all"],  // Lá chắn hàng trước + KĐST hàng sau cả đội
  Bodyguard:     [3.2, 1.1, "all"],  // +15 Giáp & Kháng phép cả đội
  Frontman:      [3.0, 1.1, "all"],  // +100 Máu cả đội
  Swiftstriker:  [3.0, 1.1, "ad"],   // +10% Tốc đánh cả đội (cực hợp AD)
  Prodigy:       [2.8, 1.1, "all"],  // +1 Hồi năng lượng cả đội
  Jazz:          [3.0, 1.4, "all"],  // +Máu & KĐST theo tổng số tộc đang bật
  "R&B":         [2.6, 1.3, "all"],  // 1 tướng: cả đội giảm 6% ST kỹ năng
  Heartsteel:    [2.1, 1.7, "all"],  // 1 tướng: hiệu ứng thưởng cho cả đội
  Manager:       [2.6, 1.3, "all"],  // Ô hào quang SMCK/SMPT/NL cho chủ lực
  Illbeats:      [2.4, 1.2, "all"],  // 50% bản phối cho cả đội
  Arcanist:      [2.9, 1.3, "ap"],   // +SMPT cả đội (rất mạnh khi chủ lực AP)
  Rock:          [2.8, 1.1, "all"],  // Triệu hồi Aatrox miễn phí (+1 tướng)
  "Beach Pop":   [2.4, 1.1, "all"],  // Nhạc cụ hồi máu cho đồng minh kề
  Classical:     [1.7, 0.9, "all"],  // Kẻ bị Mê Hoặc giảm 10% ST
  Juggernaut:    [2.0, 1.0, "tk"],   // Đỡ đòn rất trâu bảo kê hàng sau
};
const laApCarry = (b, carry) => {
  if (!carry) return false;
  const ds = (b.doc && b.doc[carry]) || (UB[carry] || []).map(x => x[0]);
  if (ds && ds.length) return nhomDo(ds) === "M";
  return /Arcanist|Prodigy|Encore/.test((UTR[carry] || []).join());
};
// Tộc chính dùng để tự điền: nếu người chơi tick `tocChinh` thì dùng đúng tộc đó; chưa tick thì tự nhận từ tướng chơi chính (carry / carry2 / tank / tank2) + tộc cốt lõi
function tocChinhAuto(b, banTam) {
  if (b.tocChinh && b.tocChinh.length) return { ds: b.tocChinh.slice(), tu: false, w: Object.fromEntries(b.tocChinh.map(t => [t, 3.2])) };
  const w = {};
  const cong = (u, d) => { if (!u || !UTR[u]) return; UTR[u].forEach(t => { if (TOC_HOP.has(t)) w[t] = (w[t] || 0) + d; }); };
  const ch = chinhBai(b, banTam || b.cap.map(o => o.u));
  cong(ch.carry, 1.5);
  cong(ch.carry2, 1.25);
  cong(ch.tank, 0.85);
  cong(ch.tank2, 0.55);
  const cuoi = [...b.cap].reverse().find(o => o.u.length);
  if (cuoi) {
    const d = demToc(cuoi.u.map(x => x[2]), b.anT);
    Object.entries(d).forEach(([t, n]) => { if (n >= 2 && TOC_HOP.has(t)) w[t] = (w[t] || 0) + 0.5 * Math.min(n, 4) / 2; });
  }
  const ds = Object.keys(w).sort((a, c) => w[c] - w[a]).slice(0, 3);
  return { ds, tu: true, w, ch };
}
// Điều kiện mở khóa ở các cấp sau (để tự điền ưu tiên giữ tộc giúp mở tướng khóa trong bài)
function tocMoKhoa(b, row) {
  const m = {};
  const sau = [...new Set(b.cap.slice(row).flatMap(o => o.u.map(x => tenChinh(x[2]))))].filter(u => MO_TUONG[u]);
  sau.forEach(u => {
    const dk = typeof MO_TUONG[u].dk === "string" ? MOKHOA[MO_TUONG[u].dk] : MO_TUONG[u].dk;
    (Array.isArray(dk) ? dk : []).forEach(d => { (d.toc || []).forEach(t => { m[t] = (m[t] || 0) + 1; }); });
  });
  return m;
}
// Tối ưu điền ô trống cho 1 bàn cờ (beam search): ưu tiên tộc chơi chính + kích hoạt tối đa tộc có lợi cho cả team + cân bằng tuyến trước/sau
function dienBan(u0, het, maxGia, opt) {
  const us = u0.map(x => [...x]);
  if (soCho(us) >= het) return us;
  const { anT, mainW, ap, uuMap, khoaToc, viTri, luuSao, cam } = opt;
  const daCo = new Set(us.map(x => tenChinh(x[2])));
  const cands = Object.keys(COST).filter(u =>
    !daCo.has(u) && (!MO_TUONG[u] || (uuMap && uuMap[u] && uuMap[u].mo)) && UTR[u] && UTR[u].length && COST[u] <= maxGia && (!cam || !cam.has(u))
  );
  if (!cands.length) return us;

  const baseNames = us.map(x => tenChinh(x[2]));
  const scoreTeam = names => {
    const d = demToc(names, anT);
    let s = 0, actCnt = 0, jazzLv = 0;
    Object.entries(d).forEach(([t, n]) => {
      const m = mocToc(t), lv = m.filter(v => v <= n).length;
      const mw = mainW[t] || 0;
      const tl = TOC_LOI[t];
      if (lv > 0) {
        actCnt++;
        if (t === "Jazz") jazzLv = lv;
        if (mw > 0) {
          // Tộc chính: rất ưu tiên kích mốc và đẩy lên mốc cao (nhân theo độ khó mốc đầu m[0] để tộc mốc 3 như Pentakill/Rock không bị tộc mốc 2 đè)
          const heMoc = Math.max(1, m[0] / 2);
          s += mw * heMoc * (6.8 + (lv - 1) * 6.0);
        }
        if (tl) {
          const [b0, b1, loai] = tl;
          const heSo = loai === "ap" ? (ap ? 1.15 : 0.48) : loai === "ad" ? (ap ? 0.72 : 1.12) : 1.0;
          s += (b0 + (lv - 1) * b1) * heSo;
        } else if (!mw) {
          const coGoc = baseNames.some(u => laOToc(u) ? tocCuaO(u) === t : (UTR[u] || []).includes(t));
          s += coGoc ? (1.3 + (lv - 1) * 1.1) : (0.45 + (lv - 1) * 0.4);
        }
      } else if (mw > 0) {
        // Chưa chạm mốc nhưng có đóng góp vào tộc chính (để beam search luôn giữ đường dẫn đủ mốc 3)
        s += mw * 1.45 * n;
      }
      // Tiến gần mốc kế tiếp của tộc chính
      if (mw > 0 && lv > 0 && n > m[lv - 1]) s += mw * 0.35 * (n - m[lv - 1]);
      if (khoaToc && khoaToc[t]) s += Math.min(n, 4) * 0.45;
    });
    if (jazzLv > 0) s += actCnt * (0.45 + 0.25 * jazzLv);
    // Thưởng nhẹ tổng số tộc kích hoạt để ưu tiên kẹp nhiều tộc nhỏ có ích
    s += actCnt * 0.65;
    // Cân bằng hàng trước / hàng sau (tránh toàn giấy hoặc toàn tank trừ khi tộc chính là cận chiến như Đồ Tể)
    const fr = names.filter(u => laOToc(u) ? tocTruoc(tocCuaO(u)) : dungTruoc(u)).length, tot = names.length;
    if (tot >= 3) {
      if (fr === 0) s -= 2.4;
      else if (fr === 1 && tot >= 5) s -= 0.8;
      else if (fr === tot && !mainW.Slayer && !mainW.Juggernaut && !mainW.Bodyguard && !mainW.Frontman) s -= 1.0;
    }
    // Ưu tiên tướng của chính bài ở các cấp gần (chuyển bài mượt) + chất lượng tướng theo cấp
    names.forEach(u => {
      if (daCo.has(u)) return;
      const uu = uuMap && uuMap[u];
      if (uu) s += uu.w;
      const g = COST[u] || 1;
      s += (maxGia >= 4 ? g * 0.26 : g * 0.14);
      if (typeof MANH !== "undefined" && maxGia <= 3 && MANH[u] != null) s += MANH[u] * 1.4;
    });
    return s;
  };

  // Lọc ứng viên top (giữ tốc độ < 3ms): tướng của bài + tướng chung tộc với bàn/tộc chính + tướng có tộc buff cả team
  const baseToc = demToc(baseNames, anT);
  const candScore = u => {
    let v = (uuMap && uuMap[u] ? uuMap[u].w * 2 : 0) + (COST[u] || 1) * 0.3;
    (UTR[u] || []).forEach(t => {
      if (mainW[t]) v += mainW[t] * 6;
      if (baseToc[t]) v += 3;
      if (TOC_LOI[t]) v += TOC_LOI[t][0];
      if (khoaToc && khoaToc[t]) v += 1.5;
    });
    return v;
  };
  const pool = cands.sort((a, c) => candScore(c) - candScore(a)).slice(0, 34);

  let beam = [{ names: baseNames, cho: soCho(us), v: scoreTeam(baseNames) }];
  const conCan = het - soCho(us);
  for (let step = 0; step < conCan; step++) {
    const next = new Map();
    for (const st of beam) {
      if (st.cho >= het) { next.set(st.names.slice().sort().join("|"), st); continue; }
      for (const u of pool) {
        const cn = choNgoi(u);
        if (st.cho + cn > het || st.names.includes(u)) continue;
        const n2 = [...st.names, u], key = n2.slice().sort().join("|");
        if (!next.has(key)) next.set(key, { names: n2, cho: st.cho + cn, v: scoreTeam(n2) });
      }
    }
    if (!next.size) break;
    beam = [...next.values()].sort((a, c) => c.v - a.v).slice(0, 22);
    if (beam.every(x => x.cho >= het)) break;
  }
  const best = beam[0] ? beam[0].names : baseNames;
  best.slice(baseNames.length).forEach(n => {
    const o = viTri && viTri[n];
    const sao = (luuSao && luuSao[n]) || 1;
    const p = oTrong(us, n, o);
    if (p) us.push([p[0], p[1], n, sao, 1]);
  });
  return us;
}

let _dienCacheK = "", _dienCacheV = null;
// Điền các ô cấp còn thiếu tướng. Trả về 8 bàn [[r, c, tên, sao, tự điền?]].
function dienBai(b) {
  const key = JSON.stringify([b.cap, b.carry, b.tank, b.carry2, b.tank2, b.tocChinh, b.anT, b.doc, b.kc, b.kt]);
  if (key === _dienCacheK && _dienCacheV) return _dienCacheV.map(r => r.map(x => [...x]));
  const goc = b.cap.map(o => o.u.map(x => [...x])), co = goc.map(u => u.length > 0);
  if (!co.some(Boolean)) return goc;
  const tc = tocChinhAuto(b, goc);
  const carry = (tc.ch && tc.ch.carry) || b.carry || "";
  const ap = laApCarry(b, carry);
  const res = goc.map((u0, row) => {
    const het = choCap(row);
    if (soCho(u0) >= het) return u0;
    // Bản đồ tướng từ các cấp khác đã xếp tay (để nối bài mượt)
    const uuMap = {}, viTri = {}, luuSao = {};
    goc.forEach((l, i) => {
      if (i === row || !l.length) return;
      const dist = Math.abs(i - row), w = dist === 1 ? 1.55 : dist === 2 ? 1.05 : 0.65;
      l.forEach(x => {
        const u = tenChinh(x[2]);
        if (!u) return;
        const mo = !(MO_TUONG[u] && i > row);      // tướng khóa chỉ mang từ cấp dưới lên
        if (!uuMap[u] || w > uuMap[u].w) { uuMap[u] = { w, mo }; viTri[u] = x; luuSao[u] = i > row ? 1 : x[3]; }
      });
    });
    return dienBan(u0, het, GIA_CAP[row], { anT: b.anT, mainW: tc.w, ap, uuMap, khoaToc: tocMoKhoa(b, row), viTri, luuSao });
  });
  _dienCacheK = key;
  _dienCacheV = res;
  return res.map(r => r.map(x => [...x]));
}

// Danh sách các đội dự phòng của cấp `row` (ưu tiên từ cao đến thấp: #1 → #4; tương thích ngược `o.dp`)
const dsDpCap = o => (o && Array.isArray(o.dps) ? o.dps : (o && o.dp ? [o.dp] : []));
// Điền 1 Đội dự phòng thứ `dpIdx` (0 = ưu tiên #1, 1 = #2…) cho cấp `row` (dùng tầm giá an toàn GIA_DP[row], vd Cấp 6 tối đa 3v).
function dienDuPhong(b, row, dienChinh, dpIdx = 0) {
  const o = b.cap[row] || { u: [] }, list = dsDpCap(o), dp = list[dpIdx] || { ten: "", u: [], toc: [] };
  const maxGia = GIA_DP[row], het = choCap(row);
  const banChinh = (dienChinh || dienBai(b))[row] || [];
  const coDat = banChinh.some(x => (COST[tenChinh(x[2])] || 0) > maxGia);
  let u0 = (dp.u || []).map(x => [...x]);
  // Chỉ tự lấy nền từ đội chính cho dự phòng #1 khi chưa xếp tay & chưa chỉ định tộc mà đội chính có tướng đắt
  const dungNenChinh = dpIdx === 0 && !u0.length && !(dp.toc && dp.toc.length) && coDat;
  if (dungNenChinh) {
    u0 = banChinh.filter(x => (COST[tenChinh(x[2])] || 0) <= maxGia).map(x => [x[0], x[1], x[2], x[3], 1]);
  }
  const hasCustom = (dp.u && dp.u.length) || (dp.toc && dp.toc.length);
  if (!hasCustom && !(dpIdx === 0 && coDat)) return [];
  const tc = (dp.toc && dp.toc.length)
    ? { w: Object.fromEntries(dp.toc.map(t => [t, 3.5])) }
    : tocChinhAuto(b, dienChinh || b.cap.map(q => q.u));
  const ch = chinhBai(b, dienChinh || b.cap.map(q => q.u));
  const ap = laApCarry(b, ch.carry);
  const uuMap = {}, viTri = {}, luuSao = {};
  const uuHe = (dp.toc && dp.toc.length) ? 0.45 : 1.2;
  banChinh.forEach(x => {
    const u = tenChinh(x[2]);
    if (u && (COST[u] || 0) <= maxGia) { uuMap[u] = { w: uuHe, mo: !MO_TUONG[u] }; viTri[u] = x; luuSao[u] = x[3]; }
  });
  return dienBan(u0, het, maxGia, { anT: b.anT, mainW: tc.w, ap, uuMap, khoaToc: tocMoKhoa(b, row), viTri, luuSao });
}

const nhomDo = ds => {                                                       // đồ của 1 tướng thuộc nhóm nào: A / M / T
  const d = { A: 0, M: 0, T: 0 };
  ds.forEach(f => (ITALL[f] && ITALL[f][3] || "").split("").forEach(k => { d[k] += 1 / ITALL[f][3].length; }));
  return d.T > d.A && d.T > d.M ? "T" : d.M > d.A ? "M" : "A";
};
const NHAN = { A: AD, M: AP, T: TK };
// Chủ lực chính / phụ & đỡ đòn chính / phụ
function chinhBai(b, ban) {
  const i = [6, 5, 4, 7, 3, 2, 1, 0].find(q => b.cap[q].u.length);
  const ten = i === undefined ? [] : b.cap[i].u.map(x => tenChinh(x[2])).filter(Boolean);
  const ca = i === undefined ? [] : (ban[i] || []).map(x => tenChinh(x[2])).filter(Boolean);
  const dat = l => l.sort((x, y) => (b.doc[y] || []).length - (b.doc[x] || []).length || COST[y] - COST[x])[0] || "";
  const kc = b.kc || [], kt = b.kt || [], duoc = ten.filter(u => u !== b.tank && !kc.includes(u));
  const carry = b.carry || dat(duoc.filter(u => !dungTruoc(u))) || dat([...duoc]) || dat([...ten]);
  const tank = b.tank && b.tank !== carry ? b.tank : dat(ten.filter(u => u !== carry && !kt.includes(u) && dungTruoc(u))) || dat(ca.filter(u => u !== carry && !kt.includes(u) && dungTruoc(u)));
  const carry2 = b.carry2 && b.carry2 !== carry && b.carry2 !== tank ? b.carry2 : "";
  const tank2 = b.tank2 && b.tank2 !== carry && b.tank2 !== tank && b.tank2 !== carry2 ? b.tank2 : "";
  return { carry, tank, carry2, tank2 };
}
const doTen = f => ITALL[f][0];
const DO_CHONG = ["da_gargoylestoneplate", "da_spiritvisage", "da_warmogsarmor"], DO_CT = { ad: ["da_guinsoosrageblade", "da_infinityedge", "da_lastwhisper"], ap: ["da_jeweledgauntlet", "da_guinsoosrageblade", "da_voidstaff"] };

// ----- Tổng hợp linh kiện cần cho cả bài (Bộ 1 + Ấn có công thức) -----
function tongLinhKien(b, ch) {
  const dem = {}, cho = {};
  const tatCa = [...new Set(b.cap.flatMap(o => o.u.map(x => tenChinh(x[2]))).filter(Boolean))];
  const ch2 = ch || chinhBai(b, dienBai(b));
  const dsU = [...new Set([ch2.carry, ch2.tank, ch2.carry2, ch2.tank2, ...Object.keys(b.doc || {}), ...Object.keys(b.anT || {})].filter(Boolean))];
  const them = (f, u) => {
    const it = ITALL[f];
    if (it) {
      [it[1], it[2]].forEach(m => {
        if (!m) return;
        dem[m] = (dem[m] || 0) + 1;
        (cho[m] = cho[m] || []).push(`${u} (${it[0]})`);
      });
    } else if (typeof INFOI !== "undefined" && INFOI[f] && INFOI[f].g && INFOI[f].g.length) {
      const mMap = { da_component_bfsword: "Kiếm B.F.", da_component_recurvebow: "Cung Gỗ", da_component_needlesslylargerod: "Gậy Quá Khổ", da_component_tearofthegoddess: "Nước Mắt", da_component_chainvest: "Giáp Lưới", da_component_negatroncloak: "Áo Choàng Bạc", da_component_giantsbelt: "Đai Khổng Lồ", da_component_sparringgloves: "Găng Đấu Tập", da_component_spatula: "Xẻng", da_component_fryingpan: "Chảo" };
      INFOI[f].g.forEach(g => {
        const m = mMap[g];
        if (m) { dem[m] = (dem[m] || 0) + 1; (cho[m] = cho[m] || []).push(`${u} (${INFOI[f].t})`); }
      });
    }
  };
  dsU.forEach(u => {
    if (!tatCa.includes(u) && u !== ch2.carry && u !== ch2.tank && u !== ch2.carry2 && u !== ch2.tank2) return;
    const d1 = (b.doc || {})[u] || [];
    const an = (b.anT || {})[u] || [];
    if (d1.length) d1.forEach(f => them(f, u));
    else if (u === ch2.carry || u === ch2.tank || u === ch2.carry2 || u === ch2.tank2) {
      const mac = (UB[u] || []).map(x => x[0]);
      const fallback = mac.length ? mac : (u === ch2.tank || u === ch2.tank2) ? DO_CHONG : DO_CT[laApCarry(b, u) ? "ap" : "ad"];
      fallback.slice(0, 3 - an.length).forEach(f => them(f, u));
    }
    an.forEach(f => them(f, u));
  });
  return Object.entries(dem).sort((a, c) => c[1] - a[1] || a[0].localeCompare(c[0], "vi")).map(([m, n]) => ({ m, n, cho: cho[m] || [] }));
}

// ----- Đổ 1 bài vào các bảng -----
function napBai(b, cot) {
  const k = b.ma, ban = dienBai(b), { carry, tank, carry2, tank2 } = chinhBai(b, ban);
  if (!carry) return;
  BAI_TC[k] = b;
  const cuoi = ban[6], tatCa = [...new Set(ban.flatMap(u => u.flatMap(x => split(x[2]))))].filter(u => COST[u]);
  // Đồ: Bộ 1 ưu tiên nhất (giữ nguyên món trùng!), nối thêm các món từ Bộ 2 / Bộ 3 để tool nhận là đồ chuẩn dự phòng
  const ub = UB_BAI[k] = {};
  const moiU = new Set([...Object.keys(b.doc || {}), ...Object.keys(b.doc2 || {})]);
  moiU.forEach(u => {
    const b1 = ((b.doc || {})[u] || []).slice();
    const b2 = ((b.doc2 || {})[u] || []).flat().filter(f => !b1.includes(f));
    const ds = [...b1, ...[...new Set(b2)]];
    if (ds.length) ub[u] = ds.map(f => [f, doTen(f)]);
  });
  [carry, carry2].filter(Boolean).forEach(u => {
    if (!ub[u] && !(UB[u] || []).length) ub[u] = DO_CT[laApCarry(b, u) ? "ap" : "ad"].map(f => [f, doTen(f)]);
  });
  [tank, tank2].filter(Boolean).forEach(u => {
    if (!ub[u]) ub[u] = ((UB[u] || []).length ? UB[u] : DO_CHONG.map(f => [f, doTen(f)]));
  });
  Object.entries(b.anT || {}).forEach(([u, l]) => { if (ub[u] && !(b.doc2 || {})[u]) ub[u] = ub[u].slice(0, 3 - l.length); });
  const doCua = u => ub[u] || UB[u] || [];
  Object.entries(ub).forEach(([u, ds]) => {
    if (!UB[u]) UB[u] = ds;
    ds.forEach(([f, t]) => { IVN[t] = f; INM[f] = t; if (!REC[f]) REC[f] = [ITALL[f][1], ITALL[f][2]]; });
  });
  const nhom = nhomDo(doCua(carry).slice(0, 3).map(x => x[0]));
  GRP[k] = nhom === "M" ? "ap" : "ad";
  CARRY[k] = carry; TANKFIRST[k] = false;
  const dau = u => ban.findIndex(us => us.some(x => split(x[2]).includes(u)));
  // Người cầm hộ đồ ở các cấp đầu cho: chủ lực chính, tank chính, chủ lực phụ, tank phụ
  const hold = HOLD[k] = {};
  const chSet = new Set([carry, tank, carry2, tank2].filter(Boolean));
  [carry, tank, carry2, tank2].filter(Boolean).forEach(chu => {
    const d = dau(chu), dem = {};
    if (d <= 0) return;
    ban.slice(0, d).forEach(us => us.forEach(([, , raw]) => {
      const u = tenChinh(raw);
      if (u && dungTruoc(u) === dungTruoc(chu) && !(b.doc && b.doc[u]) && !hold[u] && !chSet.has(u)) dem[u] = (dem[u] || 0) + 1;
    }));
    const ai = Object.keys(dem).sort((x, y) => ban[d].some(q => tenChinh(q[2]) === x) - ban[d].some(q => tenChinh(q[2]) === y) || dem[y] - dem[x] || COST[x] - COST[y])[0];
    if (ai) hold[ai] = chu;
  });
  const nhomU = u => nhomDo(doCua(u).slice(0, 3).map(x => x[0]));
  const nhan = (raw, us) => {
    const u = tenChinh(raw);
    if (u === carry) return NHAN[nhom === "T" ? "A" : nhom];
    if (u === tank) return TK;
    if (u === carry2) { const m = nhomU(u); return NHAN[m === "T" ? "A" : m]; }
    if (u === tank2) return TK;
    if (b.doc[u]) return b.doc[u].map(doTen);
    if (hold[u] && !us.some(x => split(x[2]).includes(hold[u]))) {
      const h = hold[u];
      if (h === tank || h === tank2) return TK;
      const m = nhomU(h);
      return NHAN[m === "T" ? "A" : m];
    }
    return null;
  };
  // Bàn cờ + ô cấp + Đội dự phòng (nếu có dp hoặc cấp ≤ 6 có tướng đắt > GIA_DP)
  const hex = HEX[k] = {}, vao = i => ban[i].map(x => x[2]).filter(u => !(ban[i - 1] || []).some(x => x[2] === u));
  const xa = [5, 6, 4, 7, 3, 2, 1, 0].find(i => b.cap[i].roll), dich = i => {
    const l = [carry, tank, carry2, tank2, ...ban[i].map(x => tenChinh(x[2])).sort((x, y) => COST[y] - COST[x])].filter((u, j, a) => u && a.indexOf(u) === j && ban[i].some(x => split(x[2]).includes(u)));
    return l.slice(0, 3).join(" · ");
  };
  const DAU = ["Đầu trận", "Lên Cấp 4", "Lên Cấp 5", "Lên Cấp 6", "Lên Cấp 7", "Lên Cấp 8", "Lên Cấp 9", "Lên Cấp 10"];
  NOW_TIPS[k] = []; ECO[k] = [];
  ban.forEach((us, i) => {
    const o = b.cap[i], tu = us.filter(x => x[4]).map(x => x[2]);
    const cells = us.map(([r, c, u]) => [r, c, u]), t = demToc(us.map(x => x[2]), b.anT);
    const themTrieu = (cs, td) => {
      [["Rock", "Aatrox", 1], ["Beach Pop", "Nhạc cụ", 2]].forEach(([toc, s, r]) => {
        if ((td[toc] || 0) < 3) return;
        const p = [r, 3 - r, 0].flatMap(h => [3, 2, 4, 1, 5, 0, 6].map(c => [h, c])).find(q => !cs.some(x => x[0] === q[0] && x[1] === q[1]));
        if (p) cs.push([p[0], p[1], s]);
      });
    };
    themTrieu(cells, t);
    hex[i] = { u: cells, tip: tu.length ? "Bạn chưa xếp đủ cấp này, tool tự điền: " + tu.join(", ") + "." : "" };
    // Nhiều Đội dự phòng cho cấp này (xếp theo thứ tự ưu tiên từ cao → thấp: #1, #2, #3, #4)
    const dpsList = dsDpCap(o);
    const nDp = Math.max(dpsList.length, 1);
    const chTen = us.map(x => x[2]);
    const thieu = us.map(x => tenChinh(x[2])).filter(u => (COST[u] || 0) > GIA_DP[i]);
    const alts = [];
    for (let di = 0; di < nDp; di++) {
      const dpBan = dienDuPhong(b, i, ban, di);
      if (!dpBan.length) continue;
      const dpCells = dpBan.map(([r, c, u]) => [r, c, u]);
      themTrieu(dpCells, demToc(dpBan.map(x => x[2]), b.anT));
      const dpTen = dpBan.map(x => x[2]);
      const khac = dpTen.some(u => !chTen.includes(u)) || chTen.some(u => !dpTen.includes(u));
      if (!khac && !dpsList[di]) continue;
      const dpObj0 = dpsList[di] || {}, dpToc = dpObj0.toc || [], tenRieng = dpObj0.ten || "";
      const ra = chTen.filter(u => !dpTen.includes(u));
      const vaoDp = dpBan.filter(x => !chTen.includes(x[2])).map(([, , u, s]) => { const l = laOToc(u) ? null : nhan(u, dpBan); return l ? [u, s, [...l]] : [u, s]; });
      const stt = nDp > 1 ? `#${alts.length + 1}` : "Dự phòng";
      const duoi = tenRieng || (dpToc.length ? dpToc.map(x => TVI0[x] || x).join("/") : "");
      const nhanDp = duoi ? `🛡 ${stt} · ${duoi}` : `🛡 ${stt}`;
      alts.push({
        rieng: 1, uuTien: alts.length + 1, thieu, ra, vao: vaoDp, u: dpCells,
        dsU: dpBan.map(x => tenChinh(x[2])).filter(u => COST[u]),
        nhan: nhanDp, gocNhan: "Đội chính",
        mat: dpBan.filter(x => !chTen.includes(x[2])).map(x => tenChinh(x[2])).filter(u => COST[u]).slice(0, 2),
        goc: thieu.slice(0, 2),
        title: `Đội dự phòng ưu tiên #${alts.length + 1}${tenRieng ? " (" + tenRieng + ")" : ""}${thieu.length ? ` khi chưa ra ${thieu.join(", ")}` : ""}`,
        tip: `Đội dự phòng ưu tiên #${alts.length + 1}${duoi ? " (" + duoi + ")" : ""}${thieu.length ? ` — khi chưa ra ${thieu.join(", ")}, dùng tướng ≤ ${GIA_DP[i]}v giữ máu` : ""}.`,
      });
    }
    if (alts.length) { hex[i].alts = alts; hex[i].alt = alts[0]; }
    const v = i ? vao(i) : us.map(x => x[2]);
    const sau = [...new Set(ban.slice(i + 1).flatMap(q => q.map(x => tenChinh(x[2]))))].filter(u => u && COST[u] && !us.some(x => split(x[2]).includes(u)) && COST[u] <= GIA_CAP[i]).slice(0, 4);
    N.push({ b: k, c: cot, row: i, ch: us.map(([, , u, s]) => { const l = laOToc(u) ? null : nhan(u, us); return l ? [u, s, [...l]] : [u, s]; }), bench: sau, note: o.ghi });
    const them = v.length ? (i ? "Thêm " : "Mua ") + v.map(tenOHien).join(", ") : "";
    const eco = !o.roll ? "KHÔNG roll" : i === xa ? `XẢ TIỀN CHÍNH (~50v)! Roll ${dich(i)}` : `Roll con nào còn 1★`;
    ECO[k].push([o.roll ? "r" : "s", [DAU[i], eco, them].filter(Boolean).join(" · ")]);
    const anO = Object.entries(b.anT || {}).filter(([u]) => us.some(x => split(x[2]).includes(u))).flatMap(([u, l]) => l.map(f => `Có Ấn ${TVI0[ANTOC[f]] || ANTOC[f]} thì gắn cho ${u}`));
    NOW_TIPS[k].push([o.ghi, ...anO, them ? `${DAU[i]} · ${them}` : DAU[i], o.roll ? eco : "KHÔNG roll · giữ vàng lấy lãi",
      ...Object.entries(hold).filter(([h, c]) => us.some(x => split(x[2]).includes(h)) && !us.some(x => split(x[2]).includes(c))).map(([h, c]) => `${h} cầm hộ đồ của ${c}`)].filter(Boolean));
  });
  const nhanO = l => l.map(([r, c, u]) => `${tenOHien(u)} (hàng ${r + 1}, ô ${c + 1})`);
  POS[k] = { f: nhanO(cuoi.filter(x => x[0] < 2)), b: nhanO(cuoi.filter(x => x[0] > 1)), tip: `Chủ lực ${carry}${carry2 ? ` · phụ ${carry2}` : ""}${tank ? ` · tank ${tank}` : ""}${tank2 ? ` · tank phụ ${tank2}` : ""}.` };
  // Mở bài, mảnh đồ
  const mo = [...new Set(ban.slice(0, 3).flatMap(us => us.map(x => tenChinh(x[2]))))].filter(u => u && COST[u] <= 3 && !MO_TUONG[u]).slice(0, 5);
  const lk = tongLinhKien(b, { carry, tank, carry2, tank2 });
  IR[k] = lk.filter(x => x.m !== "Xẻng" && x.m !== "Chảo").slice(0, 4).map(x => x.m);
  const loiVN = b.loi.map(n => (AV[n] || [n])[0]);
  WTP[k] = {
    augs: b.loi, augTxt: loiVN.slice(0, 4).join(" · ") || "(bạn chưa chọn lõi)", units: mo, minU: Math.min(3, mo.length || 1), unitTxt: mo.join(" · "),
    items: IR[k], itemTxt: IR[k].join(" · "), needAug: false, note: b.ghi || "Bài bạn tự chế: chưa có thống kê, tool không biết mạnh hay yếu.",
  };
  // Lõi: người chơi chọn → lõi Ấn của tộc chính → lõi chung
  const toc = demToc(cuoi.map(x => x[2]), b.anT), coAn = Object.entries(b.anT || {}).filter(([u]) => tatCa.includes(u)).flatMap(([u, l]) => l.map(f => [ANTOC[f], u]));
  const tr = [...new Set([...(b.tocChinh || []), ...Object.keys(toc).filter(t => TBP[t] && toc[t] >= mocToc(t)[0]).sort((x, y) => toc[y] - toc[x])])];
  if (!tr.length) tr.push(...Object.keys(toc).slice(0, 2));
  coAn.forEach(([t]) => { const i = tr.indexOf(t); if (i >= 0) tr.splice(i, 1); tr.unshift(t); });
  const rec = b.loi.map(n => [n, "Lõi bạn chọn cho bài này"]), daCo = new Set(b.loi), fit = AUGFIT[k] = {};
  b.loi.forEach(n => { fit[n] = [2.2, "Lõi bạn chọn"]; });
  tr.slice(0, 2).forEach(t => ["Crown", "Circlet"].forEach(d => { const n = `${t} ${d}`; if (AV[n] && !daCo.has(n)) { daCo.add(n); rec.push([n, `Ấn ${TVI0[t] || t}: tộc chính của bài`]); fit[n] = [1.2, "Ấn tộc chính"]; } }));
  LOI_CHUNG.forEach(([n, d]) => { if (!daCo.has(n) && (rec.length < 10 || Object.keys(fit).length < 10)) { daCo.add(n); rec.push([n, "Lõi chung, bài nào cũng dùng được"]); fit[n] = [d, "Lõi chung"]; } });
  AB[k] = {
    kieu: "fast9", tr, rec, avoid: [], pri: [...((AB.ky || {}).pri || ["Items", "Combat", "Econ", "Traits"])],
    advEarly: "2-1: ưu tiên lõi bạn đã chọn, không ra thì lấy trang bị / kinh tế", advLate: "3-2, 4-2: lõi chiến đấu hoặc Ấn của tộc chính",
    txt: "Bài bạn tự chế. Lõi có chữ \"Lõi chung\" là tool tự thêm.", stat: "Chưa có thống kê cho bài này.",
  };
  AUGSETUP[k] = ["Item", "Econ", "Combat"]; AUGSRC[k] = ["(bài tự chế)", "(bài tự chế)", "(bài tự chế)"];
  tr.forEach(t => { (TRB[t] = TRB[t] || []).push(k); });
  const an = Object.keys(toc).filter(t => TBP[t] && TBP[t].includes(toc[t] + 1)).sort((x, y) => toc[y] - toc[x]).slice(0, 2);
  EMB[k] = coAn.length ? coAn.map(([t, u]) => `Ấn ${TVI0[t] || t} gắn cho ${u} (bạn chọn)`).join(" · ") : an.length ? an.map(t => `Ấn ${TVI0[t] || t}: ${toc[t]} → ${toc[t] + 1}, lên mốc tộc`).join(" · ") : "Không có Ấn nào giúp lên mốc ngay ở Cấp 9.";
  const c10 = ban[7].map(x => x[2]).filter(u => !cuoi.some(x => x[2] === u));
  CAP10[k] = { c10: c10.join(", ") || "Tướng 5v bất kỳ", c11: "Tướng 5v 2★ bất kỳ", c12: "Tướng 5v 2★ bất kỳ", sp: EMB[k] };
  [3, 4, 5].forEach(g => { GOI[k + g] = tatCa.filter(u => (g === 5 ? COST[u] >= 5 : COST[u] === g) && dau(u) >= 3); });
  // Mở khóa + người đứng thay
  const khoa = tatCa.filter(u => MO_TUONG[u]);
  khoa.forEach(u => {
    const id = k + u.toLowerCase().replace(/[^a-z]/g, ""), m = MO_TUONG[u], z = dau(u);
    TASKS.push({ id, b: k, a: m.ngay ? 0 : Math.max(0, z - 2), z, u, k: canMoTu(u, ban, z), t: `Mở khóa ${u} ${COST[u]}v: ${m.t}` });
    (LOCKT[u] = LOCKT[u] || []).push(id);
    if (!LHINT[u]) LHINT[u] = m.t;
    MOKHOA[id] = typeof m.dk === "string" ? m.dk : m.dk.map(d => d.do ? { do: d.do, s: d.s, u: d.u || camMo(d.toc, ban, z), mon: UB[u] ? u : carry } : d);
  });
  const thay = THAY[k] = {};
  khoa.forEach(u => { thay[u] = {}; });
  ban.forEach((us, row) => {
    const kh = us.map(x => tenChinh(x[2])).filter(u => MO_TUONG[u]);
    if (!kh.length) return;
    const co = new Set(us.flatMap(x => split(x[2]))), ds = [];
    [...ban.slice(0, row).reverse(), ...ban.slice(row + 1)].forEach(q => q.forEach(x => ds.push(tenChinh(x[2]))));
    const hop = u => (UTR[u] || []).reduce((s, t) => s + (toc[t] || 0), 0);
    ds.push(...Object.keys(COST).filter(u => UTR[u]).sort((x, y) => hop(y) - hop(x) || COST[y] - COST[x]));
    const the = [...new Set(ds)].filter(u => !co.has(u) && !MO_TUONG[u] && COST[u] <= GIA_CAP[row]);
    const so = kh.length <= 2 ? 4 : kh.length <= 4 ? 3 : kh.length <= 6 ? 2 : 1;
    const vai = kh.map(() => []);
    const dkU = u => { const d = MO_TUONG[u].dk; return typeof d === "string" ? [].concat(MOKHOA[d]) : d; };
    const lay = (u, l) => {
      const dks = l ? kh.flatMap(dkU) : dkU(u), nen = [...co].filter(x => l ? !MO_TUONG[x] : x !== u), he = soHe(nen), diem = (x, j) => dks.reduce((s, d) => s + ((d.con || d.sao) && coTocMk(x, d.toc) ? 3 : d.he ? 3 * (soHe([...nen, x]) - he) : 0), 0) + (dungTruoc(x) === dungTruoc(u) ? 2 : 0) - j / 20;
      let j = 0, tot = -99;
      the.forEach((x, i) => { const s = diem(x, i); if (s > tot) { tot = s; j = i; } });
      return the.splice(j, 1)[0];
    };
    for (let l = 0; l < so; l++) kh.forEach((u, i) => { if (!the.length) return; vai[i].push(lay(u, l)); });
    kh.forEach((u, i) => { thay[u][row] = vai[i]; });
  });
  BR[k] = [b.ten, b.mau, "Bài của bạn" + (xa !== undefined ? ` · Xả ở ${ROWS[xa].l}` : "") + ` · chủ lực ${carry}${carry2 ? " / " + carry2 : ""}`, `★ Mở ${mo.slice(0, 4).join(" · ")} · đồ ${IR[k].slice(0, 3).join(" · ")}`];
}
function canMoTu(u, ban, z) {
  const m = MO_TUONG[u], dk = typeof m.dk === "string" ? MOKHOA[m.dk] : m.dk, s = new Set();
  (Array.isArray(dk) ? dk : []).forEach(d => ban.slice(0, z).forEach(us => us.forEach(x => {
    const t = tenChinh(x[2]);
    if (((d.con || d.sao) && coTocMk(t, d.toc)) || (d.san && d.san.includes(t)) || (d.u && d.u.includes(t))) s.add(t);
  })));
  s.delete(u);
  return [...s];
}
function camMo(toc, ban, z) {
  const l = [...new Set(ban.slice(0, z + 1).flatMap(us => us.map(x => tenChinh(x[2]))))].filter(u => coTocMk(u, toc) && !MO_TUONG[u]);
  return l.length ? l : Object.keys(COST).filter(u => coTocMk(u, toc) && !MO_TUONG[u]).sort((a, c) => COST[a] - COST[c]).slice(0, 2);
}
// Lõi không dính tộc mà ≥ 3 bài có sẵn cùng khuyên (điểm = trung bình × 0,6)
const LOI_CHUNG = (() => {
  const d = {}, spec = typeof TRAIT_SPEC !== "undefined" ? TRAIT_SPEC : {};
  Object.values(AUGFIT).forEach(o => Object.entries(o).forEach(([n, x]) => { if (!spec[n]) (d[n] = d[n] || []).push(x[0]); }));
  return Object.entries(d).filter(([n, l]) => l.length >= 3 && (AV[n] || AUG.some(a => a.n === n))).sort((a, b) => b[1].length - a[1].length)
    .map(([n, l]) => [n, Math.round(l.reduce((s, v) => s + v, 0) / l.length * 6) / 10]);
})();

// ----- Đồ chuẩn (UB) là bảng chung theo tướng: bài tự chế có đồ riêng thì đổi tạm khi tính cho bài đó -----
let _ubGoc = {}, _ubDang = null;
function dungDo(b) {
  const m = UB_BAI[b] || null;
  if (m === _ubDang) return;
  Object.keys(_ubGoc).forEach(u => { UB[u] = _ubGoc[u]; });
  _ubGoc = {};
  if (m) Object.keys(m).forEach(u => { _ubGoc[u] = UB[u]; UB[u] = m[u]; });
  _ubDang = m;
}

// ----- Nạp hết, rồi tính lại các bảng phụ -----
const _cot0 = Math.max(-1, ...N.map(n => n.c)) + 1;
BAI.bai.forEach((b, i) => { try { napBai(b, _cot0 + i); } catch (e) { console.error("Bài tự chế lỗi:", b.ma, e); } });
Object.keys(BAI_TC).forEach(k => {
  EARLYU[k] = new Set(N.filter(n => n.b === k && n.row <= 4).flatMap(n => [...n.ch.flatMap(c => split(c[0])), ...n.bench]).filter(u => COST[u] <= 3));
  EARLYU[k].forEach(u => { if (!EU.includes(u)) EU.push(u); });
});
EU.sort((a, b) => COST[a] - COST[b] || a.localeCompare(b));

// ----- Bài có sẵn người chơi đã bỏ: gỡ khỏi mọi bảng chọn / tư vấn -----
const BAI_BO = {};
if (Object.keys(BR).length > BAI.an.length) {
  BAI.an.forEach(k => {
    BAI_BO[k] = [BR[k][0], BR[k][1], ((HEX[k][6] || {}).u || []).map(x => split(x[2])[0]).filter(u => COST[u])];
    [BR, AB, WTP, HEX, EARLYU, SANTOP].forEach(o => { delete o[k]; });
    Object.keys(TRB).forEach(t => { TRB[t] = TRB[t].filter(b => b !== k); if (!TRB[t].length) delete TRB[t]; });
    for (let i = LOIH.length - 1; i >= 0; i--) { LOIH[i][1] = LOIH[i][1].filter(b => b !== k); if (!LOIH[i][1].length) LOIH.splice(i, 1); }
    for (let i = N.length - 1; i >= 0; i--) if (N[i].b === k) N.splice(i, 1);
  });
  if (BAI.an.length) { const con = new Set(Object.values(EARLYU).flatMap(s => [...s])); for (let i = EU.length - 1; i >= 0; i--) if (!con.has(EU[i])) EU.splice(i, 1); }
} else BAI.an = [];

// ----- Lưu -----
function luuBai(ds, an) {
  const g = { luc: Math.max(Date.now(), BAI.luc + 1), bai: ds.map(sachBai).filter(Boolean), an: an || BAI.an };
  localStorage.setItem(BAI_KEY, JSON.stringify(g));
  BAI.luc = g.luc; BAI.bai = g.bai; BAI.an = g.an; BAI.moiHonFile = true;
  if (typeof driveAutoPush === "function") driveAutoPush(g);
  return guiBai();
}
function guiBai() {
  if (NOLIVE || !BAI.moiHonFile) return Promise.resolve(false);
  return fetch(LIVE_URL + "/bai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ luc: BAI.luc, bai: BAI.bai, an: BAI.an }) })
    .then(r => { if (r.ok) BAI.moiHonFile = false; return r.ok; }).catch(() => false);
}
function baiDoi(luc) {
  if (NOLIVE || !luc || luc <= BAI.luc || document.body.classList.contains("xepbai")) return false;
  try { if (sessionStorage.getItem("tftBaiTai") === String(luc)) return false; sessionStorage.setItem("tftBaiTai", luc); } catch (_) { return false; }
  location.reload();
  return true;
}
