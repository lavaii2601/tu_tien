import { parseSave, summarizeSave, type SaveData, type SaveSummary } from '@tmvd/shared';
import { ApiClient } from './ApiClient';

export interface LocalSlot {
  slot: string;
  summary: SaveSummary;
  cloudId?: string;
}

const PREFIX = 'tmvd.save.';
const LAST = 'tmvd.lastSlot';
const LINK = 'tmvd.cloudLink.';
export const LOCAL_SLOTS = ['slot1', 'slot2', 'slot3'] as const;

/**
 * Lưu game: local (localStorage, luôn hoạt động offline) + cloud (NestJS API, khi đăng nhập).
 * Mọi dữ liệu đọc vào đều được kiểm tra bằng SaveSchema dùng chung với server.
 */
export class SaveService {
  readonly api = new ApiClient();

  listLocal(): LocalSlot[] {
    const out: LocalSlot[] = [];
    for (const slot of LOCAL_SLOTS) {
      const s = this.loadLocal(slot);
      if (s) out.push({ slot, summary: summarizeSave(s), cloudId: localStorage.getItem(LINK + slot) ?? undefined });
    }
    return out;
  }

  loadLocal(slot: string): SaveData | null {
    const raw = localStorage.getItem(PREFIX + slot);
    if (!raw) return null;
    try {
      const r = parseSave(JSON.parse(raw));
      if (r.ok) return r.save;
      console.warn(`Save ${slot} invalid: ${r.error}`);
    } catch (err) {
      console.warn(`Save ${slot} unreadable`, err);
    }
    return null;
  }

  saveLocal(slot: string, data: SaveData): void {
    localStorage.setItem(PREFIX + slot, JSON.stringify(data));
    localStorage.setItem(LAST, slot);
  }

  deleteLocal(slot: string): void {
    localStorage.removeItem(PREFIX + slot);
    localStorage.removeItem(LINK + slot);
  }

  lastSlot(): string | null {
    const s = localStorage.getItem(LAST);
    return s && this.loadLocal(s) ? s : null;
  }

  freeSlot(): string | null {
    return LOCAL_SLOTS.find((s) => !localStorage.getItem(PREFIX + s)) ?? null;
  }

  /**
   * Local backup slot of a cloud character. Written on every save, so progress survives a failed
   * cloud save (network drop, expired session) and is pushed up on the next login.
   */
  cacheSlot(cloudId: string): string {
    return `c_${cloudId}`;
  }

  cloudLink(slot: string): string | null {
    return localStorage.getItem(LINK + slot);
  }

  setCloudLink(slot: string, id: string | null): void {
    if (id) localStorage.setItem(LINK + slot, id);
    else localStorage.removeItem(LINK + slot);
  }
}
