# Lộ trình

Thứ tự phát triển theo bản thiết kế gốc. ✅ đã có trong MVP, ⏭ việc tiếp theo.

| # | Hạng mục | Trạng thái |
|---|---|---|
| 1 | Di chuyển (WASD theo màn hình, tìm đường khi bấm chuột) | ✅ |
| 2 | Bản đồ (ZoneBuilder, 6 khu vực, ngày/đêm, cổng) | ✅ |
| 3 | Nhân vật (chỉ số, linh căn, Đạo Tâm, ngoại hình) | ✅ |
| 4 | Chiến đấu (combo, né, kỹ năng, hiệu ứng, ngũ hành, áp chế) | ✅ |
| 5 | Quái (6 kiểu AI, sinh lại, rơi đồ) | ✅ |
| 6 | NPC & hội thoại có lựa chọn | ✅ |
| 7 | Nhiệm vụ (chính tuyến nối tiếp, nhiệm vụ phụ, theo dõi) | ✅ |
| 8 | Hành trang | ✅ |
| 9 | Trang bị | ✅ |
| 10 | Tu luyện (tọa thiền, đột phá, Thiên Kiếp) | ✅ |
| 11 | Kỹ năng & công pháp | ✅ |
| 12 | Boss nhiều giai đoạn | ✅ |
| 13 | Cốt truyện Chương I | ✅ |
| 14 | Tài khoản & lưu đám mây | ✅ |
| 15 | Multiplayer presence & tổ đội | ✅ (1 instance) |

## Giai đoạn 2 — Hoàn thiện MVP

- Âm thanh: nhạc nền theo khu vực, hiệu ứng đòn đánh/kỹ năng (Web Audio, tải lười).
- Cân bằng: ghi log chiến đấu (thời gian giết boss, số lần chết) để chỉnh hệ số; bảng cấu hình độ khó.
- Tùy chỉnh phím, hỗ trợ tay cầm, cài đặt đồ họa (tắt hạt, giảm độ phân giải texture).
- Tối ưu: tách bundle Phaser (`manualChunks`), cache texture sinh thủ tục vào IndexedDB để vào game nhanh hơn.
- Bản địa hóa: tách chuỗi hiển thị ra bảng ngôn ngữ (hiện viết thẳng tiếng Việt trong dữ liệu).
- Kiểm thử tự động: đưa kịch bản Chrome headless (chạy xuyên Chương I) vào CI.

## Giai đoạn 3 — Multiplayer (module `realtime`)

Mục tiêu: nhìn thấy người chơi khác trong cùng khu vực, tổ đội đánh boss, chat. Không làm MMO quy mô lớn ngay.

1. ✅ **Gateway WebSocket** (NestJS `@WebSocketGateway`, xác thực bằng JWT hiện có). Mỗi khu vực là một "phòng".
2. ✅ **Presence vị trí**: client gửi vị trí 12 lần/giây, server phát snapshot/upsert theo phòng; client nội suy và hiển thị trên map/minimap. ⏭ Quái và boss khu vực chung vẫn cần chuyển lên server.
3. **Chuyển quyền làm chủ**: luật chiến đấu đã nằm trong `shared` (`computeDamage`, chỉ số, cảnh giới) nên server tính sát thương và phần thưởng; bản lưu không còn do client gửi lên nguyên khối mà do server ghi theo sự kiện.
4. **Redis**: presence, pub/sub giữa nhiều instance, giới hạn tần suất dùng chung (thay bộ đếm trong bộ nhớ hiện tại). Hiện presence/party nằm trong bộ nhớ nên Railway phải chạy **một replica**. `docker compose --profile realtime` đã có sẵn Redis.
5. ✅ Tổ đội tối đa 4 người (mời/nhận/từ chối/rời, hiển thị class và khu vực). ⏭ Chat khu vực/thế giới/tông môn và giao dịch trực tiếp.

## Giai đoạn 4 — Chương II · Chính Tà Phong Vân

- Kim Đan (4 tầng) — dữ liệu cảnh giới đã có, chỉ cần mở khóa `MVP_MAX_REALM` và cân bằng.
- Khu vực mới: chính đạo liên minh và Huyết Ma Tông; Nhân Quả bắt đầu đòi nợ (hậu quả của lựa chọn ở Chương I, đọc từ các flag như `mq10.choice`).
- Tông môn nâng cấp: nội môn → chân truyền, nhiệm vụ tông môn hằng ngày, phản bội tông môn.
- Luyện đan, luyện khí (chế tạo pháp bảo), trận pháp đặt được.
- Bí cảnh có thời hạn, sinh ngẫu nhiên theo seed (dùng lại `ZoneBuilder`).
- Kết cục phân nhánh theo Đạo Tâm.

## Hạ tầng

- PostgreSQL: thêm bảng `events` (nhật ký hành động phục vụ chống gian lận và phân tích).
- Object Storage + CDN cho tài nguyên nghệ thuật thật (khi thay đồ họa vẽ thủ tục), client tĩnh qua Cloudflare.
- Bảng xếp hạng (cảnh giới, thời gian hạ boss, Đạo Tâm) — truy vấn trên `characters.summary`.
- Sao lưu định kỳ, giám sát (health check đã có ở `/api/health`).
