import type { FlagValue } from '../core/types.js';
import type { DaoTamAxis, FactionId } from '../rules/daoTam.js';
import { levelOf } from '../rules/realms.js';
import type { SpiritRootId } from '../rules/spiritRoots.js';
import type { ClassId, SaveData, SectStatus } from '../save/schema.js';

/**
 * Điều kiện data-driven. Dùng chung cho hội thoại, nhiệm vụ, NPC, cổng dịch chuyển, cửa hàng…
 * Pure: chỉ đọc SaveData (+ một chút ngữ cảnh runtime như ngày/đêm).
 */
export type Cmp = '>=' | '<=' | '>' | '<' | '==' | '!=';

export type QuestState = 'active' | 'completed' | 'notStarted' | 'notCompleted' | 'failed';

export type Condition =
  | { type: 'flag'; key: string; op?: Cmp; value?: FlagValue }
  | { type: 'class'; id: ClassId | ClassId[] }
  | { type: 'quest'; id: string; state: QuestState }
  | { type: 'questStep'; id: string; op: Cmp; step: number }
  | { type: 'daoTam'; axis: DaoTamAxis; op: Cmp; value: number }
  | { type: 'favor'; faction: FactionId; op: Cmp; value: number }
  | { type: 'level'; op: Cmp; value: number }
  | { type: 'item'; id: string; qty: number }
  | { type: 'technique'; id: string; level: number }
  | { type: 'spiritRoot'; id: SpiritRootId | 'any' | 'none' }
  | { type: 'sect'; status: SectStatus; minRank?: number }
  | { type: 'linhThach'; value: number }
  | { type: 'contribution'; value: number }
  | { type: 'time'; value: 'day' | 'night' }
  | { type: 'not'; cond: Condition }
  | { type: 'all'; conds: Condition[] }
  | { type: 'any'; conds: Condition[] };

export interface ConditionContext {
  save: SaveData;
  isNight?: boolean;
}

function compare(a: number, op: Cmp, b: number): boolean {
  switch (op) {
    case '>=': return a >= b;
    case '<=': return a <= b;
    case '>': return a > b;
    case '<': return a < b;
    case '==': return a === b;
    case '!=': return a !== b;
  }
}

export function countItem(save: SaveData, id: string): number {
  let n = 0;
  for (const s of save.inventory) if (s.id === id) n += s.qty;
  for (const slot of Object.values(save.equipment)) if (slot?.id === id) n += slot.qty;
  return n;
}

export function questState(save: SaveData, id: string): 'active' | 'completed' | 'failed' | 'notStarted' {
  if (save.quests.completed.includes(id)) return 'completed';
  if (save.quests.failed.includes(id)) return 'failed';
  if (save.quests.active[id]) return 'active';
  return 'notStarted';
}

export function evalCondition(c: Condition, ctx: ConditionContext): boolean {
  const s = ctx.save;
  switch (c.type) {
    case 'class': {
      const ids = Array.isArray(c.id) ? c.id : [c.id];
      return !!s.character.classId && ids.includes(s.character.classId);
    }
    case 'flag': {
      const v = s.flags[c.key];
      if (c.value === undefined && c.op === undefined) return !!v;
      if (typeof c.value === 'number') return compare(typeof v === 'number' ? v : v ? 1 : 0, c.op ?? '==', c.value);
      return (c.op === '!=') ? v !== c.value : v === c.value;
    }
    case 'quest': {
      const st = questState(s, c.id);
      if (c.state === 'notCompleted') return st !== 'completed';
      return st === c.state;
    }
    case 'questStep': {
      const q = s.quests.active[c.id];
      if (!q) return false;
      return compare(q.step, c.op, c.step);
    }
    case 'daoTam': return compare(s.daoTam[c.axis] ?? 0, c.op, c.value);
    case 'favor': return compare(s.favor[c.faction] ?? 0, c.op, c.value);
    case 'level': return compare(levelOf(s.character.realm, s.character.stage), c.op, c.value);
    case 'item': return countItem(s, c.id) >= c.qty;
    case 'technique': return (s.techniques.learned[c.id] ?? 0) >= c.level;
    case 'spiritRoot':
      if (c.id === 'any') return s.character.spiritRoot !== null;
      if (c.id === 'none') return s.character.spiritRoot === null;
      return s.character.spiritRoot === c.id;
    case 'sect':
      return s.character.sect.status === c.status && s.character.sect.rank >= (c.minRank ?? 0);
    case 'linhThach': return s.character.linhThach >= c.value;
    case 'contribution': return s.character.contribution >= c.value;
    case 'time': return (ctx.isNight ?? false) === (c.value === 'night');
    case 'not': return !evalCondition(c.cond, ctx);
    case 'all': return c.conds.every((x) => evalCondition(x, ctx));
    case 'any': return c.conds.some((x) => evalCondition(x, ctx));
  }
}

export function evalAll(conds: readonly Condition[] | undefined, ctx: ConditionContext): boolean {
  if (!conds || conds.length === 0) return true;
  return conds.every((c) => evalCondition(c, ctx));
}

/** Terse constructors so content files stay readable. */
export const C = {
  class: (id: ClassId | ClassId[]): Condition => ({ type: 'class', id }),
  flag: (key: string, value?: FlagValue): Condition => ({ type: 'flag', key, value }),
  flagCmp: (key: string, op: Cmp, value: number): Condition => ({ type: 'flag', key, op, value }),
  noFlag: (key: string): Condition => ({ type: 'not', cond: { type: 'flag', key } }),
  quest: (id: string, state: QuestState): Condition => ({ type: 'quest', id, state }),
  done: (id: string): Condition => ({ type: 'quest', id, state: 'completed' }),
  notDone: (id: string): Condition => ({ type: 'quest', id, state: 'notCompleted' }),
  active: (id: string): Condition => ({ type: 'quest', id, state: 'active' }),
  fresh: (id: string): Condition => ({ type: 'quest', id, state: 'notStarted' }),
  step: (id: string, op: Cmp, step: number): Condition => ({ type: 'questStep', id, op, step }),
  dao: (axis: DaoTamAxis, op: Cmp, value: number): Condition => ({ type: 'daoTam', axis, op, value }),
  favor: (faction: FactionId, op: Cmp, value: number): Condition => ({ type: 'favor', faction, op, value }),
  level: (op: Cmp, value: number): Condition => ({ type: 'level', op, value }),
  minLevel: (value: number): Condition => ({ type: 'level', op: '>=', value }),
  item: (id: string, qty = 1): Condition => ({ type: 'item', id, qty }),
  tech: (id: string, level = 1): Condition => ({ type: 'technique', id, level }),
  root: (id: SpiritRootId | 'any' | 'none' = 'any'): Condition => ({ type: 'spiritRoot', id }),
  member: (minRank = 0): Condition => ({ type: 'sect', status: 'member', minRank }),
  stones: (value: number): Condition => ({ type: 'linhThach', value }),
  contrib: (value: number): Condition => ({ type: 'contribution', value }),
  night: (): Condition => ({ type: 'time', value: 'night' }),
  day: (): Condition => ({ type: 'time', value: 'day' }),
  not: (cond: Condition): Condition => ({ type: 'not', cond }),
  all: (...conds: Condition[]): Condition => ({ type: 'all', conds }),
  any: (...conds: Condition[]): Condition => ({ type: 'any', conds }),
};
