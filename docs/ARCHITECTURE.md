# Kiến trúc

Monolith chia module, ba package trong một npm workspace. Mục tiêu: mỗi hệ thống độc lập, giao tiếp qua interface rõ ràng, và **nội dung game là dữ liệu** — thêm quái, nhiệm vụ, bản đồ không cần sửa engine.

```
┌──────────────────────────── packages/shared (@tmvd/shared) ────────────────────────────┐
│  core/    kiểu cơ bản, RNG có seed (mulberry32, fbm)                                    │
│  rules/   ngũ hành, cảnh giới, chỉ số, linh căn, Đạo Tâm, công thức sát thương/tu luyện │
│  logic/   Condition + Action (ngôn ngữ dữ liệu cho hội thoại, nhiệm vụ, sự kiện)         │
│  data/    vật phẩm, kỹ năng, công pháp, quái, NPC, hội thoại, nhiệm vụ, cửa hàng, codex   │
│  world/   ZoneBuilder + 6 khu vực (sinh bản đồ tất định từ seed)                          │
│  save/    SaveSchema (zod), tạo / di trú / tóm tắt bản lưu                              │
└───────────────▲─────────────────────────────────────────────────▲──────────────────────┘
                │ import trực tiếp TS (alias Vite)                 │ import bản build (dist)
┌───────────────┴──────────── apps/client ───────────┐   ┌──────────┴────── apps/server ──────────┐
│ GameSession (luật chơi, không render)              │   │ StorageModule  PostgreSQL | file JSON   │
│   ├─ modules/* (Stat, Inventory, Quest, …)         │   │ AuthModule     scrypt + JWT             │
│   ├─ ActionRunner, EventBus                        │   │ CharactersModule  lưu đám mây, kiểm tra │
│ WorldScene (Phaser: bản đồ, thực thể, chiến đấu)   │   │                   bằng SaveSchema       │
│ UI (DOM phủ trên canvas) ── chỉ thấy WorldApi      │   │ HealthController                        │
│ art/* (vẽ thủ tục bằng Canvas 2D → texture)        │◀─▶│ REST /api + WebSocket /realtime        │
└────────────────────────────────────────────────────┘   └─────────────────────────────────────────┘
```

## Quy tắc phụ thuộc

1. `shared` không phụ thuộc gì ngoài `zod`. Không có DOM, Phaser, Node API. Mọi luật có thể chạy ở cả client và server (để sau này server làm trọng tài khi có multiplayer).
2. Trong client: **`modules/*` không import Phaser và không import nhau trực tiếp** — chúng nhận `GameSession` và giao tiếp qua `session.bus` (sự kiện có kiểu, xem `core/events.ts`) hoặc qua `session.actions` (ActionRunner).
3. UI chỉ biết `GameSession` và `WorldApi` (`world/WorldApi.ts`), không biết Phaser. Thế giới chỉ biết UI qua sự kiện.
4. Server không chứa luật game riêng: nó dùng lại `SaveSchema`, `levelOf`… từ `shared`.

## Client

| Thư mục | Vai trò |
|---|---|
| `session/GameSession.ts` | Composition root của một phiên chơi: giữ `SaveData`, khởi tạo mọi module, đăng ký action lõi, lưu local + đám mây (tuần tự hóa, có version) |
| `session/ActionRunner.ts` | Registry `type → handler`. Module nào sở hữu action thì tự đăng ký handler |
| `modules/` | Luật thuần: `character/StatSystem` (gộp chỉ số từ cảnh giới, linh căn, công pháp, trang bị, Ma Khí), `inventory`, `equipment`, `daotam`, `codex`, `quest`, `dialogue`, `cultivation`, `skill`, `shop`, `save` (SaveService + ApiClient) |
| `world/WorldScene.ts` | Nạp/gỡ khu vực, sinh quái/NPC, vòng lặp, cổng dịch chuyển, chết/hồi sinh, đột phá |
| `world/entities/` | `Entity → Actor → Player / Monster / Npc`, `Interactable` |
| `world/combat/` | `CombatSystem` (hình dạng đòn đánh, áp sát thương), `SkillExecutor` (11 kiểu hành vi kỹ năng), `Status`, `Objects` (đạn, vùng nguy hiểm, kiếm triệu hồi), `Telegraphs` (cảnh báo vùng đỏ/xanh) |
| `world/monster/` | `MonsterAI` (melee/ranged/flyer/tank/exploder/passive), `Spawner` |
| `world/boss/` | `BossController` (giai đoạn theo % máu) + `patterns.ts` (thư viện chiêu boss viết bằng coroutine) |
| `world/story/` | `StoryEvents` (cắt cảnh, sự kiện cốt truyện), `Tribulation` (Thiên Kiếp như một trận đấu) |
| `world/map/` | Render bản đồ iso, va chạm, tìm đường |
| `world/fx/` | Hiệu ứng, số sát thương, ánh sáng ngày/đêm, hạt môi trường |
| `art/` | Sinh toàn bộ đồ họa bằng Canvas 2D (đất, vách, nước, đạo cụ, nhân vật 2 hướng × nhiều khung, quái, icon, chân dung) |
| `ui/` | HUD, hộp thoại, các bảng (Nhân vật, Hành trang, Công pháp, Nhiệm vụ, Thiên Thư, Cửa hàng, Menu), màn hình tiêu đề |
| `admin/` | Trang quản trị `/admin/` (entry riêng `admin/index.html`, không tải Phaser): đăng nhập, Tổng quan với biểu đồ SVG/HTML tự viết, Tài khoản, Nhân vật, Nhật ký. Chỉ gọi `/api/admin/*` |

Tọa độ gameplay là ô thế giới (tile); chỉ lớp render chuyển sang màn hình iso 2:1 (`core/iso.ts`). Độ sâu vẽ = `(x + y) * 10`.

### Coroutine

`core/coroutine.ts` chạy generator: `yield 0.5` (chờ giây) hoặc `yield () => điều_kiện` (chờ đến khi đúng). Dùng cho chiêu boss, cắt cảnh và Thiên Kiếp, nên một chiêu phức tạp đọc như kịch bản tuần tự.

## Ngôn ngữ dữ liệu: Condition & Action

Mọi nội dung (hội thoại, nhiệm vụ, NPC xuất hiện, phần thưởng, sự kiện) dùng hai union trong `shared/logic`:

```ts
// Điều kiện
C.flag('pro.cleared'), C.noFlag('x'), C.active('sq10'), C.step('sq10', '==', 0),
C.dao('chinhDao', '>=', 20), C.favor('thanhVan', '>=', 30), C.item('trucCoDan'), C.minLevel(5), C.night() …

// Hành động
A.flag('sq21.done'), A.item('hoiKhiDan', 2), A.dao('hacDao', 5), A.favor('thanhVan', 10),
A.start('mq05'), A.event('duelTrieuPhong'), A.tp('thanhVan', 'plaza'), A.when([...], [...], [...]) …
```

Client đánh giá bằng `session.check(conds)` và chạy bằng `session.actions.run(actions)`. `validateGameData()` (chạy trong `npm test`) bắt mọi tham chiếu hỏng: id vật phẩm, quái, NPC, nhiệm vụ, nút hội thoại, sự kiện cốt truyện.

## Lưu game

- `SaveSchema` (zod) trong `shared/save/schema.ts` là hợp đồng duy nhất giữa client, LocalStorage và server. `SAVE_VERSION` + `migrateSave()` để nâng cấp bản lưu cũ.
- Bắt buộc đăng nhập: mọi nhân vật nằm trên máy chủ (tối đa 5 / tài khoản). Client giữ thêm một bản dự phòng mỗi nhân vật trong LocalStorage (`tmvd.save.c_<id>`): nếu lần lưu lên máy chủ thất bại (mất mạng, phiên hết hạn), lần đăng nhập sau sẽ thấy bản dự phòng mới hơn và tự đưa lên. Lưu tự động sau sự kiện quan trọng.
- Bản lưu cũ chỉ có trên trình duyệt (`slot1–3`, trước khi bắt buộc đăng nhập) được hiển thị ở màn chọn nhân vật để *Đưa lên tài khoản*.
- Tạo nhân vật: `newCharacter()` (`shared/data/classes.ts`) — trường phái tặng công pháp khởi đầu tầng 1 (ngoại lệ có chủ đích với yêu cầu cảnh giới), gắn kỹ năng đầu vào ô Q; `character.classId` lưu phái đã chọn, `character.look` = `class` | `custom`.
- Đồng bộ lạc quan: mỗi lần `PUT` gửi `version` đang có; máy chủ trả `409` nếu bản trên máy chủ mới hơn (chơi trên hai máy).
- MVP để client làm chủ trạng thái; server kiểm tra schema và chặn trạng thái bất khả thi. Khi có multiplayer, phần chiến đấu/tiến trình sẽ chuyển về server (xem ROADMAP).

## Server (NestJS)

| Module | Nội dung |
|---|---|
| `storage/` | Cổng `Storage` (interface) + hai bản cài: `PgStorage` (PostgreSQL, migration tự chạy với `pg_advisory_lock`) và `FileStorage` (JSON, ghi nguyên tử, chỉ cho phát triển). Chọn theo `DATABASE_URL` |
| `auth/` | Đăng ký/đăng nhập, mật khẩu scrypt, JWT, `JwtGuard` + `@CurrentUser()`, giới hạn tần suất theo IP |
| `characters/` | CRUD nhân vật, tối đa 5 / tài khoản, kiểm tra `parseSave`, chặn cảnh giới vượt `MVP_MAX_REALM` |
| `admin/` | API trang quản trị: `AdminGuard` (sau `JwtGuard`, đòi `role = 'admin'`), thống kê tổng quan, khóa/mở khóa, xem/xóa nhân vật, nhật ký `admin_audit`. Hợp đồng kiểu ở `shared/src/api/admin.ts` |
| `cli/admin.ts` | Cấp/thu hồi quyền quản trị từ dòng lệnh (`npm run admin -w @tmvd/server -- grant <tên>`) |
| `common/` | `ZodPipe` (kiểm tra body bằng zod), `AuthRateLimitGuard` |
| `database/` | Migration (`migrations.ts`), runner độc lập `npm run migrate -w @tmvd/server` |

Ở production server phục vụ luôn `apps/client/dist`, nên chỉ cần một service. Bảng: `accounts` (kèm `role`, `last_login_at`, `banned_at`), `characters` (JSONB `data`, `summary`, `version`), `admin_audit`, `schema_migrations`. Cấu trúc đầy đủ: `apps/server/sql/schema.sql`.

## Mở rộng — công thức thường gặp

**Thêm quái**: thêm `MonsterDef` vào `shared/data/monsters.ts` (chỉ số theo hệ số, `attacks`, `visual`, `drops`), đặt `spawn` trong file khu vực. Ngoại hình là dữ liệu (`MonsterVisual`), không cần vẽ tay.

**Thêm boss**: `boss: { title, arena, phases: [{ at: 1, patterns: [...] }, { at: 0.5, patterns: [...], line }] }`. Chiêu mới là một mục trong `PATTERNS` (`world/boss/patterns.ts`): hàm nhận `BossCtx` và trả về coroutine — vẽ cảnh báo bằng `c.w.telegraphs`, `yield` thời gian chờ để người chơi kịp né, rồi gây sát thương qua `c.w.combat.hitCircle / hitCone(..., c.hit(hệ_số))`. Chiêu chỉ dùng một lần đưa vào `ONCE_PATTERNS`.

**Thêm nhiệm vụ**: `QuestDef` trong `shared/data/quests.ts` với các bước `kill / collect / deliver / talk / reach / interact / flag / level`. Nhiệm vụ chính nối tiếp bằng `next`. Hội thoại nhận/trả nhiệm vụ phụ được tự chèn vào NPC giao.

**Thêm hội thoại**: `shared/data/dialogues/<khu>.ts`, mỗi nút có `s` (người nói), `t` (lời), `c` (lựa chọn với `if`/`a`/`go`).

**Thêm khu vực**: file mới trong `shared/world/zones/` dùng `ZoneBuilder` (patch địa hình, sông, tường, đạo cụ rải ngẫu nhiên có seed, cổng, điểm quái, linh mạch), đăng ký trong `zones/index.ts`, thêm `ZONE_LORE`.

**Thêm kỹ năng**: `SkillDef` với `behavior.kind` là một trong `projectile, melee, dash, aoe, field, chain, summon, buff, heal, blink, leap`. Kiểu mới cài trong `SkillExecutor`.

**Thêm action**: thêm vào union `Action` + helper `A.*` trong `shared/logic/actions.ts`, đăng ký handler ở module sở hữu (`session.actions.register('…', fn)`).

**Ngoại hình ghép Ma Tu (paper doll)**: họa sĩ vẽ bộ phận trên một tấm sheet `tools/paperdoll/ma-tu-parts.png`. Chạy `python tools/paperdoll/build_ma_tu.py` (cần Pillow, numpy, scipy) để cắt từng bộ phận, xóa viền đỏ, đóng gói thành `apps/client/src/art/assets/maTu-doll.png/.json` và lấy hai bảng màu (da, tóc) từ hàng ô tròn dưới đáy sheet. Vị trí/tỉ lệ từng nhóm bộ phận trên thân nằm ở `LAYOUT` trong `art/maTuDoll.ts`; tóc đặt theo khuôn mặt vẽ sẵn trong mảnh tóc, tóc và da được tô lại theo bảng màu. Trong game, hình ghép được đưa vào khung giống ảnh trường phái (`dollSheet` → `TextureFactory.dollSprite`), nên `Player` dùng lại cơ chế tư thế, lật trái/phải và nhún khi đi của `player-art`. Bản lưu: `character.doll` (`shared/save/doll.ts`, kiểm tra bằng zod ở cả server).

## Kiểm thử

- `npm test`: công thức, quy đổi cảnh giới, hợp đồng save, Condition/Action, toàn vẹn dữ liệu, sinh bản đồ tất định.
- `npm run typecheck`: strict TypeScript cho cả ba package.
- Chạy với `?debug` để điều khiển game từ trình duyệt tự động (`window.__tmvd`). Toàn bộ chương I đã được chạy xuyên suốt bằng Chrome headless trong quá trình phát triển.
