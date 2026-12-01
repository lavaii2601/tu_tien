import { DAO_TAM_INFO, FACTIONS, daoTamTitle, type DaoTamAxis, type FactionId } from '@tmvd/shared';
import type { GameSession } from '../../session/GameSession';

/** Đạo Tâm & thiện cảm thế lực. Không phe cố định — chỉ có hệ quả. */
export class DaoTamSystem {
  constructor(private readonly s: GameSession) {}

  value(axis: DaoTamAxis): number {
    return this.s.state.daoTam[axis] ?? 0;
  }

  change(axis: DaoTamAxis, delta: number): void {
    if (!delta) return;
    const v = Math.max(0, this.value(axis) + delta);
    this.s.state.daoTam[axis] = v;
    this.s.bus.emit('daotam:changed', { axis, delta, value: v });
    const info = DAO_TAM_INFO[axis];
    const hidden = info.hiddenUntilFlag && !this.s.state.flags[info.hiddenUntilFlag];
    this.s.toast(hidden ? 'Thiên Thư khẽ rung động…' : `${info.name} ${delta > 0 ? '+' : ''}${delta}`, 'dao');
    if (!this.s.state.codex.includes('td_daoTam')) this.s.codex.unlock('td_daoTam');
    if (axis === 'maKhi') this.s.stats.invalidate();
  }

  favorOf(f: FactionId): number {
    return this.s.state.favor[f] ?? 0;
  }

  changeFavor(f: FactionId, delta: number): void {
    if (!delta) return;
    const v = Math.max(-100, Math.min(100, this.favorOf(f) + delta));
    this.s.state.favor[f] = v;
    this.s.bus.emit('favor:changed', { faction: f, delta, value: v });
    if (!FACTIONS[f].hidden) this.s.toast(`${FACTIONS[f].name}: thiện cảm ${delta > 0 ? '+' : ''}${delta}`, delta > 0 ? 'good' : 'bad');
  }

  title(): { title: string; desc: string } {
    return daoTamTitle(this.s.state.daoTam as Record<DaoTamAxis, number>);
  }
}
