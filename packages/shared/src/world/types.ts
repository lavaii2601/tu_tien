import type { Vec2 } from '../core/types.js';
import type { Action } from '../logic/actions.js';
import type { Condition } from '../logic/conditions.js';

/** Ground tile ids (Uint8 in ZoneData.ground). */
export const GROUND = {
  grass: 0, grassDark: 1, grassFlower: 2, dirt: 3, path: 4, plaza: 5, wood: 6, water: 7,
  shallow: 8, sand: 9, rock: 10, swamp: 11, farm: 12, moss: 13, ancient: 14, cloud: 15,
  darkSoil: 16, bloodStone: 17, brick: 18, forest: 19, abyss: 20,
} as const;

export type GroundName = keyof typeof GROUND;

export interface GroundInfo {
  name: GroundName;
  blocked: boolean;
  /** Movement multiplier (1 = normal). */
  speed: number;
}

export const GROUND_INFO: GroundInfo[] = [
  { name: 'grass', blocked: false, speed: 1 },
  { name: 'grassDark', blocked: false, speed: 1 },
  { name: 'grassFlower', blocked: false, speed: 1 },
  { name: 'dirt', blocked: false, speed: 1 },
  { name: 'path', blocked: false, speed: 1.05 },
  { name: 'plaza', blocked: false, speed: 1.05 },
  { name: 'wood', blocked: false, speed: 1.05 },
  { name: 'water', blocked: true, speed: 0 },
  { name: 'shallow', blocked: false, speed: 0.65 },
  { name: 'sand', blocked: false, speed: 0.95 },
  { name: 'rock', blocked: false, speed: 1 },
  { name: 'swamp', blocked: false, speed: 0.7 },
  { name: 'farm', blocked: false, speed: 0.85 },
  { name: 'moss', blocked: false, speed: 1 },
  { name: 'ancient', blocked: false, speed: 1.05 },
  { name: 'cloud', blocked: true, speed: 0 },
  { name: 'darkSoil', blocked: false, speed: 1 },
  { name: 'bloodStone', blocked: false, speed: 1 },
  { name: 'brick', blocked: false, speed: 1.05 },
  { name: 'forest', blocked: false, speed: 0.95 },
  { name: 'abyss', blocked: true, speed: 0 },
];

export type PropKind =
  | 'pine' | 'darkPine' | 'willow' | 'bamboo' | 'peach' | 'maple' | 'banyan' | 'deadTree'
  | 'bush' | 'tallGrass' | 'flowers' | 'reeds' | 'mushroom' | 'lotus'
  | 'rock' | 'rockBig' | 'boulder' | 'crystal' | 'stalagmite'
  | 'house' | 'houseTile' | 'well' | 'haystack' | 'fence' | 'fenceY' | 'lantern' | 'lanternPole'
  | 'shrine' | 'stall' | 'barrel' | 'crates' | 'signpost' | 'grave' | 'anvil' | 'cart'
  | 'hall' | 'pagoda' | 'gate' | 'pavilion' | 'swordStatue' | 'incense'
  | 'tent' | 'palisade' | 'palisadeY' | 'watchtower' | 'campfire' | 'banner'
  | 'cityWall' | 'cityWallY' | 'shop' | 'inn' | 'tower'
  | 'ruinPillar' | 'brokenSword' | 'stele' | 'formationPillar' | 'altar' | 'bones' | 'arch'
  | 'bloodPillar' | 'brazier' | 'herbNode' | 'oreNode' | 'chest' | 'crate' | 'catSpot';

export interface PropPlacement {
  kind: PropKind;
  x: number;
  y: number;
  flip?: boolean;
  scale?: number;
  variant?: number;
}

export interface PortalDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  to: string;
  spawn: string;
  label: string;
  when?: Condition[];
  locked?: string;
}

export interface SpawnGroup {
  id: string;
  monster: string;
  x: number;
  y: number;
  r: number;
  count: number;
  /** Seconds before a dead member respawns (0 = never). */
  respawn: number;
  level?: number;
  when?: Condition[];
  /** Only spawns at night. */
  night?: boolean;
}

export type InteractKind = 'herb' | 'ore' | 'chest' | 'stele' | 'altar' | 'pillar' | 'object' | 'door' | 'crate' | 'board';

export interface InteractableDef {
  id: string;
  kind: InteractKind;
  x: number;
  y: number;
  label: string;
  visual: PropKind;
  /** Present only while these hold. */
  when?: Condition[];
  /** Must hold to use; otherwise failText is shown. */
  requires?: Condition[];
  failText?: string;
  /** One-shot: sets flag `int.<id>` when used, then disappears. */
  once?: boolean;
  /** Harvest nodes come back after this many seconds of play time. */
  respawn?: number;
  item?: { id: string; qty: number };
  actions?: Action[];
  dialogue?: string;
  /** Blocks movement while present (doors/barriers): its own tile, or the given tile rect [x0,y0,x1,y1). */
  block?: boolean;
  blockRect?: [number, number, number, number];
  /** Seconds the player channels before it completes (gathering). */
  channel?: number;
}

export interface TriggerDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  when?: Condition[];
  once?: boolean;
  actions: Action[];
}

export interface QiSpot {
  x: number;
  y: number;
  r: number;
  mul: number;
  label: string;
}

export type AmbientParticle = 'qi' | 'leaves' | 'petals' | 'fireflies' | 'embers' | 'mist' | 'spores' | 'ash' | 'motes';

export interface ZoneAmbient {
  /** Multiplicative tint applied to the scene (0xRRGGBB). */
  tint?: number;
  particles: AmbientParticle[];
  /** Fixed darkness 0..1 regardless of time of day (dungeons). */
  darkness?: number;
  /** Follows the day/night cycle. */
  dayNight: boolean;
  fog?: number;
  bgColor: number;
}

export interface ZoneData {
  id: string;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  ground: Uint8Array;
  blocked: Uint8Array;
  props: PropPlacement[];
  portals: PortalDef[];
  spawns: SpawnGroup[];
  interactables: InteractableDef[];
  triggers: TriggerDef[];
  points: Record<string, Vec2>;
  qiSpots: QiSpot[];
  ambient: ZoneAmbient;
  /** Base qi density multiplier for meditation. */
  qiDensity: number;
  /** No hostile spawns, faster regen. */
  safe: boolean;
}

export interface ZoneDef {
  id: string;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  build: (b: import('./builder.js').ZoneBuilder) => void;
  ambient: ZoneAmbient;
  qiDensity: number;
  safe: boolean;
}
