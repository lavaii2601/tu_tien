import type { HumanoidLook } from '../data/types.js';
import type { ClassAppearanceId, ClassId } from '../save/schema.js';

export type PresenceMotion = 'idle' | 'move' | 'attack' | 'cast' | 'dodge' | 'meditate';

/** Public, non-sensitive character data sent to other players in the same zone. */
export interface PresenceProfile {
  characterId: string;
  name: string;
  classId?: ClassId;
  classAppearance?: ClassAppearanceId;
  lookMode?: 'class' | 'custom';
  look: HumanoidLook;
  level: number;
}

export interface PresenceState extends PresenceProfile {
  peerId: string;
  zone: string;
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  motion: PresenceMotion;
}

export interface PresenceJoin extends Omit<PresenceState, 'peerId' | 'name' | 'classId' | 'level'> {}

export interface PresenceMove {
  zone: string;
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  motion: PresenceMotion;
}

export interface PartyMember {
  peerId: string;
  characterId: string;
  name: string;
  classId?: ClassId;
  level: number;
  zone: string;
}

export interface PartyView {
  id: string;
  leaderId: string;
  members: PartyMember[];
}

export interface PartyInvite {
  fromPeerId: string;
  fromName: string;
  fromClassId?: ClassId;
  expiresAt: number;
}

export interface RealtimeAck {
  ok: boolean;
  message?: string;
}

export interface RealtimeServerEvents {
  'presence:snapshot': (players: PresenceState[]) => void;
  'presence:upsert': (player: PresenceState) => void;
  'presence:left': (peerId: string) => void;
  'party:invite': (invite: PartyInvite) => void;
  'party:update': (party: PartyView | null) => void;
  'realtime:error': (message: string) => void;
}

export interface RealtimeClientEvents {
  'presence:join': (payload: PresenceJoin, ack: (result: RealtimeAck) => void) => void;
  'presence:move': (payload: PresenceMove) => void;
  'party:invite': (payload: { targetPeerId: string }, ack: (result: RealtimeAck) => void) => void;
  'party:accept': (payload: { fromPeerId: string }, ack: (result: RealtimeAck) => void) => void;
  'party:decline': (payload: { fromPeerId: string }) => void;
  'party:leave': (ack: (result: RealtimeAck) => void) => void;
}
