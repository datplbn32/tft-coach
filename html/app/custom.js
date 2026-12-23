// ===== Bài người chơi TỰ CHẾ: đọc bài đã lưu rồi đổ vào đúng các bảng mà bài có sẵn đang dùng =====
// Người dùng dặn 22/12/2026: "tôi muốn tự chế bài... làm trang web để tôi tự chế vài bài theo format hiện tại".
// Nạp SAU data-*.js, unlock.js và TRƯỚC tree.js (các bảng tính sẵn lúc nạp trang đã thấy bài tự chế). Trang xếp bài: builder.js.
//
// 1 bài tự chế: { ma:"xa", ten, mau, carry, tank, cap:[8 ô cấp], doc:{tướng:[mã đồ ≤3]}, loi:[tên lõi], ghi }
//   cap[i] = { u:[[hàng, cột, "Tướng", sao]], roll:0|1, ghi:"" }. Ô cấp thiếu tướng thì tool tự điền (xem dienBai).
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
// dk như MOKHOA; {do, toc} = tướng cầm đồ lấy theo tộc trong bài. `ngay` = phải tích từ đầu trận.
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
["Alistar", "Sona", "Teemo"].forEach(u => { if (!LHINT[u]) LHINT[u] = MO_TUONG[u].t; });    // tướng khóa: đừng coi như lúc nào cũng ra shop

// ----- Làm sạch dữ liệu đọc vào (chữ người chơi gõ được chèn vào trang) -----
const chuSach = (s, n) => String(s == null ? "" : s).replace(/[<>"'&`\\\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
// Ấn → tộc: { mã Ấn: tộc }. data-items.js nạp trước file này
const ANTOC = Object.fromEntries(Object.values(ITDB).filter(v => v[2] === "n").map(v => { const n = v[0].replace(/ Emblem$/, ""); return [v[1], Object.keys(TBP).find(t => t.toLowerCase() === n.toLowerCase())]; }).filter(v => v[1]));
function sachBai(x) {
  if (!x || typeof x !== "object" || !/^x[a-z]$/.test(x.ma)) return null;
  const cap = Array.from({ length: 8 }, (_, i) => {
    const o = (Array.isArray(x.cap) && x.cap[i]) || {}, co = new Set(), oDa = new Set(), u = [];
    (Array.isArray(o.u) ? o.u : []).forEach(q => {
      if (!Array.isArray(q)) return;
      const [r, c, n, s] = q, k = r + "," + c;
      if (![0, 1, 2, 3].includes(r) || ![0, 1, 2, 3, 4, 5, 6].includes(c) || !Object.hasOwn(COST, n) || co.has(n) || oDa.has(k)) return;
      co.add(n); oDa.add(k); u.push([r, c, n, [1, 2, 3].includes(s) ? s : 1]);
    });
    return { u, roll: o.roll ? 1 : 0, ghi: chuSach(o.ghi, 160) };
  });
  const doc = {};
  Object.entries(x.doc || {}).forEach(([u, ds]) => {
    if (!Object.hasOwn(COST, u) || !Array.isArray(ds)) return;
    const l = [...new Set(ds)].filter(f => Object.hasOwn(ITALL, f)).slice(0, 3);
    if (l.length) doc[u] = l;
  });
  // Ấn: anT[tướng] = [mã Ấn]. Tướng có sẵn tộc đó thì không gắn được; đồ + Ấn tối đa 3 ô
  const anT = {};
  Object.entries(x.anT || {}).forEach(([u, ds]) => {
    if (!Object.hasOwn(COST, u) || !Array.isArray(ds)) return;
    const l = [...new Set(ds)].filter(f => Object.hasOwn(ANTOC, f) && !(UTR[u] || []).includes(ANTOC[f])).slice(0, 3 - (doc[u] || []).length);
    if (l.length) anT[u] = l;
  });
  const tuong = u => (typeof u === "string" && Object.hasOwn(COST, u) ? u : "");
  return {
    ma: x.ma, ten: chuSach(x.ten, 40) || "Bài của tôi", mau: MAU_BAI.includes(x.mau) ? x.mau : MAU_BAI[0], carry: tuong(x.carry), tank: tuong(x.tank),
    kc: (Array.isArray(x.kc) ? x.kc : []).map(tuong).filter(Boolean), kt: (Array.isArray(x.kt) ? x.kt : []).map(tuong).filter(Boolean),      // người chơi đã bỏ ⭐ / 🛡 con này: đừng đoán lại
    cap, doc, anT, loi: [...new Set(Array.isArray(x.loi) ? x.loi : [])].filter(n => Object.hasOwn(AV, n) || AUG.some(a => a.n === n)).slice(0, 12), ghi: chuSach(x.ghi, 200),
  };
}
function docBai() {
  const F = window.BAI_FILE || {};
  let L = {};
  try { L = JSON.parse(localStorage.getItem(BAI_KEY) || "{}") || {}; } catch (_) {}
  const g = (+L.luc || 0) > (+F.luc || 0) ? L : F, ma = new Set();
  const bai = (Array.isArray(g.bai) ? g.bai : []).map(sachBai).filter(x => x && !ma.has(x.ma) && ma.add(x.ma)).slice(0, BAI_MAX);
  const an = [...new Set(Array.isArray(g.an) ? g.an : [])].filter(k => BAI_SAN.includes(k));      // bài có sẵn người chơi đã bỏ
  return { luc: +g.luc || 0, bai, an, moiHonFile: g === L };
}
const BAI_SAN = Object.keys(BR);       // các bài có sẵn (trước khi thêm bài tự chế / bỏ bớt)
const BAI = docBai();

// ----- Luật xếp bàn dùng chung (trang xếp bài cũng gọi) -----
const choNgoi = u => (u === "Baron Nashor" ? 2 : 1);
const soCho = us => us.reduce((s, x) => s + choNgoi(x[2]), 0);
const choCap = row => SLOTS[row] || 3;                                        // Cấp 1–2: tối đa 3
const GIA_CAP = [1, 3, 3, 3, 4, 5, 7, 7];                                       // tướng đắt nhất tool tự điền ở mỗi ô cấp
// anT: Ấn đang gắn { tướng: [mã Ấn] } → tướng đó tính thêm tộc của Ấn
const demToc = (us, anT) => { const d = {}; new Set(us).forEach(u => [...(UTR[u] || []), ...((anT || {})[u] || []).map(f => ANTOC[f])].forEach(t => { d[t] = (d[t] || 0) + 1; })); return d; };
const mocToc = t => (t === "Heartsteel" || t === "R&B" ? [1, ...(TBP[t] || [])] : TBP[t] || [1]);
// Ô trống hợp vai: đỡ đòn hàng 1 từ giữa ra, đánh xa hàng 4 từ góc vào
function oTrong(us, u, muon) {
  const ban = new Set(us.map(x => x[0] + "," + x[1])), tr = (r, c) => !ban.has(r + "," + c);
  if (muon && tr(muon[0], muon[1])) return [muon[0], muon[1]];
  const t = dungTruoc(u);
  for (const r of t ? [0, 1, 2, 3] : [3, 2, 1, 0]) for (const c of t ? [3, 2, 4, 1, 5, 0, 6] : [0, 6, 1, 5, 2, 4, 3]) if (tr(r, c)) return [r, c];
  return null;
}
// Điền các ô cấp còn thiếu tướng. Trả về 8 bàn [[r, c, tên, sao, tự điền?]].
// Lấy con ở cấp gần nhất đã xếp (vừa tầm giá) trước, thiếu nữa thì con chung nhiều tộc nhất, không lấy con phải mở khóa.
function dienBai(b) {
  const goc = b.cap.map(o => o.u.map(x => [...x])), co = goc.map(u => u.length > 0);
  if (!co.some(Boolean)) return goc;
  const cuoi = [...goc].reverse().find(u => u.length), toc = demToc(cuoi.map(x => x[2]), b.anT);
  const them = Object.keys(COST).filter(u => !MO_TUONG[u] && UTR[u])
    .map(u => [u, UTR[u].reduce((s, t) => s + (toc[t] || 0), 0)]).sort((a, c) => c[1] - a[1] || COST[c[0]] - COST[a[0]] || a[0].localeCompare(c[0])).map(x => x[0]);
  return goc.map((u0, row) => {
    const us = u0, het = choCap(row);
    const gan = goc.map((_, i) => i).filter(i => i !== row && co[i]).sort((a, c) => Math.abs(a - row) - Math.abs(c - row) || c - a);
    const nguon = gan.flatMap(i => b.cap[i].u.map(x => ({ x, i })));
    const dua = (n, sao, o) => {
      if (us.some(x => x[2] === n) || soCho(us) + choNgoi(n) > het || COST[n] > GIA_CAP[row]) return;
      const p = oTrong(us, n, o);
      if (p) us.push([p[0], p[1], n, sao, 1]);
    };
    nguon.forEach(({ x, i }) => { if (!(MO_TUONG[x[2]] && i > row)) dua(x[2], i > row ? 1 : x[3], x); });      // tướng khóa chỉ mang từ cấp dưới lên
    // còn thiếu: cả đỡ đòn lẫn đánh xa, luân phiên theo vai đang ít hơn
    const con = them.filter(n => COST[n] <= GIA_CAP[row]);
    while (soCho(us) < het && con.length) {
      const f = us.filter(x => dungTruoc(x[2])).length, i = Math.max(0, con.findIndex(n => dungTruoc(n) === (f * 2 <= us.length) && !us.some(x => x[2] === n)));
      dua(con.splice(i, 1)[0], 1);
    }
    return us;
  });
}
const nhomDo = ds => {                                                       // đồ của 1 tướng thuộc nhóm nào: A / M / T
  const d = { A: 0, M: 0, T: 0 };
  ds.forEach(f => (ITALL[f][3] || "").split("").forEach(k => { d[k] += 1 / ITALL[f][3].length; }));
  return d.T > d.A && d.T > d.M ? "T" : d.M > d.A ? "M" : "A";
};
const NHAN = { A: AD, M: AP, T: TK };
// Chủ lực / đỡ đòn chính người chơi chưa chọn → đoán từ bàn cuối
function chinhBai(b, ban) {
  // Chỉ đoán trong tướng người chơi tự xếp (ô cấp cao có xếp tay), không lấy con tool điền; thiếu hẳn đỡ đòn mới mượn con tool điền
  const i = [6, 5, 4, 7, 3, 2, 1, 0].find(q => b.cap[q].u.length), ten = i === undefined ? [] : b.cap[i].u.map(x => x[2]), ca = i === undefined ? [] : ban[i].map(x => x[2]);
  const dat = l => l.sort((x, y) => (b.doc[y] || []).length - (b.doc[x] || []).length || COST[y] - COST[x])[0] || "";
  const kc = b.kc || [], kt = b.kt || [], duoc = ten.filter(u => u !== b.tank && !kc.includes(u));
  const carry = b.carry || dat(duoc.filter(u => !dungTruoc(u))) || dat([...duoc]) || dat([...ten]);      // bài luôn phải có chủ lực
  const tank = b.tank && b.tank !== carry ? b.tank : dat(ten.filter(u => u !== carry && !kt.includes(u) && dungTruoc(u))) || dat(ca.filter(u => u !== carry && !kt.includes(u) && dungTruoc(u)));
  return { carry, tank };
}
const doTen = f => ITALL[f][0];
const DO_CHONG = ["da_gargoylestoneplate", "da_spiritvisage", "da_warmogsarmor"], DO_CT = { ad: ["da_guinsoosrageblade", "da_infinityedge", "da_lastwhisper"], ap: ["da_jeweledgauntlet", "da_guinsoosrageblade", "da_voidstaff"] };

// ----- Đổ 1 bài vào các bảng -----
function napBai(b, cot) {
  const k = b.ma, ban = dienBai(b), { carry, tank } = chinhBai(b, ban);
  if (!carry) return;
  BAI_TC[k] = b;
  const cuoi = ban[6], tatCa = [...new Set(ban.flatMap(u => u.map(x => x[2])))];
  // Đồ: món người chơi chọn; chủ lực / đỡ đòn bỏ trống thì lấy đồ chuẩn sẵn có của tướng đó
  const ub = UB_BAI[k] = {};
  Object.entries(b.doc).forEach(([u, ds]) => { ub[u] = ds.map(f => [f, doTen(f)]); });
  const ap = /Arcanist|Prodigy|Encore/.test((UTR[carry] || []).join());
  if (!ub[carry] && !(UB[carry] || []).length) ub[carry] = DO_CT[ap ? "ap" : "ad"].map(f => [f, doTen(f)]);
  if (tank && !ub[tank]) ub[tank] = ((UB[tank] || []).length ? UB[tank] : DO_CHONG.map(f => [f, doTen(f)]));
  Object.entries(b.anT || {}).forEach(([u, l]) => { if (ub[u]) ub[u] = ub[u].slice(0, 3 - l.length); });      // chừa ô cho Ấn
  const doCua = u => ub[u] || UB[u] || [];
  Object.entries(ub).forEach(([u, ds]) => {
    if (!UB[u]) UB[u] = ds;                                                   // tướng chưa bài nào có đồ chuẩn
    ds.forEach(([f, t]) => { IVN[t] = f; INM[f] = t; if (!REC[f]) REC[f] = [ITALL[f][1], ITALL[f][2]]; });
  });
  const nhom = nhomDo(doCua(carry).map(x => x[0]));
  GRP[k] = nhom === "M" ? "ap" : "ad";
  CARRY[k] = carry; TANKFIRST[k] = false;
  const dau = u => ban.findIndex(us => us.some(x => x[2] === u));             // ô cấp đầu tiên có tướng u
  // Người cầm hộ: con đứng trước đó lâu nhất, cùng vai, không còn trên bàn khi chủ lực / đỡ đòn vào
  const hold = HOLD[k] = {};
  [carry, tank].filter(Boolean).forEach(chu => {
    const d = dau(chu), dem = {};
    ban.slice(0, Math.max(0, d)).forEach(us => us.forEach(([, , u]) => { if (dungTruoc(u) === dungTruoc(chu) && !b.doc[u] && !hold[u] && u !== carry && u !== tank) dem[u] = (dem[u] || 0) + 1; }));
    const ai = Object.keys(dem).sort((x, y) => ban[d].some(q => q[2] === x) - ban[d].some(q => q[2] === y) || dem[y] - dem[x] || COST[x] - COST[y])[0];
    if (ai) hold[ai] = chu;
  });
  const nhan = (u, us) => {
    if (u === carry) return NHAN[nhom === "T" ? "A" : nhom];
    if (u === tank) return TK;
    if (b.doc[u]) return b.doc[u].map(doTen);
    if (hold[u] && !us.some(x => x[2] === hold[u])) return hold[u] === tank ? TK : NHAN[nhom === "T" ? "A" : nhom];
    return null;
  };
  // Bàn cờ + ô cấp
  const hex = HEX[k] = {}, vao = i => ban[i].map(x => x[2]).filter(u => !(ban[i - 1] || []).some(x => x[2] === u));
  const xa = [5, 6, 4, 7, 3, 2, 1, 0].find(i => b.cap[i].roll), dich = i => {
    const l = [carry, tank, ...ban[i].map(x => x[2]).sort((x, y) => COST[y] - COST[x])].filter((u, j, a) => u && a.indexOf(u) === j && ban[i].some(x => x[2] === u));
    return l.slice(0, 3).join(" · ");
  };
  const DAU = ["Đầu trận", "Lên Cấp 4", "Lên Cấp 5", "Lên Cấp 6", "Lên Cấp 7", "Lên Cấp 8", "Lên Cấp 9", "Lên Cấp 10"];
  NOW_TIPS[k] = []; ECO[k] = [];
  ban.forEach((us, i) => {
    const o = b.cap[i], tu = us.filter(x => x[4]).map(x => x[2]);
    const cells = us.map(([r, c, u]) => [r, c, u]), t = demToc(us.map(x => x[2]), b.anT);
    [["Rock", "Aatrox", 1], ["Beach Pop", "Nhạc cụ", 2]].forEach(([toc, s, r]) => {                 // triệu hồi: không tốn chỗ
      if ((t[toc] || 0) < 3) return;
      const p = [r, 3 - r, 0].flatMap(h => [3, 2, 4, 1, 5, 0, 6].map(c => [h, c])).find(q => !cells.some(x => x[0] === q[0] && x[1] === q[1]));
      if (p) cells.push([p[0], p[1], s]);
    });
    hex[i] = { u: cells, tip: tu.length ? "Bạn chưa xếp đủ cấp này, tool tự điền: " + tu.join(", ") + "." : "" };
    const v = i ? vao(i) : us.map(x => x[2]);
    const sau = [...new Set(ban.slice(i + 1).flatMap(q => q.map(x => x[2])))].filter(u => !us.some(x => x[2] === u) && COST[u] <= GIA_CAP[i]).slice(0, 4);
    N.push({ b: k, c: cot, row: i, ch: us.map(([, , u, s]) => { const l = nhan(u, us); return l ? [u, s, [...l]] : [u, s]; }), bench: sau, note: o.ghi });
    const them = v.length ? (i ? "Thêm " : "Mua ") + v.join(", ") : "";
    const eco = !o.roll ? "KHÔNG roll" : i === xa ? `XẢ TIỀN CHÍNH (~50v)! Roll ${dich(i)}` : `Roll con nào còn 1★`;
    ECO[k].push([o.roll ? "r" : "s", [DAU[i], eco, them].filter(Boolean).join(" · ")]);
    const anO = Object.entries(b.anT || {}).filter(([u]) => us.some(x => x[2] === u)).flatMap(([u, l]) => l.map(f => `Có Ấn ${TVI0[ANTOC[f]] || ANTOC[f]} thì gắn cho ${u}`));
    NOW_TIPS[k].push([o.ghi, ...anO, them ? `${DAU[i]} · ${them}` : DAU[i], o.roll ? eco : "KHÔNG roll · giữ vàng lấy lãi",
      ...Object.entries(hold).filter(([h, c]) => us.some(x => x[2] === h) && !us.some(x => x[2] === c)).map(([h, c]) => `${h} cầm hộ đồ của ${c}`)].filter(Boolean));
  });
  const nhanO = l => l.map(([r, c, u]) => `${u} (hàng ${r + 1}, ô ${c + 1})`);
  POS[k] = { f: nhanO(cuoi.filter(x => x[0] < 2)), b: nhanO(cuoi.filter(x => x[0] > 1)), tip: `Chủ lực ${carry}${tank ? ` · đỡ đòn chính ${tank}` : ""}.` };
  // Mở bài, mảnh đồ
  const mo = [...new Set(ban.slice(0, 3).flatMap(us => us.map(x => x[2])))].filter(u => COST[u] <= 3 && !MO_TUONG[u]).slice(0, 5);
  const demManh = {};
  [...doCua(carry), ...doCua(carry), ...(tank ? doCua(tank) : [])].forEach(([f]) => ITALL[f].slice(1, 3).forEach(m => { demManh[m] = (demManh[m] || 0) + 1; }));
  IR[k] = Object.keys(demManh).sort((x, y) => demManh[y] - demManh[x]).slice(0, 4);
  const loiVN = b.loi.map(n => (AV[n] || [n])[0]);
  WTP[k] = {
    augs: b.loi, augTxt: loiVN.slice(0, 4).join(" · ") || "(bạn chưa chọn lõi)", units: mo, minU: Math.min(3, mo.length || 1), unitTxt: mo.join(" · "),
    items: IR[k], itemTxt: IR[k].join(" · "), needAug: false, note: b.ghi || "Bài bạn tự chế: chưa có thống kê, tool không biết mạnh hay yếu.",
  };
  // Lõi: người chơi chọn → lõi Ấn của tộc chính → lõi chung mà nhiều bài có sẵn cùng khuyên
  const toc = demToc(cuoi.map(x => x[2]), b.anT), coAn = Object.entries(b.anT || {}).filter(([u]) => tatCa.includes(u)).flatMap(([u, l]) => l.map(f => [ANTOC[f], u])), tr = Object.keys(toc).filter(t => TBP[t] && toc[t] >= mocToc(t)[0]).sort((x, y) => toc[y] - toc[x]);
  if (!tr.length) tr.push(...Object.keys(toc).slice(0, 2));
  coAn.forEach(([t]) => { const i = tr.indexOf(t); if (i >= 0) tr.splice(i, 1); tr.unshift(t); });      // tộc người chơi định gắn Ấn: đứng đầu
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
  // Ấn: tộc nào thêm 1 là lên mốc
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
    const kh = us.map(x => x[2]).filter(u => MO_TUONG[u]);
    if (!kh.length) return;
    const co = new Set(us.map(x => x[2])), ds = [];
    [...ban.slice(0, row).reverse(), ...ban.slice(row + 1)].forEach(q => q.forEach(x => ds.push(x[2])));
    const hop = u => (UTR[u] || []).reduce((s, t) => s + (toc[t] || 0), 0);
    ds.push(...Object.keys(COST).filter(u => UTR[u]).sort((x, y) => hop(y) - hop(x) || COST[y] - COST[x]));
    const the = [...new Set(ds)].filter(u => !co.has(u) && !MO_TUONG[u] && COST[u] <= GIA_CAP[row]);
    // Mỗi tướng khóa 1 danh sách RIÊNG (không trùng nhau) nên luôn đủ người, và số cách thử không phình to
    const so = kh.length <= 2 ? 4 : kh.length <= 4 ? 3 : kh.length <= 6 ? 2 : 1;
    const vai = kh.map(() => []);
    // Ưu tiên con giúp ĐỦ điều kiện mở khóa (đúng tộc cần / bật thêm hệ), rồi mới tới cùng vai và cùng tộc với bài
    // Con đứng đầu danh sách: chỉ xét điều kiện của chính tướng khóa đó (các con khác coi như đã mở); mấy con sau: xét mọi tướng khóa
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
  BR[k] = [b.ten, b.mau, "Bài của bạn" + (xa !== undefined ? ` · Xả ở ${ROWS[xa].l}` : "") + ` · chủ lực ${carry}`, `★ Mở ${mo.slice(0, 4).join(" · ")} · đồ ${IR[k].slice(0, 3).join(" · ")}`];
}
// Tướng trong bài giúp đủ điều kiện mở `u` (đừng bán trước khi mở xong)
function canMoTu(u, ban, z) {
  const m = MO_TUONG[u], dk = typeof m.dk === "string" ? MOKHOA[m.dk] : m.dk, s = new Set();
  (Array.isArray(dk) ? dk : []).forEach(d => ban.slice(0, z).forEach(us => us.forEach(x => {
    if (((d.con || d.sao) && coTocMk(x[2], d.toc)) || (d.san && d.san.includes(x[2])) || (d.u && d.u.includes(x[2]))) s.add(x[2]);
  })));
  s.delete(u);
  return [...s];
}
function camMo(toc, ban, z) {
  const l = [...new Set(ban.slice(0, z + 1).flatMap(us => us.map(x => x[2])))].filter(u => coTocMk(u, toc) && !MO_TUONG[u]);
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
  EARLYU[k] = new Set(N.filter(n => n.b === k && n.row <= 4).flatMap(n => [...n.ch.map(c => c[0]), ...n.bench]).filter(u => COST[u] <= 3));
  EARLYU[k].forEach(u => { if (!EU.includes(u)) EU.push(u); });
});
EU.sort((a, b) => COST[a] - COST[b] || a.localeCompare(b));

// ----- Bài có sẵn người chơi đã bỏ: gỡ khỏi mọi bảng chọn / tư vấn (dữ liệu gốc trong data-comps.js còn nguyên, bật lại được) -----
const BAI_BO = {};                    // mã → [tên, màu, tướng Cấp 9] để vẽ thẻ "Đã bỏ"
if (Object.keys(BR).length > BAI.an.length) {        // luôn còn ít nhất 1 bài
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
  localStorage.setItem(BAI_KEY, JSON.stringify(g));                           // hết chỗ thì báo lỗi ra ngoài, đừng im lặng
  BAI.luc = g.luc; BAI.bai = g.bai; BAI.an = g.an; BAI.moiHonFile = true;
  return guiBai();
}
// Gửi cho chup.py ghi ra file (điện thoại / máy tính cùng thấy). Chưa bật TFT Coach thì giữ trên máy này, lần sau nối được sẽ gửi.
function guiBai() {
  if (NOLIVE || !BAI.moiHonFile) return Promise.resolve(false);
  return fetch(LIVE_URL + "/bai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ luc: BAI.luc, bai: BAI.bai, an: BAI.an }) })
    .then(r => { if (r.ok) BAI.moiHonFile = false; return r.ok; }).catch(() => false);
}
// Trang kia vừa thêm / sửa bài: tải lại 1 lần để thấy (nhớ số hiệu nên không tải lại mãi; đang xếp bài dở thì thôi)
function baiDoi(luc) {
  if (NOLIVE || !luc || luc <= BAI.luc || document.body.classList.contains("xepbai")) return false;
  try { if (sessionStorage.getItem("tftBaiTai") === String(luc)) return false; sessionStorage.setItem("tftBaiTai", luc); } catch (_) { return false; }
  location.reload();
  return true;
}
