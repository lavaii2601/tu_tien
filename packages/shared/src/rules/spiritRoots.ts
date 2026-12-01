import type { Element } from '../core/types.js';
import type { StatMods } from './stats.js';

export type SpiritRootId = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho' | 'phong' | 'loi' | 'bang';

export interface SpiritRootDef {
  id: SpiritRootId;
  name: string;
  element: Element;
  /** Linh căn biến dị — hiếm, chuyên sâu, nhưng tu luyện chậm hơn và kén công pháp. */
  mutated: boolean;
  cultivationMul: number;
  /** Extra damage for skills of a matching element. */
  skillBonus: number;
  /** Elements that count as "compatible" (half bonus) for techniques. */
  affinity: readonly Element[];
  mods: StatMods;
  summary: string;
  pros: readonly string[];
  cons: readonly string[];
}

/**
 * Thiết kế cân bằng: linh căn biến dị có hiệu ứng nguyên tố mạnh hơn nhưng tu luyện chậm hơn,
 * ít công pháp tương thích trong Phàm Giới. Không linh căn nào mạnh hơn tuyệt đối.
 */
export const SPIRIT_ROOTS: Record<SpiritRootId, SpiritRootDef> = {
  kim: {
    id: 'kim', name: 'Kim Linh Căn', element: 'kim', mutated: false,
    cultivationMul: 1.0, skillBonus: 0.2, affinity: ['phong'],
    mods: { pct: { atk: 0.08 }, flat: { critDmg: 0.15 } },
    summary: 'Sắc bén vô song — hợp Kiếm tu, công kích mạnh, bạo thương cao.',
    pros: ['Công kích +8%', 'Bạo thương +15%', 'Kim hệ +20%'],
    cons: ['Phòng ngự bình thường', 'Hồi phục thấp'],
  },
  moc: {
    id: 'moc', name: 'Mộc Linh Căn', element: 'moc', mutated: false,
    cultivationMul: 1.15, skillBonus: 0.2, affinity: ['thuy'],
    mods: { pct: { hpRegen: 0.5, healPower: 0.25 }, flat: { healPower: 0.15 } },
    summary: 'Sinh cơ dồi dào — tu luyện nhanh, hồi phục và trị liệu xuất sắc.',
    pros: ['Tốc độ tu luyện ×1.15', 'Hồi huyết +50%', 'Trị liệu +40%'],
    cons: ['Sát thương bùng nổ thấp'],
  },
  thuy: {
    id: 'thuy', name: 'Thủy Linh Căn', element: 'thuy', mutated: false,
    cultivationMul: 1.1, skillBonus: 0.15, affinity: ['bang', 'moc'],
    mods: { pct: { maxMp: 0.15, mpRegen: 0.25 } },
    summary: 'Nhu mà bền bỉ — linh lực dồi dào, thi pháp liên tục.',
    pros: ['Linh lực +15%', 'Hồi linh +25%', 'Tương thích Băng hệ'],
    cons: ['Thủy hệ chỉ +15%'],
  },
  hoa: {
    id: 'hoa', name: 'Hỏa Linh Căn', element: 'hoa', mutated: false,
    cultivationMul: 1.0, skillBonus: 0.2, affinity: ['tho'],
    mods: { flat: { skillDmg: 0.1, statusPower: 0.3 } },
    summary: 'Liệt hỏa phần thiên — pháp thuật uy lực, thiêu đốt kéo dài.',
    pros: ['Uy lực pháp thuật +10%', 'Hiệu ứng thiêu đốt +30%', 'Hỏa hệ +20%'],
    cons: ['Khí huyết bình thường', 'Tiêu hao linh lực lớn'],
  },
  tho: {
    id: 'tho', name: 'Thổ Linh Căn', element: 'tho', mutated: false,
    cultivationMul: 0.95, skillBonus: 0.2, affinity: ['kim'],
    mods: { pct: { def: 0.12, maxHp: 0.08 } },
    summary: 'Hậu đức tải vật — vững như núi, hợp Thể tu.',
    pros: ['Phòng ngự +12%', 'Khí huyết +8%', 'Thổ hệ +20%'],
    cons: ['Tu luyện chậm (×0.95)', 'Thân pháp nặng nề'],
  },
  phong: {
    id: 'phong', name: 'Phong Linh Căn (biến dị)', element: 'phong', mutated: true,
    cultivationMul: 0.9, skillBonus: 0.3, affinity: [],
    mods: { flat: { moveSpeed: 0.45, dodgeCdr: 0.2 }, pct: { attackSpeed: 0.08 } },
    summary: 'Tới vô ảnh, đi vô tung — tốc độ và né tránh vượt trội.',
    pros: ['Thân pháp +0.45', 'Hồi né tránh +20%', 'Tốc độ đánh +8%', 'Phong hệ +30%'],
    cons: ['Tu luyện chậm (×0.9)', 'Ít công pháp tương thích'],
  },
  loi: {
    id: 'loi', name: 'Lôi Linh Căn (biến dị)', element: 'loi', mutated: true,
    cultivationMul: 0.85, skillBonus: 0.3, affinity: [],
    mods: { flat: { critRate: 0.08, statusPower: 0.2 } },
    summary: 'Thiên uy giáng thế — bạo kích cao, dễ gây choáng.',
    pros: ['Bạo kích +8%', 'Tê liệt mạnh hơn', 'Lôi hệ +30%'],
    cons: ['Tu luyện rất chậm (×0.85)', 'Thiên kiếp dữ dội hơn'],
  },
  bang: {
    id: 'bang', name: 'Băng Linh Căn (biến dị)', element: 'bang', mutated: true,
    cultivationMul: 0.9, skillBonus: 0.3, affinity: ['thuy'],
    mods: { flat: { statusPower: 0.3, dmgReduce: 0.04 } },
    summary: 'Hàn khí thấu xương — làm chậm, đóng băng, khống chế chiến trường.',
    pros: ['Làm chậm/đóng băng +30%', 'Giảm sát thương +4%', 'Băng hệ +30%'],
    cons: ['Tu luyện chậm (×0.9)', 'Sát thương đơn mục tiêu thấp'],
  },
};

export const SPIRIT_ROOT_IDS = Object.keys(SPIRIT_ROOTS) as SpiritRootId[];

/** How well a technique's elements fit a spirit root: 1 = matching, 0.5 = affinity, 0 = none. */
export function rootCompatibility(root: SpiritRootId | null, elements: readonly Element[]): number {
  if (!root) return 0;
  const def = SPIRIT_ROOTS[root];
  if (elements.includes(def.element)) return 1;
  if (elements.some((e) => def.affinity.includes(e))) return 0.5;
  return 0;
}
