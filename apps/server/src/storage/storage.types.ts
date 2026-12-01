import type { AccountRole, AdminAccount, AdminCharacterRow, AuditEntry, Page, SaveData, SaveSummary } from '@tmvd/shared';

export interface AccountRecord {
  id: string;
  username: string;
  passwordHash: string;
  role: AccountRole;
  createdAt: string;
  lastLoginAt: string | null;
  bannedAt: string | null;
  banReason: string | null;
}

export interface CharacterMeta {
  id: string;
  accountId: string;
  name: string;
  level: number;
  summary: SaveSummary;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CharacterRecord extends CharacterMeta {
  data: SaveData;
}

/** The slice of a save that admin statistics need (kept small so it scales to many rows). */
export interface CharacterFacts {
  accountId: string;
  level: number;
  zone: string;
  playTime: number;
  createdAt: string;
  updatedAt: string;
  completedQuests: string[];
  chapterOneDone: boolean;
  spiritRoot: string | null;
  daoTam: Record<string, number>;
}

export interface AccountFacts {
  id: string;
  role: AccountRole;
  createdAt: string;
  lastLoginAt: string | null;
  banned: boolean;
}

export interface PageQuery {
  /** Case-insensitive substring of the username (accounts) or character name / username (characters). */
  search?: string;
  page: number;
  pageSize: number;
}

export type NewAuditEntry = Omit<AuditEntry, 'id' | 'createdAt'>;

/** Result of a live storage check (GET /api/health). */
export interface StorageHealth {
  ok: boolean;
  /** Highest applied migration (PostgreSQL only). */
  schemaVersion?: number;
  /** `table.column` the code needs but the database lacks. */
  missing?: string[];
  /** Connection / query error, when the database could not be reached. */
  error?: string;
}

export class UsernameTakenError extends Error {}

/**
 * Persistence port. Two adapters: PostgreSQL (production) and a JSON file (local dev without DB).
 * Services depend only on this interface.
 */
export interface Storage {
  readonly kind: 'postgres' | 'file';
  init(): Promise<void>;
  close(): Promise<void>;
  health(): Promise<StorageHealth>;

  // --- accounts
  createAccount(username: string, passwordHash: string): Promise<AccountRecord>;
  findAccountByUsername(username: string): Promise<AccountRecord | null>;
  findAccountById(id: string): Promise<AccountRecord | null>;
  touchLogin(accountId: string): Promise<void>;
  setRole(accountId: string, role: AccountRole): Promise<AccountRecord | null>;
  /** reason = null lifts the ban. */
  setBan(accountId: string, reason: string | null): Promise<AccountRecord | null>;

  // --- characters (owner-scoped, used by the game)
  listCharacters(accountId: string): Promise<CharacterMeta[]>;
  countCharacters(accountId: string): Promise<number>;
  getCharacter(accountId: string, id: string): Promise<CharacterRecord | null>;
  createCharacter(accountId: string, data: SaveData, summary: SaveSummary): Promise<CharacterRecord>;
  /** Optimistic concurrency: returns 'conflict' when expectedVersion is stale. */
  updateCharacter(accountId: string, id: string, data: SaveData, summary: SaveSummary, expectedVersion: number): Promise<CharacterRecord | 'conflict' | null>;
  deleteCharacter(accountId: string, id: string): Promise<boolean>;

  // --- admin (not owner-scoped)
  listAccounts(q: PageQuery): Promise<Page<AdminAccount>>;
  listAllCharacters(q: PageQuery & { accountId?: string }): Promise<Page<AdminCharacterRow>>;
  getCharacterById(id: string): Promise<(CharacterRecord & { username: string }) | null>;
  /** Returns the deleted row's metadata, or null if it did not exist. */
  deleteCharacterById(id: string): Promise<CharacterMeta | null>;
  accountFacts(): Promise<AccountFacts[]>;
  characterFacts(): Promise<CharacterFacts[]>;
  addAudit(entry: NewAuditEntry): Promise<void>;
  listAudit(q: { page: number; pageSize: number }): Promise<Page<AuditEntry>>;
}

/** DI token for the Storage implementation. */
export const STORAGE = 'STORAGE';
