/**
 * Content schemas. Every piece of game content (items, skills, monsters, quests, dialogue…)
 * is plain data typed by these interfaces; the client interprets it.
 */
import type { Element, FlagValue, IconSpec, Rarity } from '../core/types.js';
import type { Action } from '../logic/actions.js';
import type { Condition } from '../logic/conditions.js';
import type { FactionId } from '../rules/daoTam.js';
import type { StatMods, Stats } from '../rules/stats.js';

/* ───────────────────────────── Items ───────────────────────────── */

export type ItemType =
  | 'weapon' | 'armor' | 'head' | 'boots' | 'accessory' | 'artifact'
  | 'consumable' | 'material' | 'quest' | 'manual';

export type WeaponKind = 'kiem' | 'dao' | 'quyen' | 'phien' | 'truong';

export interface ItemUse {
  /** Fraction of max HP restored. */
  heal?: number;
  /** Fraction of max MP restored. */
  mana?: number;
  tuVi?: number;
  insight?: number;
  cure?: boolean;
  buff?: { status: StatusId; duration: number; power?: number };
  actions?: Action[];
  /** Usable while in combat (pills on quick slots). */
  combat?: boolean;
}

export interface ItemDef {
  id: string;
  name: string;
  type: ItemType;
  rarity: Rarity;
  desc: string;
  icon: IconSpec;
  /** Base value in Linh Thạch. 0 = cannot be sold. */
  price: number;
  stack?: number;
  levelReq?: number;
  stats?: Partial<Stats>;
  pct?: Partial<Stats>;
  weapon?: { kind: WeaponKind; element: Element };
  artifactSkill?: string;
  use?: ItemUse;
  manual?: string;
  /** Robe colours when worn (armor). */
  robe?: [string, string];
}

/* ─────────────────────────── Status effects ─────────────────────────── */

export type StatusId =
  | 'burn' | 'poison' | 'bleed' | 'slow' | 'freeze' | 'stun' | 'root'
  | 'shield' | 'atkUp' | 'defUp' | 'regen' | 'haste' | 'bloodRage'
  | 'heavyInjury' | 'vulnerable' | 'poisonImmune' | 'invuln' | 'reflect';

export interface StatusDef {
  id: StatusId;
  name: string;
  kind: 'dot' | 'cc' | 'buff' | 'debuff';
  color: string;
  desc: string;
  maxStacks: number;
  /** Seconds between ticks for dot/hot. */
  tick?: number;
}

export interface StatusApply {
  id: StatusId;
  chance: number;
  duration: number;
  /** Meaning depends on status: dot = fraction of attacker atk per tick, slow = speed reduction… */
  power?: number;
}

/* ─────────────────────────────── Skills ─────────────────────────────── */

export type SkillBehavior =
  | { kind: 'projectile'; speed: number; range: number; radius: number; count?: number; spread?: number; pierce?: number; explode?: number; knockback?: number; visual: string }
  | { kind: 'melee'; range: number; angle: number; knockback?: number; hits?: number; interval?: number; visual: string }
  | { kind: 'dash'; distance: number; width: number; duration: number; visual: string }
  | { kind: 'aoe'; range: number; radius: number; delay: number; atSelf?: boolean; hits?: number; interval?: number; knockback?: number; visual: string }
  | { kind: 'field'; range: number; radius: number; duration: number; tick: number; atSelf?: boolean; visual: string }
  | { kind: 'chain'; range: number; jumps: number; jumpRange: number; visual: string }
  | { kind: 'summon'; count: number; duration: number; strikeRange: number; strikeInterval: number; visual: string }
  | { kind: 'buff'; duration: number; mods?: StatMods; shield?: number; status?: StatusId; power?: number; selfDamage?: number; visual: string }
  | { kind: 'heal'; amount: number; hot?: number; duration?: number; cleanse?: boolean; visual: string }
  | { kind: 'blink'; distance: number; trailWidth: number; visual: string }
  | { kind: 'leap'; range: number; radius: number; duration: number; visual: string };

export interface SkillDef {
  id: string;
  name: string;
  desc: string;
  element: Element;
  icon: IconSpec;
  /** Linh lực cost. */
  cost: number;
  cooldown: number;
  /** Wind-up (seconds) before the effect fires; the caster is rooted meanwhile. */
  castTime: number;
  scaling: number;
  behavior: SkillBehavior;
  status?: StatusApply;
  lifesteal?: number;
  /** Bonus damage multiplier against monsters carrying any of these tags. */
  bane?: { tags: MonsterTag[]; mul: number };
  ma?: boolean;
}

/* ─────────────────────────── Basic attacks ─────────────────────────── */

export interface BasicHit {
  range: number;
  angle: number;
  scaling: number;
  /** Seconds before the next combo input is accepted. */
  delay: number;
  knockback?: number;
  projectile?: { speed: number; range: number; radius: number; count?: number; spread?: number };
  visual: string;
}

export interface BasicAttackDef {
  kind: WeaponKind;
  name: string;
  combo: BasicHit[];
  /** Combo resets if no attack for this many seconds. */
  reset: number;
}

/* ───────────────────────────── Techniques ───────────────────────────── */

export interface TechniqueDef {
  id: string;
  name: string;
  school: string;
  elements: Element[];
  rarity: Rarity;
  glyph: string;
  color: string;
  desc: string;
  maxLevel: number;
  /** levelReq[i] = minimum player level to reach technique level i+1. */
  levelReq: number[];
  /** insightCost[i] = Điểm Ngộ Đạo needed to reach technique level i+1 (index 0 = learning). */
  insightCost: number[];
  /** Flat stats granted per technique level. */
  passive: Partial<Stats>;
  skills: { id: string; at: number }[];
  /** Cultivation speed multiplier when set as main technique (chủ tu). */
  cultivationMul: number;
  /** Ma công — adds Ma Khí, frowned upon by Chính đạo. */
  ma?: boolean;
  onLearn?: Action[];
  source: string;
}

/* ───────────────────────────── Monsters ───────────────────────────── */

export type MonsterBody =
  | 'wolf' | 'fox' | 'boar' | 'snake' | 'wasp' | 'bat' | 'treant'
  | 'ghost' | 'puppet' | 'swordSpirit' | 'golem' | 'wisp' | 'humanoid';

export type HairStyle = 'bun' | 'long' | 'tail' | 'bald' | 'twin' | 'crown' | 'short' | 'granny' | 'hood';
export type HatStyle = 'none' | 'straw' | 'scholar' | 'veil' | 'headband';
export type Build = 'normal' | 'slim' | 'stout' | 'big' | 'old' | 'child';
export type HeldItem = WeaponKind | 'cung' | 'giao' | 'none' | 'hoe' | 'book';

export interface HumanoidLook {
  gender: 'nam' | 'nu';
  theme?: 'maTu';
  skin?: string;
  eye?: string;
  hair: string;
  hairStyle: HairStyle;
  robe: string;
  robe2: string;
  sash?: string;
  build?: Build;
  held?: HeldItem;
  beard?: boolean;
  mask?: boolean;
  hat?: HatStyle;
}

export interface MonsterVisual {
  body: MonsterBody;
  scale: number;
  color: string;
  color2: string;
  eye?: string;
  glow?: string;
  alpha?: number;
  look?: HumanoidLook;
}

export type MonsterTag = 'yeu' | 'nhan' | 'quy' | 'khoiLoi' | 'ma' | 'boss' | 'elite' | 'innocent';

export type MonsterAttackKind = 'melee' | 'lunge' | 'charge' | 'projectile' | 'aoe' | 'nova' | 'line' | 'explode' | 'summon';

export interface MonsterAttackDef {
  id: string;
  kind: MonsterAttackKind;
  /** Max distance to target for the attack to be chosen. */
  range: number;
  cooldown: number;
  windup: number;
  scaling: number;
  radius?: number;
  angle?: number;
  width?: number;
  speed?: number;
  count?: number;
  spread?: number;
  distance?: number;
  status?: StatusApply;
  summon?: { id: string; count: number };
  visual?: string;
}

export type MonsterAI = 'melee' | 'ranged' | 'flyer' | 'tank' | 'exploder' | 'passive' | 'boss';

export interface BossPhase {
  /** Phase starts when HP ratio drops to or below this value. */
  at: number;
  name?: string;
  patterns: string[];
  speedMul?: number;
  line?: string;
}

export interface MonsterDef {
  id: string;
  name: string;
  level: number;
  element: Element;
  desc: string;
  ai: MonsterAI;
  hpMul: number;
  atkMul: number;
  defMul: number;
  /** Tiles per second. */
  speed: number;
  radius: number;
  aggro: number;
  leash: number;
  attacks: MonsterAttackDef[];
  visual: MonsterVisual;
  drops: { id: string; chance: number; min?: number; max?: number }[];
  stones?: [number, number];
  tags?: MonsterTag[];
  onKill?: Action[];
  boss?: { title: string; phases: BossPhase[]; arena: number; intro?: string };
  /** 0..1 resistance to stagger and knockback. */
  poise?: number;
  /** Duel / sparring: the fight ends at 10% HP instead of death. */
  nonLethal?: boolean;
}

/* ─────────────────────────────── NPCs ─────────────────────────────── */

export interface NpcSpawn {
  zone: string;
  x: number;
  y: number;
  when?: Condition[];
  face?: 'left' | 'right';
}

export interface NpcDef {
  id: string;
  name: string;
  title?: string;
  look?: HumanoidLook;
  creature?: MonsterVisual;
  spawns: NpcSpawn[];
  /** First entry whose conditions pass is used. Quest dialogues take priority automatically. */
  talk: { dialogue: string; when?: Condition[] }[];
  faction?: FactionId;
  wander?: number;
  barks?: string[];
}

/* ───────────────────────────── Dialogue ───────────────────────────── */

export type ChoiceTag = 'chinh' | 'hac' | 'sat' | 'yeu' | 'ma' | 'info' | 'trade';

export interface DialogueChoice {
  t: string;
  go?: string;
  a?: Action[];
  if?: Condition[];
  tag?: ChoiceTag;
  /** Show greyed out (instead of hidden) when conditions fail. */
  locked?: string;
}

export interface DialogueNode {
  id?: string;
  /** Speaker: npc id, 'p' (player), 'n' (narrator), or '#Literal Name'. Defaults to the dialogue's npc. */
  s?: string;
  t: string;
  c?: DialogueChoice[];
  /** Jump target after this node; 'end' closes the dialogue. Default: next node in the list. */
  go?: string;
  a?: Action[];
  if?: Condition[];
}

export interface DialogueDef {
  id: string;
  npc?: string;
  nodes: DialogueNode[];
}

/* ────────────────────────────── Quests ────────────────────────────── */

export type ObjectiveDef =
  | { type: 'kill'; target: string | string[]; count: number; label?: string }
  | { type: 'collect'; item: string; count: number }
  | { type: 'deliver'; item: string; count: number; npc: string; dialogue: string }
  | { type: 'talk'; npc: string; dialogue: string }
  | { type: 'reach'; zone: string; x?: number; y?: number; r?: number }
  | { type: 'interact'; target: string; count?: number }
  | { type: 'flag'; key: string; value?: FlagValue }
  | { type: 'level'; value: number };

export interface QuestStep {
  text: string;
  obj: ObjectiveDef[];
  onDone?: Action[];
  /** Minimap / compass hint. */
  hint?: { zone: string; x: number; y: number };
}

export interface QuestDef {
  id: string;
  name: string;
  kind: 'main' | 'side' | 'sect';
  chapter: number;
  desc: string;
  giver?: string;
  offer?: string;
  req?: Condition[];
  steps: QuestStep[];
  rewards: Action[];
  next?: string;
}

/* ─────────────────────────────── Shops ─────────────────────────────── */

export interface ShopDef {
  id: string;
  name: string;
  currency: 'linhThach' | 'contribution';
  faction?: FactionId;
  /** Accepts selling items. */
  buys: boolean;
  items: { id: string; price?: number; req?: Condition[]; lockedText?: string }[];
}

/* ─────────────────────────────── Codex ─────────────────────────────── */

export type CodexCategory = 'thienDia' | 'sinhLinh' | 'congPhap' | 'biCanh' | 'coVat' | 'nhanVat';

export interface CodexEntry {
  id: string;
  cat: CodexCategory;
  title: string;
  text: string;
}
