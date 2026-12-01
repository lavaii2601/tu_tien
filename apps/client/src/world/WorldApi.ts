import type { SpiritRootId, StatusId } from '@tmvd/shared';
import type { GameSession } from '../session/GameSession';

export interface PlayerVitals {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  shield: number;
  dodge: number;
  dodgeMax: number;
  dodgeProgress: number;
  potionCd: number;
  statuses: { id: StatusId; left: number; duration: number; stacks: number }[];
  meditating: boolean;
  channel: number | null;
}

export interface MinimapData {
  zoneId: string;
  width: number;
  height: number;
  ground: Uint8Array;
  blocked: Uint8Array;
  px: number;
  py: number;
  monsters: { x: number; y: number; boss: boolean }[];
  npcs: { x: number; y: number; marker: string | null }[];
  portals: { x: number; y: number; w: number; h: number; label: string }[];
  players: { x: number; y: number; party: boolean }[];
  guide: { x: number; y: number; final: boolean } | null;
}

/** What the DOM UI may ask of the running world. Keeps UI code independent of Phaser. */
export interface WorldApi {
  readonly session: GameSession;
  vitals(): PlayerVitals;
  minimap(): MinimapData;
  breakthrough(): void;
  respawn(): void;
  setUiBlocking(on: boolean): void;
  chooseSpiritRoot(id: SpiritRootId): void;
  saveGame(): Promise<void>;
  quitToTitle(): void;
  timeLabel(): string;
}
