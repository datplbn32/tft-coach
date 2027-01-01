// ===== Đồ: giữ hay ghép ngay · đồ nhặt được · đưa đồ cho ai · đồ dùng 1 lần · mẹo xếp theo tộc =====
// File này chỉ khai báo hàm (không chạy gì lúc nạp). Nạp SAU tree.js, TRƯỚC drawer.js / tracker.js.

// Công thức của mọi món (39 món trong ITALL) — REC chỉ có món nằm trong đồ chuẩn của các bài
const RECALL = Object.assign(Object.fromEntries(Object.entries(ITALL).map(([f, v]) => [f, [v[1], v[2]]])), REC);
const ITF = typeof ITDB !== "undefined" ? Object.fromEntries(Object.entries(ITDB).map(([n, v]) => [v[1], n])) : {};     // mã ảnh → tên Việt
const ITEN = typeof ITDB !== "undefined" ? Object.fromEntries(Object.entries(ITDB).filter(([, v]) => v[2] === "d").map(([n, v]) => [v[0], n])) : {};
const itTen = f => INM[f] || (ITALL[f] && ITALL[f][0]) || ITF[f] || f;
const itDb = f => (typeof ITDB !== "undefined" && ITF[f] && ITDB[ITF[f]]) || null;      // [tên EN, mã ảnh, loại, nhóm chỉ số]
// Loại đồ kiểu ITALL (T chống chịu · A vật lý · M phép) cho cả đồ không có trong ITALL (tạo tác, ánh sáng, ấn…)
function catOf(f) {
  if (ITALL[gocDo(f)]) return ITALL[gocDo(f)][3] || "";                  // đồ ánh sáng: cùng loại với món gốc
  const g = (itDb(f) || [])[3] || "";
  return (/tank/.test(g) ? "T" : "") + (/\b(ad|as)\b/.test(g) ? "A" : "") + (/\b(ap|mana)\b/.test(g) ? "M" : "");
}
const anToc = f => { const d = itDb(f); return d && d[2] === "n" ? d[0].replace(/ Emblem$/, "") : ""; };     // Ấn → tên tộc (EN)
const coToc = (u, t) => (UTR[u] || []).some(x => x.toLowerCase() === t.toLowerCase());
const tocBai = t => ((AB[sel] || {}).tr || []).some(x => x.toLowerCase() === t.toLowerCase());
const itImg = f => `<img src="${CDNI("items/" + f)}" alt="" title="${esc(itTen(f))}" ${FBI}>`;
const xCnt = k => (EARLY.x || {})[k] || 0;
const itIc = f => `<img src="${CDNI("items/" + f)}" alt="" ${FBI}>`;              // ảnh đồ KHÔNG có title (chữ nằm ở data-tip)
const tipA = t => ` data-tip="${esc(String(t).replace(/<[^>]+>/g, ""))}"`;          // chữ giải thích: hiện khi rê chuột / chạm vào hình
const faceIc = u => COST[u] ? `<img class="sp" style="border-color:${KC[COST[u]]}" src="${face(u)}" alt="" ${FBI}>` : "";

// Người chơi lười đọc chữ: phần đồ chủ yếu là HÌNH, chữ giải thích chỉ hiện khi rê chuột (máy tính) hoặc chạm (điện thoại)
(function () {
  let tip = null, hen = 0;
  const box = () => tip || (tip = Object.assign(document.createElement("div"), { id: "tipbox" }), document.body.appendChild(tip), tip);
  const an = () => { if (tip) tip.style.display = "none"; };
  const hien = el => {
    const t = box();
    t.textContent = el.dataset.tip;
    t.style.display = "block";
    const r = el.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
    let x = Math.min(Math.max(6, r.left + r.width / 2 - w / 2), innerWidth - w - 6);
    let y = r.bottom + 6;
    if (y + h > innerHeight - 6) y = Math.max(6, r.top - h - 6);
    t.style.left = x + "px"; t.style.top = y + "px";
  };
  document.addEventListener("pointerover", e => {
    if (e.pointerType !== "mouse") return;
    const el = e.target.closest && e.target.closest("[data-tip]");
    el ? hien(el) : an();
  });
  document.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse") return;
    const el = e.target.closest && e.target.closest("[data-tip]");
    clearTimeout(hen);
    if (!el) return an();
    hien(el);
    hen = setTimeout(an, 3500);
  }, true);
  addEventListener("scroll", an, true);
})();

// Máu / vàng do TFT Coach quét được trên màn hình (0 = chưa quét được)
const mauHienTai = () => (typeof LIVE_STATE !== "undefined" && +LIVE_STATE.hp) || 0;
const vangHienTai = () => (typeof LIVE_STATE !== "undefined" && LIVE_STATE.gold != null && LIVE_STATE.gold >= 0 ? +LIVE_STATE.gold : -1);
const mauThap = () => { const h = mauHienTai(); return h > 0 && h <= 40; };

// ----- Vàng / máu đang có → 1 câu nên làm gì (hiện ở đầu Bảng theo dõi, tự đổi theo màn hình game) -----
// Lãi: cứ 10v giữ được cuối vòng = +1 vàng, tối đa +5 ở 50v. Máu ≤ 40 = hết giữ lãi, phải mạnh lên ngay.
// ----- Vòng + cấp (TFT Coach đọc trên màn hình: thanh vòng trên cùng, chữ "Cấp n" trên nút Mua XP) -----
const HANG_CAP = [2, 4, 5, 6, 7, 8, 9, 10];                                                 // ô (hàng) của cây → cấp cần có ở ô đó
const capHang = c => [0, 0, 0, 1, 1, 2, 3, 4, 5, 6, 7][Math.max(1, Math.min(10, c | 0))];   // cấp → ô của cây
const capHienTai = () => (typeof LIVE_STATE !== "undefined" && +LIVE_STATE.level) || 0;
const vongHienTai = () => { const m = typeof LIVE_STATE !== "undefined" && /^(\d)-(\d)$/.exec(LIVE_STATE.round || ""); return m ? [+m[1], +m[2]] : null; };
const hangNow = () => (capHienTai() ? capHang(capHienTai()) : STG);     // ô đang THẬT SỰ chơi: theo cấp quét được, không có thì theo ô đang bấm
const vongThu = v => (v[0] <= 1 ? v[1] : 4 + (v[0] - 2) * 7 + v[1]);   // vòng thứ mấy tính từ đầu trận (giai đoạn 1 có 4 vòng, sau đó mỗi giai đoạn 7 vòng)
// Mốc lên cấp của bài b, rút từ dòng mốc của từng ô (RT[b], không có thì ROWS): [{cap, som, muon, dk}]
//  som / muon = vòng sớm nhất / muộn nhất ghi ở đầu dòng ("4-7 / 5-1" → 4-7 và 5-1).
//  dk = có điều kiện: bài reroll chỉ lên cấp CAO HƠN cấp reroll (AB[b].rrCap, mặc định 6) khi chủ lực đã đủ 3★.
function capMoc(b) {
  const out = [];
  for (let i = 1; i < ROWS.length; i++) {
    const ms = [...String(rowR(b, i) || "").split(/→|\(/)[0].matchAll(/(\d)-(\d)/g)].map(m => [+m[1], +m[2]]);
    if (ms.length) out.push({ cap: HANG_CAP[i], som: ms[0], muon: ms[ms.length - 1], dk: !!(AB[b] && AB[b].kieu === "reroll" && HANG_CAP[i] > (AB[b].rrCap || 6)) });
  }
  return out;
}
// Kế hoạch roll của bài theo từng ô cấp, lấy từ chữ trong bảng ECO (giữ một nguồn duy nhất với phần chữ trên trang):
// ["khong"] không roll · ["nhe", ~v] roll nhẹ · ["xa", ~v] xả tiền chính · ["reroll", 50] chỉ tiêu phần trên 50v · ["roll", 0] có roll nhưng guide không ghi số
function rollPlan(b) {
  return (ECO[b] || []).map(([, t]) => {
    t = String(t || "");
    let m;
    if (/KHÔNG roll/i.test(t)) return ["khong", 0];
    if ((m = t.match(/XẢ TIỀN[^~]*~(\d+)v/i))) return ["xa", +m[1]];
    if (/roll/i.test(t) && /trên 50v/i.test(t)) return ["reroll", 50];
    if ((m = t.match(/roll[^~\d]{0,14}\(?~?(\d+)v/i))) return ["nhe", +m[1]];
    if ((m = t.match(/roll[^·!]{0,20}?\((\d+)v\)/i))) return ["nhe", +m[1]];
    if ((m = t.match(/tiêu nốt tiền[^~]*~(\d+)v/i))) return ["nhe", +m[1]];
    if (/roll/i.test(t)) return ["roll", 0];
    return ["khong", 0];
  });
}
// Bài Vayne ở Cấp 7, chưa mở Pyke: guide dặn ôm tới 85v (hết 1 vòng giao tranh còn ≥ 85v là mở) RỒI mới lên Cấp 8 xả tiền.
// Máu ≤ 50 hoặc đã quá 4-7 thì thôi, lên 8 luôn (2 mốc này AI đặt, guide không ghi). Máy quét dùng cùng luật (quet.py mục 1d).
const choPyke = () => {
  if (sel !== "jv" || typeof locked !== "function" || !locked("Pyke") || capHienTai() !== 7) return false;
  const h = mauHienTai(), v = vongHienTai();
  return (!h || h > 50) && (!v || vongThu(v) <= vongThu([4, 7]));
};
// Chủ lực của bài đang chơi chưa 2★ → tên chủ lực, không thì "". Bài reroll không tính (đã có luật riêng: chỉ lên cấp khi đủ 3★).
// Máu < 50 ở mốc Cấp 9 mà chủ lực chưa 2★ → ở lại roll nâng 2★ trước (luật do AI đặt sau trận Vayne 16/12, guide không ghi).
const chuMot = () => {
  if (sel === "all" || !AB[sel] || AB[sel].kieu === "reroll") return "";
  const c = sel === "mk" ? "Yorick" : CARRY[sel];      // Morde: Mordekaiser là tướng 5v, ở Cấp 8 cần Yorick 2★ trước (1★ TB 5.73, 2★ TB 3.83)
  return c && COST[c] && COST[c] <= 4 && !(HAVE[c] >= 2) ? c : "";
};
// Lời khuyên lên cấp theo vòng + cấp quét được. null nếu chưa quét được cả hai.
// Luật "Cấp 7 trở lên chỉ giục khi đã có 50v hoặc máu thấp" là do AI đặt cho rank thấp, không lấy từ guide.
function capLoi() {
  const cap = capHienTai(), v = vongHienTai();
  if (!cap || !v) return null;
  const moc = capMoc(sel), g = vangHienTai(), ten = x => x[0] + "-" + x[1], n = vongThu(v);
  const qua = moc.filter(m => m.cap > cap && vongThu(m.muon) <= n);          // các mốc đã tới mà chưa có cấp đó
  const tre = qua.filter(m => !m.dk).pop() || qua[0];
  const h = mauHienTai(), chu = chuMot();
  if (tre && tre.cap === 8 && choPyke()) return g >= 85
    ? { cls: "pk", loi: `Bài Vayne: đủ 85v (${g}v) → GIỮ NGUYÊN tới hết giao tranh vòng này là mở Pyke 🔒, vòng sau lên Cấp 8 xả tiền.` }
    : { cls: "pk", loi: `Bài Vayne: chưa lên Cấp 8 vội. ÔM VÀNG tới 85v${g >= 0 ? ` (đang ${g}v)` : ""}: hết 1 vòng giao tranh còn ≥ 85v là mở Pyke 🔒, rồi mới lên Cấp 8 xả tiền. Máu xuống ≤ 50 thì bỏ Pyke, lên 8 luôn.` };
  // Đủ vàng lên cấp xong còn ≥ 30v thì cứ lên (cùng luật với máy quét, quet.py mục o_lai)
  const xp = { 8: 68, 9: 68 }[cap] || 0;
  if (tre && tre.cap >= 9 && chu && h > 0 && h < 50 && !(xp && g >= xp + 30))
    return { cls: "do", loi: `Máu ${h}, ${chu} chưa 2★: CHƯA lên Cấp ${tre.cap}. Ở Cấp ${cap} roll nâng ${chu} 2★ trước (giữ ~10v), rồi mới lên.` };
  if (tre) {
    if (tre.dk) return { cls: "", loi: `Mốc của bài: Cấp ${tre.cap} ở ${ten(tre.muon)}, nhưng CHỈ lên khi chủ lực đã đủ 3★. Chưa đủ thì đổi shop tiếp (máu thấp thì lên cấp luôn).` };
    if (tre.cap <= 6 || mauThap() || g >= 50) return { cls: "len", loi: `ĐẾN LÚC LÊN CẤP ${tre.cap} (mốc ${ten(tre.muon)}): mua XP.` };
    return { cls: "", loi: `Bài đã tới mốc Cấp ${tre.cap} (${ten(tre.muon)})${g >= 0 ? `, bạn đang có ${g}v` : ""}: tích đủ 50v rồi lên cấp (máu thấp thì lên luôn).` };
  }
  const cua = moc.find(m => m.cap === cap);
  if (cua && vongThu(cua.som) - n >= 2) return { cls: "", loi: `Bạn đã lên Cấp ${cap} sớm hơn mốc của bài (${ten(cua.som)}). Từ giờ đừng mua XP nữa, giữ vàng lấy lãi.` };
  const sau = moc.find(m => m.cap > cap);
  return sau ? { cls: "", loi: `Cấp tiếp theo: Cấp ${sau.cap} ở ${ten(sau.som)}${sau.dk ? " (khi chủ lực đã đủ 3★)" : ""}. Trước mốc đó chưa cần mua XP.` } : null;
}
function vmLoi() {
  const g = vangHienTai(), h = mauHienTai();
  const cl = capLoi();
  if (g < 0 && !h && !capHienTai() && !vongHienTai()) return null;
  const lai = g < 0 ? 0 : Math.min(5, Math.floor(g / 10));
  const hang = hangNow();
  const eL = sel !== "all" && (ECO[sel] || [])[hang];
  const xa = !!(eL && eL[0] === "r");          // cấp này bài bảo đổi shop → không nhắc "đừng tiêu lẻ"
  // Bài reroll ở cấp đổi shop chậm (Cấp 5 tới cấp reroll: Ashe Cấp 5–6, Illaoi / Baron Cấp 5–7): chỉ đổi shop bằng phần vàng TRÊN 50
  const cham = sel !== "all" && AB[sel] && AB[sel].kieu === "reroll" && hang >= 2 && hang <= capHang(AB[sel].rrCap || 6);
  let loi = "", cls = "";
  if (mauThap()) {
    cls = "nguy";
    loi = `Máu còn ${h}: NGUY HIỂM. Dùng vàng để mạnh lên NGAY (đổi shop lên 2★ hoặc lên cấp), ghép hết đồ. Đừng giữ vàng lấy lãi nữa.`;
  } else if (choPyke() && g >= 0) {
    cls = "giu";
    loi = g < 85 ? `Đang ôm vàng mở Pyke: ${g}/85v. Đừng tiêu, đừng đổi shop.` : `Đủ 85v: GIỮ NGUYÊN tới hết giao tranh vòng này để mở Pyke, chưa tiêu.`;
  } else if (cham && g >= 0 && g < 50) {
    cls = "giu";
    loi = `Bài reroll: chỉ đổi shop bằng phần vàng TRÊN 50. Đang có ${g}v → CHƯA đổi shop, còn thiếu ${50 - g}v.`;
  } else if (g > 50) {
    loi = `Đủ 50v (lãi tối đa +5 mỗi vòng). Dư ${g - 50}v: chỉ tiêu phần dư này${xa ? " để đổi shop" : " (lên cấp / đổi shop theo ô của cấp đang chơi)"}.`;
  } else if (g === 50) {
    loi = "Vừa đủ 50v: lãi tối đa +5 mỗi vòng. Giữ mốc này.";
  } else if (g >= 0 && !xa) {
    const moc = (lai + 1) * 10, thieu = moc - g;
    loi = thieu <= 3
      ? `Thêm ${thieu}v nữa là lên mốc ${moc}v (lãi +${lai + 1} mỗi vòng): đừng tiêu lẻ lúc này.`
      : `Lãi đang nhận: +${lai} vàng mỗi vòng (cứ 10v được +1, tối đa +5 ở 50v).`;
  }
  return { g, h, lai, loi, cls, cl };
}
function vmHtml() {
  const v = vmLoi();
  if (!v) return "";
  const vg = vongHienTai(), cap = capHienTai();
  const vc = (vg ? `<b title="Vòng đang chơi (TFT Coach đọc ở thanh trên cùng màn hình)">🕐 ${vg[0]}-${vg[1]}</b>` : "") + (cap ? `<b title="Cấp của bạn (TFT Coach đọc trên nút Mua XP)">Cấp ${cap}</b>` : "");
  return `<div class="lb-vm ${v.cls}">${vc}<b title="Vàng đang có (TFT Coach đọc trên màn hình)">💰 ${v.g >= 0 ? v.g + "v" : "?"}</b><b title="Máu của bạn (TFT Coach đọc ở bảng xếp hạng bên phải)">❤ ${v.h || "?"}</b>${v.loi ? `<span>${esc(v.loi)}</span>` : ""}${v.cl ? `<span class="cl ${v.cl.cls}">${esc(v.cl.loi)}</span>` : ""}</div>`;
}

// ----- Mảnh nào PHẢI GIỮ (chờ mảnh còn lại để ghép đồ chính), mảnh nào đang lẻ -----
function giuList(P) {
  const left = { ...EARLY.c };
  const use = f => (RECALL[f] || []).forEach(c => { left[c] = (left[c] || 0) - 1; });
  P.now.forEach(w => use(w.f));
  P.slams.forEach(s => use(s.f));
  const giu = [];
  P.next.forEach(w => {                                                 // guide dặn giữ mảnh chờ tướng (GIUMANH): đủ 2 mảnh vẫn GIỮ trên ghế, chưa ghép
    const [a, b] = REC[w.f];
    const na = left[a] || 0, nb = left[b] || 0;
    if (w.giu && giu.length < 4 && (a === b ? na >= 2 : na > 0 && nb > 0)) { left[a]--; left[b]--; giu.push({ co: a, thieu: b, w, du: true }); }
  });
  // Mảnh giữ cho đồ của chủ lực / đỡ đòn chính: lấy đúng danh sách trkPlan đã tính (P.giu), không tính lại ở đây
  (P.giu || []).forEach(({ c, w }) => {
    if (!((left[c] || 0) > 0)) return;
    const [a, b] = REC[w.f];
    left[c]--;
    giu.push({ co: c, thieu: a === c ? b : a, w });
  });
  const thua = Object.entries(left).filter(([c, n]) => n > 0 && c !== "Xẻng" && c !== "Chảo");
  return { giu, thua };
}
function giuHtml(P) {
  const { giu, thua } = giuList(P);
  const hp = mauHienTai();
  if (mauThap()) {
    const con = Object.values(EARLY.c).reduce((s, n) => s + n, 0);
    return con >= 2 ? `<div class="warn">Máu còn ${hp}: KHÔNG giữ mảnh chờ đồ chuẩn nữa. Ghép hết thành đồ ngay để sống.</div>` : "";
  }
  if (!giu.length && !thua.length) return "";
  const rows = giu.slice(0, 6).map(g => g.du
    ? `<div class="gj keep"${tipA(`Đủ ${g.co} + ${g.thieu} nhưng GIỮ trên ghế: mua được ${g.w.u} rồi mới ghép ${g.w.v} cho ${g.w.u} (guide dặn không ghép thả tạm cho tướng khác)`)}>${cIcon(g.co)}<span class="ar">+</span>${cIcon(g.thieu)}<span class="ar">→</span>${itIc(g.w.f)}${faceIc(g.w.u)}<b class="giu">✋</b></div>`
    : `<div class="gj keep"${tipA(`Giữ ${g.co}, chờ ${g.thieu} để ghép ${g.w.v} cho ${g.w.u}. Đồ của chủ lực / đỡ đòn chính: KHÔNG lấy mảnh này ghép món khác.`)}>${cIcon(g.co)}<span class="ar">+</span><i class="ms">${cIcon(g.thieu)}</i><span class="ar">→</span>${itIc(g.w.f)}${faceIc(g.w.u)}</div>`
  ).join("");
  const le = thua.length
    ? `<div class="lele"${tipA(`Mảnh lẻ chưa có việc: ${thua.map(([c, n]) => c + (n > 1 ? " ×" + n : "")).join(", ")}. Nhặt thêm mảnh ghép được món giữ máu thì ghép luôn, không cần chờ.`)}><small>Lẻ</small>${thua.map(([c, n]) => `<i>${cIcon(c)}${n > 1 ? `<b>${n}</b>` : ""}</i>`).join("")}</div>`
    : "";
  return (rows ? `<h4>Giữ lại ✋</h4>${rows}` : "") + le;
}

// ----- Đồ hoàn chỉnh nhặt được (rơi từ quái, vòng đi chợ, lõi cho) -----
// ----- Đồ đang có → nên gắn cho ai -----
// Món không nằm trong đồ chuẩn của bài (ghép tạm giữ máu, nhặt được): chọn người cầm theo loại đồ
function thuaChoAi(f, tk) {
  const t = anToc(f);
  if (t) return tocBai(t)
    ? { an: t, to: null, note: `Ấn ${t}: gắn cho tướng KHÔNG có tộc ${t} → bài được +1 ${t}` }
    : { an: t, to: null, kho: true, sai: true, note: `Ấn ${t} không thuộc bài này → để trong kho (có Búa Rèn thì đập ra Ấn khác)` };
  const cat = catOf(f);
  const carry = CARRY[sel];
  const ad = GRP[sel] === "ad";
  if (f === "da_thiefsgloves") return { to: holderByRole("f"), note: "chiếm cả 3 ô đồ → gắn cho tướng phụ đang KHÔNG cầm gì" };
  if (f.startsWith("da_tacticians")) return { to: holderByRole("f"), note: "+1 ô đội hình → gắn cho tướng nào trên bàn cũng được" };
  // tk = đỡ đòn chính của bài đang đứng trên bàn (doChoAi truyền vào). Trước 19/12/2026 lấy "con hàng đầu sao cao nhất, đắt nhất":
  // trận Kayle Mũ Thích Nghi + Áo Choàng Lửa nằm trên Locke, Yorick (đỡ đòn chính) chỉ có 1 món tới hết trận.
  if (cat.includes("T")) return tk
    ? { to: tk, note: `đồ chống chịu → ${tk} (đỡ đòn chính của bài)` }
    : { to: holderManh("f"), note: "đồ chống chịu → tướng hàng đầu khỏe nhất (chưa có đỡ đòn chính trên bàn)" };
  const hop = !cat || cat.includes(ad ? "A" : "M");
  if (!hop) return { to: holderByRole("c") === carry ? holderByRole("f") : holderByRole("c"), note: `đồ ${ad ? "phép" : "vật lý"}, bài này đánh ${ad ? "vật lý" : "phép"} → gắn tạm tướng phụ; có Đập đồ thì đập món này`, sai: true };
  return { to: HAVE[carry] ? carry : holder(carry) || holderByRole("c"), note: `hợp chủ lực ${carry}: gắn nếu ${carry} chưa đủ 3 món, đủ rồi thì gắn sát thương phụ` };
}
// Tướng ĐÃ CÓ và đang đứng trên bàn của cấp đang chơi (kể cả con đứng TẠM, dù là tướng ngoài bài). Chưa chốt: đội giữ máu.
// Mọi phần chia đồ (doChoAi, holder*, thoiGiuManh) đều lấy danh sách người cầm từ ĐÂY.
var _TB = { k: "", v: [] };
function tuongTrenBan() {
  if (sel === "all") { const d = typeof doiTam === "function" ? doiTam() : null; return d ? d.san.slice() : []; }
  const key = [sel, STG, JSON.stringify(HAVE), JSON.stringify(PICK), JSON.stringify(DONE), JSON.stringify(EARLY.hxa || {})].join("|");
  if (_TB.k !== key) _TB = { k: key, v: tuongTrenBanTinh() };
  return _TB.v.slice();
}
function tuongTrenBanTinh() {
  const cur = curUnits(sel);
  const hx = typeof hexOf === "function" ? hexOf(sel, STG, true) : (typeof HEX !== "undefined" && HEX[sel] && HEX[sel][STG]);
  const tren = hx ? new Set(hx.u.flatMap(x => split(x[2]))) : null;     // tướng vẽ trên bàn cờ của cấp này
  const nd = tren && N.find(q => q.b === sel && q.row === STG);
  if (nd) {                                                             // + tướng đứng thay (Rell thay Dr. Mundo) / đứng tạm (Taric)
    try {
      swapPairs(nd).forEach(([ra, vao]) => { split(ra).forEach(x => tren.delete(x)); tren.add(vao); });     // Nasus ra → Thresh vào
    } catch (_) {}
  }
  const ds = trkUnits(sel).filter(x => HAVE[x] && cur.has(x) && (!tren || tren.has(x)));
  if (nd) try { ownedSubsOf(nd).forEach(t => { if (HAVE[t] && !ds.includes(t)) ds.push(t); }); } catch (_) {}      // đứng tạm (Taric, Kayn 2★ ngoài bài…)
  return ds;
}
// Món f đang NẰM TRÊN tướng u: ghi lúc bấm "Đã ghép" khi tool chỉ gắn cho u (cầm hộ / ghép tạm). Khóa lưu chung trong IH.
// Trong game không gỡ đồ ra được (trừ khi bán tướng / Nam Châm) nên u còn đứng trên bàn thì món ở yên đó;
// u xuống ghế / bị bán thì món được chia lại.
const viTriKey = (u, f) => "@" + u + "|" + f;
function viTriDon() {                                                    // bỏ ghi nhớ của tướng đã bán
  let doi = false;
  Object.keys(IH).forEach(k => { if (k[0] === "@" && !HAVE[k.slice(1, k.lastIndexOf("|"))]) { delete IH[k]; doi = true; } });
  return doi;
}
// MỘT nơi duy nhất quyết định "món này gắn cho ai": doChoAi(). Dòng gợi ý (Ghép đồ ngay, ghép tạm) hỏi trước bằng ganThu():
// thử thêm món f vào kho (f là đồ chuẩn của tướng u, hoặc u = "" khi ghép tạm) rồi xem doChoAi xếp nó cho ai.
// Nhờ vậy dòng gợi ý, mục "Đồ → gắn cho ai" và bàn cờ luôn chỉ cùng 1 tướng. Trước 19/12/2026 dòng gợi ý tự chọn bằng holder():
// không xét ai đang đứng trên bàn, ai đã đủ 3 món → người chơi: "bảo ghép đồ cho tướng này nhưng lại lắp đồ vào tướng khác".
function ganThu(f, u) {
  const chay = () => { const allWant = trkWant(sel); return doChoAi({ allWant, doneSet: markDoneList(allWant) }); };
  const dem = l => { const m = new Map(); l.forEach(x => { if (gocDo(x.f) === gocDo(f)) { const k = x.to || ""; m.set(k, [...(m.get(k) || []), x]); } }); return m; };
  const k = u ? u + "|" + f : "", b0 = BUILT[f], i0 = k ? IH[k] : 0;
  let r = null;
  try {
    const truoc = dem(chay());
    BUILT[f] = (b0 || 0) + 1; if (k) IH[k] = 1;
    const sau = dem(chay());
    const to = [...sau.keys()].find(t => sau.get(t).length > (truoc.get(t) || []).length);
    if (to !== undefined) { const x = sau.get(to)[sau.get(to).length - 1]; r = { to: to || null, hoCho: x.hoCho || "", note: x.note || "", sai: !!x.sai }; }
  } catch (_) {}
  if (b0) BUILT[f] = b0; else delete BUILT[f];
  if (k) { if (i0) IH[k] = i0; else delete IH[k]; }
  return r || { to: null, hoCho: "", note: "", sai: false };
}
// Mỗi tướng cầm TỐI ĐA 3 món (Găng Đạo Tặc chiếm cả 3). Tướng đủ 3 món thì món sau chuyển cho tướng khác còn ô trống,
// không còn ai thì "để kho" (trận 13/12: Neeko bị xếp 5 món).
function doChoAi(P) {
  const out = [], used = {}, dem = {};
  const ban = tuongTrenBan();
  // đồ chuẩn của tướng phần lớn (≥ 2 món) cùng loại với món này
  const hopLoai = (u, cat) => (UB[u] || []).filter(([f2]) => catOf(f2).split("").some(ch => cat.includes(ch))).length >= 2;
  const anCo = {};                                                      // tướng → tộc đã được gắn Ấn (1 tộc chỉ 1 Ấn mỗi tướng)
  const con = u => 3 - (dem[u] || 0);
  const dat = x => { out.push(x); if (x.to) dem[x.to] = (dem[x.to] || 0) + (x.f === "da_thiefsgloves" ? 3 : 1); };
  // Chủ lực và đỡ đòn chính còn thiếu đồ CHUẨN của chính nó thì ô trống để dành cho món đó, không cầm hộ
  // (trận Kayle 19/12: Huyết Kiếm của Smeech gắn vào ô thứ 3 của Kayle, Kayle hết chỗ cho Trượng Hư Vô đang giữ mảnh).
  const chinh = new Set([typeof CARRY !== "undefined" ? CARRY[sel] : "", (P.allWant.find(w => w.tk) || {}).u]);
  const thieuRieng = x => chinh.has(x) ? P.allWant.filter(w => w.u === x && !P.doneSet.has(w.k || (w.u + "|" + w.f))).length : 0;
  const hoCho = u => xepHo(ban.filter(x => con(x) - thieuRieng(x) > 0), u)[0] || null;     // tướng cầm hộ (xepHo ở tracker.js)
  // Đỡ đòn chính đang đứng trên bàn: đồ chống chịu LẺ (không phải đồ chuẩn của ai) gắn cho nó trước. Chỉ để dành ô cho món chuẩn
  // của nó ĐÃ CÓ MẢNH: ghép được ngay (P.now) hoặc tool đang giữ ít nhất 1 mảnh chờ ghép (P.giu). Món chuẩn chưa có mảnh nào thì
  // không giữ ô trống (ô trống không đỡ được đòn nào). Người chơi 19/12: Thú Tượng + Vương Miện của Thresh "rất quan trọng".
  const tkC = (P.allWant.find(w => w.tk) || {}).u, tkBan = tkC && ban.includes(tkC) ? tkC : null;
  const sapGhep = u => u === tkBan ? new Set([...(P.now || []), ...(P.giu || []).map(x => x.w)].filter(w => w && w.u === u).map(w => w.f)).size : 0;
  // Món đang nằm sẵn trên tướng nào (khóa "@tướng|món", tướng còn đứng trên bàn) → để yên ở đó
  const dinh = {};
  Object.keys(IH).forEach(k => {
    if (k[0] !== "@") return;
    const i = k.lastIndexOf("|"), u = k.slice(1, i), f = k.slice(i + 1);
    if (ban.includes(u)) (dinh[f] = dinh[f] || []).push(u);
  });
  const layDinh = (f, chu) => {                                         // lấy 1 chỗ đang cầm sẵn món f (đúng tướng `chu` trước), còn ô trống
    const l = dinh[f] || [], can = f === "da_thiefsgloves" ? 3 : 1;     // Găng Đạo Tặc chiếm cả 3 ô
    let i = chu ? l.indexOf(chu) : -1;
    if (i < 0) i = l.findIndex(x => con(x) >= can);
    return i >= 0 && con(l[i]) >= can ? l.splice(i, 1)[0] : null;
  };
  // Món chuẩn w đang có ở bản nào: bản thường đã bấm ghép cho đúng tướng đó > bản ánh sáng > bản thường
  const conLai = f => (BUILT[f] || 0) - (used[f] || 0);
  const banThat = w => IH[w.u + "|" + w.f] && conLai(w.f) > 0 ? w.f
    : Object.keys(BUILT).find(k => k !== w.f && gocDo(k) === w.f && conLai(k) > 0) || w.f;
  const chuan = [];                                                     // chọn bản theo thứ tự ưu tiên, rồi xếp đồ của tướng ĐÃ CÓ trước, đồ cầm hộ sau (không ai bị quá 3 món)
  P.allWant.forEach(w => {
    if (!P.doneSet.has(w.k || (w.u + "|" + w.f))) return;
    if (HAVE[w.u] && !ban.includes(w.u)) return;                       // chủ món đang xuống bench / sắp bán → chia lại như món thừa
    const f = banThat(w);
    used[f] = (used[f] || 0) + 1;
    chuan.push([w, f]);
  });
  chuan.sort((a, b) => !!HAVE[b[0].u] - !!HAVE[a[0].u]).forEach(([w, f]) => {
    // Chủ món đã có: gắn thẳng. Chưa có: ai đang cầm sẵn món này thì để yên người đó, không thì chọn người cầm hộ.
    const sanCo = HAVE[w.u] ? (layDinh(f, w.u), null) : layDinh(f);
    const h = HAVE[w.u] ? null : sanCo || hoCho(w.u);
    dat({
      f, to: HAVE[w.u] ? w.u : h, chuan: true, hoCho: HAVE[w.u] ? "" : w.u,
      note: HAVE[w.u] ? "đồ chuẩn" : h ? `cầm hộ ${w.u}: mua được ${w.u} thì chuyển sang` : `chưa có ${w.u} → gắn tạm tướng ${w.tk ? "hàng đầu" : "sát thương"}`
    });
  });
  const them = [];
  Object.keys(BUILT).forEach(f => { for (let n = (BUILT[f] || 0) - (used[f] || 0); n > 0; n--) them.push(f); });
  // món đang nằm sẵn trên ai thì xếp TRƯỚC (giữ chỗ của nó), Găng Đạo Tặc trước nhất vì cần cả 3 ô
  const coDinh = f => ((dinh[f] || []).length ? (f === "da_thiefsgloves" ? 2 : 1) : 0);
  them.sort((a, b) => coDinh(b) - coDinh(a));
  const doNe = new Set((typeof BAI_TC !== "undefined" && BAI_TC[sel] && BAI_TC[sel].doNe) || []);
  them.forEach(f => {
    let g = thuaChoAi(f, tkBan);
    if (doNe.has(gocDo(f))) g = { ...g, sai: true, note: "🚫 Đồ cần né (bạn chọn) — nên đập bằng Búa Rèn" };
    const xoa = ((EARLY.g || {})[f] || 0) > 0;
    const sanCo = layDinh(f);
    if (sanCo) { dat({ ...g, f, to: sanCo, note: `đang nằm trên ${sanCo} (đã ghép cho ${sanCo}). ${g.note || ""}`, xoa, kho: false, dangCam: true }); return; }
    if (f === "da_thiefsgloves") {                                     // chiếm cả 3 ô: chỉ gắn cho tướng phụ đang tay không, không có thì để kho
      const phu = ban.filter(u => con(u) === 3 && u !== CARRY[sel])
        .sort((a, b) => (UB[a] || []).length - (UB[b] || []).length || (HAVE[b] || 0) - (HAVE[a] || 0) || COST[b] - COST[a])[0] || null;
      dat({ ...g, f, to: phu, note: phu ? g.note : "mọi tướng phụ đều đang cầm đồ → để kho", xoa, kho: !phu });
      return;
    }
    if (!g.an) {
      // Đồ chuẩn (cả món thứ 3) của tướng đang đứng trên bàn, chưa cầm món này → đưa tướng đó trước.
      // Trận Jhin 13/12: 2 Shojin, Shojin là món thứ 3 của Vladimir nhưng bị coi là "đồ phép, sai loại".
      const g0 = gocDo(f), daGan = u => IH[u + "|" + f] ? 1 : 0;        // vừa bấm "Đã ghép" cho ai thì để yên người đó
      const chu = ban.filter(u => (UB[u] || []).some(([f2]) => f2 === g0) && con(u) > 0 && !out.some(x => x.to === u && gocDo(x.f) === g0))
        .sort((a, b) => daGan(b) - daGan(a) || (dem[a] || 0) - (dem[b] || 0) || COST[b] - COST[a]);
      if (chu.length) { dat({ ...g, f, to: chu[0], sai: false, chuan: true, note: `đồ chuẩn của ${chu[0]} (guide)`, xoa, kho: false }); return; }
      // Đồ khác loại bài nhưng có tướng trên bàn dùng đúng loại đó (Vladimir / Mel trong bài Jhin dùng đồ phép) → không coi là sai
      const c0 = catOf(f) || "TAM";
      if (g.sai && ban.some(u => hopLoai(u, c0))) g = { ...g, sai: false, to: null, note: "hợp tướng dùng đồ cùng loại trên bàn" };
    }
    let to = g.to && ban.includes(g.to) ? g.to : null, note = g.note;
    if (g.kho) to = null;
    else if (g.an) {                                                  // Ấn đúng tộc: tướng chưa có tộc đó, ít đồ nhất
      const chon = Object.entries((BAI_TC[sel] || {}).anT || {}).filter(([, l]) => l.includes(f)).map(x => x[0]);      // bài tự chế: người chơi đã định gắn Ấn này cho ai
      to = ban.filter(u => !coToc(u, g.an) && !(anCo[u] || []).includes(g.an) && con(u) > 0)
        .sort((a, b) => chon.includes(b) - chon.includes(a) || (dem[a] || 0) - (dem[b] || 0) || (HAVE[b] || 0) - (HAVE[a] || 0) || COST[b] - COST[a])[0] || null;
      const cho = chon.find(u => !(anCo[u] || []).includes(g.an) && !ban.includes(u));
      if (cho && !chon.includes(to)) { to = null; note = `Ấn ${TVI0[g.an] || g.an}: GIỮ trong kho, chờ ${cho} (bạn chọn) rồi mới gắn, gắn rồi không gỡ ra được`; }
      else if (to && chon.includes(to)) note = `Ấn ${TVI0[g.an] || g.an}: bạn đã chọn gắn cho ${to}`;
      if (to) (anCo[to] = anCo[to] || []).push(g.an);
      else if (!cho) note += " · chưa có tướng hợp còn ô trống → để kho";
    } else if (!to || con(to) - sapGhep(to) <= 0) {
      const goc = to, cat = catOf(f) || "TAM";
      const uu = cat.includes("T") || g.sai ? "f" : "c";
      // tướng còn ô trống: đồ chuẩn cùng loại trước, rồi đúng vai (chống chịu → hàng đầu, sát thương → chủ lực phụ), ít đồ, đắt hơn
      // sau đó: tướng KHÔNG có đồ chuẩn dự kiến (không chiếm ô của đồ chuẩn sau này), ít đồ, đắt hơn
      to = ban.filter(u => con(u) - sapGhep(u) > 0).sort((a, b) => (!g.sai && hopLoai(b, cat)) - (!g.sai && hopLoai(a, cat)) || (vaiU(b) === uu) - (vaiU(a) === uu)
        || (UB[a] || []).length - (UB[b] || []).length || (dem[a] || 0) - (dem[b] || 0) || COST[b] - COST[a])[0] || null;
      note = goc && to ? `${goc} ${con(goc) > 0 ? "để dành ô cho đồ chuẩn sắp ghép" : "đã đủ 3 món"} → gắn ${to}. ${note}` : !to ? "mọi tướng trên bàn đã đủ 3 món → để kho (hoặc thay món kém hơn)" : note;
    }
    dat({ ...g, f, to, note, xoa, kho: !to });
  });
  return out;
}
// ===== Quà của fan Ionic Spark (19/12/2026 khuya, PROJECT_MEMORY mục 4x) =====
// 7 Ionic Spark: cứ 2 trận đánh người chơi được vàng + 1 món DÙNG 1 LẦN, kéo thả lên 1 tướng Ionic Spark. Dữ liệu game:
// data.metatft.com/lookups/TFTSet19_latest_en_us.json → traits "DA_IonicSpark19" + armory_items "DA_IonicSpark19_*" (tải 19/12/2026).
// Trận Ionic Spark 19/12 (hạng 6): "có mấy cái đồ của ionic spark mà không biết lắp kiểu gì luôn". Bảng hình: [món] → [mặt tướng].
// Tên tiếng Việt trong game chưa tra được nên gọi theo hình. Ai nhận món nào (chủ lực / tướng phép / đỡ đòn chính) do AI đặt.
const QUAFAN = [
  // [đuôi mã hình, gọi theo hình, tác dụng, kiểu chọn tướng: ad = chủ lực, ap = tướng phép của bài, hp = đỡ đòn chính, nb = nhân bản]
  ["smalladconsumable", "Nốt nhạc đỏ", "+15% Sức Mạnh Công Kích (cùng hình: +10% hoặc +50% Tỉ Lệ Chí Mạng)", "ad"],
  ["largeasconsumable", "Tia chớp vàng", "+12% hoặc +50% Tốc Độ Đánh", "ad"],
  ["sonaconsumable", "Bánh tim hồng của Sona", "+15% Sức Mạnh Công Kích và Sức Mạnh Phép Thuật", "ad"],
  ["largeapconsumable", "Hoa bốn cánh xanh tím", "+15% hoặc +50% Sức Mạnh Phép Thuật", "ap"],
  ["largehpconsumable", "Trái tim xanh lá", "+15% hoặc +50% Máu tối đa", "hp"],
  ["greaterencore", "Encore (bong bóng tim cam)", "nhân bản 1 tướng Ionic Spark bất kỳ: ra 1 bản 1★ trên ghế", "nb9"],
  ["lesserencore", "Encore Nhỏ (bong bóng tim xanh)", "nhân bản 1 tướng Ionic Spark từ 3 vàng trở xuống", "nb3"],
];
const laIonic = u => (UTR[u] || []).includes("Ionic Spark");
function quaFanAi(kieu, P) {
  const carry = CARRY[sel], tk = (P.allWant.find(w => w.tk) || {}).u;
  if (kieu === "ad") return laIonic(carry) ? [{ u: carry }] : [];
  if (kieu === "hp") return tk && laIonic(tk) ? [{ u: tk }] : [];
  // các ô của đội cuối (Cấp 9) + nhãn đồ của ô đó
  const cuoi = N.filter(n => n.b === sel && n.row === 6).flatMap(n => n.ch.map(c => ({ u: pickedOf(c[0]), st: c[1] || 1, nh: c[2] || [] }))).filter(x => laIonic(x.u));
  if (kieu === "ap") return cuoi.filter(x => x.nh.includes("Đồ AP")).map(x => ({ u: x.u })).slice(0, 1);
  // nhân bản: chỉ tướng còn đứng ở đội cuối, chưa đủ sao; chủ lực trước, đỡ đòn chính sau, rồi con đắt hơn
  const cap = kieu === "nb3" ? 3 : 9;
  return cuoi.filter(x => COST[x.u] <= cap && (HAVE[x.u] || 0) < Math.max(2, x.st))
    .sort((a, b) => (b.u === carry) - (a.u === carry) || (b.u === tk) - (a.u === tk) || COST[b.u] - COST[a.u])
    .slice(0, 2).map(x => ({ u: x.u, st: Math.max(2, x.st) }));
}
function quaFanHtml(P) {
  if (sel === "all" || !AB[sel]) return "";
  const ban = tuongTrenBan();
  // chỉ hiện khi đội đang xếp đã đủ 7 Ionic Spark (mốc có quà), hoặc bài chơi dọc Ionic Spark từ Cấp 7
  if (!(ban.filter(laIonic).length >= 7 || (AB[sel].tr || [])[0] === "Ionic Spark" && STG >= 4)) return "";
  const nhom = new Map();                                              // gom theo người nhận: [quà][quà] → [mặt]
  QUAFAN.forEach(q => {
    const ai = quaFanAi(q[3], P);
    const k = q[3] + "|" + ai.map(x => x.u).join(",");
    if (!nhom.has(k)) nhom.set(k, { qs: [], ai });
    nhom.get(k).qs.push(q);
  });
  const cach = "Kéo thả món quà lên tướng đó. Dùng xong là mất, chỉ dùng được cho tướng Ionic Spark.";
  return `<h4${tipA("Đủ 7 Ionic Spark: cứ 2 trận đánh người chơi, fan tặng vàng + 1 món quà dùng 1 lần. Hình dưới: món nào dùng cho ai.")}>🎁 Quà fan → dùng cho ai</h4><div class="cai">`
    + [...nhom.values()].map(({ qs, ai }) => {
      const kieu = qs[0][3], nb = kieu[0] === "n";
      const ten = ai.map(x => x.u).join(" / ");
      const nguoi = ai.length
        ? ai.map(x => `<span class="cai-u xu${HAVE[x.u] ? "" : " chua"}"${tipA(x.u + (HAVE[x.u] ? "" : ": chưa có → giữ món quà trong khay, có " + x.u + " rồi dùng") + (nb ? `: dùng đúng lúc ${x.u} thiếu 1 bản là lên ${x.st}★ ngay` : ""))}>${faceIc(x.u)}${nb ? `<b>${x.st}★</b>` : HAVE[x.u] ? "" : "<b>✋</b>"}</span>`).join("")
        : `<b class="giu"${tipA(nb ? "Các tướng Ionic Spark của đội cuối đã đủ sao → dùng cho con đắt nhất đang thiếu 1 bản để lên 3★" : "Bài này không có tướng hợp → dùng cho tướng Ionic Spark mạnh nhất đang đứng trên bàn")}>?</b>`;
      return `<div class="cai-r">${qs.map(q => `<span class="cai-i"${tipA(`${q[1]}: ${q[2]}${ten ? " → " + ten : ""}. ${cach}`)}>${itIc("da_ionicspark19_" + q[0])}</span>`).join("")}<span class="ar">→</span>${nguoi}</div>`;
    }).join("") + `</div>`;
}
function choAiHtml(P) {
  const l = doChoAi(P);
  if (!l.length) return "";
  // Gom theo người cầm: [mặt tướng] ← [đồ][đồ][đồ]. Viền đỏ = sai loại (nên đập), viền đứt = cầm hộ tướng chưa mua
  const nhom = new Map();
  l.forEach(x => { const k = x.to || ""; if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push(x); });
  return `<h4>Đồ → gắn cho ai</h4><div class="cai">` + [...nhom].map(([to, xs]) =>
    `<div class="cai-r"><span class="cai-u"${tipA(to || "Để trong kho: chưa có tướng hợp còn ô trống")}>${to ? faceIc(to) : "<b>📦</b>"}</span><span class="ar">←</span>${xs.map(x =>
      `<span class="cai-i${x.sai ? " sai" : ""}${x.hoCho ? " ho" : ""}"${tipA(itTen(x.f) + " → " + (to || "tướng trên bàn") + ": " + x.note)}>${itIc(x.f)}${x.hoCho ? `<i class="cai-h">${faceIc(x.hoCho)}</i>` : ""}${x.xoa ? `<button type="button" class="cai-x" data-gcx="${x.f}" aria-label="Bỏ món này (bấm nhầm)">×</button>` : ""}</span>`
    ).join("")}</div>`
  ).join("") + `</div>`;
}

// ----- ĐI CHỢ (vòng x-4): lấy mảnh nào / món nào trước, khi nào thì lấy theo TƯỚNG -----
// Mảnh: ghép được ngay đồ chuẩn (chủ lực + đỡ đòn chính trước) > mảnh của món còn thiếu > thứ tự đi chợ guide ghi (IR).
// Từ giai đoạn 5 chợ bày đồ hoàn chỉnh. Thứ tự "đồ trước, tướng sau" và lúc lấy theo tướng do AI đặt, dựa trên số liệu:
// cụm Smeech trên MetaTFT, Shyvana đủ 3 món TB 4.30, 1 món TB 5.17; chủ lực 1★ TB 6.5, 2★ TB 4.3.
const choSapToi = () => { const v = vongHienTai(); return !!v && v[0] >= 2 && (v[1] === 3 || v[1] === 4); };
function diCho(P) {
  const v = vongHienTai(), C = CMP.map(c => c[0]).filter(c => c !== "Xẻng");
  const nguyen = v ? v[0] >= 5 : STG >= 5;                             // chợ bày đồ hoàn chỉnh
  const co = { ...EARLY.c };
  const ghep = (c, f) => { const [a, b] = RECALL[f]; const kia = a === c ? b : a; return (a === c || b === c) && (co[kia] || 0) > 0; };
  const theoIR = c => {                                                // điểm theo guide; chưa chốt: gộp các bài, bài đang nghiêng tính gấp 3
    if (sel !== "all") { const i = (IR[sel] || []).indexOf(c); return i < 0 ? 0 : 4 - i; }
    const g = typeof nghieng === "function" ? nghieng() : null, top = g && g.top ? g.top.b : "";
    const ks = Object.keys(BR).filter(b => !SANTOP[b]);
    return ks.reduce((s, b) => { const i = (IR[b] || []).indexOf(c); return s + (i < 0 ? 0 : (4 - i) * (b === top ? 3 : 1)); }, 0) / (ks.length + 2);
  };
  let manh, mon = [], tuong = [], tuongTruoc = false;
  if (sel === "all" || !P) {
    // Chưa chốt: mảnh của ĐỒ CHÍNH (chủ lực + đỡ đòn chính) bài đang nghiêng trước, rồi mới tới món dùng chung giữ máu.
    // Trận Jhin 19/12: đi chợ 2-4 tool bảo lấy Kiếm B.F. để "ghép ngay Ngọn Giáo Shojin", mất Kiếm B.F. của Jhin. Điểm do AI đặt.
    const D = typeof doTamList === "function" ? doTamList(typeof doiTam === "function" ? doiTam() : null) : { chinh: [], giuC: {} };
    const ranh = c => (co[c] || 0) - (D.giuC[c] || 0);
    manh = C.map(c => {
      const i = D.chinh.findIndex(w => ghep(c, w.f)), j = D.chinh.findIndex(w => REC[w.f].includes(c));
      if (i >= 0 || j >= 0) { const w = D.chinh[i >= 0 ? i : j]; return { c, f: w.f, u: w.u, d: (i >= 0 ? 6 - i * .5 : 5 - j * .5) + theoIR(c), ngay: i >= 0 }; }
      const f = FLEX.find(x => { const [a, b] = RECALL[x[0]]; const kia = a === c ? b : a; return (a === c || b === c) && ranh(kia) > 0 && !soDo(x[0]); });
      return { c, f: f ? f[0] : "", u: "", d: theoIR(c) + (f ? 1.5 : 0), ngay: !!f };
    });
  } else {
    P.now.forEach(w => REC[w.f].forEach(c => { co[c] = (co[c] || 0) - 1; }));
    const thieu = P.next.filter(w => REC[w.f]);
    manh = C.map(c => {
      const i = thieu.findIndex(w => ghep(c, w.f)), j = thieu.findIndex(w => REC[w.f].includes(c));
      const w = i >= 0 ? thieu[i] : thieu[j];
      const d = (i >= 0 ? 100 - i * 8 : j >= 0 ? 40 - j * 4 : 0) + theoIR(c);
      return { c, f: w ? w.f : "", u: w ? w.u : "", d, ngay: i >= 0 };
    });
    mon = thieu.filter((w, i) => thieu.findIndex(x => x.f === w.f) === i).slice(0, 4).map(w => ({ f: w.f, u: w.u }));
    // Tướng đáng lấy: chủ lực chưa có (từ Cấp 8) · con 4–5v / chủ lực thiếu đúng 1 bản là lên sao · con 4–5v của cấp này chưa có
    const can = new Map();
    branchNodes(sel, STG).filter(n => n.row <= STG + 1).forEach(n => n.ch.forEach(c => {
      const u = PICK[c[0]] || split(c[0])[0];
      if (COST[u]) can.set(u, Math.max(can.get(u) || 0, c[1] || 1));
    }));
    const chu = CARRY[sel];
    can.forEach((sao, u) => {
      const n = soBan(u), h = HAVE[u] || 0, len = h > 0 && h < sao && (h === 1 ? n === 2 : n === 8);
      if (u === chu && !h && STG >= 5) tuong.push({ u, d: 10, ly: "chủ lực chưa có", manh: true });
      else if (len && (u === chu || COST[u] >= 4)) tuong.push({ u, d: 8 + (u === chu ? 1 : 0), ly: `thêm 1 bản là lên ${h + 1}★`, manh: u === chu || STG >= 5 });
      else if (len) tuong.push({ u, d: 5, ly: `thêm 1 bản là lên ${h + 1}★` });
      else if (!h && COST[u] >= 4 && STG >= 4) tuong.push({ u, d: 4 + COST[u] / 10, ly: "tướng của bài, chưa có" });
    });
    tuong.sort((a, b) => b.d - a.d);
    tuongTruoc = tuong.some(x => x.manh) && !thieu.some(w => w.lv === 0);      // đồ chính đã đủ → tướng quyết định được lấy trước đồ
    tuong = tuong.slice(0, 3);
  }
  manh = manh.filter(x => x.d > 0).sort((a, b) => b.d - a.d).slice(0, 4);
  return { v, nguyen, manh, mon, tuong, tuongTruoc };
}
function diChoHtml(P) {
  const r = diCho(P);
  const doHtml = r.nguyen && r.mon.length
    ? r.mon.map(x => `<span class="cai-i"${tipA(`${itTen(x.f)}: đồ chuẩn của ${x.u} còn thiếu`)}>${itIc(x.f)}<i class="cai-h">${faceIc(x.u)}</i></span>`)
    : r.manh.map(x => `<span class="cai-i${x.ngay ? " ngay" : ""}"${tipA(x.c + (x.ngay ? `: ghép được ngay ${itTen(x.f)}` : x.f ? `: mảnh của ${itTen(x.f)}` : ": mảnh nhiều bài dùng") + (x.u ? ` cho ${x.u}` : ""))}>${cIcon(x.c).replace(/ title="[^"]*"/, "")}${x.f ? `<i class="cai-h">${itIc(x.f)}</i>` : ""}</span>`);
  if (!doHtml.length && !r.tuong.length) return "";
  const tg = r.tuong.map(x => `<span class="cai-u"${tipA(`${x.u}: ${x.ly}`)}>${faceIc(x.u)}</span>`).join("");
  const dong = [doHtml.length ? `<div class="cai-r">${doHtml.join(`<span class="ar">›</span>`)}</div>` : "",
    tg ? `<div class="cai-r"${tipA(r.tuongTruoc ? "Đồ chính đã đủ: thấy tướng này thì lấy tướng trước" : "Cùng 1 món đồ thì chọn con đang cầm là tướng này")}><b class="cho-l">${r.tuongTruoc ? "①" : "+"}</b>${tg}</div>` : ""];
  if (r.tuongTruoc) dong.reverse();
  return `<div class="dicho${choSapToi() ? " toi" : ""}"><h4${tipA("Vòng đi chợ (2-4, 3-4, 4-4…): chọn theo món ĐỒ trước, từ trái sang phải. Tướng chỉ là phần thưởng kèm, trừ khi đồ chính đã đủ.")}>🛒 Đi chợ${r.v && choSapToi() ? " " + r.v[0] + "-4" : ""}: ${r.tuongTruoc ? "tướng trước, đồ sau" : "đồ trước, tướng sau"}</h4>${dong.join("")}</div>`;
}
// Bản chữ gửi máy quét: hiện ở góc màn hình lúc đang đi chợ. [đồ theo thứ tự], [tướng], tướng trước?
function diChoGui() {
  try {
    const r = diCho(sel === "all" ? null : trkPlan());
    const the = {                                                       // gửi cả 2 loại: máy quét biết chắc đang ở giai đoạn mấy
      manh: r.manh.slice(0, 3).map(x => [x.c, x.f ? itTen(x.f) : "", x.ngay ? 1 : 0]),
      mon: r.mon.slice(0, 3).map(x => [itTen(x.f), x.u]),
      tuong: r.tuong.map(x => x.u), truoc: r.tuongTruoc ? 1 : 0 };
    return the;
  } catch (_) { return null; }
}

// ----- Đồ dùng 1 lần: nhân bản tướng (nhỏ / vừa / lớn), đập đồ, hút đồ -----
function nhanBanAi(cap) {
  const need = new Map();
  N.filter(n => n.b === sel && n.row >= Math.max(STG, 3) && n.row <= Math.max(6, STG)).forEach(n => n.ch.forEach(c => {
    const u = PICK[c[0]] || split(c[0])[0];
    if (COST[u] && COST[u] <= cap) need.set(u, Math.max(need.get(u) || 0, c[1] || 1));
  }));
  const carry = CARRY[sel];
  return [...need.entries()].filter(([u, st]) => (HAVE[u] || 0) < Math.max(2, st))
    .sort((a, b) => (b[0] === carry) - (a[0] === carry) || COST[b[0]] - COST[a[0]] || b[1] - a[1])
    .slice(0, 3).map(([u, st]) => ({ u, st: Math.max(2, st) }));
}
function xtraLoi(k, cap, P) {
  if (cap) {
    const l = nhanBanAi(cap);
    const pham = cap === 1 ? "tướng 1 vàng" : cap === 3 ? "tướng 3 vàng trở xuống" : "mọi tướng";
    if (!l.length) return `Dùng được cho ${pham}. Bài này không còn tướng nào trong tầm cần lên sao → dùng cho tướng đắt nhất trên bàn đang thiếu 1 bản để lên 2★.`;
    return `Dùng được cho ${pham}. Ưu tiên: ${l.map((x, i) => `${i ? "" : "<b>"}${esc(x.u)}${i ? "" : "</b>"} (cần ${x.st}★)`).join(" → ")}. Dùng đúng lúc tướng đó <b>thiếu 1 bản</b> là lên sao ngay; chưa có con nào thiếu 1 bản thì dùng cho ${esc(l[0].u)} để đỡ tốn vàng roll.`;
  }
  const l = doChoAi(P);
  if (k === "rf") {
    const sai = l.filter(x => x.sai);
    return sai.length
      ? `Đập <b>${esc(sai.map(x => itTen(x.f)).join(", "))}</b> (không hợp bài): món đó đổi ngẫu nhiên sang món khác cùng loại. Cách làm: gắn món muốn đổi lên 1 tướng <b>không cầm đồ nào khác</b> rồi thả Búa Rèn vào tướng đó (nó đổi hết đồ trên tướng). Đừng đập tướng đang cầm đồ chuẩn.`
      : `Chưa có món nào sai bài → giữ lại. Dùng khi nhặt phải món không hợp, hoặc để đổi 1 mảnh lẻ thừa (gắn mảnh lên tướng trống rồi đập → ra mảnh khác). Đừng đập tướng đang cầm đồ chuẩn.`;
  }
  const ho = l.filter(x => x.hoCho && x.to);
  return ho.length
    ? `Khi mua được <b>${esc(ho[0].hoCho)}</b>: thả Nam Châm Ma Thuật vào <b>${esc(ho[0].to)}</b> (đang cầm hộ) để lấy đồ về, rồi gắn cho ${esc(ho[0].hoCho)}. Không cần bán ${esc(ho[0].to)}.`
    : `Dùng để lấy lại đồ từ tướng cầm hộ khi mua được chủ lực (không phải bán tướng cầm hộ), hoặc gỡ món gắn nhầm. Chưa cần thì giữ.`;
}
// Biểu tượng đồ dùng 1 lần (ảnh MetaTFT chỉ có Búa Rèn; còn lại dùng biểu tượng) + nhãn 1–2 chữ
const XIC = { dn: ["👤", "1v"], dv: ["👤", "≤3v"], dl: ["👥", "mọi"], rf: [itIc("da_reforger"), "đập"], rm: ["🧲", "hút"] };
// Gợi ý dạng hình: [biểu tượng] → [tướng / đồ]
function xtraIcon(k, cap, P) {
  const ic = `<span class="xic">${XIC[k][0]}</span>`;
  if (cap) {
    const l = nhanBanAi(cap);
    return l.length ? `${ic}<span class="ar">→</span>${l.map((x, i) => `<i class="xu${i ? "" : " c1"}">${faceIc(x.u)}<b>${x.st}★</b></i>`).join("")}` : `${ic}<span class="ar">→</span><b>?</b>`;
  }
  const l = doChoAi(P);
  if (k === "rf") {
    const sai = l.filter(x => x.sai);
    return sai.length ? `${ic}<span class="ar">→</span>${sai.map(x => itIc(x.f)).join("")}` : `${ic}<b class="giu">✋ giữ</b>`;
  }
  const ho = l.filter(x => x.hoCho && x.to);
  return ho.length ? `${ic}${faceIc(ho[0].to)}<span class="ar">→</span>${faceIc(ho[0].hoCho)}` : `${ic}<b class="giu">✋ giữ</b>`;
}
function xtraHtml(P) {
  const pills = XTRA.map(([k, ten, en]) => {
    const n = xCnt(k);
    // Bấm 1 lần = đang có 1 (bấm lại không cộng thêm: trận 13/12 lỡ bấm 5 lần thành 5 Nam Châm); có thêm thì bấm "+", dùng rồi bấm "−"
    return `<span class="xti${n ? " on" : ""}" data-ten="${esc(ten + " " + en)}" data-hien="${esc(ten)}"><button type="button" data-xt="${k}" data-d="${n ? 0 : 1}"${tipA(`${ten} (${en}) — ${n ? `đang có ${n}: có thêm bấm +, dùng rồi bấm −` : "bấm nếu bạn đang có"}`)}><span class="xic">${XIC[k][0]}</span><small>${XIC[k][1]}</small>${n ? `<b>${n}</b>` : ""}</button>${n ? `<span class="xpm"><button type="button" data-xt="${k}" data-d="1" aria-label="Thêm ${esc(ten)}">+</button><button type="button" data-xt="${k}" data-d="-1" aria-label="Bớt ${esc(ten)} (đã dùng)">−</button></span>` : ""}</span>`;
  }).join("");
  const loi = XTRA.filter(([k]) => xCnt(k)).map(([k, ten, , cap]) => `<div class="xtl2"${tipA(ten + ": " + xtraLoi(k, cap, P))}>${xtraIcon(k, cap, P)}</div>`).join("");
  return `<div class="bg-r"><span class="bg-rl"${tipA("Đồ dùng 1 lần. Bấm 1 lần = đang có · có thêm bấm + · dùng rồi bấm −. Rê chuột / chạm vào hình bên dưới để đọc cách dùng.")}>1 lần</span><div class="xt2" data-timbox="do">${pills}</div></div>${loi}`;
}

// ----- Bảng ghép đồ (kiểu "item cheat sheet"): hàng trên = mảnh đang có (bấm để thêm), ô = đồ ghép ra -----
// Viền vàng = đồ chuẩn của bài, sáng xanh = ghép được ngay bằng mảnh đang có, mờ = bài này không dùng
function bangGhepHtml(P) {
  const C = CMP.map(c => c[0]).filter(c => c !== "Xẻng");
  const cap = {};
  Object.entries(ITALL).forEach(([f, v]) => { if (C.includes(v[1]) && C.includes(v[2])) cap[[v[1], v[2]].sort().join("+")] = f; });
  const chu = {};
  P.allWant.forEach(w => { (chu[w.f] = chu[w.f] || []).push(w.u); });
  const co = c => EARLY.c[c] || 0;
  const so = f => BUILT[f] || 0;
  // tên tiếng Anh của món (để ô tìm kiếm gõ "crownguard" cũng ra)
  const anhDb = {};
  (typeof ITDB !== "undefined" ? Object.values(ITDB) : []).forEach(v => { anhDb[v[1]] = v[0]; });
  const tenAnh = f => anhDb[f] || String(f).replace(/^[a-z]+_/, "").replace(/_/g, " ");
  const head = c => {
    const v = co(c);
    return `<div class="bg-h${v ? " on" : ""}" data-ten="${esc(c)}"><button type="button" data-cp="${esc(c)}" data-d="1"${tipA(`${c}${v ? ` · đang có ${v}` : ""} — bấm để thêm 1`)}>${cIcon(c)}</button>${v ? `<b>${v}</b><button type="button" class="bg-m" data-cp="${esc(c)}" data-d="-1" aria-label="Bớt ${esc(c)}">−</button>` : ""}</div>`;
  };
  // 1 ô đồ: bấm = có thêm 1 món (đủ mảnh thì coi là vừa GHÉP, trừ 2 mảnh; không thì là vừa NHẶT được); "−" = bớt (bấm nhầm / đã bán)
  const o = (f, cls, t) => {
    const n = so(f);
    return `<div class="bg-c${cls}${n ? " co" : ""}" data-ten="${esc(itTen(f) + " " + tenAnh(f))}" data-hien="${esc(itTen(f))}"><button type="button" data-gc="${f}"${tipA(t + (n ? ` · ĐANG CÓ ${n}` : ""))}>${itIc(f)}</button>${n ? `<b>${n}</b><button type="button" class="bg-m" data-gcx="${f}" aria-label="Bớt ${esc(itTen(f))}">−</button>` : ""}</div>`;
  };
  let h = timHtml("do", "tìm đồ, Ấn, tạo tác… rồi Enter") + `<div class="bgh" data-timbox="do" data-timkieu="mo"><div class="bg-0">⚒</div>${C.map(head).join("")}`;
  C.forEach(a => {
    h += `<div class="bg-l${co(a) ? " on" : ""}">${cIcon(a)}</div>`;
    C.forEach(b => {
      const f = cap[[a, b].sort().join("+")];
      if (!f) { h += `<div class="bg-c"></div>`; return; }
      const duoc = a === b ? co(a) >= 2 : co(a) > 0 && co(b) > 0;
      const ai = chu[f], xong = ai && ai.every(u => P.doneSet.has(u + "|" + f));
      const t = `${itTen(f)} = ${a} + ${b}${ai ? ` · đồ chuẩn: ${ai.join(", ")}${xong ? " (đã có)" : ""}` : " · bài này không dùng"} · ${duoc ? "GHÉP ĐƯỢC NGAY: bấm khi đã ghép (trừ 2 mảnh)" : "bấm nếu vừa NHẶT được món này"}`;
      h += o(f, `${ai ? " w" : ""}${duoc ? " ok" : ""}${xong ? " x" : ""}`, t);
    });
  });
  h += `</div>`;
  // Ấn (từ lõi, rơi ra, Xẻng): Ấn đúng tộc bài viền vàng, đứng trước
  const db = typeof ITDB !== "undefined" ? Object.values(ITDB) : [];
  const an = db.filter(v => v[2] === "n" && v[1] !== "tft_emblem_changeme").map(v => [v[1], v[0].replace(/ Emblem$/, "")])
    .sort((x, y) => tocBai(y[1]) - tocBai(x[1]) || x[1].localeCompare(y[1]));
  const anO = ([f, t]) => o(f, tocBai(t) ? " w" : "", `${itTen(f)} (${t})${tocBai(t) ? " · ĐÚNG tộc bài: gắn cho tướng chưa có tộc này" : " · không thuộc bài này"}`);
  const anChinh = an.filter(([f, t]) => tocBai(t) || so(f)), anKhac = an.filter(x => !anChinh.includes(x));
  h += `<div class="bg-r"><span class="bg-rl"${tipA("Ấn: bấm khi nhận được (lõi, rơi ra, ghép Xẻng). Viền vàng = Ấn đúng tộc của bài. Tool chỉ gắn cho ai ở mục Đồ → gắn cho ai.")}>Ấn</span><div class="bg-ri" data-timbox="do">${anChinh.map(anO).join("")}</div></div>`
    + (anKhac.length ? `<details data-dk="bgan"${TRK.bgan ? " open" : ""}><summary${tipA("Ấn của tộc không thuộc bài này: bấm khi nhận được, tool bảo để kho.")}>Ấn khác (${anKhac.length})</summary><div class="bg-ri" data-timbox="do">${anKhac.map(anO).join("")}</div></details>` : "");
  // Tạo tác · ánh sáng · hỗ trợ (ít gặp hơn: thu gọn)
  const lk = { t: "tạo tác", a: "ánh sáng", h: "hỗ trợ" };
  const khac = db.filter(v => lk[v[2]]).sort((x, y) => "tah".indexOf(x[2]) - "tah".indexOf(y[2]) || x[0].localeCompare(y[0]));
  const nKhac = khac.reduce((s2, v) => s2 + so(v[1]), 0);
  h += `<details data-dk="bgk"${TRK.bgk || nKhac ? " open" : ""}><summary${tipA("Đồ tạo tác (lò rèn), đồ ánh sáng, đồ hỗ trợ: bấm khi nhận được.")}>✨ Tạo tác · Ánh sáng · Hỗ trợ${nKhac ? ` (${nKhac})` : ""}</summary><div class="bg-ri" data-timbox="do">${khac.map(v => o(v[1], "", `${itTen(v[1])} · ${lk[v[2]]}`)).join("")}</div></details>`;
  h += xtraHtml(P);
  return `<details data-dk="bgd"${TRK.bgd !== false ? " open" : ""}><summary${tipA("Hàng trên: mảnh đồ đang có (bấm để thêm). Bấm 1 ô đồ = có thêm món đó (đủ mảnh thì tính là vừa ghép). Chỉ ô SÁNG mới làm được ngay: viền xanh = đủ mảnh ghép ngay, viền trắng có số = đang có. Viền vàng mờ = đồ chuẩn của bài, chưa đủ mảnh.")}>⚒ Bảng đồ</summary>${h}</details>`;
}

// ----- Tướng hay ra ở shop (TFT Coach tự đếm): mặt tướng + số lần -----
function shopRaIcons(max) {
  if (typeof shopSeen !== "function") return "";
  const own = u => Object.keys(BR).find(b => WTP[b] && WTP[b].units.includes(u));
  const list = Object.keys(shopSeen()).filter(u => COST[u]).map(u => ({ u, n: shopN(u) })).filter(x => x.n >= 2)
    .sort((a, b) => b.n - a.n || COST[a.u] - COST[b.u]).slice(0, max || 12);
  return list.map(x => {
    const b = own(x.u);
    return `<span class="shf" style="--c:${b ? BR[b][1] : "transparent"}"${tipA(`${x.u} (${COST[x.u]}v) đã hiện ${x.n} lần ở shop${b ? " · tướng mở bài " + BR[b][0] : ""}${HAVE[x.u] ? " · đang có" : ""}`)}>${faceIc(x.u)}<b>×${x.n}</b></span>`;
  }).join("");
}

// ----- Mẹo xếp theo tộc có vật đặt thêm lên bàn (Aatrox của Rock, nhạc cụ của Beach Pop) -----
function tocDem(units) {
  const cnt = {};
  (units || []).forEach(u => (UTR[u] || []).forEach(t => { cnt[t] = (cnt[t] || 0) + 1; }));
  return cnt;
}
function tipTocHtml(units) {
  const cnt = tocDem(units);
  const out = Object.entries(TIPTOC).filter(([t, v]) => (cnt[t] || 0) >= v.n || ((EARLY.t || {})[t] || 0) >= v.n).map(([, v]) => v.t);
  return out.map(t => `<div class="hxtip toc">📍 ${esc(t)}</div>`).join("");
}

// ----- Chưa chốt bài: đồ ghép ngay để giữ máu (ghép món dùng chung, gắn cho đội tạm) -----
// Từ 19/12/2026 (người chơi: "gần như luôn phải giữ mảnh đồ để lấy đồ quan trọng cho tướng carry"): đang nghiêng 1 bài thì
//  1. đồ CHÍNH của bài đó (chủ lực + đỡ đòn chính) đủ 2 mảnh → ghép luôn, người trong đội giữ máu cầm hộ;
//  2. mới có 1 mảnh → GIỮ mảnh đó, món dùng chung không được lấy;
//  3. mảnh còn lại ghép được món dùng chung (FLEX) thì ghép để giữ máu. Máu ≤ 40: thôi giữ.
function doTamList(d) {
  const left = { ...EARLY.c };
  const lean = d && d.lean;
  const grp = lean ? GRP[lean] : "";
  const ghep = [];
  const du = (f, co) => { const [a, b] = REC[f]; return a === b ? co(a) >= 2 : co(a) >= 1 && co(b) >= 1; };
  const lay = f => REC[f].forEach(c => { left[c]--; });
  let chinh = lean && !mauThap() && typeof doChinhThieu === "function" ? doChinhThieu(lean) : [];
  chinh = chinh.filter(w => {
    if (ghep.length >= 3 || !du(w.f, c => left[c] || 0)) return true;
    lay(w.f);
    ghep.push({ f: w.f, rl: w.tk ? "f" : "c", chu: w.u, why: `đồ chính của ${w.u} (${BR[lean][0].split(" (")[0]}): ghép luôn, cầm hộ tới khi có ${w.u}` });
    return false;
  });
  const G = typeof manhGiu === "function" ? manhGiu(chinh, left) : { giu: {}, cho: [] };
  const ranh = c => (left[c] || 0) - (G.giu[c] || 0);
  FLEX.forEach(([f, rl, g, why]) => {
    if (ghep.length >= 3 || soDo(f) > 0 || ghep.some(x => x.f === f)) return;
    if (g !== "all" && g !== grp) return;
    if (!du(f, ranh)) return;
    lay(f);
    ghep.push({ f, rl, chu: "", why });
  });
  // người cầm: cùng 1 hàm với bàn Giữ máu (chiaDoTam) → dòng gợi ý và bàn cờ chỉ cùng 1 tướng
  const chia = chiaDoTam(d, ghep);
  ghep.forEach((x, i) => { x.to = chia.to[i] || ""; });
  const le = Object.keys(left).map(c => [c, ranh(c)]).filter(([c, n]) => n > 0 && c !== "Xẻng" && c !== "Chảo");
  return { ghep, le, xeng: (EARLY.c["Xẻng"] || 0) + (EARLY.c["Chảo"] || 0), giu: G.cho, giuC: G.giu, chinh, cam: chia.cam };
}
// Chưa chốt: đồ ĐANG CÓ (và món sắp ghép `them`) gắn cho ai trong đội giữ máu. Món đỡ đòn → con hàng trước khỏe nhất còn ô trống,
// món khác → con hàng sau khỏe nhất. Đồ chính của bài đang nghiêng: người guide dặn cầm hộ (HOLD) trước.
// Món đã bấm "Đã ghép" cho ai (khóa "@tướng|món") thì để yên ở đó. Luật do AI đặt.
function chiaDoTam(d, them) {
  const san = (d && d.san) || [], lean = d && d.lean, cam = new Map(san.map(u => [u, []]));
  const con = u => 3 - cam.get(u).length;
  const khoe = u => (typeof manhU === "function" ? manhU(u, HAVE[u] || 1) : 0) + (COST[u] || 0) * .05;
  const chon = (f, chu) => {
    const tk = catOf(f).includes("T"), ho = (lean && HOLD[lean]) || {};
    return san.filter(u => con(u) > 0).sort((a, b) => (chu ? (ho[b] === chu) - (ho[a] === chu) : 0) || (UFRONT.has(b) === tk) - (UFRONT.has(a) === tk) || khoe(b) - khoe(a))[0] || null;
  };
  const dinh = {};
  Object.keys(IH).forEach(k => {
    if (k[0] !== "@") return;
    const i = k.lastIndexOf("|"), u = k.slice(1, i), f = k.slice(i + 1);
    if (cam.has(u)) (dinh[f] = dinh[f] || []).push(u);
  });
  const dat = (f, chu) => {
    const l = dinh[f] || [], i = l.findIndex(u => con(u) > 0);
    const to = i >= 0 ? l.splice(i, 1)[0] : chon(f, chu);
    if (to) cam.get(to).push(f);
    return to;
  };
  const coSan = new Map(san.map(u => [u, []]));
  Object.keys(BUILT).forEach(f => { for (let n = +BUILT[f] || 0; n > 0; n--) { const to = dat(f, ""); if (to) coSan.get(to).push(f); } });
  const to = (them || []).map(x => dat(x.f, x.chu));
  return { cam, coSan, to };
}
function doTamHtml(d) {
  const tong = Object.values(EARLY.c).reduce((s, n) => s + n, 0);
  if (!tong) return "";
  const { ghep, le, xeng, giu } = doTamList(d);
  // Dạng hình: [mảnh]+[mảnh] → [món] → [mặt người cầm]; chữ nằm trong data-tip
  const rows = ghep.map(x =>
    `<div class="gj slam"${tipA(`${x.chu ? "GHÉP NGAY " : "Ghép tạm giữ máu: "}${itTen(x.f)} → ${x.to || (x.rl === "f" ? "tướng hàng đầu" : "tướng sát thương")} · ${x.why}`)}>${cIcon(REC[x.f][0])}+${cIcon(REC[x.f][1])}<span class="ar">→</span>${itIc(x.f)}${x.to ? `<span class="ar">→</span><span class="cai-i${x.chu ? " ho" : ""}">${faceIc(x.to)}${x.chu ? `<i class="cai-h">${faceIc(x.chu)}</i>` : ""}</span>` : ""}<button type="button" class="go2" data-rslam="${x.f}" data-to="${esc(x.to || "")}">✓ Đã ghép</button></div>`
  ).join("");
  const giuRows = (giu || []).slice(0, 6).map(({ c, w }) => {
    const [a, b] = REC[w.f], kia = a === c ? b : a;
    return `<div class="gj keep"${tipA(`GIỮ ${c}, chờ ${kia} để ghép ${w.v} cho ${w.u} (đồ chính của bài đang nghiêng). Đừng lấy mảnh này ghép món giữ máu.`)}>${cIcon(c)}<span class="ar">+</span><i class="ms">${cIcon(kia)}</i><span class="ar">→</span>${itIc(w.f)}${faceIc(w.u)}<b class="giu">✋</b></div>`;
  }).join("");
  const leHtml = le.length ? `<div class="lele"${tipA(`Mảnh rảnh: ${le.map(([c, n]) => c + (n > 1 ? " ×" + n : "")).join(", ")}. Có thêm mảnh ghép được món dùng chung thì ghép để giữ máu.`)}><small>Lẻ</small>${le.map(([c, n]) => `<i>${cIcon(c)}${n > 1 ? `<b>${n}</b>` : ""}</i>`).join("")}</div>` : "";
  return `<div class="rs"><span class="rl"${tipA("Chưa chốt bài: đồ chính của bài đang nghiêng đủ mảnh thì ghép luôn (cầm hộ), mới có 1 mảnh thì GIỮ ✋. Mảnh còn lại ghép món dùng chung để giữ máu." + (xeng ? " Xẻng / Chảo: giữ, chốt bài rồi mới ghép Ấn." : ""))}>Đồ lúc chưa chốt</span><div class="pc" style="flex-direction:column;align-items:stretch;gap:3px">
    ${rows}${giuRows}${leHtml}${rows || giuRows || leHtml ? "" : `<div class="sm">Chưa ghép được gì từ ${tong} mảnh đang có.</div>`}
  </div></div>`;
}

// ----- Màn hình "Chọn Một" ở dưới (lò rèn, tạo tác, đồ ánh sáng, ấn...): chấm điểm từng món cho bài đang chơi -----
// Trang chấm, máy quét (quet.py) chỉ đọc tên các thẻ rồi khoanh thẻ điểm cao nhất "CHỌN → tướng".
// Luật do AI đặt (không lấy từ guide): đồ chuẩn còn thiếu > ánh sáng của đồ chuẩn > tạo tác TFTAcademy hay dùng cho tướng của bài
// > ấn đúng tộc bài > mảnh ghép ra đồ chuẩn > còn lại theo độ hợp chỉ số (AD / AP / tốc đánh / đỡ đòn) với đồ chuẩn của tướng.
function nhomU(u) {
  const w = {};
  (UB[u] || []).forEach(([f]) => {
    const n = ITF[f];
    (n ? ITDB[n][3] : "").split(" ").filter(Boolean).forEach(x => { w[x] = (w[x] || 0) + 1; });
  });
  const mx = Math.max(1, ...Object.values(w));
  Object.keys(w).forEach(k => { w[k] /= mx; });
  return w;
}
function hopU(n, u) {
  const g = (ITDB[n][3] || "").split(" ").filter(Boolean);
  if (!g.length) return 0;
  const w = nhomU(u);
  return g.reduce((s, x) => s + (w[x] || 0), 0) / g.length;
}
function doChonXep() {
  if (sel === "all" || typeof ITDB === "undefined") return {};
  const P = trkPlan();
  const units = [...new Set(P.allWant.map(w => w.u))];
  if (CARRY[sel] && !units.includes(CARRY[sel])) units.unshift(CARRY[sel]);
  const tr = new Set((AB[sel] || {}).tr || []);
  const doNe = new Set((typeof BAI_TC !== "undefined" && BAI_TC[sel] && BAI_TC[sel].doNe) || []);
  const thieu = P.want;                                    // đồ chuẩn còn thiếu, chủ lực trước
  const tot = n => units.map(u => [u, hopU(n, u) + (u === CARRY[sel] ? 0.15 : 0)]).sort((a, b) => b[1] - a[1])[0] || ["", 0];
  const out = {};
  Object.entries(ITDB).forEach(([n, [en, f, loai]]) => {
    let d = 0, u = "", ly = "";
    if (loai === "d") {
      const w = thieu.find(x => x.f === f);
      if (doNe.has(f) && !w) { d = 0.5; ly = "🚫 đồ cần né (bạn chọn)"; }
      else if (w) { d = 10 - Math.min(2, thieu.indexOf(w) * 0.25); u = w.u; ly = "đồ chuẩn còn thiếu"; }
      else { const [bu, s] = tot(n); d = 2 + 3 * s; u = bu; ly = "không phải đồ chuẩn"; }
    } else if (loai === "a") {
      const goc = ITEN[en.replace(/^(Radiant|Prismatic) /, "")];
      const w = goc && P.allWant.find(x => x.f === ITDB[goc][1]);
      if (goc && doNe.has(ITDB[goc][1]) && !w) { d = 1.5; ly = "🚫 đồ cần né (bạn chọn)"; }
      else if (w) { d = 11; u = w.u; ly = "ánh sáng của đồ chuẩn"; }
      else { const [bu, s] = tot(n); d = 5 + 3 * s; u = bu; ly = "đồ ánh sáng"; }
    } else if (loai === "t" || loai === "h") {
      const ua = units.find(x => (UALT[x] || []).includes(n));
      if (ua) { d = 8.5; u = ua; ly = "TFTAcademy hay dùng cho " + ua; }
      else { const [bu, s] = tot(n); d = 3 + 4 * s; u = bu; ly = loai === "t" ? "tạo tác hợp chỉ số" : "đồ hỗ trợ"; }
      if (en === "Gold Collector" && STG <= 4) { d += 1; ly += " · ra vàng"; }
    } else if (loai === "n") {
      const t = en.replace(/ Emblem$/, "");
      if (tr.has(t)) { d = 8; ly = `ấn đúng tộc bài (${t}): gắn cho tướng CHƯA có tộc này`; }
      else { d = 1; ly = "ấn tộc khác bài"; }
    } else if (loai === "m") {
      const w = thieu.find(x => REC[x.f] && REC[x.f].includes(n));
      if (w) {
        const ban = REC[w.f][0] === n ? REC[w.f][1] : REC[w.f][0];
        const co = (EARLY.c[ban] || 0) >= (ban === n ? 1 : 1);
        d = co ? 7.5 : 6; u = w.u; ly = co ? `ghép ngay ${w.v}` : `mảnh của ${w.v}`;
      } else { d = 3; ly = "mảnh lẻ"; }
    } else if (loai === "x") {
      d = { "Masterwork Upgrade": 6, "Lucky Item Chest": 5 }[en] || 3; ly = "đồ dùng 1 lần";
    }
    out[n] = [Math.round(d * 10) / 10, u, ly];
  });
  return out;
}
