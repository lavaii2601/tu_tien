import { z } from 'zod';
import { REALMS, type RealmId, levelOf } from '../rules/realms.js';
import { SPIRIT_ROOT_IDS, type SpiritRootId } from '../rules/spiritRoots.js';
import { DAO_TAM_AXES, FACTION_IDS } from '../rules/daoTam.js';
import { playerBaseStats } from '../rules/stats.js';
import { DollSchema, type DollData } from './doll.js';

/**
 * Save format — the single persistent contract between client, local storage and the server.
 * Bump SAVE_VERSION and add a step in migrateSave() whenever the shape changes.
 */
export const SAVE_VERSION = 2;

export const CLASS_IDS = ['kiemTu', 'phapTu', 'theTu', 'yTu', 'tranTu', 'nguThu', 'maTu', 'loiTu'] as const;
export type ClassId = (typeof CLASS_IDS)[number];
export const CLASS_APPEARANCE_IDS = [...CLASS_IDS, 'honLinh', 'hoLy'] as const;
export type ClassAppearanceId = (typeof CLASS_APPEARANCE_IDS)[number];

export const EQUIP_SLOTS = ['weapon', 'armor', 'head', 'boots', 'accessory', 'artifact'] as const;
export type EquipSlot = (typeof EQUIP_SLOTS)[number];

const REALM_IDS = REALMS.map((r) => r.id) as [RealmId, ...RealmId[]];
const ROOT_IDS = SPIRIT_ROOT_IDS as [SpiritRootId, ...SpiritRootId[]];

export const ItemStackSchema = z.object({
  id: z.string().min(1).max(64),
  qty: z.number().int().min(1).max(9999),
});
export type ItemStack = z.infer<typeof ItemStackSchema>;

const PositionSchema = z.object({ zone: z.string().max(32), x: z.number(), y: z.number() });

export const SaveSchema = z.object({
  version: z.number().int().min(1),
  meta: z.object({
    createdAt: z.number(),
    updatedAt: z.number(),
    playTime: z.number().min(0),
  }),
  character: z.object({
    name: z.string().min(1).max(24),
    gender: z.enum(['nam', 'nu']),
    hairColor: z.number().int().min(0).max(11),
    hairStyle: z.enum(['bun', 'long', 'tail', 'twin', 'crown', 'short']).optional(),
    skinTone: z.number().int().min(0).max(5).optional(),
    eyeColor: z.number().int().min(0).max(5).optional(),
    classAppearance: z.enum(CLASS_APPEARANCE_IDS).optional(),
    /** School chosen at character creation (grants its starting technique). Absent on older saves. */
    classId: z.enum(CLASS_IDS).optional(),
    /** 'custom' = drawn look from gender + hair colour; 'class' or absent = class illustration rules. */
    look: z.enum(['class', 'custom']).optional(),
    /** Ma Tu hand-painted paper doll, used when look = 'custom' and classId = 'maTu'. */
    doll: DollSchema.optional(),
    spiritRoot: z.enum(ROOT_IDS).nullable(),
    realm: z.enum(REALM_IDS),
    stage: z.number().int().min(0).max(3),
    tuVi: z.number().min(0),
    hp: z.number(),
    mp: z.number(),
    insight: z.number().int().min(0),
    linhThach: z.number().int().min(0),
    contribution: z.number().int().min(0),
    contributionTotal: z.number().int().min(0),
    sect: z.object({
      id: z.string().nullable(),
      rank: z.number().int().min(0).max(4),
      status: z.enum(['none', 'member', 'expelled', 'left']),
    }),
    vow: z.string().nullable(),
    position: PositionSchema,
    respawn: PositionSchema,
  }),
  inventory: z.array(ItemStackSchema).max(240),
  equipment: z.object({
    weapon: ItemStackSchema.nullable(),
    armor: ItemStackSchema.nullable(),
    head: ItemStackSchema.nullable(),
    boots: ItemStackSchema.nullable(),
    accessory: ItemStackSchema.nullable(),
    artifact: ItemStackSchema.nullable(),
  }),
  techniques: z.object({
    learned: z.record(z.string(), z.number().int().min(1).max(10)),
    main: z.string().nullable(),
  }),
  skillSlots: z.array(z.string().nullable()).length(4),
  quickSlots: z.array(z.string().nullable()).length(3),
  quests: z.object({
    active: z.record(
      z.string(),
      z.object({ step: z.number().int().min(0), progress: z.record(z.string(), z.number()) }),
    ),
    completed: z.array(z.string()),
    failed: z.array(z.string()),
  }),
  daoTam: z.record(z.string(), z.number()),
  favor: z.record(z.string(), z.number()),
  flags: z.record(z.string(), z.union([z.boolean(), z.number(), z.string()])),
  codex: z.array(z.string()),
  world: z.object({
    /** In-game hour, 0..24. */
    time: z.number().min(0).max(24),
    /** Interactable id → playTime (seconds) at which it is available again. */
    harvested: z.record(z.string(), z.number()),
  }),
  stats: z.object({
    kills: z.number().int().min(0),
    deaths: z.number().int().min(0),
    bestiary: z.record(z.string(), z.number().int().min(0)),
  }),
});

export type SaveData = z.infer<typeof SaveSchema>;
export type SectStatus = SaveData['character']['sect']['status'];

/** Small summary used by save-slot lists and the server's character table. */
export interface SaveSummary {
  name: string;
  realm: RealmId;
  stage: number;
  level: number;
  zone: string;
  playTime: number;
  updatedAt: number;
  /** School chosen at creation (absent for characters made before classes). */
  classId?: ClassId;
  /** What a character list needs to draw the right portrait (absent on older summaries). */
  appearance?: {
    gender: 'nam' | 'nu';
    hairColor: number;
    hairStyle?: 'bun' | 'long' | 'tail' | 'twin' | 'crown' | 'short';
    skinTone?: number;
    eyeColor?: number;
    doll?: DollData;
    classAppearance?: ClassAppearanceId;
    look?: 'class' | 'custom';
    mainTechnique: string | null;
  };
}

export function summarizeSave(s: SaveData): SaveSummary {
  const c = s.character;
  return {
    name: c.name,
    realm: c.realm,
    stage: c.stage,
    level: levelOf(c.realm, c.stage),
    zone: c.position.zone,
    playTime: s.meta.playTime,
    updatedAt: s.meta.updatedAt,
    ...(c.classId ? { classId: c.classId } : {}),
    appearance: {
      gender: c.gender,
      hairColor: c.hairColor,
      ...(c.hairStyle ? { hairStyle: c.hairStyle } : {}),
      ...(c.skinTone !== undefined ? { skinTone: c.skinTone } : {}),
      ...(c.eyeColor !== undefined ? { eyeColor: c.eyeColor } : {}),
      ...(c.doll ? { doll: c.doll } : {}),
      ...(c.classAppearance ? { classAppearance: c.classAppearance } : {}),
      ...(c.look ? { look: c.look } : {}),
      mainTechnique: s.techniques.main,
    },
  };
}

export function createNewSave(name: string, gender: 'nam' | 'nu', hairColor = 0): SaveData {
  const now = Date.now();
  const base = playerBaseStats(0, 0);
  const daoTam: Record<string, number> = {};
  for (const a of DAO_TAM_AXES) daoTam[a] = 0;
  const favor: Record<string, number> = {};
  for (const f of FACTION_IDS) favor[f] = 0;
  favor.thanhHa = 20;
  const start = { zone: 'thanhHa', x: 21.5, y: 24.5 };
  return {
    version: SAVE_VERSION,
    meta: { createdAt: now, updatedAt: now, playTime: 0 },
    character: {
      name: name.trim().slice(0, 24) || 'Vô Danh',
      gender,
      hairColor,
      spiritRoot: null,
      realm: 'phamNhan',
      stage: 0,
      tuVi: 0,
      hp: base.maxHp,
      mp: base.maxMp,
      insight: 0,
      linhThach: 20,
      contribution: 0,
      contributionTotal: 0,
      sect: { id: null, rank: 0, status: 'none' },
      vow: null,
      position: { ...start },
      respawn: { ...start },
    },
    inventory: [{ id: 'hoiKhiDan', qty: 2 }],
    equipment: {
      weapon: { id: 'gayGo', qty: 1 },
      armor: { id: 'aoVai', qty: 1 },
      head: null,
      boots: { id: 'giayCo', qty: 1 },
      accessory: null,
      artifact: null,
    },
    techniques: { learned: {}, main: null },
    skillSlots: [null, null, null, null],
    quickSlots: ['hoiKhiDan', null, null],
    quests: { active: {}, completed: [], failed: [] },
    daoTam,
    favor,
    flags: {},
    codex: [],
    world: { time: 9, harvested: {} },
    stats: { kills: 0, deaths: 0, bestiary: {} },
  };
}

export type ParseResult = { ok: true; save: SaveData } | { ok: false; error: string };

/** Validates (and upgrades, when older versions exist) an untrusted save blob. */
export function parseSave(raw: unknown): ParseResult {
  if (typeof raw !== 'object' || raw === null) return { ok: false, error: 'Save không hợp lệ' };
  const migrated = migrateSave(raw as Record<string, unknown>);
  const r = SaveSchema.safeParse(migrated);
  if (!r.success) {
    const first = r.error.issues[0];
    return { ok: false, error: `Save lỗi tại ${first?.path.join('.') ?? '?'}: ${first?.message ?? ''}` };
  }
  if (r.data.version > SAVE_VERSION) return { ok: false, error: 'Save đến từ phiên bản mới hơn' };
  return { ok: true, save: r.data };
}

function migrateSave(raw: Record<string, unknown>): Record<string, unknown> {
  // Version 1 saves use the appearance determined by their main technique.
  if (raw.version === 1) return { ...raw, version: 2 };
  return raw;
}
