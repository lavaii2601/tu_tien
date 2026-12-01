import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AccountRole, AdminAccount, AdminCharacterRow, AuditEntry, Page, SaveData, SaveSummary } from '@tmvd/shared';
import {
  UsernameTakenError,
  type AccountFacts, type AccountRecord, type CharacterFacts, type CharacterMeta, type CharacterRecord,
  type NewAuditEntry, type PageQuery, type Storage, type StorageHealth,
} from './storage.types.js';

interface FileDb {
  accounts: AccountRecord[];
  characters: CharacterRecord[];
  audit: AuditEntry[];
}

const empty = (): FileDb => ({ accounts: [], characters: [], audit: [] });

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return (err as NodeJS.ErrnoException).code === 'EPERM';
  }
}

function paginate<T>(rows: T[], q: { page: number; pageSize: number }): Page<T> {
  const start = (q.page - 1) * q.pageSize;
  return { total: rows.length, page: q.page, pageSize: q.pageSize, items: rows.slice(start, start + q.pageSize) };
}

/**
 * JSON-file adapter for local development without PostgreSQL. Single process only;
 * writes are serialized and atomic (write temp file + rename).
 */
export class FileStorage implements Storage {
  readonly kind = 'file' as const;
  private db: FileDb = empty();
  private readonly file: string;
  private writing: Promise<void> = Promise.resolve();

  private readonly lockFile: string;

  constructor(private readonly dir: string) {
    this.file = join(dir, 'store.json');
    this.lockFile = join(dir, 'store.lock');
  }

  /**
   * The whole store lives in memory and is rewritten on every change, so two processes on one
   * file would silently overwrite each other (e.g. the admin CLI while the server runs).
   * A pid lock file refuses the second one.
   */
  private async lock(): Promise<void> {
    try {
      const pid = Number(await readFile(this.lockFile, 'utf8'));
      if (pid && pid !== process.pid && isAlive(pid)) {
        throw new Error(`File storage ${this.file} đang được tiến trình ${pid} sử dụng (server đang chạy?). Hãy tắt nó trước.`);
      }
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
    }
    await writeFile(this.lockFile, String(process.pid), 'utf8');
  }

  async init(): Promise<void> {
    await mkdir(this.dir, { recursive: true });
    await this.lock();
    try {
      const raw = JSON.parse(await readFile(this.file, 'utf8')) as Partial<FileDb>;
      // Stores written before the admin migration lack these fields.
      this.db = {
        accounts: (raw.accounts ?? []).map((a) => ({ ...a, role: a.role ?? 'player', lastLoginAt: a.lastLoginAt ?? null, bannedAt: a.bannedAt ?? null, banReason: a.banReason ?? null })),
        characters: raw.characters ?? [],
        audit: raw.audit ?? [],
      };
    } catch {
      this.db = empty();
    }
  }

  async health(): Promise<StorageHealth> {
    return { ok: true };
  }

  async close(): Promise<void> {
    await this.writing;
    await rm(this.lockFile, { force: true });
  }

  private persist(): Promise<void> {
    const snapshot = JSON.stringify(this.db);
    this.writing = this.writing.then(async () => {
      const tmp = `${this.file}.tmp`;
      await writeFile(tmp, snapshot, 'utf8');
      await rename(tmp, this.file);
    });
    return this.writing;
  }

  private meta(c: CharacterRecord): CharacterMeta {
    const { data: _data, ...m } = c;
    return m;
  }

  private username(accountId: string): string {
    return this.db.accounts.find((a) => a.id === accountId)?.username ?? '?';
  }

  // ---------------------------------------------------------------- accounts

  async createAccount(username: string, passwordHash: string): Promise<AccountRecord> {
    if (await this.findAccountByUsername(username)) throw new UsernameTakenError(username);
    const a: AccountRecord = {
      id: randomUUID(), username, passwordHash, role: 'player', createdAt: new Date().toISOString(),
      lastLoginAt: null, bannedAt: null, banReason: null,
    };
    this.db.accounts.push(a);
    await this.persist();
    return a;
  }

  async findAccountByUsername(username: string): Promise<AccountRecord | null> {
    const u = username.toLowerCase();
    return this.db.accounts.find((a) => a.username.toLowerCase() === u) ?? null;
  }

  async findAccountById(id: string): Promise<AccountRecord | null> {
    return this.db.accounts.find((a) => a.id === id) ?? null;
  }

  async touchLogin(accountId: string): Promise<void> {
    const a = await this.findAccountById(accountId);
    if (!a) return;
    a.lastLoginAt = new Date().toISOString();
    await this.persist();
  }

  async setRole(accountId: string, role: AccountRole): Promise<AccountRecord | null> {
    const a = await this.findAccountById(accountId);
    if (!a) return null;
    a.role = role;
    await this.persist();
    return a;
  }

  async setBan(accountId: string, reason: string | null): Promise<AccountRecord | null> {
    const a = await this.findAccountById(accountId);
    if (!a) return null;
    a.bannedAt = reason === null ? null : new Date().toISOString();
    a.banReason = reason;
    await this.persist();
    return a;
  }

  // -------------------------------------------------------------- characters

  async listCharacters(accountId: string): Promise<CharacterMeta[]> {
    return this.db.characters.filter((c) => c.accountId === accountId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((c) => this.meta(c));
  }

  async countCharacters(accountId: string): Promise<number> {
    return this.db.characters.filter((c) => c.accountId === accountId).length;
  }

  async getCharacter(accountId: string, id: string): Promise<CharacterRecord | null> {
    return this.db.characters.find((c) => c.id === id && c.accountId === accountId) ?? null;
  }

  async createCharacter(accountId: string, data: SaveData, summary: SaveSummary): Promise<CharacterRecord> {
    const now = new Date().toISOString();
    const c: CharacterRecord = { id: randomUUID(), accountId, name: summary.name, level: summary.level, summary, data, version: 1, createdAt: now, updatedAt: now };
    this.db.characters.push(c);
    await this.persist();
    return c;
  }

  async updateCharacter(accountId: string, id: string, data: SaveData, summary: SaveSummary, expectedVersion: number): Promise<CharacterRecord | 'conflict' | null> {
    const c = await this.getCharacter(accountId, id);
    if (!c) return null;
    if (c.version !== expectedVersion) return 'conflict';
    Object.assign(c, { data, summary, name: summary.name, level: summary.level, version: c.version + 1, updatedAt: new Date().toISOString() });
    await this.persist();
    return c;
  }

  async deleteCharacter(accountId: string, id: string): Promise<boolean> {
    const before = this.db.characters.length;
    this.db.characters = this.db.characters.filter((c) => !(c.id === id && c.accountId === accountId));
    if (this.db.characters.length === before) return false;
    await this.persist();
    return true;
  }

  // ------------------------------------------------------------------- admin

  async listAccounts(q: PageQuery): Promise<Page<AdminAccount>> {
    const s = q.search?.trim().toLowerCase();
    const counts = new Map<string, number>();
    for (const c of this.db.characters) counts.set(c.accountId, (counts.get(c.accountId) ?? 0) + 1);
    const rows = this.db.accounts
      .filter((a) => !s || a.username.toLowerCase().includes(s))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(({ passwordHash: _hash, ...a }) => ({ ...a, characterCount: counts.get(a.id) ?? 0 }));
    return paginate(rows, q);
  }

  async listAllCharacters(q: PageQuery & { accountId?: string }): Promise<Page<AdminCharacterRow>> {
    const s = q.search?.trim().toLowerCase();
    const rows = this.db.characters
      .map((c) => ({ ...this.meta(c), username: this.username(c.accountId) }))
      .filter((c) => (!q.accountId || c.accountId === q.accountId) && (!s || c.name.toLowerCase().includes(s) || c.username.toLowerCase().includes(s)))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return paginate(rows, q);
  }

  async getCharacterById(id: string): Promise<(CharacterRecord & { username: string }) | null> {
    const c = this.db.characters.find((x) => x.id === id);
    return c ? { ...c, username: this.username(c.accountId) } : null;
  }

  async deleteCharacterById(id: string): Promise<CharacterMeta | null> {
    const c = this.db.characters.find((x) => x.id === id);
    if (!c) return null;
    this.db.characters = this.db.characters.filter((x) => x.id !== id);
    await this.persist();
    return this.meta(c);
  }

  async accountFacts(): Promise<AccountFacts[]> {
    return this.db.accounts.map((a) => ({ id: a.id, role: a.role, createdAt: a.createdAt, lastLoginAt: a.lastLoginAt, banned: a.bannedAt !== null }));
  }

  async characterFacts(): Promise<CharacterFacts[]> {
    return this.db.characters.map((c) => ({
      accountId: c.accountId, level: c.level, zone: c.summary.zone, playTime: c.summary.playTime,
      createdAt: c.createdAt, updatedAt: c.updatedAt,
      completedQuests: c.data.quests.completed, chapterOneDone: c.data.flags.chapter2 === true,
      spiritRoot: c.data.character.spiritRoot, daoTam: c.data.daoTam,
    }));
  }

  async addAudit(e: NewAuditEntry): Promise<void> {
    const id = (this.db.audit[0]?.id ?? 0) + 1;
    this.db.audit.unshift({ ...e, id, createdAt: new Date().toISOString() });
    await this.persist();
  }

  async listAudit(q: { page: number; pageSize: number }): Promise<Page<AuditEntry>> {
    return paginate(this.db.audit, q);
  }
}
