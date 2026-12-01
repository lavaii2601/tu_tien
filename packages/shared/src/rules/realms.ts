/**
 * Cảnh giới. "level" là chỉ số tuyến tính dùng cho mọi phép tính:
 *   Phàm Nhân = 0, Luyện Khí Sơ Kỳ = 1 … Viên Mãn = 4, Trúc Cơ Sơ Kỳ = 5 … 8, Kim Đan = 9 …
 * Quái vật cũng dùng cùng thang level.
 */

export type RealmId =
  | 'phamNhan' | 'luyenKhi' | 'trucCo' | 'kimDan' | 'nguyenAnh' | 'hoaThan'
  | 'luyenHu' | 'hopThe' | 'daiThua' | 'doKiep'
  | 'chanTien' | 'kimTien' | 'daiLa' | 'tienVuong' | 'tienDe';

export interface RealmDef {
  id: RealmId;
  name: string;
  glyph: string;
  /** Major realm tier used by realm suppression (Phàm Nhân = 0). */
  tier: number;
  stages: number;
  /** Requires a heavenly tribulation (Thiên Kiếp) to enter this realm. */
  tribulation: boolean;
  /** Key item consumed when entering (e.g. Trúc Cơ Đan). */
  entryItem?: string;
  /** Not playable in the current build — shown as "Chương sau". */
  locked: boolean;
  /** Immortal realms after Phi Thăng. */
  immortal?: boolean;
}

export const STAGE_NAMES = ['Sơ Kỳ', 'Trung Kỳ', 'Hậu Kỳ', 'Viên Mãn'] as const;

export const REALMS: readonly RealmDef[] = [
  { id: 'phamNhan', name: 'Phàm Nhân', glyph: '凡', tier: 0, stages: 1, tribulation: false, locked: false },
  { id: 'luyenKhi', name: 'Luyện Khí', glyph: '煉', tier: 1, stages: 4, tribulation: false, locked: false },
  { id: 'trucCo', name: 'Trúc Cơ', glyph: '築', tier: 2, stages: 4, tribulation: true, entryItem: 'trucCoDan', locked: false },
  { id: 'kimDan', name: 'Kim Đan', glyph: '丹', tier: 3, stages: 4, tribulation: true, locked: true },
  { id: 'nguyenAnh', name: 'Nguyên Anh', glyph: '嬰', tier: 4, stages: 4, tribulation: true, locked: true },
  { id: 'hoaThan', name: 'Hóa Thần', glyph: '神', tier: 5, stages: 4, tribulation: true, locked: true },
  { id: 'luyenHu', name: 'Luyện Hư', glyph: '虛', tier: 6, stages: 4, tribulation: true, locked: true },
  { id: 'hopThe', name: 'Hợp Thể', glyph: '合', tier: 7, stages: 4, tribulation: true, locked: true },
  { id: 'daiThua', name: 'Đại Thừa', glyph: '乘', tier: 8, stages: 4, tribulation: true, locked: true },
  { id: 'doKiep', name: 'Độ Kiếp', glyph: '劫', tier: 9, stages: 4, tribulation: true, locked: true },
  { id: 'chanTien', name: 'Chân Tiên', glyph: '真', tier: 10, stages: 4, tribulation: true, locked: true, immortal: true },
  { id: 'kimTien', name: 'Kim Tiên', glyph: '金', tier: 11, stages: 4, tribulation: true, locked: true, immortal: true },
  { id: 'daiLa', name: 'Đại La', glyph: '羅', tier: 12, stages: 4, tribulation: true, locked: true, immortal: true },
  { id: 'tienVuong', name: 'Tiên Vương', glyph: '王', tier: 13, stages: 4, tribulation: true, locked: true, immortal: true },
  { id: 'tienDe', name: 'Tiên Đế', glyph: '帝', tier: 14, stages: 4, tribulation: true, locked: true, immortal: true },
];

const REALM_BY_ID = new Map(REALMS.map((r, i) => [r.id, { def: r, index: i }]));

export function getRealm(id: RealmId): RealmDef {
  const r = REALM_BY_ID.get(id);
  if (!r) throw new Error(`Unknown realm ${id}`);
  return r.def;
}

export function realmIndex(id: RealmId): number {
  return REALM_BY_ID.get(id)?.index ?? 0;
}

export function levelOf(realm: RealmId, stage: number): number {
  const idx = realmIndex(realm);
  if (idx === 0) return 0;
  return 1 + (idx - 1) * 4 + stage;
}

export function realmFromLevel(level: number): { realm: RealmId; stage: number } {
  if (level <= 0) return { realm: 'phamNhan', stage: 0 };
  const idx = 1 + Math.floor((level - 1) / 4);
  const stage = (level - 1) % 4;
  const def = REALMS[Math.min(idx, REALMS.length - 1)]!;
  return { realm: def.id, stage };
}

export function tierOfLevel(level: number): number {
  return getRealm(realmFromLevel(level).realm).tier;
}

export function realmName(realm: RealmId, stage: number): string {
  const def = getRealm(realm);
  if (def.stages <= 1) return def.name;
  return `${def.name} ${STAGE_NAMES[Math.min(stage, 3)]}`;
}

export function realmNameOfLevel(level: number): string {
  const r = realmFromLevel(level);
  return realmName(r.realm, r.stage);
}

const TU_VI_TABLE: Record<number, number> = {
  0: 50,
  1: 100, 2: 220, 3: 400, 4: 650,
  5: 1100, 6: 1700, 7: 2500, 8: 3600,
};

/** Tu vi needed to fill the bar at the given level (fill → can break through). */
export function tuViRequired(level: number): number {
  return TU_VI_TABLE[level] ?? Math.round(3600 * Math.pow(1.45, level - 8));
}

/** Next realm/stage after a successful breakthrough, or null when at the top. */
export function nextStage(realm: RealmId, stage: number): { realm: RealmId; stage: number; major: boolean } | null {
  const def = getRealm(realm);
  if (stage + 1 < def.stages) return { realm, stage: stage + 1, major: false };
  const idx = realmIndex(realm);
  const next = REALMS[idx + 1];
  if (!next) return null;
  return { realm: next.id, stage: 0, major: true };
}

/** Highest realm reachable in this build (MVP: Trúc Cơ). */
export const MVP_MAX_REALM: RealmId = 'trucCo';
