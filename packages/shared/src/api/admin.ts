/**
 * Admin API contract (`/api/admin/*`), shared by the NestJS server and the admin dashboard.
 * Types only — no runtime code.
 */
import type { SaveData, SaveSummary } from '../save/schema.js';

export type AccountRole = 'player' | 'admin';

export interface Page<T> {
  total: number;
  page: number;
  pageSize: number;
  items: T[];
}

export interface AdminAccount {
  id: string;
  username: string;
  role: AccountRole;
  createdAt: string;
  lastLoginAt: string | null;
  bannedAt: string | null;
  banReason: string | null;
  characterCount: number;
}

export interface AdminCharacterRow {
  id: string;
  accountId: string;
  username: string;
  name: string;
  level: number;
  summary: SaveSummary;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCharacterDetail extends AdminCharacterRow {
  data: SaveData;
}

export interface AuditEntry {
  id: number;
  adminId: string;
  adminName: string;
  action: 'ban' | 'unban' | 'deleteCharacter';
  targetType: 'account' | 'character';
  targetId: string;
  /** Human-readable target (username / character name) at the time of the action. */
  targetLabel: string;
  detail: Record<string, unknown> | null;
  createdAt: string;
}

/** One row of a ranked or ordered distribution. */
export interface CountRow {
  key: string;
  label: string;
  count: number;
}

export interface OverviewRange {
  /** 0 = all time. */
  days: number;
  /** ISO start of the range (null for all time). */
  since: string | null;
}

export interface AdminOverview {
  generatedAt: string;
  storage: 'postgres' | 'file';
  range: OverviewRange;
  accounts: { total: number; newInRange: number; activeInRange: number; banned: number; admins: number };
  /** Characters counted here and in every distribution below are those saved within the range. */
  characters: { total: number; inRange: number; chapterOneDone: number; avgPlayMinutes: number };
  /** New accounts per local day over the range (oldest first). */
  signups: { date: string; count: number }[];
  /** Levels 0..8 in order; `tier` 0 = Phàm Nhân, 1 = Luyện Khí, 2 = Trúc Cơ. */
  realms: (CountRow & { tier: number })[];
  /** Main-quest completion, in story order. */
  mainQuests: CountRow[];
  zones: CountRow[];
  spiritRoots: CountRow[];
  daoTamTitles: CountRow[];
}
