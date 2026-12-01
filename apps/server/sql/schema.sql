-- =============================================================================
-- Thiên Mệnh Vô Danh — PostgreSQL schema v2 (khớp migrations.ts v1–v2)
--
-- KHÔNG CẦN chạy file này. Mỗi lần khởi động, server tự tạo bảng và tự bổ sung
-- cột/bảng còn thiếu (kể cả khi trước đó file này chỉ được chạy một phần).
-- Kiểm tra: mở https://<domain>/api/health → "db": { "ok": true, "missing": [] }.
--
-- Nếu vẫn muốn tạo sẵn bằng tay: dán toàn bộ file vào tab Data → Query của
-- Postgres trên Railway, hoặc:  psql "$DATABASE_PUBLIC_URL" -f apps/server/sql/schema.sql
-- Mọi câu lệnh đều chạy lại nhiều lần được; không dùng BEGIN/COMMIT hay khối DO
-- để chạy được trong các trình chạy SQL tách từng câu.
--
-- Khi thêm migration mới trong migrations.ts, cập nhật file này cho khớp.
-- =============================================================================

-- Lịch sử migration. Server đọc bảng này để biết migration nào đã chạy.
CREATE TABLE IF NOT EXISTS schema_migrations (
  version     INT PRIMARY KEY,
  name        TEXT NOT NULL,
  applied_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- v1: tài khoản, nhân vật
-- Mật khẩu lưu dạng scrypt: scrypt$N$r$p$salt$hash.
-- username giữ nguyên cách viết; username_lower dùng để đăng nhập không phân biệt hoa thường.
CREATE TABLE IF NOT EXISTS accounts (
  id              UUID PRIMARY KEY,
  username        TEXT NOT NULL,
  username_lower  TEXT NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Nhân vật (bản lưu đám mây).
--   data     : toàn bộ SaveData (kiểm tra bằng SaveSchema của @tmvd/shared trước khi ghi);
--              trường phái (classId) và ngoại hình (look) nằm trong JSON này, không cần cột riêng
--   summary  : bản tóm tắt cho màn hình chọn nhân vật (tên, cảnh giới, khu vực, ngoại hình…)
--   level    : cấp tuyến tính (Phàm Nhân 0, Luyện Khí 1–4, Trúc Cơ 5–8)
--   version  : khóa lạc quan; mỗi lần lưu +1, client gửi sai version → HTTP 409
CREATE TABLE IF NOT EXISTS characters (
  id          UUID PRIMARY KEY,
  account_id  UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  level       INT NOT NULL DEFAULT 0,
  summary     JSONB NOT NULL,
  data        JSONB NOT NULL,
  version     INT NOT NULL DEFAULT 1,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS characters_account_idx ON characters (account_id);
CREATE INDEX IF NOT EXISTS characters_level_idx   ON characters (level DESC, updated_at DESC);

-- ---------------------------------------------------------------- v2: quản trị
-- role          : 'player' | 'admin' — chỉ cấp được từ máy chủ (CLI hoặc SQL), không qua API
-- last_login_at : lần đăng nhập gần nhất (thống kê "người chơi hoạt động")
-- banned_at     : khác NULL = tài khoản bị khóa; ban_reason hiện cho người chơi khi đăng nhập
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'player';
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS banned_at TIMESTAMPTZ;
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS ban_reason TEXT;
ALTER TABLE accounts DROP CONSTRAINT IF EXISTS accounts_role_check;
ALTER TABLE accounts ADD CONSTRAINT accounts_role_check CHECK (role IN ('player', 'admin'));
CREATE INDEX IF NOT EXISTS accounts_created_idx   ON accounts (created_at DESC);
CREATE INDEX IF NOT EXISTS characters_updated_idx ON characters (updated_at DESC);

-- Nhật ký thao tác quản trị (khóa / mở khóa / xóa nhân vật).
CREATE TABLE IF NOT EXISTS admin_audit (
  id            BIGSERIAL PRIMARY KEY,
  admin_id      UUID NOT NULL,
  admin_name    TEXT NOT NULL,
  action        TEXT NOT NULL,
  target_type   TEXT NOT NULL,
  target_id     TEXT NOT NULL,
  target_label  TEXT NOT NULL,
  detail        JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_audit_created_idx ON admin_audit (created_at DESC);

-- Đánh dấu các migration đã áp dụng.
INSERT INTO schema_migrations (version, name) VALUES (1, 'init'), (2, 'admin')
ON CONFLICT (version) DO NOTHING;

-- Cấp quyền quản trị cho một tài khoản đã đăng ký (bỏ dấu -- và thay tên):
-- UPDATE accounts SET role = 'admin' WHERE username_lower = lower('ten_dang_nhap');
