// ===== Trang "Bài của tôi": người chơi tự xếp bài bằng cách bấm hình =====
// Bấm tướng ở lưới = thả vào bàn (tool chọn chỗ hợp vai) · bấm con trên bàn = chọn (đổi sao, 1 trong 2 tướng, đồ, vai) · bấm ô khác = chuyển chỗ.
// Lưu xong trang tải lại, custom.js đổ bài vào các bảng như bài có sẵn. Bài đang xếp dở nằm ở localStorage "tftBaiNhap".
const BLD = { b: null, cap: 5, dpIdx: -1, chon: "", chonPos: "", chonPhu: false, chonToc: false, moThaToc: false, boDo: 0, gia: 0, toc: "", hieu: "", loc: {}, xoa: "", bao: "", vai: "", mucLoi: false, mucNe: false, mucTc: false };
const NHAP_KEY = "tftBaiNhap";
const bld = document.createElement("div");
bld.id = "bld"; bld.hidden = true;
bld.setAttribute("role", "dialog"); bld.setAttribute("aria-modal", "true"); bld.setAttribute("aria-label", "Bài của tôi");
document.body.appendChild(bld);

const TEN_CAP = ["Đầu", "4", "5", "6", "7", "8", "9", "10"];
const maMoi = () => { const co = new Set(BAI.bai.map(x => x.ma)); return [..."abcdefghijklmnopqrstuvwxyz"].map(c => "x" + c).find(m => !co.has(m) && !BR[m]) || ""; };
const banSao = o => JSON.parse(JSON.stringify(o));
const baiTrang = () => ({ ma: maMoi(), ten: "", mau: MAU_BAI[BAI.bai.length % MAU_BAI.length], carry: "", tank: "", carry2: "", tank2: "", kc: [], kt: [], tocChinh: [], anT: {}, cap: Array.from({ length: 8 }, (_, i) => ({ u: [], roll: i === 5 || i === 6 ? 1 : 0, ghi: "" })), doc: {}, doc2: {}, doNe: [], loi: [], ghi: "" });
// Chép từ bài có sẵn: bàn cờ (giữ cả cặp "A / B"), sao, đồ, lõi.
function chepBai(k) {
  const x = baiTrang();
  x.ten = "Bản của tôi: " + BR[k][0].split(" (")[0]; x.carry = CARRY[k] || "";
  x.cap = x.cap.map((o, i) => {
    const sao = {}, n = N.find(q => q.b === k && q.row === i), co = new Set();
    ((n && n.ch0) || []).forEach(c => split(c[0]).forEach(u => { sao[u] = c[1]; }));
    const u = ((HEX[k][i] || {}).u || []).map(([r, c, t]) => {
      const ps = split(t).filter(v => COST[v]).slice(0, 2);
      if (!ps.length || co.has(ps[0])) return null;
      co.add(ps[0]);
      return [r, c, ps.join(" / "), sao[ps[0]] || 1];
    }).filter(Boolean);
    return { u, roll: ((ECO[k] || [])[i] || [])[0] === "r" ? 1 : 0, ghi: "" };
  });
  dungDo(k);
  trkWant(k).forEach(w => { const l = (UB[w.u] || []).map(d => d[0]).filter(f => ITALL[f]).slice(0, 3); if (l.length) x.doc[w.u] = l; if (w.tk && w.u !== x.carry && !x.tank) x.tank = w.u; });
  dungDo(sel);
  x.loi = ((AB[k] || {}).rec || []).slice(0, 8).map(r => r[0]);
  return sachBai(x);
}

const nhap = () => { try { localStorage.setItem(NHAP_KEY, JSON.stringify(BLD.b)); } catch (_) {} };
function moBld() {
  bld.hidden = false; document.body.classList.add("xepbai");
  veBld();
}
function moNhap(d) { const x = sachBai(d); if (x && !d.ten) x.ten = ""; return x; }
function docNhap() { try { const d = JSON.parse(localStorage.getItem(NHAP_KEY) || "null"); return d && d.ma && d.cap.some(o => o.u.length) ? moNhap(d) : null; } catch (_) { return null; } }
function dongBld() { bld.hidden = true; document.body.classList.remove("xepbai"); }
document.getElementById("bBai").onclick = moBld;

// ----- Hiệu ứng đặc biệt của tướng (tự đọc từ mô tả chiêu INFOU + tộc riêng INFOT, bỏ dòng chú giải) -----
const HIEU_DS = [
  ["vts", "🔥", "Giảm hồi máu", "Thiêu Đốt / Vết Thương Sâu (giảm hồi máu địch)", /Vết Thương Sâu|Thiêu Đốt|giảm hồi máu/],
  ["giap", "🛡💔", "Giảm giáp", "Phân Tách / giảm Giáp địch (Mùa 19 không có tướng giảm giáp — dùng Cung Xanh / Giáp Vai Nguyệt Thần)", /Phân Tách|giảm Giáp|Giảm Giáp/],
  ["kp", "🔮💔", "Giảm kháng phép", "Cào Xé / giảm hoặc bỏ qua Kháng Phép địch", /Cào Xé|giảm Kháng Phép|Giảm Kháng Phép|Bỏ qua \d+% Kháng Phép/],
  ["cc", "⚡", "Khống chế", "Làm Choáng / Hất tung / Khiêu Khích", /Làm [Cc]hoáng|[Hh]ất tung|Khiêu Khích/],
  ["sy", "⬇", "Suy yếu", "Suy Yếu (giảm ST địch) / Tổn Thương / Làm Chậm / Cướp chỉ số", /Suy Yếu|Tổn Thương|Làm Chậm|đánh cắp.*Sức Mạnh/],
  ["buff", "💚", "Buff đội", "Hồi máu / Lá Chắn / Tốc đánh / Chống chịu cho đồng minh", /(?:đồng minh|đồng đội|Đội của bạn|Bạn Nhảy).*(?:Lá Chắn|Tốc Độ Đánh|Hồi máu|hồi .*[Mm]áu|Chống Chịu|Năng Lượng)|Lá Chắn cho \d+.*đồng minh|Màn Sương/],
];
const _hieuSach = m => String(m || "").split("\n").filter(l => !/^(Thiêu Đốt|Vết Thương Sâu|Phân Tách|Cào Xé|Suy Yếu|Tổn Thương|Hiệu Ứng Bất Lợi):/.test(l.trim())).join("\n");
const U_HIEU = (() => {
  const mp = {};
  if (typeof INFOU === "undefined") return mp;
  Object.entries(INFOU).forEach(([u, v]) => {
    const txt = _hieuSach(v.m) + "\n" + (v.q || []).map(q => _hieuSach((INFOT[q] || {}).m)).join("\n");
    const l = HIEU_DS.filter(h => h[4].test(txt)).map(h => h[0]);
    if (l.length) mp[u] = l;
  });
  return mp;
})();
const HIEU_MAP = Object.fromEntries(HIEU_DS.map(h => [h[0], h]));

// ----- Danh sách bài -----
const matBai = us => `<span class="bmat">${us.map(u => `<img src="${face(u)}" alt="${esc(u)}" title="${esc(u)}" style="border-color:${KC[COST[u]]}" loading="lazy" ${FBI}>`).join("")}</span>`;
const cuoiBai = b => (dienBai(b)[6] || []).map(x => tenChinh(x[2])).filter(u => COST[u]).sort((x, y) => COST[y] - COST[x]);
function dsHtml() {
  const the = BAI.bai.map(b => `<div class="bthe" style="--c:${b.mau}"><b>${esc(b.ten)}</b>${matBai(cuoiBai(b))}
    <div class="bnut">${BLD.xoa === b.ma
      ? `<span>Xóa hẳn bài này?</span><button type="button" class="do" data-bx="xoa2" data-v="${b.ma}">Xóa</button><button type="button" data-bx="thoi">Thôi</button>`
      : `<button type="button" class="chinh" data-bx="choi" data-v="${b.ma}">▶ Chơi bài này</button><button type="button" data-bx="sua" data-v="${b.ma}">✏️ Sửa</button><button type="button" data-bx="doi" data-v="${b.ma}">Nhân bản</button>${Object.keys(BR).length > 1 ? `<button type="button" data-bx="xoa" data-v="${b.ma}" aria-label="Xóa ${esc(b.ten)}">🗑 Xóa</button>` : ""}`}</div></div>`).join("");
  const san = Object.keys(BR).filter(k => !BAI_TC[k]);
  const tong = Object.keys(BR).length, day = BAI.bai.length >= BAI_MAX, dg = docNhap();
  const doDang = dg ? `<div class="bthe do3" style="--c:${dg.mau}"><b>Đang xếp dở: ${esc(dg.ten || "chưa đặt tên")}</b>${matBai(cuoiBai(dg))}<div class="bnut"><button type="button" class="chinh" data-bx="tiep">Xếp tiếp</button><button type="button" data-bx="boNhap">Bỏ bài dở</button></div></div>` : "";
  const drvOn = typeof drvDaLogin === "function" && drvDaLogin();
  const drvBtn = `<button type="button" class="${drvOn ? "bdrv on" : "bdrv"}" data-bx="drive" title="Đồng bộ bài tự chế qua Google Drive bằng Mã đăng nhập + Mật khẩu">${drvOn ? `☁ Drive: ${esc(DRV.user)}` : "☁ Đồng bộ Drive"}</button>`;
  return `<div class="bhd"><b>Bài của tôi</b>${drvBtn}<button type="button" class="bdong" data-bx="dong">Đóng ✕</button></div>
  <div class="bcuon"><div class="bds">${BLD.bao ? `<p class="bbao" role="status">${esc(BLD.bao)}</p>` : ""}
    ${doDang}${the}
    ${day ? `<p class="bbao">Đã đủ ${BAI_MAX} bài. Xóa bớt rồi mới thêm được.</p>` : `<button type="button" class="bmoi" data-bx="moi">➕ Xếp bài mới từ đầu</button>`}
    ${san.length ? `<h3>Bài có sẵn</h3><div class="bsan">${san.map(k => `<div class="bthe" style="--c:${BR[k][1]}"><b>${esc(BR[k][0])}</b>${matBai(((HEX[k][6] || {}).u || []).map(x => split(x[2])[0]).filter(u => COST[u]))}
      <div class="bnut">${day ? "" : `<button type="button" data-bx="chep" data-v="${k}">Chép rồi sửa</button>`}${tong > 1 ? `<button type="button" data-bx="boSan" data-v="${k}" aria-label="Bỏ ${esc(BR[k][0])}">🗑 Bỏ</button>` : ""}</div></div>`).join("")}</div>` : ""}
    ${BAI.an.length ? `<h3>Đã bỏ</h3><div class="bsan">${BAI.an.map(k => `<div class="bthe bbo" style="--c:${BAI_BO[k][1]}"><b>${esc(BAI_BO[k][0])}</b>${matBai(BAI_BO[k][2])}<div class="bnut"><button type="button" data-bx="hien" data-v="${k}">↩ Hiện lại</button></div></div>`).join("")}</div>` : ""}
  </div></div>`;
}

// ----- Bàn cờ của ô cấp đang xếp (Đội chính: dpIdx = -1 · Đội dự phòng #1..#4: dpIdx = 0..3) -----
const dpsArr = (i = BLD.cap) => { const o = BLD.b.cap[i]; if (!Array.isArray(o.dps)) o.dps = o.dp ? [o.dp] : []; delete o.dp; return o.dps; };
const dpObj = () => {
  const arr = dpsArr();
  const idx = Math.max(0, Math.min(3, BLD.dpIdx));
  while (arr.length <= idx) arr.push({ ten: "", u: [], toc: [] });
  return arr[idx];
};
const capNay = () => BLD.dpIdx >= 0 ? ((dpsArr()[BLD.dpIdx] || {}).u || []) : BLD.b.cap[BLD.cap].u;
const setCapNay = l => { if (BLD.dpIdx >= 0) dpObj().u = l; else BLD.b.cap[BLD.cap].u = l; };
function banDang(dien) {
  return BLD.dpIdx >= 0 ? dienDuPhong(BLD.b, BLD.cap, dien, BLD.dpIdx) : dien[BLD.cap];
}
function oChon() {
  const l = capNay();
  if (BLD.chonPos) {
    const [r, c] = BLD.chonPos.split(",").map(Number);
    const f = l.find(q => q[0] === r && q[1] === c);
    if (f) return f;
  }
  return BLD.chon ? l.find(q => tenChinh(q[2]) === BLD.chon) : null;
}
function banHtml(us) {
  const { carry, tank, carry2, tank2 } = BLD.ch, o = [], selX = oChon();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const x = us.find(q => q[0] === r && q[1] === c), st = `left:${6 + c * 50 + (r % 2 ? 25 : 0)}px;top:${6 + r * 41}px`;
    if (!x) { o.push(`<button type="button" class="hx emp" style="${st}" data-bo="${r},${c}" aria-label="Ô trống hàng ${r + 1} cột ${c + 1}"></button>`); continue; }
    const [, , raw, s, tu] = x;
    const isSel = selX && !tu && selX[0] === r && selX[1] === c;
    if (laOToc(raw)) {
      const t = tocCuaO(raw);
      o.push(`<button type="button" class="hx occ otoc${isSel ? " bchon" : ""}" style="${st};--k:#06b6d4" data-bo="${r},${c}" data-tt="t:${esc(t)}" aria-label="Bất kỳ tướng tộc ${esc(bTen(t))}"><span class="hxf"><span class="hxi otoc-i">${bAnh(t)}<span class="hxn">${esc(bTen(t))}</span></span></span><span class="hxst otoc-b">bất kỳ</span></button>`);
      continue;
    }
    const u = tenChinh(raw), u2 = tenPhu(raw);
    const vai = u === carry ? "⭐" : u === tank ? "🛡" : u === carry2 ? "☆" : u === tank2 ? "🛡₂" : "";
    const its = [...(BLD.b.doc[u] || []), ...((BLD.b.anT || {})[u] || [])];
    o.push(`<button type="button" class="hx occ${tu ? " btu" : ""}${isSel ? " bchon" : ""}" style="${st};--k:${KC[COST[u]]}" data-bo="${r},${c}" data-tt="u:${esc(u)}" aria-label="${esc(raw)} ${s} sao${tu ? ", tool tự điền" : ""}"><span class="hxf"><span class="hxi"><img src="${face(u)}" alt="" ${FBI}><span class="hxn">${esc(SHORT_NM[u] || u)}</span></span></span>
      ${u2 ? `<span class="hxalt" style="--k2:${KC[COST[u2]]}" title="1 trong 2 tướng: ${esc(u)} hoặc ${esc(u2)}"><img src="${face(u2)}" alt="" ${FBI}></span>` : ""}
      <span class="hxst${s >= 2 ? " s2" : ""}">${vai}${tu ? "?" : s + "★"}</span>${its.length ? `<span class="hxits">${its.map(f => `<img src="${CDNI("items/" + f)}" alt="" ${FBI}>`).join("")}</span>` : ""}</button>`);
  }
  return `<div class="hgrid">${o.join("")}</div>`;
}
const bAnh = t => `<img src="https://cdn.metatft.com/file/metatft/traits/tft19_${t.toLowerCase().replace(/[^a-z0-9]/g, "")}.png" alt="" ${FBI}>`;
const bTen = t => TVI0[t] || t;
const bToc = us => {
  const d = demToc(us, BLD.b.anT);
  return Object.keys(d).map(t => { const m = mocToc(t); return { t, m, n: d[t], dat: m.filter(x => x <= d[t]).pop() || 0, ke: m.find(x => x > d[t]) || 0 }; })
    .sort((a, b) => (b.dat > 0) - (a.dat > 0) || b.m.indexOf(b.dat) - a.m.indexOf(a.dat) || b.n - a.n);
};
const cuaToi = us => us.filter(x => !x[4]).map(x => x[2]);
function bTocHtml(us, dien) {
  const l = bToc(us), bat = l.filter(x => x.dat).length, tc = BLD.b.tocChinh || [];
  const auto = tocChinhAuto(BLD.b, dien);
  const allT = [...Object.keys(TBP)].sort((a, b) => bTen(a).localeCompare(bTen(b), "vi"));
  return `<div class="btoc"><h3>Tộc kích hoạt (${bat})</h3>${l.length ? `<div class="btocl">${l.map(x => {
    const laChinh = tc.includes(x.t);
    return `<div class="btoc-i"><button type="button" data-bx="toc" data-v="${esc(x.t)}" class="${x.dat ? "on b" + (x.m.length === 1 ? 3 : !x.ke ? 3 : x.m.indexOf(x.dat) ? 2 : 1) : ""}" aria-pressed="${BLD.toc === x.t}" data-tt="t:${esc(x.t)}"><i>${bAnh(x.t)}</i><b>${x.n}</b><span>${esc(bTen(x.t))}<small>${x.m.map(v => v === x.dat ? `<u>${v}</u>` : v).join(" › ")}</small></span></button>${TOC_HOP.has(x.t) ? `<button type="button" class="bstar${laChinh ? " on" : ""}" data-bx="tc" data-v="${esc(x.t)}" aria-pressed="${laChinh}" title="${laChinh ? "Bỏ khỏi tộc chơi chính" : "Tick làm tộc chơi chính (tự điền ưu tiên tộc này)"}">${laChinh ? "★" : "☆"}</button>` : ""}</div>`;
  }).join("")}</div>` : `<p class="bgoi">Thả tướng vào bàn là tộc hiện ở đây.</p>`}
    <div class="btc"><span class="btc-l">🎯 Tộc chơi chính:</span>${tc.length
      ? tc.map(t => `<button type="button" class="btc-c on" data-bx="tc" data-v="${esc(t)}" data-tt="t:${esc(t)}" title="Bấm để bỏ"><i>${bAnh(t)}</i>${esc(bTen(t))} ✕</button>`).join("")
      : `<span class="btc-a">${auto.ds.length ? `Tự nhận từ tướng chính: ${auto.ds.map(t => `<b>${esc(bTen(t))}</b>`).join(" · ")}` : "Chưa có (chọn tướng chính hoặc tick tộc)"}</span>`}
      <button type="button" class="btc-add" data-bx="moTc">${BLD.mucTc ? "Ẩn ▲" : "+ Tick tộc"}</button></div>
    ${BLD.mucTc ? `<div class="bltoc btc-p">${allT.map(t => `<button type="button" data-bx="tc" data-v="${esc(t)}" data-tt="t:${esc(t)}" aria-pressed="${tc.includes(t)}"><i>${bAnh(t)}</i>${esc(bTen(t))}</button>`).join("")}</div>` : ""}</div>`;
}

// Bấm ⭐ / 🛡 (vai chính) hoặc ☆ / 🛡₂ (vai phụ)
function datVai(vai, kia, bo, ten) {
  const u = BLD.chon, b = BLD.b, dang = BLD.ch[vai] === u;
  const phu = vai === "carry2" || vai === "tank2";
  if (phu) {
    if (dang) b[vai] = "";
    else {
      b[vai] = u;
      ["carry", "tank", "carry2", "tank2"].forEach(k => { if (k !== vai && b[k] === u) b[k] = ""; });
    }
    veBld();
    return;
  }
  b[bo] = (b[bo] || []).filter(x => x !== u);
  if (dang) { if (b[vai] === u) b[vai] = ""; b[bo].push(u); }
  else {
    b[vai] = u;
    ["carry", "tank", "carry2", "tank2"].forEach(k => { if (k !== vai && b[k] === u) b[k] = ""; });
  }
  veBld();
  const moi = BLD.ch[vai];
  BLD.vai = !dang ? "" : moi === u ? "Bài phải có 1 chủ lực. Thêm tướng khác hoặc bấm con khác rồi chọn ⭐." : moi ? `${ten} chuyển sang ${moi} (tool chọn). Muốn con khác: bấm con đó rồi bấm nút này.` : `Bài không còn ${ten.slice(ten.indexOf(" ") + 1).toLowerCase()}.`;
  if (BLD.vai) { veBld(BLD.vai); }
}

// Bấm "Lấy luôn" thì đội bật những tộc nào: tộc mới bật / lên mốc tô xanh, có số cũ → số mới
function xemTruoc(us) {
  const cu = Object.fromEntries(bToc(cuaToi(us)).map(x => [x.t, x])), l = bToc(us.map(x => x[2])).filter(x => x.dat);
  const dpCur = BLD.dpIdx >= 0 ? (dpsArr()[BLD.dpIdx] || {}) : null;
  const tc = new Set(dpCur && (dpCur.toc || []).length ? dpCur.toc : (BLD.b.tocChinh || []));
  const tang = x => x.dat > ((cu[x.t] || {}).dat || 0);
  l.sort((a, b) => tc.has(b.t) - tc.has(a.t) || tang(b) - tang(a));
  return `<div class="bxt"><b>Lấy luôn thì bật ${l.length} tộc:</b><div>${l.map(x => { const n = (cu[x.t] || { n: 0 }).n; return `<span class="${tang(x) ? "moi" : ""}" data-tt="t:${esc(x.t)}"><i>${bAnh(x.t)}</i>${tc.has(x.t) ? "★ " : ""}${esc(bTen(x.t))} <b>${n !== x.n ? `${n} → ${x.n}` : x.n}</b></span>`; }).join("")}</div></div>`;
}

// ----- Khung thông tin khi rê chuột vào tộc / tướng / đồ / lõi (điện thoại: nhấn giữ) -----
const ttHoi = s => /(^|[^\p{L}])\?/u.test(s) ? `<p class="tts">Dấu ? là số nguồn không ghi rõ.</p>` : "";
const CSO = { AP: "SMPT", AD: "SMCK", HP: "Máu tối đa", AR: "Giáp", MR: "Kháng Phép", AS: "Tốc Độ Đánh" };
const CSOD = { AP: "Sức Mạnh Phép Thuật", AD: "Sức Mạnh Công Kích" };
const ttSo = s => ttDong(s).replace(/\{(\w+)\}/g, (_, n) => `<em class="cs c${n}">${CSO[n] || n}</em>`);
const ttChu = s => { const l = [...new Set([...s.matchAll(/\{(\w+)\}/g)].map(x => x[1]))], d = l.filter(n => CSOD[n]);
  return `<p class="tts">${/\d\/\d/.test(s) ? "Số a/b/c = 1★/2★/3★. " : ""}${d.map(n => `<em class="cs c${n}">${CSO[n]}</em> ${CSOD[n]}: đồ cho +50% thì số đó tăng 50%. `).join("")}${l.length ? "Số không có nhãn thì đồ không làm tăng." : ""}</p>`; };
const ttDong = s => esc(s).replace(/\n/g, "<br>");
// Icon SVG gọn cho 7 chỉ số tướng (Máu, Giáp, Kháng phép, Sát thương, Tốc đánh, Tầm, Năng lượng)
const ST_IC = {
  hp: '<svg viewBox="0 0 16 16"><path fill="#4ade80" d="M8 14s-5.5-3.4-5.5-7.4A3.3 3.3 0 0 1 8 4.4a3.3 3.3 0 0 1 5.5 2.2C13.5 10.6 8 14 8 14z"/></svg>',
  ar: '<svg viewBox="0 0 16 16"><path fill="#fbbf24" d="M8 1.5 2.5 3.8v4.1c0 3.3 2.3 5.8 5.5 6.6 3.2-.8 5.5-3.3 5.5-6.6V3.8L8 1.5z"/></svg>',
  mr: '<svg viewBox="0 0 16 16"><path fill="#c084fc" d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm0 2.5a4 4 0 0 1 0 8V4z"/></svg>',
  ad: '<svg viewBox="0 0 16 16"><path fill="#fb923c" d="M13.5 2.5 9.8 3.2 4.7 8.3 3.5 7.1 2.4 8.2l2 2-2.2 2.2 1.4 1.4 2.2-2.2 2 2 1.1-1.1-1.2-1.2 5.1-5.1.7-3.7z"/></svg>',
  as: '<svg viewBox="0 0 16 16"><path fill="#facc15" d="M9.2 1.5 3.3 9h4.1l-.6 5.5L12.7 7H8.6l.6-5.5z"/></svg>',
  rg: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5" fill="none" stroke="#38bdf8" stroke-width="1.6"/><circle cx="8" cy="8" r="2" fill="#38bdf8"/></svg>',
  mp: '<svg viewBox="0 0 16 16"><path fill="#60a5fa" d="M8 1.8S3.5 6.8 3.5 10a4.5 4.5 0 0 0 9 0C12.5 6.8 8 1.8 8 1.8z"/></svg>',
};
const ttChiSo = (s, p) => {
  const o = [
    ["hp", "Máu", s[0]],
    ["ar", "Giáp", s[1]],
    ["mr", "Kháng phép", s[2]],
    ["ad", "Sát thương", s[3]],
    ["as", "Tốc độ đánh", p(s[4])],
    ["rg", "Tầm đánh", s[5]],
    ...(s[7] ? [["mp", "Năng lượng", `${s[6]}/${s[7]}`]] : []),
  ];
  return `<div class="ttst">${o.map(([k, t, v]) => `<span title="${t}">${ST_IC[k]}<b>${v}</b></span>`).join("")}</div>`;
};
function ttHtml(ma, el) {
  const n = ma.slice(2);
  if (ma[0] === "l") {
    const v = INFOL[n], a = AUG.find(x => x.n === n), gd = augGd(n);
    return `<div class="tth">${loiAnh(n)}<b>${esc(loiTen(n))}</b>${v && v.b ? `<small>${esc(v.b)}</small>` : ""}</div><p>${v && v.m ? ttDong(v.m) : "Nguồn chưa có mô tả lõi này."}</p>${v ? ttHoi(v.m) : ""}
      <p class="tts">${[a ? "Bậc " + a.t : "", gd ? "theo lượt: " + gd : v && v.v.length ? "có thể ra ở " + v.v.join(", ") : ""].filter(Boolean).join(" · ")}</p>`;
  }
  if (ma[0] === "i") {
    const v = INFOI[n], hinh = f => `<img src="${CDNI("items/" + f)}" alt="" ${FBI}>`;
    if (!v) return `<div class="tth">${hinh(n)}<b>${esc(doTen(n))}</b></div>`;
    return `<div class="tth">${hinh(n)}<b>${esc(v.t)}</b></div>${v.s.length ? `<p class="tti">${v.s.map(x => `<span>+${esc(x)}</span>`).join("")}</p>` : ""}<p>${ttDong(v.m)}</p>${ttHoi(v.m)}
      ${v.g.length ? `<p class="ttg">${v.g.map(m => `<span>${hinh(m)}${esc(INFOM[m] || "")}</span>`).join("<b>+</b>")}</p>` : ""}`;
  }
  if (ma[0] === "t") {
    const v = INFOT[n] || { t: bTen(n), m: "" };
    const btr = !BLD.b && el ? (el.dataset.btr || (el.closest("[data-btr]") || {}).dataset?.btr || "") : "";
    const coList = BLD.b ? cuaToi(banDang(dienBai(BLD.b))).map(tenChinh) : (btr ? btr.split(",").filter(Boolean) : Object.keys(HAVE).filter(u => HAVE[u]));
    const anT = BLD.b ? BLD.b.anT : ((typeof BAI_TC !== "undefined" && BAI_TC[sel] && BAI_TC[sel].anT) || {});
    const co = new Set(coList), so = demToc([...co], anT)[n] || 0, moc = v.b || [];
    const dat = moc.map(x => x[0]).filter(x => x <= so).pop();
    const us = Object.keys(COST).filter(u => (UTR[u] || []).includes(n) || (co.has(u) && ((anT || {})[u] || []).some(f => ANTOC[f] === n))).sort((a, b) => COST[a] - COST[b] || a.localeCompare(b));
    return `<div class="tth"><i>${bAnh(n)}</i><b>${esc(bTen(n))}</b><small>${btr ? "trên bàn: " : "đang có "}${so}</small></div>${v.m ? `<p>${ttDong(v.m)}</p>` : ""}
      ${moc.length ? `<ul>${moc.map(([m, c]) => `<li class="${m === dat ? "on" : ""}"><b>${m}</b><span>${ttDong(c)}</span></li>`).join("")}</ul>` : ""}${ttHoi(v.m + " " + moc.map(x => x[1]).join(" "))}
      <div class="ttu">${us.map(u => `<span class="${co.has(u) ? "on" : ""}" style="--k:${KC[COST[u]]}"><img src="${face(u)}" alt="" ${FBI}><small>${esc(SHORT_NM[u] || u)}</small></span>`).join("")}</div>`;
  }
  const v = INFOU[n], s = v && v.s, p = x => String(x).replace(".", ","), hs = U_HIEU[n] || [];
  return `<div class="tth"><img src="${face(n)}" alt="" style="--k:${KC[COST[n]]}" ${FBI}><b>${esc(n)}</b><small>${COST[n]}v${v && v.r ? " · " + esc(v.r) : ""}</small></div>
    <div class="ttt">${(UTR[n] || []).map(t => `<span><i>${bAnh(t)}</i>${esc(bTen(t))}</span>`).join("")}${hs.map(k => `<span class="tthieu">${HIEU_MAP[k][1]} ${HIEU_MAP[k][2]}</span>`).join("")}</div>
    ${v && v.q ? v.q.map(t => `<h4>${esc(INFOT[t].t)} <small>tộc riêng, luôn bật</small></h4><p>${ttDong(INFOT[t].m)}</p>`).join("") : ""}
    ${v ? `<h4>${esc(v.c)}</h4><p>${ttSo(v.m)}</p>${ttChu(v.m)}${ttHoi(v.m)}${ttChiSo(s, p)}` : ""}
    ${MO_TUONG[n] ? `<p class="ttk">🔒 ${esc(MO_TUONG[n].t)}</p>` : ""}`;
}
let ttEl = null, ttCho = 0, ttGiu = false, ttCur = null;
function ttAn() { clearTimeout(ttCho); ttCur = null; if (ttEl) ttEl.style.display = "none"; }
function ttHien(el) {
  if (!el.isConnected || typeof INFOU === "undefined") return;
  if (!ttEl) { ttEl = document.createElement("div"); ttEl.id = "ttbox"; ttEl.setAttribute("role", "tooltip"); document.body.appendChild(ttEl); }
  ttEl.innerHTML = ttHtml(el.dataset.tt, el); ttEl.style.width = ""; ttEl.style.display = "block";
  if (ttEl.scrollHeight > innerHeight * .55) ttEl.style.width = "500px";
  const r = el.getBoundingClientRect(), w = ttEl.offsetWidth, h = ttEl.offsetHeight, W = innerWidth, H = innerHeight, g = 8;
  const kep = (v, m) => Math.max(g, Math.min(v, m - g));
  let x, y;
  if (r.right + g + w <= W - g) { x = r.right + g; y = kep(r.top, H - h); }
  else if (r.left - g - w >= g) { x = r.left - g - w; y = kep(r.top, H - h); }
  else { x = kep(r.left, W - w); y = r.bottom + g + h <= H - g ? r.bottom + g : r.top - g - h >= g ? r.top - g - h : r.top > H / 2 ? g : H - h - g; }
  ttEl.style.left = x + "px"; ttEl.style.top = y + "px";
}
{
  const o = e => e.target.closest && e.target.closest("[data-tt]");
  document.addEventListener("pointerover", e => { if (e.pointerType === "touch") return; const el = o(e); if (el === ttCur) return; ttAn(); if (el) { ttCur = el; ttCho = setTimeout(() => ttHien(el), 180); } });
  document.addEventListener("pointerdown", e => { ttAn(); ttGiu = false; const el = e.pointerType === "touch" && o(e); if (el) ttCho = setTimeout(() => { ttGiu = true; ttHien(el); }, 450); });
  ["pointerup", "pointercancel"].forEach(k => document.addEventListener(k, e => { if (e.pointerType === "touch") ttAn(); }));
  document.addEventListener("click", e => { if (ttGiu) { ttGiu = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener("contextmenu", e => { if (ttGiu && o(e)) e.preventDefault(); });
  document.addEventListener("focusin", e => { const el = o(e); if (el && el.matches(":focus-visible")) ttHien(el); });
  document.addEventListener("focusout", ttAn);
  document.addEventListener("scroll", ttAn, true);
}

// Đồ của tướng `u` theo bộ đang chọn (`BLD.boDo`: 0 = Bộ 1 ưu tiên nhất, 1 = Bộ 2, 2 = Bộ 3)
function boDoCua(u, bo) {
  if (!bo) return BLD.b.doc[u] || [];
  return ((BLD.b.doc2 || {})[u] || [])[bo - 1] || [];
}
function luuBoDo(u, bo, ds) {
  if (!bo) {
    if (ds.length) BLD.b.doc[u] = ds; else delete BLD.b.doc[u];
    return;
  }
  const d2 = BLD.b.doc2 = BLD.b.doc2 || {};
  const sets = (d2[u] || []).slice();
  while (sets.length < bo) sets.push([]);
  sets[bo - 1] = ds;
  while (sets.length && !sets[sets.length - 1].length) sets.pop();
  if (sets.length) d2[u] = sets; else delete d2[u];
}
// Bảng của con (hoặc ô "Bất kỳ tộc") đang chọn
function conHtml() {
  const x = oChon();
  if (!x) return `<p class="bgoi">Bấm một ô trên bàn để đổi sao, chọn <b>1 trong 2 tướng</b>, đổi thành <b>🏷 bất kỳ tướng tộc hệ nào</b>, gắn nhiều bộ đồ, chọn chủ lực / tank. Chọn rồi bấm ô khác để chuyển chỗ.</p>`;
  const allT = [...Object.keys(TBP)].sort((a, b) => bTen(a).localeCompare(bTen(b), "vi"));
  if (laOToc(x[2])) {
    const t = tocCuaO(x[2]);
    return `<div class="bcon" style="--k:#06b6d4"><div class="bcon1"><span class="bcon-ti" data-tt="t:${esc(t)}">${bAnh(t)}</span><b>🏷 Bất kỳ tướng ${esc(bTen(t))}</b>
      <button type="button" class="do" data-bx="bo">✕ Bỏ ô này</button></div>
      <p class="bgoi" style="margin:6px 0">Trong trận, bạn mua <b>bất kỳ tướng ${esc(bTen(t))} nào</b> đều lấp được ô này (+1 ${esc(bTen(t))}). Bấm ô trống trên bàn để chuyển chỗ, bấm 1 tướng bên dưới để đổi thành tướng cụ thể, hoặc chọn tộc khác:</p>
      <div class="bltoc btoc-pk">${allT.map(k => `<button type="button" data-bx="datToc" data-v="${esc(k)}" data-tt="t:${esc(k)}" aria-pressed="${k === t}"><i>${bAnh(k)}</i>${esc(bTen(k))}</button>`).join("")}</div></div>`;
  }
  const u = tenChinh(x[2]);
  const u2 = tenPhu(x[2]), sets2 = ((BLD.b.doc2 || {})[u] || []);
  const soBo = Math.max(BLD.boDo + 1, 1 + sets2.length);
  const bo = Math.min(BLD.boDo, 2), its = boDoCua(u, bo), an = bo === 0 ? ((BLD.b.anT || {})[u] || []) : [], tong = its.length + an.length;
  const { carry, tank, carry2, tank2 } = BLD.ch;
  const l = Object.keys(ITALL).filter(f => !/^da_tactician/.test(f));
  const nhom = [["Sát thương vật lý", f => /A/.test(ITALL[f][3])], ["Phép", f => /M/.test(ITALL[f][3]) && !/A/.test(ITALL[f][3])], ["Chống chịu", f => !/[AM]/.test(ITALL[f][3])]];
  const demF = {}; its.forEach(f => { demF[f] = (demF[f] || 0) + 1; });
  const doNe = new Set(BLD.b.doNe || []);
  const uTocs = (UTR[u] || []).filter(t => TOC_HOP.has(t));
  const sortT = [...uTocs, ...allT.filter(t => !uTocs.includes(t))];
  return `<div class="bcon" style="--k:${KC[COST[u]]}"><div class="bcon1"><img src="${face(u)}" alt="" data-tt="u:${esc(u)}" ${FBI}><b>${esc(u)} <small>${COST[u]}v</small></b>
    <span class="bseg">${[1, 2, 3].map(s => `<button type="button" data-bx="sao" data-v="${s}" aria-pressed="${x[3] === s}">${s}★</button>`).join("")}</span>
    <button type="button" data-bx="carry" aria-pressed="${carry === u}">⭐ Chủ lực${carry === u ? " ✕" : ""}</button>
    <button type="button" data-bx="carry2" aria-pressed="${carry2 === u}">☆ Phụ${carry2 === u ? " ✕" : ""}</button>
    <button type="button" data-bx="tank" aria-pressed="${tank === u}">🛡 Tank chính${tank === u ? " ✕" : ""}</button>
    <button type="button" data-bx="tank2" aria-pressed="${tank2 === u}">🛡 Tank phụ${tank2 === u ? " ✕" : ""}</button>
    ${u2
      ? `<button type="button" class="balt-b on" data-bx="boPhu" title="Bấm để bỏ lựa chọn thứ 2 (${esc(u2)})">⇄ <img src="${face(u2)}" alt="" ${FBI}>${esc(SHORT_NM[u2] || u2)} ✕</button>`
      : `<button type="button" class="balt-b" data-bx="chonPhu" aria-pressed="${BLD.chonPhu}" title="Gắn thêm 1 tướng thứ 2 cho ô này (1 trong 2 tướng: ra con nào dùng con đó)">⇄ 1 trong 2 tướng</button>`}
    <button type="button" class="btoc-sw" data-bx="chonToc" aria-pressed="${BLD.chonToc}" title="Biến ô này thành ô 'Bất kỳ tướng thuộc tộc/hệ...'">🏷 Đổi thành tộc bất kỳ</button>
    <button type="button" class="do" data-bx="bo">✕ Bỏ</button></div>
    ${BLD.chonToc ? `<div class="btoc-pk-w"><p class="bvai" role="status">🏷 Chọn 1 tộc/hệ để thay cho ô <b>${esc(u)}</b> (trong trận đặt bất kỳ tướng nào của tộc đó vào ô này): <button type="button" data-bx="chonToc">Hủy</button></p><div class="bltoc btoc-pk">${sortT.map(t => `<button type="button" class="${uTocs.includes(t) ? "goi" : ""}" data-bx="datToc" data-v="${esc(t)}" data-tt="t:${esc(t)}"><i>${bAnh(t)}</i>${uTocs.includes(t) ? "★ " : ""}${esc(bTen(t))}</button>`).join("")}</div></div>` : ""}
    ${BLD.chonPhu ? `<p class="bvai" role="status">⇄ Bấm 1 tướng ở lưới bên dưới để làm lựa chọn thứ 2 cho <b>${esc(u)}</b> (1 trong 2 tướng). <button type="button" data-bx="chonPhu">Hủy</button></p>` : ""}
    ${BLD.vai ? `<p class="bvai" role="status">${esc(BLD.vai)}</p>` : ""}
    ${MO_TUONG[u] ? `<p class="bkhoa">🔒 ${esc(MO_TUONG[u].t)}</p>` : ""}
    <div class="bset">${Array.from({ length: Math.min(3, soBo) }, (_, j) => `<button type="button" data-bx="boDo" data-v="${j}" aria-pressed="${bo === j}">${j === 0 ? "Bộ 1 ★ (ưu tiên)" : `Bộ ${j + 1} (dự phòng)`}</button>`).join("")}${soBo < 3 ? `<button type="button" class="bset-add" data-bx="themBo" title="Thêm bộ đồ ưu tiên dự phòng khi thiếu mảnh">+ Bộ đồ</button>` : ""}${!its.length && (UB[u] || []).length ? `<button type="button" class="bset-add" data-bx="doChuan" title="Điền nhanh 3 món đồ chuẩn gợi ý của ${esc(u)}">✨ Điền đồ chuẩn</button>` : ""}${bo > 0 ? `<button type="button" class="do" data-bx="xoaBo" title="Xóa bộ đồ dự phòng này">✕</button>` : ""}</div>
    <div class="bdo">${its.map((f, idx) => `<button type="button" class="on" data-bx="xoaDo" data-v="${idx}" data-tt="i:${f}" aria-label="Bỏ ${esc(doTen(f))}"><img src="${CDNI("items/" + f)}" alt="" ${FBI}></button>`).join("")}${an.map(f => `<button type="button" class="on" data-bx="an" data-v="${f}" data-tt="i:${f}" aria-label="Bỏ Ấn ${esc(bTen(ANTOC[f]))}"><img src="${CDNI("items/" + f)}" alt="" ${FBI}></button>`).join("")}${Array(Math.max(0, 3 - tong)).fill("<i></i>").join("")}
      <small>${tong ? [...its.map(doTen), ...an.map(f => "Ấn " + bTen(ANTOC[f]))].map(esc).join(" · ") : bo > 0 ? "Bấm hình bên dưới để chọn bộ đồ thay thế khi thiếu mảnh" : (u === carry || u === tank || u === carry2 || u === tank2) ? "Để trống thì tool dùng đồ chuẩn của tướng này (có thể bấm lặp cùng 1 món)" : "Bấm hình bên dưới để gắn đồ (tối đa 3 · gắn trùng món được)"}</small></div>
    <div class="bluoi" data-timbox="bdo">${timHtml("bdo", "Tìm đồ")}${nhom.map(([t, ok]) => `<h4>${t}</h4><div class="bitem">${l.filter(ok).map(f => `<button type="button" class="${doNe.has(f) ? "bne" : ""}" data-bx="do" data-v="${f}" data-ten="${esc(doTen(f))}" aria-pressed="${!!demF[f]}" data-tt="i:${f}" aria-label="${esc(doTen(f))}"><img src="${CDNI("items/" + f)}" alt="" loading="lazy" ${FB}>${demF[f] ? `<em>${demF[f] > 1 ? "×" + demF[f] : "✓"}</em>` : ""}</button>`).join("")}</div>`).join("")}
      ${bo === 0 ? `<h4>Ấn <small>gắn vào Bộ 1 thì tính thêm tộc đó</small></h4><div class="bitem">${Object.keys(ANTOC).filter(f => !(UTR[u] || []).includes(ANTOC[f])).sort((a, b) => bTen(ANTOC[a]).localeCompare(bTen(ANTOC[b]), "vi")).map(f => `<button type="button" data-bx="an" data-v="${f}" data-ten="Ấn ${esc(bTen(ANTOC[f]))}" aria-pressed="${an.includes(f)}" data-tt="i:${f}" aria-label="Ấn ${esc(bTen(ANTOC[f]))}"><img src="${CDNI("items/" + f)}" alt="" loading="lazy" ${FB}></button>`).join("")}</div>` : ""}</div></div>`;
}

function tuongHtml(us) {
  const tren = new Set(capNay().map(x => tenChinh(x[2]))), dem = demToc(cuaToi(us), BLD.b.anT);
  const toc = [...new Set([...Object.keys(TBP), ...Object.keys(COST).flatMap(u => UTR[u] || [])])].sort((a, b) => (TBP[b] ? 1 : 0) - (TBP[a] ? 1 : 0) || bTen(a).localeCompare(bTen(b), "vi"));
  const allU = Object.keys(COST).filter(u => UTR[u]);
  const demH = Object.fromEntries(HIEU_DS.map(h => [h[0], allU.filter(u => (U_HIEU[u] || []).includes(h[0])).length]));
  const ds = allU.filter(u => (!BLD.gia || COST[u] === BLD.gia) && (!BLD.toc || UTR[u].includes(BLD.toc)) && (!BLD.hieu || (U_HIEU[u] || []).includes(BLD.hieu))).sort((a, b) => COST[a] - COST[b] || a.localeCompare(b));
  const thongBaoTrong = BLD.hieu === "giap"
    ? "Mùa 19 không có tướng nào có kỹ năng giảm giáp (Phân Tách) — hãy ghép Cung Xanh hoặc Giáp Vai Nguyệt Thần!"
    : `Không có tướng nào khớp. Bấm "Mọi tộc", "Mọi hiệu ứng" và "Hết" để xem lại tất cả.`;
  const allTocHop = [...Object.keys(TBP)].sort((a, b) => bTen(a).localeCompare(bTen(b), "vi"));
  return `<div class="bloc">${timHtml("btu", "Tìm tướng")}
    <span class="bseg">${[0, 1, 2, 3, 4, 5, 7].map(g => `<button type="button" data-bx="gia" data-v="${g}" aria-pressed="${BLD.gia === g}">${g ? g + "v" : "Hết"}</button>`).join("")}</span>
    ${BLD.toc && TOC_HOP.has(BLD.toc)
      ? `<button type="button" class="btoc-sw" data-bx="thaToc" data-v="${esc(BLD.toc)}" title="Đặt 1 ô 'Bất kỳ tướng ${esc(bTen(BLD.toc))}' thẳng lên bàn cờ">🏷 + Thả ô "Bất kỳ ${esc(bTen(BLD.toc))}"</button>`
      : `<button type="button" class="btoc-sw" data-bx="moThaToc" aria-pressed="${BLD.moThaToc}" title="Đặt 1 ô trống chỉ định tộc/hệ bất kỳ lên bàn cờ">🏷 + Thả ô "Bất kỳ tộc…"</button>`}</div>
    ${BLD.moThaToc ? `<div class="bltoc btoc-pk" style="margin-bottom:8px">${allTocHop.map(t => `<button type="button" data-bx="thaToc" data-v="${esc(t)}" data-tt="t:${esc(t)}"><i>${bAnh(t)}</i>+ Bất kỳ ${esc(bTen(t))}</button>`).join("")}</div>` : ""}
    <div class="bltoc" role="group" aria-label="Lọc theo tộc"><button type="button" data-bx="toc" data-v="" aria-pressed="${!BLD.toc}">Mọi tộc</button>${toc.map(x => `<button type="button" data-bx="toc" data-v="${esc(x)}" data-tt="t:${esc(x)}" aria-pressed="${BLD.toc === x}"><i>${bAnh(x)}</i>${esc(bTen(x))}${dem[x] ? `<b>${dem[x]}</b>` : ""}</button>`).join("")}</div>
    <div class="blhieu" role="group" aria-label="Lọc theo hiệu ứng"><button type="button" data-bx="hieu" data-v="" aria-pressed="${!BLD.hieu}">Mọi hiệu ứng</button>${HIEU_DS.map(([k, ic, ten, tip]) => `<button type="button" data-bx="hieu" data-v="${k}" aria-pressed="${BLD.hieu === k}" title="${esc(tip)}">${ic} ${ten}<b>${demH[k]}</b></button>`).join("")}</div>
    <div class="btu" data-timbox="btu">${ds.map(u => {
      const hs = (U_HIEU[u] || []).slice(0, 2);
      return `<button type="button" data-bx="tuong" data-v="${esc(u)}" data-ten="${esc(u)}" aria-pressed="${tren.has(u)}" style="--k:${KC[COST[u]]}" data-tt="u:${esc(u)}"><img src="${face(u)}" alt="" loading="lazy" ${FBI}>${MO_TUONG[u] ? "<i>🔒</i>" : ""}${hs.length ? `<span class="bhic">${hs.map(k => HIEU_MAP[k][1]).join("")}</span>` : ""}<small>${esc(SHORT_NM[u] || u)}</small><span class="btt">${UTR[u].map(bAnh).join("")}</span></button>`;
    }).join("") || `<p class="bgoi">${thongBaoTrong}</p>`}</div>`;
}
const loiAnh = n => { const v = AV[n]; return v && v[1] ? `<img src="https://cdn.metatft.com/file/metatft/augments/${v[1]}.png" alt="" loading="lazy" ${FBI}>` : ""; };
const loiTen = n => (AV[n] || [n])[0];
function loiHtmlB() {
  const co = BLD.b.loi, l = AUG.map(a => a.n).filter((n, i, a) => a.indexOf(n) === i);
  return `<details class="bloi"${BLD.mucLoi ? " open" : ""}><summary>Lõi hợp bài (${co.length}/12) <small>không bắt buộc</small></summary>
    <div class="bchip">${co.map(n => `<button type="button" data-bx="loi" data-v="${esc(n)}" data-tt="l:${esc(n)}" aria-label="Bỏ ${esc(loiTen(n))}">${loiAnh(n)}${esc(loiTen(n))} ✕</button>`).join("")}</div>
    ${timHtml("bloi", "Tìm lõi")}<div class="bchip cuon" data-timbox="bloi">${l.filter(n => !co.includes(n)).map(n => `<button type="button" data-bx="loi" data-v="${esc(n)}" data-ten="${esc(loiTen(n) + " " + n)}" data-tt="l:${esc(n)}">${loiAnh(n)}${esc(loiTen(n))}</button>`).join("")}</div></details>`;
}

// Tổng hợp linh kiện (mảnh đồ cần cho cả bài) + Đồ cần né — nằm ngay dưới "Lõi hợp bài"
function linhKienHtml() {
  const lk = tongLinhKien(BLD.b, BLD.ch);
  const ne = BLD.b.doNe || [];
  const allIt = Object.keys(ITALL).filter(f => !/^da_tactician/.test(f)).sort((a, b) => doTen(a).localeCompare(doTen(b), "vi"));
  return `<div class="blk"><h4>🧩 Tổng hợp linh kiện <small>ưu tiên đi chợ từ trái qua phải</small></h4>${lk.length
    ? `<div class="blkl">${lk.map(x => `<span class="blki" title="${esc(x.m + " ×" + x.n + ": " + x.cho.join(" · "))}">${cIcon(x.m)}<b>×${x.n}</b></span>`).join("")}</div>`
    : `<p class="bgoi">Gắn đồ cho tướng hoặc chọn chủ lực / tank để tổng hợp mảnh đồ cần lấy.</p>`}</div>
  <details class="bloi bne-box"${BLD.mucNe ? " open" : ""}><summary>🚫 Đồ cần né (${ne.length}) <small>tool không gợi ý ghép & cảnh báo khi nhặt</small></summary>
    ${ne.length ? `<div class="bitem bne-co">${ne.map(f => `<button type="button" class="on" data-bx="doNe" data-v="${f}" data-tt="i:${f}" aria-label="Bỏ né ${esc(doTen(f))}"><img src="${CDNI("items/" + f)}" alt="" ${FBI}><em>✕</em></button>`).join("")}</div>` : `<p class="bgoi">Chưa chọn đồ cần né. Bấm món bên dưới để thêm.</p>`}
    ${timHtml("bne", "Tìm đồ cần né")}<div class="bitem cuon" data-timbox="bne">${allIt.filter(f => !ne.includes(f)).map(f => `<button type="button" data-bx="doNe" data-v="${f}" data-ten="${esc(doTen(f))}" data-tt="i:${f}" aria-label="Né ${esc(doTen(f))}"><img src="${CDNI("items/" + f)}" alt="" loading="lazy" ${FB}></button>`).join("")}</div></details>`;
}

// Thanh tỉ lệ % ra tướng ở cấp đang chọn
function oddsHtml(i) {
  const od = typeof SHOP_ODDS !== "undefined" && SHOP_ODDS[i];
  if (!od) return "";
  return `<div class="bodds" title="Tỉ lệ % ra tướng theo bậc (1v → 5v) trong shop ở cấp này. Tướng 7v tính chung tỉ lệ 5v sau khi mở khóa."><span>% ra tướng:</span>${od.map((p, j) => `<b style="--k:${KC[j + 1]}" class="${p ? "" : "z"}">${j + 1}v ${p}%</b>`).join("")}</div>`;
}

// Thanh chọn Đội chính + nhiều 🛡 Đội dự phòng ưu tiên từ cao → thấp (#1, #2, #3, #4)
function dpBarHtml(i, dien) {
  const o = BLD.b.cap[i], arr = dpsArr(i), cur = BLD.dpIdx >= 0 ? (arr[BLD.dpIdx] || { ten: "", u: [], toc: [] }) : null;
  const dat = dien[i].map(x => tenChinh(x[2])).filter(u => (COST[u] || 0) > GIA_DP[i]);
  const allT = [...Object.keys(TBP)].sort((a, b) => bTen(a).localeCompare(bTen(b), "vi"));
  const showCnt = Math.max(1, arr.length);
  const dpTabs = Array.from({ length: showCnt }, (_, idx) => {
    const d = arr[idx] || { ten: "", u: [], toc: [] };
    const co = (d.u && d.u.length) || (d.toc && d.toc.length);
    const lbl = d.ten ? d.ten : (d.toc && d.toc.length ? d.toc.slice(0, 2).map(bTen).join("/") : "");
    return `<button type="button" data-bx="mode" data-v="${idx}" aria-pressed="${BLD.dpIdx === idx}" class="${idx === 0 && dat.length && !co ? "canh" : co ? "co" : ""}" title="Đội dự phòng ưu tiên #${idx + 1}${idx === 0 ? " (cao nhất)" : ""}">🛡 #${idx + 1}${lbl ? " · " + esc(lbl) : ""}${co ? " ✓" : idx === 0 && dat.length ? ` (≤${GIA_DP[i]}v)` : ""}</button>`;
  }).join("");
  const addBtn = showCnt < 4
    ? `<button type="button" class="bdp-add" data-bx="themDp" title="Thêm đội dự phòng ưu tiên thấp hơn (#${showCnt + 1})">+ Dự phòng</button>`
    : "";
  return `<div class="bdp-tabs"><button type="button" data-bx="mode" data-v="-1" aria-pressed="${BLD.dpIdx < 0}">Đội chính (${soCho(o.u)}/${choCap(i)})</button>${dpTabs}${addBtn}</div>
    ${dat.length && BLD.dpIdx < 0 ? `<p class="bdp-goi">⚠ ${i ? "Cấp " + TEN_CAP[i] : "Đầu trận"} có <b>${esc(dat.join(", "))}</b> (${SHOP_ODDS[i][Math.min(4, Math.max(0, (COST[dat[0]] || 4) - 1))]}% ra shop) → bấm <b>🛡 #1</b> để xếp đội dự phòng (tạo được tới 4 đội theo thứ tự ưu tiên #1 → #4).</p>` : ""}
    ${BLD.dpIdx >= 0 ? `<div class="bdp-box">
      <div class="bdp-top"><b>🛡 Ưu tiên #${BLD.dpIdx + 1}${BLD.dpIdx === 0 ? " (cao nhất)" : ""}</b>
        <input class="bdp-ten" data-bg="dpTen" maxlength="24" placeholder="Tên ngắn (vd: Form Pentakill)" value="${esc(cur.ten || "")}" autocomplete="off">
        ${BLD.dpIdx > 0 ? `<button type="button" data-bx="lenDp" title="Tăng độ ưu tiên (lên #${BLD.dpIdx})">⬆ Lên #${BLD.dpIdx}</button>` : ""}
        ${BLD.dpIdx < arr.length - 1 ? `<button type="button" data-bx="xuongDp" title="Giảm độ ưu tiên (xuống #${BLD.dpIdx + 2})">⬇ Xuống #${BLD.dpIdx + 2}</button>` : ""}
      </div>
      <div class="bdp-h"><b>Tộc hệ dự phòng</b><small>chọn bất kỳ — tool tự điền tướng ≤ ${GIA_DP[i]}v</small></div>
      <div class="bltoc bdp-toc">${allT.map(t => `<button type="button" data-bx="dpToc" data-v="${esc(t)}" data-tt="t:${esc(t)}" aria-pressed="${(cur.toc || []).includes(t)}"><i>${bAnh(t)}</i>${esc(bTen(t))}</button>`).join("")}</div></div>` : ""}`;
}

function xepHtml() {
  const b = BLD.b, dien = dienBai(b), i = BLD.cap;
  BLD.ch = b.cap.some(o => o.u.length) ? chinhBai(b, dien) : { carry: "", tank: "", carry2: "", tank2: "" };
  const us = banDang(dien), tu = us.filter(x => x[4]).length, that = soCho(capNay());
  const moBan = MO_TUONG_THIEU(b, dien);
  return `<div class="bhd"><button type="button" data-bx="ve" aria-label="Về danh sách bài">←</button><input id="bten" maxlength="40" placeholder="Đặt tên bài" value="${esc(b.ten)}" aria-label="Tên bài" autocomplete="off">
    <span class="bmau">${MAU_BAI.map((m, j) => `<button type="button" style="background:${m}" data-bx="mau" data-v="${m}" aria-pressed="${b.mau === m}" aria-label="Màu ${j + 1}"></button>`).join("")}</span>
    <button type="button" class="chinh" data-bx="luu">💾 Lưu bài</button><button type="button" class="bdong" data-bx="dong">Đóng ✕</button></div>
  ${BLD.bao ? `<p class="bbao" role="alert">${esc(BLD.bao)}</p>` : ""}
  <div class="bcuon"><div class="bxep">
    <section class="btrai"><div class="bcap" role="group" aria-label="Chọn cấp">${TEN_CAP.map((t, j) => { const n = soCho(b.cap[j].u), dpN = dsDpCap(b.cap[j]).filter(d => (d.u && d.u.length) || (d.toc && d.toc.length)).length; return `<button type="button" data-bx="cap" data-v="${j}" aria-pressed="${i === j}" class="${n >= choCap(j) ? "du" : n ? "do2" : ""}">${j ? "Cấp " + t : t}<small>${n}/${choCap(j)}${b.cap[j].roll ? " 🎲" : ""}${dpN ? (dpN > 1 ? ` 🛡×${dpN}` : " 🛡") : ""}</small></button>`; }).join("")}</div>
      ${oddsHtml(i)}
      ${dpBarHtml(i, dien)}
      ${banHtml(us)}
      <div class="bhuong"><span>Hàng trên = phía địch</span><b>${that}/${choCap(i)} tướng${BLD.dpIdx >= 0 ? ` (dự phòng #${BLD.dpIdx + 1})` : ""}</b></div>
      ${bTocHtml(cuaToi(us), dien)}
      ${tu ? `<p class="bgoi">Con mờ có dấu <b>?</b> là tool tự điền cho đủ${BLD.dpIdx >= 0 ? ` (≤ ${GIA_DP[i]}v)` : ""}. <button type="button" data-bx="nhan">✓ Lấy luôn</button></p>${xemTruoc(us)}` : ""}
      <div class="bnut">${BLD.dpIdx >= 0
        ? `<button type="button" data-bx="chepChinh">Chép đội chính (bỏ >${GIA_DP[i]}v)</button>${that ? `<button type="button" data-bx="trong">Xóa bàn</button>` : ""}<button type="button" class="do" data-bx="xoaDp">✕ Xóa dự phòng #${BLD.dpIdx + 1}</button>`
        : `<span class="bseg"><button type="button" data-bx="roll" data-v="0" aria-pressed="${!b.cap[i].roll}">💰 Giữ vàng</button><button type="button" data-bx="roll" data-v="1" aria-pressed="${!!b.cap[i].roll}">🎲 Roll</button></span>
          ${i ? `<button type="button" data-bx="chepcap" data-v="${i - 1}">Chép ${i > 1 ? "Cấp " + TEN_CAP[i - 1] : "Đầu trận"}</button>` : ""}${i < 7 ? `<button type="button" data-bx="chepcap" data-v="${i + 1}">Chép Cấp ${TEN_CAP[i + 1]}</button>` : ""}${that ? `<button type="button" data-bx="trong">Xóa bàn</button>` : ""}`}</div>
      ${moBan.length ? `<div class="bkhoa"><b>Tướng phải mở khóa</b>${moBan.map(m => `<div><img src="${face(m.u)}" alt="" ${FBI}><span><b>${esc(m.u)}</b>: ${esc(MO_TUONG[m.u].t)}${m.thieu ? ` <em>⚠ ${esc(m.thieu)}</em>` : ""}</span></div>`).join("")}</div>` : ""}
      <input class="bghi" data-bg="ghi" maxlength="160" placeholder="Ghi nhớ cho cấp này (không bắt buộc)" value="${esc(b.cap[i].ghi)}" aria-label="Ghi nhớ cho cấp này" autocomplete="off">
      ${loiHtmlB()}
      ${linhKienHtml()}
    </section>
    <section class="bphai">${conHtml()}<h3>Bấm để thêm / bỏ tướng</h3>${tuongHtml(us)}</section>
  </div></div>`;
}

function MO_TUONG_THIEU(b, dien) {
  const khoa = [...new Set(b.cap.flatMap(o => o.u.map(x => tenChinh(x[2]))))].filter(u => MO_TUONG[u]);
  return khoa.map(u => {
    const z = dien.findIndex(us => us.some(x => tenChinh(x[2]) === u)), m = MO_TUONG[u], dk = typeof m.dk === "string" ? MOKHOA[m.dk] : m.dk;
    const capDk = (dk.find(d => d.cap) || {}).cap || 0;
    let thieu = capDk && [3, 4, 5, 6, 7, 8, 9, 10][z] < capDk ? `Xếp ở Cấp ${TEN_CAP[z]} là quá sớm` : "";
    if (!thieu) dk.forEach(d => {
      if (thieu || !(d.con || d.sao || d.san || d.he || d.u)) return;
      const ban = dien.slice(0, z + 1).map(us => us.filter(x => tenChinh(x[2]) !== u));
      const duoc = ban.some(us => { const t = us.map(x => tenChinh(x[2])); return d.con ? t.filter(v => coTocMk(v, d.toc)).length >= d.con : d.sao ? us.filter(x => coTocMk(tenChinh(x[2]), d.toc)).reduce((s, x) => s + x[3], 0) >= d.sao : d.he ? soHe(t) >= d.he : (d.san || d.u).some(v => t.includes(v)); });
      if (!duoc) thieu = "Các cấp trước chưa đủ tướng để mở";
    });
    return { u, thieu };
  });
}

let _bcuon = {};
function veBld(vai) {
  ttAn(); BLD.vai = typeof vai === "string" ? vai : "";
  ["bcuon", "bphai", "btrai", "btu", "bluoi"].forEach(c => { const e = bld.querySelector("." + c); if (e) _bcuon[c] = [e.scrollTop, e.scrollLeft]; });
  bld.innerHTML = BLD.b ? xepHtml() : dsHtml();
  Object.entries(_bcuon).forEach(([c, v]) => { const e = bld.querySelector("." + c); if (e) { e.scrollTop = v[0]; e.scrollLeft = v[1]; } });
  if (BLD.b && JSON.stringify(BLD.b) !== BLD.goc) nhap();
  timAp();
}
function luuBld() {
  const b = BLD.b, ten = chuSach(b.ten, 40);
  if (!ten) { BLD.bao = "Đặt tên bài đã nhé."; veBld(); bld.querySelector("#bten").focus(); return; }
  if (!b.cap.some(o => soCho(o.u) >= 4)) { BLD.bao = "Xếp ít nhất 1 cấp có từ 4 tướng (nên xếp Cấp 8 trước)."; veBld(); return; }
  const cu = BAI.bai.findIndex(x => x.ma === b.ma), ds = [...BAI.bai];
  if (cu >= 0) ds[cu] = b; else ds.push(b);
  xongBld(ds, `Đã lưu "${ten}".`);
}
function xongBld(ds, bao, an) {
  let gui;
  try { gui = luuBai(ds, an); } catch (_) { BLD.bao = "Trình duyệt không cho lưu (đầy bộ nhớ hoặc đang ở chế độ riêng tư)."; veBld(); return; }
  try { if (BLD.b) localStorage.removeItem(NHAP_KEY); sessionStorage.setItem("tftBaiBao", bao); } catch (_) {}
  BLD.b = null;
  bld.innerHTML = `<div class="bhd"><b>Đang lưu…</b></div>`;
  Promise.race([gui, new Promise(r => setTimeout(r, 2000))]).then(() => location.reload());
}

const VIEC = {
  dong: dongBld,
  drive: () => { if (typeof moDrive === "function") moDrive(); },
  ve: () => { BLD.b = null; BLD.chon = ""; BLD.chonPos = ""; BLD.chonPhu = false; BLD.chonToc = false; BLD.dpIdx = -1; BLD.bao = ""; veBld(); },
  tiep: () => moXep(docNhap()),
  boNhap: () => { try { localStorage.removeItem(NHAP_KEY); } catch (_) {} veBld(); },
  moi: () => moXep(baiTrang()),
  chep: v => moXep(chepBai(v)),
  sua: v => moXep(banSao(BAI.bai.find(x => x.ma === v))),
  doi: v => { const x = banSao(BAI.bai.find(q => q.ma === v)); x.ma = maMoi(); x.ten = chuSach(x.ten + " (2)", 40); if (BAI.bai.length < BAI_MAX) moXep(x); else { BLD.bao = `Đã đủ ${BAI_MAX} bài.`; veBld(); } },
  xoa: v => { BLD.xoa = v; veBld(); }, thoi: () => { BLD.xoa = ""; veBld(); },
  boSan: v => { const an = [...BAI.an, v]; if (sel === v) pick("all"); xongBld(BAI.bai, `Đã bỏ "${BR[v][0]}". Muốn lấy lại thì bấm Hiện lại ở cuối trang.`, an); },
  hien: v => xongBld(BAI.bai, `Đã hiện lại "${BAI_BO[v][0]}".`, BAI.an.filter(k => k !== v)),
  xoa2: v => { const x = BAI.bai.find(q => q.ma === v); if (sel === v) pick("all"); xongBld(BAI.bai.filter(q => q.ma !== v), `Đã xóa "${x ? x.ten : ""}".`); },
  choi: v => { if (!BR[v]) return; dongBld(); pick(v); goStg(); },
  luu: luuBld,
  mau: v => { BLD.b.mau = v; veBld(); },
  cap: v => { BLD.cap = +v; BLD.dpIdx = -1; BLD.chonPhu = false; BLD.chonToc = false; BLD.chonPos = ""; BLD.boDo = 0; if (!capNay().some(x => tenChinh(x[2]) === BLD.chon)) BLD.chon = ""; veBld(); },
  mode: v => { BLD.dpIdx = +v; BLD.chon = ""; BLD.chonPos = ""; BLD.chonPhu = false; BLD.chonToc = false; BLD.boDo = 0; veBld(); },
  themDp: () => {
    const arr = dpsArr();
    if (!arr.length) arr.push({ ten: "", u: [], toc: [] });
    if (arr.length >= 4) { BLD.bao = "Mỗi cấp tối đa 4 đội dự phòng."; veBld(); return; }
    arr.push({ ten: "", u: [], toc: [] });
    BLD.dpIdx = arr.length - 1; BLD.chon = ""; BLD.chonPos = ""; BLD.chonPhu = false; BLD.chonToc = false; veBld();
  },
  lenDp: () => {
    const arr = dpsArr(), i = BLD.dpIdx;
    if (i > 0 && i < arr.length) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; BLD.dpIdx = i - 1; }
    veBld();
  },
  xuongDp: () => {
    const arr = dpsArr(), i = BLD.dpIdx;
    if (i >= 0 && i < arr.length - 1) { [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]; BLD.dpIdx = i + 1; }
    veBld();
  },
  roll: v => { BLD.b.cap[BLD.cap].roll = +v; veBld(); },
  gia: v => { BLD.gia = +v; veBld(); },
  toc: v => { BLD.toc = BLD.toc === v ? "" : v; veBld(); },
  hieu: v => { BLD.hieu = BLD.hieu === v ? "" : v; veBld(); },
  moTc: () => { BLD.mucTc = !BLD.mucTc; veBld(); },
  tc: v => {
    const l = BLD.b.tocChinh = BLD.b.tocChinh || [];
    const i = l.indexOf(v);
    if (i >= 0) l.splice(i, 1); else if (l.length < 4) l.push(v); else BLD.bao = "Chọn tối đa 4 tộc chơi chính.";
    veBld();
  },
  dpToc: v => {
    const dp = dpObj(), i = dp.toc.indexOf(v);
    if (i >= 0) dp.toc.splice(i, 1); else if (dp.toc.length < 4) dp.toc.push(v); else BLD.bao = "Chọn tối đa 4 tộc dự phòng.";
    veBld();
  },
  chepChinh: () => {
    const maxGia = GIA_DP[BLD.cap], dp = dpObj();
    dp.u = dienBai(BLD.b)[BLD.cap].filter(x => laOToc(x[2]) || (COST[tenChinh(x[2])] || 0) <= maxGia).map(x => x.slice(0, 4));
    BLD.chon = ""; BLD.chonPos = ""; veBld();
  },
  xoaDp: () => {
    const arr = dpsArr(), i = BLD.dpIdx;
    if (i >= 0 && i < arr.length) arr.splice(i, 1);
    BLD.dpIdx = arr.length ? Math.min(i, arr.length - 1) : -1;
    BLD.chon = ""; BLD.chonPos = ""; BLD.chonPhu = false; BLD.chonToc = false; veBld();
  },
  trong: () => { setCapNay([]); BLD.chon = ""; BLD.chonPhu = false; veBld(); },
  chepcap: v => {
    const us = dienBai(BLD.b)[+v], het = choCap(BLD.cap), moi = [];
    us.map(x => x.slice(0, 4)).sort((a, b) => (+v > BLD.cap ? COST[tenChinh(a[2])] - COST[tenChinh(b[2])] : 0)).forEach(x => { if (soCho(moi) + choNgoi(x[2]) <= het) moi.push(x); });
    BLD.b.cap[BLD.cap].u = moi; BLD.chon = ""; BLD.chonPhu = false; veBld();
  },
  nhan: () => {
    const dien = dienBai(BLD.b);
    setCapNay(banDang(dien).map(x => x.slice(0, 4)));
    veBld();
  },
  tuong: u => {
    const l = capNay(), selX = oChon();
    if (selX && laOToc(selX[2])) {
      if (l.some(x => tenChinh(x[2]) === u)) { BLD.bao = `${u} đã có trên bàn rồi.`; veBld(); return; }
      selX[2] = u; selX[3] = COST[u] <= 3 && BLD.cap >= 3 ? 2 : 1;
      BLD.chon = u; BLD.chonPos = selX[0] + "," + selX[1]; BLD.chonToc = false; BLD.boDo = 0; veBld(); return;
    }
    if (BLD.chonPhu && BLD.chon) {
      const cur = selX || l.find(x => tenChinh(x[2]) === BLD.chon);
      if (cur) {
        if (u === BLD.chon) BLD.bao = "Chọn tướng khác " + u + " nhé.";
        else { cur[2] = ghepCap(BLD.chon, u); BLD.chonPhu = false; }
      }
      veBld();
      return;
    }
    const i = l.findIndex(x => tenChinh(x[2]) === u);
    if (i >= 0) { l.splice(i, 1); if (BLD.chon === u) { BLD.chon = ""; BLD.chonPos = ""; BLD.chonPhu = false; BLD.chonToc = false; } veBld(); return; }
    if (soCho(l) + choNgoi(u) > choCap(BLD.cap)) { BLD.bao = `Bàn đã đủ ${choCap(BLD.cap)} chỗ. Bỏ bớt 1 con rồi thêm.`; veBld(); return; }
    const cu = [...BLD.b.cap].reverse().flatMap(o => o.u).find(x => tenChinh(x[2]) === u), p = oTrong(l, u, cu);
    const dst = BLD.dpIdx >= 0 ? dpObj().u : l;
    dst.push([p[0], p[1], u, COST[u] <= 3 && BLD.cap >= 3 ? 2 : 1]); BLD.chon = u; BLD.chonPos = p[0] + "," + p[1]; BLD.chonToc = false; BLD.boDo = 0; veBld();
  },
  chonToc: () => { BLD.chonToc = !BLD.chonToc; BLD.chonPhu = false; veBld(); },
  moThaToc: () => { BLD.moThaToc = !BLD.moThaToc; veBld(); },
  datToc: t => {
    const cur = oChon();
    if (!cur || !TOC_HOP.has(t)) return;
    cur[2] = "@" + t; cur[3] = 1;
    BLD.chon = "@" + t; BLD.chonPos = cur[0] + "," + cur[1]; BLD.chonToc = false; BLD.chonPhu = false; BLD.boDo = 0;
    veBld();
  },
  thaToc: t => {
    if (!TOC_HOP.has(t)) return;
    const l = capNay();
    if (soCho(l) + 1 > choCap(BLD.cap)) { BLD.bao = `Bàn đã đủ ${choCap(BLD.cap)} chỗ. Bỏ bớt 1 con hoặc bấm vào 1 tướng rồi chọn "🏷 Đổi thành tộc bất kỳ".`; veBld(); return; }
    const p = oTrong(l, "@" + t);
    const dst = BLD.dpIdx >= 0 ? dpObj().u : l;
    dst.push([p[0], p[1], "@" + t, 1]);
    BLD.chon = "@" + t; BLD.chonPos = p[0] + "," + p[1]; BLD.moThaToc = false; BLD.chonToc = false; BLD.boDo = 0;
    veBld();
  },
  chonPhu: () => { BLD.chonPhu = !BLD.chonPhu; BLD.chonToc = false; veBld(); },
  boPhu: () => { const cur = oChon(); if (cur) cur[2] = tenChinh(cur[2]); BLD.chonPhu = false; veBld(); },
  sao: v => { const cur = oChon(); if (cur) cur[3] = +v; veBld(); },
  carry: () => datVai("carry", "tank", "kc", "⭐ Chủ lực"),
  tank: () => datVai("tank", "carry", "kt", "🛡 Tank chính"),
  carry2: () => datVai("carry2", "", "", "☆ Chủ lực phụ"),
  tank2: () => datVai("tank2", "", "", "🛡 Tank phụ"),
  bo: () => {
    const cur = oChon(), l = capNay();
    if (cur) { const idx = l.indexOf(cur); if (idx >= 0) l.splice(idx, 1); }
    BLD.chon = ""; BLD.chonPos = ""; BLD.chonPhu = false; BLD.chonToc = false; veBld();
  },
  boDo: v => { BLD.boDo = +v; veBld(); },
  themBo: () => { const sets = ((BLD.b.doc2 || {})[BLD.chon] || []); BLD.boDo = Math.min(2, 1 + sets.length); veBld(); },
  doChuan: () => {
    const u = BLD.chon, bo = BLD.boDo, anCnt = bo === 0 ? ((BLD.b.anT || {})[u] || []).length : 0;
    const ds = (UB[u] || []).map(x => x[0]).filter(f => ITALL[f]).slice(0, 3 - anCnt);
    if (ds.length) luuBoDo(u, bo, ds);
    veBld();
  },
  xoaBo: () => {
    const u = BLD.chon, d2 = BLD.b.doc2 || {};
    if (BLD.boDo > 0 && d2[u]) { d2[u].splice(BLD.boDo - 1, 1); if (!d2[u].length) delete d2[u]; }
    BLD.boDo = Math.max(0, BLD.boDo - 1);
    veBld();
  },
  do: f => {
    const u = BLD.chon, bo = BLD.boDo, l = boDoCua(u, bo).slice();
    const anCnt = bo === 0 ? ((BLD.b.anT || {})[u] || []).length : 0;
    if (l.length + anCnt < 3) { l.push(f); luuBoDo(u, bo, l); }
    else BLD.bao = "Mỗi bộ tối đa 3 món. Bấm món ở ô phía trên để bỏ ra (hoặc bấm + Bộ đồ để tạo bộ dự phòng).";
    veBld();
  },
  xoaDo: v => {
    const u = BLD.chon, bo = BLD.boDo, l = boDoCua(u, bo).slice();
    l.splice(+v, 1); luuBoDo(u, bo, l); veBld();
  },
  an: f => {
    const d = BLD.b.anT = BLD.b.anT || {}, u = BLD.chon, l = d[u] || [];
    if (l.includes(f)) d[u] = l.filter(x => x !== f); else if (l.length + (BLD.b.doc[u] || []).length < 3) d[u] = [...l, f]; else BLD.bao = "Bộ 1 tối đa 3 món, tính cả Ấn. Bấm món đang gắn để bỏ ra.";
    if (!(d[u] || []).length) delete d[u];
    veBld();
  },
  doNe: f => {
    const l = BLD.b.doNe = BLD.b.doNe || [];
    BLD.mucNe = true;
    const i = l.indexOf(f);
    if (i >= 0) l.splice(i, 1); else if (l.length < 15) l.push(f); else BLD.bao = "Tối đa 15 món cần né.";
    veBld();
  },
  loi: n => { const l = BLD.b.loi; BLD.mucLoi = true; if (l.includes(n)) BLD.b.loi = l.filter(x => x !== n); else if (l.length < 12) l.push(n); else BLD.bao = "Tối đa 12 lõi."; veBld(); },
};
function moXep(x) { if (!x || !x.ma) return; BLD.b = x; BLD.cap = 5; BLD.dpIdx = -1; BLD.chon = ""; BLD.chonPos = ""; BLD.chonPhu = false; BLD.chonToc = false; BLD.moThaToc = false; BLD.boDo = 0; BLD.bao = ""; BLD.xoa = ""; _bcuon = {}; BLD.goc = JSON.stringify(x); veBld(); }
function bamO(r, c) {
  const l = capNay(), x = l.find(q => q[0] === r && q[1] === c), dang = oChon();
  const ma = !x && banDang(dienBai(BLD.b)).find(q => q[4] && q[0] === r && q[1] === c);
  if (ma) { const dst = BLD.dpIdx >= 0 ? dpObj().u : l; dst.push(ma.slice(0, 4)); BLD.chon = tenChinh(ma[2]); BLD.chonPos = r + "," + c; BLD.chonPhu = false; BLD.chonToc = false; BLD.boDo = 0; }
  else if (dang && dang !== x) { if (x) { x[0] = dang[0]; x[1] = dang[1]; } dang[0] = r; dang[1] = c; BLD.chon = ""; BLD.chonPos = ""; BLD.chonPhu = false; BLD.chonToc = false; }
  else {
    const same = x && dang === x;
    BLD.chon = x && !same ? (laOToc(x[2]) ? x[2] : tenChinh(x[2])) : "";
    BLD.chonPos = x && !same ? r + "," + c : "";
    BLD.chonPhu = false; BLD.chonToc = false; BLD.boDo = 0;
  }
  veBld();
}
bld.addEventListener("click", e => {
  const o = e.target.closest("[data-bo]"), v = e.target.closest("[data-bx]");
  if (o) { BLD.bao = ""; bamO(...o.dataset.bo.split(",").map(Number)); }
  else if (v) { BLD.bao = ""; VIEC[v.dataset.bx](v.dataset.v); }
});
bld.addEventListener("input", e => {
  if (!BLD.b) return;
  if (e.target.id === "bten") { BLD.b.ten = e.target.value; nhap(); }
  else if (e.target.dataset.bg === "dpTen" && BLD.dpIdx >= 0) { dpObj().ten = e.target.value; nhap(); }
  else if (e.target.dataset.bg) { BLD.b.cap[BLD.cap].ghi = e.target.value; nhap(); }
});
bld.addEventListener("toggle", e => {
  if (e.target.classList.contains("bne-box")) BLD.mucNe = e.target.open;
  else if (e.target.classList.contains("bloi")) BLD.mucLoi = e.target.open;
}, true);
document.addEventListener("keydown", e => {
  if (bld.hidden) return;
  if (e.key === "Escape" && !e.target.matches("input.tim")) { if (BLD.chonPhu) { BLD.chonPhu = false; veBld(); } else dongBld(); e.stopImmediatePropagation(); return; }
  if (!e.target.matches("input, select, textarea")) e.stopPropagation();
}, true);

try {
  const m = sessionStorage.getItem("tftBaiBao");
  if (m) { sessionStorage.removeItem("tftBaiBao"); BLD.bao = m; moBld(); }
} catch (_) {}
