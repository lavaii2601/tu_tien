import {
  NPCS, evalAll, getZone,
  type ClassAppearanceId, type DollData, type Condition, type ConditionContext, type FlagValue, type HumanoidLook, type ItemDef, type NotifyKind, type SaveData,
} from '@tmvd/shared';

export const HAIR_COLORS = ['#161212', '#34251f', '#594139', '#5a5561', '#4d5278', '#7775a5', '#d9d4db', '#e6d7c5', '#d4a65d', '#7e3e37', '#b17888', '#eee8dc'];
export const SKIN_TONES = ['#f4ddcf', '#efd0bd', '#e8bea8', '#dca88f', '#c98f72', '#a96f54'];
export const EYE_COLORS = ['#5b3a2e', '#8b5d2e', '#5e7651', '#617ca8', '#765a98', '#9b4b57'];
export const MA_TU_ROBE: readonly [string, string] = ['#241a25', '#7a232d'];
export const CUSTOM_HAIR_STYLES = [
  { id: 'long', label: 'Tóc dài' },
  { id: 'crown', label: 'Quan phát' },
  { id: 'bun', label: 'Búi cao' },
  { id: 'tail', label: 'Đuôi ngựa' },
  { id: 'twin', label: 'Song hoàn' },
  { id: 'short', label: 'Tóc ngắn' },
] as const;
export type CustomHairStyle = (typeof CUSTOM_HAIR_STYLES)[number]['id'];

/** Drawn player look — shared by the game and the character-creation preview. */
export function buildPlayerLook(
  gender: 'nam' | 'nu', hairColor: number, [robe, robe2]: readonly [string, string] | string[], weaponKind: string,
  hairStyle: CustomHairStyle = gender === 'nam' ? 'crown' : 'long', skinTone = 2, eyeColor = 0, theme?: 'maTu',
): HumanoidLook {
  return {
    gender,
    theme,
    skin: SKIN_TONES[skinTone] ?? SKIN_TONES[2]!,
    eye: EYE_COLORS[eyeColor] ?? EYE_COLORS[0]!,
    hair: HAIR_COLORS[hairColor] ?? HAIR_COLORS[0]!,
    hairStyle,
    robe: robe!, robe2: robe2!, sash: robe2!,
    held: (weaponKind === 'quyen' ? 'none' : weaponKind) as HumanoidLook['held'],
    build: 'normal',
  };
}
import { EventBus } from '../core/EventBus';
import type { GameEvents } from '../core/events';
import { StatSystem } from '../modules/character/StatSystem';
import { CodexSystem } from '../modules/codex/CodexSystem';
import { CultivationSystem } from '../modules/cultivation/CultivationSystem';
import { DaoTamSystem } from '../modules/daotam/DaoTamSystem';
import { DialogueSystem } from '../modules/dialogue/DialogueSystem';
import { EquipmentSystem } from '../modules/equipment/EquipmentSystem';
import { InventorySystem } from '../modules/inventory/InventorySystem';
import { QuestSystem } from '../modules/quest/QuestSystem';
import { RealtimeClient } from '../modules/realtime/RealtimeClient';
import type { SaveService } from '../modules/save/SaveService';
import { ShopSystem } from '../modules/shop/ShopSystem';
import { SkillSystem } from '../modules/skill/SkillSystem';
import { TutorialSystem } from '../modules/tutorial/TutorialSystem';
import { ActionRunner } from './ActionRunner';

/**
 * Composition root of one play session. Owns the SaveData and every rules module.
 * Contains no rendering code: the Phaser world and DOM UI both consume it through the event bus.
 */
export class GameSession {
  readonly bus = new EventBus<GameEvents>();
  readonly actions = new ActionRunner();
  readonly stats: StatSystem;
  readonly inventory: InventorySystem;
  readonly equipment: EquipmentSystem;
  readonly daoTam: DaoTamSystem;
  readonly codex: CodexSystem;
  readonly quests: QuestSystem;
  readonly dialogue: DialogueSystem;
  readonly cultivation: CultivationSystem;
  readonly skills: SkillSystem;
  readonly shops: ShopSystem;
  readonly realtime: RealtimeClient;
  readonly tutorials: TutorialSystem;

  /** Runtime context maintained by the world. */
  isNight = false;
  inCombat = false;
  cloud: { id: string; version: number } | null = null;
  private autosaveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(public state: SaveData, readonly saves: SaveService, public slot: string) {
    this.stats = new StatSystem(this);
    this.inventory = new InventorySystem(this);
    this.equipment = new EquipmentSystem(this);
    this.daoTam = new DaoTamSystem(this);
    this.codex = new CodexSystem(this);
    this.skills = new SkillSystem(this);
    this.cultivation = new CultivationSystem(this);
    this.quests = new QuestSystem(this);
    this.dialogue = new DialogueSystem(this);
    this.shops = new ShopSystem(this);
    this.realtime = new RealtimeClient(this);
    this.tutorials = new TutorialSystem(this);
    this.registerCoreActions();
    const link = saves.cloudLink(slot);
    if (link) this.cloud = { id: link, version: -1 };
  }

  ctx(): ConditionContext {
    return { save: this.state, isNight: this.isNight };
  }

  check(conds?: readonly Condition[]): boolean {
    return evalAll(conds, this.ctx());
  }

  toast(text: string, kind: NotifyKind = 'info'): void {
    this.bus.emit('toast', { text, kind });
  }

  setFlag(key: string, value: FlagValue = true): void {
    if (this.state.flags[key] === value) return;
    this.state.flags[key] = value;
    this.bus.emit('flag:changed', { key });
  }

  addInsight(n: number): void {
    if (!n) return;
    this.state.character.insight += n;
    this.toast(`Điểm Ngộ Đạo +${n}`, 'realm');
    this.bus.emit('skills:changed', {});
  }

  addStones(n: number): void {
    const c = this.state.character;
    c.linhThach = Math.max(0, c.linhThach + n);
    if (n > 0) this.toast(`Linh thạch +${n}`, 'loot');
    this.bus.emit('currency:changed', {});
  }

  npcName(id: string): string {
    return NPCS[id]?.name ?? id;
  }

  /** The player's current humanoid look (gender, hair, equipped robe & weapon). */
  playerLook(): HumanoidLook {
    const c = this.state.character;
    const robe = c.classId === 'maTu' && !this.state.equipment.armor ? MA_TU_ROBE : this.equipment.robeColors();
    return buildPlayerLook(
      c.gender, c.hairColor, robe, this.equipment.weaponKind(),
      c.hairStyle, c.skinTone, c.eyeColor, c.classId === 'maTu' ? 'maTu' : undefined,
    );
  }

  /** Class illustration (id) or "follow main technique" (undefined). Leaves the custom look. */
  setClassAppearance(id?: ClassAppearanceId): void {
    const character = this.state.character;
    if (character.classAppearance === id && character.look !== 'custom') return;
    if (id) character.classAppearance = id;
    else delete character.classAppearance;
    character.look = 'class';
    this.bus.emit('appearance:changed', {});
    this.requestAutosave();
  }

  /** Switch to the drawn look with the selected face and hair details. */
  setCustomLook(gender: 'nam' | 'nu', hairColor: number, hairStyle: CustomHairStyle, skinTone: number, eyeColor: number): void {
    const character = this.state.character;
    if (character.look === 'custom' && character.gender === gender && character.hairColor === hairColor
      && character.hairStyle === hairStyle && character.skinTone === skinTone && character.eyeColor === eyeColor) return;
    character.look = 'custom';
    character.gender = gender;
    character.hairColor = hairColor;
    character.hairStyle = hairStyle;
    character.skinTone = skinTone;
    character.eyeColor = eyeColor;
    this.bus.emit('appearance:changed', {});
    this.requestAutosave();
  }

  /** Ma Tu custom look: the hand-painted paper doll (and how NPCs address the player). */
  setDoll(doll: DollData, gender: 'nam' | 'nu'): void {
    const character = this.state.character;
    if (character.look === 'custom' && character.gender === gender && JSON.stringify(character.doll) === JSON.stringify(doll)) return;
    character.look = 'custom';
    character.gender = gender;
    character.doll = { ...doll };
    this.bus.emit('appearance:changed', {});
    this.requestAutosave();
  }

  canUseItem(def: ItemDef): boolean {
    if (this.inCombat && !def.use?.combat) {
      this.toast('Không thể luyện hóa khi đang chiến đấu.', 'bad');
      return false;
    }
    if (def.use?.tuVi && this.cultivation.full) {
      this.toast('Tu vi đã đầy — hãy đột phá trước.', 'bad');
      return false;
    }
    return true;
  }

  private registerCoreActions(): void {
    const a = this.actions;
    a.register('giveItem', (x) => this.inventory.add(x.id, x.qty));
    a.register('takeItem', (x) => this.inventory.remove(x.id, Math.min(x.qty, this.inventory.count(x.id))));
    a.register('linhThach', (x) => this.addStones(x.amount));
    a.register('contribution', (x) => {
      const c = this.state.character;
      c.contribution = Math.max(0, c.contribution + x.amount);
      if (x.amount > 0) {
        c.contributionTotal += x.amount;
        this.toast(`Cống hiến +${x.amount}`, 'loot');
      }
      this.bus.emit('currency:changed', {});
    });
    a.register('tuVi', (x) => this.cultivation.addTuVi(x.amount, true));
    a.register('insight', (x) => this.addInsight(x.amount));
    a.register('daoTam', (x) => this.daoTam.change(x.axis, x.delta));
    a.register('favor', (x) => this.daoTam.changeFavor(x.faction, x.delta));
    a.register('setFlag', (x) => this.setFlag(x.key, x.value));
    a.register('addFlag', (x) => {
      const v = this.state.flags[x.key];
      this.setFlag(x.key, (typeof v === 'number' ? v : 0) + x.delta);
    });
    a.register('startQuest', (x) => this.quests.start(x.id));
    a.register('completeQuest', (x) => this.quests.complete(x.id));
    a.register('failQuest', (x) => this.quests.fail(x.id));
    a.register('learnTechnique', (x) => this.skills.learn(x.id));
    a.register('codex', (x) => this.codex.unlock(x.id));
    a.register('setRealm', (x) => this.cultivation.setRealm(x.realm, x.stage));
    a.register('sect', (x) => {
      const prev = this.state.character.sect;
      this.state.character.sect = { id: x.id, status: x.status, rank: x.rank ?? prev.rank };
      const ranks = ['Ngoại Môn', 'Nội Môn', 'Chân Truyền', 'Trưởng Lão', 'Tông Chủ'];
      if (x.status === 'member') this.toast(`Thân phận: ${ranks[this.state.character.sect.rank]} đệ tử Thanh Vân`, 'realm');
      this.stats.invalidate();
    });
    a.register('notify', (x) => this.toast(x.text, x.kind));
    a.register('setRespawn', (x) => {
      const p = getZone(x.zone).points[x.spawn];
      if (p) this.state.character.respawn = { zone: x.zone, x: p.x, y: p.y };
    });
    a.register('setTime', (x) => {
      this.state.world.time = x.hour % 24;
    });
    a.register('if', (x) => this.actions.run(evalAll(x.cond, this.ctx()) ? x.then : x.else));
    a.register('dialogue', (x) => this.dialogue.switchTo(x.id));
    a.register('openShop', (x) => this.bus.emit('ui:shop', { id: x.id }));
  }

  tick(dt: number): void {
    this.state.meta.playTime += dt;
    this.skills.tick(dt);
  }

  requestAutosave(): void {
    if (this.autosaveTimer) clearTimeout(this.autosaveTimer);
    this.autosaveTimer = setTimeout(() => {
      this.autosaveTimer = null;
      void this.saveNow(true);
    }, 1200);
  }

  private saveChain: Promise<void> = Promise.resolve();

  /**
   * Writes the local slot, then (if linked to an account) pushes to the cloud.
   * Saves are serialized so an autosave racing a manual save can't create two cloud characters
   * or trip the server's version check against itself.
   */
  saveNow(quiet = false): Promise<void> {
    this.saveChain = this.saveChain.then(() => this.doSave(quiet));
    return this.saveChain;
  }

  private async doSave(quiet: boolean): Promise<void> {
    this.state.meta.updatedAt = Date.now();
    try {
      this.saves.saveLocal(this.slot, this.state);
      if (!quiet) this.bus.emit('save:done', { ok: true, where: 'local' });
    } catch (err) {
      this.bus.emit('save:done', { ok: false, where: 'local', message: String(err) });
    }
    const api = this.saves.api;
    if (!api.loggedIn) return;
    try {
      if (this.cloud && this.cloud.version >= 0) {
        const r = await api.saveCharacter(this.cloud.id, this.state, this.cloud.version);
        this.cloud.version = r.version;
      } else if (this.cloud) {
        const cur = await api.getCharacter(this.cloud.id);
        const r = await api.saveCharacter(this.cloud.id, this.state, cur.version);
        this.cloud = { id: r.id, version: r.version };
      } else {
        const r = await api.createCharacter(this.state);
        this.cloud = { id: r.id, version: r.version };
        this.saves.setCloudLink(this.slot, r.id);
      }
      if (!quiet) this.bus.emit('save:done', { ok: true, where: 'cloud' });
    } catch (err) {
      this.bus.emit('save:done', { ok: false, where: 'cloud', message: err instanceof Error ? err.message : String(err) });
    }
  }
}
