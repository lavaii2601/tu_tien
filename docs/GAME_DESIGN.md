# Thiết kế game — MVP Chương I

## Trụ cột

1. **Không có phe định sẵn.** Mọi lựa chọn cộng vào các trục Đạo Tâm; NPC, giá cả, nhiệm vụ, danh hiệu và hội thoại phản ứng theo đó.
2. **Chiến đấu cần kỹ năng, không chỉ chỉ số.** Boss có cảnh báo vùng, nhiều giai đoạn, cơ chế phải né hoặc phải giải. Áp chế cảnh giới mạnh nhưng không tuyệt đối.
3. **Tu luyện là một hệ thống, không chỉ là cấp.** Tu vi đến từ tọa thiền, giết quái, đan dược; đột phá có rủi ro; đại cảnh giới phải vượt Thiên Kiếp.
4. **Build = Linh Căn + Công Pháp + Pháp Bảo + Kỹ Năng + Cảnh Giới.** Linh căn hiếm không mạnh hơn tuyệt đối, chỉ khác hướng.

## Vòng lặp

```
Khám phá → Nhiệm vụ → Chiến đấu → Tài nguyên → Tu luyện → Nâng cấp → Đột phá → Mở khu vực mới
```

## Cốt truyện Chương I · Thanh Hà Khởi Duyên

| # | Nhiệm vụ | Nội dung |
|---|---|---|
| 1–3 | Thanh Hà Sơ Tỉnh · Linh Thảo Cho Dược Bà · Đêm Lang Tập | Đời thường ở Thanh Hà Thôn; đêm yêu lang tập kích làng |
| 4 | Vô Tự Thiên Thư | Nhân vật thức tỉnh, cuốn sách không chữ bắt đầu hiện chữ (tâm pháp đầu tiên) |
| 5–7 | Tiên Duyên · Khảo Hạch Nhập Môn · Ngoại Môn Đệ Tử | Lăng Sương của Thanh Vân Tông đến; thử linh căn, khảo hạch, nhập ngoại môn |
| 8–11 | Những Người Không Trở Về · Bóng Tối Hắc Phong · Trại Chủ Hắc Phong · Mật Thư Huyết Liên | Đệ tử mất tích ở Hắc Phong Sơn; sơn trại chỉ là bình phong cho thế lực khác |
| 12–13 | Vọng Nguyệt Thành · Hương Dẫn Hồn | Lần theo manh mối ở thành; Thiên Cơ Các, sổ sách và hương dẫn hồn |
| 14 | Trúc Cơ Chi Kiếp | Đột phá Trúc Cơ: Thiên Kiếp và Vấn Tâm (Tâm Ma) |
| 15–17 | Táng Tiên Cốc Khai Mở · Huyết Trận · Thiên Môn Không Tự Đóng | Bí cảnh, câu đố trụ ngũ hành, Mạc Huyền, Kiếm Linh; bia đá khắc *"Thiên Môn không tự đóng"* → **Chương II — Chính Tà Phong Vân** |

24 nhiệm vụ phụ: tông vụ (thanh trừ, thu hái, khoáng), luận võ với Triệu Phong, đan phòng, thăng nội môn, truy nã, đấu trường ngầm, thương đội, các câu chuyện nhỏ có lựa chọn đạo đức (món nợ của Liễu Thị, Bạch Hồ cầu cứu, viên ngọc bị trộm, kiện hàng không tên, vong hồn Hàn Phong…).

## Khu vực

| Khu vực | Vai trò | Cảnh giới gợi ý |
|---|---|---|
| Thanh Hà Thôn | Làng khởi đầu, hướng dẫn, sự kiện đêm | Phàm Nhân |
| Thanh Vân Tông | Tông môn: khảo hạch, Tàng Kinh Các, Đan Phòng, kiếm đài, linh mạch | Luyện Khí 1–2 |
| Hắc Phong Sơn | Rừng núi, sơn trại, đầm độc, hang sói | Luyện Khí 2–4 |
| Vọng Nguyệt Thành | Thành thị: Bách Bảo Lâu, Thiên Cơ Các, chợ đen, đấu trường ngầm | Luyện Khí 3–4 |
| Độ Kiếp Đài | Đấu trường Thiên Kiếp (không gian riêng) | Luyện Khí Viên Mãn → Trúc Cơ |
| Táng Tiên Cốc | Bí cảnh cuối chương | Trúc Cơ |

Mỗi khu vực có ngày/đêm (một số quái, NPC, nhiệm vụ chỉ xuất hiện ban đêm), linh mạch tăng tốc tu luyện, cổng dịch chuyển, mục lục Thiên Thư (Codex).

## Cảnh giới & tu luyện

- **Phàm Nhân → Luyện Khí (Sơ/Trung/Hậu/Viên Mãn) → Trúc Cơ (4 tầng)**. Các cảnh giới sau (Kim Đan … Tiên Đế) đã có trong dữ liệu nhưng khóa.
- Cấp tuyến tính: Phàm Nhân = 0, Luyện Khí 1–4, Trúc Cơ 5–8. Tu vi cần cho mỗi bậc: 50 → 100 → 220 → 400 → 650 → 1100 → 1700 → 2500 → 3600.
- **Tọa thiền (T)**: `tốc độ = (1 + 0.35·cấp) × (1 + bonus tu luyện) × hệ số linh căn × hệ số công pháp × mật độ linh khí`. Bị gián đoạn khi bị đánh; linh mạch cho mật độ cao hơn.
- **Giết quái** cho tu vi `(4 + 3·cấp quái) × (15 nếu boss)`, giảm một nửa cho mỗi cấp chênh lệch quá 1 — không thể cày quái yếu.
- **Tiểu đột phá**: tỉ lệ thành công `92% − 1.5%·cấp` (+8% nếu dùng đan hộ mạch), thất bại mất 10% tu vi.
- **Đại đột phá (Trúc Cơ)**: cần Trúc Cơ Đan, dịch chuyển tới Độ Kiếp Đài: nhiều đợt sét có cảnh báo → Vấn Tâm (đánh Tâm Ma, có phân thân và gương) → tia sét cuối. Thất bại không mất nhân vật hay Trúc Cơ Đan: mất 20% tu vi và bị Trọng Thương một thời gian.

## Đạo Tâm

| Trục | Tăng khi | Ảnh hưởng |
|---|---|---|
| Chính Đạo | Cứu người, tha kẻ hàng, giữ lời | Danh hiệu, thoại NPC chính phái, nhiệm vụ riêng |
| Hắc Đạo | Lợi ích trên hết, uy hiếp, giao dịch mờ ám | Chợ đen, nhiệm vụ hắc đạo |
| Sát Nghiệp | Giết người/kẻ đã hàng | ≥ 50: giá cửa hàng +15%, danh hiệu *Sát Tinh* |
| Danh Vọng | Việc lớn được biết đến | Giảm giá (0.2%/điểm) |
| Nhân Quả | Ẩn — hiện khi mở mục Thiên Thư tương ứng | Hậu quả muộn của các lựa chọn |
| Ma Khí | Tu ma công, dùng vật phẩm tà | +công (tối đa 15%), hút máu (tối đa 5%), giảm hồi linh lực mạnh |

Thiện cảm với 8 thế lực (Thanh Hà, Thanh Vân, Vọng Nguyệt, Hắc Phong Trại, Yêu Tộc, Thiên Cơ Các, Dược Vương, Huyết Ma) ảnh hưởng giá (0.3%/điểm, giá trong khoảng 70%–140%) và mở hội thoại. Danh hiệu tính từ tổ hợp các trục: *Vô Danh Tán Nhân, Thiếu Hiệp, Chính Đạo Hiệp Khách, Tà Khách, Hắc Đạo Kiêu Hùng, Bán Chính Bán Tà, Ma Đạo Tân Tú, Sát Tinh*.

## Trường phái (chọn khi tạo nhân vật)

Mỗi phái tặng **công pháp khởi đầu** (tầng 1, kỹ năng đầu gắn sẵn ô Q) và hình minh họa riêng (14 tư thế). Người chơi có thể dùng hình phái hoặc **Tùy chỉnh** (nam/nữ + 8 màu tóc); đổi lại trong game ở phím K. Giới tính quyết định cách NPC xưng hô.

| Phái | Công pháp khởi đầu | Lối chơi | Độ khó |
|---|---|---|---|
| Kiếm Tu | Thanh Vân Kiếm Quyết | Cận chiến, phi kiếm, cơ động | Vừa |
| Pháp Tu | Huyền Băng Quyết | Tầm xa, làm chậm / đóng băng | Vừa |
| Thể Tu | Kim Cương Bất Hoại Thể | Cận chiến, chống chịu, hộ thuẫn | Dễ |
| Y Tu | Thanh Mộc Trường Sinh Quyết | Hồi phục, trói chân | Vừa |
| Trận Tu | Cửu Cung Trận Quyết *(mới)* | Kết giới làm chậm, phù trận nổ liên hoàn | Khó |
| Ngự Thú | Vạn Linh Ngự Thú Quyết *(mới)* | Triệu hồi linh thú, sóng âm đẩy lùi | Vừa |
| Ma Tu | Huyết Sát Ma Công | Hút máu, liều lĩnh — khởi đầu 15 Ma Khí, 5 Hắc Đạo | Khó |
| Lôi Tu | Lôi Đình Quyết | Bộc phát, sét lan, chí mạng | Khó |

Khi nhập Thanh Vân Tông, danh sách công pháp miễn phí ẩn công pháp người chơi đã có, nên phái trùng (Kiếm Tu, Thể Tu, Pháp Tu) vẫn được chọn một công pháp khác.

**Tùy tạo dung mạo Ma Tu**: Ma Tu chọn "Tùy tạo dung mạo" sẽ ghép nhân vật từ bộ phận vẽ tay — 8 kiểu tóc × 11 màu tóc, 6 sắc da, 6 đôi mắt, 8 kiểu mày, 8 khóe miệng, áo / hạ y / đai / giày (6 bộ, phối tự do), đồ đội đầu, trâm, áo choàng/khăn, vật đeo hông và vật cầm tay. Xem trước chính diện / sau lưng; trong game dùng đúng hình ghép (đi lại có nhún), đổi lại ở phím K.

## Linh căn

| Linh căn | Tu luyện | Hướng build |
|---|---|---|
| Kim | ×1.00 | Công, sát thương chí mạng |
| Mộc | ×1.15 | Hồi phục, trị liệu |
| Thủy | ×1.10 | Linh lực, hồi linh lực |
| Hỏa | ×1.00 | Sát thương kỹ năng, hiệu ứng |
| Thổ | ×0.95 | Phòng thủ, máu |
| Phong *(biến dị)* | ×0.90 | Tốc độ, hồi né, tốc đánh |
| Lôi *(biến dị)* | ×0.85 | Chí mạng, hiệu ứng |
| Băng *(biến dị)* | ×0.90 | Hiệu ứng khống chế, giảm sát thương |

Linh căn biến dị tu luyện chậm hơn nhưng có thưởng kỹ năng đồng hệ cao hơn (30% so với 15–20%). Linh căn hợp hệ với công pháp cho thêm tới 15% tốc độ tu luyện.

## Chiến đấu

- **Điều khiển**: WASD theo hướng màn hình, chuột trái đánh thường (combo theo loại vũ khí: kiếm, đao, quyền, phiến, trượng), Q/E/F/chuột phải cho 4 kỹ năng, R pháp bảo, Space né (2 lượt, có miễn thương).
- **Ngũ hành + biến dị**: khắc chế ×1.3, bị khắc ×0.8, cùng hệ ×0.9.
- **Áp chế cảnh giới**: mỗi đại cảnh giới thấp hơn ×0.65 sát thương, cao hơn ×1.15; trong cùng đại cảnh giới ±3%/tầng (tối đa ±15%).
- **Sát thương**: `công × hệ số kỹ năng × K/(K + thủ) × ngũ hành × áp chế × (1 + bonus) × (1 − giảm sát thương) × (0.93–1.07)`, `K = 40 + 12·cấp bên thủ`.
- 18 hiệu ứng (Thiêu Đốt, Trúng Độc, Xuất Huyết, Đóng Băng, Choáng, Trói Buộc, Hộ Thuẫn, Phá Giáp, Kính Phản…), độ trụ (poise) chống choáng/đẩy lùi, hitstop khi trúng đòn.
- Kỹ năng có 11 kiểu hành vi (đạn, cận chiến, lướt, vùng, trận pháp, sét lan, triệu hồi, buff, hồi máu, dịch chuyển, nhảy đập) và được nâng bằng Điểm Ngộ Đạo.

### Boss

| Boss | Giai đoạn | Cơ chế chính |
|---|---|---|
| Huyết Nhãn Lang Vương | 2 | Vồ liên hoàn, tru gọi bầy; Huyết Nguyệt cuồng bạo ở 50% |
| Đồ Cương (Trại chủ Hắc Phong) | 2 | Chém vòng, ném bom, xung phong; lốc Hắc Phong Phù. Kết thúc bằng lựa chọn: kết liễu (Sát Nghiệp), giải về thành (Chính Đạo) hoặc lấy kho báu rồi thả (Hắc Đạo) |
| Thanh Lân Mãng Vương | 2 | Độn thổ trồi lên, phun độc; vòng độc lớn ở giai đoạn 2 — vùng an toàn duy nhất là sát bên boss |
| Triệu Phong (luận võ) | 2 | Đấu không chết người (dừng ở 10% máu), phi kiếm ở giai đoạn 2 |
| Tâm Ma (Thiên Kiếp) | 2 | Bản sao chiêu thức người chơi, phân thân, sét |
| Mạc Huyền | 3 | Giai đoạn Huyết Trận: bất tử, phải phá các Huyết Châu quanh trận; Huyết Hải: mưa máu |
| Vô Danh Kiếm Linh | 3 | Mưa kiếm có cảnh báo, kiếm trận tia, Vạn Kiếm Quy Tông |

## Kinh tế & vật phẩm

- Tiền tệ: Linh Thạch; đóng góp tông môn đổi bí kíp/đan dược ở Tàng Kinh Các, Đan Phòng.
- 5 phẩm cấp (Phàm → Hoàng → Huyền → Địa → Thiên). 6 ô trang bị: vũ khí, áo, mũ, giày, phụ kiện, pháp bảo. Áo đổi màu y phục nhân vật; vũ khí đổi kiểu đánh thường.
- Bán lại 30% giá. 10 cửa hàng, giá chịu ảnh hưởng Đạo Tâm và thiện cảm.

## Ngoài phạm vi MVP

Multiplayer, tông môn của người chơi, chế tạo/luyện đan chủ động, chợ giao dịch, bảng xếp hạng, các cảnh giới trên Trúc Cơ, Chương II. Xem [ROADMAP.md](ROADMAP.md).
