import {
  SPIRIT_ROOTS, combineStats, getItem, getRealm, getTechnique, levelOf, playerBaseStats,
  type StatMods, type Stats,
} from '@tmvd/shared';
import type { GameSession } from '../../session/GameSession';

/** Derived character stats: realm base + linh căn + công pháp + trang bị + đạo tâm. */
export class StatSystem {
  private cache: Stats | null = null;

  constructor(private readonly s: GameSession) {}

  invalidate(): void {
    this.cache = null;
    this.s.bus.emit('stats:changed', {});
  }

  get level(): number {
    const c = this.s.state.character;
    return levelOf(c.realm, c.stage);
  }

  get tier(): number {
    return getRealm(this.s.state.character.realm).tier;
  }

  get(): Stats {
    if (this.cache) return this.cache;
    const st = this.s.state;
    const base = playerBaseStats(this.level, this.tier);
    const mods: StatMods[] = [];
    const root = st.character.spiritRoot;
    if (root) mods.push(SPIRIT_ROOTS[root].mods);
    for (const [id, lvl] of Object.entries(st.techniques.learned)) {
      const t = getTechnique(id);
      const flat: Partial<Stats> = {};
      for (const [k, v] of Object.entries(t.passive)) flat[k as keyof Stats] = (v ?? 0) * lvl;
      mods.push({ flat });
    }
    for (const slot of Object.values(st.equipment)) {
      if (!slot) continue;
      const def = getItem(slot.id);
      mods.push({ flat: def.stats, pct: def.pct });
    }
    const vow = st.flags.vow;
    if (vow === 'hoVe') mods.push({ pct: { def: 0.06, maxHp: 0.05 } });
    if (vow === 'tuDo') mods.push({ pct: { atk: 0.06 }, flat: { moveSpeed: 0.15 } });
    if (vow === 'chanTuong') mods.push({ flat: { cultivation: 0.12, skillDmg: 0.03 } });
    if (vow === 'truongSinh') mods.push({ pct: { maxHp: 0.08, hpRegen: 0.25 } });
    if (vow === 'voDanh') mods.push({ pct: { atk: 0.03, def: 0.03, maxHp: 0.03, maxMp: 0.03 } });
    // Ma khí: raw power at the cost of qi control
    const maKhi = st.daoTam.maKhi ?? 0;
    if (maKhi > 0) mods.push({ pct: { atk: Math.min(0.15, maKhi * 0.003) }, flat: { lifesteal: Math.min(0.05, maKhi * 0.001), mpRegen: -Math.min(0.8, maKhi * 0.015) } });
    this.cache = combineStats(base, mods);
    return this.cache;
  }
}
