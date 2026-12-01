import { randomUUID } from 'node:crypto';
import pg from 'pg';
import type { AccountRole, AdminAccount, AdminCharacterRow, AuditEntry, Page, SaveData, SaveSummary } from '@tmvd/shared';
import {
  UsernameTakenError,
  type AccountFacts, type AccountRecord, type CharacterFacts, type CharacterMeta, type CharacterRecord,
  type NewAuditEntry, type PageQuery, type Storage, type StorageHealth,
} from '../storage/storage.types.js';
import { MIGRATIONS, REQUIRED_COLUMNS } from './migrations.js';

type Row = Record<string, unknown>;

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));
const isoOrNull = (v: unknown) => (v === null || v === undefined ? null : iso(v));

/** `%term%` for ILIKE-style matching on lower-cased columns, with LIKE wildcards escaped. */
const likePattern = (search?: string) => {
  const s = search?.trim().toLowerCase();
  return s ? `%${s.replace(/[\\%_]/g, (m) => `\\${m}`)}%` : null;
};

function toAccount(r: Row): AccountRecord {
  return {
    id: String(r.id), username: String(r.username), passwordHash: String(r.password_hash),
    role: (r.role as AccountRole | undefined) ?? 'player', createdAt: iso(r.created_at),
    lastLoginAt: isoOrNull(r.last_login_at), bannedAt: isoOrNull(r.banned_at), banReason: (r.ban_reason as string | null) ?? null,
  };
}

function toMeta(r: Row): CharacterMeta {
  return {
    id: String(r.id), accountId: String(r.account_id), name: String(r.name), level: Number(r.level),
    summary: r.summary as SaveSummary, version: Number(r.version), createdAt: iso(r.created_at), updatedAt: iso(r.updated_at),
  };
}

export async function runMigrations(pool: pg.Pool, log: (m: string) => void = console.log): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock(727001)');
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (version INT PRIMARY KEY, name TEXT NOT NULL, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())');
    const done = new Set((await client.query('SELECT version FROM schema_migrations')).rows.map((r: Row) => Number(r.version)));
    const missingBefore = await missingColumns(client);
    for (const m of MIGRATIONS) {
      // Applied idempotent DDL is re-run every boot: repairs a half-applied hand-made schema.
      if (done.has(m.version) && !m.idempotent) continue;
      await client.query('BEGIN');
      try {
        await client.query(m.sql);
        if (!done.has(m.version)) await client.query('INSERT INTO schema_migrations (version, name) VALUES ($1, $2)', [m.version, m.name]);
        await client.query('COMMIT');
        if (!done.has(m.version)) log(`migration ${m.version} (${m.name}) applied`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      }
    }
    if (missingBefore.length) log(`schema repaired: added ${missingBefore.join(', ')}`);
  } finally {
    await client.query('SELECT pg_advisory_unlock(727001)').catch(() => undefined);
    client.release();
  }
}

/** `table.column` entries from REQUIRED_COLUMNS that the database does not have. */
async function missingColumns(q: pg.Pool | pg.PoolClient): Promise<string[]> {
  const r = await q.query(
    `SELECT table_name, column_name FROM information_schema.columns
     WHERE table_schema = current_schema() AND table_name = ANY($1::text[])`,
    [Object.keys(REQUIRED_COLUMNS)],
  );
  const have = new Set(r.rows.map((row: Row) => `${String(row.table_name)}.${String(row.column_name)}`));
  return Object.entries(REQUIRED_COLUMNS).flatMap(([t, cols]) => cols.map((c) => `${t}.${c}`)).filter((k) => !have.has(k));
}

/** PostgreSQL adapter (production). */
export class PgStorage implements Storage {
  readonly kind = 'postgres' as const;
  private readonly pool: pg.Pool;

  constructor(url: string, ssl: boolean) {
    this.pool = new pg.Pool({
      connectionString: url, max: 10, ssl: ssl ? { rejectUnauthorized: false } : undefined,
      // Fail fast instead of hanging requests forever when Postgres is down or restarting.
      connectionTimeoutMillis: 10_000,
      keepAlive: true,
    });
    // An idle connection dropped by the server (Postgres restart, network blip) emits 'error' on
    // the pool; unhandled, it would crash the whole process. The pool replaces the connection.
    this.pool.on('error', (err) => console.warn(`[Storage] idle PostgreSQL connection lost: ${err.message}`));
  }

  async init(): Promise<void> {
    await runMigrations(this.pool);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  async health(): Promise<StorageHealth> {
    try {
      const v = await this.pool.query('SELECT COALESCE(max(version), 0)::int AS v FROM schema_migrations');
      const missing = await missingColumns(this.pool);
      return { ok: missing.length === 0, schemaVersion: Number((v.rows[0] as Row).v), missing };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  // ---------------------------------------------------------------- accounts

  async createAccount(username: string, passwordHash: string): Promise<AccountRecord> {
    try {
      const r = await this.pool.query(
        'INSERT INTO accounts (id, username, username_lower, password_hash) VALUES ($1, $2, $3, $4) RETURNING *',
        [randomUUID(), username, username.toLowerCase(), passwordHash],
      );
      return toAccount(r.rows[0] as Row);
    } catch (err) {
      if ((err as { code?: string }).code === '23505') throw new UsernameTakenError(username);
      throw err;
    }
  }

  async findAccountByUsername(username: string): Promise<AccountRecord | null> {
    const r = await this.pool.query('SELECT * FROM accounts WHERE username_lower = $1', [username.toLowerCase()]);
    return r.rows[0] ? toAccount(r.rows[0] as Row) : null;
  }

  async findAccountById(id: string): Promise<AccountRecord | null> {
    const r = await this.pool.query('SELECT * FROM accounts WHERE id = $1', [id]);
    return r.rows[0] ? toAccount(r.rows[0] as Row) : null;
  }

  async touchLogin(accountId: string): Promise<void> {
    await this.pool.query('UPDATE accounts SET last_login_at = now() WHERE id = $1', [accountId]);
  }

  async setRole(accountId: string, role: AccountRole): Promise<AccountRecord | null> {
    const r = await this.pool.query('UPDATE accounts SET role = $2 WHERE id = $1 RETURNING *', [accountId, role]);
    return r.rows[0] ? toAccount(r.rows[0] as Row) : null;
  }

  async setBan(accountId: string, reason: string | null): Promise<AccountRecord | null> {
    const r = await this.pool.query(
      `UPDATE accounts SET banned_at = CASE WHEN $2::text IS NULL THEN NULL ELSE now() END, ban_reason = $2
       WHERE id = $1 RETURNING *`,
      [accountId, reason],
    );
    return r.rows[0] ? toAccount(r.rows[0] as Row) : null;
  }

  // -------------------------------------------------------------- characters

  async listCharacters(accountId: string): Promise<CharacterMeta[]> {
    const r = await this.pool.query(
      'SELECT id, account_id, name, level, summary, version, created_at, updated_at FROM characters WHERE account_id = $1 ORDER BY updated_at DESC',
      [accountId],
    );
    return r.rows.map((x: Row) => toMeta(x));
  }

  async countCharacters(accountId: string): Promise<number> {
    const r = await this.pool.query('SELECT count(*)::int AS n FROM characters WHERE account_id = $1', [accountId]);
    return Number((r.rows[0] as Row).n);
  }

  async getCharacter(accountId: string, id: string): Promise<CharacterRecord | null> {
    const r = await this.pool.query('SELECT * FROM characters WHERE id = $1 AND account_id = $2', [id, accountId]);
    const row = r.rows[0] as Row | undefined;
    return row ? { ...toMeta(row), data: row.data as SaveData } : null;
  }

  async createCharacter(accountId: string, data: SaveData, summary: SaveSummary): Promise<CharacterRecord> {
    const r = await this.pool.query(
      'INSERT INTO characters (id, account_id, name, level, summary, data) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [randomUUID(), accountId, summary.name, summary.level, JSON.stringify(summary), JSON.stringify(data)],
    );
    const row = r.rows[0] as Row;
    return { ...toMeta(row), data: row.data as SaveData };
  }

  async updateCharacter(accountId: string, id: string, data: SaveData, summary: SaveSummary, expectedVersion: number): Promise<CharacterRecord | 'conflict' | null> {
    const r = await this.pool.query(
      `UPDATE characters SET name = $1, level = $2, summary = $3, data = $4, version = version + 1, updated_at = now()
       WHERE id = $5 AND account_id = $6 AND version = $7 RETURNING *`,
      [summary.name, summary.level, JSON.stringify(summary), JSON.stringify(data), id, accountId, expectedVersion],
    );
    if (r.rows[0]) {
      const row = r.rows[0] as Row;
      return { ...toMeta(row), data: row.data as SaveData };
    }
    const exists = await this.pool.query('SELECT 1 FROM characters WHERE id = $1 AND account_id = $2', [id, accountId]);
    return exists.rowCount ? 'conflict' : null;
  }

  async deleteCharacter(accountId: string, id: string): Promise<boolean> {
    const r = await this.pool.query('DELETE FROM characters WHERE id = $1 AND account_id = $2', [id, accountId]);
    return (r.rowCount ?? 0) > 0;
  }

  // ------------------------------------------------------------------- admin

  async listAccounts(q: PageQuery): Promise<Page<AdminAccount>> {
    const pattern = likePattern(q.search);
    const where = 'WHERE ($1::text IS NULL OR a.username_lower LIKE $1)';
    const total = await this.pool.query(`SELECT count(*)::int AS n FROM accounts a ${where}`, [pattern]);
    const r = await this.pool.query(
      `SELECT a.*, COALESCE(c.n, 0)::int AS character_count
       FROM accounts a
       LEFT JOIN (SELECT account_id, count(*) AS n FROM characters GROUP BY account_id) c ON c.account_id = a.id
       ${where}
       ORDER BY a.created_at DESC
       LIMIT $2 OFFSET $3`,
      [pattern, q.pageSize, (q.page - 1) * q.pageSize],
    );
    return {
      total: Number((total.rows[0] as Row).n), page: q.page, pageSize: q.pageSize,
      items: r.rows.map((row: Row) => {
        const { passwordHash: _hash, ...a } = toAccount(row);
        return { ...a, characterCount: Number(row.character_count) };
      }),
    };
  }

  async listAllCharacters(q: PageQuery & { accountId?: string }): Promise<Page<AdminCharacterRow>> {
    const pattern = likePattern(q.search);
    const where = `WHERE ($1::text IS NULL OR lower(c.name) LIKE $1 OR a.username_lower LIKE $1)
                     AND ($2::uuid IS NULL OR c.account_id = $2)`;
    const params = [pattern, q.accountId ?? null];
    const total = await this.pool.query(`SELECT count(*)::int AS n FROM characters c JOIN accounts a ON a.id = c.account_id ${where}`, params);
    const r = await this.pool.query(
      `SELECT c.id, c.account_id, a.username, c.name, c.level, c.summary, c.version, c.created_at, c.updated_at
       FROM characters c JOIN accounts a ON a.id = c.account_id
       ${where}
       ORDER BY c.updated_at DESC
       LIMIT $3 OFFSET $4`,
      [...params, q.pageSize, (q.page - 1) * q.pageSize],
    );
    return {
      total: Number((total.rows[0] as Row).n), page: q.page, pageSize: q.pageSize,
      items: r.rows.map((row: Row) => ({ ...toMeta(row), username: String(row.username) })),
    };
  }

  async getCharacterById(id: string): Promise<(CharacterRecord & { username: string }) | null> {
    const r = await this.pool.query('SELECT c.*, a.username FROM characters c JOIN accounts a ON a.id = c.account_id WHERE c.id = $1', [id]);
    const row = r.rows[0] as Row | undefined;
    return row ? { ...toMeta(row), data: row.data as SaveData, username: String(row.username) } : null;
  }

  async deleteCharacterById(id: string): Promise<CharacterMeta | null> {
    const r = await this.pool.query(
      'DELETE FROM characters WHERE id = $1 RETURNING id, account_id, name, level, summary, version, created_at, updated_at',
      [id],
    );
    return r.rows[0] ? toMeta(r.rows[0] as Row) : null;
  }

  async accountFacts(): Promise<AccountFacts[]> {
    const r = await this.pool.query('SELECT id, role, created_at, last_login_at, banned_at IS NOT NULL AS banned FROM accounts');
    return r.rows.map((row: Row) => ({
      id: String(row.id), role: row.role as AccountRole, createdAt: iso(row.created_at),
      lastLoginAt: isoOrNull(row.last_login_at), banned: Boolean(row.banned),
    }));
  }

  async characterFacts(): Promise<CharacterFacts[]> {
    const r = await this.pool.query(
      `SELECT account_id, level, summary->>'zone' AS zone, COALESCE((summary->>'playTime')::float8, 0) AS play_time,
              created_at, updated_at,
              data->'quests'->'completed' AS completed,
              data->'flags'->'chapter2' AS chapter2,
              data->'character'->>'spiritRoot' AS spirit_root,
              data->'daoTam' AS dao_tam
       FROM characters`,
    );
    return r.rows.map((row: Row) => ({
      accountId: String(row.account_id), level: Number(row.level), zone: String(row.zone ?? ''), playTime: Number(row.play_time),
      createdAt: iso(row.created_at), updatedAt: iso(row.updated_at),
      completedQuests: Array.isArray(row.completed) ? (row.completed as string[]) : [],
      chapterOneDone: row.chapter2 === true,
      spiritRoot: (row.spirit_root as string | null) ?? null,
      daoTam: (row.dao_tam as Record<string, number> | null) ?? {},
    }));
  }

  async addAudit(e: NewAuditEntry): Promise<void> {
    await this.pool.query(
      `INSERT INTO admin_audit (admin_id, admin_name, action, target_type, target_id, target_label, detail)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [e.adminId, e.adminName, e.action, e.targetType, e.targetId, e.targetLabel, e.detail === null ? null : JSON.stringify(e.detail)],
    );
  }

  async listAudit(q: { page: number; pageSize: number }): Promise<Page<AuditEntry>> {
    const total = await this.pool.query('SELECT count(*)::int AS n FROM admin_audit');
    const r = await this.pool.query('SELECT * FROM admin_audit ORDER BY created_at DESC, id DESC LIMIT $1 OFFSET $2', [q.pageSize, (q.page - 1) * q.pageSize]);
    return {
      total: Number((total.rows[0] as Row).n), page: q.page, pageSize: q.pageSize,
      items: r.rows.map((row: Row) => ({
        id: Number(row.id), adminId: String(row.admin_id), adminName: String(row.admin_name),
        action: row.action as AuditEntry['action'], targetType: row.target_type as AuditEntry['targetType'],
        targetId: String(row.target_id), targetLabel: String(row.target_label),
        detail: (row.detail as Record<string, unknown> | null) ?? null, createdAt: iso(row.created_at),
      })),
    };
  }
}
