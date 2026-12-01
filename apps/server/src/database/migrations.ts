/**
 * Ordered SQL migrations. Append new entries; never change what an applied one does.
 * Keep apps/server/sql/schema.sql in sync (hand-run copy for Railway / psql).
 * Saves are stored as JSONB (validated by the shared SaveSchema) plus a few indexed columns.
 *
 * `idempotent: true` = pure DDL written with IF NOT EXISTS (safe to run any number of times).
 * Those are re-run at every startup, so a database prepared by hand — e.g. only part of
 * schema.sql pasted into a query console — is repaired automatically. Data migrations must
 * not set the flag.
 */
export interface Migration {
  version: number;
  name: string;
  sql: string;
  idempotent?: boolean;
}

/** Columns the current code relies on — reported by /api/health. */
export const REQUIRED_COLUMNS: Record<string, string[]> = {
  accounts: ['id', 'username', 'username_lower', 'password_hash', 'created_at', 'role', 'last_login_at', 'banned_at', 'ban_reason'],
  characters: ['id', 'account_id', 'name', 'level', 'summary', 'data', 'version', 'created_at', 'updated_at'],
  admin_audit: ['id', 'admin_id', 'admin_name', 'action', 'target_type', 'target_id', 'target_label', 'detail', 'created_at'],
};

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'init',
    idempotent: true,
    sql: `
      CREATE TABLE IF NOT EXISTS accounts (
        id UUID PRIMARY KEY,
        username TEXT NOT NULL,
        username_lower TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS characters (
        id UUID PRIMARY KEY,
        account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        level INT NOT NULL DEFAULT 0,
        summary JSONB NOT NULL,
        data JSONB NOT NULL,
        version INT NOT NULL DEFAULT 1,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS characters_account_idx ON characters(account_id);
      CREATE INDEX IF NOT EXISTS characters_level_idx ON characters(level DESC, updated_at DESC);
    `,
  },
  {
    version: 2,
    name: 'admin',
    idempotent: true,
    sql: `
      ALTER TABLE accounts ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'player';
      ALTER TABLE accounts ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
      ALTER TABLE accounts ADD COLUMN IF NOT EXISTS banned_at TIMESTAMPTZ;
      ALTER TABLE accounts ADD COLUMN IF NOT EXISTS ban_reason TEXT;
      DO $$ BEGIN
        ALTER TABLE accounts ADD CONSTRAINT accounts_role_check CHECK (role IN ('player', 'admin'));
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      CREATE INDEX IF NOT EXISTS accounts_created_idx ON accounts(created_at DESC);
      CREATE INDEX IF NOT EXISTS characters_updated_idx ON characters(updated_at DESC);
      CREATE TABLE IF NOT EXISTS admin_audit (
        id BIGSERIAL PRIMARY KEY,
        admin_id UUID NOT NULL,
        admin_name TEXT NOT NULL,
        action TEXT NOT NULL,
        target_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        target_label TEXT NOT NULL,
        detail JSONB,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS admin_audit_created_idx ON admin_audit(created_at DESC);
    `,
  },
];
