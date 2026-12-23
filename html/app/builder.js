// ===== Trang "Bài của tôi": người chơi tự xếp bài bằng cách bấm hình =====
// Bấm tướng ở lưới = thả vào bàn (tool chọn chỗ hợp vai) · bấm con trên bàn = chọn (đổi sao, đồ, vai) · bấm ô khác = chuyển chỗ.
// Lưu xong trang tải lại, custom.js đổ bài vào các bảng như bài có sẵn. Bài đang xếp dở nằm ở localStorage "tftBaiNhap".
const BLD = { b: null, cap: 5, chon: "", gia: 0, toc: "", loc: {}, xoa: "", bao: "", mucLoi: false };
const NHAP_KEY = "tftBaiNhap";
const bld = document.createElement("div");
bld.id = "bld"; bld.hidden = true;
bld.setAttribute("role", "dialog"); bld.setAttribute("aria-modal", "true"); bld.setAttribute("aria-label", "Bài của tôi");
document.body.appendChild(bld);

const TEN_CAP = ["Đầu", "4", "5", "6", "7", "8", "9", "10"];
const maMoi = () => { const co = new Set(BAI.bai.map(x => x.ma)); return [..."abcdefghijklmnopqrstuvwxyz"].map(c => "x" + c).find(m => !co.has(m) && !BR[m]) || ""; };
const banSao = o => JSON.parse(JSON.stringify(o));
const baiTrang = () => ({ ma: maMoi(), ten: "", mau: MAU_BAI[BAI.bai.length % MAU_BAI.length], carry: "", tank: "", kc: [], kt: [], anT: {}, cap: Array.from({ length: 8 }, (_, i) => ({ u: [], roll: i === 5 || i === 6 ? 1 : 0, ghi: "" })), doc: {}, loi: [], ghi: "" });
// Chép từ bài có sẵn: bàn cờ, sao, đồ, lõi. Ô "A / B" lấy con đầu.
function chepBai(k) {
  const x = baiTrang();
  x.ten = "Bản của tôi: " + BR[k][0].split(" (")[0]; x.carry = CARRY[k] || "";
  x.cap = x.cap.map((o, i) => {
    const sao = {}, n = N.find(q => q.b === k && q.row === i), co = new Set();
    ((n && n.ch0) || []).forEach(c => split(c[0]).forEach(u => { sao[u] = c[1]; }));
    const u = ((HEX[k][i] || {}).u || []).map(([r, c, t]) => [r, c, split(t).find(v => COST[v] && !co.has(v)), 1]).filter(q => q[2] && co.add(q[2]));
    u.forEach(q => { q[3] = sao[q[2]] || 1; });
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
// Bài nháp giữ nguyên chữ đang gõ (kể cả tên trống)
function moNhap(d) { const x = sachBai(d); if (x && !d.ten) x.ten = ""; return x; }
function docNhap() { try { const d = JSON.parse(localStorage.getItem(NHAP_KEY) || "null"); return d && d.ma && d.cap.some(o => o.u.length) ? moNhap(d) : null; } catch (_) { return null; } }
function dongBld() { bld.hidden = true; document.body.classList.remove("xepbai"); }
document.getElementById("bBai").onclick = moBld;

// ----- Danh sách bài -----
const matBai = us => `<span class="bmat">${us.map(u => `<img src="${face(u)}" alt="${esc(u)}" title="${esc(u)}" style="border-color:${KC[COST[u]]}" loading="lazy" ${FBI}>`).join("")}</span>`;
const cuoiBai = b => (dienBai(b)[6] || []).map(x => x[2]).sort((x, y) => COST[y] - COST[x]);
function dsHtml() {
  const the = BAI.bai.map(b => `<div class="bthe" style="--c:${b.mau}"><b>${esc(b.ten)}</b>${matBai(cuoiBai(b))}
    <div class="bnut">${BLD.xoa === b.ma
      ? `<span>Xóa hẳn bài này?</span><button type="button" class="do" data-bx="xoa2" data-v="${b.ma}">Xóa</button><button type="button" data-bx="thoi">Thôi</button>`
      : `<button type="button" class="chinh" data-bx="choi" data-v="${b.ma}">▶ Chơi bài này</button><button type="button" data-bx="sua" data-v="${b.ma}">✏️ Sửa</button><button type="button" data-bx="doi" data-v="${b.ma}">Nhân bản</button>${Object.keys(BR).length > 1 ? `<button type="button" data-bx="xoa" data-v="${b.ma}" aria-label="Xóa ${esc(b.ten)}">🗑 Xóa</button>` : ""}`}</div></div>`).join("");
  const san = Object.keys(BR).filter(k => !BAI_TC[k]);
  const tong = Object.keys(BR).length, day = BAI.bai.length >= BAI_MAX, dg = docNhap();
  const doDang = dg ? `<div class="bthe do3" style="--c:${dg.mau}"><b>Đang xếp dở: ${esc(dg.ten || "chưa đặt tên")}</b>${matBai(cuoiBai(dg))}<div class="bnut"><button type="button" class="chinh" data-bx="tiep">Xếp tiếp</button><button type="button" data-bx="boNhap">Bỏ bài dở</button></div></div>` : "";
  return `<div class="bhd"><b>Bài của tôi</b><button type="button" class="bdong" data-bx="dong">Đóng ✕</button></div>
  <div class="bcuon"><div class="bds">${BLD.bao ? `<p class="bbao" role="status">${esc(BLD.bao)}</p>` : ""}
    ${doDang}${the}
    ${day ? `<p class="bbao">Đã đủ ${BAI_MAX} bài. Xóa bớt rồi mới thêm được.</p>` : `<button type="button" class="bmoi" data-bx="moi">➕ Xếp bài mới từ đầu</button>`}
    ${san.length ? `<h3>Bài có sẵn</h3><div class="bsan">${san.map(k => `<div class="bthe" style="--c:${BR[k][1]}"><b>${esc(BR[k][0])}</b>${matBai(((HEX[k][6] || {}).u || []).map(x => split(x[2])[0]).filter(u => COST[u]))}
      <div class="bnut">${day ? "" : `<button type="button" data-bx="chep" data-v="${k}">Chép rồi sửa</button>`}${tong > 1 ? `<button type="button" data-bx="boSan" data-v="${k}" aria-label="Bỏ ${esc(BR[k][0])}">🗑 Bỏ</button>` : ""}</div></div>`).join("")}</div>` : ""}
    ${BAI.an.length ? `<h3>Đã bỏ</h3><div class="bsan">${BAI.an.map(k => `<div class="bthe bbo" style="--c:${BAI_BO[k][1]}"><b>${esc(BAI_BO[k][0])}</b>${matBai(BAI_BO[k][2])}<div class="bnut"><button type="button" data-bx="hien" data-v="${k}">↩ Hiện lại</button></div></div>`).join("")}</div>` : ""}
  </div></div>`;
}

// ----- Bàn cờ của ô cấp đang xếp -----
const capNay = () => BLD.b.cap[BLD.cap].u;
function banHtml(dien) {
  const us = dien[BLD.cap], { carry, tank } = BLD.ch, o = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const x = us.find(q => q[0] === r && q[1] === c), st = `left:${6 + c * 50 + (r % 2 ? 25 : 0)}px;top:${6 + r * 41}px`;
    if (!x) { o.push(`<button type="button" class="hx emp" style="${st}" data-bo="${r},${c}" aria-label="Ô trống hàng ${r + 1} cột ${c + 1}"></button>`); continue; }
    const [, , u, s, tu] = x, vai = u === carry ? "⭐" : u === tank ? "🛡" : "", its = [...(BLD.b.doc[u] || []), ...((BLD.b.anT || {})[u] || [])];
    o.push(`<button type="button" class="hx occ${tu ? " btu" : ""}${BLD.chon === u ? " bchon" : ""}" style="${st};--k:${KC[COST[u]]}" data-bo="${r},${c}" data-tt="u:${esc(u)}" aria-label="${esc(u)} ${s} sao${tu ? ", tool tự điền" : ""}"><span class="hxf"><span class="hxi"><img src="${face(u)}" alt="" ${FBI}><span class="hxn">${esc(SHORT_NM[u] || u)}</span></span></span>
      <span class="hxst${s >= 2 ? " s2" : ""}">${vai}${tu ? "?" : s + "★"}</span>${its.length ? `<span class="hxits">${its.map(f => `<img src="${CDNI("items/" + f)}" alt="" ${FBI}>`).join("")}</span>` : ""}</button>`);
  }
  return `<div class="hgrid">${o.join("")}</div>`;
}
// Hình tộc của Mùa 19 (MetaTFT): "Beach Pop" → tft19_beachpop. Thiếu hình thì chỉ còn tên.
const bAnh = t => `<img src="https://cdn.metatft.com/file/metatft/traits/tft19_${t.toLowerCase().replace(/[^a-z0-9]/g, "")}.png" alt="" ${FBI}>`;
const bTen = t => TVI0[t] || t;
// Các tộc trên bàn: đang bật xếp trước. dat = mốc đã đạt, ke = mốc kế tiếp
const bToc = us => {
  const d = demToc(us, BLD.b.anT);
  return Object.keys(d).map(t => { const m = mocToc(t); return { t, m, n: d[t], dat: m.filter(x => x <= d[t]).pop() || 0, ke: m.find(x => x > d[t]) || 0 }; })
    .sort((a, b) => (b.dat > 0) - (a.dat > 0) || b.m.indexOf(b.dat) - a.m.indexOf(a.dat) || b.n - a.n);
};
// Chỉ đếm tướng người chơi đã xếp; con mờ "?" tool điền thì chưa tính
const cuaToi = us => us.filter(x => !x[4]).map(x => x[2]);
function bTocHtml(us) {
  const l = bToc(us), bat = l.filter(x => x.dat).length;
  return `<div class="btoc"><h3>Tộc kích hoạt (${bat})</h3>${l.length ? `<div class="btocl">${l.map(x => `<button type="button" data-bx="toc" data-v="${esc(x.t)}" class="${x.dat ? "on b" + (x.m.length === 1 ? 3 : !x.ke ? 3 : x.m.indexOf(x.dat) ? 2 : 1) : ""}" aria-pressed="${BLD.toc === x.t}" data-tt="t:${esc(x.t)}"><i>${bAnh(x.t)}</i><b>${x.n}</b><span>${esc(bTen(x.t))}<small>${x.m.map(v => v === x.dat ? `<u>${v}</u>` : v).join(" › ")}</small></span></button>`).join("")}</div>` : `<p class="bgoi">Thả tướng vào bàn là tộc hiện ở đây.</p>`}</div>`;
}
// Bấm ⭐ / 🛡: con đang giữ vai thì bỏ (kể cả con tool đoán, nhớ vào kc / kt để không đoán lại), chưa giữ thì đặt
function datVai(vai, kia, bo, ten) {
  const u = BLD.chon, b = BLD.b, dang = BLD.ch[vai] === u;
  b[bo] = (b[bo] || []).filter(x => x !== u);
  if (dang) { if (b[vai] === u) b[vai] = ""; b[bo].push(u); }
  else { b[vai] = u; if (b[kia] === u) b[kia] = ""; }
  veBld();
  const moi = BLD.ch[vai];
  BLD.vai = !dang ? "" : moi === u ? "Bài phải có 1 chủ lực. Thêm tướng khác hoặc bấm con khác rồi chọn ⭐." : moi ? `${ten} chuyển sang ${moi} (tool chọn). Muốn con khác: bấm con đó rồi bấm nút này.` : `Bài không còn ${ten.slice(ten.indexOf(" ") + 1).toLowerCase()}.`;
  if (BLD.vai) { veBld(BLD.vai); }
}
// Bấm "Lấy luôn" thì đội bật những tộc nào: tộc mới bật / lên mốc tô xanh, có số cũ → số mới
function xemTruoc(us) {
  const cu = Object.fromEntries(bToc(cuaToi(us)).map(x => [x.t, x])), l = bToc(us.map(x => x[2])).filter(x => x.dat);
  const tang = x => x.dat > ((cu[x.t] || {}).dat || 0);
  l.sort((a, b) => tang(b) - tang(a));
  return `<div class="bxt"><b>Lấy luôn thì bật ${l.length} tộc:</b><div>${l.map(x => { const n = (cu[x.t] || { n: 0 }).n; return `<span class="${tang(x) ? "moi" : ""}" data-tt="t:${esc(x.t)}"><i>${bAnh(x.t)}</i>${esc(bTen(x.t))} <b>${n !== x.n ? `${n} → ${x.n}` : x.n}</b></span>`; }).join("")}</div></div>`;
}
// ----- Khung thông tin khi rê chuột vào tộc / tướng (điện thoại: nhấn giữ). Chữ lấy từ data-info.js -----
const ttHoi = s => /(^|[^\p{L}])\?/u.test(s) ? `<p class="tts">Dấu ? là số nguồn không ghi rõ.</p>` : "";
// Nhãn sau con số của chiêu: tăng theo chỉ số gì
const CSO = { AP: "SMPT", AD: "SMCK", HP: "Máu tối đa", AR: "Giáp", MR: "Kháng Phép", AS: "Tốc Độ Đánh" };
const CSOD = { AP: "Sức Mạnh Phép Thuật", AD: "Sức Mạnh Công Kích" };
const ttSo = s => ttDong(s).replace(/\{(\w+)\}/g, (_, n) => `<em class="cs c${n}">${CSO[n] || n}</em>`);
const ttChu = s => { const l = [...new Set([...s.matchAll(/\{(\w+)\}/g)].map(x => x[1]))], d = l.filter(n => CSOD[n]);
  return `<p class="tts">${/\d\/\d/.test(s) ? "Số a/b/c = 1★/2★/3★. " : ""}${d.map(n => `<em class="cs c${n}">${CSO[n]}</em> ${CSOD[n]}: đồ cho +50% thì số đó tăng 50%. `).join("")}${l.length ? "Số không có nhãn thì đồ không làm tăng." : ""}</p>`; };
const ttDong = s => esc(s).replace(/\n/g, "<br>");
function ttHtml(ma) {
  const n = ma.slice(2);
  if (ma[0] === "l") {                                                        // lõi
    const v = INFOL[n], a = AUG.find(x => x.n === n), gd = augGd(n);
    return `<div class="tth">${loiAnh(n)}<b>${esc(loiTen(n))}</b>${v && v.b ? `<small>${esc(v.b)}</small>` : ""}</div><p>${v && v.m ? ttDong(v.m) : "Nguồn chưa có mô tả lõi này."}</p>${v ? ttHoi(v.m) : ""}
      <p class="tts">${[a ? "Bậc " + a.t : "", gd ? "theo lượt: " + gd : v && v.v.length ? "có thể ra ở " + v.v.join(", ") : ""].filter(Boolean).join(" · ")}</p>`;
  }
  if (ma[0] === "i") {                                                        // đồ / Ấn
    const v = INFOI[n], hinh = f => `<img src="${CDNI("items/" + f)}" alt="" ${FBI}>`;
    if (!v) return `<div class="tth">${hinh(n)}<b>${esc(doTen(n))}</b></div>`;
    return `<div class="tth">${hinh(n)}<b>${esc(v.t)}</b></div>${v.s.length ? `<p class="tti">${v.s.map(x => `<span>+${esc(x)}</span>`).join("")}</p>` : ""}<p>${ttDong(v.m)}</p>${ttHoi(v.m)}
      ${v.g.length ? `<p class="ttg">${v.g.map(m => `<span>${hinh(m)}${esc(INFOM[m] || "")}</span>`).join("<b>+</b>")}</p>` : ""}`;
  }
  if (ma[0] === "t") {
    const v = INFOT[n] || { t: bTen(n), m: "" }, co = new Set(cuaToi(dienBai(BLD.b)[BLD.cap])), so = demToc([...co], BLD.b.anT)[n] || 0, moc = v.b || [];
    const dat = moc.map(x => x[0]).filter(x => x <= so).pop();
    const us = Object.keys(COST).filter(u => (UTR[u] || []).includes(n) || (co.has(u) && ((BLD.b.anT || {})[u] || []).some(f => ANTOC[f] === n))).sort((a, b) => COST[a] - COST[b] || a.localeCompare(b));
    return `<div class="tth"><i>${bAnh(n)}</i><b>${esc(bTen(n))}</b><small>đang có ${so}</small></div>${v.m ? `<p>${ttDong(v.m)}</p>` : ""}
      ${moc.length ? `<ul>${moc.map(([m, c]) => `<li class="${m === dat ? "on" : ""}"><b>${m}</b><span>${ttDong(c)}</span></li>`).join("")}</ul>` : ""}${ttHoi(v.m + " " + moc.map(x => x[1]).join(" "))}
      <div class="ttu">${us.map(u => `<span class="${co.has(u) ? "on" : ""}" style="--k:${KC[COST[u]]}"><img src="${face(u)}" alt="" ${FBI}><small>${esc(SHORT_NM[u] || u)}</small></span>`).join("")}</div>`;
  }
  const v = INFOU[n], s = v && v.s, p = x => String(x).replace(".", ",");
  return `<div class="tth"><img src="${face(n)}" alt="" style="--k:${KC[COST[n]]}" ${FBI}><b>${esc(n)}</b><small>${COST[n]}v${v && v.r ? " · " + esc(v.r) : ""}</small></div>
    <div class="ttt">${(UTR[n] || []).map(t => `<span><i>${bAnh(t)}</i>${esc(bTen(t))}</span>`).join("")}</div>
    ${v && v.q ? v.q.map(t => `<h4>${esc(INFOT[t].t)} <small>tộc riêng, luôn bật</small></h4><p>${ttDong(INFOT[t].m)}</p>`).join("") : ""}
    ${v ? `<h4>${esc(v.c)}</h4><p>${ttSo(v.m)}</p>${ttChu(v.m)}${ttHoi(v.m)}<p class="tts">Máu ${s[0]} · Giáp ${s[1]} · Kháng phép ${s[2]} · Sát thương ${s[3]} · Tốc đánh ${p(s[4])} · Tầm ${s[5]}${s[7] ? ` · Năng lượng ${s[6]}/${s[7]}` : ""}</p>` : ""}
    ${MO_TUONG[n] ? `<p class="ttk">🔒 ${esc(MO_TUONG[n].t)}</p>` : ""}`;
}
let ttEl = null, ttCho = 0, ttGiu = false;
function ttAn() { clearTimeout(ttCho); if (ttEl) ttEl.style.display = "none"; }
function ttHien(el) {
  if (!el.isConnected || (!BLD.b && el.dataset.tt[0] !== "l")) return;      // lõi: cả mục Chọn Lõi ở trang chính cũng dùng
  if (!ttEl) { ttEl = document.createElement("div"); ttEl.id = "ttbox"; ttEl.setAttribute("role", "tooltip"); document.body.appendChild(ttEl); }
  ttEl.innerHTML = ttHtml(el.dataset.tt); ttEl.style.width = ""; ttEl.style.display = "block";
  if (ttEl.scrollHeight > innerHeight * .55) ttEl.style.width = "500px";      // chữ dài: nới ngang cho khỏi cao quá màn hình
  // cạnh phải ô, hết chỗ thì sang trái; màn hình hẹp thì trên / dưới ô. Không che ô đang rê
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
  document.addEventListener("pointerover", e => { if (e.pointerType === "touch") return; const el = o(e); ttAn(); if (el) ttCho = setTimeout(() => ttHien(el), 180); });
  document.addEventListener("pointerdown", e => { ttAn(); ttGiu = false; const el = e.pointerType === "touch" && o(e); if (el) ttCho = setTimeout(() => { ttGiu = true; ttHien(el); }, 450); });
  ["pointerup", "pointercancel"].forEach(k => document.addEventListener(k, e => { if (e.pointerType === "touch") ttAn(); }));
  document.addEventListener("click", e => { if (ttGiu) { ttGiu = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);      // vừa nhấn giữ để xem: không tính là bấm
  document.addEventListener("contextmenu", e => { if (ttGiu && o(e)) e.preventDefault(); });
  document.addEventListener("focusin", e => { const el = o(e); if (el && el.matches(":focus-visible")) ttHien(el); });
  document.addEventListener("focusout", ttAn);
  document.addEventListener("scroll", ttAn, true);
}
// Bảng của con đang chọn
function conHtml() {
  const u = BLD.chon, x = capNay().find(q => q[2] === u);
  if (!u || !x) return `<p class="bgoi">Bấm một con trên bàn để đổi sao, gắn đồ, chọn chủ lực. Chọn rồi bấm ô khác để chuyển chỗ.</p>`;
  const its = BLD.b.doc[u] || [], an = (BLD.b.anT || {})[u] || [], tong = its.length + an.length, { carry, tank } = BLD.ch;
  const l = Object.keys(ITALL).filter(f => !/^da_tactician/.test(f));
  const nhom = [["Sát thương vật lý", f => /A/.test(ITALL[f][3])], ["Phép", f => /M/.test(ITALL[f][3]) && !/A/.test(ITALL[f][3])], ["Chống chịu", f => !/[AM]/.test(ITALL[f][3])]];
  return `<div class="bcon" style="--k:${KC[COST[u]]}"><div class="bcon1"><img src="${face(u)}" alt="" data-tt="u:${esc(u)}" ${FBI}><b>${esc(u)} <small>${COST[u]}v</small></b>
    <span class="bseg">${[1, 2, 3].map(s => `<button type="button" data-bx="sao" data-v="${s}" aria-pressed="${x[3] === s}">${s}★</button>`).join("")}</span>
    <button type="button" data-bx="carry" aria-pressed="${carry === u}">⭐ Chủ lực${carry === u ? " ✕" : ""}</button><button type="button" data-bx="tank" aria-pressed="${tank === u}">🛡 Đỡ đòn chính${tank === u ? " ✕" : ""}</button>
    <button type="button" class="do" data-bx="bo">✕ Bỏ khỏi bàn</button></div>
    ${BLD.vai ? `<p class="bvai" role="status">${esc(BLD.vai)}</p>` : ""}
    ${MO_TUONG[u] ? `<p class="bkhoa">🔒 ${esc(MO_TUONG[u].t)}</p>` : ""}
    <div class="bdo">${its.map(f => `<button type="button" class="on" data-bx="do" data-v="${f}" data-tt="i:${f}" aria-label="Bỏ ${esc(doTen(f))}"><img src="${CDNI("items/" + f)}" alt="" ${FBI}></button>`).join("")}${an.map(f => `<button type="button" class="on" data-bx="an" data-v="${f}" data-tt="i:${f}" aria-label="Bỏ Ấn ${esc(bTen(ANTOC[f]))}"><img src="${CDNI("items/" + f)}" alt="" ${FBI}></button>`).join("")}${Array(3 - tong).fill("<i></i>").join("")}
      <small>${tong ? [...its.map(doTen), ...an.map(f => "Ấn " + bTen(ANTOC[f]))].map(esc).join(" · ") : u === carry || u === tank ? "Để trống thì tool dùng đồ chuẩn của tướng này" : "Bấm hình bên dưới để gắn đồ (tối đa 3)"}</small></div>
    <div class="bluoi" data-timbox="bdo">${timHtml("bdo", "Tìm đồ")}${nhom.map(([t, ok]) => `<h4>${t}</h4><div class="bitem">${l.filter(ok).map(f => `<button type="button" data-bx="do" data-v="${f}" data-ten="${esc(doTen(f))}" aria-pressed="${its.includes(f)}" data-tt="i:${f}" aria-label="${esc(doTen(f))}"><img src="${CDNI("items/" + f)}" alt="" loading="lazy" ${FB}></button>`).join("")}</div>`).join("")}
      <h4>Ấn <small>gắn vào thì tính thêm tộc đó</small></h4><div class="bitem">${Object.keys(ANTOC).filter(f => !(UTR[u] || []).includes(ANTOC[f])).sort((a, b) => bTen(ANTOC[a]).localeCompare(bTen(ANTOC[b]), "vi")).map(f => `<button type="button" data-bx="an" data-v="${f}" data-ten="Ấn ${esc(bTen(ANTOC[f]))}" aria-pressed="${an.includes(f)}" data-tt="i:${f}" aria-label="Ấn ${esc(bTen(ANTOC[f]))}"><img src="${CDNI("items/" + f)}" alt="" loading="lazy" ${FB}></button>`).join("")}</div></div></div>`;
}
function tuongHtml(dien) {
  const tren = new Set(capNay().map(x => x[2])), dem = demToc(cuaToi(dien[BLD.cap]), BLD.b.anT);
  const toc = [...new Set([...Object.keys(TBP), ...Object.keys(COST).flatMap(u => UTR[u] || [])])].sort((a, b) => (TBP[b] ? 1 : 0) - (TBP[a] ? 1 : 0) || bTen(a).localeCompare(bTen(b), "vi"));
  const ds = Object.keys(COST).filter(u => UTR[u] && (!BLD.gia || COST[u] === BLD.gia) && (!BLD.toc || UTR[u].includes(BLD.toc))).sort((a, b) => COST[a] - COST[b] || a.localeCompare(b));
  return `<div class="bloc">${timHtml("btu", "Tìm tướng")}
    <span class="bseg">${[0, 1, 2, 3, 4, 5, 7].map(g => `<button type="button" data-bx="gia" data-v="${g}" aria-pressed="${BLD.gia === g}">${g ? g + "v" : "Hết"}</button>`).join("")}</span></div>
    <div class="bltoc" role="group" aria-label="Lọc theo tộc"><button type="button" data-bx="toc" data-v="" aria-pressed="${!BLD.toc}">Mọi tộc</button>${toc.map(x => `<button type="button" data-bx="toc" data-v="${esc(x)}" data-tt="t:${esc(x)}" aria-pressed="${BLD.toc === x}"><i>${bAnh(x)}</i>${esc(bTen(x))}${dem[x] ? `<b>${dem[x]}</b>` : ""}</button>`).join("")}</div>
    <div class="btu" data-timbox="btu">${ds.map(u => `<button type="button" data-bx="tuong" data-v="${esc(u)}" data-ten="${esc(u)}" aria-pressed="${tren.has(u)}" style="--k:${KC[COST[u]]}" data-tt="u:${esc(u)}"><img src="${face(u)}" alt="" loading="lazy" ${FBI}>${MO_TUONG[u] ? "<i>🔒</i>" : ""}<small>${esc(SHORT_NM[u] || u)}</small><span class="btt">${UTR[u].map(bAnh).join("")}</span></button>`).join("") || `<p class="bgoi">Không có tướng nào khớp. Bấm "Mọi tộc" và "Hết" để xem lại tất cả.</p>`}</div>`;
}
const loiAnh = n => { const v = AV[n]; return v && v[1] ? `<img src="https://cdn.metatft.com/file/metatft/augments/${v[1]}.png" alt="" loading="lazy" ${FBI}>` : ""; };
const loiTen = n => (AV[n] || [n])[0];
function loiHtmlB() {
  const co = BLD.b.loi, l = AUG.map(a => a.n).filter((n, i, a) => a.indexOf(n) === i);
  return `<details class="bloi"${BLD.mucLoi ? " open" : ""}><summary>Lõi hợp bài (${co.length}/12) <small>không bắt buộc</small></summary>
    <div class="bchip">${co.map(n => `<button type="button" data-bx="loi" data-v="${esc(n)}" data-tt="l:${esc(n)}" aria-label="Bỏ ${esc(loiTen(n))}">${loiAnh(n)}${esc(loiTen(n))} ✕</button>`).join("")}</div>
    ${timHtml("bloi", "Tìm lõi")}<div class="bchip cuon" data-timbox="bloi">${l.filter(n => !co.includes(n)).map(n => `<button type="button" data-bx="loi" data-v="${esc(n)}" data-ten="${esc(loiTen(n) + " " + n)}" data-tt="l:${esc(n)}">${loiAnh(n)}${esc(loiTen(n))}</button>`).join("")}</div></details>`;
}
function xepHtml() {
  const b = BLD.b, dien = dienBai(b), i = BLD.cap, us = dien[i], tu = us.filter(x => x[4]).length, that = soCho(b.cap[i].u);
  BLD.ch = b.cap.some(o => o.u.length) ? chinhBai(b, dien) : { carry: "", tank: "" };
  const moBan = MO_TUONG_THIEU(b, dien);
  return `<div class="bhd"><button type="button" data-bx="ve" aria-label="Về danh sách bài">←</button><input id="bten" maxlength="40" placeholder="Đặt tên bài" value="${esc(b.ten)}" aria-label="Tên bài" autocomplete="off">
    <span class="bmau">${MAU_BAI.map((m, j) => `<button type="button" style="background:${m}" data-bx="mau" data-v="${m}" aria-pressed="${b.mau === m}" aria-label="Màu ${j + 1}"></button>`).join("")}</span>
    <button type="button" class="chinh" data-bx="luu">💾 Lưu bài</button><button type="button" class="bdong" data-bx="dong">Đóng ✕</button></div>
  ${BLD.bao ? `<p class="bbao" role="alert">${esc(BLD.bao)}</p>` : ""}
  <div class="bcuon"><div class="bxep">
    <section class="btrai"><div class="bcap" role="group" aria-label="Chọn cấp">${TEN_CAP.map((t, j) => { const n = soCho(b.cap[j].u); return `<button type="button" data-bx="cap" data-v="${j}" aria-pressed="${i === j}" class="${n >= choCap(j) ? "du" : n ? "do2" : ""}">${j ? "Cấp " + t : t}<small>${n}/${choCap(j)}${b.cap[j].roll ? " 🎲" : ""}</small></button>`; }).join("")}</div>
      ${banHtml(dien)}
      <div class="bhuong"><span>Hàng trên = phía địch</span><b>${that}/${choCap(i)} tướng</b></div>
      ${bTocHtml(cuaToi(us))}
      ${tu ? `<p class="bgoi">Con mờ có dấu <b>?</b> là tool tự điền cho đủ. <button type="button" data-bx="nhan">✓ Lấy luôn</button></p>${xemTruoc(us)}` : ""}
      <div class="bnut"><span class="bseg"><button type="button" data-bx="roll" data-v="0" aria-pressed="${!b.cap[i].roll}">💰 Giữ vàng</button><button type="button" data-bx="roll" data-v="1" aria-pressed="${!!b.cap[i].roll}">🎲 Roll</button></span>
        ${i ? `<button type="button" data-bx="chepcap" data-v="${i - 1}">Chép ${i > 1 ? "Cấp " + TEN_CAP[i - 1] : "Đầu trận"}</button>` : ""}${i < 7 ? `<button type="button" data-bx="chepcap" data-v="${i + 1}">Chép Cấp ${TEN_CAP[i + 1]}</button>` : ""}${that ? `<button type="button" data-bx="trong">Xóa bàn</button>` : ""}</div>
      ${moBan.length ? `<div class="bkhoa"><b>Tướng phải mở khóa</b>${moBan.map(m => `<div><img src="${face(m.u)}" alt="" ${FBI}><span><b>${esc(m.u)}</b>: ${esc(MO_TUONG[m.u].t)}${m.thieu ? ` <em>⚠ ${esc(m.thieu)}</em>` : ""}</span></div>`).join("")}</div>` : ""}
      <input class="bghi" data-bg="ghi" maxlength="160" placeholder="Ghi nhớ cho cấp này (không bắt buộc)" value="${esc(b.cap[i].ghi)}" aria-label="Ghi nhớ cho cấp này" autocomplete="off">
      ${loiHtmlB()}
    </section>
    <section class="bphai">${conHtml()}<h3>Bấm để thêm / bỏ tướng</h3>${tuongHtml(dien)}</section>
  </div></div>`;
}
// Tướng khóa trong bài + có đội nào trước / tại cấp đó đủ điều kiện xếp đội không
function MO_TUONG_THIEU(b, dien) {
  const khoa = [...new Set(b.cap.flatMap(o => o.u.map(x => x[2])))].filter(u => MO_TUONG[u]);
  return khoa.map(u => {
    const z = dien.findIndex(us => us.some(x => x[2] === u)), m = MO_TUONG[u], dk = typeof m.dk === "string" ? MOKHOA[m.dk] : m.dk;
    const capDk = (dk.find(d => d.cap) || {}).cap || 0;
    let thieu = capDk && [3, 4, 5, 6, 7, 8, 9, 10][z] < capDk ? `Xếp ở Cấp ${TEN_CAP[z]} là quá sớm` : "";
    if (!thieu) dk.forEach(d => {
      if (thieu || !(d.con || d.sao || d.san || d.he || d.u)) return;
      const ban = dien.slice(0, z + 1).map(us => us.filter(x => x[2] !== u));
      const duoc = ban.some(us => { const t = us.map(x => x[2]); return d.con ? t.filter(v => coTocMk(v, d.toc)).length >= d.con : d.sao ? us.filter(x => coTocMk(x[2], d.toc)).reduce((s, x) => s + x[3], 0) >= d.sao : d.he ? soHe(t) >= d.he : (d.san || d.u).some(v => t.includes(v)); });
      if (!duoc) thieu = "Các cấp trước chưa đủ tướng để mở";
    });
    return { u, thieu };
  });
}

let _bcuon = {};
function veBld(vai) {
  ttAn(); BLD.vai = typeof vai === "string" ? vai : "";
  // giữ chỗ đang cuộn + ô đang gõ khi vẽ lại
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
// Lưu, chờ gửi TFT Coach (tối đa 2 giây) rồi tải lại trang để bài có mặt ở mọi chỗ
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
  ve: () => { BLD.b = null; BLD.chon = ""; BLD.bao = ""; veBld(); },      // bài dở vẫn giữ: danh sách có nút "Xếp tiếp"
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
  cap: v => { BLD.cap = +v; if (!capNay().some(x => x[2] === BLD.chon)) BLD.chon = ""; veBld(); },
  roll: v => { BLD.b.cap[BLD.cap].roll = +v; veBld(); },
  gia: v => { BLD.gia = +v; veBld(); },
  toc: v => { BLD.toc = BLD.toc === v ? "" : v; veBld(); },
  trong: () => { BLD.b.cap[BLD.cap].u = []; BLD.chon = ""; veBld(); },
  chepcap: v => {
    const us = dienBai(BLD.b)[+v], het = choCap(BLD.cap), moi = [];
    // chép xuống cấp thấp hơn thì bỏ bớt con đắt nhất cho vừa chỗ
    us.map(x => x.slice(0, 4)).sort((a, b) => (+v > BLD.cap ? COST[a[2]] - COST[b[2]] : 0)).forEach(x => { if (soCho(moi) + choNgoi(x[2]) <= het) moi.push(x); });
    BLD.b.cap[BLD.cap].u = moi; BLD.chon = ""; veBld();
  },
  nhan: () => { BLD.b.cap[BLD.cap].u = dienBai(BLD.b)[BLD.cap].map(x => x.slice(0, 4)); veBld(); },
  tuong: u => {
    const l = capNay(), i = l.findIndex(x => x[2] === u);
    if (i >= 0) { l.splice(i, 1); if (BLD.chon === u) BLD.chon = ""; veBld(); return; }
    if (soCho(l) + choNgoi(u) > choCap(BLD.cap)) { BLD.bao = `Bàn đã đủ ${choCap(BLD.cap)} chỗ. Bỏ bớt 1 con rồi thêm.`; veBld(); return; }
    const cu = [...BLD.b.cap].reverse().flatMap(o => o.u).find(x => x[2] === u), p = oTrong(l, u, cu);
    l.push([p[0], p[1], u, COST[u] <= 3 && BLD.cap >= 3 ? 2 : 1]); BLD.chon = u; veBld();
  },
  sao: v => { capNay().find(x => x[2] === BLD.chon)[3] = +v; veBld(); },
  carry: () => datVai("carry", "tank", "kc", "⭐ Chủ lực"),
  tank: () => datVai("tank", "carry", "kt", "🛡 Đỡ đòn chính"),
  bo: () => VIEC.tuong(BLD.chon),
  do: f => { const d = BLD.b.doc, l = d[BLD.chon] || []; if (l.includes(f)) d[BLD.chon] = l.filter(x => x !== f); else if (l.length + ((BLD.b.anT || {})[BLD.chon] || []).length < 3) d[BLD.chon] = [...l, f]; else BLD.bao = "Mỗi tướng tối đa 3 món. Bấm món đang gắn để bỏ ra."; if (!(d[BLD.chon] || []).length) delete d[BLD.chon]; veBld(); },
  an: f => {
    const d = BLD.b.anT = BLD.b.anT || {}, u = BLD.chon, l = d[u] || [];
    if (l.includes(f)) d[u] = l.filter(x => x !== f); else if (l.length + (BLD.b.doc[u] || []).length < 3) d[u] = [...l, f]; else BLD.bao = "Mỗi tướng tối đa 3 món, tính cả Ấn. Bấm món đang gắn để bỏ ra.";
    if (!(d[u] || []).length) delete d[u];
    veBld();
  },
  loi: n => { const l = BLD.b.loi; BLD.mucLoi = true; if (l.includes(n)) BLD.b.loi = l.filter(x => x !== n); else if (l.length < 12) l.push(n); else BLD.bao = "Tối đa 12 lõi."; veBld(); },
};
function moXep(x) { if (!x || !x.ma) return; BLD.b = x; BLD.cap = 5; BLD.chon = ""; BLD.bao = ""; BLD.xoa = ""; _bcuon = {}; BLD.goc = JSON.stringify(x); veBld(); }
// Bấm 1 ô trên bàn: đang chọn con nào thì chuyển / đổi chỗ, không thì chọn con ở ô đó
function bamO(r, c) {
  const l = capNay(), x = l.find(q => q[0] === r && q[1] === c), dang = l.find(q => q[2] === BLD.chon);
  const ma = !x && dienBai(BLD.b)[BLD.cap].find(q => q[4] && q[0] === r && q[1] === c);
  if (ma) { l.push(ma.slice(0, 4)); BLD.chon = ma[2]; }                       // con tool điền: bấm là nhận
  else if (dang && dang !== x) { if (x) { x[0] = dang[0]; x[1] = dang[1]; } dang[0] = r; dang[1] = c; BLD.chon = ""; }
  else BLD.chon = x && BLD.chon !== x[2] ? x[2] : "";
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
  else if (e.target.dataset.bg) { BLD.b.cap[BLD.cap].ghi = e.target.value; nhap(); }
});
bld.addEventListener("toggle", e => { if (e.target.classList.contains("bloi")) BLD.mucLoi = e.target.open; }, true);
// Phím tắt của cây (1–9, A, T…) không được chạy khi đang xếp bài
document.addEventListener("keydown", e => {
  if (bld.hidden) return;
  if (e.key === "Escape" && !e.target.matches("input.tim")) { dongBld(); e.stopImmediatePropagation(); return; }
  if (!e.target.matches("input, select, textarea")) e.stopPropagation();
}, true);

// Vừa lưu / xóa xong (trang mới tải lại): mở lại danh sách kèm lời báo
try {
  const m = sessionStorage.getItem("tftBaiBao");
  if (m) { sessionStorage.removeItem("tftBaiBao"); BLD.bao = m; moBld(); }
} catch (_) {}
