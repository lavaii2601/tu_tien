# 天命無名 · Thiên Mệnh Vô Danh

Web RPG 2.5D (isometric) đề tài tu tiên. Thế giới mở nhiều giới vực, không chia sẵn chính/tà: các chỉ số **Đạo Tâm** quyết định con đường của nhân vật.

Bản hiện tại là **MVP — Chương I · Thanh Hà Khởi Duyên**: từ Thanh Hà Thôn đến bí cảnh Táng Tiên Cốc, kết thúc bằng dòng khắc *"Thiên Môn không tự đóng"* và mở màn **Chương II — Chính Tà Phong Vân**.

| Nội dung MVP | Số lượng |
|---|---|
| Khu vực | 6 (Thanh Hà Thôn, Thanh Vân Tông, Hắc Phong Sơn, Vọng Nguyệt Thành, bí cảnh Táng Tiên Cốc, Độ Kiếp Đài) |
| Cảnh giới | 3 (Phàm Nhân → Luyện Khí 4 tầng → Trúc Cơ 4 tầng, có Thiên Kiếp) |
| Kỹ năng | 22 (17 kỹ năng + 5 kỹ năng pháp bảo), 8 công pháp, 8 linh căn |
| Quái | 21 quái thường, 7 boss/đối thủ nhiều giai đoạn |
| Nhiệm vụ | 41 (17 chính tuyến + 24 phụ) |
| Vật phẩm | 85 (vũ khí, giáp, phụ kiện, pháp bảo, đan dược, nguyên liệu, bí kíp) |
| NPC | 32 NPC, 106 đoạn hội thoại có lựa chọn |

## Chạy thử

Yêu cầu: **Node.js ≥ 22.12**.

```bash
npm install
npm run dev
```

- Game: http://localhost:5173 (Vite, tự proxy `/api` sang server)
- Quản trị: http://localhost:5173/admin/ (xem mục [Quản trị](#quản-trị))
- API: http://localhost:3000/api/health

Không cần cơ sở dữ liệu để chạy thử: khi `DATABASE_URL` để trống, server lưu tài khoản/nhân vật vào file JSON trong `apps/server/.data/`. **Game bắt buộc đăng nhập** nên luôn cần server chạy cùng (`npm run dev`).

Vào game: **Đăng nhập / Đăng ký → Chọn nhân vật → Tạo nhân vật** (3 bước: chọn 1 trong 8 trường phái — xem hình minh họa ở 14 tư thế, công pháp và kỹ năng khởi đầu → chọn hình trường phái hoặc *Tùy chỉnh* giới tính, màu tóc → đặt đạo hiệu). Mỗi tài khoản tối đa 5 nhân vật. Ngoại hình đổi lại được trong game ở phím **K → Ngoại hình trường phái**. Hành trình cũ chỉ lưu trên trình duyệt (từ trước khi bắt buộc đăng nhập) hiện ở danh sách nhân vật với nút *Đưa lên tài khoản*.

Thêm `?debug` vào URL để mở `window.__tmvd = { app, game }` khi kiểm thử.

### Các lệnh

| Lệnh | Việc |
|---|---|
| `npm run dev` | Build `shared`, chạy shared (watch) + server + client |
| `npm run dev:client` | Chỉ client (cần server đang chạy ở cổng 3000 để đăng nhập) |
| `npm run build` | Build shared → client → server |
| `npm start` | Chạy server production, phục vụ luôn client đã build |
| `npm run typecheck` | Kiểm tra kiểu cả 3 package |
| `npm test` | Unit test cho `shared` (công thức, save schema, kiểm tra dữ liệu game) |

## Điều khiển

| Phím | Việc |
|---|---|
| W A S D | Di chuyển (theo hướng màn hình) |
| Chuột trái | Đánh thường về phía con trỏ · bấm NPC/vật thể để tương tác |
| Q · E · F · Chuột phải | 4 ô kỹ năng (gắn trong bảng Công Pháp) |
| Space | Né (miễn thương trong chớp mắt, 2 lượt nạp) |
| R | Kích hoạt pháp bảo |
| 1 · 2 · 3 | Đan dược ở ô nhanh |
| G | Tương tác với đối tượng gần nhất |
| T | Tọa thiền tu luyện |
| C / I / K / J / B | Nhân vật · Hành trang · Công pháp · Nhiệm vụ · Vô Tự Thiên Thư |
| Esc | Menu, lưu game, tài khoản |
| Cuộn chuột | Phóng to / thu nhỏ |

> Bản thiết kế gốc đề xuất kỹ năng ở Q/W/E/R. Vì W đã dùng để di chuyển và R dành cho pháp bảo, kỹ năng được chuyển sang **Q · E · F · Chuột phải**.

## Cấu trúc

```
packages/shared   @tmvd/shared — luật chơi, công thức, toàn bộ dữ liệu game, bản đồ, save schema (dùng chung client + server)
apps/client       @tmvd/client — Phaser 3 + TypeScript + Vite; giao diện DOM phủ trên canvas; đồ họa vẽ thủ tục bằng Canvas 2D
apps/server       @tmvd/server — NestJS: tài khoản (JWT), lưu nhân vật lên đám mây; PostgreSQL hoặc file JSON
docs/             Kiến trúc, thiết kế game, lộ trình
```

Chi tiết: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) · [docs/ROADMAP.md](docs/ROADMAP.md)

## Triển khai

Một image Docker phục vụ cả game lẫn API (`/` là client, `/api` là REST).

```bash
docker compose up --build        # app + PostgreSQL → http://localhost:3000
```

**Railway**: tạo service từ repo (dùng `Dockerfile` và `railway.json`, health check `/api/health`), thêm plugin PostgreSQL, đặt biến:

| Biến | Ghi chú |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (biến tham chiếu, đi qua mạng nội bộ Railway). Migration tự chạy khi khởi động (có khóa advisory, an toàn khi nhiều instance) |
| `DATABASE_SSL` | Để trống khi dùng URL nội bộ; `true` nếu dùng URL công khai cần TLS |
| `JWT_SECRET` | **Bắt buộc** ở production — server từ chối khởi động nếu thiếu |
| `CORS_ORIGIN` | Chỉ cần khi client đặt ở domain khác (ví dụ CDN/Cloudflare Pages) |

Presence và tổ đội hiện lưu trong bộ nhớ của service. Trên Railway hãy giữ **một replica**; chỉ tăng số replica sau khi cấu hình Socket.IO Redis adapter và chuyển party/presence sang Redis.

Cấu trúc database nằm ở [apps/server/sql/schema.sql](apps/server/sql/schema.sql) (bảng `accounts`, `characters`, `admin_audit`, `schema_migrations`). **Không cần chạy** — mỗi lần khởi động server tự tạo bảng và **tự bổ sung cột/bảng còn thiếu** (kể cả khi file này từng chỉ chạy được một phần). Kiểm tra bằng `https://<domain>/api/health`: `"db": { "ok": true, "missing": [] }`; nếu database không kết nối được, endpoint trả `503` kèm nguyên nhân. Nếu vẫn muốn tạo sẵn bằng tay (dán được vào tab Data của Railway, chạy lại nhiều lần vẫn an toàn):

```bash
psql "<DATABASE_PUBLIC_URL của Railway>" -f apps/server/sql/schema.sql
# hoặc dùng Railway CLI: railway connect Postgres   → trong psql: \i apps/server/sql/schema.sql
```

Client có thể tách ra CDN: build với `VITE_API_BASE=https://<api-domain>/api` rồi đưa `apps/client/dist` lên Cloudflare Pages / Object Storage. Xem đầy đủ trong [.env.example](.env.example).

## API

| Phương thức | Đường dẫn | Mô tả |
|---|---|---|
| GET | `/api/health` | Trạng thái, loại lưu trữ |
| POST | `/api/auth/register` · `/api/auth/login` | `{username, password}` → `{token, user}` (giới hạn 20 lần / 10 phút / IP) |
| GET | `/api/auth/me` | Người dùng hiện tại |
| GET | `/api/characters` | Danh sách nhân vật (tóm tắt) |
| POST | `/api/characters` | `{data}` → `{id, version}` |
| GET | `/api/characters/:id` | `{id, version, data}` |
| PUT | `/api/characters/:id` | `{data, version}` → `{id, version}`; `409` nếu bản trên máy chủ mới hơn |
| DELETE | `/api/characters/:id` | Xóa |

Mọi bản lưu được kiểm tra bằng cùng `SaveSchema` (zod) với client, kèm vài kiểm tra chống gian lận nhẹ (cảnh giới vượt giới hạn phiên bản, linh thạch bất thường).

API quản trị (`/api/admin/*`, cần tài khoản có `role = 'admin'`): `GET overview?days=7|30|90|0`, `GET accounts`, `POST accounts/:id/ban` `{reason}`, `POST accounts/:id/unban`, `GET characters`, `GET characters/:id`, `DELETE characters/:id`, `GET audit`. Kiểu dữ liệu dùng chung nằm ở `packages/shared/src/api/admin.ts`.

## Quản trị

Trang quản trị ở **`/admin/`** (cùng domain với game, ví dụ `https://<domain>/admin/`):

- **Tổng quan** — người chơi hoạt động, tài khoản mới mỗi ngày, phân bố cảnh giới, tiến độ cốt truyện chính (nhiệm vụ nào người chơi bỏ cuộc), vị trí, linh căn, danh hiệu Đạo Tâm; lọc theo 7 / 30 / 90 ngày / tất cả. Mỗi biểu đồ có nút **Bảng** để xem số liệu dạng bảng.
- **Tài khoản** — tìm kiếm, xem lần đăng nhập gần nhất, **khóa / mở khóa** kèm lý do. Khóa có hiệu lực ngay ở lần gọi máy chủ kế tiếp của người chơi.
- **Nhân vật** — tìm theo tên nhân vật hoặc tài khoản, xem chi tiết bản lưu (cảnh giới, Đạo Tâm, nhiệm vụ, trang bị, hành trang), tải JSON, xóa bản lưu đám mây (phải gõ tên để xác nhận).
- **Nhật ký** — mọi thao tác khóa / mở khóa / xóa đều được ghi lại cùng người thực hiện.

**Cấp quyền quản trị** — quyền chỉ cấp được từ phía máy chủ, không có API nào tự nâng quyền. Đăng ký tài khoản trong game trước, rồi chọn một cách:

```bash
# Máy local (file JSON: tắt server trước; PostgreSQL: chạy lúc nào cũng được)
npm run admin -w @tmvd/server -- grant <tên_đăng_nhập>
npm run admin -w @tmvd/server -- revoke <tên_đăng_nhập>
npm run admin -w @tmvd/server -- list

# Railway — chạy SQL trong tab Data của PostgreSQL (hoặc psql):
UPDATE accounts SET role = 'admin' WHERE username_lower = lower('<tên_đăng_nhập>');
# hoặc mở shell của service (railway ssh) rồi: node apps/server/dist/cli/admin.js grant <tên_đăng_nhập>
```

Không có biến môi trường nào cho quyền quản trị: cách đặt danh sách tên quản trị trong env có lỗ hổng là ai đăng ký tên đó trước sẽ thành quản trị viên.
