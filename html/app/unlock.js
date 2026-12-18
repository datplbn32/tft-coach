// ===== Mở khóa tướng: điều kiện vẽ bằng HÌNH + đội đứng thay lúc CHƯA mở =====
// Người dùng dặn 17/12/2026: "chưa mở khóa phải chỉ cách xếp khi chưa mở, mở rồi thì lại 1 cách xếp khác".
// Thêm bài mới có tướng khóa: điền MOKHOA (cách mở) + THAY (ai đứng thay), xem README mục A2, rồi chạy kiemMoKhoa() trong console.
// Điều kiện đối chiếu với dữ liệu game: https://data.metatft.com/lookups/TFTSet19_latest_en_us.json → units[].unlock (kiểm 17/12/2026, 19.2).

// MOKHOA: mã nhiệm vụ (TASKS.id) → các ô điều kiện, vẽ từ trái sang phải.
//   {cap:7}                         từ Cấp 7
//   {do:3,u:["Yunara","Elise"],mon:"Jinx",s:2}  1 trong các tướng `u` cầm 3 món (vẽ đồ chuẩn của `mon`); s = tướng đó phải ≥ s★
//   {con:4,toc:["Pentakill",…]}     4 tướng KHÁC NHAU thuộc các tộc này trên sân (tự lấy mặt tướng từ bàn cờ đang xếp)
//   {sao:5,toc:["Rock",…]}          tổng 5★ của các tướng khác nhau thuộc tộc này
//   {he:9}                          9 tộc / hệ đang bật
//   {san:["Ziggs","Kobuko"]}        các tướng này cùng đứng trên sân
//   {mot:1}                         2 hàng đầu chỉ có 1 tướng
//   {vang:85}                       hết giao tranh còn ≥ 85 vàng
//   {nhac:5}                        đủ 5 nhạc cụ Baron
//   {gia:5}                         mỗi mức giá 1–5v có 1 tướng kề nhạc cụ Beach Pop
//   {dem:"275 giây",ic:"🎵",t:"…"}  đếm trong trận (máy không đo được, chỉ nhắc)
//   {hoac:1}                        chữ "hoặc"
const MOKHOA = {
  jxsm: [{ cap: 7 }, { do: 3, u: ["Yunara", "Elise"], mon: "Jinx" }],
  jxio: [{ cap: 7 }, { do: 3, u: ["Yunara", "Elise"], mon: "Jinx" }],
  smsm: [{ cap: 9 }, { he: 9 }],
  smjh: [{ cap: 9 }, { he: 9 }],
  smky: [{ cap: 9 }, { he: 9 }],
  kymk: [{ cap: 7 }, { con: 4, toc: ["Pentakill", "Swiftstriker"] }],
  kyky: [{ cap: 7 }, { con: 4, toc: ["Pentakill", "Swiftstriker"] }],
  mkmk: [{ sao: 9, toc: ["Pentakill"] }],
  kbah: [{ do: 1, u: ["Ziggs"], mon: "Lulu", s: 2 }],
  asah: [{ do: 2, u: ["Renekton", "Taric", "Zoe"], mon: "Ashe" }],
  llah: [{ san: ["Ziggs", "Kobuko"] }, { dem: "10 chiêu", ic: "✨", t: "Ziggs + Kobuko cùng đứng trên sân (bật 2 Hyperpop), tung chiêu tổng 10 lần" }],
  zcah: [{ cap: 7 }, { con: 5, toc: ["Beach Pop", "Juggernaut"] }],
  zcjv: [{ cap: 7 }, { con: 5, toc: ["Beach Pop", "Juggernaut"] }],
  zcbn: [{ cap: 7 }, { con: 5, toc: ["Beach Pop", "Juggernaut"] }],
  tlah: [{ gia: 5 }],
  samjv: [{ do: 2, u: ["Gnar"], mon: "Vayne" }],
  samjh: [{ do: 2, u: ["Katarina"], mon: "Jhin" }],
  vyjv: [{ cap: 7 }, { sao: 5, toc: ["Rock", "Trickshot"] }],
  vyil: [{ cap: 7 }, { sao: 5, toc: ["Rock", "Trickshot"] }],
  pkjv: [{ cap: 7 }, { vang: 85 }],
  thjh: [{ con: 4, toc: ["Classical"] }, { dem: "275 giây", ic: "🎵", t: "Địch bị tướng Cổ Điển Mê Hoặc tổng 275 giây: cứ giữ đủ 4 Cổ Điển trên sân là tự tới" }],
  vljh: [{ cap: 8 }, { mot: 1 }],
  wkgf: [{ san: ["Xayah"] }, { dem: "25.000", ic: "💥", t: "Cả đội gây tổng 25.000 sát thương khi Xayah đang trên sân" }],
  jngf: [{ san: ["Xayah"] }, { dem: "25 lợi tức", ic: "💰", t: "Nhận tổng 25 vàng lợi tức khi Xayah đang trên sân: ôm 50v thì 5 vòng là đủ" }],
  lsgf: [{ san: ["Xayah"] }, { dem: "40 máu", ic: "⚔️", t: "Trừ tổng 40 máu của người chơi khác khi Xayah đang trên sân: phải THẮNG giao tranh" }],
  algf: [{ cap: 7 }, { con: 4, toc: ["Heartsteel", "Prodigy"] }],
  tbio: [{ do: 1, u: ["Annie"], mon: "Shyvana", s: 2 }],
  gwio: [{ con: 3, toc: ["Ionic Spark"] }, { dem: "250 cổ vũ", ic: "📣", t: "Người hâm mộ Ionic Spark cổ vũ 250 lần: cứ giữ tộc Ionic Spark bật từ đầu trận là tự tới" }],
  bnbn: [{ nhac: 5 }, { san: ["Malzahar"] }, { dem: "60.000", ic: "💥", t: "Malzahar mạnh nhất gây tổng 60.000 sát thương" }],
  rkmk: "rk", rkjv: "rk", rksm: "rk", rkgf: "rk", rkio: "rk",
  rk: [{ cap: 8 }, { dem: "Thắng 4 liền", ic: "🏆", t: "Từ Cấp 8: thắng 4 trận liên tiếp" }, { hoac: 1 }, { dem: "Thua 3 liền", ic: "💀", t: "Từ Cấp 8: thua 3 trận liên tiếp" }]
};

// THAY: bài → tướng đang khóa → ai đứng thay. Ghi kiểu gọn ["A","B"], hoặc theo ô cấp {4:[…], "":[…]} ("" = các cấp còn lại).
//   Tool tự chọn trong danh sách: ưu tiên đội ĐỦ điều kiện để mở khóa, rồi tướng đã có, rồi thứ tự ghi ở đây.
//   Danh sách do AI chọn theo tộc (guide chỉ vẽ đội đã mở khóa).
const THAY = {
  ah: { Kobuko: ["Annie", "Zoe"], Ashe: ["Renekton", "Zoe"], Lulu: ["Kobuko", "Renekton", "Zoe"], Zac: ["Renekton", "Yorick", "Braum", "Zoe"], Taliyah: ["Graves"] },
  jv: { Samira: { 1: ["Karthus"], 2: ["Annie", "Varus"], 3: ["Karthus", "Varus"], "": ["Varus", "Karthus"] }, Vayne: { 4: ["Yorick", "Varus", "Karthus"], "": ["Samira", "Varus", "Karthus"] }, Zac: { 4: ["Annie", "Yorick", "Renekton"], "": ["Renekton", "Braum", "Annie"] }, Pyke: ["Samira", "Varus"] },
  jh: { Samira: ["Lucian", "Galio", "Kennen"], Thresh: ["Katarina"], Vladimir: ["Renata"], Smeech: ["Senna", "Xayah"] },
  ky: { Kayle: ["Gnar", "Karthus"], Smeech: ["Viego"] },
  mk: { Kayle: { 4: ["Swain", "Camille", "Annie"], "": ["Gnar", "Swain", "Camille"] }, Mordekaiser: { 4: ["Garen", "Swain"], "": ["Gnar", "Swain"] } },
  sm: { Jinx: ["Yunara", "Elise"], Smeech: ["Rell", "Viego"] },
  gf: { Wukong: ["Galio", "Braum"], Janna: ["Lux", "Kayn", "Ekko", "Neeko"], "Lee Sin": ["Sett"], Alune: ["Ezreal"] },
  io: { Tibbers: ["Briar", "Shyvana", "Aurora"], Jinx: ["Yunara", "Aurora", "Shyvana"], Gwen: ["Lux", "Briar", "Yunara"] },
  il: { Vayne: ["Varus", "Camille", "Gnar"] },
  bn: { Zac: ["Annie", "Renekton", "Gragas"], "Baron Nashor": ["Garen", "Lux"] }
};
// THEM: đổi thêm 1 con KHÔNG bị khóa, chỉ dùng khi thay xong vẫn thiếu điều kiện mở: bài → tướng khóa → ô cấp → [[ai ra, [ai vào]]].
const THEM = {
  jv: { Zac: { 4: [["Gnar", ["Yorick", "Renekton"]], ["Samira", ["Yorick", "Renekton"]]] } },
  gf: { Alune: { 4: [["Lucian", ["Sett"]]], "": [["Leona", ["Sett"]]] } }
};
// CHO: chỗ đứng riêng khi 1 tướng đứng thay (không ghi thì tool tự đặt: đỡ đòn lên hàng 1, đánh xa xuống hàng 4).
//   jh: Vladimir cần 2 hàng đầu chỉ 1 tướng → chưa có Thresh thì Nasus đứng một mình, Katarina lùi lại.
const CHO = {
  jh: { Thresh: { 5: { Nasus: [0, 3], Katarina: [2, 2] }, 6: { Nasus: [0, 3], Katarina: [2, 2] }, 7: { Nasus: [0, 3], Katarina: [2, 2] } }, Vladimir: { "": { Renata: [3, 3] } } }
};

const theoCap = (x, row) => !x ? null : Array.isArray(x) ? x : x[row] || x[""] || null;
const dkCua = id => typeof MOKHOA[id] === "string" ? MOKHOA[MOKHOA[id]] : MOKHOA[id] || [];
const mkTask = (b, u) => TASKS.find(t => t.b === b && t.u === u);
// Tướng đứng được 2 hàng trên: UFRONT (đỡ đòn) + mấy con guide vẫn đặt ở trên
const TRUOC2 = new Set(["Elise", "Briar", "Graves", "Smeech", "Amumu"]);
const dungTruoc = u => UFRONT.has(u) || TRUOC2.has(u);
const coTocMk = (u, ds) => (UTR[u] || []).some(t => ds.includes(t));
// Số tộc / hệ đang bật (để mở Smeech). Heartsteel và R&B bật từ 1 tướng (dữ liệu game 19.2).
function soHe(units) {
  const d = {};
  new Set(units).forEach(u => (UTR[u] || []).forEach(t => { d[t] = (d[t] || 0) + 1; }));
  return Object.keys(d).filter(t => d[t] >= (t === "Heartsteel" || t === "R&B" ? 1 : (TBP[t] || [1])[0])).length;
}
// Đội `units` (coi như đã mua đủ) có đủ điều kiện XẾP ĐỘI để mở khóa không. Điều kiện đếm trong trận / đồ / vàng không xét.
function duXep(id, units) {
  const us = [...new Set(units)];
  return dkCua(id).every(d =>
    d.con ? us.filter(u => coTocMk(u, d.toc)).length >= d.con
      : d.sao ? us.filter(u => coTocMk(u, d.toc)).reduce((s, u) => s + Math.max(HAVE[u] || 0, COST[u] <= 2 ? 2 : 1), 0) >= d.sao
      : d.he ? soHe(us) >= d.he
      : d.san ? d.san.every(u => us.includes(u))
      : true);
}
// Nhiệm vụ của tướng t.u còn cần không ở ô cấp `row`: còn được vẽ ở bàn cờ cấp này / cấp sau, hoặc còn cần để mở tướng khác (Kobuko → Lulu)
function conCanMo(t, row) {
  if (!t.u || row <= t.z) return true;
  const o = HEX[t.b] || {};
  if (Object.keys(o).some(r => +r >= row && o[r].u.some(x => split(x[2]).includes(t.u)))) return true;
  return TASKS.some(q => q.b === t.b && q.id !== t.id && q.u && !DONE[q.id] && !HAVE[q.u] && row >= q.a && (q.k || []).includes(t.u) && conCanMo(q, row));
}

// Tướng đang khóa có ô trên bàn `cells` (ô "Smeech / Rell": tướng ghi đầu là tướng cần mở)
const khoaTren = cells => {
  const out = [];
  cells.forEach(([, , raw]) => { const p = pickedOf(raw) || split(raw)[0], d = split(raw)[0]; [d, p].forEach(u => { if (COST[u] && locked(u) && !out.includes(u)) out.push(u); }); });
  return out;
};

// Bàn cờ lúc CHƯA mở: đổi từng tướng đang khóa thành người đứng thay.
// Trả về { u: các ô, thay: Map(người đứng thay → tướng đang khóa), du: [tướng khóa mà đội này đủ điều kiện mở] }
function banChuaMo(b, row, cells, khoaThem) {
  const chon = raw => pickedOf(raw) || split(raw)[0];
  const co = cells.map(c => ({ r: c[0], c: c[1], raw: c[2], u: SUMMON[c[2]] ? null : chon(c[2]) }));
  const khoa = co.filter(x => x.u && COST[x.u] && locked(x.u));
  const canMo = [...new Set([...khoa.map(x => x.u), ...(khoaThem || [])])].map(u => mkTask(b, u)).filter(Boolean);
  const giu = co.filter(x => x.u && !khoa.includes(x)).map(x => x.u);
  const ds = khoa.map(x => {
    const l = [...(theoCap((THAY[b] || {})[x.u], row) || []), ...split(x.raw)];
    return [...new Set(l)].filter(v => COST[v] && !locked(v) && !giu.includes(v));
  });
  const them = canMo.flatMap(t => theoCap(((THEM[b] || {})[t.u] || {}), row) || []).flatMap(([ra, vao]) => vao.map(v => [ra, v]));
  let tot = null;
  const xet = (bo, doi) => {
    const us = [...giu.filter(u => !doi || u !== doi[0]), ...bo.filter(Boolean), ...(doi ? [doi[1]] : [])];
    if (new Set(us).size !== us.length) return;
    const diem = canMo.filter(t => duXep(t.id, us)).length * 100 + bo.reduce((s, v, i) => s + (v ? (HAVE[v] ? 10 : 0) - ds[i].indexOf(v) : -60), 0) - (doi ? 5 : 0);
    if (!tot || diem > tot.diem) tot = { diem, bo, doi, us };
  };
  const de = (i, bo) => {
    if (i === khoa.length) { xet(bo, null); them.forEach(d => { if (giu.includes(d[0]) && COST[d[1]] && !locked(d[1])) xet(bo, d); }); return; }
    ds[i].forEach(v => { if (!bo.includes(v)) de(i + 1, [...bo, v]); });
    de(i + 1, [...bo, null]);
  };
  de(0, []);
  const thay = new Map(), dat = {};
  const chiem = new Set(co.map(x => x.r + "," + x.c));
  const tim = r => { for (const d of [0, 1, 2, 3]) for (const c of [3 - d, 3 + d]) if (!chiem.has(r + "," + c)) return c; return -1; };
  const doiO = (x, v, moi) => {
    const cungO = split(x.raw).includes(v) && !(x.r === 3 && UFRONT.has(v));        // ô "Smeech / Rell": Rell đỡ đòn thì vẫn kéo lên hàng 1
    x.u = v; x.raw = v; thay.set(v, moi);
    if (cungO) return;
    const r2 = x.r === 3 && dungTruoc(v) ? 0 : x.r <= 1 && !dungTruoc(v) ? 3 : x.r;
    if (r2 !== x.r) { const c2 = tim(r2); if (c2 >= 0) { chiem.delete(x.r + "," + x.c); x.r = r2; x.c = c2; chiem.add(r2 + "," + c2); } }
  };
  khoa.forEach((x, i) => {
    const kh = x.u, v = tot.bo[i];
    if (!v) return;
    doiO(x, v, kh);
    const p = theoCap((CHO[b] || {})[kh], row);
    if (p && p[v]) Object.assign(dat, p);
  });
  if (tot.doi) {
    const x = co.find(y => y.u === tot.doi[0]);
    if (x) doiO(x, tot.doi[1], (canMo.find(t => duXep(t.id, tot.us)) || canMo[0]).u);
  }
  co.forEach(x => { const p = dat[x.u]; if (p && !co.some(y => y !== x && !dat[y.u] && y.r === p[0] && y.c === p[1])) { x.r = p[0]; x.c = p[1]; } });
  // Triệu hồi theo tộc (Aatrox 3 Rock, nhạc cụ 3 Beach Pop): thiếu tộc thì không vẽ
  const us = co.filter(x => x.u).map(x => x.u);
  const can = { Aatrox: "Rock", "Nhạc cụ": "Beach Pop" };
  const con = co.filter(x => x.u || !can[x.raw] || us.filter(u => coTocMk(u, [can[x.raw]])).length >= 3);
  return { u: con.map(x => [x.r, x.c, x.raw]), thay, du: canMo.filter(t => duXep(t.id, us)).map(t => t.u) };
}

// Người đang đứng thay tướng khóa ở ô cấp `row` (theo bàn cờ đang áp dụng): Map(người đứng thay → tướng khóa)
function thayDang(b, row) {
  const h = typeof HEX !== "undefined" && HEX[b] && HEX[b][row] ? hexOf(b, row, true) : null;
  return (h && h.thay) || new Map();
}

// ===== Vẽ dải "cách mở khóa" dưới bàn cờ =====
const mkTip = t => ` data-tip="${esc(t)}"`;
const mkMat = (u, ok, phu, cls) => `<span class="mkf${ok ? " ok" : ""}${cls || ""}"${mkTip(u + (ok ? " ✓" : " (chưa có)"))}><img src="${face(u)}" alt="${esc(u)}" style="border-color:${KC[COST[u]] || "#8a94a6"}" ${FBI}>${phu ? `<b>${phu}</b>` : ""}</span>`;
const mkO = (ok, chu, tip) => `<span class="mko${ok ? " ok" : ""}"${mkTip(tip)}>${chu}</span>`;

function dkHtml(d, n, tren, doMap) {
  const dangChoi = n.row === STG;
  const cap = typeof capHienTai === "function" && dangChoi && capHienTai() || [0, 4, 5, 6, 7, 8, 9, 10][n.row] || 3;
  const g = typeof LIVE_STATE !== "undefined" && dangChoi && typeof LIVE_STATE.gold === "number" ? LIVE_STATE.gold : -1;
  if (d.cap) return mkO(cap >= d.cap, `Cấp ${d.cap}`, `Phải từ Cấp ${d.cap} trở lên`);
  if (d.hoac) return `<em>hoặc</em>`;
  if (d.do) {
    const ai = d.u.find(u => HAVE[u] && tren.includes(u)) || d.u.find(u => HAVE[u]) || d.u.find(u => tren.includes(u)) || d.u[0];
    const co = doMap && doMap.get(ai) ? doMap.get(ai).length : 0;
    const mon = (UB[d.mon] || []).slice(0, d.do);
    const duSao = !d.s || (HAVE[ai] || 0) >= d.s;
    return mkMat(ai, !!HAVE[ai] && duSao, d.s ? `${d.s}★` : "") + `<em>+</em>` +
      `<span class="mki${co >= d.do ? " ok" : ""}"${mkTip(`${ai}${d.s ? ` ${d.s}★` : ""} cầm ${d.do} món hoàn chỉnh (món nào cũng được, tốt nhất là đồ của ${d.mon})${d.u.length > 1 ? `. Cũng được: ${d.u.filter(x => x !== ai).join(" / ")}` : ""}`)}>${mon.map(([f]) => `<img src="${CDNI("items/" + f)}" alt="" ${FBI}>`).join("")}<b>${d.do} đồ</b></span>`;
  }
  if (d.con || d.sao) {
    const us = [...new Set(tren)].filter(u => coTocMk(u, d.toc)), ten = d.toc.map(t => TVI0[t] || t).join(" / ");
    const co = d.con ? us.filter(u => HAVE[u]).length : us.reduce((s, u) => s + (HAVE[u] || 0), 0), can = d.con || d.sao;
    return us.map(u => mkMat(u, !!HAVE[u], d.sao && HAVE[u] ? `${HAVE[u]}★` : "", !HAVE[u] && co >= can ? " thua" : "")).join("") +
      mkO(co >= can, d.con ? `${Math.min(co, can)}/${can}` : `${co}/${can}★`, d.con ? `${can} tướng ${ten} KHÁC NHAU cùng đứng trên sân` : `Cộng sao các tướng ${ten} khác nhau trên sân phải đủ ${can}★: nâng con rẻ lên 2★ trước`);
  }
  if (d.he) { const h = soHe(tren.filter(u => HAVE[u])); return mkO(h >= d.he, `${h}/${d.he} tộc`, `Đội trên sân phải bật ${d.he} tộc / hệ. Mua đủ các con trên bàn cờ này là bật ${soHe(tren)}`); }
  if (d.san) return d.san.map(u => mkMat(u, !!HAVE[u])).join("<em>+</em>") + `<em>trên sân</em>`;
  if (d.mot) return `<span class="mkh"${mkTip("2 hàng đầu CHỈ có 1 tướng, mọi tướng khác lùi xuống 2 hàng sau")}>${[0, 1].map(r => `<i>${[0, 1, 2, 3, 4, 5, 6].map(c => `<u${!r && c === 3 ? ' class="on"' : ""}></u>`).join("")}</i>`).join("")}</span><em>chỉ 1 tướng</em>`;
  if (d.vang) return mkO(g >= d.vang, `💰 ${g >= 0 ? g + "/" : ""}${d.vang}v`, `Đánh xong 1 trận mà còn từ ${d.vang} vàng trở lên`);
  if (d.nhac) { const k = (EARLY.nc || []).length; return mkO(k >= d.nhac, `🎼 ${k}/${d.nhac}`, "Mua đủ 5 nhạc cụ Baron ở shop: " + Object.entries(NHACCU).map(([t, v]) => `${t} ${v}v${(EARLY.nc || []).includes(t) ? " ✓" : ""}`).join(" · ") + ". Để trên ghế"); }
  if (d.gia) return [1, 2, 3, 4, 5].map(v => `<span class="mkg" style="--k:${KC[v]}"${mkTip(`1 tướng ${v} vàng đứng kề nhạc cụ Beach Pop`)}>${v}v</span>`).join("") + `<em>kề</em><img class="mkn" src="${CDNI("champions/" + SUMMON["Nhạc cụ"].img)}" alt="" ${FBI}>`;
  if (d.dem) return `<span class="mko dem"${mkTip(d.t || d.dem)}>${d.ic || ""} ${esc(d.dem)}</span>`;
  return "";
}

// Dải mở khóa của 1 ô cấp. Chưa mở: hình cách mở + ô "Đã mở". Đã mở: thu gọn 1 mặt tướng ✓ (bỏ tick lại được).
function moKhoaHtml(n, hd) {
  const ds = TASKS.filter(t => t.b === n.b && t.u && n.row >= t.a && !HAVE[t.u] && conCanMo(t, n.row));
  const chua = ds.filter(t => !DONE[t.id]), roi = ds.filter(t => DONE[t.id]);
  if (!ds.length) return "";
  const khoa = (hd && hd.khoa) || [];
  chua.sort((a, b) => khoa.includes(b.u) - khoa.includes(a.u));
  const tren = (hd ? hd.u : []).map(x => pickedOf(x[2]) || split(x[2])[0]).filter(u => COST[u]);
  let doMap = null;
  if (n.row === STG && n.b === sel && typeof doChoAi === "function" && typeof trkPlan === "function") {
    doMap = new Map();
    try { doChoAi(trkPlan()).forEach(x => { if (x.to) { if (!doMap.has(x.to)) doMap.set(x.to, []); doMap.get(x.to).push(x.f); } }); } catch (_) { doMap = null; }
  }
  return `<div class="mkb">${chua.map(t => {
    const dk = dkCua(t.id), h = dk.map(d => dkHtml(d, n, tren, doMap)).join("");
    const du = n.row === STG && !dk.some(d => d.dem || d.mot || d.gia) && !/class="mk[foi]"/.test(h);      // mọi ô đều ✓ → khung xanh
    return `<div class="mkr${khoa.includes(t.u) ? "" : " xa"}${du ? " du" : ""}">
      <span class="mkl"${mkTip(t.t)}><img src="${face(t.u)}" alt="${esc(t.u)}" style="border-color:${KC[COST[t.u]]}" ${FBI}><i>🔒</i><small>${esc(SHORT_NM[t.u] || t.u)}</small></span><em>⇐</em>
      <span class="mkd">${h}</span>
      <label class="mkt"${mkTip(`Thấy ${t.u} ở shop là đã mở (TFT Coach đang bật thì tự đánh dấu)`)}><input type="checkbox" data-task="${t.id}">Đã mở</label></div>`;
  }).join("")}${roi.length
    ? `<div class="mkx">${roi.map(t => `<label${mkTip(`${t.u} đã mở khóa. Bấm để bỏ nếu đánh dấu nhầm`)}><input type="checkbox" data-task="${t.id}" checked><img src="${face(t.u)}" alt="${esc(t.u)}" ${FBI}>✓ đã mở</label>`).join("")}</div>` : ""}</div>`;
}

// Tự kiểm dữ liệu (chạy trong console khi thêm / sửa bài): trả về danh sách lỗi, rỗng = đủ.
function kiemMoKhoa() {
  const loi = [], nho = [], giuH = HAVE, giuD = DONE, giuP = PICK;
  try {
    HAVE = {}; DONE = {}; PICK = {};
    Object.keys(HEX).forEach(b => Object.keys(HEX[b]).forEach(r => {
      const g = HEX[b][r], row = +r, kh = [...new Set(g.u.flatMap(x => split(x[2])).filter(u => LOCKT[u]))];
      kh.forEach(u => {
        const t = mkTask(b, u);
        if (!t) loi.push(`${b}${r}: ${u} bị khóa mà bài này không có nhiệm vụ (TASKS)`);
        else if (!dkCua(t.id).length) loi.push(`${b}${r}: ${u} chưa có cách mở bằng hình (MOKHOA.${t.id})`);
      });
      // thử mọi tổ hợp tướng đã mở / chưa mở
      for (let m = 0; m < 1 << kh.length; m++) {
        DONE = {};
        kh.forEach((u, i) => { if (m >> i & 1) LOCKT[u].forEach(id => { DONE[id] = 1; }); });
        const h = hexOf(b, row, true), us = h.u.filter(x => !SUMMON[x[2]]).map(x => pickedOf(x[2]) || split(x[2])[0]);
        const mo = kh.filter(u => !DONE[(mkTask(b, u) || {}).id]).join("+") || "(mở hết)";
        us.filter(u => locked(u)).forEach(u => loi.push(`${b}${r} khóa ${mo}: không có ai đứng thay ${u}`));
        if (new Set(us).size !== us.length) loi.push(`${b}${r} khóa ${mo}: trùng tướng ${us}`);
        if (new Set(h.u.map(x => x[0] + "," + x[1])).size !== h.u.length) loi.push(`${b}${r} khóa ${mo}: 2 tướng chung 1 ô`);
        const cho = us.reduce((s, u) => s + (O2[u] || 1), 0);
        if (row && cho !== SLOTS[row]) loi.push(`${b}${r} khóa ${mo}: ${cho} chỗ, cần ${SLOTS[row]}`);
        // Đội đứng thay phải đủ điều kiện mở (còn nhiều tướng khóa cùng lúc thì có thể phải mở con kia trước: chỉ ghi lưu ý)
        (h.khoa || []).forEach(u => {
          const t = mkTask(b, u);
          if (!t || (h.du || []).includes(u)) return;
          const canKhoa = dkCua(t.id).some(d => d.san && d.san.some(x => locked(x)));        // Lulu cần Kobuko, Kobuko cũng đang khóa
          if (canKhoa || dkCua(t.id).some(d => d.cap > (SLOTS[row] || 3))) return;
          (h.khoa.length > 1 ? nho : loi).push(`${h.khoa.length > 1 ? "(lưu ý) " : ""}${b}${r} khóa ${mo}: đội đứng thay chưa đủ điều kiện mở ${u} (${us.join(", ")})`);
        });
      }
    }));
  } finally { HAVE = giuH; DONE = giuD; PICK = giuP; }
  return [...loi, ...nho];
}

// Kiểm 1 bài (hoặc mọi bài) đã đủ bảng chưa: gõ kiemBai("mã") hoặc kiemBai() trong console. Trả về danh sách việc còn thiếu, rỗng = đủ.
// Dòng "(lưu ý)" = nên xem lại, không bắt buộc.
function kiemBai(chi) {
  const thieu = [], nho = [], bang = { AB, WTP, HEX, NOW_TIPS, ECO, POS, GRP, CARRY, META, IR, EMB, AUGFIT, AUGSETUP, AUGSRC };
  const tenLoi = new Set([...Object.keys(AV), ...AUG.map(x => Array.isArray(x) ? x[0] : x.n || x.name || x)]);
  Object.keys(BR).filter(k => !chi || k === chi).forEach(k => {
    Object.entries(bang).forEach(([t, o]) => { if (!o[k]) thieu.push(`${k}: thiếu bảng ${t}`); });
    if (!RT[k]) nho.push(`(lưu ý) ${k}: chưa có mốc lên cấp riêng (RT), đang dùng mốc chung`);
    if (N.filter(n => n.b === k).length !== 8) thieu.push(`${k}: N phải đủ 8 ô cấp`);
    if (typeof SANTOP !== "undefined" && SANTOP[k] && !(SANTOP[k].manh && SANTOP[k].dang && SANTOP[k].gom)) thieu.push(`${k}: bài 🎲 thiếu SANTOP.manh / dang / gom (mảnh nên mua giữ, README bảng dữ liệu)`);
    trkUnits(k).forEach(u => { if (!COST[u]) thieu.push(`${k}: ${u} chưa có trong COST`); if (!UTR[u]) thieu.push(`${k}: ${u} chưa có trong UTR (tộc)`); if (!RL[u]) nho.push(`(lưu ý) ${k}: ${u} chưa có vai trò (RL)`); });
    if (CARRY[k] && !(UB[CARRY[k]] || []).length) thieu.push(`${k}: ${CARRY[k]} chưa có đồ chuẩn (UB)`);
    // ----- Lõi hợp bài -----
    const a = AB[k] || {}, rec = (a.rec || []).map(x => x[0]);
    if (!a.kieu) thieu.push(`${k}: AB.kieu (fast9 / chuan / reroll)`);
    if (!(a.tr || []).length) thieu.push(`${k}: AB.tr trống → lõi tộc của bài sẽ bị báo "sai bài"`);
    if (rec.length < 8) thieu.push(`${k}: mới có ${rec.length} lõi nên lấy (AB.rec), cần ít nhất 8`);
    ["advEarly", "advLate", "txt"].forEach(f => { if (!a[f]) thieu.push(`${k}: AB.${f} (lời dặn chọn lõi)`); });
    if (Object.keys(AUGFIT[k] || {}).length < 8) thieu.push(`${k}: AUGFIT mới có ${Object.keys(AUGFIT[k] || {}).length} lõi có số liệu, cần ít nhất 8`);
    if ((AUGSETUP[k] || []).length !== 3) thieu.push(`${k}: AUGSETUP phải đủ 3 lượt lõi (2-1 / 3-2 / 4-2)`);
    [...rec, ...(a.avoid || []), ...Object.keys(AUGFIT[k] || {}), ...((WTP[k] || {}).augs || [])].forEach(x => { if (!tenLoi.has(x)) thieu.push(`${k}: tên lõi "${x}" không có trong game (AUG / AV)`); });
    if (!LOIH.some(x => x[1].includes(k))) nho.push(`(lưu ý) ${k}: không có lõi nào trong LOIH dẫn tới bài này`);
    if (!(a.tr || []).some(t => (TRB[t] || []).includes(k))) thieu.push(`${k}: TRB chưa ghi bài này ở tộc nào`);
  });
  return [...thieu, ...kiemMoKhoa().filter(x => !chi || x.replace("(lưu ý) ", "").startsWith(chi)), ...nho];
}
