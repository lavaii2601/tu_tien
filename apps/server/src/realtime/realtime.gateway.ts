import { randomUUID } from 'node:crypto';
import { Inject } from '@nestjs/common';
import {
  ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect,
  SubscribeMessage, WebSocketGateway, WebSocketServer,
} from '@nestjs/websockets';
import {
  CLASS_APPEARANCE_IDS, CLASS_IDS, ZONE_DEFS, levelOf,
  type HumanoidLook,
  type PartyInvite, type PartyMember, type PartyView,
  type PresenceJoin, type PresenceMove, type PresenceState,
  type RealtimeAck, type RealtimeClientEvents, type RealtimeServerEvents,
} from '@tmvd/shared';
import type { Namespace, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service.js';
import { config } from '../config.js';
import { STORAGE, type Storage } from '../storage/storage.types.js';

type ClientSocket = Socket<RealtimeClientEvents, RealtimeServerEvents, object, { accountId?: string }>;

interface PartyState {
  id: string;
  leaderId: string;
  memberIds: Set<string>;
}

const roomOf = (zone: string) => `zone:${zone}`;
const isZone = (zone: unknown): zone is string =>
  typeof zone === 'string' && Object.prototype.hasOwnProperty.call(ZONE_DEFS, zone);
const cleanZone = (zone: unknown, fallback = 'thanhHa') => isZone(zone) ? zone : isZone(fallback) ? fallback : 'thanhHa';
const finite = (value: unknown, fallback: number) => typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const position = (zone: string, x: unknown, y: unknown, fallbackX: number, fallbackY: number) => {
  const def = ZONE_DEFS[zone]!;
  return {
    x: Math.max(0, Math.min(def.width, finite(x, fallbackX))),
    y: Math.max(0, Math.min(def.height, finite(y, fallbackY))),
  };
};
const safeColor = (value: unknown, fallback: string) =>
  typeof value === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) ? value : fallback;
const safeLook = (value: unknown, gender: 'nam' | 'nu'): HumanoidLook => {
  const v = value && typeof value === 'object' ? value as Partial<HumanoidLook> : {};
  const hairStyles: HumanoidLook['hairStyle'][] = ['bun', 'long', 'tail', 'bald', 'twin', 'crown', 'short', 'granny', 'hood'];
  const held: NonNullable<HumanoidLook['held']>[] = ['kiem', 'dao', 'quyen', 'phien', 'truong', 'cung', 'giao', 'none', 'hoe', 'book'];
  return {
    gender,
    hair: safeColor(v.hair, '#161212'),
    hairStyle: v.hairStyle && hairStyles.includes(v.hairStyle) ? v.hairStyle : 'crown',
    robe: safeColor(v.robe, '#dce4ef'),
    robe2: safeColor(v.robe2, '#4a6f9f'),
    sash: safeColor(v.sash, '#c9a45c'),
    build: ['normal', 'slim', 'stout', 'big', 'old', 'child'].includes(v.build ?? '') ? v.build : 'normal',
    held: v.held && held.includes(v.held) ? v.held : 'none',
  };
};
const motion = (value: PresenceMove['motion']): PresenceMove['motion'] =>
  ['idle', 'move', 'attack', 'cast', 'dodge', 'meditate'].includes(value) ? value : 'idle';
const realtimeOrigins = config.corsOrigin
  ? config.corsOrigin.split(',').map((value) => value.trim()).filter(Boolean)
  : undefined;

/**
 * Zone-scoped realtime presence and four-person parties.
 *
 * State is intentionally in-memory for the current single Railway replica. Before horizontally
 * scaling the API, replace these maps and the Socket.IO adapter with Redis-backed equivalents.
 */
@WebSocketGateway({
  namespace: '/realtime',
  ...(realtimeOrigins ? { cors: { origin: realtimeOrigins } } : {}),
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() private server!: Namespace<RealtimeClientEvents, RealtimeServerEvents>;
  private readonly players = new Map<string, PresenceState>();
  private readonly peerByCharacter = new Map<string, string>();
  private readonly parties = new Map<string, PartyState>();
  private readonly partyByPeer = new Map<string, string>();
  private readonly pending = new Map<string, Map<string, number>>();
  private readonly lastMoveAt = new Map<string, number>();
  private readonly lastInviteAt = new Map<string, number>();

  constructor(
    private readonly auth: AuthService,
    @Inject(STORAGE) private readonly storage: Storage,
  ) {}

  async handleConnection(client: ClientSocket): Promise<void> {
    try {
      const token = typeof client.handshake.auth?.token === 'string' ? client.handshake.auth.token : '';
      const user = await this.auth.verify(token);
      client.data.accountId = user.id;
    } catch {
      client.emit('realtime:error', 'Phiên đăng nhập realtime không hợp lệ.');
      client.disconnect(true);
    }
  }

  handleDisconnect(client: ClientSocket): void {
    this.removePresence(client.id);
    this.leaveParty(client.id);
    this.pending.delete(client.id);
    for (const invites of this.pending.values()) invites.delete(client.id);
    this.lastMoveAt.delete(client.id);
    for (const key of this.lastInviteAt.keys()) {
      if (key.startsWith(`${client.id}:`) || key.endsWith(`:${client.id}`)) this.lastInviteAt.delete(key);
    }
  }

  @SubscribeMessage('presence:join')
  async joinPresence(@ConnectedSocket() client: ClientSocket, @MessageBody() body: PresenceJoin): Promise<RealtimeAck> {
    // Socket.IO may let the browser emit immediately after the namespace handshake while the
    // async Nest connection hook is still verifying the token. Verify here as a race-safe fallback.
    let accountId = client.data.accountId;
    if (!accountId) {
      try {
        const token = typeof client.handshake.auth?.token === 'string' ? client.handshake.auth.token : '';
        accountId = (await this.auth.verify(token)).id;
        client.data.accountId = accountId;
      } catch {
        return { ok: false, message: 'Phiên đăng nhập realtime không hợp lệ.' };
      }
    }
    if (!accountId || !body || typeof body.characterId !== 'string') return { ok: false, message: 'Thiếu thông tin nhân vật.' };
    const record = await this.storage.getCharacterById(body.characterId);
    if (!record || record.accountId !== accountId) return { ok: false, message: 'Nhân vật không thuộc tài khoản này.' };
    if (!client.connected) return { ok: false, message: 'Kết nối realtime đã đóng.' };

    const duplicate = this.peerByCharacter.get(record.id);
    if (duplicate && duplicate !== client.id) this.server.sockets.get(duplicate)?.disconnect(true);

    const previous = this.players.get(client.id);
    if (previous) {
      client.leave(roomOf(previous.zone));
      client.to(roomOf(previous.zone)).emit('presence:left', client.id);
    }
    const saved = record.data.character;
    const classId = saved.classId && CLASS_IDS.includes(saved.classId) ? saved.classId : undefined;
    const classAppearance = saved.classAppearance && CLASS_APPEARANCE_IDS.includes(saved.classAppearance)
      ? saved.classAppearance
      : body.classAppearance && CLASS_APPEARANCE_IDS.includes(body.classAppearance) ? body.classAppearance : undefined;
    const zone = cleanZone(body.zone, saved.position.zone);
    const point = position(zone, body.x, body.y, saved.position.x, saved.position.y);
    const state: PresenceState = {
      peerId: client.id,
      characterId: record.id,
      name: saved.name,
      ...(classId ? { classId } : {}),
      ...(classAppearance ? { classAppearance } : {}),
      ...(saved.look ? { lookMode: saved.look } : {}),
      look: safeLook(body.look, saved.gender),
      level: levelOf(saved.realm, saved.stage),
      zone,
      x: point.x,
      y: point.y,
      dirX: finite(body.dirX, 0.7),
      dirY: finite(body.dirY, 0.7),
      motion: motion(body.motion),
    };
    this.players.set(client.id, state);
    this.peerByCharacter.set(record.id, client.id);
    await client.join(roomOf(state.zone));
    client.emit('presence:snapshot', this.playersIn(state.zone, client.id));
    client.to(roomOf(state.zone)).emit('presence:upsert', state);
    this.broadcastPartyFor(client.id);
    return { ok: true };
  }

  @SubscribeMessage('presence:move')
  async movePresence(@ConnectedSocket() client: ClientSocket, @MessageBody() body: PresenceMove): Promise<void> {
    const state = this.players.get(client.id);
    if (!state || !body) return;
    const now = Date.now();
    if (now - (this.lastMoveAt.get(client.id) ?? 0) < 33) return;
    this.lastMoveAt.set(client.id, now);
    const oldZone = state.zone;
    const nextZone = cleanZone(body.zone, oldZone);
    const point = position(nextZone, body.x, body.y, state.x, state.y);
    state.x = point.x;
    state.y = point.y;
    state.dirX = finite(body.dirX, state.dirX);
    state.dirY = finite(body.dirY, state.dirY);
    state.motion = motion(body.motion);
    if (nextZone !== oldZone) {
      client.to(roomOf(oldZone)).emit('presence:left', client.id);
      await client.leave(roomOf(oldZone));
      state.zone = nextZone;
      await client.join(roomOf(nextZone));
      client.emit('presence:snapshot', this.playersIn(nextZone, client.id));
    }
    client.to(roomOf(state.zone)).emit('presence:upsert', state);
    if (nextZone !== oldZone) this.broadcastPartyFor(client.id);
  }

  @SubscribeMessage('party:invite')
  invite(@ConnectedSocket() client: ClientSocket, @MessageBody() body: { targetPeerId: string }): RealtimeAck {
    const source = this.players.get(client.id);
    const target = this.players.get(body?.targetPeerId);
    if (!source || !target || target.peerId === client.id) return { ok: false, message: 'Người chơi không còn ở đây.' };
    const now = Date.now();
    const inviteKey = `${client.id}:${target.peerId}`;
    if (now - (this.lastInviteAt.get(inviteKey) ?? 0) < 5_000) {
      return { ok: false, message: 'Hãy chờ một chút trước khi mời lại.' };
    }
    if ((this.pending.get(target.peerId)?.get(client.id) ?? 0) > now) {
      return { ok: false, message: 'Lời mời này vẫn đang chờ phản hồi.' };
    }
    if (this.partyByPeer.get(target.peerId) === this.partyByPeer.get(client.id) && this.partyByPeer.has(client.id)) {
      return { ok: false, message: 'Người chơi đã ở trong tổ đội.' };
    }
    if (this.partyByPeer.has(target.peerId)) return { ok: false, message: 'Người chơi đã có tổ đội.' };
    const partyId = this.partyByPeer.get(client.id);
    if (partyId && (this.parties.get(partyId)?.memberIds.size ?? 0) >= 4) return { ok: false, message: 'Tổ đội đã đủ 4 người.' };
    const expiresAt = now + 30_000;
    const invites = this.pending.get(target.peerId) ?? new Map<string, number>();
    invites.set(client.id, expiresAt);
    this.pending.set(target.peerId, invites);
    const invite: PartyInvite = {
      fromPeerId: client.id,
      fromName: source.name,
      ...(source.classId ? { fromClassId: source.classId } : {}),
      expiresAt,
    };
    this.server.to(target.peerId).emit('party:invite', invite);
    this.lastInviteAt.set(inviteKey, now);
    return { ok: true, message: `Đã mời ${target.name} vào tổ đội.` };
  }

  @SubscribeMessage('party:accept')
  accept(@ConnectedSocket() client: ClientSocket, @MessageBody() body: { fromPeerId: string }): RealtimeAck {
    const expiresAt = this.pending.get(client.id)?.get(body?.fromPeerId) ?? 0;
    if (expiresAt < Date.now()) return { ok: false, message: 'Lời mời đã hết hạn.' };
    if (!this.players.has(client.id) || !this.players.has(body.fromPeerId)) return { ok: false, message: 'Người mời không còn trực tuyến.' };
    if (this.partyByPeer.has(client.id)) return { ok: false, message: 'Bạn đã ở trong tổ đội.' };

    let party = this.parties.get(this.partyByPeer.get(body.fromPeerId) ?? '');
    if (!party) {
      party = { id: randomUUID(), leaderId: body.fromPeerId, memberIds: new Set([body.fromPeerId]) };
      this.parties.set(party.id, party);
      this.partyByPeer.set(body.fromPeerId, party.id);
    }
    if (party.memberIds.size >= 4) return { ok: false, message: 'Tổ đội đã đủ 4 người.' };
    party.memberIds.add(client.id);
    this.partyByPeer.set(client.id, party.id);
    this.pending.get(client.id)?.delete(body.fromPeerId);
    this.broadcastParty(party);
    return { ok: true };
  }

  @SubscribeMessage('party:decline')
  decline(@ConnectedSocket() client: ClientSocket, @MessageBody() body: { fromPeerId: string }): void {
    this.pending.get(client.id)?.delete(body?.fromPeerId);
  }

  @SubscribeMessage('party:leave')
  leave(@ConnectedSocket() client: ClientSocket): RealtimeAck {
    if (!this.partyByPeer.has(client.id)) return { ok: false, message: 'Bạn chưa ở trong tổ đội.' };
    this.leaveParty(client.id);
    return { ok: true };
  }

  private playersIn(zone: string, except?: string): PresenceState[] {
    return [...this.players.values()].filter((p) => p.zone === zone && p.peerId !== except);
  }

  private removePresence(peerId: string): void {
    const state = this.players.get(peerId);
    if (!state) return;
    this.players.delete(peerId);
    if (this.peerByCharacter.get(state.characterId) === peerId) this.peerByCharacter.delete(state.characterId);
    this.server.to(roomOf(state.zone)).emit('presence:left', peerId);
  }

  private member(peerId: string): PartyMember | null {
    const p = this.players.get(peerId);
    if (!p) return null;
    return {
      peerId: p.peerId, characterId: p.characterId, name: p.name, level: p.level, zone: p.zone,
      ...(p.classId ? { classId: p.classId } : {}),
    };
  }

  private view(party: PartyState): PartyView {
    return {
      id: party.id,
      leaderId: party.leaderId,
      members: [...party.memberIds].map((id) => this.member(id)).filter((m): m is PartyMember => !!m),
    };
  }

  private broadcastParty(party: PartyState): void {
    const view = this.view(party);
    for (const id of party.memberIds) this.server.to(id).emit('party:update', view);
  }

  private broadcastPartyFor(peerId: string): void {
    const id = this.partyByPeer.get(peerId);
    const party = id ? this.parties.get(id) : undefined;
    if (party) this.broadcastParty(party);
  }

  private leaveParty(peerId: string): void {
    const partyId = this.partyByPeer.get(peerId);
    if (!partyId) return;
    const party = this.parties.get(partyId);
    this.partyByPeer.delete(peerId);
    if (!party) return;
    party.memberIds.delete(peerId);
    this.server.to(peerId).emit('party:update', null);
    if (party.memberIds.size < 2) {
      for (const id of party.memberIds) {
        this.partyByPeer.delete(id);
        this.server.to(id).emit('party:update', null);
      }
      this.parties.delete(party.id);
      return;
    }
    if (party.leaderId === peerId) party.leaderId = party.memberIds.values().next().value as string;
    this.broadcastParty(party);
  }
}
