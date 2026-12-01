import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  DAO_TAM_AXES, MVP_MAX_REALM, QUESTS, SPIRIT_ROOTS, ZONE_DEFS, daoTamTitle, levelOf, realmNameOfLevel, tierOfLevel,
  type AdminAccount, type AdminCharacterDetail, type AdminCharacterRow, type AdminOverview, type AuditEntry,
  type CountRow, type DaoTamAxis, type Page,
} from '@tmvd/shared';
import type { AuthUser } from '../auth/auth.service.js';
import { STORAGE, type Storage } from '../storage/storage.types.js';

const DAY = 86_400_000;
export const PAGE_SIZE = 25;
/** "All time" signups chart is capped to the most recent year of days. */
const MAX_CHART_DAYS = 365;
/** Levels that exist in this build (Phàm Nhân 0 … Trúc Cơ Viên Mãn 8). */
const MVP_LEVELS = levelOf(MVP_MAX_REALM, 3) + 1;

/** Rows sorted by count (desc), ties by label — for nominal categories. */
function ranked(counts: Map<string, number>, label: (key: string) => string, keepZero: string[] = []): CountRow[] {
  for (const k of keepZero) if (!counts.has(k)) counts.set(k, 0);
  return [...counts.entries()]
    .map(([key, count]) => ({ key, label: label(key), count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'vi'));
}

function bump(m: Map<string, number>, key: string): void {
  m.set(key, (m.get(key) ?? 0) + 1);
}

/** YYYY-MM-DD of an instant in the viewer's timezone (offset in minutes east of UTC). */
const dayKey = (t: number, tz: number) => new Date(t + tz * 60_000).toISOString().slice(0, 10);

@Injectable()
export class AdminService {
  constructor(@Inject(STORAGE) private readonly storage: Storage) {}

  async overview(days: number, tz: number): Promise<AdminOverview> {
    const [accounts, chars] = await Promise.all([this.storage.accountFacts(), this.storage.characterFacts()]);
    const now = Date.now();
    const since = days > 0 ? now - days * DAY : null;
    const inRange = (t: string | null) => t !== null && (since === null || Date.parse(t) >= since);

    // Every distribution below describes characters saved within the range.
    const scoped = chars.filter((c) => inRange(c.updatedAt));
    const active = new Set<string>();
    for (const a of accounts) if (inRange(a.lastLoginAt)) active.add(a.id);
    for (const c of scoped) active.add(c.accountId);

    // --- signups per local day
    const perDay = new Map<string, number>();
    for (const a of accounts) bump(perDay, dayKey(Date.parse(a.createdAt), tz));
    const firstDay = accounts.reduce((m, a) => Math.min(m, Date.parse(a.createdAt)), now);
    const spanDays = days > 0 ? days : Math.min(MAX_CHART_DAYS, Math.max(1, Math.ceil((now - firstDay) / DAY) + 1));
    const signups: AdminOverview['signups'] = [];
    for (let i = spanDays - 1; i >= 0; i--) {
      const date = dayKey(now - i * DAY, tz);
      signups.push({ date, count: perDay.get(date) ?? 0 });
    }

    // --- realms (ordered, levels 0..8)
    const realmCounts = new Array<number>(MVP_LEVELS).fill(0);
    for (const c of scoped) if (c.level >= 0 && c.level < MVP_LEVELS) realmCounts[c.level]!++;
    const realms = realmCounts.map((count, level) => ({ key: String(level), label: realmNameOfLevel(level), tier: tierOfLevel(level), count }));

    // --- main-quest funnel (story order)
    const mainQuests = Object.values(QUESTS)
      .filter((q) => q.kind === 'main')
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((q) => ({ key: q.id, label: q.name, count: scoped.filter((c) => c.completedQuests.includes(q.id)).length }));

    // --- nominal distributions
    const zoneCounts = new Map<string, number>();
    const rootCounts = new Map<string, number>();
    const titleCounts = new Map<string, number>();
    for (const c of scoped) {
      bump(zoneCounts, c.zone);
      bump(rootCounts, c.spiritRoot ?? 'none');
      const d = Object.fromEntries(DAO_TAM_AXES.map((a) => [a, c.daoTam[a] ?? 0])) as Record<DaoTamAxis, number>;
      bump(titleCounts, daoTamTitle(d).title);
    }
    const zoneName = (id: string) => ZONE_DEFS[id]?.name ?? id;
    const rootName = (id: string) => (id === 'none' ? 'Chưa thức tỉnh' : SPIRIT_ROOTS[id as keyof typeof SPIRIT_ROOTS]?.name ?? id);

    const playMinutes = scoped.reduce((s, c) => s + c.playTime, 0) / 60;
    return {
      generatedAt: new Date(now).toISOString(),
      storage: this.storage.kind,
      range: { days, since: since === null ? null : new Date(since).toISOString() },
      accounts: {
        total: accounts.length,
        newInRange: accounts.filter((a) => inRange(a.createdAt)).length,
        activeInRange: active.size,
        banned: accounts.filter((a) => a.banned).length,
        admins: accounts.filter((a) => a.role === 'admin').length,
      },
      characters: {
        total: chars.length,
        inRange: scoped.length,
        chapterOneDone: scoped.filter((c) => c.chapterOneDone).length,
        avgPlayMinutes: scoped.length ? Math.round(playMinutes / scoped.length) : 0,
      },
      signups,
      realms,
      mainQuests,
      zones: ranked(zoneCounts, zoneName, Object.keys(ZONE_DEFS)),
      spiritRoots: ranked(rootCounts, rootName),
      daoTamTitles: ranked(titleCounts, (t) => t),
    };
  }

  listAccounts(search: string | undefined, page: number): Promise<Page<AdminAccount>> {
    return this.storage.listAccounts({ search, page, pageSize: PAGE_SIZE });
  }

  async ban(admin: AuthUser, accountId: string, reason: string): Promise<{ ok: true }> {
    const target = await this.storage.findAccountById(accountId);
    if (!target) throw new NotFoundException('Không tìm thấy tài khoản.');
    if (target.role === 'admin') throw new BadRequestException('Không thể khóa tài khoản quản trị.');
    await this.storage.setBan(accountId, reason);
    await this.storage.addAudit({
      adminId: admin.id, adminName: admin.username, action: 'ban', targetType: 'account',
      targetId: accountId, targetLabel: target.username, detail: { reason },
    });
    return { ok: true };
  }

  async unban(admin: AuthUser, accountId: string): Promise<{ ok: true }> {
    const target = await this.storage.findAccountById(accountId);
    if (!target) throw new NotFoundException('Không tìm thấy tài khoản.');
    await this.storage.setBan(accountId, null);
    await this.storage.addAudit({
      adminId: admin.id, adminName: admin.username, action: 'unban', targetType: 'account',
      targetId: accountId, targetLabel: target.username, detail: target.banReason ? { previousReason: target.banReason } : null,
    });
    return { ok: true };
  }

  listCharacters(search: string | undefined, accountId: string | undefined, page: number): Promise<Page<AdminCharacterRow>> {
    return this.storage.listAllCharacters({ search, accountId, page, pageSize: PAGE_SIZE });
  }

  async getCharacter(id: string): Promise<AdminCharacterDetail> {
    const c = await this.storage.getCharacterById(id);
    if (!c) throw new NotFoundException('Không tìm thấy nhân vật.');
    return c;
  }

  async deleteCharacter(admin: AuthUser, id: string): Promise<{ ok: true }> {
    const c = await this.storage.getCharacterById(id);
    if (!c) throw new NotFoundException('Không tìm thấy nhân vật.');
    await this.storage.deleteCharacterById(id);
    await this.storage.addAudit({
      adminId: admin.id, adminName: admin.username, action: 'deleteCharacter', targetType: 'character',
      targetId: id, targetLabel: `${c.name} (${c.username})`,
      detail: { accountId: c.accountId, level: c.level, realm: realmNameOfLevel(c.level), playTime: c.summary.playTime },
    });
    return { ok: true };
  }

  listAudit(page: number): Promise<Page<AuditEntry>> {
    return this.storage.listAudit({ page, pageSize: PAGE_SIZE });
  }
}
