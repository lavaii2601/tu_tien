import type {
  DaoTamAxis, FactionId, NotifyKind, PartyInvite, PartyView, PresenceState,
} from '@tmvd/shared';

export interface TutorialPayload {
  id: string;
  title: string;
  body: string;
  tips: string[];
  classNote?: string;
}

/** Every cross-module event in the client. Payload types are the module contracts. */
export interface GameEvents {
  'inventory:changed': { id?: string };
  'item:gained': { id: string; qty: number };
  'equipment:changed': Record<string, never>;
  'stats:changed': Record<string, never>;
  'currency:changed': Record<string, never>;
  'tuvi:changed': { amount: number };
  'realm:changed': { level: number; major: boolean };
  'technique:learned': { id: string };
  'skills:changed': Record<string, never>;
  'appearance:changed': Record<string, never>;
  'daotam:changed': { axis: DaoTamAxis; delta: number; value: number };
  'favor:changed': { faction: FactionId; delta: number; value: number };
  'flag:changed': { key: string };
  'codex:unlocked': { id: string; title: string };
  'quest:started': { id: string };
  'quest:updated': { id: string };
  'quest:completed': { id: string };
  'quest:guided': { id: string; zone: string; x: number; y: number };
  'monster:killed': { defId: string; zone: string; boss: boolean };
  'interacted': { id: string };
  'npc:talked': { npcId: string };
  'dialogue:ended': { dialogueId: string; npcId?: string };
  'zone:entered': { zone: string };
  'presence:connected': { online: boolean };
  'presence:snapshot': { players: PresenceState[] };
  'presence:upsert': { player: PresenceState };
  'presence:left': { peerId: string };
  'party:invite': PartyInvite;
  'party:updated': { party: PartyView | null };
  'toast': { text: string; kind: NotifyKind };
  'meditate:changed': { active: boolean };
  'boss:start': { id: string; name: string; title: string };
  'boss:update': { ratio: number; phase?: string };
  'boss:end': { id: string; victory: boolean };
  'player:died': Record<string, never>;
  'item:used': { id: string };
  'ui:open': { panel: string };
  'ui:dialogue': { id: string; npcId?: string };
  'ui:shop': { id: string };
  'ui:spiritRoot': Record<string, never>;
  'ui:cinematic': { lines: CinematicLine[]; onDone?: () => void; skippable?: boolean };
  'ui:zoneTitle': { name: string; subtitle: string };
  'ui:hint': { text: string | null };
  'ui:tribulation': { open: boolean; text?: string };
  'ui:tutorial': TutorialPayload;
  'save:done': { ok: boolean; where: 'local' | 'cloud'; message?: string };
}

export interface CinematicLine {
  text: string;
  style?: 'narration' | 'inscription' | 'title' | 'subtitle';
  hold?: number;
}
