// Dữ liệu 6 đội hình săn Top 1 (Patch 19.1c, thứ tự ưu tiên: mk → jh → ky → sm → vn → zc):
// 19.1c: Pentakill + Mordekaiser mạnh lên; Smeech, Vayne, Twisted Fate bị giảm. Đã bỏ Zeri Vi (khó, bị giảm) và Neeko K/DA Reroll (13/12: rank Bạc thấy yếu).
// jh: Jhin Cổ Điển (Jhin's Fourth Movement — Fast 9 · 4 Cổ Điển cả trận · Top 4 60%)
// ky: Kayle Pentakill Rock (Kayle's Stairway to Hell — Fast 9 · 3 Pentakill 3 Rock · Top 4 59.7%)
// 1. sm: Smeech Session (Ionic Spark Jazz Jinx — Fast 9, xả chính ở Cấp 8 · đánh mọi ván!)
// 3. mk: Mordekaiser Pentakill (7 Pentakill 3 Rock — Tiêu chuẩn/Fast 9 · khi mở Pentakill / đồ AP-Cung!)
// 4. vn: Vayne 7 Rock (Devil Horns — Tiêu chuẩn/Fast 9 · khi mở 4 Rock / Lõi Rock!)
// zc: Zac Beach Pop (13/12/2026: gộp Blitz "Zac's Belly Flop" (chính, xả Cấp 8) + "Zac's Cannonball Drop" (bản Taliyah) · TB 4.40)
// Tên trên thẻ shop (máy quét đọc) → tên trong tool
const TEN_GAME={"Renata Glasc":"Renata"};
const tenTool = u => TEN_GAME[u] || u;
const tenGame = u => [u, ...Object.keys(TEN_GAME).filter(g => TEN_GAME[g] === u)];
const COST={Amumu:3,Draven:3,Viego:3,Neeko:1,Lillia:1,Gragas:2,Kayn:1,Sett:1,Ezreal:2,Lux:2,Katarina:1,Renata:2,Nasus:2,Lucian:2,Elise:1,Yunara:1,Annie:2,Jax:2,"K'Sante":3,Ekko:3,Malzahar:3,Tibbers:3,Briar:3,Bard:3,Evelynn:3,Seraphine:2,Ahri:4,Garen:4,Leona:4,Yone:4,Alune:4,Jhin:4,Mel:4,Thresh:4,Jinx:4,Shyvana:4,Aurora:4,Yuumi:4,Braum:3,Galio:3,Senna:3,"Kai'Sa":3,Ziggs:1,Samira:2,Tristana:2,"Dr. Mundo":5,Nidalee:5,Aphelios:5,Gwen:5,"Miss Fortune":5,Zeri:5,Vi:5,"Nunu & Willump":5,Vladimir:5,Akali:5,Smeech:7,Rakan:7,"Baron Nashor":7,Rell:5,"Twisted Fate":5,Kayle:4,Yorick:4,Swain:3,Camille:2,Olaf:1,Gnar:1,Karthus:2,Mordekaiser:5,Locke:4,Ashe:2,Lulu:2,Syndra:3,Janna:5,Varus:1,Kennen:1,Renekton:2,Taric:1,Zoe:1,Zac:4,Graves:4,Taliyah:5,Xayah:4,Wukong:4,"Lee Sin":5,Vayne:4,Pyke:5,Illaoi:2,Qiyana:2,Yasuo:4};
const KC={1:"#8a94a6",2:"#2fb36a",3:"#2f8fe0",4:"#a04be0",5:"#e0a21f",7:"#e0442f"};
const BR={
 mk:["Mordekaiser Pentakill","#dc2626","7 Pentakill · Xả ở Cấp 8 · 19.1c: MẠNH LÊN ⬆","★ Mở 3 Pentakill / Lõi Cuồng Phong Tích Tụ · Nhạc Hội Pentakill · đồ Gậy·Cung·Đai"],
 jh:["Jhin Cổ Điển (Fast 9)","#0d9488","Fast 9 · 4 Cổ Điển cả trận · Top 4 60%","★ Mở Katarina · Nasus · Renata · Samira (4 Cổ Điển) / Lõi Lưu Danh Nhà Hát · Khiên Đơn Đấu · May Mắn Nhân Bốn · đồ Kiếm B.F."],
 ky:["Kayle Pentakill Rock (Fast 9)","#e11d48","Fast 9 · 3 Pentakill 3 Rock · Top 4 59.7%","★ Mở Karthus · Olaf · Gnar KHÔNG có lõi Pentakill (có lõi → Morde) / Lõi Lò Rèn Thần Thoại · đồ Gậy·Cung"],
 sm:["Smeech Session (Jazz Jinx)","#7c3aed","Fast 9 · Xả ở Cấp 8 · 19.1c: Smeech bị giảm sức mạnh","★ Mở 3 Ionic Spark / Lõi Tận Hưởng Nào · Song Sát Tốc Hành · đồ Cung·Đai·Nước Mắt"],
 vn:["Vayne 7 Rock (Devil Horns)","#d97706","7 Rock · Tiêu chuẩn · 19.1c: Vayne bị giảm nhẹ","★ Mở 4 Rock sớm (Olaf·Varus·Camille·Swain) / Lõi Rock Xuyên Màn Đêm · Tử Thần · Vòng Tròn Rock"],
 zc:["Zac Beach Pop (Cấp 8)","#0284c7","7 Beach Pop · Xả ở Cấp 8 · TB 4.40","★ Mở Taric · Zoe · Renekton · Ashe (Beach Pop) / Lõi Cứu Hộ Sẵn Sàng · Vòng Tròn Beach Pop · Lò Rèn Thần Thoại · đồ Đai·Kiếm B.F."]
};
const WTP={
 sm:{
  augs:["Dig on This","Speedy Double Kill","Epic Rolldown","Good FOURtune","Bronze For Life","Bronze For Life II","Jazz Crown","Jazz Circlet","Slayer Crown","Slayer Circlet"],
  augTxt:"Tận Hưởng Nào · Song Sát Tốc Hành · May Mắn Nhân Bốn · Tất Tay Bậc Đồng",
  units:["Elise","Yunara","Annie","Lucian","Galio"],
  minU:3,
  unitTxt:"3 Ionic Spark (Elise · Yunara · Annie) + Lucian/Galio",
  items:["Cung Gỗ","Đai Khổng Lồ","Nước Mắt"],
  itemTxt:"Cung Gỗ · Đai Khổng Lồ · Nước Mắt (Cuồng Đao trước!)",
  needAug:false,
  note:"Bài dự phòng khi không ra lõi đặc thù của các bài kia."
 },
 mk:{
  augs:["Gathering Storm","Pentakill Prismatic Tour","Pentakill Prismatic Tour+","Pentakill Crown","Pentakill Circlet"],
  augTxt:"Cuồng Phong Tích Tụ · Nhạc Hội Muôn Màu Pentakill · Vương Miện Pentakill",
  units:["Olaf","Gnar","Karthus","Viego"],
  minU:3,
  unitTxt:"3 Pentakill (Olaf · Gnar · Karthus) + Viego",
  items:["Gậy Quá Khổ","Cung Gỗ","Đai Khổng Lồ"],
  itemTxt:"Gậy Quá Khổ · Cung Gỗ · Đai Khổng Lồ (Cuồng Đao + Warmog)",
  needAug:false,
  note:"Mở Olaf + Gnar + Karthus VÀ có lõi Pentakill → chốt Morde (không có lõi → Kayle)."
 },
 vn:{
  augs:["Rock All Nite","Deathbringer","Rock Circlet","Rock Crown"],
  augTxt:"Rock Xuyên Màn Đêm · Tử Thần · Vòng Tròn / Vương Miện Rock",
  units:["Olaf","Varus","Camille","Swain"],
  minU:3,
  unitTxt:"4 Rock ở Cấp 4 (Olaf · Varus · Camille · Swain)",
  items:["Cung Gỗ","Kiếm B.F.","Áo Choàng Bạc","Đai Khổng Lồ"],
  itemTxt:"Cung Gỗ · Kiếm B.F. · Áo Choàng Bạc · Đai (Cuồng Đao + Vô Cực + Thịnh Nộ)",
  needAug:false,
  note:"Cực mạnh khi có 4 Rock từ sớm hoặc ra Lõi Rock ở 2-1!"
 },
 jh:{
  augs:["Immortalized in Theater","Solo Plate","Good FOURtune","Classical Circlet","Classical Crown"],
  augTxt:"Lưu Danh Nhà Hát · Khiên Đơn Đấu · Vòng Tròn Cổ Điển (không bắt buộc lõi)",
  units:["Katarina","Nasus","Renata","Samira"],
  minU:3,
  unitTxt:"4 Cổ Điển (Katarina · Nasus · Renata · Samira) — đặt đủ 4 từ đầu",
  items:["Kiếm B.F.","Găng Đấu Tập","Nước Mắt"],
  itemTxt:"Kiếm B.F. · Găng Đấu Tập (Kiếm Tử Thần + Vô Cực cho Jhin)",
  needAug:false,
  note:"Không cần lõi. Mạnh khi mở được 3–4 Cổ Điển ở vòng 2 + có Kiếm B.F."
 },
 ky:{
  augs:["Portable Forge"],
  augTxt:"Lò Rèn Thần Thoại (không bắt buộc lõi)",
  units:["Karthus","Olaf","Gnar","Bard"],
  minU:3,
  unitTxt:"3 Pentakill (Karthus · Olaf · Gnar) + Bard — giữ tới Cấp 7 để mở Kayle",
  items:["Gậy Quá Khổ","Cung Gỗ","Đai Khổng Lồ"],
  itemTxt:"Gậy Quá Khổ · Cung Gỗ (Cuồng Đao cho Kayle) · Đai Khổng Lồ",
  needAug:false,
  note:"Mở bài GIỐNG Morde. Ra lõi Pentakill → chốt Morde; KHÔNG có lõi → chốt Kayle."
 },
 zc:{
  augs:["Lifeguard on Duty","Beach Pop Circlet","Beach Pop Crown","Portable Forge","U.R.F"],
  augTxt:"Cứu Hộ Sẵn Sàng · Vòng Tròn / Vương Miện Beach Pop · Lò Rèn Thần Thoại (không bắt buộc lõi)",
  units:["Taric","Zoe","Renekton","Ashe"],
  minU:3,
  unitTxt:"3–4 Beach Pop (Taric · Zoe · Renekton · Ashe)",
  items:["Đai Khổng Lồ","Kiếm B.F.","Giáp Lưới","Nước Mắt"],
  itemTxt:"Đai Khổng Lồ · Giáp Lưới · Nước Mắt (đồ Zac) · Kiếm B.F. (đồ Renekton)",
  needAug:false,
  note:"Không cần lõi. Mạnh khi mở 3–4 Beach Pop sớm + có Đai / Kiếm B.F. Bài tiêu chuẩn: xả tiền ở Cấp 8."
 }
};
const POS={
 sm:{
  f:["Galio (ô 2)","Annie (ô 3)","Braum (ô 4)","Shyvana (ô 5)"],
  b:["Yuumi (góc trái)","Lucian (ô 3)","Mel (ô 5)","Smeech (ô 6)","Jinx (góc phải)"],
  tip:"Hàng 1: Galio · Annie · Braum · Shyvana. Hàng 4: Yuumi góc trái, Lucian giữa, cụm phải Mel · Smeech · Jinx!"
 },
 mk:{
  f:["Viego (ô 2)","Olaf (ô 3)","Yorick (ô 4)","Swain (ô 5)","Mordekaiser (hàng 2 trái)"],
  b:["Locke (hàng 3 trái)","Kayle (góc trái)","Karthus (ô 2)","Gnar (ô 3)"],
  tip:"Hàng 1: Viego · Olaf · Yorick · Swain. Hàng 2 trái: Mordekaiser (kéo 4 địch + đập AOE). Hàng 3: Locke. Hàng 4 cụm trái: Kayle · Karthus · Gnar!"
 },
 vn:{
  f:["Camille (ô 2)","Olaf (ô 3)","Shyvana/Vi (ô 4)","Swain (ô 5)","Pyke (hàng 2 trái)"],
  b:["Locke (hàng 3 giữa)","Vayne (góc trái)","Twisted Fate (sát cạnh Vayne!)","Varus (góc phải)"],
  tip:"MẸO QUAN TRỌNG: Luôn đặt Twisted Fate NGAY SÁT CẠNH Vayne để Tango buff +15% Tốc đánh cho Vayne! Hàng 1: Camille · Olaf · Shyvana · Swain; Hàng 2 trái: Pyke."
 },
 jh:{
  f:["Thresh (ĐỨNG MỘT MÌNH hàng 1)"],
  b:["K'Sante · Nasus · Vladimir · Galio (hàng 3)","Jhin (góc trái hàng cuối)","Mel · Lucian (hàng cuối)","Smeech (hàng cuối phải)"],
  tip:"Hàng 1 CHỈ có Thresh (2 hàng đầu chỉ 1 tướng mới mở Vladimir ở Cấp 8). Hàng 3: K'Sante · Nasus · Vladimir · Galio. Hàng cuối: Jhin góc trái, Mel, Lucian, Smeech bên phải."
 },
 ky:{
  f:["Olaf (ô 2)","Galio (ô 3)","Swain (ô 4)","Camille / Locke (ô 5)","Yorick (ô 6)","Smeech (hàng 2 phải)"],
  b:["Bard (góc trái hàng cuối)","Mel (cạnh Bard)","Kayle (góc phải hàng cuối)"],
  tip:"Hàng 1: Olaf · Galio · Swain · Camille · Yorick. Smeech hàng 2 bên phải. Hàng cuối: Bard + Mel góc trái, Kayle góc phải."
 },
 zc:{
  f:["Swain · Zac (hàng 1)","Renekton · Taric (hàng 2)"],
  b:["Zoe (góc trái hàng 3) · Graves (giữa hàng 3)","Ashe · Syndra (góc trái hàng cuối)"],
  tip:"Hàng 1: Swain + Zac. Hàng 2: Renekton, Taric. Hàng 3: Zoe góc trái, Graves ở giữa. Hàng cuối: Ashe, Syndra góc trái. Nhạc cụ Beach Pop đặt KỀ Zac (Cấp 9: kề cả Taliyah)."
 }
};
const SHORT_NM={"Dr. Mundo":"Mundo","Nunu & Willump":"Nunu","Twisted Fate":"TF",Mordekaiser:"Morde"};
const SUMMON={
 Aatrox:{img:"tft16_aatrox",col:"#ec4899",badge:"Rock",tip:"Thần Tượng Hỏa Ngục (Aatrox · triệu hồi từ 3+ Rock, KHÔNG tốn ô đội hình): đặt Hàng 2, ngay sau tướng đỡ đòn chính để sống lâu. Mất Rock xuống dưới 3 là mất Aatrox."}
};
const HEX={
 sm:{
  0:{u:[[0,2,"Elise"],[0,3,"Sett"],[3,0,"Yunara"]],tip:"Đầu trận đặt Elise + Sett hàng 1 chắn đòn, Yunara góc trái cầm đồ Jinx."},
  1:{u:[[0,2,"Elise"],[0,3,"Sett"],[0,4,"Annie"],[3,0,"Yunara"]],tip:"3 Ionic Spark (Elise · Annie · Yunara) + 2 Hát Chính · Ghép Cuồng Đao đầu tiên cho Yunara!"},
  2:{u:[[0,2,"Annie"],[0,3,"Elise"],[0,4,"Sett"],[3,0,"Yunara"],[3,1,"Ziggs"]],tip:"Hàng 1: Annie · Elise · Sett · Hàng 4 trái: Yunara + Ziggs. Không roll, tích đủ 50v!"},
  3:{u:[[0,2,"Annie"],[0,3,"Galio"],[0,4,"Elise"],[3,0,"Yunara"],[3,1,"Ziggs"],[3,2,"Lucian"]],tip:"Bật 2 Jazz (Galio + Lucian) + 3 Ionic Spark! Lắp đủ 3 món lên Yunara (hoặc Elise) để lên 7 mở Jinx!"},
  4:{u:[[0,1,"Galio"],[0,2,"Annie"],[0,3,"Braum"],[0,4,"Elise"],[3,0,"Jinx"],[3,1,"Yuumi"],[3,2,"Lucian"]],tip:"Lên 7 tự mở Jinx! Bán Yunara chuyển đồ sang Jinx; Braum + Yuumi bật 2 Illbeats giữ máu!"},
  5:{u:[[0,1,"Galio"],[0,2,"Annie"],[0,3,"Braum"],[0,4,"Shyvana"],[3,0,"Yuumi"],[3,2,"Lucian"],[3,4,"Mel"],[3,6,"Jinx"]],tip:"MỐC XẢ TIỀN (~48v)! Roll Jinx 2★ + Shyvana 2★ (chưa có Shyvana giữ Elise). 8 con này đã SÁNG SẴN 9/9 hệ mở Smeech!"},
  6:{u:[[0,1,"Galio"],[0,2,"Annie"],[0,3,"Braum"],[0,4,"Shyvana"],[3,0,"Yuumi"],[3,2,"Lucian"],[3,4,"Mel"],[3,5,"Smeech / Rell"],[3,6,"Jinx"]],tip:"Lên 9 TỰ MỞ Smeech 7v ngay (bật 3 Jazz)! Đặt Smeech ô 6 cạnh Jinx, đồ Đấu sĩ (Huyết Kiếm + Sterak + Quyền Năng)!"},
  7:{u:[[0,1,"Galio"],[0,2,"Annie"],[0,3,"Braum"],[0,4,"Shyvana"],[3,0,"Yuumi"],[3,1,"Yone / Rell / Rakan"],[3,2,"Lucian"],[3,4,"Mel"],[3,5,"Smeech"],[3,6,"Jinx"]],tip:"Cấp 10 (Hạng TB 1.90!): kẹp Yone (2 Đồ Tể + Heartsteel = 11 hệ cho 3 Jazz!) hoặc Rakan (1.80) / Rell (2 R&B)!"}
 },
 mk:{
  0:{u:[[0,2,"Olaf"],[3,0,"Karthus"],[3,1,"Gnar"]],tip:"Mở 3 Pentakill (Olaf · Karthus · Gnar)! Ưu tiên gom cặp Olaf, Gnar, Karthus lên 2★ để mở Mordekaiser sớm!"},
  1:{u:[[0,2,"Annie / Taric"],[0,3,"Olaf"],[3,0,"Karthus"],[3,1,"Gnar"]],tip:"3 Pentakill + 2 Dũng Sĩ (Annie/Taric + Olaf) · Annie cầm hộ đồ Tank cho Yorick!"},
  2:{u:[[0,2,"Olaf"],[0,3,"Annie / Yorick"],[1,1,"Viego"],[3,0,"Karthus"],[3,1,"Gnar"]],tip:"4 Pentakill (Olaf · Gnar · Karthus · Viego) đã đủ sẵn điều kiện mở Kayle ở Cấp 7! Giữ vàng 50v."},
  3:{u:[[0,2,"Olaf"],[0,3,"Yorick / Annie"],[0,4,"Swain / Camille"],[1,1,"Viego"],[3,0,"Gnar"],[3,1,"Karthus"]],tip:"Lên 6 thay Annie = Swain (2 Pháp Sư) + kẹp Camille (3 Rock + 2 Đồ Tể) hoặc Yorick nếu ra sớm!"},
  4:{u:[[0,1,"Viego"],[0,2,"Olaf"],[0,3,"Yorick"],[1,1,"Mordekaiser / Swain"],[3,0,"Kayle"],[3,1,"Karthus"],[3,2,"Gnar"]],tip:"Lên 7 TỰ MỞ Kayle 4v! Lên 2★ Olaf + Karthus + Gnar (6★) + Viego/Kayle/Yorick (3★) = 9★ TỰ MỞ MORDEKAISER ngay ở 7!"},
  5:{u:[[0,1,"Viego"],[0,2,"Locke / Swain"],[0,3,"Yorick"],[0,4,"Olaf"],[2,0,"Mordekaiser"],[3,0,"Kayle"],[3,1,"Karthus"],[3,2,"Gnar"]],tip:"MỐC XẢ TIỀN (~42v)! Roll Kayle 2★ + Yorick 2★ xong tích lên 9! Đặt Mordekaiser hàng 2–3 trái, Kayle góc trái!"},
  6:{u:[[0,1,"Viego"],[0,2,"Olaf"],[0,3,"Yorick"],[0,4,"Swain / Vayne"],[1,0,"Mordekaiser"],[1,3,"Aatrox"],[2,1,"Locke"],[3,0,"Kayle"],[3,1,"Karthus"],[3,2,"Gnar"]],tip:"7 Pentakill + 3 Rock + 2 Tốc Kích (TB 2.87)! Aatrox (3 Rock) lùi Hàng 2 sau Yorick · Roll Mordekaiser 2★! Có thể thay Swain = Vayne (2 Xạ Thuật Sư)."},
  7:{u:[[0,1,"Viego"],[0,2,"Olaf"],[0,3,"Yorick"],[0,4,"Swain"],[0,6,"Nunu & Willump / Zeri / Rell"],[1,0,"Mordekaiser"],[1,3,"Aatrox"],[2,1,"Locke"],[3,0,"Kayle"],[3,1,"Karthus"],[3,2,"Gnar"]],tip:"Cấp 10 (TB 2.03!): kẹp Nunu (2.03) hoặc Zeri (2.15 · bật 3 Tốc Kích với Kayle + Locke!) hoặc Rell! Aatrox (3 Rock) lùi Hàng 2 sau Yorick."}
 },
 vn:{
  0:{u:[[0,1,"Camille"],[0,3,"Olaf"],[1,2,"Aatrox"],[3,0,"Varus"]],tip:"Mở 3 Rock (Camille · Olaf · Varus) gọi sẵn Aatrox (Thần Tượng) ở Hàng 2! Gom cặp Olaf · Varus · Camille lên 2★ để mở Vayne ở Cấp 7!"},
  1:{u:[[0,1,"Camille"],[0,2,"Olaf"],[0,3,"Swain / Taric"],[1,2,"Aatrox"],[3,0,"Varus"]],tip:"4 Rock ở Cấp 4 (Aatrox tự hồi máu 10% ST · đặt Hàng 2 sau Olaf/Swain!) · Chưa có Swain dùng tạm Taric hoặc Kayn!"},
  2:{u:[[0,1,"Camille"],[0,2,"Swain"],[0,3,"Olaf"],[0,4,"Annie"],[1,2,"Aatrox"],[3,0,"Varus"]],tip:"Cấp 5 ở 3-1 thêm Annie (2 Dũng Sĩ + 2 Pháp Sư) · Swain giữa Hàng 1, Aatrox lùi Hàng 2 ngay sau! Không roll, gom 2★ Olaf · Varus · Camille."},
  3:{u:[[0,1,"Camille"],[0,2,"Olaf"],[0,3,"Swain"],[1,1,"Viego"],[1,3,"Aatrox"],[3,0,"Varus"],[3,1,"Karthus"]],tip:"Cấp 6 ở 3-2 thay Annie = Viego + Karthus (3 Pentakill + 2 Đồ Tể) · Aatrox lùi Hàng 2 sau Swain. Tích vàng chuẩn bị mốc 85v mở Pyke!"},
  4:{u:[[0,1,"Camille"],[0,2,"Olaf"],[0,3,"Swain"],[1,0,"Pyke / Gnar"],[1,1,"Locke"],[1,3,"Aatrox"],[3,0,"Vayne"],[3,1,"Varus"]],tip:"Cấp 7 ở 3-6: TỰ MỞ Vayne (5★ Rock)! Tích đủ 85v kết thúc 1 vòng mở Pyke → đủ 7 Rock! Swain giữa Hàng 1, Aatrox lùi Hàng 2 sống lâu bắn tia 7 Rock!"},
  5:{u:[[0,1,"Camille"],[0,2,"Olaf"],[0,3,"Swain"],[1,0,"Pyke"],[1,1,"Locke"],[1,3,"Aatrox"],[3,0,"Vayne"],[3,1,"Twisted Fate / Shyvana"],[3,6,"Varus"]],tip:"Swain đứng GIỮA Hàng 1 ăn Thú Tượng · Đặt Aatrox (Thần Tượng) ở HÀNG 2 sau Swain để sống lâu bắn tia 7 Rock! Xếp Locke Hàng 2 CÙNG PHÍA carry địch · TF SÁT CẠNH Vayne!"},
  6:{u:[[0,1,"Camille"],[0,2,"Olaf"],[0,3,"Swain"],[0,4,"Shyvana / Nunu & Willump"],[1,0,"Pyke"],[1,2,"Locke"],[1,3,"Aatrox"],[3,0,"Vayne"],[3,1,"Twisted Fate"],[3,6,"Varus"]],tip:"Swain giữa Hàng 1 · Aatrox (Thần Tượng) lùi HÀNG 2 sau Swain để sống lâu kích tia 7 Rock mỗi 3s! Locke Hàng 2 cùng phía carry địch · TF SÁT CẠNH Vayne!"},
  7:{u:[[0,1,"Camille"],[0,2,"Olaf"],[0,3,"Swain"],[0,4,"Vi / Shyvana"],[0,5,"Nunu & Willump"],[1,0,"Pyke"],[1,2,"Locke"],[1,3,"Aatrox"],[3,0,"Vayne"],[3,1,"Twisted Fate"],[3,6,"Varus"]],tip:"Cấp 10 (TB 1.89!): Swain giữa Hàng 1, Aatrox lùi Hàng 2 sau Swain sống lâu bắn tia 7 Rock · Locke Hàng 2 cùng phía carry địch · TF cạnh Vayne!"}
 },
 jh:{
  0:{u:[[0,2,"Nasus"],[1,2,"Katarina"],[3,0,"Renata"]],tip:"Mở 4 Cổ Điển (Katarina · Nasus · Renata · Samira)! Đặt đủ 4 Cổ Điển ngay từ đầu để tích giây Mê Hoặc mở Thresh."},
  1:{u:[[0,2,"Katarina"],[0,3,"Nasus"],[0,4,"Kennen / K'Sante"],[3,1,"Renata"]],tip:"Cấp 4 ở 2-1: Katarina cầm 2 đồ (của Jhin) để MỞ SAMIRA. Không roll."},
  2:{u:[[0,2,"Nasus"],[0,3,"K'Sante"],[1,2,"Katarina"],[3,0,"Renata"],[3,1,"Samira"]],tip:"Cấp 5 ở 2-5: đủ 4 Cổ Điển + K'Sante (2 Vệ Sĩ với Nasus). Samira cầm đồ Jhin."},
  3:{u:[[0,2,"K'Sante"],[0,3,"Nasus"],[0,4,"Galio / Lucian"],[1,2,"Katarina"],[3,0,"Samira"],[3,1,"Renata"]],tip:"Cấp 6 ở 3-2: thêm Lucian (hoặc Galio). Giữ vàng cho Fast 9."},
  4:{u:[[0,2,"K'Sante"],[0,3,"Nasus"],[0,4,"Thresh"],[0,5,"Galio"],[3,1,"Jhin"],[3,2,"Renata"],[3,3,"Lucian"]],tip:"Cấp 7 ở 3-6: Thresh thay Katarina, JHIN thay Samira và lấy đồ của Samira!"},
  5:{u:[[0,3,"Thresh"],[2,1,"K'Sante"],[2,2,"Nasus"],[2,3,"Vladimir"],[2,4,"Galio"],[3,0,"Jhin"],[3,1,"Mel"],[3,6,"Lucian"]],tip:"Cấp 8 ở 4-2: CHỈ Thresh ở 2 hàng đầu → mở Vladimir (thay Renata). Roll Jhin 2★ + Thresh 2★ rồi giữ tiền lên 9."},
  6:{u:[[0,3,"Thresh"],[2,1,"K'Sante"],[2,2,"Nasus"],[2,3,"Vladimir"],[2,4,"Galio"],[3,0,"Jhin"],[3,1,"Mel"],[3,2,"Lucian"],[3,5,"Smeech / Senna"]],tip:"Cấp 9 (TB 2.12!): Smeech tự mở (9 hệ). Chưa có thì Senna / Xayah (2 Hitmaker với Lucian)."},
  7:{u:[[0,3,"Thresh"],[2,1,"K'Sante"],[2,2,"Nasus"],[2,3,"Vladimir"],[2,4,"Galio"],[2,5,"Rell"],[3,0,"Jhin"],[3,1,"Mel"],[3,2,"Lucian"],[3,5,"Smeech"]],tip:"Cấp 10 (TB 1.67!): thêm Rell (hoặc Rakan)."}
 },
 ky:{
  0:{u:[[0,2,"Olaf"],[3,0,"Karthus"],[3,1,"Gnar"]],tip:"Mở 3 Pentakill (Karthus · Olaf · Gnar)! GIỮ cả 3 tới Cấp 7 để mở Kayle."},
  1:{u:[[0,2,"Annie / Taric"],[0,3,"Olaf"],[3,0,"Karthus"],[3,1,"Gnar"]],tip:"Cấp 4 ở 2-1: thêm Annie / Taric (2 Dũng Sĩ với Olaf). KHÔNG roll."},
  2:{u:[[0,3,"Camille"],[0,4,"Olaf"],[1,3,"Aatrox"],[3,0,"Karthus"],[3,1,"Gnar"],[3,6,"Varus"]],tip:"Cấp 5 ở 2-5: Varus + Camille vào (3 Rock với Olaf → có Aatrox triệu hồi, đặt Hàng 2 sau Camille / Olaf), bỏ Annie/Taric. KHÔNG roll."},
  3:{u:[[0,2,"Olaf"],[0,3,"Camille"],[0,4,"Varus / Galio"],[1,3,"Aatrox"],[3,0,"Karthus"],[3,1,"Gnar"],[3,6,"Bard"]],tip:"Cấp 6 ở 3-2: thêm Bard (Pentakill/Tốc Kích thứ 4 → chắc mở Kayle ở 7). KHÔNG roll."},
  4:{u:[[0,1,"Olaf"],[0,2,"Galio"],[0,3,"Swain"],[0,4,"Camille"],[1,3,"Aatrox"],[3,0,"Bard"],[3,1,"Karthus"],[3,6,"Kayle"]],tip:"Cấp 7 ở 3-5: Kayle TỰ MỞ, thay Gnar. Thêm Galio + Swain, bỏ Varus."},
  5:{u:[[0,1,"Olaf"],[0,2,"Galio"],[0,3,"Swain"],[0,4,"Camille / Locke"],[0,5,"Yorick"],[1,3,"Aatrox"],[3,0,"Bard"],[3,1,"Mel"],[3,6,"Kayle"]],tip:"Cấp 8 ở 4-2: thêm Yorick + Mel, bỏ Karthus. Roll Kayle · Yorick · Mel lên 2★!"},
  6:{u:[[0,1,"Olaf"],[0,2,"Galio"],[0,3,"Swain"],[0,4,"Camille / Locke"],[0,5,"Yorick"],[1,6,"Smeech / Viego"],[1,3,"Aatrox"],[3,0,"Bard"],[3,1,"Mel"],[3,6,"Kayle"]],tip:"Cấp 9 (TB 2.58!): Viego (2 Đồ Tể với Camille) → đủ 9 hệ mở Smeech, rồi Smeech thay Viego."},
  7:{u:[[0,1,"Olaf"],[0,2,"Galio"],[0,3,"Swain"],[0,4,"Camille / Locke"],[0,5,"Yorick"],[0,6,"Rell / Yone"],[1,6,"Smeech"],[1,3,"Aatrox"],[3,0,"Bard"],[3,1,"Mel"],[3,6,"Kayle"]],tip:"Cấp 10 (TB 1.95!): thêm Rell (2 R&B với Mel) hoặc Yone."}
 },
 zc:{
  0:{u:[[0,3,"Taric"],[1,1,"Renekton"],[3,0,"Zoe"]],tip:"Mở Taric · Zoe · Renekton (3 Beach Pop)! 2 đồ đầu tiên cho Renekton để MỞ ASHE."},
  1:{u:[[0,3,"Taric"],[1,1,"Renekton"],[3,0,"Ashe"],[3,1,"Zoe"]],tip:"Cấp 4 ở 2-1: Renekton cầm 2 đồ → mở Ashe (4 Beach Pop). Chưa có Ashe: Illaoi (2 Hát Chính với Renekton). Gần như không roll."},
  2:{u:[[0,3,"Taric"],[1,1,"Renekton"],[2,0,"Ashe"],[3,0,"Zoe"],[3,1,"Syndra"]],tip:"Cấp 5 ở 2-5: Syndra → 5 Beach Pop (thêm nhạc cụ thứ 2). Gần như không roll."},
  3:{u:[[0,2,"Swain"],[0,3,"Taric"],[1,1,"Renekton"],[2,0,"Syndra"],[3,0,"Ashe"],[3,1,"Zoe"]],tip:"Cấp 6 ở 3-2: Swain (2 Hát Chính + 2 Pháp Sư). Roll một phần tìm Syndra 2★ + Ashe 2★."},
  4:{u:[[0,2,"Taric"],[0,3,"Zac"],[0,4,"Swain"],[1,1,"Renekton"],[2,0,"Ashe"],[3,0,"Zoe"],[3,1,"Syndra"]],tip:"Cấp 7 ở 3-5: 5 tướng Beach Pop / Dũng Sĩ khác nhau MỞ ZAC → roll ít tìm Zac. Nhạc cụ kề Zac."},
  5:{u:[[0,2,"Swain"],[0,3,"Zac"],[1,1,"Renekton"],[1,3,"Taric"],[2,0,"Zoe"],[2,2,"Graves"],[3,0,"Ashe"],[3,1,"Syndra"]],tip:"Cấp 8 ở 4-2: Graves = Beach Pop thứ 7. XẢ TIỀN roll Zac 2★ + Graves 2★, dư thì Renekton 3★ + Ashe 3★."},
  6:{u:[[0,2,"Swain"],[0,3,"Zac"],[1,1,"Renekton"],[1,3,"Taric"],[2,0,"Zoe"],[2,2,"Graves"],[3,0,"Taliyah"],[3,1,"Ashe"],[3,2,"Syndra"]],tip:"Cấp 9: thêm Taliyah (mở khóa trước) ở góc sau, nhạc cụ kề Taliyah. Taliyah bắt đầu với 0 năng lượng."},
  7:{u:[[0,2,"Swain"],[0,3,"Zac"],[0,4,"Nunu & Willump"],[1,1,"Renekton"],[1,3,"Taric"],[2,0,"Zoe"],[2,2,"Graves"],[3,0,"Taliyah"],[3,1,"Ashe"],[3,2,"Syndra"]],tip:"Cấp 10: thêm 1 tướng 5v (Nunu & Willump có trong 2 bàn Cấp 10 tốt nhất của guide)."}
 }
};
const NOW_TIPS={
 sm:[
  ["KHÔNG roll · Mua Elise, Yunara, Annie, Sett, Ziggs","Ghép Cuồng Đao Guinsoo ĐẦU TIÊN cho Yunara (hộ Jinx)","Lõi 2-1: Tận Hưởng Nào / Song Sát Tốc Hành / Lõi Kinh Tế!"],
  ["Lên Cấp 4 ở 2-1 · KHÔNG roll · 3 Ionic Spark giữ máu","Yunara cầm đồ Jinx (Cuồng Đao + Vô Cực + Cung Xanh)","Elise cầm đồ Tank cho Shyvana (Thú Tượng + Giáp Tâm Linh + Warmog)"],
  ["Lên Cấp 5 ở 2-5 · KHÔNG roll · Tích đủ 50 vàng","Giữ Annie, Lucian, Galio (dùng suốt cả trận!)","Chưa có Sett có thể đặt Galio luôn"],
  ["Lên Cấp 6 ở 3-2 · Bật 2 Jazz (Galio + Lucian) + 3 Ionic Spark","Roll tối đa 1 lượt (2v) · Giữ 50v · Tra Lõi 3-2","Đeo đủ 3 món hoàn chỉnh lên Yunara (hoặc Elise) để lên 7 MỞ JINX!"],
  ["Lên Cấp 7 ở 3-5 · Roll nhẹ (~8v) mua Jinx 4v (vừa mở khóa!)","Bán Yunara chuyển 3 đồ sang Jinx · Kẹp Braum + Yuumi (2 Illbeats)","KHÔNG xả cháy túi ở 7 — giữ tiền lên 8 ở 4-2!"],
  ["XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~48v)!","Roll Jinx 2★ + Shyvana 2★ (kẹp Mel) → DỪNG ROLL tích lên 9!","Đủ 8 con (Annie·Braum·Galio·Shyvana·Jinx·Lucian·Yuumi·Mel) = SÁNG SẴN 9/9 HỆ!"],
  ["Lên Cấp 9 (5-1/5-2) → TỰ MỞ SMEECH 7v NGAY LẬP TỨC!","Mua Smeech bật 3 Jazz (Hạng TB 2.58!) · Đồ Smeech: Huyết Kiếm + Sterak + Quyền Năng","Chưa ra Smeech dùng tạm Rell (2 R&B với Mel)"],
  ["Lên Cấp 10 kẹp Yone (2 Đồ Tể + Heartsteel = 11 hệ!)","Hoặc Rakan (1.80) / Rell (2.09 · 2 R&B) / Dr. Mundo / Bard","Nâng Smeech 2★ là gần như chắc Top 1!"]
 ],
 mk:[
  ["Mua 3 Pentakill (Olaf, Gnar, Karthus) + Annie / Taric","Gom sẵn cặp Olaf · Gnar · Karthus lên 2★ (để đạt 9★ mở Mordekaiser!)","Đi chợ ưu tiên nhặt Gậy Quá Khổ, Cung Gỗ (Cuồng Đao) & Đai Khổng Lồ!"],
  ["Lên Cấp 4 ở 2-1 · 3 Pentakill + 2 Dũng Sĩ (Annie/Taric)","Annie cầm hộ đồ Tank cho Yorick (Thú Tượng + Giáp Tâm Linh + Warmog)","Lõi 2-1: ưu tiên Cuồng Phong Tích Tụ / Nhạc Hội Muôn Màu Pentakill!"],
  ["Lên Cấp 5 ở 2-5 · Thêm Viego (đủ 4 Pentakill sẵn sàng mở Kayle ở 7!)","Tích đủ 50 vàng · Giữ cặp Olaf / Gnar / Karthus lên 2★","Chưa bán đồ lên Karthus 2★ — để Camille hoặc chờ Kayle ở Cấp 7"],
  ["Lên Cấp 6 ở 3-2 · Thay Annie = Swain (2 Pháp Sư) + kẹp Camille (3 Rock)","Roll nhẹ (~10v) nếu thiếu cặp 2★ Olaf / Gnar / Karthus","Đội 4 Pentakill sẽ TỰ MỞ KAYLE ngay khi lên Cấp 7!"],
  ["Lên Cấp 7 ở 3-5 · Roll nhẹ (~20v) mua Kayle + Yorick (6 Pentakill!)","Đủ Olaf 2★ + Gnar 2★ + Karthus 2★ (6★) + Viego/Kayle/Yorick (3★) = 9★ MỞ MORDEKAISER NGAY Ở 7!","Có Mordekaiser là cho lên sân ngay (bật 7 Pentakill hành quyết 4 địch!)"],
  ["XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~42v)!","Roll Kayle 2★ + Yorick 2★ + kẹp Locke (3 Rock + 2 Tốc Kích) → DỪNG ROLL!","Đồ Kayle: Cuồng Đao + Găng Bảo Thạch + Trượng Hư Vô · Đồ Morde: Huyết Kiếm + Áo Choàng Bóng Tối + Cuồng Đao"],
  ["Lên Cấp 9 (5-1/5-2) · Roll Mordekaiser 2★ (đập 480 ST AOE cực khủng!)","Hoàn thiện 7 Pentakill + 3 Rock + 2 Pháp Sư + 2 Tốc Kích (TB 2.87)","Có thể thay Swain bằng Vayne (bật 2 Xạ Thuật Sư với Gnar)"],
  ["Lên Cấp 10 kẹp Nunu (TB 2.03) hoặc Zeri (2.15 · bật 3 Tốc Kích!)","Hoặc Rell (R&B) / tướng 5v 2★ bất kỳ","7 Pentakill + Mordekaiser 2★ cực dễ ăn Top 1!"]
 ],
 vn:[
  ["CHỐT khi mở 4 Rock sớm (Olaf · Varus · Camille · Swain) hoặc ra Lõi Rock ở 2-1!","Gom Olaf · Varus · Camille lên 2★ (đạt 6★ > 5★ để mở Vayne ở Cấp 7)","Đi chợ ưu tiên nhặt Cung Gỗ · Kiếm B.F. · Áo Choàng Bạc · Đai!"],
  ["Lên Cấp 4 ở 2-3 với 4 Rock (chưa có Swain dùng tạm Taric / Kayn)","Giữ vàng không roll · Varus cầm tạm đồ cho Vayne (nhớ chừa bản sao nếu bán!)","Swain cầm đồ Tank (Thú Tượng + Giáp Tâm Linh + Warmog)"],
  ["Lên Cấp 5 ở 3-1 thêm Annie (2 Dũng Sĩ + 2 Pháp Sư với Swain)","KHÔNG roll · Mua tự nhiên lên 2★ Olaf · Varus · Camille","Tích tiền vượt 50v (hướng mốc 85v ở Cấp 7 để mở Pyke!)"],
  ["Lên Cấp 6 ở 3-2 · Thay Annie = Viego + Karthus (3 Pentakill + 2 Đồ Tể)","Giữ tiền ăn lãi tối đa — nếu đang nhiều vàng hãy hướng thẳng mốc 85v!","Tra Lõi 3-2 ưu tiên Lõi Rock / Kinh Tế / Đồ Tốc Đánh"],
  ["Lên Cấp 7 ở 3-6 · TỰ MỞ Vayne 4v (5★ Rock)!","MẸO MỞ PYKE 5v: Tích đủ 85v kết thúc 1 giao tranh → MỞ PYKE 5v → xong mới xả tiền!","Thay Viego + Karthus = Vayne + Locke + Pyke (7 Rock! Chưa có Pyke dùng Gnar)"],
  ["XẢ TIỀN CHÍNH ở Cấp 8 (4-5, ~40v)!","Roll Vayne 2★ + Swain 2★ + Locke 2★ · Ưu tiên đồ: Vayne → Swain → Pyke (đồ dư mới cho Locke)","Xếp Swain giữa Hàng 1 · Aatrox (Thần Tượng) lùi HÀNG 2 · Locke Hàng 2 cùng phía carry địch · TF cạnh Vayne!"],
  ["Lên Cấp 9 (5-1+): Đang nhiều máu KHÔNG roll cạn 0v mỗi vòng — tích 30–50v rồi xả 1 nhịp lên Pyke 2★ + TF 2★ + Nunu 2★!","Kẹp Nunu/Shyvana (2 Hát Chính) · Cần 1 món Đốt Máu (Giáp Lửa/Quỷ Thư) trị tank hồi máu cuối trận","Đặt Aatrox (Thần Tượng) ở HÀNG 2 sống lâu bắn tia 7 Rock mỗi 3s · TF luôn sát cạnh Vayne!"],
  ["Lên Cấp 10 kẹp Vi + Nunu (Hạng TB 1.89!) hoặc Shyvana / Samira","Nâng Pyke & dàn 4–5v lên 2★ là chắc Top 1!","TF luôn giữ sát cạnh Vayne ở hàng cuối!"]
 ],
 jh:[
  ["CHỐT khi mở 3–4 Cổ Điển (Katarina · Nasus · Renata · Samira) hoặc ra Lưu Danh Nhà Hát / Khiên Đơn Đấu","Đặt đủ 4 Cổ Điển ngay từ đầu (tích giây Mê Hoặc mở Thresh)","Đi chợ: lấy Kiếm B.F."],
  ["Lên Cấp 4 ở 2-1 · KHÔNG roll","Katarina cầm 2 đồ của Jhin → MỞ SAMIRA","Ghép Kiếm Tử Thần / Vô Cực sớm giữ máu"],
  ["Lên Cấp 5 ở 2-5 · Thêm K'Sante (2 Vệ Sĩ với Nasus)","Samira cầm đồ Jhin · KHÔNG roll","Tích vàng (Fast 9)"],
  ["Lên Cấp 6 ở 3-2 · Thêm Galio (thống kê tốt hơn, TB 3.62) hoặc Lucian (3.72)","Giữ vàng, chỉ roll khi sắp mất chuỗi thắng/thua","Đủ 4 Cổ Điển suốt trận"],
  ["Lên Cấp 7 ở 3-6 · Thresh thay Katarina, Jhin thay Samira (lấy đồ Samira)","Thêm Galio (2 Hát Chính + 2 Jazz)","Giữ trên 20v"],
  ["Lên Cấp 8 ở 4-2 · Chỉ Thresh ở 2 hàng đầu → mở Vladimir (thay Renata) + thêm Mel","Roll Jhin 2★ + Thresh 2★ → DỪNG, giữ tiền lên 9 · KHÔNG mở được Vladimir → giữ Renata (Cổ Điển thứ 4), vẫn thêm Mel","Vladimir: Quỷ Thư Morello + Găng Bảo Thạch + Ngọn Giáo Shojin"],
  ["Lên Cấp 9 sớm nhất có thể · Smeech tự mở (9 hệ)","Chưa có Smeech: Senna / Xayah (2 Hitmaker với Lucian)","Smeech: Huyết Kiếm + Sterak + Quyền Năng"],
  ["Lên Cấp 10 · Thêm Rell / Rakan","Nâng Vladimir · Mel lên 2★ nếu dư tiền","Thresh vẫn đứng một mình hàng đầu!"]
 ],
 ky:[
  ["CHỐT khi mở Karthus · Olaf · Gnar mà KHÔNG có lõi Pentakill (có lõi Pentakill → đi Morde)","Giữ cả 3 Pentakill tới Cấp 7 (mở Kayle)","Đi chợ: Gậy Quá Khổ + Cung Gỗ (Cuồng Đao Kayle)"],
  ["Lên Cấp 4 ở 2-1 · Thêm Annie / Taric","KHÔNG roll ở Cấp 4–5–6","Annie / Taric cầm hộ đồ tank cho Yorick"],
  ["Lên Cấp 5 ở 2-5 · Thêm Varus + Camille (3 Rock)","KHÔNG roll · Tích vàng","Varus cầm hộ đồ Kayle"],
  ["Lên Cấp 6 ở 3-2 · Thêm Bard (Pentakill/Tốc Kích thứ 4)","KHÔNG roll","Đủ 4 tướng Pentakill/Tốc Kích khác nhau → Cấp 7 mở Kayle"],
  ["Lên Cấp 7 ở 3-5 · Kayle tự mở, thay Gnar","Thêm Galio + Swain, bỏ Varus","Roll nhẹ ~8v"],
  ["XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~60v)!","Thêm Yorick + Mel, bỏ Karthus · Roll Kayle · Yorick · Mel 2★ · KHÔNG có Yorick → Viego thay","Kayle (guide Kayle): Cuồng Đao + Găng Bảo Thạch + món Đai+Găng (Guardbreaker) · Mel: Quỷ Thư + Trượng Hư Vô"],
  ["Lên Cấp 9 · Viego (2 Đồ Tể với Camille) → đủ 9 hệ mở Smeech","Smeech thay Viego (KHÔNG có Smeech → giữ Viego làm hệ 9) · Roll con nào còn 1★","Smeech: Huyết Kiếm + Sterak + Quyền Năng"],
  ["Lên Cấp 10 · Thêm Rell (2 R&B với Mel) hoặc Yone","Không có Rell: Lucian (4 Jazz)","Giữ 9 hệ cho Smeech + 3 Jazz"]
 ],
 zc:[
  ["CHỐT khi có 3–4 Beach Pop (Taric · Zoe · Renekton · Ashe) hoặc ra Cứu Hộ Sẵn Sàng / Vòng Tròn Beach Pop","2 đồ đầu tiên cho Renekton → mở Ashe","Đi chợ: Đai Khổng Lồ, Kiếm B.F."],
  ["Lên Cấp 4 ở 2-1 · Gần như KHÔNG roll","Renekton cầm 2 đồ → MỞ ASHE (4 Beach Pop)","Chưa có Ashe: Illaoi (2 Hát Chính với Renekton)"],
  ["Lên Cấp 5 ở 2-5 · Thêm Syndra (5 Beach Pop, nhạc cụ thứ 2)","Renekton giữ Kiếm Tử Thần · Bàn Tay Công Lý · Vô Cực Kiếm cả trận","Gần như KHÔNG roll"],
  ["Lên Cấp 6 ở 3-2 · Thêm Swain (2 Hát Chính + 2 Pháp Sư)","Roll một phần tìm Syndra 2★ + Ashe 2★","Chưa có Swain: Illaoi. Giữ trên 20v"],
  ["Lên Cấp 7 ở 3-5 · 5 Beach Pop / Dũng Sĩ khác nhau MỞ ZAC → roll ít tìm Zac","Giữ mảnh Thú Tượng · Giáp Tâm Linh · Warmog trên GHẾ chờ Zac (ĐỪNG ghép cho Taric / Renekton)","Nhạc cụ đặt kề Zac"],
  ["Lên Cấp 8 ở 4-2 · Graves vào (7 Beach Pop)","XẢ TIỀN: Zac 2★ + Graves 2★, dư thì Renekton 3★ + Ashe 3★","Giữ mảnh Huyết Kiếm · Sterak · Quyền Năng trên ghế chờ Graves"],
  ["Lên Cấp 9 · Thêm Taliyah (mở khóa trước)","Mở Taliyah: mỗi mức giá 1–5v có 1 tướng bắt đầu trận KỀ nhạc cụ","Nhạc cụ kề Zac + Taliyah"],
  ["Lên Cấp 10 · Thêm 1 tướng 5v (Nunu & Willump)","Nâng Zac · Graves lên 3★ nếu dư tiền","Không có Swain: Taliyah thay chỗ Swain (vẫn 7 Beach Pop)"]
 ]
};
const GRP={zc:"ad",ky:"ap",jh:"ad",sm:"ad",mk:"ap",vn:"ad"};
const AP=["Đồ AP"],AD=["Đồ AD"],TK=["Đồ chống chịu"];
// Mốc giai đoạn RIÊNG từng bài (ghi đè ROWS[i].r khi đang chọn bài đó). Bài reroll lên cấp chậm hơn mốc chung!
const RT={
 vn:[null,"2-3 → 2-7 (lên 4 ở 2-3)","3-1 (lên 5 ở 3-1)",null,null,null,null,null],
 jh:[null,null,null,null,"3-6 → 4-1 (Thresh thay Katarina)","4-2 → 4-7 (roll Jhin + Thresh 2★ rồi DỪNG)","5-1 / sớm nhất có thể",null]
};
const rowR=(b,i)=>(RT[b]&&RT[b][i])||(ROWS[i]?ROWS[i].r:"");
const ROWS=[
 {l:"Cấp 1–2",r:"1-1 → 1-4",g:["KHÔNG roll","Chốt 1 bài khi ĐỦ When to play","Ưu tiên Morde · Jhin · Kayle (Fast 9) · Smeech · Vayne · Zac (Beach Pop)"],t:["Jhin: Kiếm B.F.","Kayle: Gậy·Cung","Smeech: Cung·Đai","Morde: Gậy·Cung","Vayne: 4 Rock","Zac: Đai·Kiếm B.F."],tl:"Chọn bài theo When to play"},
 {l:"Cấp 3–4",r:"2-1 → 2-4",g:["Lên 4 ở 2-1 (Vayne ở 2-3) · KHÔNG roll","Ghép sớm 1–2 đồ giữ máu","Cầm hộ đồ đúng tướng sẽ bán sau"],t:["Cuồng Đao","Vô Cực","Thú Tượng","Giáp Tâm Linh"],tl:"Ghép sớm giữ máu"},
 {l:"Cấp 5",r:"2-5 → 3-1",g:["Lên 5 ở 2-5 (Vayne ở 3-1) · KHÔNG roll","Tích đủ 50 vàng (+5 lãi/vòng)","Morde/Vayne: gom cặp 1–2v lên 2★ mở khóa!"],t:["Warmog","Bùa Xanh / Shojin","Cung Xanh"],tl:"Tích 50v & lõi đồ"},
 {l:"Cấp 6",r:"3-2 → 3-4",g:["Lên 6 ở 3-2 · Giữ 50v · Tra Lõi 3-2","Smeech: đeo đủ 3 đồ lên Yunara/Elise mở Jinx!","Vayne: tích hướng 85v mở Pyke · Jhin: đặt đủ 4 Cổ Điển"],t:["Găng Bảo Thạch","Trượng Hư Vô","Huyết Kiếm","Áo Choàng Bóng Tối"],tl:"Chuẩn bị mở khóa C7"},
 {l:"Cấp 7",r:"3-5 → 4-1",g:["Smeech: mở Jinx 🔒 · Kayle: Bard → mở Kayle 🔒","Morde: mở Kayle 🔒 + 9★ mở Mordekaiser 🔒!","Vayne: mở Vayne 🔒 + tích 85v 1 vòng mở Pyke 🔒!"],t:["Jinx: 3 đồ Ionic","Morde: 9★ Pentakill","Pyke: 85v kết thúc vòng","Zac: 5 Beach Pop/Dũng Sĩ khác nhau"],tl:"Mốc mở khóa Cấp 7"},
 {l:"Cấp 8",r:"4-2 → 4-6",g:["Smeech (~48v): Jinx 2★ · Morde (~42v): Kayle 2★!","Vayne (~40v ở 4-5): Vayne 2★ + Locke 2★ (TF cạnh Vayne)!","Jhin: roll Jhin + Thresh 2★ rồi DỪNG"],t:["Smeech/Morde/Vayne/Zac: Xả ở 8","Jhin: dừng khi 2★"],tl:"Mốc xả tiền Cấp 8"},
 {l:"Cấp 9",r:"4-7 / 5-1",g:["Smeech: lên 9 TỰ MỞ Smeech 7v · Jhin: thêm Smeech","Morde: roll Mordekaiser 2★ (7 Pentakill)!","Vayne: kẹp Nunu/Shyvana + roll Pyke 2★ (TB 2.49)!"],t:["Smeech: 9/9 hệ","Morde/Vayne: 7 Tộc","Zac: + Taliyah"],tl:"Đỉnh sức mạnh Cấp 9"},
 {l:"Cấp 10",r:"5-5 / 6-1+",g:["Smeech: Yone/Rakan (1.80) · Jhin: Rell / Rakan (1.67)","Morde: Nunu (2.03) / Zeri (3 Tốc Kích)","Vayne: Vi + Nunu (TB 1.89!)"],t:["Smeech: Yone","Jhin: Rell","Morde/Vayne: Nunu"],tl:"Chốt Top 1"}
];
const N=[
 // ===== Nhánh: zc — Zac Beach Pop (Blitz "Zac's Belly Flop" + "Zac's Cannonball Drop", xả Cấp 8) =====
 {b:"zc",c:5,row:0,ch:[["Taric",1],["Zoe",1],["Renekton",1,AD]],bench:["Ashe","Illaoi","Syndra"],note:"Mở Taric · Zoe · Renekton (3 Beach Pop)! 2 đồ đầu tiên cho Renekton để MỞ ASHE."},
 {b:"zc",c:5,row:1,ch:[["Taric",2],["Zoe",2],["Ashe",1],["Renekton",2,AD]],bench:["Illaoi","Syndra"],note:"Hạng TB 4.24! Cấp 4 ở 2-1: Renekton cầm 2 đồ → mở Ashe (4 Beach Pop). Chưa có Ashe: Illaoi (2 Hát Chính với Renekton). Gần như không roll."},
 {b:"zc",c:5,row:2,ch:[["Taric",2],["Zoe",2],["Ashe",1],["Renekton",2,AD],["Syndra",1]],bench:["Swain","Illaoi"],note:"Hạng TB 4.16! Cấp 5 ở 2-5: Syndra → 5 Beach Pop (thêm nhạc cụ thứ 2). Số liệu guide: Swain thay Syndra TB 3.80 (tốt hơn). Gần như không roll."},
 {b:"zc",c:5,row:3,ch:[["Swain",1],["Taric",2],["Renekton",2,AD],["Syndra",2],["Ashe",2],["Zoe",2]],bench:["Zac","Illaoi"],note:"Hạng TB 3.77! Cấp 6 ở 3-2: Swain (2 Hát Chính + 2 Pháp Sư). Roll một phần tìm Syndra 2★ + Ashe 2★. Chưa có Swain: Illaoi."},
 {b:"zc",c:5,row:4,ch:[["Taric",2],["Zac",2,TK],["Swain",1],["Renekton",2,AD],["Ashe",2],["Zoe",2],["Syndra",2]],bench:["Graves"],note:"Hạng TB 3.76! Cấp 7 ở 3-5: 5 Beach Pop / Dũng Sĩ khác nhau MỞ ZAC → roll ít tìm Zac. Giữ mảnh Thú Tượng · Giáp Tâm Linh · Warmog trên ghế chờ Zac."},
 {b:"zc",c:5,row:5,ch:[["Swain",1],["Zac",2,TK],["Renekton",3,AD],["Taric",2],["Zoe",2],["Graves",2,AD],["Ashe",3],["Syndra",2]],bench:["Taliyah","Nunu & Willump"],note:"Hạng TB 3.43! Cấp 8 ở 4-2: Graves = Beach Pop thứ 7. XẢ TIỀN roll Zac 2★ + Graves 2★, dư thì Renekton 3★ + Ashe 3★. Không có Swain: Taliyah thay chỗ."},
 {b:"zc",c:5,row:6,ch:[["Swain",1],["Zac",2,TK],["Renekton",3,AD],["Taric",2],["Zoe",2],["Graves",2,AD],["Taliyah",1,AP],["Ashe",3],["Syndra",2]],bench:["Yuumi","Pyke"],note:"Hạng TB 2.86! Cấp 9: thêm Taliyah vào đội Cấp 8. Chữ guide ghi đổi Zoe + Swain lấy Taliyah + Pyke + Yuumi, nhưng số liệu cùng guide cho bản đó TB 3.20 (kém hơn)."},
 {b:"zc",c:5,row:7,ch:[["Swain",1],["Zac",2],["Nunu & Willump",1],["Renekton",3],["Taric",2],["Zoe",2],["Graves",2],["Taliyah",2],["Ashe",3],["Syndra",2]],bench:["Nidalee","Pyke","Yuumi"],note:"Cấp 10: thêm 1 tướng 5v (Nunu & Willump có trong 2 bàn Cấp 10 tốt nhất, số liệu ít ván)."},
 // ===== Nhánh: ky — Kayle Pentakill Rock (Kayle's Stairway to Hell, Fast 9) =====
 {b:"ky",c:2,row:0,ch:[["Karthus",1],["Olaf",1],["Gnar",1]],bench:["Annie","Taric","Varus","Camille"],note:"Mở 3 Pentakill (Karthus · Olaf · Gnar) — giống Morde! Không có lõi Pentakill thì đi Kayle. Giữ cả 3 tới Cấp 7."},
 {b:"ky",c:2,row:1,ch:[["Annie / Taric",1,TK],["Olaf",2],["Gnar",1,AP],["Karthus",1]],bench:["Varus","Camille"],note:"Hạng TB 3.82! Cấp 4 ở 2-1: thêm Annie / Taric (2 Dũng Sĩ). KHÔNG roll."},
 {b:"ky",c:2,row:2,ch:[["Camille / Swain",1],["Olaf",2],["Varus / Galio",1],["Gnar",2,AP],["Karthus",2]],bench:["Bard","Galio","Swain"],note:"Cấp 5 ở 2-5: Varus + Camille (3 Rock với Olaf) theo chữ guide. Thống kê tốt nhất (TB 3.72) là thêm Galio + Swain 2★ thay Varus/Camille. KHÔNG roll."},
 {b:"ky",c:2,row:3,ch:[["Olaf",2],["Camille / Swain",2],["Varus / Galio",1],["Gnar",2,AP],["Karthus",2],["Bard",2]],bench:["Galio","Swain","Kayle"],note:"Hạng TB 4.07 (Gnar · Olaf · Karthus · Bard · Galio · Swain)! Cấp 6 ở 3-2: thêm Bard (Pentakill/Tốc Kích thứ 4). KHÔNG roll (guide chỉ tiêu ~2v)."},
 {b:"ky",c:2,row:4,ch:[["Olaf",2],["Galio",2],["Swain",2],["Camille",2],["Karthus",2],["Bard",2],["Kayle",2,AP]],bench:["Yorick","Mel","Locke"],note:"Hạng TB 3.98! Cấp 7 ở 3-5: Kayle tự mở, thay Gnar. Thêm Galio + Swain, bỏ Varus. (Bảng tốt nhất 3.89: Olaf · Bard · Galio · Swain · Kayle · Mel · Yorick, đều 2★.)"},
 {b:"ky",c:2,row:5,ch:[["Olaf",2],["Galio",2],["Swain",2],["Camille / Locke",2],["Yorick",2,TK],["Bard",2],["Mel",2,AP],["Kayle",2,AP]],bench:["Viego","Smeech"],note:"Hạng TB 3.58! Cấp 8 ở 4-2: thêm Yorick + Mel, bỏ Karthus. Roll Kayle · Yorick · Mel 2★ (~60v)."},
 {b:"ky",c:2,row:6,ch:[["Olaf",2],["Galio",2],["Swain",2],["Camille / Locke",2],["Yorick",2,TK],["Smeech / Viego",2,AD],["Bard",2],["Mel",2,AP],["Kayle",2,AP]],bench:["Rell","Yone","Lucian"],note:"Hạng TB 2.58! Cấp 9: Viego (2 Đồ Tể) → đủ 9 hệ mở Smeech, rồi Smeech thay Viego."},
 {b:"ky",c:2,row:7,ch:[["Olaf",2],["Galio",2],["Swain",2],["Camille / Locke",2],["Yorick",2],["Rell / Yone",1],["Smeech",2],["Bard",2],["Mel",2],["Kayle",2]],bench:[],note:"Hạng TB 1.95! Cấp 10: thêm Rell (2 R&B với Mel) hoặc Yone. Không có Rell: Lucian (4 Jazz)."},
 // ===== Nhánh: jh — Jhin Cổ Điển (Jhin's Fourth Movement, Fast 9) =====
 {b:"jh",c:1,row:0,ch:[["Katarina",1],["Nasus",1],["Renata",1]],bench:["Samira","Kennen","K'Sante"],note:"Mở 4 Cổ Điển (Katarina · Nasus · Renata · Samira)! Đặt đủ trên sân từ đầu để tích giây Mê Hoặc mở Thresh."},
 {b:"jh",c:1,row:1,ch:[["Katarina",1,AD],["Nasus",2,TK],["Kennen / K'Sante",1],["Renata",1]],bench:["Samira","K'Sante"],note:"Hạng TB 3.47! Cấp 4 ở 2-1: Katarina cầm 2 đồ của Jhin → MỞ SAMIRA. Không roll."},
 {b:"jh",c:1,row:2,ch:[["Katarina",1,AD],["K'Sante",2,TK],["Nasus",2],["Renata",1],["Samira",1,AD]],bench:["Lucian","Galio"],note:"Hạng TB 3.43! Cấp 5 ở 2-5: đủ 4 Cổ Điển + K'Sante (2 Vệ Sĩ). Samira cầm đồ Jhin."},
 {b:"jh",c:1,row:3,ch:[["K'Sante",2,TK],["Nasus",2],["Galio / Lucian",2],["Katarina",1],["Samira",1,AD],["Renata",1]],bench:["Thresh","Jhin"],note:"Hạng TB 3.62! Cấp 6 ở 3-2: thêm Lucian / Galio. Giữ vàng cho Fast 9."},
 {b:"jh",c:1,row:4,ch:[["K'Sante",2],["Nasus",2],["Thresh",2,TK],["Galio",2],["Jhin",2,AD],["Renata",1],["Lucian",2]],bench:["Mel","Vladimir"],note:"Hạng TB 3.23! Cấp 7 ở 3-6: Thresh thay Katarina, Jhin thay Samira và lấy đồ của Samira!"},
 {b:"jh",c:1,row:5,ch:[["Thresh",2,TK],["K'Sante",2],["Nasus",2],["Vladimir",2,AP],["Galio",2],["Jhin",2,AD],["Mel",2],["Lucian",2]],bench:["Smeech","Senna","Xayah"],note:"Hạng TB 3.39! Cấp 8 ở 4-2: CHỈ Thresh ở 2 hàng đầu → mở Vladimir. Roll Jhin 2★ + Thresh 2★ rồi giữ tiền lên 9."},
 {b:"jh",c:1,row:6,ch:[["Thresh",2,TK],["K'Sante",2],["Nasus",2],["Vladimir",2,AP],["Galio",2],["Jhin",2,AD],["Mel",2],["Lucian",2],["Smeech / Senna / Xayah",2,AD]],bench:["Rell","Rakan"],note:"Hạng TB 2.12! Cấp 9: Smeech tự mở (9 hệ không duy nhất). Chưa có thì Senna / Xayah."},
 {b:"jh",c:1,row:7,ch:[["Thresh",2],["K'Sante",2],["Nasus",2],["Vladimir",2],["Galio",2],["Rell / Rakan",1],["Jhin",2],["Mel",2],["Lucian",2],["Smeech",2]],bench:[],note:"Hạng TB 1.67! Cấp 10: thêm Rell (hoặc Rakan)."},
 // ===== Nhánh 1: sm — Smeech Session (Ionic Spark Jazz Jinx, Fast 9) =====
 {b:"sm",c:3,row:0,ch:[["Elise",1],["Sett",1],["Yunara",1]],bench:["Annie","Ziggs","Lucian","Galio"],note:"Đầu trận Fast 9: KHÔNG roll! Mua 3 Ionic Spark (Elise, Yunara, Annie) + Sett. Giữ Annie, Lucian, Galio suốt cả trận!"},
 {b:"sm",c:3,row:1,ch:[["Elise",1,TK],["Sett",1],["Annie",1],["Yunara",1,AD]],bench:["Ziggs","Lucian","Galio","Braum"],note:"Hạng TB 3.54! 3 Ionic Spark + 2 Hát Chính. Ghép Cuồng Đao Guinsoo đầu tiên cho Yunara (cầm hộ Jinx), đồ tank cho Elise (cầm hộ Shyvana)."},
 {b:"sm",c:3,row:2,ch:[["Annie",1],["Elise",1,TK],["Sett",1],["Yunara",1,AD],["Ziggs",1]],bench:["Lucian","Galio","Braum"],note:"Hạng TB 3.45! Không roll, tích đủ 50v. Chưa có Sett đặt tạm Galio (3.46) hoặc Lucian."},
 {b:"sm",c:3,row:3,ch:[["Annie",1],["Galio",1],["Elise",1,TK],["Yunara",1,AD],["Ziggs",1],["Lucian",1]],bench:["Braum","Jinx","Yuumi","Shyvana","Mel"],note:"Hạng TB 3.70! Lên 6 ở 3-2 bật 2 Jazz (Galio + Lucian) + 3 Ionic Spark. Roll tối đa 2v! Đeo đủ 3 món lên Yunara (hoặc Elise) để lên 7 TỰ MỞ JINX."},
 {b:"sm",c:3,row:4,ch:[["Galio",1],["Annie",1],["Braum",1],["Elise",1,TK],["Jinx",1,AD],["Yuumi",1],["Lucian",1]],bench:["Shyvana","Mel","Smeech"],note:"Hạng TB 3.66! Lên 7 tự mở Jinx 4v (khi Yunara/Elise đủ 3 đồ). Roll nhẹ ~8v mua Jinx 1★ rồi bán Yunara chuyển đồ sang Jinx! Braum + Yuumi bật 2 Illbeats."},
 {b:"sm",c:3,row:5,ch:[["Galio",1],["Annie",1],["Braum",1],["Shyvana",2,TK],["Yuumi",1],["Lucian",1],["Mel",2,AP],["Jinx",2,AD]],bench:["Smeech","Rell","Yone"],note:"Hạng TB 3.65 (152.978 bàn cờ)! Xả ~48v ở 4-2 tìm Jinx 2★ + Shyvana 2★ (chưa có Shyvana giữ Elise 3.57). Xong DỪNG ROLL tích lên 9! 8 con này đã sáng sẵn 9/9 hệ không duy nhất!"},
 {b:"sm",c:3,row:6,ch:[["Jinx",2,AD],["Shyvana",2,TK],["Mel",2,AP],["Smeech / Rell",2,AD],["Yuumi",2],["Galio",1],["Annie",1],["Braum",1],["Lucian",1]],bench:["Yone","Rell","Rakan","Dr. Mundo","Bard"],note:"Hạng TB 2.58! Lên 9 TỰ MỞ Smeech 7v ngay (8 con Cấp 8 đã đủ 9/9 hệ không duy nhất!). Kẹp Smeech bật 3 Jazz! Chưa ra Smeech dùng tạm Rell (2 R&B với Mel, 3.22)."},
 {b:"sm",c:3,row:7,ch:[["Jinx",2],["Shyvana",2],["Mel",2],["Smeech",2],["Yuumi",2],["Yone / Rell / Rakan",1],["Galio",1],["Annie",1],["Braum",1],["Lucian",1]],bench:["Dr. Mundo","Bard"],note:"Hạng TB 1.90! Lên 10 kẹp Yone (2 Đồ Tể với Smeech + Heartsteel = 11 hệ cho 3 Jazz!) hoặc Rakan (1.80) / Rell (2.09 · 2 R&B) / Dr. Mundo / Bard."},


 // ===== Nhánh 3: mk — Mordekaiser Pentakill (7 Pentakill 3 Rock, Fast 9) =====
 {b:"mk",c:0,row:0,ch:[["Olaf",2],["Gnar",2],["Karthus",2]],bench:["Annie","Taric","Viego","Swain"],note:"Mở đầu 3 Pentakill! Giữ tất cả bản sao Olaf, Gnar, Karthus để lên 2★ sớm (đạt 9★ Pentakill mở khóa Mordekaiser ngay ở Cấp 7!)."},
 {b:"mk",c:0,row:1,ch:[["Annie / Taric",1,TK],["Olaf",2],["Karthus",2],["Gnar",2]],bench:["Viego","Swain","Camille"],note:"Hạng TB 3.90! 3 Pentakill + 2 Dũng Sĩ (Annie/Taric + Olaf). Annie cầm hộ đồ Tank cho Yorick; nhặt Gậy + Cung (Cuồng Đao) & Đai!"},
 {b:"mk",c:0,row:2,ch:[["Viego",1],["Olaf",2],["Annie / Yorick",1,TK],["Karthus",2],["Gnar",2]],bench:["Swain","Camille","Yorick"],note:"Hạng TB 3.79–4.01! Đã có đủ 4 Pentakill (Olaf · Gnar · Karthus · Viego) → chắc chắn TỰ MỞ KAYLE khi lên Cấp 7! Tích 50v."},
 {b:"mk",c:0,row:3,ch:[["Viego",1],["Olaf",2],["Yorick / Annie",1,TK],["Swain / Camille",1],["Karthus",2],["Gnar",2]],bench:["Kayle","Yorick","Locke","Mordekaiser"],note:"Hạng TB 3.87–3.93! Lên 6 thay Annie = Swain (2 Pháp Sư) + kẹp Camille (3 Rock) hoặc Yorick nếu ra sớm! Roll nhẹ ~10v lên 2★ Olaf/Gnar/Karthus."},
 {b:"mk",c:0,row:4,ch:[["Viego",1],["Olaf",2],["Yorick",1,TK],["Mordekaiser / Swain",1],["Kayle",1,AP],["Karthus",2],["Gnar",2]],bench:["Locke","Mordekaiser","Swain"],note:"Hạng TB 3.87 (40.901 bàn cờ)! Lên 7 TỰ MỞ Kayle! Olaf 2★ + Gnar 2★ + Karthus 2★ (6★) + Viego/Kayle/Yorick (3★) = 9★ TỰ MỞ MORDEKAISER ngay ở 7! (Chưa có Yorick dùng tạm Locke)."},
 {b:"mk",c:0,row:5,ch:[["Viego",1],["Locke / Swain",1],["Yorick",2,TK],["Olaf",2],["Mordekaiser",1,AD],["Kayle",2,AP],["Karthus",2],["Gnar",2]],bench:["Swain","Vayne","Nunu & Willump","Zeri"],note:"Hạng TB 3.79! Xả ~42v ở 4-2 tìm Kayle 2★ + Yorick 2★ + Mordekaiser (7 Pentakill hành quyết 4 địch dưới 10% máu!) rồi DỪNG ROLL lên 9!"},
 {b:"mk",c:0,row:6,ch:[["Viego",1],["Olaf",2],["Yorick",2,TK],["Swain / Vayne",1],["Mordekaiser",2,AD],["Locke",1],["Kayle",2,AP],["Karthus",2],["Gnar",2]],bench:["Nunu & Willump","Zeri","Rell"],note:"Hạng TB 2.87 (33.958 bàn cờ)! 7 Pentakill + 3 Rock + 2 Dũng Sĩ + 2 Pháp Sư + 2 Tốc Kích! Roll Mordekaiser 2★ (đập 480 ST AOE!). Có thể thay Swain = Vayne (2 Xạ Thuật Sư)."},
 {b:"mk",c:0,row:7,ch:[["Viego",1],["Olaf",2],["Yorick",2],["Swain",1],["Nunu & Willump / Zeri / Rell",1],["Mordekaiser",2],["Locke",1],["Kayle",2],["Karthus",2],["Gnar",2]],bench:[],note:"Hạng TB 2.03! Lên 10 kẹp Nunu (2.03) hoặc Zeri (2.15 · bật 3 Tốc Kích với Kayle + Locke!) hoặc Rell!"},

 // ===== Nhánh 4: vn — Vayne 7 Rock (Devil Horns, Tiêu chuẩn) =====
 {b:"vn",c:4,row:0,ch:[["Olaf",2],["Varus",2],["Camille",2]],bench:["Swain","Annie","Taric","Viego","Karthus"],note:"Mở 3 Rock (Olaf · Varus · Camille)! Gom 2★ cả 3 con này để đạt 6★ (> 5★) TỰ MỞ VAYNE ở Cấp 7!"},
 {b:"vn",c:4,row:1,ch:[["Camille",2],["Olaf",2],["Swain / Taric",1,TK],["Varus",2]],bench:["Annie","Kayn","Viego","Karthus"],note:"Hạng TB 3.94–4.07! Lên 4 ở 2-3 với 4 Rock (chưa có Swain dùng tạm Taric / Kayn). Giữ vàng không roll!"},
 {b:"vn",c:4,row:2,ch:[["Camille",2],["Swain",1,TK],["Olaf",2],["Annie",1],["Varus",2]],bench:["Viego","Karthus","Locke"],note:"Hạng TB 4.04! Lên 5 ở 3-1 thêm Annie (2 Dũng Sĩ + 2 Pháp Sư với Swain). Mua tự nhiên 2★ Olaf · Varus · Camille!"},
 {b:"vn",c:4,row:3,ch:[["Camille",2],["Olaf",2],["Swain",1,TK],["Viego",1],["Varus",2],["Karthus",1]],bench:["Vayne","Locke","Pyke","Gnar"],note:"Hạng TB 4.09! Lên 6 ở 3-2 thay Annie = Viego + Karthus (3 Pentakill + 2 Đồ Tể + 2 Pháp Sư). Tích vàng hướng mốc 85v ở Cấp 7 mở Pyke!"},
 {b:"vn",c:4,row:4,ch:[["Camille",2],["Olaf",2],["Swain",1,TK],["Pyke / Gnar",1,AD],["Locke",1],["Vayne",1,AD],["Varus",2]],bench:["Twisted Fate","Shyvana","Nunu & Willump"],note:"Hạng TB 3.98! Lên 7 ở 3-6 TỰ MỞ Vayne (5★ Rock)! Tích đủ 85v xong 1 trận → MỞ PYKE 5v → bật 7 Rock! (Chưa có Pyke dùng tạm Gnar)."},
 {b:"vn",c:4,row:5,ch:[["Camille",2],["Olaf",2],["Swain",2,TK],["Pyke",1,AD],["Locke",2,AP],["Vayne",2,AD],["Twisted Fate / Shyvana",1],["Varus",2]],bench:["Shyvana","Nunu & Willump","Vi"],note:"Hạng TB 3.43! Lên 8 ở 4-5 xả ~40v roll Vayne 2★ + Locke 2★ + Swain 2★! Đặt Twisted Fate SÁT CẠNH Vayne (+15% tốc đánh Tango)!"},
 {b:"vn",c:4,row:6,ch:[["Camille",2],["Olaf",2],["Shyvana / Nunu & Willump",1],["Swain",2,TK],["Pyke",2,AD],["Locke",2,AP],["Vayne",2,AD],["Twisted Fate",1],["Varus",2]],bench:["Vi","Samira"],note:"Hạng TB 2.49–2.72! Lên 9 thêm Nunu hoặc Shyvana (2 Hát Chính với Swain) + roll Pyke 2★! Đồ Pyke: Huyết Kiếm + Sterak + Quyền Năng."},
 {b:"vn",c:4,row:7,ch:[["Camille",2],["Olaf",2],["Swain",2],["Vi / Shyvana",1],["Nunu & Willump",1],["Pyke",2],["Locke",2],["Vayne",2],["Twisted Fate",1],["Varus",2]],bench:[],note:"Hạng TB 1.89! Lên 10 kẹp Vi + Nunu (hoặc Shyvana / Samira) — 7 Rock full 2★ gần như chắc Top 1!"}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const cost=n=>COST[n.split(" / ")[0]];
const AUTO={};
const UB={
 Jinx:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Shyvana:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Mel:[["da_bluebuff","Bùa Xanh"],["da_morellonomicon","Quỷ Thư Morello"],["da_voidstaff","Trượng Hư Vô"]],
 Smeech:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Yunara:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Elise:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Braum:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Annie:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Taric:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Ziggs:[["da_bluebuff","Bùa Xanh"],["da_morellonomicon","Quỷ Thư Morello"],["da_voidstaff","Trượng Hư Vô"]],
 Yuumi:[["da_bluebuff","Bùa Xanh"],["da_morellonomicon","Quỷ Thư Morello"],["da_voidstaff","Trượng Hư Vô"]],
 Yone:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Rakan:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Zeri:[["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 "Dr. Mundo":[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Vi:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 "Nunu & Willump":[["da_adaptivehelm","Mũ Thích Nghi"],["da_protectorsvow","Lời Thề Hộ Vệ"],["da_evenshroud","Giáp Vai Nguyệt Thần"]],
 Rell:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_warmogsarmor","Giáp Máu Warmog"],["da_sunfirecape","Áo Choàng Lửa"]],
 Ezreal:[["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 Lucian:[["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 Sett:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 "K'Sante":[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Leona:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Galio:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_warmogsarmor","Giáp Máu Warmog"],["da_spiritvisage","Giáp Tâm Linh"]],
 Illaoi:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Kayn:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Jax:[["da_titansresolve","Quyền Năng Khổng Lồ"],["da_bloodthirster","Huyết Kiếm"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 Bard:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_spearofshojin","Ngọn Giáo Shojin"],["da_jeweledgauntlet","Găng Bảo Thạch"]],
 Gragas:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_warmogsarmor","Giáp Máu Warmog"],["da_spiritvisage","Giáp Tâm Linh"]],
 "Twisted Fate":[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_jeweledgauntlet","Găng Bảo Thạch"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 Kayle:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_jeweledgauntlet","Găng Bảo Thạch"],["da_voidstaff","Trượng Hư Vô"]],
 Mordekaiser:[["da_bloodthirster","Huyết Kiếm"],["da_edgeofnight","Áo Choàng Bóng Tối"],["da_guinsoosrageblade","Cuồng Đao Guinsoo"]],
 Yorick:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Locke:[["da_edgeofnight","Áo Choàng Bóng Tối"],["da_handofjustice","Bàn Tay Công Lý"],["da_jeweledgauntlet","Găng Bảo Thạch"]],
 Olaf:[["da_bloodthirster","Huyết Kiếm"],["da_edgeofnight","Áo Choàng Bóng Tối"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Gnar:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Karthus:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_jeweledgauntlet","Găng Bảo Thạch"],["da_voidstaff","Trượng Hư Vô"]],
 Viego:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Swain:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Camille:[["da_bloodthirster","Huyết Kiếm"],["da_edgeofnight","Áo Choàng Bóng Tối"],["da_guinsoosrageblade","Cuồng Đao Guinsoo"]],
 Vayne:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_infinityedge","Vô Cực Kiếm"],["da_krakensfury","Thịnh Nộ Thủy Quái"]],
 Pyke:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Varus:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_infinityedge","Vô Cực Kiếm"],["da_krakensfury","Thịnh Nộ Thủy Quái"]],
 Samira:[["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"],["da_bloodthirster","Huyết Kiếm"]],
 Neeko:[["da_jeweledgauntlet","Găng Bảo Thạch"],["da_spearofshojin","Ngọn Giáo Shojin"],["da_strikersflail","Striker's Flail"]],
 Akali:[["da_edgeofnight","Áo Choàng Bóng Tối"],["da_handofjustice","Bàn Tay Công Lý"],["da_bloodthirster","Huyết Kiếm"]],
 Lillia:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Jhin:[["da_deathblade","Kiếm Tử Thần"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Thresh:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_crownguard","Vương Miện Hộ Vệ"]],
 Vladimir:[["da_morellonomicon","Quỷ Thư Morello"],["da_jeweledgauntlet","Găng Bảo Thạch"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 Katarina:[["da_deathblade","Kiếm Tử Thần"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Nasus:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Renata:[["da_morellonomicon","Quỷ Thư Morello"],["da_bluebuff","Bùa Xanh"],["da_adaptivehelm","Mũ Thích Nghi"]],
 Zac:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Renekton:[["da_deathblade","Kiếm Tử Thần"],["da_handofjustice","Bàn Tay Công Lý"],["da_infinityedge","Vô Cực Kiếm"]],
 Graves:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Ashe:[["da_deathblade","Kiếm Tử Thần"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Taliyah:[["da_jeweledgauntlet","Găng Bảo Thạch"],["da_rabadonsdeathcap","Mũ Phù Thủy Rabadon"],["da_spearofshojin","Ngọn Giáo Shojin"]]
};
const IMGU={"Nunu & Willump":"da_nunu19","Akali":"da_akalikda19","Renata":"da_renataglasc19","Seraphine":"da_seraphine19_indie"};
const CDNI=f=>`https://cdn.metatft.com/cdn-cgi/image/width=96,height=96,format=auto/https://cdn.metatft.com/file/metatft/${f}.png`;
const face=n=>CDNI("champions/"+(IMGU[n]||"da_"+n.toLowerCase().replace(/[^a-z]/g,"")+"19"));
const FBI=`onerror="this.remove()"`;
const CATS=["Đồ AP","Đồ AD","Đồ chống chịu"];
// GIUMANH: bài → tướng mà guide dặn GIỮ MẢNH trên ghế tới khi mua được tướng đó (không ghép thả tạm cho tướng khác).
//  Máu thấp thì vẫn cho ghép để giữ máu. Zac Beach Pop: "Hold the components ... until Zac arrives, so Taric and Renekton do not hold them".
const GIUMANH={zc:["Zac","Graves"]};
const HOLD={
 sm:{Yunara:"Jinx",Elise:"Shyvana",Ziggs:"Mel"},
 mk:{Annie:"Yorick",Taric:"Yorick",Camille:"Mordekaiser"},
 vn:{Taric:"Swain",Viego:"Pyke",Karthus:"Locke"},
 jh:{Katarina:"Jhin",Samira:"Jhin",Nasus:"Thresh",Renata:"Vladimir"},
 ky:{Gnar:"Kayle",Varus:"Kayle",Annie:"Yorick",Taric:"Yorick",Karthus:"Mel"},
 zc:{}
};
const LOCKT={Jinx:["jxsm"],Smeech:["smsm","smjh","smky"],Samira:["samjh"],Thresh:["thjh"],Vladimir:["vljh"],Kayle:["kymk","kyky"],Mordekaiser:["mkmk"],Vayne:["vyvn"],Pyke:["pkvn","pkzc"],Ashe:["aszc"],Zac:["zczc"],Taliyah:["tlzc"]};
const LHINT={
 Jinx:"cấp 7: 3 đồ hoàn chỉnh trên Yunara / Elise / Annie",
 Smeech:"cấp 9: 9 hệ KHÔNG duy nhất (bài Smeech tự đủ 9/9 · bài Kayle cần Viego + Camille làm hệ 9)",
 Kayle:"cấp 7: 4 tướng Pentakill HOẶC Tốc Kích khác nhau trên sân (bài Morde: tự đủ từ C5 · bài Kayle: thêm Bard ở C6)",
 Mordekaiser:"tổng 9★ Pentakill (Olaf 2★ + Gnar 2★ + Karthus 2★ + Viego/Kayle/Yorick!)",
 Vayne:"cấp 7: tổng 5★ Rock/Xạ Thuật Sư (Olaf 2★ + Varus 2★ + Camille 2★ = 6★!)",
 Pyke:"cấp 7: kết thúc 1 trận giao tranh với ≥ 85 vàng!",
 Samira:"2 đồ trên 1 tướng Cổ Điển / Ngoại Đạo / Xạ Thuật Sư (Katarina cầm là tiện nhất!)",
 Thresh:"địch bị Cổ Điển Mê Hoặc tổng 275 giây (đặt đủ 4 Cổ Điển từ đầu trận)",
 Vladimir:"Cấp 8: 2 hàng đầu CHỈ có 1 tướng (Thresh đứng một mình)",
 Ashe:"1 tướng Beach Pop cầm 2 đồ (cho Renekton cầm 2 đồ đầu tiên!)",
 Zac:"Cấp 7: 5 tướng Beach Pop / Dũng Sĩ KHÁC NHAU trên sân",
 Taliyah:"mỗi mức giá 1–5v có 1 tướng bắt đầu giao tranh KỀ nhạc cụ Beach Pop"
};
const SLOTS=[0,4,5,6,7,8,9,10];
const TASKS=[
 {id:"jxsm",b:"sm",a:3,z:5,u:"Jinx",t:"Mở khóa Jinx 4v (Cấp 7): lắp đủ 3 trang bị hoàn chỉnh lên 1 tướng Ionic Spark hoặc Hitmaker (Yunara cầm 3 đồ Jinx hoặc Elise cầm 3 đồ Shyvana) → Jinx hiện ngay trong shop ở Cấp 7!"},
 {id:"smsm",b:"sm",a:5,z:7,u:"Smeech",t:"Tự mở khóa Smeech 7v ở Cấp 9 (9 hệ KHÔNG duy nhất): đặt đủ 8 con Cấp 8 (Annie, Braum, Galio, Shyvana, Jinx, Lucian, Yuumi, Mel) là TỰ ĐỘNG ĐỦ 9/9 hệ — bấm lên Cấp 9 là Smeech ra ngay!"},
 {id:"kymk",b:"mk",a:2,z:4,u:"Kayle",t:"Tự mở khóa Kayle 4v (Cấp 7): có 4 tướng Pentakill khác nhau trên sân (Olaf · Gnar · Karthus · Viego — đã đủ sẵn từ Cấp 5!) → lên Cấp 7 là Kayle ra ngay trong shop!"},
 {id:"mkmk",b:"mk",a:3,z:6,u:"Mordekaiser",k:["Olaf","Gnar","Karthus","Viego","Kayle","Yorick"],t:"Mở khóa Mordekaiser 5v (tổng 9★ Pentakill khác nhau): ưu tiên lên 2★ 3 con rẻ nhất Olaf 2★ + Karthus 2★ + Gnar 2★ (= 6★) cộng Viego 1★ + Kayle 1★ + Yorick 1★ (= 3★) → ĐỦ 9★ MỞ MORDEKAISER NGAY TỪ CẤP 7!"},
 {id:"vyvn",b:"vn",a:2,z:5,u:"Vayne",k:["Olaf","Varus","Camille"],t:"Mở khóa Vayne 4v (Cấp 7): tổng 5★ Rock/Xạ Thuật Sư khác nhau — chỉ cần lên 2★ Olaf + Varus + Camille (= 6★) là lên Cấp 7 TỰ MỞ VAYNE ngay!"},
 {id:"pkvn",b:"vn",a:3,z:6,u:"Pyke",t:"Mở khóa Pyke 5v (Cấp 7): tích đủ ≥ 85 vàng khi kết thúc 1 vòng giao tranh → Pyke mở ngay trong shop ở Cấp 7! (Chưa đủ 85v dùng tạm Gnar, tích đủ 1 vòng rồi xả tiền sau!)"},
 {id:"samjh",b:"jh",a:1,z:2,u:"Samira",t:"Mở khóa Samira: đeo 2 đồ lên 1 tướng Cổ Điển / Ngoại Đạo / Xạ Thuật Sư. Cho Katarina cầm 2 đồ của Jhin (Katarina là con bán đầu tiên)."},
 {id:"thjh",b:"jh",a:0,z:4,u:"Thresh",t:"Mở khóa Thresh: địch bị tướng Cổ Điển Mê Hoặc tổng 275 giây. Đặt đủ 4 Cổ Điển (Katarina · Nasus · Renata · Samira) trên sân TỪ ĐẦU TRẬN."},
 {id:"vljh",b:"jh",a:5,z:5,u:"Vladimir",t:"Mở khóa Vladimir (Cấp 8): 2 hàng đầu CHỈ có 1 tướng. Để Thresh đứng một mình hàng 1, kéo tất cả tướng khác ra sau."},
 {id:"smjh",b:"jh",a:6,z:7,u:"Smeech",t:"Mở Smeech 7v ở Cấp 9 (9 hệ KHÔNG duy nhất): đội Cấp 8 có 8 hệ (Cổ Điển, Vệ Sĩ, Hát Chính, Jazz, Encore, Pháp Sư, Heartsteel, R&B). Thêm Senna / Xayah (2 Hitmaker với Lucian) là đủ 9!"},
 {id:"kyky",b:"ky",a:0,z:4,u:"Kayle",k:["Karthus","Olaf","Gnar","Bard"],t:"Mở khóa Kayle 4v (Cấp 7): có 4 tướng Pentakill hoặc Tốc Kích khác nhau trên sân. Karthus + Olaf + Gnar + Bard là ĐỦ → lên Cấp 7 là Kayle ra trong shop!"},
 {id:"smky",b:"ky",a:6,z:7,u:"Smeech",t:"Mở Smeech 7v ở Cấp 9 (9 hệ KHÔNG duy nhất): đội Cấp 8 có 8 hệ (Jazz, Hát Chính, Pentakill, Tốc Kích, R&B, Pháp Sư, Rock, Dũng Sĩ). Thêm Viego (2 Đồ Tể với Camille) là đủ 9 → Smeech thay Viego!"},
 {id:"aszc",b:"zc",a:0,z:2,u:"Ashe",t:"Mở khóa Ashe: 1 tướng Beach Pop cầm 2 đồ. Cho Renekton cầm 2 đồ đầu tiên (Renekton giữ đồ cả trận)."},
 {id:"zczc",b:"zc",a:3,z:4,u:"Zac",t:"Mở khóa Zac (Cấp 7): 5 tướng Beach Pop hoặc Dũng Sĩ KHÁC NHAU trên sân (Taric · Zoe · Renekton · Ashe · Syndra là đủ). Giữ mảnh Thú Tượng · Giáp Tâm Linh · Warmog trên ghế chờ Zac."},
 {id:"tlzc",b:"zc",a:5,z:6,u:"Taliyah",t:"Mở khóa Taliyah: mỗi mức giá 1–5v có 1 tướng bắt đầu giao tranh KỀ nhạc cụ Beach Pop. Taric (1v) · Renekton (2v) · Syndra (3v) · Zac (4v) là đủ 1–4v; 5v: mua 1 tướng 5v bất kỳ ở Cấp 8 (hoặc Pyke) đặt kề nhạc cụ 1 vòng."},
 {id:"pkzc",b:"zc",a:4,z:6,u:"Pyke",t:"(Không bắt buộc) Mở khóa Pyke từ Cấp 7: kết thúc 1 vòng giao tranh khi có ≥ 85 vàng. Pyke là tướng 5v để mở Taliyah."}
];
const GOI={
 zc3:["Swain","Zac"],zc4:["Zac","Graves"],zc5:["Graves","Taliyah","Nunu & Willump"],
 ky3:["Bard","Galio","Swain"],ky4:["Kayle","Yorick","Mel","Locke"],ky5:["Smeech","Rell","Yone"],
 jh3:["Lucian","Galio"],jh4:["Thresh","Jhin","Mel"],jh5:["Vladimir","Smeech","Rell"],
 sm3:["Braum","Yuumi"],sm4:["Shyvana","Mel","Jinx"],sm5:["Smeech","Rell","Yone"],
 mk3:["Yorick","Swain"],mk4:["Kayle","Yorick","Locke","Mordekaiser"],mk5:["Mordekaiser","Locke","Vayne"],
 vn3:["Locke","Vayne"],vn4:["Vayne","Locke","Pyke","Twisted Fate"],vn5:["Twisted Fate","Shyvana","Nunu & Willump"]
};
const RL={Zac:"f",Renekton:"f",Graves:"c",Ashe:"c",Zoe:"c",Syndra:"c",Taliyah:"c",Nidalee:"f",Jhin:"c",Thresh:"f",Vladimir:"c",Katarina:"c",Renata:"c",Nasus:"f",Kennen:"f",Senna:"c",Xayah:"c",Neeko:"c",Lillia:"f",Evelynn:"f",Ekko:"f",Akali:"f",Seraphine:"c",Ahri:"c","Kai'Sa":"c",Elise:"f",Sett:"f",Yunara:"c",Ziggs:"c",Annie:"f",Lucian:"c",Galio:"f",Braum:"f",Jinx:"c",Yuumi:"c",Shyvana:"f",Mel:"c",Smeech:"c",Rell:"f",Yone:"f",Rakan:"f",Kayn:"f",Ezreal:"c",Illaoi:"f","K'Sante":"f",Jax:"f",Bard:"c",Leona:"f","Dr. Mundo":"f","Nunu & Willump":"f",Vi:"f",Zeri:"c",Gragas:"f","Twisted Fate":"c",Olaf:"f",Gnar:"c",Karthus:"c",Taric:"f",Viego:"f",Swain:"f",Camille:"f",Yorick:"f",Kayle:"c",Locke:"f",Mordekaiser:"f",Vayne:"c",Pyke:"f",Varus:"c",Samira:"c"};
const pic=x=>{const f=x.split(" / ")[0];return COST[f]?`<img class="sp" style="border-color:${KC[COST[f]]}" src="${face(f)}" alt="" ${FBI}>`:""};
const IVN=Object.fromEntries(Object.values(UB).flat().map(([f,v])=>[v,f]));
const UHOLD={};
const split=x=>x.split(" / ");
const ECO={
 sm:[
  ["s","KHÔNG roll · Mua Ionic Spark (Elise, Yunara, Annie) + Sett · Chọn Lõi hợp bài"],
  ["s","Lên 4 ở 2-1 · KHÔNG roll · Ghép Cuồng Đao sớm cho Yunara & đồ tank cho Elise"],
  ["s","Lên 5 ở 2-5 · KHÔNG roll · Tích đủ 50 vàng (+5 lãi)"],
  ["s","Lên 6 ở 3-2 · Roll tối đa 1 lượt (2v) · Đeo đủ 3 món lên Yunara/Elise mở Jinx"],
  ["s","Lên 7 ở 3-5 · Roll nhẹ (~8v) mua Jinx 4v (vừa mở khóa!) · Giữ tiền lên 8"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~48v)! Roll Jinx 2★ + Shyvana 2★ xong DỪNG tích lên 9"],
  ["r","Lên 9 (5-1/5-2) → TỰ MỞ SMEECH 7v! Bật 3 Jazz (Hạng TB 2.58!) & roll Smeech 2★"],
  ["r","Lên 10 kẹp Yone (2 Đồ Tể + Heartsteel = 11 hệ!) / Rakan / Rell (Hạng TB 1.90!)"]
 ],
 mk:[
  ["s","KHÔNG roll · Mua 3 Pentakill (Olaf, Gnar, Karthus) + Annie / Taric"],
  ["s","Lên 4 ở 2-1 · Roll tối đa 2v · Gom cặp Olaf · Gnar · Karthus lên 2★"],
  ["s","Lên 5 ở 2-5 · Thêm Viego (đủ 4 Pentakill sẵn mở Kayle!) · Tích đủ 50v"],
  ["s","Lên 6 ở 3-2 · Roll nhẹ (~10v) lên 2★ Olaf · Gnar · Karthus để chuẩn bị 9★ mở Morde"],
  ["s","Lên 7 ở 3-5 · Roll nhẹ (~20v) mua Kayle + Yorick → đủ 9★ TỰ MỞ MORDEKAISER ngay ở 7!"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~42v)! Roll Kayle 2★ + Yorick 2★ + Mordekaiser → lên 9"],
  ["r","Lên 9 (5-1/5-2) · Roll Mordekaiser 2★ (đập 480 ST AOE · 7 Pentakill + 3 Rock!)"],
  ["r","Lên 10 kẹp Nunu (2.03) / Zeri (2.15 · 3 Tốc Kích!) / Rell!"]
 ],
 vn:[
  ["s","KHÔNG roll · Mua 4 Rock (Olaf, Varus, Camille, Swain) · Tích vàng!"],
  ["s","Lên 4 ở 2-3 với 4 Rock · Giữ tiền (nhặt Cung · Đai · Áo Choàng)"],
  ["s","Lên 5 ở 3-1 thêm Annie · Gom tự nhiên Olaf · Varus · Camille lên 2★!"],
  ["s","Lên 6 ở 3-2 thay Annie = Viego + Karthus · Tích tiền hướng 85v mở Pyke!"],
  ["s","Lên 7 ở 3-6 TỰ MỞ Vayne! Tích đủ ≥85v 1 vòng mở Pyke 5v → xong mới roll ~18v!"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-5, ~40v)! Roll Vayne 2★ + Locke 2★ + Swain 2★ (TF cạnh Vayne!)"],
  ["r","Lên 9 kẹp Nunu / Shyvana (2 Hát Chính) + roll Pyke 2★ (TB 2.49!)"],
  ["r","Lên 10 kẹp Vi + Nunu (Hạng TB 1.89!) — 7 Rock full 2★ chốt Top 1!"]
 ],
 jh:[
  ["s","KHÔNG roll · Mua Katarina, Nasus, Renata, Samira (4 Cổ Điển) · Lấy Kiếm B.F. ở đi chợ"],
  ["s","Lên 4 ở 2-1 · KHÔNG roll · Katarina cầm 2 đồ mở Samira"],
  ["s","Lên 5 ở 2-5 · KHÔNG roll · Tích vàng"],
  ["s","Lên 6 ở 3-2 · Roll tối đa ~4v · Thêm Lucian"],
  ["s","Lên 7 ở 3-6 · Roll ~6v · Thresh + Jhin lên sân · Giữ trên 20v"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~50v)! Roll Jhin 2★ + Thresh 2★ → DỪNG, giữ tiền lên 9"],
  ["s","Lên 9 sớm nhất có thể · Smeech tự mở · Roll nhẹ lên 2★ tướng 4–5v"],
  ["s","Lên 10 · Thêm Rell / Rakan"]
 ],
 ky:[
  ["s","KHÔNG roll · Mua Karthus, Olaf, Gnar (3 Pentakill) · Đi chợ lấy Gậy / Cung"],
  ["s","Lên 4 ở 2-1 · KHÔNG roll · Thêm Annie / Taric"],
  ["s","Lên 5 ở 2-5 · KHÔNG roll · Thêm Varus + Camille (3 Rock)"],
  ["s","Lên 6 ở 3-2 · KHÔNG roll · Thêm Bard"],
  ["s","Lên 7 ở 3-5 · Roll ~8v · Kayle tự mở thay Gnar · Thêm Galio + Swain"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~60v)! Roll Kayle · Yorick · Mel 2★ rồi giữ tiền lên 9"],
  ["r","Lên 9 sớm · Viego mở Smeech · Roll con nào còn 1★"],
  ["s","Lên 10 · Thêm Rell / Yone"]
 ],
 zc:[
  ["s","KHÔNG roll · Mua Taric, Zoe, Renekton (3 Beach Pop) · Đi chợ: Đai Khổng Lồ / Kiếm B.F."],
  ["s","Lên 4 ở 2-1 · KHÔNG roll · 2 đồ đầu cho Renekton (mở Ashe)"],
  ["s","Lên 5 ở 2-5 · Gần như KHÔNG roll · Thêm Syndra"],
  ["s","Lên 6 ở 3-2 · Roll một phần (~28v) tìm Syndra 2★ + Ashe 2★ · Thêm Swain · Giữ trên 20v"],
  ["s","Lên 7 ở 3-5 · Roll ít (~28v) tìm Zac (đã mở) · Giữ mảnh đồ tank trên ghế chờ Zac"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~54v)! Roll Zac 2★ + Graves 2★, dư thì Renekton 3★ + Ashe 3★"],
  ["s","Lên 9 khi đủ vàng (giữ máu) · Thêm Taliyah · roll nhẹ nâng 2★"],
  ["s","Lên 10 nếu dư vàng · Thêm 1 tướng 5v (Nunu & Willump)"]
 ]
};
const CAP10={
 sm:{c10:"Yone (1.90 · 2 Đồ Tể + Heartsteel!) hoặc Rakan (1.80) / Rell (2.09 · 2 R&B)",c11:"Rell (2 R&B với Mel) / Dr. Mundo / Bard (4 Jazz!)",c12:"Bard (4 Jazz) + 5v 2★ bất kỳ",sp:"Chảo + Áo Choàng = Ấn Đồ Tể (2 Đồ Tể với Smeech + thêm 1 hệ cho 3 Jazz!) · Xẻng/Chảo kép = +1 ô!"},
 mk:{c10:"Nunu & Willump (2.03) hoặc Zeri (2.15 · bật 3 Tốc Kích với Kayle + Locke!)",c11:"Zeri + Rell (R&B) / Vayne (2 Xạ Thuật Sư với Gnar)",c12:"Tướng 5v 2★ bất kỳ",sp:"Xẻng + Kiếm = Ấn Pentakill (bật 7 Pentakill sớm!) · Chảo + Cung = Ấn Tốc Kích!"},
 vn:{c10:"Vi + Nunu & Willump (1.89!) hoặc Shyvana / Samira (2 Ngoại Đạo với Pyke)",c11:"Shyvana + Vi + Nunu",c12:"Tướng 5v 2★ bất kỳ",sp:"Xẻng + Găng = Ấn Rock (bật 7 Rock sớm không cần đợi Pyke 85v!)"},
 jh:{c10:"Rell (TB 1.67) hoặc Rakan",c11:"Senna / Xayah (2 Hitmaker)",c12:"Tướng 5v 2★ bất kỳ",sp:"Vòng Tròn / Vương Miện Cổ Điển = thêm 1 Cổ Điển (6 Cổ Điển)! Ấn Hitmaker gắn Smeech."},
 ky:{c10:"Rell (2 R&B với Mel · TB 2.02) hoặc Yone (TB 1.95)",c11:"Lucian (4 Jazz) / Locke (3 Tốc Kích)",c12:"Tướng 5v 2★ bất kỳ",sp:"Ấn Đồ Tể / Pentakill / Rock giúp đủ 9 hệ mở Smeech sớm!"},
 zc:{c10:"Nunu & Willump (có trong 2 bàn Cấp 10 tốt nhất) hoặc Nidalee",c11:"Yuumi / Pyke (guide chữ) hoặc Garen",c12:"Tướng 5v 2★ bất kỳ",sp:"Ấn Beach Pop (Vòng Tròn / Vương Miện Beach Pop, hoặc Xẻng + Nước Mắt) gắn cho tướng không phải Beach Pop → giữ 7 Beach Pop mà thêm được tộc khác."}
};
const L2N={an:"Ấn / Vương miện tộc",kt:"Kinh tế (vàng, XP, lãi)",do:"Đồ / Chiến đấu"};
const ECOKT={
 sm:{
  5:["r","Lõi kinh tế: lên 8 ở 4-1 roll Jinx 2★ + Shyvana 2★ rồi phi thẳng Cấp 9 ở 4-6!"],
  6:["r","Mở Smeech 7v sớm hơn cả phòng → nâng Smeech 2★ + lên 10!"],
  7:["r","Lên 10 kẹp Yone / Rakan / Rell — gần như chắc Top 1!"]
 },
 mk:{
  5:["r","Lõi kinh tế: lên 8 sớm ở 4-1 roll Kayle 2★ + Yorick 2★ rồi phi thẳng Cấp 9 ở 4-6!"],
  6:["r","Roll Mordekaiser 2★ cực sớm ở 4-6 đè nát cả phòng!"],
  7:["r","Lên 10 kẹp Nunu / Zeri — gần như chắc Top 1!"]
 },
 vn:{
  4:["s","Lõi kinh tế: cực dễ chạm mốc 85v ở Cấp 7 để mở khóa Pyke 5v sớm!"],
  5:["r","Mở Pyke xong lên 8 ở 4-2 xả tiền roll Vayne 2★ + Locke 2★!"],
  6:["r","Lên 9 sớm roll Pyke 2★ + kẹp Nunu / Shyvana!"]
 },
 jh:{
  5:["r","Lõi kinh tế: lên 8 sớm roll Jhin 2★ + Thresh 2★ rồi phi thẳng Cấp 9!"],
  6:["r","Mở Smeech sớm hơn cả phòng!"]
 },
 ky:{
  5:["r","Lõi kinh tế: lên 8 sớm roll Kayle · Yorick · Mel 2★ rồi phi thẳng Cấp 9!"],
  6:["r","Mở Smeech sớm hơn cả phòng!"]
 },
 zc:{
  5:["r","Lõi kinh tế: lên 8 sớm hơn mốc, roll Zac 2★ + Graves 2★ rồi lên 9 thêm Taliyah!"]
 }
};
const EMB={
 sm:"Ấn Đồ Tể (Chảo + Áo Choàng) bật 2 Đồ Tể với Smeech + thêm 1 hệ cho 3 Jazz! Ấn Jazz tăng thẳng 4 Jazz!",
 mk:"Ấn Pentakill (Xẻng + Kiếm) gắn cho Locke / Swain để bật 7 Pentakill sớm ngay ở Cấp 7–8!",
 vn:"Ấn Rock (Xẻng + Găng) gắn cho Twisted Fate / Shyvana để bật 7 Rock sớm ngay ở Cấp 7 mà chưa cần Pyke!",
 jh:"Ấn Cổ Điển (từ Vòng Tròn / Vương Miện Cổ Điển) gắn cho Galio / Mel → 6 Cổ Điển! Ấn Hitmaker gắn Smeech bật 2 Hitmaker.",
 ky:"Ấn Đồ Tể (thêm hệ cho Smeech) hoặc Ấn Pentakill / Rock gắn cho Galio / Mel → thêm 1 hệ, mở Smeech dễ hơn!",
 zc:"Ấn Beach Pop (Vòng Tròn / Vương Miện Beach Pop, hoặc Xẻng + Nước Mắt) gắn cho Swain / tướng không phải Beach Pop → vẫn giữ 7 Beach Pop mà thêm được tộc khác (TFTAcademy)."
};
const LOCKU={};
const CMP=[["Kiếm B.F.","AD"],["Cung Gỗ","AD"],["Gậy Quá Khổ","AP"],["Nước Mắt","AP"],["Giáp Lưới",""],["Áo Choàng Bạc",""],["Đai Khổng Lồ",""],["Găng Đấu Tập",""],["Xẻng",""]];
const LOCKED=new Set();
const EARLYU={};Object.keys(BR).forEach(b=>{EARLYU[b]=new Set();N.filter(n=>n.b===b&&n.row<=4).forEach(n=>{n.ch.forEach(c=>split(c[0]).forEach(x=>{if(COST[x]&&COST[x]<=3&&!LOCKED.has(x))EARLYU[b].add(x)}));(n.bench||[]).forEach(x=>{if(COST[x]&&COST[x]<=3&&!LOCKED.has(x))EARLYU[b].add(x)})})});
const EU=[...new Set(Object.values(EARLYU).flatMap(s=>[...s]))].sort((a,b)=>COST[a]-COST[b]||a.localeCompare(b));
const META={zc:4.40,ky:4.04,jh:3.90,sm:3.65,mk:3.79,vn:3.43};
const uPts=(b,uc)=>Math.round(uc*40/EARLYU[b].size)/10;
const IR={zc:["Đai Khổng Lồ","Kiếm B.F.","Giáp Lưới","Nước Mắt"],ky:["Gậy Quá Khổ","Cung Gỗ","Đai Khổng Lồ"],jh:["Kiếm B.F.","Găng Đấu Tập","Áo Choàng Bạc","Nước Mắt"],sm:["Cung Gỗ","Đai Khổng Lồ","Nước Mắt"],mk:["Gậy Quá Khổ","Cung Gỗ","Đai Khổng Lồ"],vn:["Cung Gỗ","Kiếm B.F.","Áo Choàng Bạc","Đai Khổng Lồ"]};
const uimg=face;
const CIMG={"Kiếm B.F.":"bfsword","Cung Gỗ":"recurvebow","Gậy Quá Khổ":"needlesslylargerod","Nước Mắt":"tearofthegoddess","Giáp Lưới":"chainvest","Áo Choàng Bạc":"negatroncloak","Đai Khổng Lồ":"giantsbelt","Găng Đấu Tập":"sparringgloves","Xẻng":"spatula"};
const cimg=n=>CDNI("items/da_component_"+CIMG[n]);
const FB=`onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'fb',textContent:this.alt}))"`;
const ERLY45=["Jinx","Shyvana","Mel","Yuumi","Leona","Zeri","Dr. Mundo","Vi","Nunu & Willump","Yorick","Kayle","Locke","Mordekaiser","Vayne","Pyke","Twisted Fate","Rell","Yone"].filter(x=>COST[x]);
const REC={da_spearofshojin:["Kiếm B.F.","Nước Mắt"],da_gargoylestoneplate:["Giáp Lưới","Áo Choàng Bạc"],da_warmogsarmor:["Đai Khổng Lồ","Đai Khổng Lồ"],da_jeweledgauntlet:["Gậy Quá Khổ","Găng Đấu Tập"],da_spiritvisage:["Đai Khổng Lồ","Nước Mắt"],da_infinityedge:["Kiếm B.F.","Găng Đấu Tập"],da_guinsoosrageblade:["Gậy Quá Khổ","Cung Gỗ"],da_bloodthirster:["Kiếm B.F.","Áo Choàng Bạc"],da_handofjustice:["Nước Mắt","Găng Đấu Tập"],da_titansresolve:["Giáp Lưới","Cung Gỗ"],da_voidstaff:["Nước Mắt","Cung Gỗ"],da_lastwhisper:["Cung Gỗ","Găng Đấu Tập"],da_thiefsgloves:["Găng Đấu Tập","Găng Đấu Tập"],da_steraksgage:["Kiếm B.F.","Đai Khổng Lồ"],da_morellonomicon:["Gậy Quá Khổ","Đai Khổng Lồ"],da_bluebuff:["Nước Mắt","Nước Mắt"],da_krakensfury:["Cung Gỗ","Áo Choàng Bạc"],da_strikersflail:["Đai Khổng Lồ","Găng Đấu Tập"],da_hextechgunblade:["Kiếm B.F.","Gậy Quá Khổ"],da_deathblade:["Kiếm B.F.","Kiếm B.F."],da_sunfirecape:["Giáp Lưới","Đai Khổng Lồ"],da_rabadonsdeathcap:["Gậy Quá Khổ","Gậy Quá Khổ"],da_edgeofnight:["Kiếm B.F.","Giáp Lưới"],da_crownguard:["Gậy Quá Khổ","Giáp Lưới"],da_archangelsstaff:["Gậy Quá Khổ","Nước Mắt"],da_adaptivehelm:["Áo Choàng Bạc","Nước Mắt"],da_protectorsvow:["Giáp Lưới","Nước Mắt"],da_evenshroud:["Áo Choàng Bạc","Đai Khổng Lồ"]};
const INM=Object.fromEntries(Object.values(UB).flat().map(([f,v])=>[f,v]));
const FLEX=[
 ["da_guinsoosrageblade","c","all","Đồ #1 cho cả Jinx (Smeech) lẫn Kayle / Mordekaiser (Pentakill)!"],
 ["da_gargoylestoneplate","f","all","Đồ tank #1 cho Shyvana / Dr. Mundo / Yorick / Zac!"],
 ["da_spiritvisage","f","all","Đồ tank #2 cho Shyvana / Dr. Mundo / Yorick / Zac!"],
 ["da_warmogsarmor","f","all","Đồ tank #3 cho Shyvana / Dr. Mundo / Yorick / Zac!"],
 ["da_infinityedge","c","ad","Đồ chuẩn cho Jinx / Vayne!"],
 ["da_lastwhisper","c","ad","Xuyên giáp chuẩn cho Jinx!"],
 ["da_spearofshojin","c","all","Đồ chuẩn cho Mel / Vladimir"],
 ["da_jeweledgauntlet","c","ap","Đồ chuẩn #2 cho Kayle (Mordekaiser Pentakill)"],
 ["da_voidstaff","c","ap","Xuyên kháng phép cho Kayle / Mel"],
 ["da_bloodthirster","f","all","Đồ đấu sĩ chuẩn cho Mordekaiser / Vi / Smeech!"],
 ["da_edgeofnight","f","all","Sống sót kéo 4 địch cho Mordekaiser!"],
 ["da_sunfirecape","f","all","Đốt máu giữ máu đầu trận cực khỏe"],
 ["da_handofjustice","f","all","Đồ chuẩn cho Akali (K/DA Reroll)"],
 ["da_deathblade","c","ad","Đồ #1 cho Jhin (Cổ Điển) / Renekton (Beach Pop)"],
 ["da_morellonomicon","c","all","Đồ chuẩn cho Vladimir (Cổ Điển) — Mê Hoặc + Đốt máu"]
];
const CARRY={zc:"Zac",ky:"Kayle",jh:"Jhin",sm:"Jinx",mk:"Kayle",vn:"Vayne"};
const TANKFIRST={zc:false,ky:false,jh:false,sm:false,mk:false,vn:false};
const cIcon=c=>`<img src="${cimg(c)}" alt="${esc(c)}" title="${esc(c)}" ${FBI}>`;

// ===== Tộc của từng tướng + mốc kích tộc (nguồn: bảng tra MetaTFT Set 19, tải 12/12/2026) =====
// Dùng để xếp "Đội giữ máu tạm" khi CHƯA chốt bài. Thêm tướng vào COST thì thêm tộc ở đây.
const UTR={"Viego":["Pentakill","Choreographer","Slayer"],"Neeko":["K/DA","Encore","Prodigy"],"Lillia":["K/DA","Bodyguard"],"Gragas":["K/DA","Juggernaut"],"Kayn":["Heartsteel","Slayer"],"Sett":["Heartsteel","Frontman"],"Ezreal":["Heartsteel","Encore"],"Lux":["Ionic Spark","Prodigy"],"Katarina":["Classical","Slayer"],"Renata":["Classical","Choreographer"],"Nasus":["Classical","Bodyguard"],"Lucian":["Jazz","Hitmaker","Encore"],"Elise":["Ionic Spark","Frontman"],"Yunara":["Ionic Spark","Swiftstriker"],"Annie":["Ionic Spark","Arcanist","Juggernaut"],"Jax":["EDM","Bodyguard","Swiftstriker"],"K'Sante":["Heartsteel","Bodyguard"],"Ekko":["True Damage","Juggernaut","Prodigy"],"Malzahar":["Prodigy"],"Tibbers":["Ionic Spark","Bodyguard"],"Briar":["Ionic Spark","Slayer"],"Bard":["Jazz","Swiftstriker"],"Evelynn":["K/DA","Renegade"],"Seraphine":[],"Ahri":["K/DA","Choreographer"],"Garen":["Choreographer"],"Leona":["K/DA","Bodyguard","Manager"],"Yone":["Heartsteel","Slayer"],"Alune":["Heartsteel","Manager","Prodigy"],"Jhin":["Classical","Encore"],"Mel":["R&B","Arcanist"],"Thresh":["Classical","Frontman"],"Jinx":["Ionic Spark","Hitmaker"],"Shyvana":["Ionic Spark","Frontman"],"Aurora":["Ionic Spark","Renegade"],"Yuumi":["Illbeats","Encore"],"Braum":["Illbeats","Juggernaut"],"Galio":["Jazz","Frontman"],"Senna":["True Damage","Hitmaker"],"Kai'Sa":["K/DA","Trickshot"],"Ziggs":["Hyperpop","Arcanist","Swiftstriker"],"Samira":["Classical","Renegade","Trickshot"],"Tristana":["Hyperpop","Hitmaker"],"Dr. Mundo":["Manager"],"Nidalee":["Choreographer"],"Aphelios":["Heartsteel"],"Gwen":["Ionic Spark"],"Miss Fortune":["Hitmaker"],"Zeri":["Swiftstriker"],"Vi":["EDM","Juggernaut"],"Nunu & Willump":["Frontman"],"Vladimir":["Classical","Arcanist"],"Akali":["K/DA"],"Smeech":["Jazz","Slayer"],"Rakan":["Choreographer"],"Baron Nashor":[],"Rell":["R&B"],"Twisted Fate":["Trickshot"],"Kayle":["Pentakill","Swiftstriker"],"Yorick":["Pentakill","Juggernaut"],"Swain":["Rock","Arcanist","Frontman"],"Camille":["Rock","Slayer"],"Olaf":["Pentakill","Rock","Juggernaut"],"Gnar":["Pentakill","Trickshot"],"Karthus":["Pentakill","Arcanist"],"Mordekaiser":["Pentakill"],"Locke":["Rock","Swiftstriker"],"Ashe":["Beach Pop","Swiftstriker"],"Lulu":["Hyperpop","Choreographer"],"Syndra":["Beach Pop","Choreographer"],"Janna":["Gu Feng","Prodigy"],"Varus":["Rock","Encore"],"Kennen":["True Damage","Bodyguard"],"Renekton":["Beach Pop","Frontman"],"Taric":["Beach Pop","Juggernaut"],"Zoe":["Beach Pop","Arcanist"],"Zac":["Beach Pop","Juggernaut"],"Graves":["Beach Pop","Renegade"],"Taliyah":["Beach Pop","Encore"],"Xayah":["Gu Feng","Hitmaker"],"Wukong":["Gu Feng"],"Lee Sin":["Gu Feng"],"Vayne":["Rock","Trickshot"],"Pyke":["Rock","Renegade"],"Illaoi":["Illbeats","Frontman"],"Qiyana":["True Damage","Renegade"],"Yasuo":["True Damage","Slayer"]};
const TBP={"Arcanist":[2,4,6],"Bodyguard":[2,4,6],"Choreographer":[2,3,4,5],"Collab":[3,5],"Rock":[3,4,5,7],"EDM":[2],"Encore":[2,4],"Frontman":[2,4,6],"Hyperpop":[2,3,4,5],"Heartsteel":[3,5,7],"Gu Feng":[2,3,4],"Hitmaker":[2,4],"Illbeats":[2,3,4],"Ionic Spark":[3,5,7,10],"Jazz":[2,3,4],"Juggernaut":[2,4,6],"K/DA":[3,5,7,10,13,15,21],"Manager":[2,3,4],"Slayer":[2,4,6],"Pentakill":[3,5,7],"Prodigy":[2,3,4,5],"Renegade":[2,3,4,5],"R&B":[2],"Swiftstriker":[2,3,4,5],"Trickshot":[2,3,4],"True Damage":[3,5],"Classical":[2,4,6],"Beach Pop":[3,5,7]};
const UFRONT=new Set(["Viego","Lillia","Gragas","Kayn","Sett","Katarina","Nasus","Annie","Jax","K'Sante","Ekko","Tibbers","Garen","Leona","Yone","Thresh","Shyvana","Braum","Galio","Dr. Mundo","Nidalee","Vi","Nunu & Willump","Vladimir","Rakan","Baron Nashor","Rell","Yorick","Swain","Camille","Olaf","Mordekaiser","Kennen","Renekton","Taric","Zac","Wukong","Lee Sin","Pyke","Illaoi","Qiyana","Yasuo"]);   // tướng tuyến trước (đỡ đòn / đấu sĩ)
const TVI0={"Arcanist":"Pháp Sư","Bodyguard":"Vệ Sĩ","Choreographer":"Biên Đạo","Frontman":"Hát Chính","Gu Feng":"Cổ Phong","Juggernaut":"Dũng Sĩ","Manager":"Quản Lý","Slayer":"Đồ Tể","Mystical Instrument":"Nhạc Cụ","Prodigy":"Phi Thường","Renegade":"Ngoại Đạo","Swiftstriker":"Tốc Kích","Trickshot":"Xạ Thuật Sư","Classical":"Cổ Điển"};   // tên tộc tiếng Việt trong game

// ===== Mọi món đồ ghép được (39 món; nguồn: bảng tra MetaTFT Set 19, tải 12/12/2026) =====
// id: [tên tiếng Việt, mảnh 1, mảnh 2, loại]. Loại: T = chống chịu · A = sát thương vật lý · M = sát thương phép · "" = đặc biệt.
// Dùng cho "Đồ nhặt được" và "Đưa đồ cho ai" (món không nằm trong đồ chuẩn của bài).
const ITALL={"da_adaptivehelm":["Mũ Thích Nghi","Nước Mắt","Áo Choàng Bạc","TM"],"da_archangelsstaff":["Quyền Trượng Thiên Thần","Gậy Quá Khổ","Nước Mắt","M"],"da_bloodthirster":["Huyết Kiếm","Kiếm B.F.","Áo Choàng Bạc","A"],"da_bluebuff":["Bùa Xanh","Nước Mắt","Nước Mắt","M"],"da_bramblevest":["Áo Choàng Gai","Giáp Lưới","Giáp Lưới","T"],"da_crownguard":["Vương Miện Hoàng Gia","Gậy Quá Khổ","Giáp Lưới","T"],"da_deathblade":["Kiếm Tử Thần","Kiếm B.F.","Kiếm B.F.","A"],"da_dragonsclaw":["Vuốt Rồng","Áo Choàng Bạc","Áo Choàng Bạc","T"],"da_edgeofnight":["Áo Choàng Bóng Tối","Kiếm B.F.","Giáp Lưới","A"],"da_evenshroud":["Giáp Vai Nguyệt Thần","Áo Choàng Bạc","Đai Khổng Lồ","T"],"da_gargoylestoneplate":["Thú Tượng Thạch Giáp","Giáp Lưới","Áo Choàng Bạc","T"],"da_giantslayer":["Diệt Khổng Lồ","Cung Gỗ","Kiếm B.F.","AM"],"da_guinsoosrageblade":["Cuồng Đao Guinsoo","Cung Gỗ","Gậy Quá Khổ","A"],"da_handofjustice":["Bàn Tay Công Lý","Nước Mắt","Găng Đấu Tập","AM"],"da_hextechgunblade":["Kiếm Súng Hextech","Kiếm B.F.","Gậy Quá Khổ","M"],"da_infinityedge":["Vô Cực Kiếm","Kiếm B.F.","Găng Đấu Tập","A"],"da_ionicspark":["Nỏ Sét","Gậy Quá Khổ","Áo Choàng Bạc","T"],"da_jeweledgauntlet":["Găng Bảo Thạch","Găng Đấu Tập","Gậy Quá Khổ","M"],"da_krakensfury":["Thịnh Nộ Thủy Quái","Cung Gỗ","Áo Choàng Bạc","A"],"da_lastwhisper":["Cung Xanh","Cung Gỗ","Găng Đấu Tập","A"],"da_morellonomicon":["Quỷ Thư Morello","Đai Khổng Lồ","Gậy Quá Khổ","M"],"da_nashorstooth":["Nanh Nashor","Cung Gỗ","Đai Khổng Lồ","M"],"da_protectorsvow":["Lời Thề Hộ Vệ","Giáp Lưới","Nước Mắt","T"],"da_quicksilver":["Áo Choàng Thủy Ngân","Áo Choàng Bạc","Găng Đấu Tập","A"],"da_rabadonsdeathcap":["Mũ Phù Thủy Rabadon","Gậy Quá Khổ","Gậy Quá Khổ","M"],"da_redbuff":["Bùa Đỏ","Cung Gỗ","Cung Gỗ","A"],"da_spearofshojin":["Ngọn Giáo Shojin","Nước Mắt","Kiếm B.F.","AM"],"da_spiritvisage":["Giáp Tâm Linh","Đai Khổng Lồ","Nước Mắt","T"],"da_steadfastheart":["Trái Tim Kiên Định","Giáp Lưới","Găng Đấu Tập","T"],"da_steraksgage":["Móng Vuốt Sterak","Kiếm B.F.","Đai Khổng Lồ","A"],"da_strikersflail":["Chùy Đoản Côn","Đai Khổng Lồ","Găng Đấu Tập","AM"],"da_sunfirecape":["Áo Choàng Lửa","Giáp Lưới","Đai Khổng Lồ","T"],"da_tacticianscape":["Áo Choàng Chiến Thuật","Xẻng","Chảo",""],"da_tacticianscrown":["Vương Miện Chiến Thuật","Xẻng","Xẻng",""],"da_tacticiansshield":["Lá Chắn Chiến Thuật","Chảo","Chảo",""],"da_thiefsgloves":["Găng Đạo Tặc","Găng Đấu Tập","Găng Đấu Tập",""],"da_titansresolve":["Quyền Năng Khổng Lồ","Cung Gỗ","Giáp Lưới","A"],"da_voidstaff":["Trượng Hư Vô","Cung Gỗ","Nước Mắt","M"],"da_warmogsarmor":["Giáp Máu Warmog","Đai Khổng Lồ","Đai Khổng Lồ","T"]};
CIMG["Chảo"]="fryingpan";
// Đồ dùng 1 lần: [mã, tên tiếng Việt TRONG GAME (bản dịch chính thức, tra từ dữ liệu MetaTFT vi_vn), tên tiếng Anh, giá tướng tối đa dùng được (0 = không phải máy sao chép)]
const XTRA=[["dn","Sao Chép Tí Hon (tướng 1v)","Tiny Champion Duplicator",1],["dv","Sao Chép Cỡ Nhỏ (tướng ≤3v)","Lesser Champion Duplicator",3],["dl","Máy Sao Chép Tướng (mọi tướng)","Champion Duplicator",5],["rf","Búa Rèn (đập đồ)","Reforger",0],["rm","Nam Châm Ma Thuật (hút đồ)","Item Remover",0]];
// Mẹo xếp theo tộc có "vật đặt thêm lên bàn". n = số tướng tối thiểu để tính là đang chơi tộc đó.
const TIPTOC={
 Rock:{n:3,t:"Rock 3+: được Aatrox (Thần Tượng Hỏa Ngục) triệu hồi, KHÔNG tốn ô đội hình. Đặt Aatrox ở HÀNG 2, ngay sau tướng đỡ đòn chính: sống lâu thì mới bắn tia và hồi máu được. Đừng đặt hàng đầu (chết sớm) hay góc xa (không ăn hồi máu)."},
 "Beach Pop":{n:2,t:"Beach Pop: được NHẠC CỤ đặt lên bàn, cường hóa các ô KỀ nó (đồng minh kề được hồi máu; tướng Beach Pop kề còn thêm tốc đánh + hồi năng lượng). Đặt nhạc cụ ở GIỮA cụm tướng để kề nhiều đồng minh nhất, ưu tiên kề chủ lực Beach Pop. Đừng đặt ở góc hay sát mép. Bài Zac: đặt nhạc cụ KỀ Zac (Cấp 9 kề cả Taliyah)."}
};
