import type { Element } from '../core/types.js';

export const STAT_KEYS = [
  'maxHp', 'maxMp', 'atk', 'def',
  'critRate', 'critDmg', 'moveSpeed', 'attackSpeed',
  'hpRegen', 'mpRegen', 'cdr', 'lifesteal',
  'healPower', 'statusPower', 'skillDmg', 'dmgReduce', 'dodgeCdr', 'cultivation',
  'dmgKim', 'dmgMoc', 'dmgThuy', 'dmgHoa', 'dmgTho', 'dmgPhong', 'dmgLoi', 'dmgBang',
] as const;

export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;

/** flat values are added to the base, pct values multiply the summed result: (base+flat)*(1+pct). */
export interface StatMods {
  flat?: Partial<Stats>;
  pct?: Partial<Stats>;
}

type StatFormat = 'int' | 'pct' | 'dec' | 'mul';

export const STAT_INFO: Record<StatKey, { name: string; format: StatFormat; hidden?: boolean }> = {
  maxHp: { name: 'Khí Huyết', format: 'int' },
  maxMp: { name: 'Linh Lực', format: 'int' },
  atk: { name: 'Công Kích', format: 'int' },
  def: { name: 'Phòng Ngự', format: 'int' },
  critRate: { name: 'Bạo Kích', format: 'pct' },
  critDmg: { name: 'Bạo Thương', format: 'mul' },
  moveSpeed: { name: 'Thân Pháp', format: 'dec' },
  attackSpeed: { name: 'Tốc Độ Đánh', format: 'mul' },
  hpRegen: { name: 'Hồi Huyết/giây', format: 'dec' },
  mpRegen: { name: 'Hồi Linh/giây', format: 'dec' },
  cdr: { name: 'Giảm Hồi Chiêu', format: 'pct' },
  lifesteal: { name: 'Hút Huyết', format: 'pct' },
  healPower: { name: 'Trị Liệu', format: 'pct' },
  statusPower: { name: 'Hiệu Ứng', format: 'pct' },
  skillDmg: { name: 'Uy Lực Pháp Thuật', format: 'pct' },
  dmgReduce: { name: 'Giảm Sát Thương', format: 'pct' },
  dodgeCdr: { name: 'Hồi Né Tránh', format: 'pct' },
  cultivation: { name: 'Tốc Độ Tu Luyện', format: 'pct' },
  dmgKim: { name: 'Kim Hệ', format: 'pct' },
  dmgMoc: { name: 'Mộc Hệ', format: 'pct' },
  dmgThuy: { name: 'Thủy Hệ', format: 'pct' },
  dmgHoa: { name: 'Hỏa Hệ', format: 'pct' },
  dmgTho: { name: 'Thổ Hệ', format: 'pct' },
  dmgPhong: { name: 'Phong Hệ', format: 'pct' },
  dmgLoi: { name: 'Lôi Hệ', format: 'pct' },
  dmgBang: { name: 'Băng Hệ', format: 'pct' },
};

const ELEM_KEY: Record<Element, StatKey | null> = {
  none: null,
  kim: 'dmgKim', moc: 'dmgMoc', thuy: 'dmgThuy', hoa: 'dmgHoa', tho: 'dmgTho',
  phong: 'dmgPhong', loi: 'dmgLoi', bang: 'dmgBang',
};

export function elementDamageKey(el: Element): StatKey | null {
  return ELEM_KEY[el];
}

export function emptyStats(): Stats {
  const s = {} as Stats;
  for (const k of STAT_KEYS) s[k] = 0;
  return s;
}

/** Big-realm multiplier: each major realm above Luyện Khí adds +22% to core stats. */
export function tierMultiplier(tier: number): number {
  return tier <= 1 ? 1 : 1 + 0.22 * (tier - 1);
}

export function playerBaseStats(level: number, tier: number): Stats {
  const L = Math.max(0, level);
  const m = tierMultiplier(tier);
  const s = emptyStats();
  s.maxHp = Math.round((120 + 38 * L + 7 * L * L) * m);
  s.maxMp = Math.round((60 + 14 * L + 2.5 * L * L) * m);
  s.atk = Math.round((12 + 4.2 * L + 0.55 * L * L) * m);
  s.def = Math.round((5 + 2.6 * L + 0.35 * L * L) * m);
  s.critRate = 0.05;
  s.critDmg = 1.5;
  s.moveSpeed = 4.2;
  s.attackSpeed = 1;
  s.hpRegen = 0.8 + 0.3 * L;
  s.mpRegen = 1.6 + 0.35 * L;
  return s;
}

export interface MonsterScaling {
  hpMul: number;
  atkMul: number;
  defMul: number;
}

export function monsterBaseStats(level: number, tier: number, sc: MonsterScaling): Stats {
  const L = Math.max(0, level);
  const m = tierMultiplier(tier);
  const s = emptyStats();
  s.maxHp = Math.round((50 + 30 * L + 6 * L * L) * m * sc.hpMul);
  s.atk = Math.round((8 + 3.6 * L + 0.5 * L * L) * m * sc.atkMul);
  s.def = Math.round((3 + 2.2 * L + 0.3 * L * L) * m * sc.defMul);
  s.maxMp = 100;
  s.critRate = 0.03;
  s.critDmg = 1.4;
  s.attackSpeed = 1;
  return s;
}

export function combineStats(base: Stats, mods: readonly StatMods[]): Stats {
  const flat = emptyStats();
  const pct = emptyStats();
  for (const m of mods) {
    if (m.flat) for (const k in m.flat) flat[k as StatKey] += m.flat[k as StatKey] ?? 0;
    if (m.pct) for (const k in m.pct) pct[k as StatKey] += m.pct[k as StatKey] ?? 0;
  }
  const out = emptyStats();
  for (const k of STAT_KEYS) out[k] = (base[k] + flat[k]) * (1 + pct[k]);
  out.maxHp = Math.round(out.maxHp);
  out.maxMp = Math.round(out.maxMp);
  out.atk = Math.round(out.atk);
  out.def = Math.round(out.def);
  out.critRate = Math.min(out.critRate, 0.75);
  out.cdr = Math.min(out.cdr, 0.4);
  out.dmgReduce = Math.min(out.dmgReduce, 0.6);
  return out;
}

export function formatStat(key: StatKey, value: number): string {
  const f = STAT_INFO[key].format;
  if (f === 'int') return `${Math.round(value)}`;
  if (f === 'pct') return `${(value * 100).toFixed(value * 100 % 1 === 0 ? 0 : 1)}%`;
  if (f === 'mul') return `×${value.toFixed(2)}`;
  return value.toFixed(1);
}

/** Signed short description used by item / technique tooltips. */
export function formatStatBonus(key: StatKey, value: number, isPct = false): string {
  const name = STAT_INFO[key].name;
  const sign = value >= 0 ? '+' : '−';
  const abs = Math.abs(value);
  if (isPct) return `${name} ${sign}${Math.round(abs * 100)}%`;
  const f = STAT_INFO[key].format;
  if (f === 'pct') return `${name} ${sign}${Math.round(abs * 1000) / 10}%`;
  if (f === 'mul') return `${name} ${sign}${abs.toFixed(2)}`;
  if (f === 'dec') return `${name} ${sign}${abs.toFixed(1)}`;
  return `${name} ${sign}${Math.round(abs)}`;
}
