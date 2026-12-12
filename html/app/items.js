// ===== Đồ: giữ hay ghép ngay · đồ nhặt được · đưa đồ cho ai · đồ dùng 1 lần · mẹo xếp theo tộc =====
// File này chỉ khai báo hàm (không chạy gì lúc nạp). Nạp SAU tree.js, TRƯỚC drawer.js / tracker.js.

// Công thức của mọi món (39 món trong ITALL) — REC chỉ có món nằm trong đồ chuẩn của các bài
const RECALL = Object.assign(Object.fromEntries(Object.entries(ITALL).map(([f, v]) => [f, [v[1], v[2]]])), REC);
const itTen = f => INM[f] || (ITALL[f] && ITALL[f][0]) || f;
const itImg = f => `<img src="${CDNI("items/" + f)}" alt="" title="${esc(itTen(f))}" ${FBI}>`;
const xCnt = k => (EARLY.x || {})[k] || 0;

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
//  dk = có điều kiện: bài reroll chỉ lên Cấp 7 trở đi khi chủ lực đã đủ 3★.
function capMoc(b) {
  const out = [];
  for (let i = 1; i < ROWS.length; i++) {
    const ms = [...String(rowR(b, i) || "").split(/→|\(/)[0].matchAll(/(\d)-(\d)/g)].map(m => [+m[1], +m[2]]);
    if (ms.length) out.push({ cap: HANG_CAP[i], som: ms[0], muon: ms[ms.length - 1], dk: !!(AB[b] && AB[b].kieu === "reroll" && i >= 4) });
  }
  return out;
}
// Lời khuyên lên cấp theo vòng + cấp quét được. null nếu chưa quét được cả hai.
// Luật "Cấp 7 trở lên chỉ giục khi đã có 50v hoặc máu thấp" là do AI đặt cho rank thấp, không lấy từ guide.
function capLoi() {
  const cap = capHienTai(), v = vongHienTai();
  if (!cap || !v) return null;
  const moc = capMoc(sel), g = vangHienTai(), ten = x => x[0] + "-" + x[1], n = vongThu(v);
  const qua = moc.filter(m => m.cap > cap && vongThu(m.muon) <= n);          // các mốc đã tới mà chưa có cấp đó
  const tre = qua.filter(m => !m.dk).pop() || qua[0];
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
  // Bài reroll ở cấp đổi shop chậm (Cấp 5–6): chỉ đổi shop bằng phần vàng TRÊN 50
  const cham = sel !== "all" && AB[sel] && AB[sel].kieu === "reroll" && (hang === 2 || hang === 3);
  let loi = "", cls = "";
  if (mauThap()) {
    cls = "nguy";
    loi = `Máu còn ${h}: NGUY HIỂM. Dùng vàng để mạnh lên NGAY (đổi shop lên 2★ hoặc lên cấp), ghép hết đồ. Đừng giữ vàng lấy lãi nữa.`;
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
  P.next.forEach(w => {
    if (giu.length >= 3 || w.lv > 1) return;
    const [a, b] = REC[w.f];
    const na = left[a] || 0, nb = left[b] || 0;
    const mot = a === b ? na === 1 : (na > 0) !== (nb > 0);
    if (!mot) return;
    const co = a === b ? a : na > 0 ? a : b, thieu = a === b ? a : na > 0 ? b : a;
    left[co]--;
    giu.push({ co, thieu, w });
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
  const rows = giu.map(g =>
    `<div class="gj keep">${cIcon(g.co)}<b>GIỮ</b><span class="ar">+</span><i class="ms">${cIcon(g.thieu)}</i><span class="ar">→</span>${itImg(g.w.f)}<em>Giữ ${esc(g.co)}, chờ ${esc(g.thieu)} để ghép <b>${esc(g.w.v)}</b> cho ${esc(g.w.u)}</em></div>`
  ).join("");
  const le = thua.length
    ? `<div class="sm" style="margin-top:4px">Mảnh lẻ chưa có việc: ${thua.map(([c, n]) => esc(c) + (n > 1 ? " ×" + n : "")).join(", ")}. Nhặt thêm mảnh ghép được món giữ máu thì ghép luôn, không cần chờ.</div>`
    : "";
  return (rows ? `<h4>Giữ lại (chờ ghép đồ chính)</h4>${rows}` : "") + le;
}

// ----- Đồ hoàn chỉnh nhặt được (rơi từ quái, vòng đi chợ, lõi cho) -----
function gotHtml() {
  const g = EARLY.g || {};
  const thuTu = { T: 0, A: 1, AM: 2, M: 3, TM: 0, "": 4 };
  const ids = Object.keys(ITALL).sort((a, b) => (thuTu[ITALL[a][3]] ?? 4) - (thuTu[ITALL[b][3]] ?? 4) || ITALL[a][0].localeCompare(ITALL[b][0]));
  const n = Object.values(g).reduce((s, x) => s + x, 0);
  return `<details data-dk="got"${TRK.got ? " open" : ""}><summary>+ Thêm đồ nhặt được${n ? ` (đã thêm ${n})` : ""}</summary>
    <div class="sm">Bấm món hoàn chỉnh bạn vừa nhặt (rơi ra, vòng đi chợ, lõi cho). Tool sẽ chỉ nên gắn cho ai.</div>
    <div class="gotg">${ids.map(f => `<button type="button" data-got="${f}" title="${esc(itTen(f))}">${itImg(f)}${g[f] ? `<b>${g[f]}</b>` : ""}</button>`).join("")}</div>
  </details>`;
}

// ----- Đồ đang có → nên gắn cho ai -----
// Món không nằm trong đồ chuẩn của bài (ghép tạm giữ máu, nhặt được): chọn người cầm theo loại đồ
function thuaChoAi(f) {
  const it = ITALL[f];
  const cat = it ? it[3] : "";
  const carry = CARRY[sel];
  const ad = GRP[sel] === "ad";
  if (f === "da_thiefsgloves") return { to: holderByRole("f"), note: "chiếm cả 3 ô đồ → gắn cho tướng phụ đang KHÔNG cầm gì" };
  if (f.startsWith("da_tacticians")) return { to: holderByRole("f"), note: "+1 ô đội hình → gắn cho tướng nào trên bàn cũng được" };
  if (cat.includes("T")) return { to: holderByRole("f"), note: "đồ chống chịu → tướng đỡ đòn chính" };
  const hop = !cat || cat.includes(ad ? "A" : "M");
  if (!hop) return { to: holderByRole("c") === carry ? holderByRole("f") : holderByRole("c"), note: `đồ ${ad ? "phép" : "vật lý"}, bài này đánh ${ad ? "vật lý" : "phép"} → gắn tạm tướng phụ; có Đập đồ thì đập món này`, sai: true };
  return { to: HAVE[carry] ? carry : holder(carry) || holderByRole("c"), note: `hợp chủ lực ${carry}: gắn nếu ${carry} chưa đủ 3 món, đủ rồi thì gắn sát thương phụ` };
}
function doChoAi(P) {
  const out = [], used = {};
  P.allWant.forEach(w => {
    if (!P.doneSet.has(w.u + "|" + w.f)) return;
    used[w.f] = (used[w.f] || 0) + 1;
    const h = HAVE[w.u] ? null : holder(w.u);
    out.push({
      f: w.f, to: HAVE[w.u] ? w.u : h, chuan: true, hoCho: HAVE[w.u] ? "" : w.u,
      note: HAVE[w.u] ? "đồ chuẩn" : h ? `cầm hộ ${w.u}: mua được ${w.u} thì chuyển sang` : `chưa có ${w.u} → gắn tạm tướng ${w.tk ? "hàng đầu" : "sát thương"}`
    });
  });
  Object.keys(BUILT).forEach(f => {
    for (let n = (BUILT[f] || 0) - (used[f] || 0); n > 0; n--) out.push({ f, ...thuaChoAi(f), xoa: ((EARLY.g || {})[f] || 0) > 0 });
  });
  return out;
}
function choAiHtml(P) {
  const l = doChoAi(P);
  if (!l.length) return "";
  return `<h4>Đồ đang có → gắn cho ai</h4>` + l.map(x =>
    `<div class="gj cho${x.sai ? " sai" : ""}">${itImg(x.f)}<b>${esc(itTen(x.f))}</b><span class="ar">→</span>${x.to ? pic(x.to) + `<b>${esc(x.to)}</b>` : "<b>tướng trên bàn</b>"}${x.xoa ? `<button type="button" class="go2" data-gotx="${x.f}" title="Bỏ món này (bấm nhầm)">×</button>` : ""}<em>${esc(x.note)}</em></div>`
  ).join("");
}

// ----- Đồ dùng 1 lần: nhân bản tướng (nhỏ / vừa / lớn), đập đồ, hút đồ -----
function nhanBanAi(cap) {
  const need = new Map();
  N.filter(n => n.b === sel && n.row >= Math.max(STG, 3) && n.row <= 6).forEach(n => n.ch.forEach(c => {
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
function xtraHtml(P) {
  const pills = XTRA.map(([k, ten, en]) => {
    const n = xCnt(k);
    return `<span class="pl${n ? " on" : ""}" style="--k:var(--itink)"><button type="button" data-xt="${k}" data-d="1" title="${esc(en)} — bấm nếu bạn đang có">${esc(ten)}${n ? `<b>${n}</b>` : ""}</button>${n ? `<button type="button" class="mn" data-xt="${k}" data-d="-1" aria-label="Bớt ${esc(ten)}">−</button>` : ""}</span>`;
  }).join("");
  const loi = XTRA.filter(([k]) => xCnt(k)).map(([k, ten, , cap]) => `<div class="xtl"><b>${esc(ten)}:</b> ${xtraLoi(k, cap, P)}</div>`).join("");
  return `<h4>Đồ dùng 1 lần <span style="text-transform:none">(bấm món bạn đang có)</span></h4><div class="xt">${pills}</div>${loi}`;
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
function doTamList(d) {
  const left = { ...EARLY.c };
  const lean = d && d.lean;
  const grp = lean ? GRP[lean] : "";
  const ghep = [];
  FLEX.forEach(([f, rl, g, why]) => {
    if (ghep.length >= 3 || (BUILT[f] || 0) > 0) return;
    if (g !== "all" && g !== grp) return;
    const [a, b] = REC[f];
    const ok = a === b ? (left[a] || 0) >= 2 : (left[a] || 0) >= 1 && (left[b] || 0) >= 1;
    if (!ok) return;
    left[a]--; left[b]--;
    const team = (d && d.team) || [];
    const to = team.find(u => (rl === "f") === UFRONT.has(u)) || team[0] || "";
    ghep.push({ f, rl, to, why });
  });
  const le = Object.entries(left).filter(([c, n]) => n > 0 && c !== "Xẻng" && c !== "Chảo");
  return { ghep, le, xeng: (EARLY.c["Xẻng"] || 0) + (EARLY.c["Chảo"] || 0) };
}
function doTamHtml(d) {
  const tong = Object.values(EARLY.c).reduce((s, n) => s + n, 0);
  if (!tong) return "";
  const { ghep, le, xeng } = doTamList(d);
  const rows = ghep.map(x =>
    `<div class="gj slam">${cIcon(REC[x.f][0])}+${cIcon(REC[x.f][1])}<span class="ar">→</span>${itImg(x.f)}<b>${esc(itTen(x.f))}</b><button type="button" class="go2" data-rslam="${x.f}">Đã ghép</button><em>GHÉP NGAY giữ máu → ${x.to ? `<b>${esc(x.to)}</b>` : x.rl === "f" ? "tướng hàng đầu" : "tướng sát thương"} (${esc(x.why)})</em></div>`
  ).join("");
  return `<div class="rs"><span class="rl">Đồ lúc chưa chốt</span><div class="pc" style="flex-direction:column;align-items:stretch;gap:3px">
    ${rows || `<div class="sm">Chưa ghép được món dùng chung nào từ ${tong} mảnh đang có.</div>`}
    <div class="sm">Chưa chốt bài thì <b>không giữ mảnh chờ đồ chuẩn</b>: có 2 mảnh ghép được món dùng chung là ghép luôn để giữ máu.${le.length ? ` Mảnh lẻ còn lại: ${esc(le.map(([c, n]) => c + (n > 1 ? " ×" + n : "")).join(", "))} → giữ, chờ mảnh tiếp.` : ""}${xeng ? " <b>Xẻng / Chảo: GIỮ</b>, chốt bài rồi mới ghép Ấn." : ""}</div>
  </div></div>`;
}
