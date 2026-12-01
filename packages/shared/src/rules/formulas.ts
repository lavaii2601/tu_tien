import type { Element } from '../core/types.js';
import { elementMultiplier } from './elements.js';
import { tierOfLevel } from './realms.js';

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

export interface DamageInput {
  atk: number;
  /** Skill multiplier on attack. */
  scaling: number;
  flat?: number;
  def: number;
  attackerLevel: number;
  defenderLevel: number;
  element: Element;
  defenderElement: Element;
  critRate: number;
  critDmg: number;
  /** Additive bonus: skill damage + elemental damage + buffs. */
  bonusPct: number;
  /** Defender damage reduction (shield techniques, buffs). */
  dmgReduce: number;
  rng: () => number;
  canCrit?: boolean;
}

export interface DamageResult {
  amount: number;
  crit: boolean;
  elementMul: number;
  suppression: number;
}

/**
 * Cảnh giới áp chế: chênh lệch đại cảnh giới gây chênh lệch sát thương lớn,
 * chênh lệch tiểu cảnh giới chỉ ±3% mỗi bậc (tối đa ±15%).
 */
export function realmSuppression(attackerLevel: number, defenderLevel: number): number {
  const ta = tierOfLevel(attackerLevel);
  const td = tierOfLevel(defenderLevel);
  let m = 1;
  if (ta < td) m *= Math.pow(0.65, td - ta);
  else if (ta > td) m *= Math.pow(1.15, ta - td);
  m *= 1 + clamp((attackerLevel - defenderLevel) * 0.03, -0.15, 0.15);
  return m;
}

export function computeDamage(i: DamageInput): DamageResult {
  const raw = i.atk * i.scaling + (i.flat ?? 0);
  const K = 40 + 12 * Math.max(0, i.defenderLevel);
  const mitigation = K / (K + Math.max(0, i.def));
  const elementMul = elementMultiplier(i.element, i.defenderElement);
  const suppression = realmSuppression(i.attackerLevel, i.defenderLevel);
  const crit = (i.canCrit ?? true) && i.rng() < i.critRate;
  const variance = 0.93 + i.rng() * 0.14;
  let dmg = raw * mitigation * elementMul * suppression * (1 + i.bonusPct) * (1 - clamp(i.dmgReduce, 0, 0.8)) * variance;
  if (crit) dmg *= i.critDmg;
  return { amount: Math.max(1, Math.round(dmg)), crit, elementMul, suppression };
}

/** Tu vi per second while meditating. */
export function meditationRate(level: number, cultivationBonus: number, rootMul: number, techniqueMul: number, qiDensity: number): number {
  const base = 1 + 0.35 * Math.max(1, level);
  return base * (1 + cultivationBonus) * rootMul * techniqueMul * qiDensity;
}

/** Tu vi gained when slaying a monster; heavily reduced for much weaker prey. */
export function killTuVi(monsterLevel: number, playerLevel: number, boss: boolean): number {
  const base = (4 + 3 * monsterLevel) * (boss ? 15 : 1);
  const gap = playerLevel - monsterLevel;
  const mul = gap <= 1 ? 1 : Math.pow(0.5, gap - 1);
  return Math.max(1, Math.round(base * mul));
}

/** Minor (tiểu cảnh giới) breakthrough success chance. */
export function minorBreakthroughChance(level: number, protectedByPill: boolean): number {
  const base = 0.92 - level * 0.015;
  return clamp(base + (protectedByPill ? 0.08 : 0), 0.5, 1);
}

/** Shop price multiplier from reputation. Lower is better for the buyer. */
export function priceMultiplier(danhVong: number, favor: number, satNghiep: number): number {
  let m = 1 - danhVong * 0.002 - favor * 0.003;
  if (satNghiep >= 50) m += 0.15;
  return clamp(m, 0.7, 1.4);
}

export const SELL_RATIO = 0.3;
