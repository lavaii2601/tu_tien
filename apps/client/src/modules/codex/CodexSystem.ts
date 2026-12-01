import { CODEX, MONSTERS, TECHNIQUES, ZONE_DEFS, ZONE_LORE, type CodexCategory } from '@tmvd/shared';
import type { GameSession } from '../../session/GameSession';

export interface CodexView {
  id: string;
  cat: CodexCategory;
  title: string;
  text: string;
}

/** Vô Tự Thiên Thư — tracks which truths of the world the player has uncovered. */
export class CodexSystem {
  constructor(private readonly s: GameSession) {}

  has(id: string): boolean {
    return this.s.state.codex.includes(id);
  }

  unlock(id: string, silent = false): void {
    if (this.has(id)) return;
    const e = this.entry(id);
    if (!e) return;
    this.s.state.codex.push(id);
    this.s.bus.emit('codex:unlocked', { id, title: e.title });
    if (!silent) this.s.toast(`Thiên Thư hiện chữ: ${e.title}`, 'quest');
  }

  entry(id: string): CodexView | null {
    if (id.startsWith('mon.')) {
      const m = MONSTERS[id.slice(4)];
      if (!m) return null;
      const kills = this.s.state.stats.bestiary[m.id] ?? 0;
      return { id, cat: 'sinhLinh', title: m.name, text: `${m.desc}\n\nĐã hạ: ${kills}` };
    }
    if (id.startsWith('cp.')) {
      const t = TECHNIQUES[id.slice(3)];
      if (!t) return null;
      return { id, cat: 'congPhap', title: t.name, text: `${t.school} · ${t.desc}\nNguồn gốc: ${t.source}` };
    }
    if (id.startsWith('zone.')) {
      const zid = id.slice(5);
      const z = ZONE_DEFS[zid];
      if (!z) return null;
      return { id, cat: 'biCanh', title: z.name, text: ZONE_LORE[zid] ?? z.subtitle };
    }
    const c = CODEX[id];
    return c ? { id, cat: c.cat, title: c.title, text: c.text } : null;
  }

  list(): CodexView[] {
    return this.s.state.codex.map((id) => this.entry(id)).filter((e): e is CodexView => !!e);
  }

  /** Rough completion: lore + bestiary + techniques + zones. */
  progress(): { have: number; total: number } {
    const total = Object.keys(CODEX).length + Object.keys(MONSTERS).length + Object.keys(TECHNIQUES).length + Object.keys(ZONE_DEFS).length;
    return { have: this.s.state.codex.length, total };
  }
}
