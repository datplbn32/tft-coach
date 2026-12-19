// ===== GIỮ MÁU ĐẦU TRẬN (chưa chốt bài) + MUA AI TRƯỚC KHI ÍT VÀNG =====
// Thêm 17/12/2026 theo lời người chơi: "chưa chốt thì phải def máu thật tốt", "có 1 vàng mà tool kêu mua 3 con 1 vàng".
//
// MANH / MANHT: sức mạnh từng tướng / từng mốc tộc ở Cấp 4–5, tính từ TỈ LỆ THẮNG THẬT của 383 bàn đầu trận
// (MetaTFT "early options" của 68 cụm bài, patch 19.2, tải 17/12/2026). Số càng lớn = bàn có con đó thắng càng nhiều.
// Thử trên các bàn chưa dùng để tính: khớp 0,65 (Cấp 4) và 0,58 (Cấp 5); cách chấm cũ của tool chỉ khớp 0,29 và 0,22.
// Đổi patch thì nhờ AI tính lại (README mục "Số liệu giữ máu đầu trận"), đừng sửa tay.
const MANH={"Kayn":.22,"Syndra":.18,"Tibbers":.18,"Yunara":.18,"Karthus":.14,"Jax":.13,"Amumu":.13,"Briar":.11,"Gnar":.10,"Evelynn":.10,"Malzahar":.10,"Katarina":.08,"Samira":.07,"Viego":.07,"Varus":.06,"Ashe":.06,"Renekton":.06,"Tristana":.05,"Lucian":.05,"Olaf":.04,"Draven":.03,"Ekko":.02,"Ziggs":.02,"Camille":.01,"K'Sante":.01,"Lulu":.01,"Kennen":.01,"Sett":.01,"Galio":0,"Braum":-.01,"Swain":-.01,"Elise":-.01,"Ezreal":-.02,"Zoe":-.03,"Leona":-.03,"Neeko":-.03,"Lux":-.04,"Nasus":-.04,"Kai'Sa":-.06,"Lillia":-.07,"Annie":-.07,"Senna":-.09,"Taric":-.10,"Gragas":-.12,"Kobuko":-.12,"Qiyana":-.13,"Bard":-.14,"Renata":-.18,"Illaoi":-.21,"Seraphine":-.30};
const MANHT={"Pentakill":.25,"Ionic Spark":.25,"Frontman":.25,"Beach Pop":.24,"Bodyguard":.20,"Arcanist":.18,"Prodigy":.12,"Slayer":.09,"Hitmaker":.08,"Juggernaut":.08,"Trickshot":.07,"Renegade":.07,"Illbeats":.04,"Jazz":.02,"Encore":-.01,"Classical":-.03,"Hyperpop":-.03,"Swiftstriker":-.03,"True Damage":-.03,"Choreographer":-.03,"Heartsteel":-.04,"K/DA":-.06};
// Các số dưới đây do AI ĐẶT (số liệu tải về không tách theo sao / không có bàn thiếu người):
//  thêm 1 người vào ô trống +0,6 · lên 2★ +0,6 · 3★ +1,2 · tướng 4–5v có sớm +0,25 · thiếu tướng đỡ đòn bị trừ.
const SM = { nguoi: .6, sao2: .6, sao3: 1.2, dat: .25, doi: .12, dungSau: .08, baiKhac: .03 };
const manhU = (u, s) => (MANH[u] != null ? MANH[u] : COST[u] >= 4 ? SM.dat : 0) + (s >= 3 ? SM.sao3 : s >= 2 ? SM.sao2 : 0);
// Sức mạnh 1 đội: st(u) = số sao
function manhDoi(team, st) {
  let s = 0, fr = 0;
  const cnt = {}, act = [];
  team.forEach(u => {
    s += SM.nguoi + manhU(u, st(u));
    if (UFRONT.has(u)) fr++;
    (UTR[u] || []).forEach(t => { cnt[t] = (cnt[t] || 0) + 1; });
  });
  Object.entries(cnt).forEach(([t, n]) => {
    const lv = (TBP[t] || []).filter(x => x <= n).length;
    if (lv) { s += lv * (MANHT[t] || 0); act.push({ t, n: TBP[t][lv - 1] }); }
  });
  // Bàn thật: 2–3 tướng đỡ đòn là tốt nhất; 1 con hay toàn đỡ đòn đều thua nhiều hơn
  if (team.length >= 3) s -= fr === 0 ? .4 : fr === 1 ? .1 : fr === team.length ? .15 : 0;
  return { s, act, fr };
}
const compU = b => new Set(typeof trkUnits === "function" ? trkUnits(b) : [...(EARLYU[b] || [])]);
const saoCo = u => HAVE[u] || 0;
// Số bản đang cầm (ước lượng từ lượt mua máy quét đếm được + số sao đã tick)
const soBan = u => {
  const h = saoCo(u), n = (EARLY.u || {})[u] || 0;
  return h >= 3 ? 9 : h === 2 ? Math.max(3, Math.min(8, n)) : h === 1 ? Math.max(1, Math.min(2, n)) : 0;
};
const oSan = () => {                               // số ô trên sân: theo cấp đọc được, không có thì theo ô đang bấm
  const c = typeof capHienTai === "function" ? capHienTai() : 0;
  return Math.max(4, Math.min(8, c || [4, 4, 5, 6, 7, 8, 8, 8][STG] || 4));
};
// Chọn đội mạnh nhất từ danh sách ứng viên (giữ nguyên các con trong `san`): tìm kiểu "giữ 40 hướng tốt nhất"
function xepDoi(cand, k, san, them) {
  let beam = [{ t: san.slice(), v: 0 }];
  const diem = t => manhDoi(t, u => saoCo(u) || 1).s + t.reduce((s, u) => s + (them ? them(u) : 0), 0);
  for (let i = san.length; i < k; i++) {
    const m = new Map();
    beam.forEach(x => cand.forEach(u => {
      if (x.t.includes(u)) return;
      const t = [...x.t, u], key = t.slice().sort().join("|");
      if (!m.has(key)) m.set(key, { t, v: diem(t) });
    }));
    if (!m.size) break;
    beam = [...m.values()].sort((a, b) => b.v - a.v).slice(0, 40);
  }
  return beam[0].t;
}

// ----- Đội giữ máu: tướng ĐANG CÓ xếp đội mạnh nhất trước; còn ô trống thì gợi ý con nên mua -----
var _DT = { k: "", v: null };
function doiTam() {
  if (typeof UTR === "undefined") return null;
  const key = [STG, oSan(), JSON.stringify(HAVE), JSON.stringify(typeof shopSeen === "function" ? shopSeen() : {}), JSON.stringify(EARLY.t || {}), EARLY.lk || "", JSON.stringify(EARLY.c), JSON.stringify(EARLY.u), JSON.stringify(EARLY.ag || []), [...santopGiu().keys()].join()].join("|");
  if (_DT.k === key) return _DT.v;
  _DT.k = key;
  return (_DT.v = doiTamTinh());
}
const giaToiDa = k => k <= 4 ? 3 : k <= 6 ? 4 : 5;      // Cấp 4 trở xuống shop hầu như không có tướng 4v
function doiTamTinh() {
  const k = oSan();
  const g = nghieng();
  const lean = g && g.top ? g.top.b : null;
  const leanU = lean ? compU(lean) : new Set();
  const co = Object.keys(HAVE).filter(u => HAVE[u] && COST[u] && UTR[u]);
  const raSan = santopRaSan();                           // mảnh 🎲 phải đứng sân mới tích được (Illaoi): xếp vào trước
  const san = xepDoi(co, Math.min(k, co.length), [...raSan.keys()].filter(u => co.includes(u)).slice(0, k), u => leanU.has(u) ? SM.baiKhac : 0);
  let team = san;
  if (san.length < k) {
    // Ô trống: con mạnh, ghép được tộc với đội đang có, rẻ / hay ra thì dễ gặp, bài đang nghiêng cũng dùng thì khỏi bán
    const cand = Object.keys(COST).filter(u => UTR[u] && !HAVE[u] && COST[u] <= giaToiDa(k) && !KHOA.has(u));
    team = xepDoi(cand, k, san, u => HAVE[u] ? 0 : (leanU.has(u) ? SM.dungSau : 0) + Math.min(3, shopN(u)) * .03 - (COST[u] - 1) * .08);
  }
  if (team.length < 2) return null;
  const r = manhDoi(team, u => saoCo(u) || 1);
  team = team.slice().sort((a, b) => (UFRONT.has(b) - UFRONT.has(a)) || (saoCo(b) - saoCo(a)) || (COST[b] - COST[a]));
  const bo = co.filter(u => !team.includes(u));         // đang ngồi ghế
  const gom = santopGiu();                               // mảnh bài 🎲 đang gom (data-comps.js): chưa bán
  const ban = bo.filter(u => saoCo(u) === 1 && soBan(u) < 2 && !leanU.has(u) && COST[u] <= 3 && !gom.has(u));
  // Ngồi ghế mà KHÔNG bảo bán: ghi rõ lý do (hiện ở hàng ✋) để người chơi biết tool nghĩ gì về từng con đang cầm
  const giu = bo.filter(u => !ban.includes(u)).map(u => [u,
    gom.has(u) ? "mảnh của bài 🎲 " + BR[gom.get(u)][0].split(" (")[0] + ": giữ thử tới Cấp 6"
    : saoCo(u) >= 2 ? "đã " + saoCo(u) + "★"
    : soBan(u) >= 2 ? "có đôi, thêm 1 bản là lên 2★"
    : leanU.has(u) ? "bài đang nghiêng (" + BR[lean][0].split(" (")[0] + ") có dùng"
    : "tướng " + COST[u] + " vàng, hiếm gặp: giữ tới khi chốt bài"]);
  return {
    team, act: r.act, k, lean, fr: r.fr, san, mua: team.filter(u => !HAVE[u]),
    ban, giu, raSan,
    keep: team.filter(u => leanU.has(u))
  };
}

// ----- Điểm mua: mua thêm 1 bản / 2 bản / 3 bản của tướng u thì được bao nhiêu -----
// Chưa chốt: đội trên sân mạnh lên bao nhiêu (ô trống > lên 2★ > thay con yếu > có đôi) + bài đang nghiêng có dùng không.
function diemChuaChot() {
  const k = oSan(), d = doiTam();
  const san = d ? d.san : [];
  const leanU = d && d.lean ? compU(d.lean) : new Set();
  const anyU = new Set(Object.keys(BR).flatMap(b => [...(EARLYU[b] || [])]));
  const the = (u, n) => {                               // sức mạnh đội khi có n bản của u
    const s = n >= 9 ? 3 : n >= 3 ? 2 : n ? 1 : 0;
    const st = x => x === u ? s : saoCo(x) || 1;
    const goc = san.filter(x => x !== u);
    let v = manhDoi(goc, st).s;
    if (s) {
      if (goc.length < k) v = manhDoi([...goc, u], st).s;
      else goc.forEach((x, i) => { const t = goc.slice(); t[i] = u; v = Math.max(v, manhDoi(t, st).s); });
      v += (leanU.has(u) ? SM.dungSau : anyU.has(u) ? SM.baiKhac : 0) + (n >= 2 && n !== 4 && n !== 7 ? SM.doi : 0);
    }
    return v;
  };
  return u => {
    const n = soBan(u);
    const v = [0, 1, 2, 3].map(i => the(u, n + i));
    return [v[1] - v[0], v[2] - v[1], v[3] - v[2]];
  };
}
// Đã chốt: chủ lực > con cầm đồ > con của cấp đang chơi > con của cấp sau; bản thứ 3 (lên 2★) đáng giá hơn bản lẻ. Thứ tự do AI đặt.
function diemDaChot() {
  const can = new Map();                                // tướng → [điểm nền, số sao cần]
  branchNodes(sel, STG).forEach(n => n.ch.forEach(c => {
    const ps = split(c[0]), ch = ps.length > 1 ? pickedOf(c[0]) : ps[0];
    ps.forEach(u => {
      if (!COST[u]) return;
      const xa = n.row - STG;
      const d = (u === CARRY[sel] ? 4 : 0) + (c[2] ? 2 : 0) + (xa ? Math.max(.5, 3 - xa) : 5) + COST[u] * .3 - (ps.length > 1 && ch && ch !== u ? 2 : 0);
      const cu = can.get(u) || [0, 1];
      can.set(u, [Math.max(cu[0], d), Math.max(cu[1], xa <= 1 ? c[1] : 1)]);
    });
  }));
  thayDang(sel, STG).forEach((_, u) => { const cu = can.get(u) || [0, 1]; can.set(u, [Math.max(cu[0], 3.5), cu[1]]); });     // đứng thay tướng chưa mở khóa
  activeUnlockTasks(sel, STG).forEach(t => [...(t.k || []), ...(UHOLD[t.id] || [])].forEach(u => {
    if (COST[u]) { const cu = can.get(u) || [0, 1]; can.set(u, [Math.max(cu[0], 3.5), cu[1]]); }
  }));
  return u => {
    const [d, sao] = can.get(u) || [1, 1];
    const n = soBan(u);
    return [1, 2, 3].map(i => {
      const m = n + i;                                   // bản thứ m
      if (m === 1) return d;
      if (m === 3) return sao >= 2 ? d + 1.5 : d * .3;
      if (m === 9) return sao >= 3 ? d + 2 : d * .2;
      return (m < 3 ? (sao >= 2 ? .55 : .2) : sao >= 3 ? .6 : .1) * d;
    });
  };
}
// Gửi máy quét: {tướng: [số bản đang cầm, điểm bản 1, bản 2, bản 3]}
function diemMua(ds) {
  const f = sel === "all" ? diemChuaChot() : diemDaChot();
  const out = {};
  ds.forEach(u => {
    if (typeof NHACCU !== "undefined" && NHACCU[u]) { out[u] = [0, 4, 0, 0]; return; }
    if (COST[u]) out[u] = [soBan(u), ...f(u).map(x => Math.round(x * 100) / 100)];
  });
  return out;
}
// Chưa chốt: những con đáng mua nhất lúc này (mạnh đội lên rõ), xếp sẵn thứ tự
var _MT = { k: null, v: [] };
function muaTruoc() {
  const d = doiTam();
  if (_MT.k === d && d) return _MT.v;
  const k = oSan(), f = diemChuaChot();
  let ds = Object.keys(COST).filter(u => UTR[u] && saoCo(u) < 2 && (HAVE[u] || (COST[u] <= giaToiDa(k) && !KHOA.has(u))))
    .map(u => { const v = f(u); return { u, v: v[0], n: soBan(u) }; }).sort((a, b) => b.v - a.v || COST[a.u] - COST[b.u]);
  // Con đang có: mua thêm để lên 2★. Con mới: phải làm đội mạnh lên rõ (≥ 0,3), tối đa 10 con để khỏi khoanh tràn lan
  let moi = 0;
  // Con tool bảo bán được (💰) thì không bảo mua thêm, trừ khi mua là mạnh lên rõ
  const ban = new Set(d ? d.ban : []);
  ds = ds.filter(x => x.n ? x.v >= (ban.has(x.u) ? .3 : .05) : x.v >= .3 && x.v >= ds[0].v - .45 && ++moi <= 10);
  _MT = { k: d, v: ds };
  return ds;
}

// ----- Vẽ: bàn cờ nhỏ 2 hàng (trước / sau), đồ, mua ai trước, bán được ai. Chữ chỉ hiện khi rê chuột / chạm -----
function banTamHtml(d) {
  const truoc = d.team.filter(u => UFRONT.has(u)), sau = d.team.filter(u => !UFRONT.has(u));
  const doCho = new Map();
  if (typeof doTamList === "function") doTamList(d).ghep.forEach(x => { if (x.to) doCho.set(x.to, [...(doCho.get(x.to) || []), x.f]); });
  const cot = { truoc: [3, 2, 4, 1, 5, 0, 6], sau: [0, 1, 6, 5, 2, 4, 3] };
  const o = (u, hang, c) => {
    const left = 6 + c * 50 + (hang ? 25 : 0), top = 8 + hang * 52;
    if (!u) return `<div class="hx emp" style="left:${left}px;top:${top}px"></div>`;
    const st = saoCo(u), n = soBan(u);
    const tich = d.raSan && d.raSan.has(u);
    const bd = tich ? `<span class="hxst tich">tích${st >= 2 ? " " + st + "★" : ""}</span>` : st >= 2 ? `<span class="hxst s2">${st}★</span>` : st ? (n === 2 ? `<span class="hxst">đôi</span>` : "") : `<span class="hxst mua">mua</span>`;
    const its = (doCho.get(u) || []).slice(0, 3).map(f => `<img class="co" src="${CDNI("items/" + f)}" alt="" ${FBI}>`).join("");
    const nm = (typeof SHORT_NM !== "undefined" && SHORT_NM[u]) || u;
    return `<div class="hx occ tog${st ? "" : " miss"}" style="left:${left}px;top:${top}px;--k:${KC[COST[u]] || "#8a94a6"}" data-tog="${esc(u)}"${tipA(`${u} (${COST[u]}v) · hàng ${hang ? "sau" : "trước"} · ${st ? `đang có ${st}★, bấm để đổi sao` : "chưa có: gặp ở shop thì mua, bấm khi đã mua"}${tich ? " · 🎲 RA SÂN để tích: " + d.raSan.get(u) : ""}`)}>
      <div class="hxf"><div class="hxi"><img src="${face(u)}" alt="${esc(u)}" ${FBI}><span class="hxn">${esc(nm)}</span></div></div>${bd}${its ? `<div class="hxits">${its}</div>` : ""}</div>`;
  };
  const hang = (ds, i, thu) => { const m = {}; ds.forEach((u, j) => { m[thu[j]] = u; }); return [0, 1, 2, 3, 4, 5, 6].map(c => o(m[c], i, c)).join(""); };
  return `<div class="hgrid tam2">${hang(truoc, 0, cot.truoc)}${hang(sau, 1, cot.sau)}</div>`;
}
function doiTamHtml() {
  const d = doiTam();
  if (!d) return "";
  const mua = muaTruoc().slice(0, 6), dsMua = new Set(muaTruoc().map(x => x.u)), ban = d.ban.filter(u => !dsMua.has(u));
  const so = (x, i) => `<span class="shf mt${i ? "" : " n1"}"${tipA(`Ưu tiên ${i + 1}: ${x.u} (${COST[x.u]}v) · ${x.n === 2 ? "bản thứ 3, lên 2★" : x.n ? "có đôi, dễ lên 2★" : d.mua.includes(x.u) ? "lấp ô trống trên sân" : "mạnh hơn con đang đứng"}`)}>${faceIc(x.u)}<b>${i + 1}</b>${x.n ? `<i>${x.n}/3</i>` : ""}</span>`;
  const toc = d.act.map(a => `<span class="tcc"${tipA(`${a.n} ${tocTen(a.t)} đang bật`)}>${a.n} ${esc(TVI[a.t] || a.t)}</span>`).join("");
  return `<div class="rs"><span class="rl"${tipA("Chưa chốt bài thì vẫn phải giữ máu. Đội này xếp từ tướng bạn đang có, theo tỉ lệ thắng thật ở Cấp 4–5 (MetaTFT 19.2). Ô 'mua' là chỗ còn trống.")}>🛡 Giữ máu</span><div class="pc" style="flex-direction:column;align-items:flex-start;gap:7px">
    ${banTamHtml(d)}
    ${toc ? `<div class="pc">${toc}</div>` : ""}
    ${mua.length ? `<div class="mtr"><em${tipA("Ít vàng thì mua theo số thứ tự. Trong game, tool ghi ƯU TIÊN 1, 2, 3 ngay trên thẻ shop.")}>🛒</em>${mua.map(so).join("")}</div>` : ""}
    ${d.giu.length ? `<div class="mtr"><em${tipA("Đang ngồi ghế nhưng NÊN GIỮ. Rê chuột / chạm vào từng con để xem lý do.")}>✋</em>${d.giu.map(([u, ly]) => `<span class="shf gi"${tipA(`${u} (${COST[u]}v): giữ · ${ly}`)}>${faceIc(u)}</span>`).join("")}</div>` : ""}
    ${ban.length ? `<div class="mtr"><em${tipA("Không đứng trên sân, không có đôi, bài đang nghiêng không dùng: bán lấy vàng được")}>💰</em>${ban.map(u => `<button type="button" class="shf bn" data-bantam="${esc(u)}"${tipA(`Bán ${u} được. Bấm khi đã bán trong game`)}>${faceIc(u)}<b>✕</b></button>`).join("")}</div>` : ""}
    ${tipTocHtml(d.team)}
  </div></div>`;
}
