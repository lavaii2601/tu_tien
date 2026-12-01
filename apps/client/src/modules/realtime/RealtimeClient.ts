import {
  type PartyInvite, type PartyView, type PresenceJoin, type PresenceMotion, type PresenceMove,
  type PresenceState, type RealtimeClientEvents, type RealtimeServerEvents,
} from '@tmvd/shared';
import { io, type Socket } from 'socket.io-client';
import { activeClassAppearance } from '../../art/classArt';
import { API_BASE } from '../../config';
import type { GameSession } from '../../session/GameSession';

type RealtimeSocket = Socket<RealtimeServerEvents, RealtimeClientEvents>;

const socketOrigin = API_BASE.startsWith('http') ? new URL(API_BASE).origin : undefined;

/** Browser-side realtime state. Rendering remains in WorldScene; UI consumes party state. */
export class RealtimeClient {
  readonly players = new Map<string, PresenceState>();
  party: PartyView | null = null;
  online = false;
  private socket: RealtimeSocket | null = null;
  private last: PresenceMove | null = null;
  private sendAt = 0;

  constructor(private readonly s: GameSession) {}

  connect(zone: string, x: number, y: number, dirX = 0.7, dirY = 0.7): void {
    const token = this.s.saves.api.token;
    if (!token || !this.s.cloud) return;
    this.last = { zone, x, y, dirX, dirY, motion: 'idle' };
    if (this.socket) {
      if (this.socket.connected) this.join();
      return;
    }
    const socket: RealtimeSocket = io(socketOrigin ? `${socketOrigin}/realtime` : '/realtime', {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionDelay: 800,
    });
    this.socket = socket;
    socket.on('connect', () => this.join());
    socket.on('disconnect', () => {
      this.online = false;
      this.players.clear();
      this.party = null;
      this.s.bus.emit('presence:connected', { online: false });
      this.s.bus.emit('presence:snapshot', { players: [] });
      this.s.bus.emit('party:updated', { party: null });
    });
    socket.on('connect_error', () => {
      if (this.online) this.s.toast('Mất kết nối với thế giới chung.', 'bad');
      this.online = false;
    });
    socket.on('realtime:error', (message) => this.s.toast(message, 'bad'));
    socket.on('presence:snapshot', (players) => {
      this.players.clear();
      for (const p of players) this.players.set(p.peerId, p);
      this.s.bus.emit('presence:snapshot', { players });
    });
    socket.on('presence:upsert', (player) => {
      this.players.set(player.peerId, player);
      this.s.bus.emit('presence:upsert', { player });
    });
    socket.on('presence:left', (peerId) => {
      this.players.delete(peerId);
      this.s.bus.emit('presence:left', { peerId });
    });
    socket.on('party:invite', (invite: PartyInvite) => this.s.bus.emit('party:invite', invite));
    socket.on('party:update', (party: PartyView | null) => {
      this.party = party;
      this.s.bus.emit('party:updated', { party });
    });
  }

  update(zone: string, x: number, y: number, dirX: number, dirY: number, motion: PresenceMotion, dt: number): void {
    this.last = { zone, x, y, dirX, dirY, motion };
    this.sendAt -= dt;
    if (!this.socket?.connected || this.sendAt > 0) return;
    this.sendAt = 1 / 12;
    this.socket.emit('presence:move', this.last);
  }

  refreshProfile(): void {
    if (this.socket?.connected) this.join();
  }

  invite(peerId: string): void {
    this.socket?.emit('party:invite', { targetPeerId: peerId }, (result) => {
      this.s.toast(result.message ?? (result.ok ? 'Đã gửi lời mời tổ đội.' : 'Không thể mời tổ đội.'), result.ok ? 'info' : 'bad');
    });
  }

  accept(invite: PartyInvite): void {
    this.socket?.emit('party:accept', { fromPeerId: invite.fromPeerId }, (result) => {
      if (!result.ok) this.s.toast(result.message ?? 'Không thể vào tổ đội.', 'bad');
    });
  }

  decline(invite: PartyInvite): void {
    this.socket?.emit('party:decline', { fromPeerId: invite.fromPeerId });
  }

  leave(): void {
    this.socket?.emit('party:leave', (result) => {
      if (!result.ok) this.s.toast(result.message ?? 'Không thể rời tổ đội.', 'bad');
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
    this.players.clear();
    this.party = null;
    this.online = false;
  }

  private join(): void {
    if (!this.socket || !this.last || !this.s.cloud) return;
    const appearance = activeClassAppearance(this.s.state);
    const payload: PresenceJoin = {
      characterId: this.s.cloud.id,
      ...(appearance ? { classAppearance: appearance } : {}),
      ...(this.s.state.character.look ? { lookMode: this.s.state.character.look } : {}),
      look: this.s.playerLook(),
      ...this.last,
    };
    this.socket.emit('presence:join', payload, (result) => {
      if (!result.ok) {
        this.s.toast(result.message ?? 'Không thể tham gia thế giới chung.', 'bad');
        return;
      }
      const first = !this.online;
      this.online = true;
      if (first) this.s.bus.emit('presence:connected', { online: true });
    });
  }
}
