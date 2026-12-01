import type { FlagValue } from '../core/types.js';
import type { DaoTamAxis, FactionId } from '../rules/daoTam.js';
import type { RealmId } from '../rules/realms.js';
import type { SectStatus } from '../save/schema.js';
import type { Condition } from './conditions.js';

/**
 * Hành động data-driven: phần thưởng nhiệm vụ, lựa chọn hội thoại, sự kiện bản đồ…
 * Client đăng ký handler cho từng loại (mỗi module tự đăng ký phần của mình),
 * nên thêm loại hành động mới không cần sửa các module khác.
 */
export type NotifyKind = 'info' | 'good' | 'bad' | 'quest' | 'loot' | 'realm' | 'dao';

export type Action =
  | { type: 'giveItem'; id: string; qty: number }
  | { type: 'takeItem'; id: string; qty: number }
  | { type: 'linhThach'; amount: number }
  | { type: 'contribution'; amount: number }
  | { type: 'tuVi'; amount: number }
  | { type: 'insight'; amount: number }
  | { type: 'daoTam'; axis: DaoTamAxis; delta: number }
  | { type: 'favor'; faction: FactionId; delta: number }
  | { type: 'setFlag'; key: string; value: FlagValue }
  | { type: 'addFlag'; key: string; delta: number }
  | { type: 'startQuest'; id: string }
  | { type: 'completeQuest'; id: string }
  | { type: 'failQuest'; id: string }
  | { type: 'learnTechnique'; id: string }
  | { type: 'codex'; id: string }
  | { type: 'setRealm'; realm: RealmId; stage: number }
  | { type: 'sect'; id: string | null; status: SectStatus; rank?: number }
  | { type: 'heal' }
  | { type: 'teleport'; zone: string; spawn: string }
  | { type: 'notify'; text: string; kind: NotifyKind }
  | { type: 'openShop'; id: string }
  | { type: 'event'; id: string; arg?: string }
  | { type: 'dialogue'; id: string }
  | { type: 'setTime'; hour: number }
  | { type: 'setRespawn'; zone: string; spawn: string }
  | { type: 'if'; cond: Condition[]; then: Action[]; else?: Action[] };

export const A = {
  item: (id: string, qty = 1): Action => ({ type: 'giveItem', id, qty }),
  take: (id: string, qty = 1): Action => ({ type: 'takeItem', id, qty }),
  stones: (amount: number): Action => ({ type: 'linhThach', amount }),
  contrib: (amount: number): Action => ({ type: 'contribution', amount }),
  tuVi: (amount: number): Action => ({ type: 'tuVi', amount }),
  insight: (amount = 1): Action => ({ type: 'insight', amount }),
  dao: (axis: DaoTamAxis, delta: number): Action => ({ type: 'daoTam', axis, delta }),
  favor: (faction: FactionId, delta: number): Action => ({ type: 'favor', faction, delta }),
  flag: (key: string, value: FlagValue = true): Action => ({ type: 'setFlag', key, value }),
  addFlag: (key: string, delta = 1): Action => ({ type: 'addFlag', key, delta }),
  start: (id: string): Action => ({ type: 'startQuest', id }),
  complete: (id: string): Action => ({ type: 'completeQuest', id }),
  fail: (id: string): Action => ({ type: 'failQuest', id }),
  learn: (id: string): Action => ({ type: 'learnTechnique', id }),
  codex: (id: string): Action => ({ type: 'codex', id }),
  realm: (realm: RealmId, stage: number): Action => ({ type: 'setRealm', realm, stage }),
  sect: (id: string | null, status: SectStatus, rank?: number): Action => ({ type: 'sect', id, status, rank }),
  heal: (): Action => ({ type: 'heal' }),
  tp: (zone: string, spawn: string): Action => ({ type: 'teleport', zone, spawn }),
  say: (text: string, kind: NotifyKind = 'info'): Action => ({ type: 'notify', text, kind }),
  shop: (id: string): Action => ({ type: 'openShop', id }),
  event: (id: string, arg?: string): Action => ({ type: 'event', id, arg }),
  talk: (id: string): Action => ({ type: 'dialogue', id }),
  time: (hour: number): Action => ({ type: 'setTime', hour }),
  respawn: (zone: string, spawn: string): Action => ({ type: 'setRespawn', zone, spawn }),
  when: (cond: Condition[], then: Action[], otherwise?: Action[]): Action => ({ type: 'if', cond, then, else: otherwise }),
};
