// Dữ liệu 10 đội hình săn Top 1 (Patch 19.2, thứ tự ưu tiên: jh → ah → ky → jv → mk → sm; gf, io, il, bn = bài CÓ ĐIỀU KIỆN, chỉ chơi khi đủ, xem SANTOP):
// 19/12/2026: bản vá giữa kỳ 18/12 (19.2b): Annie khiên 325/375/525 → 300/350/475, Jax đòn cường hóa 200/300/480 → 190/285/450 (% SMPT), sửa lỗi Smeech đếm R&B.
//   Tải lại MetaTFT 19/12 (3 ngày, Bạch Kim+): thứ hạng 10 bài gần như không đổi nên KHÔNG thêm / bỏ bài, chỉ cập nhật META / METAL.
//   ah 4.10 · jh 4.23 (lên từ 4.33) · ky 4.25 · il 4.27 · mk 4.30 · sm 4.31 (lên từ 4.40) · jv 4.34 · bn 4.37 · io 4.41 · gf 4.52. Riot không vá nữa tới 19.3 (6/1).
// 17/12/2026: cập nhật theo MetaTFT 19.2 (3 ngày, Bạch Kim+, tải 17/12/2026). Bậc S: ah (TB 4.10). Bậc A: il 4.26 · ky 4.30 · jv 4.30 · mk 4.31 · jh 4.33 (tụt từ S) · bn 4.35 (cụm gần nhất) · io 4.40 · sm 4.40 · gf 4.49.
//   Bàn cờ 19.2 của 9 bài kia vẫn khớp với tool; riêng mk đổi sang phiên bản mới (cụm 431001: Garen · Mel · Nidalee thay Locke · Swain · Gnar).
//   Các số TB ghi trong ghi chú từng ô (trừ mk) là của bản 19.1c, dùng để so các cách xếp với nhau.
// 14/12/2026: xếp theo bậc MetaTFT (19.1c, 3 ngày, Bạch Kim+). Bậc S: jh, ah, ky. Bậc A: jv, mk, sm.
//   Đã bỏ Vayne 7 Rock (vn, bậc D · TB 5.08) và Zac Beach Pop (zc, bậc D · TB 5.48). Trước đó đã bỏ Zeri Vi và Neeko K/DA Reroll.
// jh: Jhin Cổ Điển (MetaTFT "Fast 8" bậc S · TB 4.20: xả ở Cấp 8 rồi lên 9 · 4 Cổ Điển cả trận)
// ah: Ashe Reroll (MetaTFT "ASHE > Lvl 6 reroll" cụm 430015 bậc S · TB 4.13 + TFTAcademy "Ashe Lulu": reroll Cấp 6, Ashe · Annie · Lulu 3★)
// ky: Kayle Pentakill Rock (MetaTFT "Fast 8" bậc S · TB 4.20 · 3 Pentakill 3 Rock)
// jv: Vayne Dũng Sĩ (MetaTFT "Juggernaut Vayne Graves" cụm 430002 bậc A · TB 4.36 + TFTAcademy "Vayne Graves": xả Cấp 8 rồi lên 9)
// mk: Mordekaiser Pentakill (5 Pentakill + Garen · Mel · Nidalee · MetaTFT 19.2 cụm 431001 "Fast 9" bậc A · TB 4.31, Sắt–Vàng TB 4.01)
// sm: Smeech Session (Ionic Spark Jazz Jinx · MetaTFT bậc A · TB 4.42)
// 15/12/2026 thêm 2 bài có điều kiện (người chơi muốn bài "dễ top 1 nếu đủ điều kiện"; không phải bậc S/A, tool KHÔNG tự xếp hạng chung):
// gf: Xayah Cổ Phong (MetaTFT cụm 430022 "Fast 9" · TB 4.66, nhất 15.8% ở Bạch Kim+; Sắt–Vàng TB 4.35, nhất 19.0% · TFTAcademy "BEAST Gu Feng" bậc X, khó)
// io: Ionic Spark (MetaTFT cụm 430028 "Fast 9" · TB 4.48, nhất 12.8% ở Bạch Kim+; Sắt–Vàng TB 4.22, nhất 13.1% · TFTAcademy "Ionic Spark" bậc C)
//   Bàn cờ Cấp 8–9 của 2 bài theo TFTAcademy; bàn Cấp 3–7 do AI ghép từ bàn đầu trận của MetaTFT.
// 16/12/2026 thêm 2 bài có điều kiện "tự chế" (người chơi thích tự chế, xem PROJECT_MEMORY mục 4k). Cả 2 reroll ở CẤP 7 (AB[k].rrCap = 7):
// il: Illaoi Máy In Tiền (MetaTFT cụm 430032 "Illbeats Draven" reroll Cấp 7 · TB 4.46 Bạch Kim+ · TFTAcademy "Draven Kai'Sa" bậc B):
//   Draven + Kai'Sa 3★ rồi mới lên 8; Illaoi ôm vàng tích Danh Vọng, đủ thì tung chiêu ra vàng. Đội cuối + chỗ đứng theo TFTAcademy.
// bn: Ban Nhạc Gọi Baron (TỰ CHẾ: MetaTFT không có cụm riêng; gần nhất là cụm 430011 "Malzahar lvl 7 reroll or 9 push for Baron" · TB 4.66
//   + TFTAcademy "Malzahar Prodigy" bậc B). Malzahar + Syndra 3★ ở Cấp 7, mua đủ 5 nhạc cụ Baron (NHACCU) mở Baron.
//   Bàn Cấp 4–5 theo bàn đầu trận MetaTFT; bàn Cấp 6–10 và chỗ đứng do AI ghép (ghi rõ trong ghi chú từng ô).
// Tên trên thẻ shop (máy quét đọc) → tên trong tool
const TEN_GAME={"Renata Glasc":"Renata"};
const tenTool = u => TEN_GAME[u] || u;
const tenGame = u => [u, ...Object.keys(TEN_GAME).filter(g => TEN_GAME[g] === u)];
const COST={Kobuko:1,Amumu:3,Draven:3,Viego:3,Neeko:1,Lillia:1,Gragas:2,Kayn:1,Sett:1,Ezreal:2,Lux:2,Katarina:1,Renata:2,Nasus:2,Lucian:2,Elise:1,Yunara:1,Annie:2,Jax:2,"K'Sante":3,Ekko:3,Malzahar:3,Tibbers:3,Briar:3,Bard:3,Evelynn:3,Seraphine:2,Ahri:4,Garen:4,Leona:4,Yone:4,Alune:4,Jhin:4,Mel:4,Thresh:4,Jinx:4,Shyvana:4,Aurora:4,Yuumi:4,Braum:3,Galio:3,Senna:3,"Kai'Sa":3,Ziggs:1,Samira:2,Tristana:2,"Dr. Mundo":5,Nidalee:5,Aphelios:5,Gwen:5,"Miss Fortune":5,Zeri:5,Vi:5,"Nunu & Willump":5,Vladimir:5,Akali:5,Smeech:7,Rakan:7,"Baron Nashor":7,Rell:5,"Twisted Fate":5,Kayle:4,Yorick:4,Swain:3,Camille:2,Olaf:1,Gnar:1,Karthus:2,Mordekaiser:5,Locke:4,Ashe:2,Lulu:2,Syndra:3,Janna:5,Varus:1,Kennen:1,Renekton:2,Taric:1,Zoe:1,Zac:4,Graves:4,Taliyah:5,Xayah:4,Wukong:4,"Lee Sin":5,Vayne:4,Pyke:5,Illaoi:2,Qiyana:2,Yasuo:4};
const KC={1:"#8a94a6",2:"#2fb36a",3:"#2f8fe0",4:"#a04be0",5:"#e0a21f",7:"#e0442f"};
const BR={
 jh:["Jhin Cổ Điển","#0d9488","Xả ở Cấp 8 rồi lên 9 · 4 Cổ Điển cả trận · MetaTFT bậc A (TB 4.33)","★ Mở Katarina · Nasus · Renata · Samira (4 Cổ Điển) / Lõi Lưu Danh Nhà Hát · Khiên Đơn Đấu · May Mắn Nhân Bốn · đồ Kiếm B.F."],
 ah:["Ashe Reroll (Ashe · Lulu)","#0284c7","Reroll ở Cấp 6 · Ashe + Annie + Lulu 3★ · MetaTFT bậc S (TB 4.10)","★ Mở Ziggs 2★ + Taric · Renekton · Annie · đồ Nước Mắt · Gậy · Kiếm B.F. (Ziggs 2★ cầm 1 đồ → Kobuko → Lulu)"],
 ky:["Kayle Pentakill Rock","#e11d48","Xả ở Cấp 8 rồi lên 9 · 3 Pentakill 3 Rock · MetaTFT bậc A (TB 4.30)","★ Mở Karthus · Olaf · Gnar KHÔNG có lõi Pentakill (có lõi → Morde) / Lõi Lò Rèn Thần Thoại · đồ Gậy·Cung"],
 jv:["Vayne Dũng Sĩ (Vayne · Graves)","#d97706","Xả ở Cấp 8 rồi lên 9 · 4 Dũng Sĩ + 3 Rock · MetaTFT bậc A (TB 4.30)","★ Mở Olaf · Gnar · Taric (+ Samira / Karthus) · đồ Cung Gỗ · Kiếm B.F. · Găng (đồ AD)"],
 mk:["Mordekaiser Pentakill","#dc2626","5 Pentakill + Garen · Mel · Xả ở Cấp 8 rồi lên 9 · MetaTFT bậc A (TB 4.31)","★ Mở 3 Pentakill / Lõi Cuồng Phong Tích Tụ · Nhạc Hội Pentakill · đồ Gậy·Cung·Đai"],
 sm:["Smeech Session (Jazz Jinx)","#7c3aed","Xả ở Cấp 8 rồi lên 9 · MetaTFT bậc A (TB 4.40)","★ Mở 3 Ionic Spark / Lõi Tận Hưởng Nào · Song Sát Tốc Hành · đồ Cung·Đai·Nước Mắt"],
 gf:["Xayah Cổ Phong (lên Cấp 11)","#65a30d","🎲 CÓ ĐIỀU KIỆN · 4 Cổ Phong rồi phi Cấp 10–11 · rank thấp TB 4.28","🎲 Chỉ chơi khi có Xayah SỚM (trước vòng đi chợ 3-4) + đồ Shojin · Vô Cực + đang thắng / Lõi Hành Trình Bất Tử"],
 io:["Ionic Spark (Jinx · Shyvana)","#db2777","🎲 CÓ ĐIỀU KIỆN · 7 Ionic Spark từ Cấp 7, lên 9–10 · rank thấp TB 4.20","🎲 Chỉ chơi khi ra Lõi Ionic Spark (Nhạc Hội · Thắp Sáng Bầu Trời · Trái Tim Hòa Nhịp…) hoặc mở 3 Ionic Spark 2★ đang thắng"],
 il:["Illaoi Máy In Tiền (Draven · Kai'Sa)","#ca8a04","🎲 CÓ ĐIỀU KIỆN · reroll Cấp 7: Draven + Kai'Sa 3★ rồi lên 8 · rank thấp: về nhất 38%","🎲 Chỉ chơi khi có Illaoi 2★ + Draven / Kai'Sa sớm + đang thắng / đồ Kiếm B.F. · Cung · Găng"],
 bn:["Ban Nhạc Gọi Baron (Malzahar · Syndra)","#0891b2","🎲 CÓ ĐIỀU KIỆN · TỰ CHẾ · reroll Cấp 7: Malzahar + Syndra 3★ · đủ 5 nhạc cụ mở Baron · rank thấp: có Baron ở Cấp 8 về nhất 34%","🎲 Chỉ chơi khi có Malzahar + Syndra sớm + đồ Gậy (Malzahar ăn nhiều Gậy) + đang thắng"]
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
 jv:{
  augs:["Bodyguard Training","Swordsmith","Sword Overflow"],
  augTxt:"Huấn Luyện Cận Vệ · Thợ Rèn Kiếm · Đam Mê Kiếm (không bắt buộc lõi)",
  units:["Olaf","Gnar","Taric","Samira","Karthus"],
  minU:3,
  unitTxt:"Olaf · Gnar · Taric (+ Samira / Karthus)",
  items:["Cung Gỗ","Kiếm B.F.","Găng Đấu Tập"],
  itemTxt:"Cung Gỗ · Kiếm B.F. · Găng Đấu Tập (Cuồng Đao + Thịnh Nộ Thủy Quái + Cung Xanh cho Vayne)",
  needAug:false,
  note:"Mở giống Morde / Kayle (Olaf · Gnar) nhưng đồ nghiêng AD. Ghép đồ AD + đồ tank sớm để thắng (TFTAcademy). Bài chỉ mạnh khi lên được Cấp 9 (dừng ở Cấp 8: TB 6.17)."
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
 ah:{
  augs:["Death by a Thousand Cuts","Flowing Tears","Seraphim's Staff"],
  augTxt:"Ngàn Nhát Cắt · Lệ Lưu Ly · Trượng Đại Thiên Sứ (không bắt buộc lõi)",
  units:["Ziggs","Taric","Renekton","Annie","Ashe"],
  minU:3,
  unitTxt:"Ziggs 2★ + Taric · Renekton · Annie (Ziggs là con quan trọng nhất)",
  items:["Nước Mắt","Gậy Quá Khổ","Kiếm B.F."],
  itemTxt:"Nước Mắt · Gậy Quá Khổ (đồ Lulu) · Kiếm B.F. (đồ Ashe)",
  needAug:false,
  note:"Bài reroll Cấp 6: chốt khi có Ziggs 2★ sớm + đồ phép (TFTAcademy). Phải mở khóa 3 con: Kobuko → Lulu, và Ashe. Ưu tiên đồ: Lulu → Annie → Ashe."
 },
 gf:{
  augs:["The Immortal Journey"],
  augTxt:"Hành Trình Bất Tử (cho Xayah + Shojin + 10v) · không có lõi vẫn chơi được nếu có Xayah sớm",
  units:["Xayah"],
  minU:1,
  unitTxt:"Xayah 1★ trước vòng đi chợ 3-4",
  items:["Nước Mắt","Kiếm B.F.","Găng Đấu Tập","Cung Gỗ"],
  itemTxt:"Nước Mắt · Kiếm B.F. · Găng (Ngọn Giáo Shojin + Vô Cực Kiếm)",
  needAug:false,
  note:"🎲 Bài săn Top 1: lên được Cấp 11 là gần như chắc nhất (99,7%), nhưng chỉ khoảng 7/100 ván 4 Cổ Phong tới đó. Đang chuỗi thua thì ĐỪNG chơi (TFTAcademy)."
 },
 io:{
  augs:["Ionic Spark Prismatic Tour","Ionic Spark Prismatic Tour+","Light up the Sky","Our Hearts Aligned","Forever Burning Brighter","Ionic Spark Crown","Ionic Spark Circlet"],
  augTxt:"Nhạc Hội Muôn Màu Ionic Spark (săn Top 1) · Thắp Sáng Bầu Trời · Trái Tim Hòa Nhịp · Mãi Mãi Cháy Sáng · Vương Miện / Vòng Tròn Ionic Spark",
  units:["Elise","Yunara","Annie","Lux"],
  minU:3,
  unitTxt:"3 Ionic Spark, ít nhất 2 con đã 2★ (Elise · Yunara · Annie · Lux)",
  items:["Cung Gỗ","Gậy Quá Khổ","Kiếm B.F.","Găng Đấu Tập"],
  itemTxt:"Cung Gỗ · Gậy (Cuồng Đao) · Kiếm B.F. · Găng (Vô Cực)",
  needAug:true,
  note:"🎲 Bài săn Top 1: 7 Ionic Spark ở Cấp 7 cho vàng + Encore (nhân bản tướng Ionic Spark, dễ 3★ Shyvana / Jinx nhất). Mở giống bài Smeech: không có lõi Ionic Spark thì đi Smeech."
 },
 il:{
  augs:["Illbeats Crown","Illbeats Circlet","Swordsmith","Sword Overflow","Focused Fire","Legion Of Threes","Construct a Companion","Armed and Generous","Cloning"],
  augTxt:"Vương Miện / Vòng Tròn Illbeats · Thợ Rèn Kiếm · Đam Mê Kiếm · Quân Đoàn 3 Sao · Người Bạn Vàng · không có lõi vẫn chơi được",
  units:["Illaoi","Draven","Kai'Sa","Braum"],
  minU:2,
  unitTxt:"Illaoi 2★ + Draven / Kai'Sa (3v)",
  items:["Kiếm B.F.","Găng Đấu Tập","Cung Gỗ","Nước Mắt"],
  itemTxt:"Kiếm B.F. · Găng (Vô Cực cho Draven) · Cung (Cuồng Đao cho Kai'Sa) · Nước Mắt (Shojin)",
  needAug:false,
  note:"🎲 Bài săn Top 1 (AI chế từ bài Draven Kai'Sa): roll ở Cấp 7 tới khi Draven + Kai'Sa 3★ rồi mới lên 8. Rank thấp: 2 con 3★ ở Cấp 8 về nhất 38%, Cấp 9 về nhất 57%; cả hai mới 2★ thì TB 4.61. Có người khác cùng gom Draven / Kai'Sa thì đổi bài."
 },
 bn:{
  augs:["Staffsmith","Wand Overflow","Cooking Pot","Deadlier Caps","Chalice of Power","Solo Plate","Heroic Grab Bag++","Double Trouble","Cloning"],
  augTxt:"Thợ Rèn Gậy · Đam Mê Gậy · Nồi Nấu Ăn · Mũ Tử Thần · Cặp Đôi Hoàn Cảnh · không có lõi vẫn chơi được",
  units:["Malzahar","Syndra","Neeko","Lux"],
  minU:2,
  unitTxt:"Malzahar + Syndra (3v) · Neeko / Lux",
  items:["Gậy Quá Khổ","Găng Đấu Tập","Nước Mắt","Giáp Lưới"],
  itemTxt:"Gậy Quá Khổ · Găng (Găng Bảo Thạch, Mũ Rabadon cho Malzahar) · Nước Mắt (Bùa Xanh cho Syndra)",
  needAug:false,
  note:"🎲 Bài TỰ CHẾ (AI ghép, chưa ai thử trong trận thật): Malzahar + Syndra 3★ ở Cấp 7, mua đủ 5 nhạc cụ Baron trong shop (Trống · Phong Cầm · Cello · Trumpet · Sứ Giả Khe Nứt) để mở Baron 7v. Malzahar là bài Phi Thường nhiều người chơi: có người cùng gom Malzahar thì đổi bài."
 }
};
const POS={
 sm:{
  f:["Galio (ô 2)","Annie (ô 3)","Braum (ô 4)","Shyvana (ô 5)"],
  b:["Yuumi (góc trái)","Lucian (ô 3)","Mel (ô 5)","Smeech (ô 6)","Jinx (góc phải)"],
  tip:"Hàng 1: Galio · Annie · Braum · Shyvana. Hàng 4: Yuumi góc trái, Lucian giữa, cụm phải Mel · Smeech · Jinx!"
 },
 mk:{
  f:["Viego (ô 3)","Olaf (ô 4)","Yorick (ô 5)","Garen (ô 6)","Mordekaiser (hàng 2 trái)"],
  b:["Mel (hàng 3 góc trái)","Kayle (hàng 4 ô 2)","Karthus (ô 3)","Nidalee (ô 4)"],
  tip:"Hàng 1: Viego · Olaf · Yorick · Garen. Hàng 2 góc trái: Mordekaiser. Hàng 3 góc trái: Mel. Hàng 4: Kayle · Karthus · Nidalee. (Chỗ đứng hay gặp nhất của MetaTFT 19.2)"
 },
 jv:{
  f:["Zac · Yorick (giữa hàng 1)","Graves · Olaf (hàng 2, hai bên nhạc cụ)","Pyke · Taric (hàng 3)"],
  b:["Gnar (góc trái hàng cuối)","Vayne (cạnh Gnar)","Twisted Fate (Cấp 9: góc trái, SÁT Vayne)"],
  tip:"Hàng 1: Zac + Yorick ở giữa. Nhạc cụ Beach Pop đặt ngay sau 2 con này, Graves · Olaf · Pyke · Taric đứng quanh nhạc cụ. Hàng cuối: Gnar góc trái, Vayne bên cạnh. Cấp 9: Twisted Fate vào góc trái SÁT Vayne (Tango), Gnar sang góc phải."
 },
 jh:{
  f:["Thresh (ĐỨNG MỘT MÌNH hàng 1)"],
  b:["K'Sante · Nasus · Vladimir · Galio (hàng 3)","Jhin (góc trái hàng cuối)","Mel · Lucian (hàng cuối)","Smeech (hàng cuối phải)"],
  tip:"Hàng 1 CHỈ có Thresh (2 hàng đầu chỉ 1 tướng mới mở Vladimir ở Cấp 8; mở xong thì hết bắt buộc). Hàng 3: K'Sante · Nasus · Vladimir · Galio. Hàng cuối: Jhin góc trái, Mel, Lucian, Smeech bên phải."
 },
 ky:{
  f:["Olaf (ô 2)","Galio (ô 3)","Swain (ô 4)","Camille / Locke (ô 5)","Yorick (ô 6)","Smeech (hàng 2 phải)"],
  b:["Bard (góc trái hàng cuối)","Mel (cạnh Bard)","Kayle (góc phải hàng cuối)"],
  tip:"Hàng 1: Olaf · Galio · Swain · Camille · Yorick. Smeech hàng 2 bên phải. Hàng cuối: Bard + Mel góc trái, Kayle góc phải."
 },
 ah:{
  f:["Annie (một mình giữa hàng 1)","Zac · Taric (hàng 2 trái)","Yorick (hàng 2 góc phải)"],
  b:["Syndra · Ziggs (hàng 3, hai bên nhạc cụ)","Ashe (góc trái hàng cuối)","Lulu (cạnh Ashe)"],
  tip:"Annie đứng một mình giữa hàng 1. Hàng 2: Zac, Taric bên trái. Nhạc cụ Beach Pop ở hàng 3, giữa Syndra và Ziggs, ngay trước Ashe + Lulu (6 tướng kề nhạc cụ). Hàng cuối: Ashe góc trái, Lulu bên cạnh."
 },
 gf:{
  f:["K'Sante (ô 1)","Leona (ô 2)","Dr. Mundo (ô 3)","Lee Sin (ô 4)","Wukong (ô 5)"],
  b:["Miss Fortune (góc trái)","Alune (ô 5)","Janna (ô 6)","Xayah (góc phải)"],
  tip:"Hàng 1 dàn 5 tank. Xayah góc phải, Janna + Alune sát bên. Lốc của Janna nên hướng về phía chủ lực địch (TFTAcademy)."
 },
 io:{
  f:["Tibbers (ô 2)","Shyvana (ô 3)","Annie · Gwen · Leona (hàng 2)"],
  b:["Aurora · Elise (hàng 3)","Jinx (góc trái)","Miss Fortune (ô 3)"],
  tip:"Đứng CỤM bên trái để màn sương của Gwen che cả đội (TFTAcademy). Gặp địch có chiêu diện rộng thì đứng thưa ra."
 },
 il:{
  f:["Illaoi (ô 2)","Swain (ô 3)","Olaf (ô 4)","Braum (ô 5)","Aatrox (hàng 2, sau Olaf)"],
  b:["Vayne (góc trái hàng cuối)","Kai'Sa (ô 5)","Draven (ô 6)","Twisted Fate (góc phải)"],
  tip:"Theo đội cuối của TFTAcademy. Hàng 1: Illaoi · Swain · Olaf · Braum. Aatrox (3 Rock) hàng 2 sau Olaf. Hàng cuối: Vayne góc trái, Kai'Sa · Draven · Twisted Fate góc phải."
 },
 bn:{
  f:["Baron (ô 3)","Zac (ô 4)","Braum (ô 5)","Garen (ô 6)","Taric · Ekko (hàng 2, hai bên nhạc cụ Beach Pop)"],
  b:["Syndra (hàng 3, ngay sau nhạc cụ)","Malzahar (góc phải hàng cuối)"],
  tip:"AI xếp (guide không có bàn này). Nhạc cụ Beach Pop ở hàng 2, kề Zac · Braum · Taric · Ekko · Syndra (cả 3 Beach Pop đều kề). Malzahar góc phải hàng cuối như guide Malzahar."
 }
};
const SHORT_NM={"Dr. Mundo":"Mundo","Nunu & Willump":"Nunu","Twisted Fate":"TF",Mordekaiser:"Morde"};
const SUMMON={
 Aatrox:{img:"tft16_aatrox",col:"#ec4899",badge:"Rock",tip:"Thần Tượng Hỏa Ngục (Aatrox · triệu hồi từ 3+ Rock, KHÔNG tốn ô đội hình): đặt Hàng 2, ngay sau tướng đỡ đòn chính để sống lâu. Mất Rock xuống dưới 3 là mất Aatrox."},
 "Nhạc cụ":{img:"tft19_maracas",col:"#0ea5e9",badge:"Beach Pop",tip:"Nhạc cụ Beach Pop (có từ 3 Beach Pop, KHÔNG tốn ô đội hình): tướng đứng KỀ nó được hồi máu; tướng Beach Pop kề còn thêm tốc đánh + hồi năng lượng. Đặt ở giữa cụm tướng."}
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
  4:{u:[[0,2,"Viego"],[0,3,"Olaf"],[0,4,"Yorick"],[1,0,"Mordekaiser / Garen"],[3,1,"Kayle"],[3,2,"Karthus"],[3,3,"Gnar"]],tip:"Lên 7 TỰ MỞ Kayle 4v! Olaf + Karthus + Gnar 2★ (6★) + Viego · Kayle · Yorick (3★) = 9★ TỰ MỞ MORDEKAISER. Chưa có Morde: Garen."},
  5:{u:[[0,2,"Viego"],[0,3,"Olaf"],[0,4,"Yorick"],[0,5,"Garen"],[1,0,"Mordekaiser"],[2,0,"Mel"],[3,1,"Kayle"],[3,2,"Karthus"]],tip:"XẢ TIỀN (~30v): Yorick 2★ trước, rồi Garen · Mel 2★. Gnar nghỉ, đưa đồ cho Mordekaiser. Xong tích lên 9!"},
  6:{u:[[0,2,"Viego"],[0,3,"Olaf"],[0,4,"Yorick"],[0,5,"Garen"],[1,0,"Mordekaiser"],[2,0,"Mel"],[3,1,"Kayle"],[3,2,"Karthus"],[3,3,"Nidalee"]],tip:"TB 3.43! Nidalee = 3 Biên Đạo (Viego · Garen). Roll Mordekaiser 2★. Chưa có Nidalee: Rell ở hàng đầu (TB 3.76)."},
  7:{u:[[0,1,"Rell / Rakan"],[0,2,"Viego"],[0,3,"Olaf"],[0,4,"Yorick"],[0,5,"Garen"],[1,0,"Mordekaiser"],[2,0,"Mel"],[3,1,"Kayle"],[3,2,"Karthus"],[3,3,"Nidalee"]],tip:"Cấp 10: thêm Rell (TB 2.14). Có cả Rakan: thay Kayle (TB 1.56)."}
 },
 jv:{
  0:{u:[[0,4,"Taric"],[0,5,"Olaf"],[3,6,"Gnar"]],tip:"Mở Olaf · Gnar · Taric. Gom Olaf 2★ + Gnar 2★ sớm (cần tổng 5★ Rock / Xạ Thuật Sư để mở Vayne ở Cấp 7)."},
  1:{u:[[0,4,"Taric"],[0,5,"Olaf"],[3,5,"Samira / Karthus"],[3,6,"Gnar"]],tip:"Cấp 4 ở 2-1: Gnar cầm 2 đồ của Vayne → MỞ SAMIRA. Chưa có Samira thì Karthus."},
  2:{u:[[0,4,"Taric"],[0,5,"Olaf"],[3,4,"Karthus"],[3,5,"Samira"],[3,6,"Gnar"]],tip:"Cấp 5 ở 2-5: thêm Karthus (3 Pentakill với Olaf + Gnar). Không roll."},
  3:{u:[[0,2,"Braum"],[0,3,"Annie"],[0,4,"Taric"],[0,5,"Olaf"],[3,5,"Samira"],[3,6,"Gnar"]],tip:"Cấp 6 ở 3-2: Braum + Annie thay Karthus → 4 Dũng Sĩ ở hàng 1. Không roll, tích vàng hướng 85v."},
  4:{u:[[0,2,"Braum"],[0,3,"Taric"],[0,4,"Olaf"],[0,5,"Zac"],[3,4,"Samira"],[3,5,"Gnar"],[3,6,"Vayne"]],tip:"Cấp 7 ở 3-5: mở Vayne + Zac rồi mua. Vayne lấy đồ của Gnar (bán Gnar lấy đồ, mua lại Gnar). Zac lấy đồ tank của Taric."},
  5:{u:[[0,3,"Zac"],[0,4,"Yorick"],[1,2,"Graves"],[1,3,"Nhạc cụ"],[1,4,"Olaf"],[1,5,"Aatrox"],[2,3,"Pyke / Samira"],[2,4,"Taric"],[3,0,"Gnar"],[3,1,"Vayne"]],tip:"Cấp 8 ở 4-2: XẢ TIỀN roll Vayne 2★ + Zac 2★ + Graves 2★. Nhạc cụ ở giữa 6 tướng. Aatrox chỉ có khi đủ 3 Rock (Olaf + Pyke + Vayne); chưa có Pyke thì Samira đứng thay."},
  6:{u:[[0,3,"Zac"],[0,4,"Yorick"],[1,2,"Graves"],[1,3,"Nhạc cụ"],[1,4,"Olaf"],[1,5,"Aatrox"],[2,3,"Pyke"],[2,4,"Taric"],[3,0,"Twisted Fate"],[3,1,"Vayne"],[3,6,"Gnar"]],tip:"Cấp 9: Twisted Fate vào góc trái SÁT Vayne (Tango: Vayne thêm tốc đánh), Gnar sang góc phải. Roll Pyke 2★ + TF 2★."},
  7:{u:[[0,2,"Rakan / Rell"],[0,3,"Zac"],[0,4,"Yorick"],[1,2,"Graves"],[1,3,"Nhạc cụ"],[1,4,"Olaf"],[1,5,"Aatrox"],[2,3,"Pyke"],[2,4,"Taric"],[3,0,"Twisted Fate"],[3,1,"Vayne"],[3,6,"Gnar"]],tip:"Cấp 10: thêm Rakan (TB 2.10) / Rell (TB 2.22) ở hàng đầu. Guide gốc thêm Samira ở hàng cuối (TB 2.50)."}
 },
 jh:{
  0:{u:[[0,2,"Nasus"],[1,2,"Katarina"],[3,0,"Renata"]],tip:"Mở 4 Cổ Điển (Katarina · Nasus · Renata · Samira)! Đặt đủ 4 Cổ Điển ngay từ đầu để tích giây Mê Hoặc mở Thresh."},
  1:{u:[[0,2,"Katarina"],[0,3,"Nasus"],[0,4,"Kennen / K'Sante"],[3,1,"Renata"]],tip:"Cấp 4 ở 2-1: Katarina cầm 2 đồ (của Jhin) để MỞ SAMIRA. Không roll."},
  2:{u:[[0,2,"Nasus"],[0,3,"K'Sante"],[1,2,"Katarina"],[3,0,"Renata"],[3,1,"Samira"]],tip:"Cấp 5 ở 2-5: đủ 4 Cổ Điển + K'Sante (2 Vệ Sĩ với Nasus). Samira cầm đồ Jhin."},
  3:{u:[[0,2,"K'Sante"],[0,3,"Nasus"],[0,4,"Galio / Lucian"],[1,2,"Katarina"],[3,0,"Samira"],[3,1,"Renata"]],tip:"Cấp 6 ở 3-2: thêm Lucian (hoặc Galio). Giữ vàng cho Fast 9."},
  4:{u:[[0,2,"K'Sante"],[0,3,"Nasus"],[0,4,"Thresh"],[0,5,"Galio"],[3,1,"Jhin"],[3,2,"Renata"],[3,3,"Lucian"]],tip:"Cấp 7 ở 3-6: Thresh thay Katarina, JHIN thay Samira và lấy đồ của Samira!"},
  // Cấp 8 có 2 kiểu xếp (15/12/2026): `pre` = CHƯA mở Vladimir (bắt buộc 2 hàng đầu chỉ 1 tướng, Renata còn đứng), `u` = ĐÃ mở (Vladimir thay Renata).
  // Sau khi mở: TFTAcademy + Blitz vẫn vẽ Thresh một mình hàng 1 ("you can move up units if needed"); MetaTFT (bàn cuối trận, Bạch Kim+): Nasus 41% · K'Sante 44% · Galio 24% đứng hàng 1.
  5:{u:[[0,3,"Thresh"],[2,1,"K'Sante"],[2,2,"Nasus"],[2,3,"Vladimir"],[2,4,"Galio"],[3,0,"Jhin"],[3,1,"Mel"],[3,6,"Lucian"]],tip:"ĐÃ mở Vladimir: Vladimir thay Renata, đứng hàng 3. Kiểu xếp này hết bắt buộc: cần thì kéo K'Sante · Nasus lên hàng 1 cạnh Thresh (thẻ ⬆ ở trên). Roll Jhin 2★ + Thresh 2★ rồi giữ tiền lên 9.",
     pre:{khi:"Vladimir",u:[[0,3,"Thresh"],[2,1,"K'Sante"],[2,2,"Nasus"],[2,4,"Galio"],[3,0,"Jhin"],[3,1,"Mel"],[3,2,"Renata"],[3,6,"Lucian"]],tip:"CHƯA mở Vladimir (BẮT BUỘC): 2 hàng đầu CHỈ 1 tướng (Thresh, chưa có Thresh thì Nasus), mọi tướng khác lùi xuống hàng 3–4. Renata vẫn đứng (Cổ Điển thứ 4). Giữ nguyên tới khi Vladimir mở khóa."},alt:{can:"Vladimir",mat:["K'Sante","Nasus"],nhan:"⬆ Lên hàng 1",goc:["Thresh"],gocNhan:"Một mình",title:"Kiểu kéo K'Sante + Nasus lên hàng 1 cạnh Thresh",u:[[0,2,"K'Sante"],[0,3,"Thresh"],[0,4,"Nasus"],[2,3,"Vladimir"],[2,4,"Galio"],[3,0,"Jhin"],[3,1,"Mel"],[3,6,"Lucian"]],tip:"Kéo tank lên (chỉ dùng SAU khi đã mở Vladimir): K'Sante · Nasus lên hàng 1 kẹp Thresh, Vladimir · Galio ở lại hàng 3. Khoảng 4/10 người chơi Bạch Kim+ xếp vậy (MetaTFT); guide vẫn để Thresh một mình. Ô đứng do AI chọn theo ô hay gặp nhất."}},
  6:{u:[[0,3,"Thresh"],[2,1,"K'Sante"],[2,2,"Nasus"],[2,3,"Vladimir"],[2,4,"Galio"],[3,0,"Jhin"],[3,1,"Mel"],[3,2,"Lucian"],[3,5,"Smeech / Senna"]],tip:"Cấp 9 (TB 2.12!): Smeech tự mở (9 hệ). Chưa có thì Senna / Xayah (2 Hitmaker với Lucian).",alt:{can:"Vladimir",mat:["K'Sante","Nasus"],nhan:"⬆ Lên hàng 1",goc:["Thresh"],gocNhan:"Một mình",title:"Kiểu kéo K'Sante + Nasus lên hàng 1 cạnh Thresh",u:[[0,2,"K'Sante"],[0,3,"Thresh"],[0,4,"Nasus"],[2,3,"Vladimir"],[2,4,"Galio"],[3,0,"Jhin"],[3,1,"Mel"],[3,2,"Lucian"],[3,5,"Smeech / Senna"]],tip:"Kéo tank lên (chỉ dùng SAU khi đã mở Vladimir): K'Sante · Nasus lên hàng 1 kẹp Thresh, Vladimir · Galio ở lại hàng 3. Khoảng 4/10 người chơi Bạch Kim+ xếp vậy (MetaTFT); guide vẫn để Thresh một mình. Ô đứng do AI chọn theo ô hay gặp nhất."}},
  7:{u:[[0,3,"Thresh"],[2,1,"K'Sante"],[2,2,"Nasus"],[2,3,"Vladimir"],[2,4,"Galio"],[2,5,"Rell"],[3,0,"Jhin"],[3,1,"Mel"],[3,2,"Lucian"],[3,5,"Smeech"]],tip:"Cấp 10 (TB 1.67!): thêm Rell (hoặc Rakan).",alt:{can:"Vladimir",mat:["K'Sante","Nasus"],nhan:"⬆ Lên hàng 1",goc:["Thresh"],gocNhan:"Một mình",title:"Kiểu kéo K'Sante + Nasus lên hàng 1 cạnh Thresh",u:[[0,2,"K'Sante"],[0,3,"Thresh"],[0,4,"Nasus"],[2,3,"Vladimir"],[2,4,"Galio"],[2,5,"Rell"],[3,0,"Jhin"],[3,1,"Mel"],[3,2,"Lucian"],[3,5,"Smeech"]],tip:"Kéo tank lên (chỉ dùng SAU khi đã mở Vladimir): K'Sante · Nasus lên hàng 1 kẹp Thresh, Vladimir · Galio ở lại hàng 3, Rell giữ hàng 3. Khoảng 4/10 người chơi Bạch Kim+ xếp vậy (MetaTFT); guide vẫn để Thresh một mình. Ô đứng do AI chọn theo ô hay gặp nhất."}}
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
 ah:{
  0:{u:[[0,3,"Taric"],[1,1,"Renekton"],[2,2,"Ziggs"]],tip:"Mở Ziggs · Taric · Renekton. Ziggs 2★ cầm 1 đồ → mở Kobuko. Renekton (Beach Pop) cầm 2 đồ → mở Ashe."},
  1:{u:[[0,3,"Kobuko"],[1,1,"Taric"],[2,2,"Ziggs"],[3,0,"Ashe"]],tip:"Cấp 4 ở 2-1: Ziggs + Kobuko = 2 Hyperpop, tung chiêu đủ 10 lần → MỞ LULU. Bán Renekton lấy đồ đưa Ashe."},
  2:{u:[[0,3,"Annie"],[1,1,"Taric"],[2,2,"Ziggs"],[3,0,"Ashe"],[3,1,"Lulu"]],tip:"Cấp 5 (tự lên khoảng 3-1, không mua XP): Annie + Lulu vào. Chưa mở được Lulu thì giữ Kobuko trên sân tới khi mở."},
  3:{u:[[0,3,"Annie"],[1,1,"Taric"],[2,0,"Syndra"],[2,1,"Nhạc cụ"],[2,2,"Ziggs"],[3,0,"Ashe"],[3,1,"Lulu"]],tip:"Cấp 6 ở 3-2: Syndra → 3 Beach Pop, có nhạc cụ. Đặt nhạc cụ giữa Syndra · Ziggs · Taric · Ashe · Lulu. ROLL phần vàng trên 50v tới khi Ashe · Annie · Lulu 3★."},
  4:{u:[[0,3,"Annie"],[1,0,"Zac"],[1,1,"Taric"],[2,0,"Syndra"],[2,1,"Nhạc cụ"],[2,2,"Ziggs"],[3,0,"Ashe"],[3,1,"Lulu"]],tip:"Cấp 7 (mốc 5-1): chỉ lên khi Ashe · Annie · Lulu đã 3★. Mở Zac rồi đặt hàng 2 trái, kề nhạc cụ."},
  5:{u:[[0,3,"Annie"],[1,0,"Zac"],[1,1,"Taric"],[1,6,"Yorick"],[2,0,"Syndra"],[2,1,"Nhạc cụ"],[2,2,"Ziggs"],[3,0,"Ashe"],[3,1,"Lulu"]],tip:"Cấp 8 (mốc 5-6): thêm Yorick → 4 Dũng Sĩ (Annie · Taric · Zac · Yorick)."},
  6:{u:[[0,3,"Annie"],[1,0,"Zac"],[1,1,"Taric"],[1,6,"Yorick"],[2,0,"Syndra"],[2,1,"Nhạc cụ"],[2,2,"Ziggs"],[3,0,"Ashe"],[3,1,"Lulu"],[3,2,"Taliyah / Graves"]],tip:"Cấp 9 (mốc 6-5): thêm Taliyah (cần mở khóa) hoặc Graves → 5 Beach Pop. Ô đứng của con thứ 9 do AI xếp (guide không có bàn Cấp 9)."},
  7:{u:[[0,3,"Annie"],[0,4,"Nidalee"],[1,0,"Zac"],[1,1,"Taric"],[1,6,"Yorick"],[2,0,"Syndra"],[2,1,"Nhạc cụ"],[2,2,"Ziggs"],[3,0,"Ashe"],[3,1,"Lulu"],[3,2,"Taliyah"]],tip:"Cấp 10: thêm Nidalee (3 Biên Đạo với Lulu + Syndra). Rất ít ván tới đây."}
 },
 gf:{
  0:{u:[[0,2,"Elise"],[0,3,"Sett"],[3,6,"Ezreal"]],tip:"Đánh tướng mạnh để THẮNG: Elise + Sett chắn, Ezreal cầm đồ AD hộ Xayah."},
  1:{u:[[0,2,"Elise"],[0,3,"Sett"],[3,5,"Lucian"],[3,6,"Ezreal"]],tip:"Đội mở đầu của TFTAcademy: 2 Hát Chính (Elise · Sett) + 2 Encore (Lucian · Ezreal). Ezreal: Shojin + Vô Cực."},
  2:{u:[[0,2,"Elise"],[0,3,"Sett"],[3,4,"Lucian"],[3,5,"Ezreal"],[3,6,"Xayah"]],tip:"Có Xayah là đặt lên sân NGAY và để suốt: bắt đầu đếm để mở Wukong · Janna · Lee Sin. Xayah lấy đồ của Ezreal."},
  3:{u:[[0,2,"K'Sante"],[0,3,"Sett"],[0,4,"Galio"],[3,4,"Lucian"],[3,5,"Ezreal"],[3,6,"Xayah"]],tip:"3 Heartsteel + 2 Jazz + 2 Hát Chính + 2 Hitmaker. Giữ 50v: mỗi vòng +5 lợi tức để mở Janna."},
  4:{u:[[0,1,"K'Sante"],[0,3,"Lee Sin / Sett"],[0,4,"Wukong"],[3,3,"Lucian"],[3,4,"Alune / Ezreal"],[3,5,"Janna"],[3,6,"Xayah"]],tip:"Wukong · Janna · Lee Sin mở con nào đặt con đó. Đủ 4 Cổ Phong → chọn Cuộn. Sett · Ezreal · K'Sante · Janna cùng sân → mở Alune."},
  5:{u:[[0,0,"K'Sante"],[0,1,"Leona"],[0,3,"Lee Sin"],[0,4,"Wukong"],[3,0,"Miss Fortune"],[3,4,"Alune"],[3,5,"Janna"],[3,6,"Xayah"]],tip:"Roll tới Xayah 2★ + Wukong 2★ rồi DỪNG, phi lên 9. Thiếu Lee Sin (chỉ 3 Cổ Phong) yếu hẳn: TB 6.97 so với 5.69."},
  6:{u:[[0,0,"K'Sante"],[0,1,"Leona"],[0,2,"Dr. Mundo"],[0,3,"Lee Sin"],[0,4,"Wukong"],[3,0,"Miss Fortune"],[3,4,"Alune"],[3,5,"Janna"],[3,6,"Xayah"]],tip:"Đội hình của guide (TB 3.44): 4 Cổ Phong + 3 Quản Lý + 2 Vệ Sĩ + 2 Hitmaker."},
  7:{u:[[0,0,"K'Sante"],[0,1,"Leona"],[0,2,"Dr. Mundo"],[0,3,"Lee Sin"],[0,4,"Wukong"],[0,5,"Rell / Rakan"],[3,0,"Miss Fortune"],[3,4,"Alune"],[3,5,"Janna"],[3,6,"Xayah"]],tip:"Thêm Rakan (TB 1.54) hoặc Rell (1.86). Cầm Cuộn Quái Thú: cứ thắng là lên Cấp 11 → 99,7% về nhất. Ô của con thứ 10 do AI xếp."}
 },
 io:{
  0:{u:[[0,2,"Annie"],[0,3,"Elise"],[3,0,"Yunara"]],tip:"3 Ionic Spark ngay từ đầu. Yunara cầm đồ Jinx."},
  1:{u:[[0,2,"Annie"],[0,3,"Elise"],[0,4,"Sett"],[3,0,"Yunara"]],tip:"3 Ionic Spark + 2 Hát Chính. Annie 2★ cầm 1 món → MỞ TIBBERS."},
  2:{u:[[0,2,"Tibbers / Briar"],[0,3,"Annie"],[0,4,"Elise"],[3,0,"Yunara"],[3,1,"Lux"]],tip:"Cấp 5 đã đủ 5 Ionic Spark (có Tibbers: TB 3.84, thắng 83%)."},
  3:{u:[[0,2,"Tibbers / Briar"],[0,3,"Annie"],[0,4,"Elise"],[3,0,"Yunara"],[3,1,"Lux"],[3,2,"Ziggs"]],tip:"Giữ 5 Ionic Spark + Ziggs. Yunara đủ 3 món → lên Cấp 7 là MỞ JINX. Mua sẵn Briar."},
  4:{u:[[0,1,"Briar / Shyvana"],[0,2,"Tibbers"],[0,3,"Annie"],[0,4,"Elise"],[3,0,"Jinx"],[3,1,"Lux"],[3,2,"Yunara"]],tip:"7 IONIC SPARK: cứ 2 trận được vàng + 1 vật phẩm. Encore = nhân bản tướng Ionic Spark → để dành cho Shyvana / Jinx. Có lõi Nhạc Hội: bắt đầu gom chữ ký."},
  5:{u:[[0,1,"Tibbers"],[0,2,"Shyvana"],[1,0,"Annie"],[1,1,"Gwen"],[1,2,"Leona / Miss Fortune"],[2,1,"Aurora"],[2,2,"Elise"],[3,0,"Jinx"]],tip:"Roll tới Jinx 2★ + Shyvana 2★ rồi DỪNG. Vẫn giữ đủ 7 Ionic Spark. Chưa mở được Gwen: giữ Lux / Briar, Aurora cầm hộ đồ."},
  6:{u:[[0,1,"Tibbers"],[0,2,"Shyvana"],[1,0,"Annie"],[1,1,"Gwen"],[1,2,"Leona"],[2,1,"Aurora"],[2,2,"Elise"],[3,0,"Jinx"],[3,2,"Miss Fortune"]],tip:"Đội hình của guide: 7 Ionic Spark + Leona + Miss Fortune (TB 4.13). Đứng cụm cho Gwen che."},
  7:{u:[[0,1,"Tibbers"],[0,2,"Shyvana"],[0,3,"Dr. Mundo / Rakan / Rell"],[1,0,"Annie"],[1,1,"Gwen"],[1,2,"Leona"],[2,1,"Aurora"],[2,2,"Elise"],[3,0,"Jinx"],[3,2,"Miss Fortune"]],tip:"KHÔNG có lõi Nhạc Hội: thêm Rakan (TB 1.94) / Dr. Mundo (2.35). Encore + vàng dư → Shyvana / Jinx 3★. Ô của con thứ 10 do AI xếp.",
   alt:{gocNhan:"Thường",goc:["Dr. Mundo"],mat:["Briar","Lux","Yunara"],nhan:"🎲 10 Ionic",title:"CHỈ khi có lõi Nhạc Hội Muôn Màu Ionic Spark và đã gom đủ chữ ký (10 vòng có 7 Ionic Spark)",
    u:[[0,1,"Tibbers"],[0,2,"Shyvana"],[1,0,"Annie"],[1,1,"Gwen"],[1,2,"Briar"],[2,1,"Aurora"],[2,2,"Elise"],[3,0,"Jinx"],[3,1,"Lux"],[3,2,"Yunara"]],tip:"CHỈ KHI có lõi Nhạc Hội + đủ chữ ký: đặt cả 10 Ionic Spark → 93% về nhất, 1★ cũng được. Không có lõi đó thì KHÔNG được mốc 10, đừng xếp kiểu này. Ô đứng do AI xếp."}}
 },
 il:{
  0:{u:[[0,2,"Olaf"],[0,3,"Illaoi"],[3,0,"Gnar"]],tip:"Illaoi + Olaf hàng 1, Gnar góc trái hàng cuối. Gom Illaoi 2★ sớm."},
  1:{u:[[0,2,"Sett"],[0,3,"Illaoi"],[3,0,"Gnar"],[3,5,"Draven"]],tip:"2 Illbeats (Illaoi + Draven): mở Bàn Phối Nhạc, giai đoạn 2–3 dồn Decibel vào VÀNG (guide MetaTFT). Gnar cầm hộ đồ Draven."},
  2:{u:[[0,2,"Illaoi"],[0,3,"Olaf"],[0,4,"Braum"],[3,4,"Kai'Sa"],[3,5,"Draven"]],tip:"3 Illbeats (Illaoi · Braum · Draven). Illaoi không cần đồ: đồ cho Draven, Kai'Sa, Braum."},
  3:{u:[[0,1,"Illaoi"],[0,2,"Swain"],[0,3,"Olaf"],[0,4,"Braum"],[3,4,"Kai'Sa"],[3,5,"Draven"]],tip:"Xếp sẵn như đội cuối: hàng 1 Illaoi · Swain · Olaf · Braum, Kai'Sa + Draven góc phải. Ôm 50–70v cho Illaoi tích Danh Vọng."},
  4:{u:[[0,1,"Illaoi"],[0,2,"Swain"],[0,3,"Olaf"],[0,4,"Braum"],[1,3,"Aatrox"],[3,0,"Vayne"],[3,4,"Kai'Sa"],[3,5,"Draven"]],tip:"Mở Vayne → 3 Rock (Vayne · Olaf · Swain) có Aatrox, đặt hàng 2 sau Olaf. Roll phần vàng trên 50v tới khi Draven + Kai'Sa 3★."},
  5:{u:[[0,1,"Illaoi"],[0,2,"Swain"],[0,3,"Olaf"],[0,4,"Braum"],[1,3,"Aatrox"],[3,0,"Vayne"],[3,4,"Kai'Sa"],[3,5,"Draven"],[3,6,"Twisted Fate"]],tip:"Đội cuối của TFTAcademy: thêm Twisted Fate (4 Xạ Thuật Sư) góc phải cạnh Draven."},
  6:{u:[[0,1,"Illaoi"],[0,2,"Swain"],[0,3,"Olaf"],[0,4,"Braum"],[1,3,"Aatrox"],[3,0,"Vayne"],[3,4,"Kai'Sa"],[3,5,"Draven"],[3,6,"Twisted Fate"],[3,1,"Yuumi / Mel / Rell"]],tip:"Cấp 9: Yuumi (4 Illbeats) / Mel đứng hàng cuối cạnh Vayne; chọn Rell thì đặt hàng 1 bên phải Braum. Ô của con thứ 9 do AI xếp."},
  7:{u:[[0,1,"Illaoi"],[0,2,"Swain"],[0,3,"Olaf"],[0,4,"Braum"],[1,3,"Aatrox"],[3,0,"Vayne"],[3,4,"Kai'Sa"],[3,5,"Draven"],[3,6,"Twisted Fate"],[0,5,"Rell"],[3,1,"Yuumi / Mel"]],tip:"Cấp 10: Rell hàng 1 + Yuumi / Mel hàng cuối. Ô của 2 con này do AI xếp."}
 },
 bn:{
  0:{u:[[0,3,"Kennen"],[3,2,"Neeko"],[3,4,"Lux"]],tip:"Đầu trận: Kennen chắn, Neeko + Lux (2 Phi Thường) đứng sau. Thấy Malzahar là mua."},
  1:{u:[[0,3,"Amumu"],[3,2,"Neeko"],[3,4,"Lux"],[3,6,"Malzahar"]],tip:"Bàn đầu trận MetaTFT (TB 3.98, thắng 64%): 3 Phi Thường. Neeko cầm hộ đồ Malzahar khi chưa có Malzahar."},
  2:{u:[[0,3,"Braum"],[0,4,"Ekko"],[3,2,"Neeko"],[3,4,"Lux"],[3,6,"Malzahar"]],tip:"Bàn MetaTFT ở Cấp 5 (TB 4.43, thắng 67%). Lux cầm hộ đồ Syndra."},
  3:{u:[[0,2,"Amumu"],[0,3,"Braum"],[0,4,"Ekko"],[3,4,"Lux"],[3,5,"Syndra"],[3,6,"Malzahar"]],tip:"AI đổi Neeko → Syndra để gom Syndra sớm (bàn gốc MetaTFT có Neeko, TB 4.30)."},
  4:{u:[[0,3,"Zac"],[0,4,"Braum"],[1,2,"Taric"],[1,3,"Nhạc cụ"],[1,4,"Ekko"],[2,3,"Syndra"],[3,5,"Lux"],[3,6,"Malzahar"]],tip:"3 Beach Pop (Syndra · Zac · Taric) → có nhạc cụ Beach Pop: đặt hàng 2, kề Zac · Braum · Taric · Ekko · Syndra. Ô đứng do AI xếp.",
     pre:{khi:"Zac",u:[[0,3,"Annie"],[0,4,"Braum"],[1,3,"Taric"],[1,4,"Ekko"],[2,3,"Syndra"],[3,5,"Lux"],[3,6,"Malzahar"]],tip:"CHƯA mở Zac: Annie đứng thay (Syndra · Taric · Ekko · Braum · Annie = 5 Beach Pop / Dũng Sĩ khác nhau) → mở Zac. Mới 2 Beach Pop nên chưa có nhạc cụ Beach Pop."}},
  5:{u:[[0,2,"Baron Nashor"],[0,3,"Zac"],[0,4,"Braum"],[1,2,"Taric"],[1,3,"Nhạc cụ"],[1,4,"Ekko"],[2,3,"Syndra"],[3,6,"Malzahar"]],tip:"ĐÃ mở Baron: Baron (chiếm 2 ô đội hình) đứng hàng 1. Ô đứng do AI xếp.",
     pre:{khi:"Baron Nashor",u:[[0,2,"Garen"],[0,3,"Zac"],[0,4,"Braum"],[1,2,"Taric"],[1,3,"Nhạc cụ"],[1,4,"Ekko"],[2,3,"Syndra"],[3,5,"Lux"],[3,6,"Malzahar"]],tip:"CHƯA mở Baron: Garen (cầm hộ đồ Baron) + Lux đứng thay. Mua đủ 5 nhạc cụ Baron để trên ghế."}},
  6:{u:[[0,2,"Baron Nashor"],[0,3,"Zac"],[0,4,"Braum"],[1,2,"Taric"],[1,3,"Nhạc cụ"],[1,4,"Ekko"],[2,3,"Syndra"],[0,5,"Garen"],[3,6,"Malzahar"]],tip:"Garen vào lại (2 Biên Đạo với Syndra). Ô đứng do AI xếp.",
     pre:{khi:"Baron Nashor",u:[[0,2,"Garen"],[0,3,"Zac"],[0,4,"Braum"],[1,2,"Taric"],[1,3,"Nhạc cụ"],[1,4,"Ekko"],[2,3,"Syndra"],[0,5,"Nidalee"],[3,5,"Lux"],[3,6,"Malzahar"]],tip:"CHƯA mở Baron ở Cấp 9: Garen + Lux + Nidalee đứng thay."}},
  7:{u:[[0,1,"Nidalee"],[0,2,"Baron Nashor"],[0,3,"Zac"],[0,4,"Braum"],[1,2,"Taric"],[1,3,"Nhạc cụ"],[1,4,"Ekko"],[2,3,"Syndra"],[0,5,"Garen"],[3,6,"Malzahar"]],tip:"Cấp 10: thêm Nidalee (3 Biên Đạo: Syndra · Garen · Nidalee). Ô đứng do AI xếp.",
     pre:{khi:"Baron Nashor",u:[[0,1,"Nidalee"],[0,2,"Garen"],[0,3,"Zac"],[0,4,"Braum"],[1,2,"Taric"],[1,3,"Nhạc cụ"],[1,4,"Ekko"],[2,3,"Syndra"],[3,4,"Neeko"],[3,5,"Lux"],[3,6,"Malzahar"]],tip:"CHƯA mở Baron ở Cấp 10: Lux + Neeko đứng thay (4 Phi Thường với Malzahar · Ekko)."}}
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
  ["Lên Cấp 6 ở 3-2 · Thay Annie = Yorick nếu ra sớm (chưa có: Swain / Camille)","Roll nhẹ (~10v) nếu thiếu cặp 2★ Olaf / Gnar / Karthus","Đội 4 Pentakill sẽ TỰ MỞ KAYLE ngay khi lên Cấp 7!"],
  ["Lên Cấp 7 ở 3-5 · Mua Kayle + Yorick (6 Pentakill)","Olaf + Gnar + Karthus 2★ (6★) + Viego · Kayle · Yorick (3★) = 9★ MỞ MORDEKAISER!","Gặp Garen · Mel thì giữ trên ghế cho Cấp 8"],
  ["XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~30v)!","Yorick 2★ trước (1★ TB 5.73 · 2★ TB 3.83), rồi Garen · Mel 2★ → DỪNG ROLL!","Morde: Huyết Kiếm + Áo Choàng Bóng Tối + Cuồng Đao · Mel: Bùa Xanh + Morello + Hư Vô"],
  ["Lên Cấp 9 ở 5-2 · Roll Mordekaiser 2★ (~36v) (1★ TB 5.57 · 2★ TB 2.76)","Thêm Nidalee (3 Biên Đạo, TB 3.43)","Chưa có Nidalee: Rell (2 R&B với Mel, TB 3.76)"],
  ["Lên Cấp 10: thêm Rell (TB 2.14)","Có Rakan: thay Kayle (TB 1.56)","Mordekaiser 2★ + Nidalee 2★ rất dễ Top 1"]
 ],
 jv:[
  ["CHỐT khi mở Olaf · Gnar · Taric và có Cung Gỗ / Kiếm B.F. (đồ AD)","Gom Olaf 2★ + Gnar 2★ (cần 5★ Rock / Xạ Thuật Sư để mở Vayne)","Ghép đồ AD + đồ tank NGAY để thắng sớm (TFTAcademy)"],
  ["Lên Cấp 4 ở 2-1 · KHÔNG roll","Gnar cầm 2 đồ của Vayne → MỞ SAMIRA","Taric cầm hộ đồ tank của Zac"],
  ["Lên Cấp 5 ở 2-5 · Thêm Karthus (3 Pentakill)","KHÔNG roll · Tích 50v","Mua tự nhiên cho Olaf · Gnar lên 2★"],
  ["Lên Cấp 6 ở 3-2 · Braum + Annie thay Karthus (4 Dũng Sĩ)","KHÔNG roll · Tích vàng hướng 85v (mở Pyke ở Cấp 7)","Giữ sẵn 1 tướng Dũng Sĩ / Beach Pop thứ 5 (Yorick / Gragas / Renekton) để mở Zac"],
  ["Lên Cấp 7 ở 3-5 · MỞ Vayne (5★ Rock / Xạ Thuật Sư) + MỞ Zac (5 Dũng Sĩ / Beach Pop khác nhau)","Kết thúc 1 vòng với ≥ 85v → MỞ PYKE · gần như KHÔNG roll","Mua được Vayne: bán Gnar lấy đồ đưa Vayne rồi mua lại Gnar · Zac lấy đồ của Taric"],
  ["Lên Cấp 8 ở 4-2 · XẢ TIỀN: Vayne 2★ + Zac 2★ + Graves 2★","Đội: Zac · Yorick · Graves · Olaf · Pyke · Taric · Gnar · Vayne (chưa có Pyke: Samira)","Nhạc cụ ở giữa cụm tank · Aatrox hàng 2"],
  ["Lên Cấp 9 (5-1 → 5-5) · Thêm Twisted Fate SÁT Vayne","Roll Pyke 2★ + TF 2★","Dừng ở Cấp 8: TB 6.17 · lên được Cấp 9: TB 3.75 → PHẢI lên 9"],
  ["Lên Cấp 10 · Thêm Rakan / Rell (TB 2.1–2.2)","Hoặc Samira (4 Xạ Thuật Sư + 3 Ngoại Đạo, TB 2.50)","TF luôn sát Vayne"]
 ],
 jh:[
  ["CHỐT khi mở 3–4 Cổ Điển (Katarina · Nasus · Renata · Samira) hoặc ra Lưu Danh Nhà Hát / Khiên Đơn Đấu","Đặt đủ 4 Cổ Điển ngay từ đầu (tích giây Mê Hoặc mở Thresh)","Đi chợ: lấy Kiếm B.F."],
  ["Lên Cấp 4 ở 2-1 · KHÔNG roll","Katarina cầm 2 đồ của Jhin → MỞ SAMIRA","Ghép Kiếm Tử Thần / Vô Cực sớm giữ máu"],
  ["Lên Cấp 5 ở 2-5 · Thêm K'Sante (2 Vệ Sĩ với Nasus)","Samira cầm đồ Jhin · KHÔNG roll","Tích vàng (Fast 9)"],
  ["Lên Cấp 6 ở 3-2 · Thêm Galio (thống kê tốt hơn, TB 3.62) hoặc Lucian (3.72)","Giữ vàng, chỉ roll khi sắp mất chuỗi thắng/thua","Đủ 4 Cổ Điển suốt trận"],
  ["Lên Cấp 7 ở 3-6 · Thresh thay Katarina, Jhin thay Samira (lấy đồ Samira)","Thêm Galio (2 Hát Chính + 2 Jazz)","Giữ trên 20v"],
  ["Lên Cấp 8 ở 4-2 · thêm Mel · xếp như bàn cờ trên (chỉ Thresh ở 2 hàng đầu) → mở Vladimir (thay Renata)","Roll Jhin 2★ + Thresh 2★ → DỪNG, giữ tiền lên 9 · KHÔNG mở được Vladimir → giữ Renata (Cổ Điển thứ 4), vẫn thêm Mel","Vladimir: Quỷ Thư Morello + Găng Bảo Thạch + Ngọn Giáo Shojin"],
  ["Lên Cấp 9 sớm nhất có thể · Smeech tự mở (9 hệ)","Chưa có Smeech: Senna / Xayah (2 Hitmaker với Lucian)","Smeech: Huyết Kiếm + Sterak + Quyền Năng"],
  ["Lên Cấp 10 · Thêm Rell / Rakan","Nâng Vladimir · Mel lên 2★ nếu dư tiền","Thresh đứng một mình hàng đầu (theo guide; đã mở Vladimir thì không bắt buộc)"]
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
 ah:[
  ["CHỐT khi có Ziggs 2★ sớm + mảnh Nước Mắt / Gậy (TFTAcademy)","Ziggs 2★ cầm 1 đồ → mở Kobuko · Renekton cầm 2 đồ → mở Ashe","Đi chợ: Nước Mắt, Gậy Quá Khổ, Kiếm B.F."],
  ["Cấp 4 ở 2-1 · KHÔNG roll · KHÔNG mua XP","Đặt Ziggs + Kobuko (2 Hyperpop): tung chiêu 10 lần → MỞ LULU","Ziggs cầm hộ đồ của Lulu · Bán Renekton lấy đồ đưa Ashe"],
  ["KHÔNG mua XP: tự lên Cấp 5 khoảng 3-1 · Tích 50v","Lulu vào thay Kobuko · Bán Ziggs lấy đồ đưa Lulu rồi mua lại Ziggs","Annie cầm đồ tank (Thú Tượng + Vương Miện Hoàng Gia)"],
  ["Lên Cấp 6 ở 3-2 · Thêm Syndra (3 Beach Pop → có nhạc cụ)","ROLL phần vàng TRÊN 50v tới khi Ashe · Annie · Lulu 3★","Máu thấp: roll sâu hơn để cả đội lên 2★ trước"],
  ["CHỈ lên Cấp 7 khi Ashe · Annie · Lulu đã 3★ (mốc 5-1)","Đặt đủ 5 Beach Pop / Dũng Sĩ khác nhau → MỞ ZAC","Zac đứng hàng 2 trái, kề nhạc cụ"],
  ["Lên Cấp 8 (mốc 5-6) · Thêm Yorick (4 Dũng Sĩ)","Roll nhẹ nâng Zac 2★","Dừng ở Cấp 7: TB 5.27 · tới Cấp 8: TB 3.38 → cố lên 8"],
  ["Lên Cấp 9 (mốc 6-5) · Thêm Taliyah (đã mở khóa) hoặc Graves","5 Beach Pop → thêm nhạc cụ thứ 2","Đồ AP dư gắn cho Taliyah (TFTAcademy)"],
  ["Lên Cấp 10 nếu dư vàng · Thêm Nidalee (3 Biên Đạo)","Số liệu Cấp 10 rất ít ván","Giữ Annie một mình ở hàng đầu"]
 ],
 gf:[
  ["Mua tướng mạnh để THẮNG: Elise · Sett · Ezreal · Lucian","Ghép Ngọn Giáo Shojin / Vô Cực Kiếm cho Ezreal cầm hộ","CHỈ theo bài này khi có Xayah sớm (trước vòng 3-4) và đang thắng"],
  ["Lên Cấp 4 ở 2-1 · KHÔNG roll · Giữ chuỗi thắng","Thấy Xayah ở shop là MUA (4v, bán lại không lỗ)","Đi chợ: Shojin / Vô Cực / Đai / Giáp Lưới"],
  ["Lên Cấp 5 ở 2-5 · Có Xayah: đặt lên sân NGAY, lấy đồ của Ezreal","Tích đủ 50v: lợi tức khi có Xayah trên sân → mở Janna","Tới vòng 3-4 chưa có Xayah, hoặc chuỗi thua → BỎ bài này, về bài thường"],
  ["Lên Cấp 6 ở 3-2 · KHÔNG roll · ôm 50v (25 lợi tức = 5 vòng ôm 50v)","Xayah luôn trên sân: 25.000 sát thương → WUKONG · 40 sát thương lên người chơi → LEE SIN","K'Sante + Galio vào (3 Heartsteel, 2 Jazz)"],
  ["Lên Cấp 7 ở 3-5 · KHÔNG roll · mở con nào đặt con đó","Đủ 4 CỔ PHONG → chọn Cuộn: đang thắng + máu cao = QUÁI THÚ (đường lên Cấp 11) · còn lại = THỈNH NGUYỆN (an toàn)","⚠ Quái Thú: thua 2 trận người chơi LIÊN TIẾP là bị loại luôn!"],
  ["Lên Cấp 8 ở 4-2 · Roll (~32v) tới Xayah 2★ + Wukong 2★ → DỪNG","PHẢI đủ 4 Cổ Phong (thiếu Lee Sin: TB 6.97)","Dừng ở Cấp 8: TB 6.61 → giữ vàng phi lên 9"],
  ["Lên Cấp 9 (5-2) · Thêm Dr. Mundo · Roll (~35v) nâng Janna · Lee Sin · Leona 2★","Lee Sin: Huyết Kiếm + Sterak + Cuộn","Dừng ở Cấp 9: TB 4.35 · Cấp 10: 2.14 · Cấp 11: 1.00 → cố lên tiếp"],
  ["Lên Cấp 10 (6-5) · Thêm Rakan / Rell","Cầm Cuộn Quái Thú: mỗi trận thắng được rất nhiều XP → thắng liên tiếp là lên CẤP 11","Lên Cấp 11: thêm 1 tướng 5–7v nữa (99,7% về nhất)"]
 ],
 io:[
  ["Mua Elise · Yunara · Annie (3 Ionic Spark) lên 2★","Ghép Cuồng Đao đầu tiên cho Yunara (hộ Jinx)","Không ra lõi Ionic Spark → đi bài Smeech (mở giống hệt)"],
  ["Lên Cấp 4 ở 2-1 · Thêm Sett (2 Hát Chính)","Annie 2★ cầm 1 món đồ tank → MỞ TIBBERS","Yunara: Cuồng Đao + Vô Cực + Cung Xanh"],
  ["Lên Cấp 5 ở 2-5 · 5 Ionic Spark (thêm Lux + Tibbers / Briar)","KHÔNG roll · Tích 50v","Giữ chuỗi thắng: Ionic Spark bật càng sớm càng nhanh mở Gwen"],
  ["Lên Cấp 6 ở 3-2 · Giữ 5 Ionic Spark + Ziggs","Yunara ĐỦ 3 món → Cấp 7 mở Jinx","Mua sẵn Briar (Ionic Spark thứ 6)"],
  ["Lên Cấp 7 ở 3-5 (đang thắng đậm thì lên sớm) → MỞ JINX = 7 IONIC SPARK","Cứ 2 trận được vàng + 1 vật phẩm. ENCORE: để dành nhân bản Shyvana / Jinx","Có lõi Nhạc Hội: GIỮ đủ 7 Ionic Spark 10 vòng, đừng bán Briar · Lux · Yunara"],
  ["Lên Cấp 8 ở 4-2 · Roll (~36v) tới Jinx 2★ + Shyvana 2★ → DỪNG","Gwen thay Lux / Briar · vẫn đủ 7 Ionic Spark","Dừng ở Cấp 8: TB 6.29 → giữ vàng phi lên 9"],
  ["Lên Cấp 9 (5-2) · Thêm Miss Fortune (2 Hitmaker với Jinx)","Roll (~36v) nâng Gwen · Miss Fortune 2★","Encore dồn vào con 4v nhiều bản nhất (Shyvana / Jinx / Aurora)"],
  ["Lên Cấp 10 · Thường: thêm Rakan / Dr. Mundo (TB ~2)","Có lõi Nhạc Hội + đủ chữ ký: đặt CẢ 10 IONIC SPARK (bấm thẻ 🎲 10 Ionic) → 93% về nhất","Vàng dư + Encore → Shyvana / Jinx 3★ (khoảng 3/100 ván ra tướng 4–5v 3★)"]
 ],
 il:[
  ["Mua Illaoi (gom 2★ sớm) · Olaf · Gnar","Ghép Vô Cực Kiếm (Kiếm B.F. + Găng) cho Draven, Cuồng Đao cho Kai'Sa","CHỈ theo bài này khi Illaoi 2★ sớm + có Draven / Kai'Sa + đang thắng"],
  ["Lên Cấp 4 ở 2-1 · KHÔNG roll · Giữ chuỗi thắng","2 Illbeats (Illaoi + Draven): Bàn Phối Nhạc dồn vào VÀNG ở giai đoạn 2–3 (guide MetaTFT)","Gnar cầm hộ đồ Draven"],
  ["Lên Cấp 5 ở 2-5 · KHÔNG roll · Tích 50v","3 Illbeats (Illaoi · Braum · Draven) · Kai'Sa vào","Illaoi KHÔNG cần đồ: đồ cho Draven → Kai'Sa → Braum"],
  ["Lên Cấp 6 ở 3-2 · KHÔNG roll · ÔM 50–70v","Illaoi tung chiêu được Danh Vọng theo vàng đang giữ (tối đa 70v); đủ Danh Vọng thì mỗi lần tung chiêu ra vàng","Gom Draven · Kai'Sa · Olaf 2★ → Cấp 7 mở Vayne"],
  ["Lên Cấp 7 ở 3-6 · ROLL phần vàng trên 50v tới khi Draven + Kai'Sa 3★","Từ 4-1: Bàn Phối Nhạc chuyển sang MÁU cho Braum (guide MetaTFT)","Mở Vayne → 3 Rock, có Aatrox"],
  ["Lên Cấp 8 KHI Draven + Kai'Sa đã 3★ (rank thấp: về nhất 38%)","Thêm Twisted Fate (4 Xạ Thuật Sư) · roll nhẹ Vayne 2★","Máu ≤ 40 mà chưa đủ 3★: roll sâu, đừng ôm vàng"],
  ["Lên Cấp 9 · Thêm Yuumi (4 Illbeats) / Mel / Rell","Rank thấp: Cấp 9 về nhất 50–59%","Đồ dư cho Vayne (Cuồng Đao · Thủy Quái · Cung Xanh)"],
  ["Lên Cấp 10 nếu dư vàng · Yuumi + Rell / Mel + Rell","Rất ít ván tới đây","Illaoi đã thành Đĩa Bạch Kim thì vẫn ra vàng mỗi lần tung chiêu"]
 ],
 bn:[
  ["Mua Phi Thường (Neeko · Lux) + Kennen / Lillia","Ghép đồ Gậy cho Malzahar (Găng Bảo Thạch · Mũ Rabadon)","CHỈ theo bài này khi có Malzahar + Syndra sớm + đồ Gậy + đang thắng"],
  ["Lên Cấp 4 ở 2-1 · KHÔNG roll · Giữ chuỗi thắng","Neeko cầm hộ đồ Malzahar · Amumu cầm hộ đồ Braum","Thấy Malzahar · Syndra (3v) là mua, giữ trên ghế"],
  ["Lên Cấp 5 ở 2-5 · KHÔNG roll · Tích 50v","Braum + Ekko vào (3 Phi Thường)","Lux cầm hộ đồ Syndra"],
  ["Lên Cấp 6 ở 3-2 · KHÔNG roll · Tích 50v","Đồ Malzahar xong trước 4-1 · Thấy NHẠC CỤ BARON ở shop là mua từ giờ (tool khoanh ♪)","Mua sẵn Taric + Annie: Cấp 7 cần 5 Beach Pop / Dũng Sĩ khác nhau để mở Zac"],
  ["Lên Cấp 7 ở 3-6 · ROLL phần vàng trên 50v tới khi Malzahar + Syndra 3★","Thấy NHẠC CỤ BARON ở shop là MUA (tool khoanh): Trống · Phong Cầm · Cello · Trumpet · Sứ Giả Khe Nứt","Đủ 5 Beach Pop / Dũng Sĩ khác nhau → mở Zac"],
  ["Lên Cấp 8 KHI Malzahar + Syndra đã 3★","Đủ 5 nhạc cụ Baron + Malzahar gây 60.000 sát thương → MỞ BARON 7v (chiếm 2 ô)","Chưa mở Baron: Garen + Lux đứng thay · Garen cầm hộ đồ Baron"],
  ["Lên Cấp 9 · Garen vào lại (2 Biên Đạo với Syndra)","Rank thấp: Malzahar + Syndra 3★ + Baron ở Cấp 9 về nhất 58% (177 ván)","Baron: Vô Cực Kiếm · Bàn Tay Công Lý · Kiếm Tử Thần"],
  ["Lên Cấp 10 nếu dư vàng · Thêm Nidalee (3 Biên Đạo)","Rất ít ván tới đây","Giữ nhạc cụ Beach Pop kề Syndra · Zac · Taric"]
 ]
};
const GRP={jh:"ad",ah:"ad",ky:"ap",jv:"ad",mk:"ap",sm:"ad",gf:"ad",io:"ad",il:"ad",bn:"ap"};
const AP=["Đồ AP"],AD=["Đồ AD"],TK=["Đồ chống chịu"];
// Mốc giai đoạn RIÊNG từng bài (ghi đè ROWS[i].r khi đang chọn bài đó). Bài reroll lên cấp chậm hơn mốc chung!
const RT={
 jv:[null,null,null,null,null,"4-2 → 4-7 (roll Vayne · Zac · Graves 2★)","5-1 / 5-5","6-6+"],
 ah:[null,null,"3-1 (tự lên, KHÔNG mua XP)","3-2 → 4-7 (roll trên 50v tới khi đủ 3★)","5-1 (khi Ashe · Annie · Lulu đã 3★)","5-6","6-5","7-1+"],
 jh:[null,null,null,null,"3-6 → 4-1 (Thresh thay Katarina)","4-2 → 4-7 (roll Jhin + Thresh 2★ rồi DỪNG)","5-1 / sớm nhất có thể",null],
 gf:[null,null,null,null,null,"4-2 → 5-1 (roll Xayah · Wukong 2★ rồi DỪNG)","5-2 (phi lên 9)","6-5 (Quái Thú: thắng liên tiếp → Cấp 11)"],
 io:[null,null,null,null,null,"4-2 → 5-1 (roll Jinx · Shyvana 2★ rồi DỪNG)","5-2 (phi lên 9)","6-6"],
 il:[null,null,null,null,"3-6 → 4-7 (roll trên 50v tới khi Draven · Kai'Sa 3★)","5-1 / 5-6 (khi Draven · Kai'Sa đã 3★)","6-5","7-1+"],
 bn:[null,null,null,null,"3-6 → 4-7 (roll trên 50v tới khi Malzahar · Syndra 3★)","5-1 / 5-6 (khi Malzahar · Syndra đã 3★)","6-6","7-1+"]
};
const rowR=(b,i)=>(RT[b]&&RT[b][i])||(ROWS[i]?ROWS[i].r:"");
const ROWS=[
 {l:"Cấp 1–2",r:"1-1 → 1-4",g:["KHÔNG roll","Chốt 1 bài khi ĐỦ When to play","Ashe (reroll) bậc S · Kayle · Vayne Dũng Sĩ · Morde · Jhin · Smeech bậc A","🎲 Đủ điều kiện mới chơi: Xayah Cổ Phong · Ionic Spark · Illaoi Máy In Tiền · Ban Nhạc Gọi Baron"],t:["Jhin: Kiếm B.F.","Ashe: Nước Mắt·Gậy","Kayle: Gậy·Cung","Vayne: Cung·Kiếm B.F.","Morde: Gậy·Cung","Smeech: Cung·Đai"],tl:"Chọn bài theo When to play"},
 {l:"Cấp 3–4",r:"2-1 → 2-4",g:["Lên 4 ở 2-1 · KHÔNG roll","Ghép sớm 1–2 đồ giữ máu","Cầm hộ đồ đúng tướng sẽ bán sau"],t:["Cuồng Đao","Vô Cực","Thú Tượng","Giáp Tâm Linh"],tl:"Ghép sớm giữ máu"},
 {l:"Cấp 5",r:"2-5 → 3-1",g:["Lên 5 ở 2-5 (Ashe: tự lên ở 3-1) · KHÔNG roll","Tích đủ 50 vàng (+5 lãi/vòng)","Morde/Vayne: gom cặp 1–2v lên 2★ mở khóa!"],t:["Warmog","Bùa Xanh / Shojin","Cung Xanh"],tl:"Tích 50v & lõi đồ"},
 {l:"Cấp 6",r:"3-2 → 3-4",g:["Lên 6 ở 3-2 · Giữ 50v · Tra Lõi 3-2","Smeech: đeo đủ 3 đồ lên Yunara/Elise mở Jinx! · Ashe: roll phần trên 50v tìm 3★","Vayne: tích hướng 85v mở Pyke · Jhin: đặt đủ 4 Cổ Điển"],t:["Găng Bảo Thạch","Trượng Hư Vô","Huyết Kiếm","Áo Choàng Bóng Tối"],tl:"Chuẩn bị mở khóa C7"},
 {l:"Cấp 7",r:"3-5 → 4-1",g:["Smeech: mở Jinx 🔒 · Kayle: Bard → mở Kayle 🔒","Morde: mở Kayle 🔒 + 9★ mở Mordekaiser 🔒!","Vayne: mở Vayne 🔒 + Zac 🔒 + tích 85v 1 vòng mở Pyke 🔒!"],t:["Jinx: 3 đồ Ionic","Morde: 9★ Pentakill","Pyke: 85v kết thúc vòng","Zac: 5 Beach Pop/Dũng Sĩ khác nhau"],tl:"Mốc mở khóa Cấp 7"},
 {l:"Cấp 8",r:"4-2 → 4-6",g:["Smeech (~48v): Jinx 2★ · Morde (~30v): Yorick · Garen · Mel 2★!","Vayne (~50v ở 4-2): Vayne 2★ + Zac 2★ + Graves 2★!","Jhin: roll Jhin + Thresh 2★ rồi DỪNG"],t:["Smeech/Morde/Vayne/Kayle: Xả ở 8","Jhin: dừng khi 2★","Ashe: ở Cấp 6 tới khi 3★"],tl:"Mốc xả tiền Cấp 8"},
 {l:"Cấp 9",r:"4-7 / 5-1",g:["Smeech: lên 9 TỰ MỞ Smeech 7v · Jhin: thêm Smeech","Morde: roll Mordekaiser 2★, thêm Nidalee!","Vayne: thêm Twisted Fate + roll Pyke 2★ (TB 3.65)!"],t:["Smeech: 9/9 hệ","Morde: + Nidalee","Vayne: + Twisted Fate"],tl:"Đỉnh sức mạnh Cấp 9"},
 {l:"Cấp 10",r:"5-5 / 6-1+",g:["Smeech: Yone/Rakan (1.80) · Jhin: Rell / Rakan (1.67)","Morde: Rell (2.14) / Rakan (1.56)","Vayne: Rakan / Rell (TB 2.1–2.2)"],t:["Smeech: Yone","Jhin: Rell","Morde: Rell","Vayne: Rakan / Rell"],tl:"Chốt Top 1"}
];
const N=[
 // ===== Nhánh: ah — Ashe Reroll (MetaTFT "ASHE > Lvl 6 reroll" cụm 430015 + TFTAcademy "Ashe Lulu", reroll Cấp 6) =====
 {b:"ah",c:1,row:0,ch:[["Taric",1],["Renekton",1,AD],["Ziggs",2,AP]],bench:["Annie","Kobuko","Ashe"],note:"Mở Ziggs · Taric · Renekton. Gom Ziggs 2★, cho cầm 1 đồ → mở Kobuko. Renekton (Beach Pop) cầm 2 đồ → mở Ashe."},
 {b:"ah",c:1,row:1,ch:[["Kobuko",1],["Taric",1],["Ziggs",2,AP],["Ashe",1,AD]],bench:["Annie","Lulu"],note:"Hạng TB 3.89! Cấp 4 ở 2-1: Ziggs + Kobuko = 2 Hyperpop, tung chiêu đủ 10 lần → MỞ LULU. Ashe lấy đồ của Renekton. Không roll, không mua XP."},
 {b:"ah",c:1,row:2,ch:[["Annie",2,TK],["Taric",2],["Ziggs",2],["Ashe",2,AD],["Lulu",1,AP]],bench:["Syndra","Kobuko"],note:"Hạng TB 3.68! Cấp 5 (tự lên khoảng 3-1): Annie + Lulu vào. Lulu lấy đồ của Ziggs. Chưa mở Lulu thì giữ Kobuko trên sân. Không roll, tích 50v."},
 {b:"ah",c:1,row:3,ch:[["Annie",3,TK],["Taric",2],["Syndra",2],["Ziggs",2],["Ashe",3,AD],["Lulu",3,AP]],bench:["Yorick","Renekton"],note:"Hạng TB 3.98! Cấp 6 ở 3-2: thêm Syndra (3 Beach Pop). ROLL phần vàng trên 50v tới khi Ashe · Annie · Lulu 3★ (cuối trận 93% · 85% · 78% bàn có 3★)."},
 {b:"ah",c:1,row:4,ch:[["Annie",3,TK],["Zac",1],["Taric",2],["Syndra",2],["Ziggs",2],["Ashe",3,AD],["Lulu",3,AP]],bench:["Yorick","Taliyah"],note:"Hạng TB 3.23! Cấp 7 (mốc 5-1): CHỈ lên khi Ashe · Annie · Lulu đã 3★. Đặt 5 Beach Pop / Dũng Sĩ khác nhau → MỞ ZAC."},
 {b:"ah",c:1,row:5,ch:[["Annie",3,TK],["Zac",2],["Taric",2],["Yorick",1],["Syndra",2],["Ziggs",2],["Ashe",3,AD],["Lulu",3,AP]],bench:["Taliyah","Graves"],note:"Hạng TB 3.34! Cấp 8 (mốc 5-6): thêm Yorick → 4 Dũng Sĩ."},
 {b:"ah",c:1,row:6,ch:[["Annie",3,TK],["Zac",2],["Taric",2],["Yorick",2],["Syndra",2],["Ziggs",2],["Ashe",3,AD],["Lulu",3,AP],["Taliyah / Graves",1]],bench:["Nidalee"],note:"Hạng TB 2.21! Cấp 9 (mốc 6-5): thêm Taliyah (cần mở khóa) → 5 Beach Pop. Chưa mở: Graves (TB 2.32)."},
 {b:"ah",c:1,row:7,ch:[["Annie",3],["Nidalee",1],["Zac",2],["Taric",2],["Yorick",2],["Syndra",2],["Ziggs",2],["Ashe",3],["Lulu",3],["Taliyah",1]],bench:[],note:"Cấp 10: thêm Nidalee (3 Biên Đạo với Lulu + Syndra). Rất ít ván tới đây."},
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
 {b:"jh",c:0,row:0,ch:[["Katarina",1],["Nasus",1],["Renata",1]],bench:["Samira","Kennen","K'Sante"],note:"Mở 4 Cổ Điển (Katarina · Nasus · Renata · Samira)! Đặt đủ trên sân từ đầu để tích giây Mê Hoặc mở Thresh."},
 {b:"jh",c:0,row:1,ch:[["Katarina",1,AD],["Nasus",2,TK],["Kennen / K'Sante",1],["Renata",1]],bench:["Samira","K'Sante"],note:"Hạng TB 3.47! Cấp 4 ở 2-1: Katarina cầm 2 đồ của Jhin → MỞ SAMIRA. Không roll."},
 {b:"jh",c:0,row:2,ch:[["Katarina",1,AD],["K'Sante",2,TK],["Nasus",2],["Renata",1],["Samira",1,AD]],bench:["Lucian","Galio"],note:"Hạng TB 3.43! Cấp 5 ở 2-5: đủ 4 Cổ Điển + K'Sante (2 Vệ Sĩ). Samira cầm đồ Jhin."},
 {b:"jh",c:0,row:3,ch:[["K'Sante",2,TK],["Nasus",2],["Galio / Lucian",2],["Katarina",1],["Samira",1,AD],["Renata",1]],bench:["Thresh","Jhin"],note:"Hạng TB 3.62! Cấp 6 ở 3-2: thêm Lucian / Galio. Giữ vàng cho Fast 9."},
 {b:"jh",c:0,row:4,ch:[["K'Sante",2],["Nasus",2],["Thresh",2,TK],["Galio",2],["Jhin",2,AD],["Renata",1],["Lucian",2]],bench:["Mel","Vladimir"],note:"Hạng TB 3.23! Cấp 7 ở 3-6: Thresh thay Katarina, Jhin thay Samira và lấy đồ của Samira!"},
 {b:"jh",c:0,row:5,ch:[["Thresh",2,TK],["K'Sante",2],["Nasus",2],["Vladimir",2,AP],["Galio",2],["Jhin",2,AD],["Mel",2],["Lucian",2]],bench:["Smeech","Senna","Xayah"],note:"Hạng TB 3.39! Cấp 8 ở 4-2: CHỈ Thresh ở 2 hàng đầu → mở Vladimir. Roll Jhin 2★ + Thresh 2★ rồi giữ tiền lên 9."},
 {b:"jh",c:0,row:6,ch:[["Thresh",2,TK],["K'Sante",2],["Nasus",2],["Vladimir",2,AP],["Galio",2],["Jhin",2,AD],["Mel",2],["Lucian",2],["Smeech / Senna / Xayah",2,AD]],bench:["Rell","Rakan"],note:"Hạng TB 2.12! Cấp 9: Smeech tự mở (9 hệ không duy nhất). Chưa có thì Senna / Xayah."},
 {b:"jh",c:0,row:7,ch:[["Thresh",2],["K'Sante",2],["Nasus",2],["Vladimir",2],["Galio",2],["Rell / Rakan",1],["Jhin",2],["Mel",2],["Lucian",2],["Smeech",2]],bench:[],note:"Hạng TB 1.67! Cấp 10: thêm Rell (hoặc Rakan)."},
 // ===== Nhánh 1: sm — Smeech Session (Ionic Spark Jazz Jinx, Fast 9) =====
 {b:"sm",c:5,row:0,ch:[["Elise",1],["Sett",1],["Yunara",1]],bench:["Annie","Ziggs","Lucian","Galio"],note:"Đầu trận Fast 9: KHÔNG roll! Mua 3 Ionic Spark (Elise, Yunara, Annie) + Sett. Giữ Annie, Lucian, Galio suốt cả trận!"},
 {b:"sm",c:5,row:1,ch:[["Elise",1,TK],["Sett",1],["Annie",1],["Yunara",1,AD]],bench:["Ziggs","Lucian","Galio","Braum"],note:"Hạng TB 3.54! 3 Ionic Spark + 2 Hát Chính. Ghép Cuồng Đao Guinsoo đầu tiên cho Yunara (cầm hộ Jinx), đồ tank cho Elise (cầm hộ Shyvana)."},
 {b:"sm",c:5,row:2,ch:[["Annie",1],["Elise",1,TK],["Sett",1],["Yunara",1,AD],["Ziggs",1]],bench:["Lucian","Galio","Braum"],note:"Hạng TB 3.45! Không roll, tích đủ 50v. Chưa có Sett đặt tạm Galio (3.46) hoặc Lucian."},
 {b:"sm",c:5,row:3,ch:[["Annie",1],["Galio",1],["Elise",1,TK],["Yunara",1,AD],["Ziggs",1],["Lucian",1]],bench:["Braum","Jinx","Yuumi","Shyvana","Mel"],note:"Hạng TB 3.70! Lên 6 ở 3-2 bật 2 Jazz (Galio + Lucian) + 3 Ionic Spark. Roll tối đa 2v! Đeo đủ 3 món lên Yunara (hoặc Elise) để lên 7 TỰ MỞ JINX."},
 {b:"sm",c:5,row:4,ch:[["Galio",1],["Annie",1],["Braum",1],["Elise",1,TK],["Jinx",1,AD],["Yuumi",1],["Lucian",1]],bench:["Shyvana","Mel","Smeech"],note:"Hạng TB 3.66! Lên 7 tự mở Jinx 4v (khi Yunara/Elise đủ 3 đồ). Roll nhẹ ~8v mua Jinx 1★ rồi bán Yunara chuyển đồ sang Jinx! Braum + Yuumi bật 2 Illbeats."},
 {b:"sm",c:5,row:5,ch:[["Galio",1],["Annie",1],["Braum",1],["Shyvana",2,TK],["Yuumi",1],["Lucian",1],["Mel",2,AP],["Jinx",2,AD]],bench:["Smeech","Rell","Yone"],note:"Hạng TB 3.65 (152.978 bàn cờ)! Xả ~48v ở 4-2 tìm Jinx 2★ + Shyvana 2★ (chưa có Shyvana giữ Elise 3.57). Xong DỪNG ROLL tích lên 9! 8 con này đã sáng sẵn 9/9 hệ không duy nhất!"},
 {b:"sm",c:5,row:6,ch:[["Jinx",2,AD],["Shyvana",2,TK],["Mel",2,AP],["Smeech / Rell",2,AD],["Yuumi",2],["Galio",1],["Annie",1],["Braum",1],["Lucian",1]],bench:["Yone","Rell","Rakan","Dr. Mundo","Bard"],note:"Hạng TB 2.58! Lên 9 TỰ MỞ Smeech 7v ngay (8 con Cấp 8 đã đủ 9/9 hệ không duy nhất!). Kẹp Smeech bật 3 Jazz! Chưa ra Smeech dùng tạm Rell (2 R&B với Mel, 3.22)."},
 {b:"sm",c:5,row:7,ch:[["Jinx",2],["Shyvana",2],["Mel",2],["Smeech",2],["Yuumi",2],["Yone / Rell / Rakan",1],["Galio",1],["Annie",1],["Braum",1],["Lucian",1]],bench:["Dr. Mundo","Bard"],note:"Hạng TB 1.90! Lên 10 kẹp Yone (2 Đồ Tể với Smeech + Heartsteel = 11 hệ cho 3 Jazz!) hoặc Rakan (1.80) / Rell (2.09 · 2 R&B) / Dr. Mundo / Bard."},


 // ===== Nhánh 3: mk — Mordekaiser Pentakill (19.2 cụm 431001: 5 Pentakill + Garen · Mel · Nidalee, Fast 9) =====
 {b:"mk",c:4,row:0,ch:[["Olaf",2],["Gnar",2],["Karthus",2]],bench:["Annie","Taric","Viego","Swain"],note:"Mở đầu 3 Pentakill! Giữ tất cả bản sao Olaf, Gnar, Karthus để lên 2★ sớm (đạt 9★ Pentakill mở khóa Mordekaiser ngay ở Cấp 7!)."},
 {b:"mk",c:4,row:1,ch:[["Annie / Taric",1,TK],["Olaf",2],["Karthus",2],["Gnar",2,AD]],bench:["Viego","Swain","Camille"],note:"Bàn mở đầu hay gặp nhất của 19.2 (TB 4.17)! 3 Pentakill + 2 Dũng Sĩ (Annie/Taric + Olaf). Annie cầm hộ đồ Tank cho Yorick, Gnar cầm hộ đồ của Mordekaiser."},
 {b:"mk",c:4,row:2,ch:[["Viego",1],["Olaf",2],["Annie / Taric / Yorick",1,TK],["Karthus",2],["Gnar",2,AD]],bench:["Swain","Camille","Yorick"],note:"Thêm Viego: TB 3.94 (với Annie) · 3.77 (với Taric). Đã đủ 4 Pentakill (Olaf · Gnar · Karthus · Viego) → lên Cấp 7 là TỰ MỞ KAYLE! Tích 50v."},
 {b:"mk",c:4,row:3,ch:[["Viego",1],["Olaf",2],["Yorick / Annie",1,TK],["Swain / Camille",1],["Karthus",2],["Gnar",2,AD]],bench:["Kayle","Yorick","Garen","Mel"],note:"Cấp 6 ở 3-2: Yorick vào thay Annie nếu ra sớm; ô còn lại Swain / Camille giữ máu. Roll nhẹ ~10v lên 2★ Olaf/Gnar/Karthus."},
 {b:"mk",c:4,row:4,ch:[["Viego",1],["Olaf",2],["Yorick",1,TK],["Mordekaiser / Garen",1,AD],["Kayle",1],["Karthus",2],["Gnar",2]],bench:["Mordekaiser","Garen","Mel"],note:"Bàn Cấp 7 hay gặp nhất của 19.2 (TB 3.76)! Lên 7 TỰ MỞ Kayle. Olaf + Gnar + Karthus 2★ (6★) + Viego · Kayle · Yorick (3★) = 9★ TỰ MỞ MORDEKAISER. Chưa có Morde: Garen (TB 3.82)."},
 {b:"mk",c:4,row:5,ch:[["Viego",1],["Olaf",2],["Yorick",2,TK],["Garen",2],["Mordekaiser",1,AD],["Mel",2,AP],["Kayle",1],["Karthus",2]],bench:["Nidalee","Rell","Rakan"],note:"Xả ~30v ở 4-2: Yorick 2★ trước (1★ TB 5.73 → 2★ TB 3.83), rồi Garen · Mel 2★. Garen · Mel vào thay Gnar. Bài chỉ mạnh khi tới Cấp 9 (dừng ở Cấp 8: TB 6.30) nên DỪNG ROLL sớm để lên 9!"},
 {b:"mk",c:4,row:6,ch:[["Viego",1],["Olaf",2],["Yorick",2,TK],["Garen",2,TK],["Mordekaiser",2,AD],["Mel",2,AP],["Kayle",1],["Karthus",2],["Nidalee",1]],bench:["Rell","Rakan"],note:"TB 3.43! Thêm Nidalee = 3 Biên Đạo (Viego · Garen · Nidalee) + 5 Pentakill. Roll ~36v tìm Mordekaiser 2★ (1★ TB 5.57 → 2★ TB 2.76). Chưa có Nidalee: Rell (TB 3.76)."},
 {b:"mk",c:4,row:7,ch:[["Rell / Rakan",1],["Viego",1],["Olaf",2],["Yorick",2],["Garen",2],["Mordekaiser",2],["Mel",2],["Kayle",1],["Karthus",2],["Nidalee",2]],bench:[],note:"Cấp 10: thêm Rell (TB 2.14). Có cả Rell lẫn Rakan: bỏ Kayle (TB 1.56)."},

 // ===== Nhánh: jv — Vayne Dũng Sĩ (MetaTFT "Juggernaut Vayne Graves" cụm 430002 + TFTAcademy "Vayne Graves", xả Cấp 8 rồi lên 9) =====
 {b:"jv",c:3,row:0,ch:[["Taric",1],["Olaf",2],["Gnar",2]],bench:["Samira","Karthus","Annie"],note:"Mở Olaf · Gnar · Taric. Gom Olaf 2★ + Gnar 2★ sớm: cần tổng 5★ Rock / Xạ Thuật Sư để mở Vayne ở Cấp 7."},
 {b:"jv",c:3,row:1,ch:[["Taric",1,TK],["Olaf",2],["Samira / Karthus",1],["Gnar",2,AD]],bench:["Karthus","Annie","Braum"],note:"Cấp 4 ở 2-1: Gnar cầm 2 đồ của Vayne → MỞ SAMIRA. Không roll. (MetaTFT: bàn có Karthus TB 4.02, bàn có Samira TB 4.09.)"},
 {b:"jv",c:3,row:2,ch:[["Taric",1,TK],["Olaf",2],["Karthus",1],["Samira",1],["Gnar",2,AD]],bench:["Annie","Braum"],note:"Hạng TB 3.82! Cấp 5 ở 2-5: thêm Karthus (3 Pentakill với Olaf + Gnar). Không roll, tích 50v."},
 {b:"jv",c:3,row:3,ch:[["Braum",1],["Annie",1],["Taric",2,TK],["Olaf",2],["Samira",1],["Gnar",2,AD]],bench:["Yorick","Zac","Vayne"],note:"Cấp 6 ở 3-2 (bàn của guide MetaTFT): Braum + Annie thay Karthus → 4 Dũng Sĩ. Không roll, tích vàng hướng 85v để mở Pyke."},
 {b:"jv",c:3,row:4,ch:[["Braum",1],["Taric",2],["Olaf",2],["Zac",1,TK],["Samira",1],["Gnar",2],["Vayne",1,AD]],bench:["Yorick","Graves","Pyke"],note:"Cấp 7 ở 3-5: MỞ Vayne (5★ Rock / Xạ Thuật Sư) + MỞ Zac (5 Dũng Sĩ / Beach Pop khác nhau). Vayne lấy đồ của Gnar, Zac lấy đồ tank của Taric. Gần như không roll."},
 {b:"jv",c:3,row:5,ch:[["Zac",2,TK],["Yorick",2],["Graves",2,AD],["Olaf",2],["Pyke / Samira",1],["Taric",2],["Gnar",2],["Vayne",2,AD]],bench:["Twisted Fate","Samira"],note:"Cấp 8 ở 4-2: XẢ TIỀN roll Vayne 2★ + Zac 2★ + Graves 2★. 4 Dũng Sĩ + 3 Rock + 3 Pentakill + 3 Beach Pop. Chưa mở Pyke: Samira (2 Ngoại Đạo với Graves). Dừng ở Cấp 8 thì TB 6.17: phải lên 9."},
 {b:"jv",c:3,row:6,ch:[["Zac",2,TK],["Yorick",2],["Graves",2,AD],["Olaf",2],["Pyke",2],["Taric",2],["Twisted Fate",1],["Vayne",2,AD],["Gnar",2]],bench:["Rakan","Rell","Samira"],note:"Hạng TB 3.65! Cấp 9: thêm Twisted Fate (3 Xạ Thuật Sư) đứng SÁT Vayne. Roll Pyke 2★ + TF 2★. Mua được TF sớm ở Cấp 8 thì TF thay Gnar."},
 {b:"jv",c:3,row:7,ch:[["Rakan / Rell",1],["Zac",2],["Yorick",2],["Graves",2],["Olaf",2],["Pyke",2],["Taric",2],["Twisted Fate",2],["Vayne",2],["Gnar",2]],bench:["Samira"],note:"Cấp 10: thêm Rakan (TB 2.10) / Rell (TB 2.22). Guide gốc thêm Samira (TB 2.50)."},
 {b:"gf",c:6,row:0,ch:[["Elise",1],["Sett",1],["Ezreal",1,AD]],bench:["Lucian","Xayah"],note:"🎲 Bài có điều kiện. Đầu trận đánh tướng mạnh để thắng, Ezreal cầm hộ đồ AD của Xayah. Chưa có Xayah thì chưa chốt bài này."},
 {b:"gf",c:6,row:1,ch:[["Elise",2],["Sett",2,TK],["Lucian",2],["Ezreal",2,AD]],bench:["Xayah","K'Sante"],note:"Đội mở đầu của TFTAcademy: Elise · Sett · Lucian · Ezreal (Shojin + Vô Cực). Không roll."},
 {b:"gf",c:6,row:2,ch:[["Elise",2],["Sett",2,TK],["Lucian",2],["Ezreal",2],["Xayah",1,AD]],bench:["K'Sante","Galio"],note:"Có Xayah là đặt lên sân NGAY (đếm sát thương mở Wukong, lợi tức mở Janna). Chưa có Xayah tới 3-4 hoặc đang chuỗi thua: bỏ bài này."},
 {b:"gf",c:6,row:3,ch:[["K'Sante",1],["Sett",2,TK],["Galio",1],["Lucian",2],["Ezreal",2],["Xayah",1,AD]],bench:["Wukong","Janna","Lee Sin"],note:"Cấp 6 ở 3-2: 3 Heartsteel + 2 Jazz + 2 Hát Chính + 2 Hitmaker (bàn này ít ván: 13 ván, TB 2.15). Ôm 50v mở Janna."},
 {b:"gf",c:6,row:4,ch:[["K'Sante",1],["Lee Sin / Sett",1],["Wukong",1,TK],["Lucian",2],["Alune / Ezreal",1],["Janna",1,AP],["Xayah",1,AD]],bench:["Leona","Miss Fortune"],note:"Hạng TB 3.29 (đủ Alune · Janna · K'Sante · Lee Sin · Lucian · Wukong · Xayah, 38 ván)! Đủ 4 Cổ Phong → chọn Cuộn. Không roll."},
 {b:"gf",c:6,row:5,ch:[["K'Sante",2],["Leona",1],["Lee Sin",1,AD],["Wukong",2,TK],["Miss Fortune",1],["Alune",1],["Janna",1,AP],["Xayah",2,AD]],bench:["Dr. Mundo"],note:"Cấp 8 ở 4-2: roll (~32v) tới Xayah 2★ + Wukong 2★ rồi DỪNG. Dừng hẳn ở Cấp 8 thì TB 5.69–6.61: phải lên 9."},
 {b:"gf",c:6,row:6,ch:[["K'Sante",2],["Leona",2],["Dr. Mundo",1],["Lee Sin",1,AD],["Wukong",2,TK],["Miss Fortune",1],["Alune",2],["Janna",1,AP],["Xayah",2,AD]],bench:["Rell","Rakan"],note:"Hạng TB 3.44 (5.651 bàn)! Đội hình của guide TFTAcademy. Roll nhẹ nâng Janna · Lee Sin, rồi lên 10."},
 {b:"gf",c:6,row:7,ch:[["K'Sante",2],["Leona",2],["Dr. Mundo",2],["Lee Sin",2],["Wukong",2],["Rell / Rakan",1],["Miss Fortune",2],["Alune",2],["Janna",2],["Xayah",2]],bench:["Aphelios"],note:"Cấp 10: thêm Rakan (TB 1.54) / Rell (1.86) / Aphelios (1.92). Cầm Cuộn Quái Thú và thắng tiếp → CẤP 11: 99,7% về nhất (25.999 bàn)."},
 {b:"io",c:7,row:0,ch:[["Annie",1],["Elise",1],["Yunara",1,AD]],bench:["Sett","Lux"],note:"🎲 Bài có điều kiện: cần lõi Ionic Spark, hoặc 3 Ionic Spark 2★ đang thắng. Không có → Smeech (mở giống hệt)."},
 {b:"io",c:7,row:1,ch:[["Annie",2,TK],["Elise",2],["Sett",1],["Yunara",2,AD]],bench:["Lux","Tibbers","Briar","Ziggs"],note:"Hạng TB 4.22 · thắng 65%! Annie 2★ cầm 1 món → mở Tibbers. Yunara cầm hộ đồ Jinx."},
 {b:"io",c:7,row:2,ch:[["Tibbers / Briar",1],["Annie",2,TK],["Elise",2],["Lux",1],["Yunara",2,AD]],bench:["Ziggs","Sett"],note:"Hạng TB 3.84 · thắng 83% (có Tibbers)! 5 Ionic Spark ngay ở Cấp 5. Chưa có Tibbers thì Briar (TB 4.31)."},
 {b:"io",c:7,row:3,ch:[["Tibbers / Briar",2],["Annie",2,TK],["Elise",2],["Lux",2],["Ziggs",1],["Yunara",2,AD]],bench:["Briar","Jinx","Shyvana"],note:"Hạng TB 3.94 · thắng 80%! Yunara đủ 3 món hoàn chỉnh → Cấp 7 mở Jinx."},
 {b:"io",c:7,row:4,ch:[["Briar / Shyvana",1],["Tibbers",2],["Annie",2,TK],["Elise",2],["Lux",2],["Yunara",2],["Jinx",1,AD]],bench:["Aurora","Gwen"],note:"Hạng TB 4.03 (3.812 bàn; có Shyvana thay Briar: TB 3.63)! 7 Ionic Spark: cứ 2 trận được vàng + vật phẩm (Encore = nhân bản tướng Ionic Spark)."},
 {b:"io",c:7,row:5,ch:[["Shyvana",2,TK],["Annie",2],["Tibbers",2],["Elise",2],["Gwen",1,AP],["Aurora",1],["Leona / Miss Fortune",1],["Jinx",2,AD]],bench:["Miss Fortune","Leona","Dr. Mundo"],note:"Cấp 8 ở 4-2: roll (~36v) tới Jinx 2★ + Shyvana 2★ rồi DỪNG. Dừng hẳn ở Cấp 8 thì TB 6.10: phải lên 9."},
 {b:"io",c:7,row:6,ch:[["Shyvana",2,TK],["Annie",2],["Tibbers",2],["Elise",2],["Gwen",1,AP],["Leona",1],["Aurora",2],["Miss Fortune",1],["Jinx",2,AD]],bench:["Dr. Mundo","Rakan","Rell"],note:"Hạng TB 4.13 (3.447 bàn)! 7 Ionic Spark + Leona + Miss Fortune. Đội của guide TFTAcademy."},
 {b:"io",c:7,row:7,ch:[["Shyvana",3],["Annie",2],["Tibbers",2],["Elise",2],["Gwen",2],["Leona",2],["Dr. Mundo / Rakan / Rell",1],["Aurora",2],["Miss Fortune",2],["Jinx",3]],bench:[],note:"Cấp 10: Rakan (TB 1.94) / Rell (2.30) / Dr. Mundo (2.35). 3★ Shyvana / Jinx là đích khi dư vàng + Encore, không bắt buộc. Có lõi Nhạc Hội đủ chữ ký: cả 10 Ionic Spark = 93% về nhất."},
 // ===== Nhánh: il — Illaoi Máy In Tiền (bài có điều kiện, reroll Cấp 7, thêm 16/12/2026) =====
 {b:"il",c:8,row:0,ch:[["Illaoi",1],["Olaf",1],["Gnar",1]],bench:["Sett","Taric","Draven","Kai'Sa"],note:"🎲 Bài có điều kiện (AI chế từ bài Draven Kai'Sa). Gom Illaoi 2★ sớm, thấy Draven / Kai'Sa (3v) là mua. Chưa có thì chưa chốt bài này."},
 {b:"il",c:8,row:1,ch:[["Sett",1],["Illaoi",2],["Gnar",2,AD],["Draven",1,AD]],bench:["Olaf","Taric","Kai'Sa"],note:"Hạng TB 4.01 · thắng 64% (MetaTFT: Draven · Gnar · Illaoi · Sett)! 2 Illbeats mở Bàn Phối Nhạc: giai đoạn 2–3 dồn Decibel vào VÀNG (guide MetaTFT). Gnar cầm hộ đồ Draven. Không roll."},
 {b:"il",c:8,row:2,ch:[["Braum",1,TK],["Olaf",2],["Illaoi",2],["Draven",2,AD],["Kai'Sa",1,AD]],bench:["Swain","Gnar"],note:"Hạng TB 3.65 · thắng 63% (MetaTFT)! 3 Illbeats (Illaoi · Braum · Draven). Không roll, tích 50v. Illaoi không cần đồ: đồ cho Draven → Kai'Sa → Braum."},
 {b:"il",c:8,row:3,ch:[["Braum",2,TK],["Olaf",2],["Swain",1],["Illaoi",2],["Draven",2,AD],["Kai'Sa",2,AD]],bench:["Vayne","Twisted Fate"],note:"Hạng TB 4.50 (MetaTFT)! Cấp 6 ở 3-2: thêm Swain. Không roll, ÔM 50–70v: Illaoi tung chiêu được Danh Vọng theo vàng đang giữ (+1 mỗi 10v, tối đa 70v); đủ Danh Vọng thì tung chiêu ra vàng. Gom Draven · Kai'Sa · Olaf 2★ → Cấp 7 mở Vayne."},
 {b:"il",c:8,row:4,ch:[["Braum",2,TK],["Olaf",2],["Swain",2],["Illaoi",3],["Draven",3,AD],["Kai'Sa",3,AD],["Vayne",1]],bench:["Twisted Fate"],note:"Hạng TB 3.80 (rank thấp, khi Draven + Kai'Sa đã 3★)! Cấp 7 ở 3-6: mở Vayne. ROLL phần vàng trên 50v tới khi Draven + Kai'Sa 3★ (Illaoi 3★ thì càng tốt). Từ 4-1: Bàn Phối Nhạc chuyển sang MÁU cho Braum."},
 {b:"il",c:8,row:5,ch:[["Braum",2,TK],["Olaf",2],["Swain",2],["Illaoi",3],["Draven",3,AD],["Kai'Sa",3,AD],["Vayne",2],["Twisted Fate",1]],bench:["Yuumi","Mel","Rell"],note:"Hạng TB 2.11 · về nhất 38% (rank thấp, Draven + Kai'Sa 3★ ở Cấp 8)! CHỈ lên 8 khi 2 con đã 3★ (cả hai mới 2★: TB 4.61). Thêm Twisted Fate (4 Xạ Thuật Sư), roll nhẹ Vayne 2★."},
 {b:"il",c:8,row:6,ch:[["Braum",2,TK],["Olaf",2],["Swain",2],["Illaoi",3],["Draven",3,AD],["Kai'Sa",3,AD],["Vayne",2],["Twisted Fate",1],["Yuumi / Mel / Rell",1]],bench:["Rell","Mel"],note:"Hạng TB 1.83 · về nhất 50% (thêm Yuumi = 4 Illbeats, rank thấp)! Mel: TB 1.61 · Rell: TB 1.68 (ít ván hơn)."},
 {b:"il",c:8,row:7,ch:[["Braum",2],["Olaf",2],["Swain",2],["Rell",1],["Illaoi",3],["Draven",3],["Kai'Sa",3],["Vayne",2],["Twisted Fate",2],["Yuumi / Mel",1]],bench:[],note:"Cấp 10: Yuumi + Rell (TB 1.57) hoặc Mel + Rell (TB 1.58), rank thấp. Rất ít ván tới đây."},
 // ===== Nhánh: bn — Ban Nhạc Gọi Baron (bài có điều kiện TỰ CHẾ, reroll Cấp 7, thêm 16/12/2026) =====
 {b:"bn",c:9,row:0,ch:[["Kennen",1],["Neeko",1],["Lux",1]],bench:["Lillia","Amumu","Malzahar"],note:"🎲 Bài TỰ CHẾ (AI ghép, chưa thử trong trận thật). Đội mở đầu của guide Malzahar MetaTFT: Kennen · Neeko · Lillia · Malzahar. Ghép đồ Gậy. Chưa có Malzahar + Syndra thì chưa chốt bài này."},
 {b:"bn",c:9,row:1,ch:[["Amumu",1,TK],["Neeko",2,AP],["Lux",1],["Malzahar",1,AP]],bench:["Braum","Ekko","Syndra"],note:"Hạng TB 3.98 · thắng 64% (MetaTFT: Amumu · Lux · Malzahar · Neeko)! 3 Phi Thường. Neeko cầm hộ đồ Malzahar, Amumu cầm hộ đồ Braum. Không roll."},
 {b:"bn",c:9,row:2,ch:[["Braum",1,TK],["Ekko",1],["Neeko",2],["Lux",2,AP],["Malzahar",2,AP]],bench:["Syndra","Taric","Amumu"],note:"Hạng TB 4.43 · thắng 67% (MetaTFT)! Lux cầm hộ đồ Syndra. Không roll, tích 50v. Thấy Syndra là mua, giữ trên ghế."},
 {b:"bn",c:9,row:3,ch:[["Amumu",2],["Braum",2,TK],["Ekko",2],["Lux",2],["Syndra",2,AP],["Malzahar",2,AP]],bench:["Taric","Annie","Neeko"],note:"Cấp 6 ở 3-2: AI đổi Neeko → Syndra để gom Syndra sớm (bàn gốc MetaTFT có Neeko: TB 4.30). Không roll, tích 50v. Đồ Malzahar xong trước 4-1 (guide). Mua sẵn Taric + Annie."},
 {b:"bn",c:9,row:4,ch:[["Zac",1,TK],["Braum",2,TK],["Taric",2],["Ekko",2],["Lux",2],["Syndra",3,AP],["Malzahar",3,AP]],bench:["Annie","Garen"],note:"Hạng TB 4.42 (rank thấp, Malzahar + Syndra 3★ ở Cấp 7). Cấp 7 ở 3-6: ROLL phần vàng trên 50v tới khi Malzahar + Syndra 3★. Chưa mở Zac: Annie đứng thay (Dũng Sĩ thứ 5) → mở Zac. Thấy nhạc cụ Baron ở shop là mua. Bàn Cấp 6–10 do AI ghép."},
 {b:"bn",c:9,row:5,ch:[["Baron Nashor",1,AD],["Zac",2,TK],["Braum",2,TK],["Taric",2],["Ekko",2],["Syndra",3,AP],["Malzahar",3,AP]],bench:["Garen","Lux","Nidalee"],note:"Hạng TB 2.20 · về nhất 34% (rank thấp, Malzahar + Syndra 3★ + Baron ở Cấp 8, 225 ván)! CHỈ lên 8 khi 2 con đã 3★. Baron chiếm 2 ô. Chưa mở Baron (đủ 5 nhạc cụ + Malzahar gây 60.000 sát thương): Garen (cầm hộ đồ Baron) + Lux đứng thay."},
 {b:"bn",c:9,row:6,ch:[["Baron Nashor",1,AD],["Zac",2,TK],["Braum",2,TK],["Garen",1],["Taric",2],["Ekko",2],["Syndra",3,AP],["Malzahar",3,AP]],bench:["Nidalee","Lux"],note:"Hạng TB 1.58 · về nhất 58% (rank thấp, Malzahar + Syndra 3★ + Baron ở Cấp 9, 177 ván)! Garen vào lại (2 Biên Đạo với Syndra)."},
 {b:"bn",c:9,row:7,ch:[["Baron Nashor",1],["Zac",2],["Braum",2],["Garen",2],["Nidalee",1],["Taric",2],["Ekko",2],["Syndra",3],["Malzahar",3]],bench:[],note:"Cấp 10: thêm Nidalee (3 Biên Đạo). Rất ít ván (rank thấp 23 ván, TB 1.22)."}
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
 Annie:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_crownguard","Vương Miện Hoàng Gia"],["da_spiritvisage","Giáp Tâm Linh"]],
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
 Garen:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_steraksgage","Móng Vuốt Sterak"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Nidalee:[["da_jeweledgauntlet","Găng Bảo Thạch"],["da_morellonomicon","Quỷ Thư Morello"],["da_voidstaff","Trượng Hư Vô"]],
 Yorick:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Locke:[["da_edgeofnight","Áo Choàng Bóng Tối"],["da_handofjustice","Bàn Tay Công Lý"],["da_jeweledgauntlet","Găng Bảo Thạch"]],
 Olaf:[["da_bloodthirster","Huyết Kiếm"],["da_edgeofnight","Áo Choàng Bóng Tối"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Gnar:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Karthus:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_jeweledgauntlet","Găng Bảo Thạch"],["da_voidstaff","Trượng Hư Vô"]],
 Viego:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Swain:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Camille:[["da_bloodthirster","Huyết Kiếm"],["da_edgeofnight","Áo Choàng Bóng Tối"],["da_guinsoosrageblade","Cuồng Đao Guinsoo"]],
 Vayne:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_krakensfury","Thịnh Nộ Thủy Quái"],["da_lastwhisper","Cung Xanh"]],
 Pyke:[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"],["da_titansresolve","Quyền Năng Khổng Lồ"]],
 Varus:[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_infinityedge","Vô Cực Kiếm"],["da_krakensfury","Thịnh Nộ Thủy Quái"]],
 Samira:[["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"],["da_bloodthirster","Huyết Kiếm"]],
 Neeko:[["da_jeweledgauntlet","Găng Bảo Thạch"],["da_spearofshojin","Ngọn Giáo Shojin"],["da_strikersflail","Chùy Đoản Côn"]],
 Akali:[["da_edgeofnight","Áo Choàng Bóng Tối"],["da_handofjustice","Bàn Tay Công Lý"],["da_bloodthirster","Huyết Kiếm"]],
 Lillia:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Jhin:[["da_deathblade","Kiếm Tử Thần"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Thresh:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_crownguard","Vương Miện Hoàng Gia"]],
 Vladimir:[["da_morellonomicon","Quỷ Thư Morello"],["da_jeweledgauntlet","Găng Bảo Thạch"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 Katarina:[["da_deathblade","Kiếm Tử Thần"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Nasus:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Renata:[["da_morellonomicon","Quỷ Thư Morello"],["da_bluebuff","Bùa Xanh"],["da_adaptivehelm","Mũ Thích Nghi"]],
 Zac:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 Renekton:[["da_deathblade","Kiếm Tử Thần"],["da_handofjustice","Bàn Tay Công Lý"],["da_infinityedge","Vô Cực Kiếm"]],
 Graves:[["da_handofjustice","Bàn Tay Công Lý"],["da_steraksgage","Móng Vuốt Sterak"],["da_strikersflail","Chùy Đoản Côn"]],
 Lulu:[["da_archangelsstaff","Quyền Trượng Thiên Thần"],["da_spearofshojin","Ngọn Giáo Shojin"],["da_bluebuff","Bùa Xanh"]],
 Ashe:[["da_deathblade","Kiếm Tử Thần"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Taliyah:[["da_jeweledgauntlet","Găng Bảo Thạch"],["da_rabadonsdeathcap","Mũ Phù Thủy Rabadon"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 Xayah:[["da_spearofshojin","Ngọn Giáo Shojin"],["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"]],
 Wukong:[["da_gargoylestoneplate","Thú Tượng Thạch Giáp"],["da_spiritvisage","Giáp Tâm Linh"],["da_warmogsarmor","Giáp Máu Warmog"]],
 "Lee Sin":[["da_bloodthirster","Huyết Kiếm"],["da_steraksgage","Móng Vuốt Sterak"]],
 Janna:[["da_morellonomicon","Quỷ Thư Morello"],["da_spearofshojin","Ngọn Giáo Shojin"],["da_voidstaff","Trượng Hư Vô"]],
 "Miss Fortune":[["da_infinityedge","Vô Cực Kiếm"],["da_lastwhisper","Cung Xanh"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 Aurora:[["da_morellonomicon","Quỷ Thư Morello"],["da_spearofshojin","Ngọn Giáo Shojin"],["da_voidstaff","Trượng Hư Vô"]],
 Gwen:[["da_handofjustice","Bàn Tay Công Lý"],["da_jeweledgauntlet","Găng Bảo Thạch"],["da_rabadonsdeathcap","Mũ Phù Thủy Rabadon"]],
 Draven:[["da_infinityedge","Vô Cực Kiếm"],["da_strikersflail","Chùy Đoản Côn"],["da_spearofshojin","Ngọn Giáo Shojin"]],
 "Kai'Sa":[["da_guinsoosrageblade","Cuồng Đao Guinsoo"],["da_krakensfury","Thịnh Nộ Thủy Quái"],["da_lastwhisper","Cung Xanh"]],
 Malzahar:[["da_jeweledgauntlet","Găng Bảo Thạch"],["da_rabadonsdeathcap","Mũ Phù Thủy Rabadon"],["da_strikersflail","Chùy Đoản Côn"]],
 Syndra:[["da_bluebuff","Bùa Xanh"],["da_jeweledgauntlet","Găng Bảo Thạch"],["da_rabadonsdeathcap","Mũ Phù Thủy Rabadon"]],
 "Baron Nashor":[["da_infinityedge","Vô Cực Kiếm"],["da_handofjustice","Bàn Tay Công Lý"],["da_deathblade","Kiếm Tử Thần"]]
};
const IMGU={"Nunu & Willump":"da_nunu19","Akali":"da_akalikda19","Renata":"da_renataglasc19","Seraphine":"da_seraphine19_indie"};
const CDNI=f=>`https://cdn.metatft.com/cdn-cgi/image/width=96,height=96,format=auto/https://cdn.metatft.com/file/metatft/${f}.png`;
const face=n=>CDNI("champions/"+(IMGU[n]||"da_"+n.toLowerCase().replace(/[^a-z]/g,"")+"19"));
const FBI=`onerror="this.remove()"`;
const CATS=["Đồ AP","Đồ AD","Đồ chống chịu"];
// GIUMANH: bài → tướng mà guide dặn GIỮ MẢNH trên ghế tới khi mua được tướng đó (không ghép thả tạm cho tướng khác).
//  Máu thấp thì vẫn cho ghép để giữ máu. Hiện không bài nào dùng (bài Zac Beach Pop đã bỏ 14/12/2026).
const GIUMANH={};
const HOLD={
 sm:{Yunara:"Jinx",Elise:"Shyvana",Ziggs:"Mel"},
 mk:{Annie:"Yorick",Taric:"Yorick",Gnar:"Mordekaiser"},
 jv:{Gnar:"Vayne",Taric:"Zac"},
 jh:{Katarina:"Jhin",Samira:"Jhin",Nasus:"Thresh",Renata:"Vladimir"},
 ky:{Gnar:"Kayle",Varus:"Kayle",Annie:"Yorick",Taric:"Yorick",Karthus:"Mel"},
 ah:{Renekton:"Ashe",Ziggs:"Lulu"},
 gf:{Ezreal:"Xayah",Sett:"Wukong"},
 io:{Yunara:"Jinx",Annie:"Shyvana",Aurora:"Gwen"},
 il:{Gnar:"Draven"},
 bn:{Neeko:"Malzahar",Lux:"Syndra",Amumu:"Braum",Garen:"Baron Nashor"}
};
const LOCKT={Jinx:["jxsm","jxio"],Wukong:["wkgf"],Janna:["jngf"],"Lee Sin":["lsgf"],Alune:["algf"],Tibbers:["tbio"],Gwen:["gwio"],Smeech:["smsm","smjh","smky"],Samira:["samjh","samjv"],Thresh:["thjh"],Vladimir:["vljh"],Kayle:["kymk","kyky"],Mordekaiser:["mkmk"],Vayne:["vyjv","vyil"],Pyke:["pkjv"],Ashe:["asah"],Zac:["zcah","zcjv","zcbn"],Taliyah:["tlah"],Kobuko:["kbah"],Lulu:["llah"],"Baron Nashor":["bnbn"],Rakan:["rkmk","rkjv","rksm","rkgf","rkio"]};
const LHINT={
 Jinx:"cấp 7: 3 đồ hoàn chỉnh trên Yunara / Elise / Annie",
 Smeech:"cấp 9: 9 hệ KHÔNG duy nhất (bài Smeech tự đủ 9/9 · bài Kayle cần Viego + Camille làm hệ 9)",
 Kayle:"cấp 7: 4 tướng Pentakill HOẶC Tốc Kích khác nhau trên sân (bài Morde: tự đủ từ C5 · bài Kayle: thêm Bard ở C6)",
 Mordekaiser:"tổng 9★ Pentakill (Olaf 2★ + Gnar 2★ + Karthus 2★ + Viego/Kayle/Yorick!)",
 Vayne:"cấp 7: tổng 5★ của các tướng Rock / Xạ Thuật Sư khác nhau (bài Vayne: Olaf 2★ + Gnar 2★ + Samira 1★ · bài Illaoi: Draven 2★ + Kai'Sa 2★ + Olaf 2★)",
 Pyke:"cấp 7: kết thúc 1 trận giao tranh với ≥ 85 vàng!",
 Samira:"2 đồ trên 1 tướng Cổ Điển / Ngoại Đạo / Xạ Thuật Sư (Katarina cầm là tiện nhất!)",
 Thresh:"địch bị Cổ Điển Mê Hoặc tổng 275 giây (đặt đủ 4 Cổ Điển từ đầu trận)",
 Vladimir:"Cấp 8: 2 hàng đầu CHỈ có 1 tướng (Thresh đứng một mình)",
 Ashe:"1 tướng Beach Pop cầm 2 đồ (Renekton / Taric / Zoe)",
 Kobuko:"Ziggs 2★ cầm 1 đồ",
 Lulu:"tướng Hyperpop tung chiêu đủ 10 lần KHI đang bật Hyperpop (Ziggs + Kobuko cùng trên sân)",
 Zac:"cấp 7: 5 tướng Beach Pop / Dũng Sĩ KHÁC NHAU trên sân",
 Taliyah:"mỗi mức giá 1–5v có 1 tướng bắt đầu giao tranh KỀ nhạc cụ Beach Pop",
 Wukong:"đồng minh gây tổng 25.000 sát thương khi Xayah đang trên sân",
 Janna:"nhận tổng 25 vàng LỢI TỨC khi Xayah đang trên sân (ôm 50v = 5 vòng)",
 "Lee Sin":"gây tổng 40 sát thương lên người chơi khi Xayah đang trên sân (thắng giao tranh)",
 Alune:"cấp 7: 4 tướng Heartsteel / Phi Thường khác nhau (Sett · Ezreal · K'Sante · Janna)",
 Tibbers:"Annie 2★ cầm 1 đồ",
 Gwen:"người hâm mộ Ionic Spark cổ vũ 250 lần (cứ giữ Ionic Spark bật từ đầu)",
 Rakan:"từ Cấp 8: thắng 4 trận liền HOẶC thua 3 trận liền",
 "Baron Nashor":"có đủ 5 nhạc cụ Baron cùng lúc (mua ở shop: Trống 1v · Phong Cầm 2v · Cello 3v · Trumpet 4v · Sứ Giả Khe Nứt 5v) + Malzahar mạnh nhất gây tổng 60.000 sát thương"
};
const SLOTS=[0,4,5,6,7,8,9,10];
const TASKS=[
 {id:"jxsm",b:"sm",a:3,z:5,u:"Jinx",t:"Mở khóa Jinx 4v (Cấp 7): lắp đủ 3 trang bị hoàn chỉnh lên 1 tướng Ionic Spark hoặc Hitmaker (Yunara cầm 3 đồ Jinx hoặc Elise cầm 3 đồ Shyvana) → Jinx hiện ngay trong shop ở Cấp 7!"},
 {id:"smsm",b:"sm",a:5,z:7,u:"Smeech",t:"Tự mở khóa Smeech 7v ở Cấp 9 (9 hệ KHÔNG duy nhất): đặt đủ 8 con Cấp 8 (Annie, Braum, Galio, Shyvana, Jinx, Lucian, Yuumi, Mel) là TỰ ĐỘNG ĐỦ 9/9 hệ — bấm lên Cấp 9 là Smeech ra ngay!"},
 {id:"kymk",b:"mk",a:2,z:4,u:"Kayle",t:"Tự mở khóa Kayle 4v (Cấp 7): có 4 tướng Pentakill khác nhau trên sân (Olaf · Gnar · Karthus · Viego — đã đủ sẵn từ Cấp 5!) → lên Cấp 7 là Kayle ra ngay trong shop!"},
 {id:"mkmk",b:"mk",a:3,z:6,u:"Mordekaiser",k:["Olaf","Gnar","Karthus","Viego","Kayle","Yorick"],t:"Mở khóa Mordekaiser 5v (tổng 9★ Pentakill khác nhau): ưu tiên lên 2★ 3 con rẻ nhất Olaf 2★ + Karthus 2★ + Gnar 2★ (= 6★) cộng Viego 1★ + Kayle 1★ + Yorick 1★ (= 3★) → ĐỦ 9★ MỞ MORDEKAISER NGAY TỪ CẤP 7!"},
 {id:"kbah",b:"ah",a:0,z:1,u:"Kobuko",k:["Ziggs"],t:"Mở khóa Kobuko 1v: Ziggs 2★ cầm 1 đồ. Cần Kobuko để bật 2 Hyperpop (Ziggs + Kobuko) → mở Lulu."},
 {id:"asah",b:"ah",a:0,z:1,u:"Ashe",t:"Mở khóa Ashe 2v: 1 tướng Beach Pop cầm 2 đồ. Cho Renekton cầm 2 đồ đầu tiên, có Ashe thì bán Renekton lấy đồ đưa Ashe."},
 {id:"llah",b:"ah",a:1,z:2,u:"Lulu",k:["Ziggs","Kobuko"],t:"Mở khóa Lulu 2v: tướng Hyperpop tung chiêu đủ 10 lần KHI đang bật tộc Hyperpop. Đặt Ziggs + Kobuko cùng trên sân (2 Hyperpop). Có Lulu rồi thì Lulu thay Kobuko."},
 {id:"zcah",b:"ah",a:4,z:5,u:"Zac",t:"Mở khóa Zac 4v (Cấp 7): 5 tướng Beach Pop hoặc Dũng Sĩ KHÁC NHAU trên sân. Đội Cấp 6 có 4 con (Annie · Taric · Ashe · Syndra) → lên Cấp 7 đặt thêm 1 con nữa (Yorick / Renekton / Zoe / Braum) là mở."},
 {id:"tlah",b:"ah",a:6,z:6,u:"Taliyah",t:"(Không bắt buộc) Mở khóa Taliyah 5v: mỗi mức giá 1–5v có 1 tướng bắt đầu giao tranh KỀ nhạc cụ Beach Pop. Chưa mở thì dùng Graves."},
 {id:"samjv",b:"jv",a:0,z:2,u:"Samira",t:"Mở khóa Samira 2v: 1 tướng Cổ Điển / Ngoại Đạo / Xạ Thuật Sư cầm 2 đồ. Cho Gnar cầm 2 đồ của Vayne (guide MetaTFT)."},
 {id:"vyjv",b:"jv",a:2,z:4,u:"Vayne",k:["Olaf","Gnar","Samira"],t:"Mở khóa Vayne 4v (Cấp 7): tổng 5★ của các tướng Rock / Xạ Thuật Sư KHÁC NHAU trên sân. Olaf 2★ + Gnar 2★ + Samira 1★ = 5★ là đủ → lên Cấp 7 là Vayne ra trong shop."},
 {id:"zcjv",b:"jv",a:3,z:4,u:"Zac",t:"Mở khóa Zac 4v (Cấp 7): 5 tướng Dũng Sĩ hoặc Beach Pop KHÁC NHAU trên sân. Braum · Annie · Taric · Olaf là 4 con → lên Cấp 7 đặt thêm 1 con nữa (Yorick / Gragas / Renekton / Zoe) là mở."},
 {id:"pkjv",b:"jv",a:3,z:6,u:"Pyke",t:"Mở khóa Pyke 5v (từ Cấp 7): kết thúc 1 vòng giao tranh khi đang có ≥ 85 vàng. Chưa mở được thì Samira đứng thay (2 Ngoại Đạo với Graves)."},
 {id:"samjh",b:"jh",a:1,z:2,u:"Samira",t:"Mở khóa Samira: đeo 2 đồ lên 1 tướng Cổ Điển / Ngoại Đạo / Xạ Thuật Sư. Cho Katarina cầm 2 đồ của Jhin (Katarina là con bán đầu tiên)."},
 {id:"thjh",b:"jh",a:0,z:4,u:"Thresh",t:"Mở khóa Thresh: địch bị tướng Cổ Điển Mê Hoặc tổng 275 giây. Đặt đủ 4 Cổ Điển (Katarina · Nasus · Renata · Samira) trên sân TỪ ĐẦU TRẬN."},
 {id:"vljh",b:"jh",a:5,z:5,u:"Vladimir",t:"Mở khóa Vladimir (Cấp 8): 2 hàng đầu CHỈ có 1 tướng. Để Thresh đứng một mình hàng 1, kéo tất cả tướng khác ra sau."},
 {id:"smjh",b:"jh",a:6,z:7,u:"Smeech",t:"Mở Smeech 7v ở Cấp 9 (9 hệ KHÔNG duy nhất): đội Cấp 8 có 8 hệ (Cổ Điển, Vệ Sĩ, Hát Chính, Jazz, Encore, Pháp Sư, Heartsteel, R&B). Thêm Senna / Xayah (2 Hitmaker với Lucian) là đủ 9!"},
 {id:"kyky",b:"ky",a:0,z:4,u:"Kayle",k:["Karthus","Olaf","Gnar","Bard"],t:"Mở khóa Kayle 4v (Cấp 7): có 4 tướng Pentakill hoặc Tốc Kích khác nhau trên sân. Karthus + Olaf + Gnar + Bard là ĐỦ → lên Cấp 7 là Kayle ra trong shop!"},
 {id:"smky",b:"ky",a:6,z:7,u:"Smeech",t:"Mở Smeech 7v ở Cấp 9 (9 hệ KHÔNG duy nhất): đội Cấp 8 có 8 hệ (Jazz, Hát Chính, Pentakill, Tốc Kích, R&B, Pháp Sư, Rock, Dũng Sĩ). Thêm Viego (2 Đồ Tể với Camille) là đủ 9 → Smeech thay Viego!"},
 {id:"wkgf",b:"gf",a:2,z:5,u:"Wukong",k:["Xayah"],t:"Mở khóa Wukong 4v: đồng minh gây tổng 25.000 sát thương khi Xayah ĐANG TRÊN SÂN. Có Xayah là đặt lên ngay."},
 {id:"jngf",b:"gf",a:2,z:6,u:"Janna",k:["Xayah"],t:"Mở khóa Janna 5v: nhận tổng 25 vàng lợi tức khi Xayah đang trên sân. Ôm 50v (+5 mỗi vòng) thì mất 5 vòng."},
 {id:"lsgf",b:"gf",a:2,z:6,u:"Lee Sin",k:["Xayah"],t:"Mở khóa Lee Sin 5v: gây tổng 40 sát thương lên người chơi khi Xayah đang trên sân → phải THẮNG giao tranh."},
 {id:"algf",b:"gf",a:4,z:6,u:"Alune",k:["Sett","Ezreal","K'Sante"],t:"Mở khóa Alune 4v (từ Cấp 7): 4 tướng Heartsteel hoặc Phi Thường KHÁC NHAU. Sett + Ezreal + K'Sante + Janna là đủ."},
 {id:"tbio",b:"io",a:1,z:4,u:"Tibbers",k:["Annie"],t:"Mở khóa Tibbers 3v: Annie 2★ cầm 1 món đồ (cho cầm đồ tank của Shyvana)."},
 {id:"jxio",b:"io",a:3,z:5,u:"Jinx",k:["Yunara"],t:"Mở khóa Jinx 4v (Cấp 7): 1 tướng Ionic Spark hoặc Hitmaker cầm đủ 3 đồ hoàn chỉnh. Cho Yunara cầm 3 đồ của Jinx."},
 {id:"gwio",b:"io",a:4,z:7,u:"Gwen",t:"Mở khóa Gwen 5v: người hâm mộ Ionic Spark cổ vũ 250 lần. Cứ giữ Ionic Spark bật từ đầu trận là tự đủ."},
 {id:"vyil",b:"il",a:3,z:4,u:"Vayne",k:["Olaf","Draven","Kai'Sa"],t:"Mở khóa Vayne 4v (Cấp 7): tổng 5★ của các tướng Rock / Xạ Thuật Sư KHÁC NHAU trên sân. Draven 2★ + Kai'Sa 2★ (Xạ Thuật Sư) + Olaf 2★ (Rock) = 6★ là đủ → lên Cấp 7 là Vayne ra trong shop."},
 {id:"zcbn",b:"bn",a:3,z:4,u:"Zac",k:["Taric","Annie"],t:"Mở khóa Zac 4v (Cấp 7): 5 tướng Beach Pop hoặc Dũng Sĩ KHÁC NHAU trên sân. Syndra · Taric · Ekko · Braum là 4 con → đặt thêm Annie (hoặc Gragas / Olaf / Renekton) là mở."},
 {id:"bnbn",b:"bn",a:2,z:6,u:"Baron Nashor",k:["Malzahar"],t:"Mở khóa Baron Nashor 7v: có đủ 5 nhạc cụ Baron CÙNG LÚC (mua ở shop, mỗi mức giá 1 cái: Trống 1v · Phong Cầm 2v · Cello 3v · Trumpet 4v · Sứ Giả Khe Nứt 5v; nhạc cụ nằm ghế, không ra sân được) VÀ Malzahar mạnh nhất gây tổng 60.000 sát thương. Mỗi nhạc cụ: cả đội +3% Sức Mạnh Phép Thuật, Malzahar gấp đôi. Baron chiếm 2 ô đội hình."},
 {id:"rkmk",b:"mk",a:5,z:5,u:"Rakan",t:"(Không bắt buộc) Mở khóa Rakan 7v: từ Cấp 8, thắng 4 trận liên tiếp HOẶC thua 3 trận liên tiếp. Chưa mở thì dùng Rell."},
 {id:"rkjv",b:"jv",a:5,z:5,u:"Rakan",t:"(Không bắt buộc) Mở khóa Rakan 7v: từ Cấp 8, thắng 4 trận liên tiếp HOẶC thua 3 trận liên tiếp. Chưa mở thì dùng Rell."},
 {id:"rksm",b:"sm",a:5,z:5,u:"Rakan",t:"(Không bắt buộc) Mở khóa Rakan 7v: từ Cấp 8, thắng 4 trận liên tiếp HOẶC thua 3 trận liên tiếp. Chưa mở thì dùng Yone / Rell."},
 {id:"rkgf",b:"gf",a:5,z:5,u:"Rakan",t:"(Không bắt buộc) Mở khóa Rakan 7v: từ Cấp 8, thắng 4 trận liên tiếp HOẶC thua 3 trận liên tiếp. Chưa mở thì dùng Rell."},
 {id:"rkio",b:"io",a:5,z:5,u:"Rakan",t:"(Không bắt buộc) Mở khóa Rakan 7v: từ Cấp 8, thắng 4 trận liên tiếp HOẶC thua 3 trận liên tiếp. Chưa mở thì dùng Dr. Mundo / Rell."}
];
const GOI={
 ah3:["Yorick","Renekton"],ah4:["Zac","Yorick"],ah5:["Taliyah","Graves","Nidalee"],
 ky3:["Bard","Galio","Swain"],ky4:["Kayle","Yorick","Mel","Locke"],ky5:["Smeech","Rell","Yone"],
 jh3:["Lucian","Galio"],jh4:["Thresh","Jhin","Mel"],jh5:["Vladimir","Smeech","Rell"],
 sm3:["Braum","Yuumi"],sm4:["Shyvana","Mel","Jinx"],sm5:["Smeech","Rell","Yone"],
 mk3:["Yorick","Swain"],mk4:["Mordekaiser","Garen","Kayle","Mel"],mk5:["Garen","Mel","Nidalee"],
 jv3:["Braum","Annie","Yorick"],jv4:["Vayne","Zac","Graves","Yorick"],jv5:["Pyke","Twisted Fate","Rakan","Rell"],
 gf3:["Wukong","Janna"],gf4:["Lee Sin","Alune","Leona"],gf5:["Miss Fortune","Dr. Mundo","Rell"],
 io3:["Jinx","Briar"],io4:["Shyvana","Aurora","Gwen"],io5:["Miss Fortune","Leona","Dr. Mundo"],
 il3:["Swain","Kai'Sa"],il4:["Vayne","Twisted Fate"],il5:["Yuumi","Mel","Rell"],
 bn3:["Syndra","Taric","Annie"],bn4:["Zac","Garen","Lux"],bn5:["Garen","Nidalee","Lux"]
};
const RL={Amumu:"f",Aphelios:"c",Draven:"c",Malzahar:"c",Garen:"f","Baron Nashor":"f",Kobuko:"f",Lulu:"c",Zac:"f",Renekton:"f",Graves:"c",Ashe:"c",Zoe:"c",Syndra:"c",Taliyah:"c",Nidalee:"f",Jhin:"c",Thresh:"f",Vladimir:"c",Katarina:"c",Renata:"c",Nasus:"f",Kennen:"f",Senna:"c",Xayah:"c",Neeko:"c",Lillia:"f",Evelynn:"f",Ekko:"f",Akali:"f",Seraphine:"c",Ahri:"c","Kai'Sa":"c",Elise:"f",Sett:"f",Yunara:"c",Ziggs:"c",Annie:"f",Lucian:"c",Galio:"f",Braum:"f",Jinx:"c",Yuumi:"c",Shyvana:"f",Mel:"c",Smeech:"c",Rell:"f",Yone:"f",Rakan:"f",Kayn:"f",Ezreal:"c",Illaoi:"f","K'Sante":"f",Jax:"f",Bard:"c",Leona:"f","Dr. Mundo":"f","Nunu & Willump":"f",Vi:"f",Zeri:"c",Gragas:"f","Twisted Fate":"c",Olaf:"f",Gnar:"c",Karthus:"c",Taric:"f",Viego:"f",Swain:"f",Camille:"f",Yorick:"f",Kayle:"c",Locke:"f",Mordekaiser:"f",Vayne:"c",Pyke:"f",Varus:"c",Samira:"c",Wukong:"f","Lee Sin":"f",Janna:"c",Alune:"c","Miss Fortune":"c",Aurora:"c",Gwen:"f",Tibbers:"f",Briar:"f",Lux:"c"};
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
  ["s","Lên 7 ở 3-5 · Roll nhẹ (~5v) mua Kayle + Yorick → đủ 9★ TỰ MỞ MORDEKAISER ngay ở 7!"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~30v)! Roll Yorick 2★ rồi Garen · Mel 2★ + Mordekaiser → lên 9"],
  ["r","Lên 9 ở 5-2 · Roll (~36v) tìm Mordekaiser 2★ · thêm Nidalee"],
  ["r","Lên 10: thêm Rell (2.14) · có Rakan thì thay Kayle (1.56)"]
 ],
 jv:[
  ["s","KHÔNG roll · Mua Olaf, Gnar, Taric (+ Samira / Karthus) · Đi chợ: Cung Gỗ / Kiếm B.F."],
  ["s","Lên 4 ở 2-1 · KHÔNG roll · Gnar cầm 2 đồ của Vayne mở Samira"],
  ["s","Lên 5 ở 2-5 · KHÔNG roll · Thêm Karthus (3 Pentakill) · Tích 50v"],
  ["s","Lên 6 ở 3-2 · KHÔNG roll · Braum + Annie (4 Dũng Sĩ) · Tích vàng hướng 85v mở Pyke"],
  ["s","Lên 7 ở 3-5 · KHÔNG roll (thấy Vayne · Zac thì mua) · Kết thúc 1 vòng với ≥85v để mở Pyke"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~50v)! Roll Vayne 2★ + Zac 2★ + Graves 2★ (chưa có Pyke: Samira)"],
  ["r","Lên 9 (5-1 → 5-5) · Thêm Twisted Fate sát Vayne · roll Pyke 2★ + TF 2★"],
  ["r","Lên 10 · Thêm Rakan / Rell"]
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
 ah:[
  ["s","KHÔNG roll · Mua Ziggs (gom 2★), Taric, Renekton, Annie · Đi chợ: Nước Mắt / Gậy / Kiếm B.F."],
  ["s","Cấp 4 ở 2-1 · KHÔNG roll · KHÔNG mua XP · Ziggs + Kobuko mở Lulu"],
  ["s","KHÔNG roll · KHÔNG mua XP (tự lên Cấp 5 khoảng 3-1) · Tích đủ 50v"],
  ["r","Lên 6 ở 3-2 · Roll phần vàng trên 50v mỗi vòng tới khi Ashe · Annie · Lulu 3★"],
  ["s","Lên 7 (mốc 5-1) KHI Ashe · Annie · Lulu đã 3★ · Mở Zac · roll nhẹ tìm Zac"],
  ["s","Lên 8 (mốc 5-6) · Thêm Yorick · roll nhẹ nâng Zac"],
  ["s","Lên 9 (mốc 6-5) · Thêm Taliyah / Graves · roll nhẹ nâng tướng 4v"],
  ["s","Lên 10 nếu dư vàng · Thêm Nidalee"]
 ],
 gf:[
  ["s","KHÔNG roll · Mua Elise · Sett · Ezreal · Lucian, đánh để THẮNG"],
  ["s","Lên 4 ở 2-1 · KHÔNG roll · Giữ chuỗi thắng · Thấy Xayah thì mua"],
  ["s","Lên 5 ở 2-5 · KHÔNG roll · Xayah lên sân ngay · Tích 50v"],
  ["s","Lên 6 ở 3-2 · KHÔNG roll · Ôm 50v (25 lợi tức mở Janna)"],
  ["s","Lên 7 ở 3-5 · KHÔNG roll · Đủ 4 Cổ Phong thì chọn Cuộn"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~32v)! Roll Xayah 2★ + Wukong 2★ xong DỪNG, phi lên 9"],
  ["r","Lên 9 (5-2) · Roll (~35v) nâng Janna · Lee Sin · Leona 2★ rồi lên 10"],
  ["s","Lên 10 (6-5) · Roll (~19v) · Quái Thú: thắng liên tiếp → Cấp 11"]
 ],
 io:[
  ["s","KHÔNG roll · Mua Elise · Yunara · Annie (gom 2★)"],
  ["s","Lên 4 ở 2-1 · KHÔNG roll · Annie 2★ cầm 1 đồ mở Tibbers"],
  ["s","Lên 5 ở 2-5 · KHÔNG roll · 5 Ionic Spark · Tích 50v"],
  ["s","Lên 6 ở 3-2 · KHÔNG roll · Yunara đủ 3 đồ để mở Jinx"],
  ["s","Lên 7 ở 3-5 · Roll (~2v) mua Jinx · 7 Ionic Spark cho vàng + vật phẩm"],
  ["r","XẢ TIỀN CHÍNH ở Cấp 8 (4-2, ~36v)! Roll Jinx 2★ + Shyvana 2★ xong DỪNG, phi lên 9"],
  ["r","Lên 9 (5-2) · Roll (~36v) nâng Gwen · Miss Fortune 2★ rồi lên 10"],
  ["s","Lên 10 (6-6) · Roll (~23v) · dư vàng: Shyvana / Jinx 3★"]
 ],
 il:[
  ["s","KHÔNG roll · Mua Illaoi (gom 2★), Olaf, Gnar · Đi chợ: Vô Cực / Kiếm B.F. / Cung / Nước Mắt"],
  ["s","Lên 4 ở 2-1 · KHÔNG roll · Bàn Phối Nhạc dồn vào VÀNG"],
  ["s","Lên 5 ở 2-5 · KHÔNG roll · Tích đủ 50v"],
  ["s","Lên 6 ở 3-2 · KHÔNG roll · Ôm 50–70v cho Illaoi tích Danh Vọng"],
  ["r","Lên 7 ở 3-6 · Roll phần vàng trên 50v mỗi vòng tới khi Draven · Kai'Sa 3★"],
  ["s","Lên 8 (5-1 / 5-6) KHI Draven · Kai'Sa đã 3★ · roll nhẹ (~24v) tìm Vayne 2★ + Twisted Fate"],
  ["s","Lên 9 (6-5) · Thêm Yuumi / Mel / Rell · roll nhẹ (~19v) nâng Vayne · Twisted Fate 2★"],
  ["s","Lên 10 nếu dư vàng · Thêm Rell"]
 ],
 bn:[
  ["s","KHÔNG roll · Mua Neeko · Lux · Kennen · Đi chợ: Gậy Quá Khổ / Găng / Mũ Rabadon"],
  ["s","Lên 4 ở 2-1 · KHÔNG roll · Giữ chuỗi thắng"],
  ["s","Lên 5 ở 2-5 · KHÔNG roll · Tích đủ 50v"],
  ["s","Lên 6 ở 3-2 · KHÔNG roll · Tích đủ 50v"],
  ["r","Lên 7 ở 3-6 · Roll phần vàng trên 50v mỗi vòng tới khi Malzahar · Syndra 3★ · mua nhạc cụ Baron"],
  ["s","Lên 8 (5-1 / 5-6) KHI Malzahar · Syndra đã 3★ · roll nhẹ (~22v) tìm Zac 2★"],
  ["s","Lên 9 (6-6) · Garen vào lại · roll nhẹ (~22v) nâng Zac · Garen 2★"],
  ["s","Lên 10 nếu dư vàng · Thêm Nidalee"]
 ]
};
const CAP10={
 sm:{c10:"Yone (1.90 · 2 Đồ Tể + Heartsteel!) hoặc Rakan (1.80) / Rell (2.09 · 2 R&B)",c11:"Rell (2 R&B với Mel) / Dr. Mundo / Bard (4 Jazz!)",c12:"Bard (4 Jazz) + 5v 2★ bất kỳ",sp:"Chảo + Áo Choàng = Ấn Đồ Tể (2 Đồ Tể với Smeech + thêm 1 hệ cho 3 Jazz!) · Xẻng/Chảo kép = +1 ô!"},
 mk:{c10:"Rell (TB 2.14 · 2 R&B với Mel) · có Rakan: thay Kayle (TB 1.56)",c11:"Rakan + Rell",c12:"Tướng 5v 2★ bất kỳ",sp:"Xẻng + Kiếm = Ấn Pentakill gắn cho Mel (TB 3.71) hoặc Nidalee (TB 2.80)!"},
 jv:{c10:"Rakan (TB 2.10) / Rell (TB 2.22) hoặc Samira (TB 2.50 · 4 Xạ Thuật Sư + 3 Ngoại Đạo)",c11:"Samira + Rell / Rakan",c12:"Tướng 5v 2★ bất kỳ",sp:"Ấn Ngoại Đạo gắn cho Vayne (TFTAcademy) → 3 Ngoại Đạo với Graves + Pyke."},
 jh:{c10:"Rell (TB 1.67) hoặc Rakan",c11:"Senna / Xayah (2 Hitmaker)",c12:"Tướng 5v 2★ bất kỳ",sp:"Vòng Tròn / Vương Miện Cổ Điển = thêm 1 Cổ Điển (6 Cổ Điển)! Ấn Hitmaker gắn Smeech."},
 ky:{c10:"Rell (2 R&B với Mel · TB 2.02) hoặc Yone (TB 1.95)",c11:"Lucian (4 Jazz) / Locke (3 Tốc Kích)",c12:"Tướng 5v 2★ bất kỳ",sp:"Ấn Đồ Tể / Pentakill / Rock giúp đủ 9 hệ mở Smeech sớm!"},
 ah:{c10:"Nidalee (3 Biên Đạo với Lulu + Syndra)",c11:"Vi / Zeri (có trong vài bàn Cấp 10, số liệu ít ván)",c12:"Tướng 5v 2★ bất kỳ",sp:"Xẻng + Nước Mắt = Ấn Beach Pop → lên 5 Beach Pop sớm (thêm nhạc cụ thứ 2). TFTAcademy: Ấn Biên Đạo gắn cho Ashe."},
 gf:{c10:"Rakan (TB 1.54) / Sona (1.65) / Rell (1.86) / Aphelios (1.92)",c11:"CẤP 11 THẬT (Cuộn Quái Thú): thêm tướng 5–7v bất kỳ · 4 Cổ Phong ở Cấp 11 = 99,7% về nhất",c12:"Tướng 5v 2★ bất kỳ",sp:"Quái Thú: nhận XP bằng 20% máu đang có, mỗi trận thắng thêm XP; THUA 2 TRẬN LIÊN TIẾP = BỊ LOẠI. Không chắc thì lấy Cuộn Thỉnh Nguyện (TB 3.27, an toàn hơn)."},
 io:{c10:"Rakan (TB 1.94) / Rell (2.30) / Dr. Mundo (2.35) · đủ chữ ký Nhạc Hội: 10 Ionic Spark (TB 1.09)",c11:"Dr. Mundo / Nunu & Willump",c12:"Tướng 5v 2★ bất kỳ",sp:"Ấn Ionic Spark (lõi Vương Miện / Vòng Tròn) gắn cho Miss Fortune / Leona → đủ mốc Ionic Spark sớm hơn 1 tướng."},
 il:{c10:"Yuumi + Rell (TB 1.57) / Mel + Rell (TB 1.58)",c11:"Yuumi + Mel + Rell",c12:"Tướng 5v 2★ bất kỳ",sp:"Ấn Illbeats (lõi Vương Miện / Vòng Tròn Illbeats) gắn cho Kai'Sa → 4 Illbeats sớm, bản phối mạnh hơn 65% (MetaTFT: Kai'Sa 3★ cầm Ấn IllBeats TB 2.26–2.36)."},
 bn:{c10:"Nidalee (3 Biên Đạo với Syndra + Garen)",c11:"Lux (3 Phi Thường với Malzahar + Ekko)",c12:"Tướng 5v 2★ bất kỳ",sp:"Ấn Beach Pop (Xẻng + Nước Mắt) gắn cho Braum / Ekko → 4 Beach Pop; 5 Beach Pop thì thêm nhạc cụ Beach Pop thứ 2 (AI gợi ý, chưa có số liệu)."}
};
const L2N={an:"Ấn / Vương miện tộc",kt:"Kinh tế (vàng, XP, lãi)",do:"Đồ / Chiến đấu"};
const ECOKT={
 sm:{
  5:["r","Lõi kinh tế: lên 8 ở 4-1 roll Jinx 2★ + Shyvana 2★ rồi phi thẳng Cấp 9 ở 4-6!"],
  6:["r","Mở Smeech 7v sớm hơn cả phòng → nâng Smeech 2★ + lên 10!"],
  7:["r","Lên 10 kẹp Yone / Rakan / Rell — gần như chắc Top 1!"]
 },
 mk:{
  5:["r","Lõi kinh tế: lên 8 sớm ở 4-1 roll Yorick · Garen · Mel 2★ rồi phi thẳng Cấp 9 ở 4-6!"],
  6:["r","Roll Mordekaiser 2★ cực sớm ở 4-6 đè nát cả phòng!"],
  7:["r","Lên 10 thêm Rell / Rakan!"]
 },
 jv:{
  4:["s","Lõi kinh tế: dễ chạm mốc 85v ở Cấp 7 để mở khóa Pyke sớm!"],
  5:["r","Mở Pyke xong lên 8 ở 4-2 xả tiền roll Vayne 2★ + Zac 2★ + Graves 2★!"],
  6:["r","Lên 9 sớm thêm Twisted Fate + roll Pyke 2★!"]
 },
 jh:{
  5:["r","Lõi kinh tế: lên 8 sớm roll Jhin 2★ + Thresh 2★ rồi phi thẳng Cấp 9!"],
  6:["r","Mở Smeech sớm hơn cả phòng!"]
 },
 ky:{
  5:["r","Lõi kinh tế: lên 8 sớm roll Kayle · Yorick · Mel 2★ rồi phi thẳng Cấp 9!"],
  6:["r","Mở Smeech sớm hơn cả phòng!"]
 },
 ah:{
  3:["r","Lõi kinh tế: dư vàng thì roll được nhiều hơn mỗi vòng mà vẫn giữ 50v → đủ 3★ sớm rồi lên 7–8!"]
 },
 gf:{
   3:["s","Lõi kinh tế: ôm 50v sớm → mở Janna sớm."],
   5:["r","Lõi kinh tế: lên 8 ở 4-1 roll Xayah 2★ + Wukong 2★ rồi phi thẳng Cấp 9!"],
   6:["r","Lên 10 sớm: 4 Cổ Phong ở Cấp 10 về nhất 40–44%!"]
 },
 io:{
   4:["s","Lõi kinh tế: lên 7 sớm (3-2 / 3-3) bật 7 Ionic Spark → được vàng + Encore sớm!"],
   5:["r","Lõi kinh tế: lên 8 sớm roll Jinx 2★ + Shyvana 2★ rồi phi thẳng Cấp 9!"]
 },
 il:{
   4:["r","Lõi kinh tế: dư vàng thì roll nhiều hơn mỗi vòng mà vẫn giữ 50v → Draven · Kai'Sa 3★ sớm rồi lên 8!"],
   5:["s","Lên 8 sớm hơn khi đã 3★ · roll nhẹ nâng Vayne · Twisted Fate 2★ rồi lên 9!"]
 },
 bn:{
   4:["r","Lõi kinh tế: dư vàng thì roll nhiều hơn mà vẫn giữ 50v → Malzahar · Syndra 3★ sớm, mua đủ nhạc cụ Baron!"],
   5:["s","Lên 8 sớm hơn khi đã 3★ → gọi Baron sớm hơn cả phòng!"]
 }
};
const EMB={
 sm:"Ấn Đồ Tể (Chảo + Áo Choàng) bật 2 Đồ Tể với Smeech + thêm 1 hệ cho 3 Jazz! Ấn Jazz tăng thẳng 4 Jazz!",
 mk:"Ấn Pentakill (Xẻng + Kiếm) gắn cho Mel (TB 3.71) hoặc Nidalee (TB 2.80)!",
 jv:"Ấn Ngoại Đạo gắn cho Vayne (TFTAcademy) → 3 Ngoại Đạo với Graves + Pyke.",
 jh:"Ấn Cổ Điển (từ Vòng Tròn / Vương Miện Cổ Điển) gắn cho Galio / Mel → 6 Cổ Điển! Ấn Hitmaker gắn Smeech bật 2 Hitmaker.",
 ky:"Ấn Đồ Tể (thêm hệ cho Smeech) hoặc Ấn Pentakill / Rock gắn cho Galio / Mel → thêm 1 hệ, mở Smeech dễ hơn!",
 ah:"Ấn Beach Pop (Xẻng + Nước Mắt) gắn cho Annie / Lulu → lên 5 Beach Pop sớm (thêm nhạc cụ thứ 2). TFTAcademy: Ấn Biên Đạo gắn cho Ashe.",
 gf:"Cổ Phong KHÔNG có Ấn, phải đủ cả 4 tướng thật. 2 Cuộn chỉ gắn được cho tướng Cổ Phong: gắn cho Lee Sin (guide).",
 io:"Ấn Ionic Spark (lõi Vương Miện / Vòng Tròn Ionic Spark) gắn cho Leona / Miss Fortune → đủ 7 Ionic Spark sớm hơn 1 tướng (AI gợi ý).",
 il:"Ấn Illbeats (lõi Vương Miện / Vòng Tròn Illbeats) gắn cho Kai'Sa → 4 Illbeats sớm, bản phối mạnh hơn 65% (MetaTFT: Kai'Sa 3★ cầm Ấn IllBeats TB 2.26–2.36).",
 bn:"Ấn Beach Pop (Xẻng + Nước Mắt) gắn cho Braum / Ekko → 4 Beach Pop (AI gợi ý, chưa có số liệu)."
};
const LOCKU={};
const CMP=[["Kiếm B.F.","AD"],["Cung Gỗ","AD"],["Gậy Quá Khổ","AP"],["Nước Mắt","AP"],["Giáp Lưới",""],["Áo Choàng Bạc",""],["Đai Khổng Lồ",""],["Găng Đấu Tập",""],["Xẻng",""]];
const LOCKED=new Set();
const EARLYU={};Object.keys(BR).forEach(b=>{EARLYU[b]=new Set();N.filter(n=>n.b===b&&n.row<=4).forEach(n=>{n.ch.forEach(c=>split(c[0]).forEach(x=>{if(COST[x]&&COST[x]<=3&&!LOCKED.has(x))EARLYU[b].add(x)}));(n.bench||[]).forEach(x=>{if(COST[x]&&COST[x]<=3&&!LOCKED.has(x))EARLYU[b].add(x)})})});
const EU=[...new Set(Object.values(EARLYU).flatMap(s=>[...s]))].sort((a,b)=>COST[a]-COST[b]||a.localeCompare(b));
const META={ah:4.10,jh:4.23,ky:4.25,jv:4.34,mk:4.30,sm:4.31,gf:4.52,io:4.41,il:4.27,bn:4.37};   // MetaTFT 19.2b, 3 ngày, Bạch Kim+ (tải 19/12/2026, sau bản vá 18/12) · bn: bài tự chế, lấy số cụm Malzahar gần nhất
const METAL={ah:3.95,mk:3.97,jh:3.97,il:4.01,sm:4.09,bn:4.12,ky:4.15,io:4.19,jv:4.21,gf:4.25};   // cùng nguồn, rank Sắt–Vàng (người chơi ở Bạc): dùng để nhỉnh nhẹ khi các bài ngang nhau
const uPts=(b,uc)=>Math.round(uc*40/EARLYU[b].size)/10;
const IR={ah:["Nước Mắt","Gậy Quá Khổ","Kiếm B.F.","Găng Đấu Tập"],ky:["Gậy Quá Khổ","Cung Gỗ","Đai Khổng Lồ"],jh:["Kiếm B.F.","Găng Đấu Tập","Áo Choàng Bạc","Nước Mắt"],sm:["Cung Gỗ","Đai Khổng Lồ","Nước Mắt"],mk:["Gậy Quá Khổ","Cung Gỗ","Đai Khổng Lồ"],jv:["Cung Gỗ","Gậy Quá Khổ","Kiếm B.F.","Găng Đấu Tập"],gf:["Nước Mắt","Kiếm B.F.","Găng Đấu Tập","Cung Gỗ"],io:["Cung Gỗ","Gậy Quá Khổ","Kiếm B.F.","Găng Đấu Tập"],il:["Kiếm B.F.","Găng Đấu Tập","Cung Gỗ","Nước Mắt"],bn:["Gậy Quá Khổ","Găng Đấu Tập","Nước Mắt","Giáp Lưới"]};
const uimg=face;
const CIMG={"Kiếm B.F.":"bfsword","Cung Gỗ":"recurvebow","Gậy Quá Khổ":"needlesslylargerod","Nước Mắt":"tearofthegoddess","Giáp Lưới":"chainvest","Áo Choàng Bạc":"negatroncloak","Đai Khổng Lồ":"giantsbelt","Găng Đấu Tập":"sparringgloves","Xẻng":"spatula"};
const cimg=n=>CDNI("items/da_component_"+CIMG[n]);
const FB=`onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'fb',textContent:this.alt}))"`;
const ERLY45=["Xayah","Jinx","Shyvana","Mel","Yuumi","Leona","Zeri","Dr. Mundo","Vi","Nunu & Willump","Yorick","Kayle","Locke","Mordekaiser","Vayne","Pyke","Twisted Fate","Rell","Yone"].filter(x=>COST[x]);
const REC={da_spearofshojin:["Kiếm B.F.","Nước Mắt"],da_gargoylestoneplate:["Giáp Lưới","Áo Choàng Bạc"],da_warmogsarmor:["Đai Khổng Lồ","Đai Khổng Lồ"],da_jeweledgauntlet:["Gậy Quá Khổ","Găng Đấu Tập"],da_spiritvisage:["Đai Khổng Lồ","Nước Mắt"],da_infinityedge:["Kiếm B.F.","Găng Đấu Tập"],da_guinsoosrageblade:["Gậy Quá Khổ","Cung Gỗ"],da_bloodthirster:["Kiếm B.F.","Áo Choàng Bạc"],da_handofjustice:["Nước Mắt","Găng Đấu Tập"],da_titansresolve:["Giáp Lưới","Cung Gỗ"],da_voidstaff:["Nước Mắt","Cung Gỗ"],da_lastwhisper:["Cung Gỗ","Găng Đấu Tập"],da_thiefsgloves:["Găng Đấu Tập","Găng Đấu Tập"],da_steraksgage:["Kiếm B.F.","Đai Khổng Lồ"],da_morellonomicon:["Gậy Quá Khổ","Đai Khổng Lồ"],da_bluebuff:["Nước Mắt","Nước Mắt"],da_krakensfury:["Cung Gỗ","Áo Choàng Bạc"],da_strikersflail:["Đai Khổng Lồ","Găng Đấu Tập"],da_hextechgunblade:["Kiếm B.F.","Gậy Quá Khổ"],da_deathblade:["Kiếm B.F.","Kiếm B.F."],da_sunfirecape:["Giáp Lưới","Đai Khổng Lồ"],da_rabadonsdeathcap:["Gậy Quá Khổ","Gậy Quá Khổ"],da_edgeofnight:["Kiếm B.F.","Giáp Lưới"],da_crownguard:["Gậy Quá Khổ","Giáp Lưới"],da_archangelsstaff:["Gậy Quá Khổ","Nước Mắt"],da_adaptivehelm:["Áo Choàng Bạc","Nước Mắt"],da_protectorsvow:["Giáp Lưới","Nước Mắt"],da_evenshroud:["Áo Choàng Bạc","Đai Khổng Lồ"]};
const INM=Object.fromEntries(Object.values(UB).flat().map(([f,v])=>[f,v]));
const FLEX=[
 ["da_guinsoosrageblade","c","all","Đồ #1 cho cả Jinx (Smeech) lẫn Kayle / Mordekaiser (Pentakill)!"],
 ["da_gargoylestoneplate","f","all","Đồ tank #1 cho Shyvana / Dr. Mundo / Yorick / Zac!"],
 ["da_spiritvisage","f","all","Đồ tank #2 cho Shyvana / Dr. Mundo / Yorick / Zac!"],
 ["da_warmogsarmor","f","all","Đồ tank #3 cho Shyvana / Dr. Mundo / Yorick / Zac!"],
 ["da_infinityedge","c","ad","Đồ chuẩn cho Jinx / Ashe / Jhin!"],
 ["da_lastwhisper","c","ad","Xuyên giáp chuẩn cho Jinx / Vayne / Ashe!"],
 ["da_spearofshojin","c","all","Đồ chuẩn cho Mel / Vladimir · đồ #1 của Xayah (Cổ Phong)"],
 ["da_jeweledgauntlet","c","ap","Đồ chuẩn #2 cho Kayle (Mordekaiser Pentakill)"],
 ["da_voidstaff","c","ap","Xuyên kháng phép cho Kayle / Mel"],
 ["da_bloodthirster","f","all","Đồ đấu sĩ chuẩn cho Mordekaiser / Vi / Smeech!"],
 ["da_edgeofnight","f","all","Sống sót kéo 4 địch cho Mordekaiser!"],
 ["da_sunfirecape","f","all","Đốt máu giữ máu đầu trận cực khỏe"],
 ["da_handofjustice","f","all","Đồ chuẩn cho Graves (Vayne Dũng Sĩ)"],
 ["da_deathblade","c","ad","Đồ #1 cho Jhin (Cổ Điển) / Ashe (Ashe Reroll)"],
 ["da_morellonomicon","c","all","Đồ chuẩn cho Vladimir (Cổ Điển) — Mê Hoặc + Đốt máu"]
];
const CARRY={jh:"Jhin",ah:"Ashe",ky:"Kayle",jv:"Vayne",mk:"Mordekaiser",sm:"Jinx",gf:"Xayah",io:"Jinx",il:"Draven",bn:"Malzahar"};
// ----- Bài CÓ ĐIỀU KIỆN (săn Top 1: gf, io thêm 15/12/2026 · il, bn thêm 16/12/2026) -----
// Tool KHÔNG xếp hạng các bài này chung với bài thường; chỉ hiện dòng 🎲 khi đủ điều kiện, người chơi tự bấm.
// dk() → [[hình tướng / chữ, đã đủ?, chữ giải thích], …]: ĐỦ HẾT mới báo. Mốc máu 60 và "2 con 2★" do AI đặt theo lời guide ("đang thắng", "bài Ionic đã lên sao").
// khoanh: tướng nên khoanh ở shop từ sớm khi chưa chốt bài (mua 1★ rồi bán lại không lỗ).
// giuLoi: có 1 trong các lõi này thì GIỮ thêm các tướng kia trên ghế (cần cả 10 Ionic Spark ở cuối trận).
const _mauOk = () => { const h = typeof mauHienTai === "function" ? mauHienTai() : 0; return !h || h >= 60; };
const SANTOP={
 gf:{
  manh:["Xayah"], dang:() => !!HAVE.Xayah,
  // Xayah 4v: chỉ mua giữ khi đã có đồ hợp (ô "Đồ" ✓), không thì tốn 4v cho bài chắc chắn không đi được
  gom:() => !HAVE.Xayah && SANTOP.gf.dk().some(d => d[0] === "Đồ" && d[1]) ? ["Xayah"] : [],
  dk:() => {
   const it = WTP.gf.items.reduce((n, c) => n + (EARLY.c[c] || 0), 0) + ["da_spearofshojin", "da_infinityedge", "da_lastwhisper"].reduce((n, f) => n + 2 * soDo(f), 0);
   return [
    ["Xayah", !!HAVE.Xayah, "Có Xayah trước vòng đi chợ 3-4"],
    ["Đồ", it >= 2, "Có ít nhất 2 mảnh trong: Nước Mắt · Kiếm B.F. · Găng · Cung (hoặc đã ghép Shojin / Vô Cực / Cung Xanh)"],
    ["❤60+", _mauOk(), "Máu còn từ 60 (đang thắng); chuỗi thua thì đừng chơi"]
   ];
  },
  loi:"Xayah sớm: có thể săn Top 1 bằng 4 Cổ Phong (rank thấp về nhất 19%, các bài thường ~13%), nhưng thua cũng đậm hơn."
 },
 io:{
  // 4 con 1–2v mà bài thường cũng hay cầm: chỉ tính "đang gom" khi đã có 3 con (ô đầu ✓), lúc đó nâng 2 con lên 2★
  re:true, manh:["Elise","Yunara","Annie","Lux"], dang:() => WTP.io.units.filter(u => HAVE[u]).length >= 3,
  gom:() => {
   const us = WTP.io.units.filter(u => HAVE[u]);
   return us.length < 3 || us.filter(u => HAVE[u] >= 2).length >= 2 ? [] : us.filter(u => HAVE[u] < 2);
  },
  dk:() => {
   const us = WTP.io.units.filter(u => HAVE[u]);
   return [
    ["Annie", us.length >= 3, "Có 3 trong 4 con: Elise · Yunara · Annie · Lux"],
    ["2★", us.filter(u => HAVE[u] >= 2).length >= 2, "Ít nhất 2 con đã 2★"],
    ["❤60+", _mauOk(), "Máu còn từ 60 (đang thắng)"]
   ];
  },
  loi:"3 Ionic Spark đã lên sao: có thể đi 7 Ionic Spark (được vàng + Encore nhân bản tướng).",
  giuLoi:{loi:["Ionic Spark Prismatic Tour","Ionic Spark Prismatic Tour+"],giu:["Briar","Lux","Yunara"]}
 },
 il:{
  manh:["Illaoi","Draven","Kai'Sa"], dang:() => !!HAVE.Illaoi,
  // Illaoi chỉ tích Danh Vọng khi ĐỨNG SÂN và tung chiêu (theo vàng đang giữ) → có là cho ra sân ngay, kể cả lúc chưa chốt bài.
  // Người chơi dặn 19/12/2026: "cho Illaoi lên tích nhiệm vụ trước thì ngon hơn".
  raSan:["Illaoi"], raSanTip:"Illaoi phải ĐỨNG SÂN và tung chiêu mới tích Danh Vọng (giữ càng nhiều vàng tích càng nhanh, tối đa 70v). Ngồi ghế thì không tích được gì.",
  // Illaoi 2v: thấy là mua tới 2★. Có Illaoi rồi mới gom Draven / Kai'Sa (3v), có 1 trong 2 con là đủ điều kiện
  gom:() => [...((HAVE.Illaoi || 0) < 2 ? ["Illaoi"] : []), ...(HAVE.Illaoi && !(HAVE.Draven || HAVE["Kai'Sa"]) ? ["Draven", "Kai'Sa"] : [])],
  dk:() => [
   ["Illaoi", (HAVE.Illaoi || 0) >= 2, "Có Illaoi 2★ trước 3-2"],
   ["Draven", !!(HAVE.Draven || HAVE["Kai'Sa"]), "Có Draven hoặc Kai'Sa (3v)"],
   ["❤60+", _mauOk(), "Máu còn từ 60 (đang thắng)"]
  ],
  loi:"Illaoi 2★ + Draven / Kai'Sa sớm: có thể reroll Cấp 7 lấy Draven + Kai'Sa 3★ (rank thấp: lên Cấp 8 về nhất 38%)."
 },
 bn:{
  manh:["Malzahar","Syndra"], dang:() => !!(HAVE.Malzahar || HAVE.Syndra),
  // 2 con 3v: chỉ gom khi đã có 1 con hoặc đã có Gậy (không thì tốn 6v đầu trận cho bài chưa có gì)
  gom:() => HAVE.Malzahar || HAVE.Syndra || (EARLY.c["Gậy Quá Khổ"] || 0) > 0 ? ["Malzahar", "Syndra"].filter(u => !HAVE[u]) : [],
  dk:() => {
   const gay = (EARLY.c["Gậy Quá Khổ"] || 0) + ["da_jeweledgauntlet", "da_rabadonsdeathcap"].reduce((n, f) => n + soDo(f), 0);
   return [
    ["Malzahar", !!HAVE.Malzahar, "Có Malzahar (3v)"],
    ["Syndra", !!HAVE.Syndra, "Có Syndra (3v)"],
    ["Gậy", gay >= 1, "Có Gậy Quá Khổ (hoặc đã ghép Găng Bảo Thạch / Mũ Rabadon)"],
    ["❤60+", _mauOk(), "Máu còn từ 60 (đang thắng)"]
   ];
  },
  loi:"Malzahar + Syndra sớm: có thể reroll Cấp 7 lấy cả 2 con 3★, mua đủ 5 nhạc cụ để mở Baron (bài tự chế, chưa thử trong trận thật)."
 }
};
// Nhạc cụ Baron (đơn vị trong shop của bài bn, tên trên thẻ shop game tiếng Việt → giá). KHÔNG có trong COST (không phải tướng, không ra sân được).
// Máy quét đọc tên thẻ (ROSTER_ALL có thêm các tên này) và khoanh "♪ NHẠC CỤ BARON"; mua rồi thì ghi vào EARLY.nc (live.js) để thôi khoanh.
const NHACCU={"Trống":1,"Phong Cầm":2,"Cello":3,"Trumpet":4,"Sứ Giả Khe Nứt":5};
const nhacCan = b => b === "bn" && STG >= 3 && typeof locked === "function" && locked("Baron Nashor") ? Object.keys(NHACCU).filter(u => !(EARLY.nc || []).includes(u)) : [];
const coLoi = ds => ((typeof EARLY !== "undefined" && EARLY.ag) || []).some(a => ds.includes(a.en));
// Tướng phải giữ thêm vì lõi đã chọn (rỗng nếu bài không có / chưa có lõi đó)
const giuTheoLoi = b => { const g = SANTOP[b] && SANTOP[b].giuLoi; return g && coLoi(g.loi) ? g.giu : []; };
// Bài có điều kiện nào đang ĐỦ điều kiện? (chỉ tính tới Cấp 6, khoảng trước 3-5)
const santopDu = b => EARLY.lk === b || (STG <= 3 && SANTOP[b].dk().every(x => x[1]));
// ----- Bài 🎲 "đang gom" (19/12/2026). Người chơi: "mấy bài săn top 1 khó ra lắm, kiểu mua Illaoi thì tool bảo bán". -----
// Trước đây mảnh của bài 🎲 chỉ được khoanh khi MỌI điều kiện khác đã đủ, còn mua rồi thì bị xếp vào "bán tướng thừa"
// (17/12: mua Illaoi + Draven, vừa chốt Smeech là bảo bán Draven; 18/12: bảo bán Xayah) nên không bao giờ gom đủ.
// Bài 🎲 CÒN CỬA = tới Cấp 6, máu ≥ 60, chưa chốt theo lõi mở bài, chưa có chủ lực của bài thường đang theo. Khi còn cửa:
//   santopMua(): mảnh nên MUA GIỮ lúc này (SANTOP[b].gom) → khoanh ở shop "★ MUA GIỮ", kể cả khi đang theo bài thường.
//   santopGiu(): mảnh đang cầm của bài đã bắt đầu gom (SANTOP[b].dang) → KHÔNG bảo bán. Hết cửa thì bán được (1★ bán không lỗ).
// Luật gom (mua con nào trước, khi nào thôi) do AI đặt, guide không ghi.
const santopTheo = () => (STG > 3 || EARLY.lk || !_mauOk() || (sel !== "all" && (!BR[sel] || SANTOP[sel] || HAVE[CARRY[sel]]))) ? [] : Object.keys(SANTOP).filter(b => BR[b] && SANTOP[b].gom);
// Mỗi lúc chỉ gom 1 bài "đắt" (gf / il / bn): đã cầm mảnh của bài nào thì dồn cho bài đó (bài có nhiều ô ✓ nhất), thôi khoanh
// mảnh mở đầu của bài 🎲 khác để khỏi chôn vàng trên ghế. Bài io (mảnh rẻ, `re`) gom song song.
const _stTien = b => SANTOP[b].dk().filter(d => d[1] && d[0][0] !== "❤").length;
const santopMua = () => {
  const theo = santopTheo(), dat = theo.filter(b => !SANTOP[b].re);
  const nang = dat.filter(b => SANTOP[b].dang()).sort((a, b) => _stTien(b) - _stTien(a));
  return [...new Set([...(nang.length ? [nang[0]] : dat), ...theo.filter(b => SANTOP[b].re)].flatMap(b => SANTOP[b].gom()))].filter(u => COST[u]);
};
const santopGiu = () => { const m = new Map(); santopTheo().filter(b => SANTOP[b].dang()).forEach(b => SANTOP[b].manh.forEach(u => { if (HAVE[u] && !m.has(u)) m.set(u, b); })); return m; };
// Mảnh bài 🎲 đang gom mà phải ĐỨNG SÂN mới tích được (SANTOP[b].raSan): Map tướng → lời giải thích. Đội giữ máu xếp mấy con này vào trước.
const santopRaSan = () => { const m = new Map(); santopTheo().filter(b => SANTOP[b].raSan && SANTOP[b].dang()).forEach(b => SANTOP[b].raSan.forEach(u => { if (HAVE[u]) m.set(u, SANTOP[b].raSanTip || ""); })); return m; };
const TANKFIRST={jh:false,ah:false,ky:false,jv:false,mk:false,sm:false,gf:false,io:false,il:false,bn:false};
const cIcon=c=>`<img src="${cimg(c)}" alt="${esc(c)}" title="${esc(c)}" ${FBI}>`;

// ===== Tộc của từng tướng + mốc kích tộc (nguồn: bảng tra MetaTFT Set 19, tải 12/12/2026) =====
// Dùng để xếp "Đội giữ máu tạm" khi CHƯA chốt bài. Thêm tướng vào COST thì thêm tộc ở đây.
const UTR={"Amumu":["Emo"],"Kobuko":["Hyperpop","Frontman"],"Draven":["Illbeats","Trickshot"],"Viego":["Pentakill","Choreographer","Slayer"],"Neeko":["K/DA","Encore","Prodigy"],"Lillia":["K/DA","Bodyguard"],"Gragas":["K/DA","Juggernaut"],"Kayn":["Heartsteel","Slayer"],"Sett":["Heartsteel","Frontman"],"Ezreal":["Heartsteel","Encore"],"Lux":["Ionic Spark","Prodigy"],"Katarina":["Classical","Slayer"],"Renata":["Classical","Choreographer"],"Nasus":["Classical","Bodyguard"],"Lucian":["Jazz","Hitmaker","Encore"],"Elise":["Ionic Spark","Frontman"],"Yunara":["Ionic Spark","Swiftstriker"],"Annie":["Ionic Spark","Arcanist","Juggernaut"],"Jax":["EDM","Bodyguard","Swiftstriker"],"K'Sante":["Heartsteel","Bodyguard"],"Ekko":["True Damage","Juggernaut","Prodigy"],"Malzahar":["Prodigy"],"Tibbers":["Ionic Spark","Bodyguard"],"Briar":["Ionic Spark","Slayer"],"Bard":["Jazz","Swiftstriker"],"Evelynn":["K/DA","Renegade"],"Seraphine":[],"Ahri":["K/DA","Choreographer"],"Garen":["Choreographer"],"Leona":["K/DA","Bodyguard","Manager"],"Yone":["Heartsteel","Slayer"],"Alune":["Heartsteel","Manager","Prodigy"],"Jhin":["Classical","Encore"],"Mel":["R&B","Arcanist"],"Thresh":["Classical","Frontman"],"Jinx":["Ionic Spark","Hitmaker"],"Shyvana":["Ionic Spark","Frontman"],"Aurora":["Ionic Spark","Renegade"],"Yuumi":["Illbeats","Encore"],"Braum":["Illbeats","Juggernaut"],"Galio":["Jazz","Frontman"],"Senna":["True Damage","Hitmaker"],"Kai'Sa":["K/DA","Trickshot"],"Ziggs":["Hyperpop","Arcanist","Swiftstriker"],"Samira":["Classical","Renegade","Trickshot"],"Tristana":["Hyperpop","Hitmaker"],"Dr. Mundo":["Manager"],"Nidalee":["Choreographer"],"Aphelios":["Heartsteel"],"Gwen":["Ionic Spark"],"Miss Fortune":["Hitmaker"],"Zeri":["Swiftstriker"],"Vi":["EDM","Juggernaut"],"Nunu & Willump":["Frontman"],"Vladimir":["Classical","Arcanist"],"Akali":["K/DA"],"Smeech":["Jazz","Slayer"],"Rakan":["Choreographer"],"Baron Nashor":[],"Rell":["R&B"],"Twisted Fate":["Trickshot"],"Kayle":["Pentakill","Swiftstriker"],"Yorick":["Pentakill","Juggernaut"],"Swain":["Rock","Arcanist","Frontman"],"Camille":["Rock","Slayer"],"Olaf":["Pentakill","Rock","Juggernaut"],"Gnar":["Pentakill","Trickshot"],"Karthus":["Pentakill","Arcanist"],"Mordekaiser":["Pentakill"],"Locke":["Rock","Swiftstriker"],"Ashe":["Beach Pop","Swiftstriker"],"Lulu":["Hyperpop","Choreographer"],"Syndra":["Beach Pop","Choreographer"],"Janna":["Gu Feng","Prodigy"],"Varus":["Rock","Encore"],"Kennen":["True Damage","Bodyguard"],"Renekton":["Beach Pop","Frontman"],"Taric":["Beach Pop","Juggernaut"],"Zoe":["Beach Pop","Arcanist"],"Zac":["Beach Pop","Juggernaut"],"Graves":["Beach Pop","Renegade"],"Taliyah":["Beach Pop","Encore"],"Xayah":["Gu Feng","Hitmaker"],"Wukong":["Gu Feng"],"Lee Sin":["Gu Feng"],"Vayne":["Rock","Trickshot"],"Pyke":["Rock","Renegade"],"Illaoi":["Illbeats","Frontman"],"Qiyana":["True Damage","Renegade"],"Yasuo":["True Damage","Slayer"]};
const TBP={"Arcanist":[2,4,6],"Bodyguard":[2,4,6],"Choreographer":[2,3,4,5],"Collab":[3,5],"Rock":[3,4,5,7],"EDM":[2],"Encore":[2,4],"Frontman":[2,4,6],"Hyperpop":[2,3,4,5],"Heartsteel":[3,5,7],"Gu Feng":[2,3,4],"Hitmaker":[2,4],"Illbeats":[2,3,4],"Ionic Spark":[3,5,7,10],"Jazz":[2,3,4],"Juggernaut":[2,4,6],"K/DA":[3,5,7,10,13,15,21],"Manager":[2,3,4],"Slayer":[2,4,6],"Pentakill":[3,5,7],"Prodigy":[2,3,4,5],"Renegade":[2,3,4,5],"R&B":[2],"Swiftstriker":[2,3,4,5],"Trickshot":[2,3,4],"True Damage":[3,5],"Classical":[2,4,6],"Beach Pop":[3,5,7]};
const UFRONT=new Set(["Kobuko","Viego","Lillia","Gragas","Kayn","Sett","Katarina","Nasus","Annie","Jax","K'Sante","Ekko","Tibbers","Garen","Leona","Yone","Thresh","Shyvana","Braum","Galio","Dr. Mundo","Nidalee","Vi","Nunu & Willump","Vladimir","Rakan","Baron Nashor","Rell","Yorick","Swain","Camille","Olaf","Mordekaiser","Kennen","Renekton","Taric","Zac","Wukong","Lee Sin","Pyke","Illaoi","Qiyana","Yasuo"]);   // tướng tuyến trước (đỡ đòn / đấu sĩ)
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
 "Beach Pop":{n:3,t:"Beach Pop: được NHẠC CỤ đặt lên bàn, cường hóa các ô KỀ nó (đồng minh kề được hồi máu; tướng Beach Pop kề còn thêm tốc đánh + hồi năng lượng). Đặt nhạc cụ ở GIỮA cụm tướng để kề nhiều đồng minh nhất, ưu tiên kề chủ lực Beach Pop. Đừng đặt ở góc hay sát mép. Bài Ashe: giữa Syndra · Ziggs · Taric · Zac · Ashe · Lulu. Bài Vayne: ngay sau Zac + Yorick, giữa Graves · Olaf · Pyke · Taric. Bài Baron: hàng 2 giữa Zac · Braum · Taric · Ekko · Syndra."}
};
