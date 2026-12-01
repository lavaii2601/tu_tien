import {
  A, ELEMENT_INFO, GENERATES, SPIRIT_ROOTS, getMonster, getNpc,
  type Element, type MonsterVisual, type SpiritRootId,
} from '@tmvd/shared';
import type { Routine } from '../../core/coroutine';
import { hexToInt } from '../../core/util';
import type { Monster } from '../entities/Monster';
import type { WorldScene } from '../WorldScene';

const PUZZLE_ORDER: Element[] = ['kim', 'thuy', 'moc', 'hoa', 'tho'];

/** Scripted story beats triggered by the `event` action. */
export class StoryEvents {
  constructor(private readonly w: WorldScene) {
    w.session.actions.register('event', (a) => this.run(a.id, a.arg));
  }

  private get s() {
    return this.w.session;
  }

  run(id: string, arg?: string): void {
    switch (id) {
      case 'prologueNight': return void this.w.scripts.run(this.prologueNight(), 'story');
      case 'thienThuAwaken': return void this.w.scripts.run(this.awaken(), 'story');
      case 'spawnPackLeader': return this.spawnPackLeader();
      case 'langSuongArrives': return void this.w.scripts.run(this.langSuong(), 'story');
      case 'dawn': return void this.w.scripts.run(this.dawn(), 'story');
      case 'spiritRootTest': return void this.w.scripts.run(this.spiritRootTest(), 'story');
      case 'sectTrial': return void this.w.scripts.run(this.trial(), 'story');
      case 'duelTrieuPhong': return this.duel();
      case 'arenaWaves': return void this.w.scripts.run(this.arena(), 'arena');
      case 'pillar': return this.pillar(arg as Element);
      case 'macReveal': return void this.w.scripts.run(this.macReveal(), 'story');
      case 'kiemLinhAwaken': return this.kiemLinh();
      case 'spawnBoss': return this.spawnBoss(arg ?? '');
      case 'chapterEnd': return this.chapterEnd();
      case 'tribulation': return this.w.startTribulation();
      default: console.warn('Unknown story event', id);
    }
  }

  /* ───────── Prologue ───────── */

  private *prologueNight(): Routine {
    const w = this.w;
    this.s.state.world.time = 20.5;
    this.s.setFlag('pro.night', true);
    w.fx.flash(0x2a1a3a, 600);
    w.fx.shake(0.004, 500);
    this.s.bus.emit('ui:zoneTitle', { name: 'Đêm Lang Tập', subtitle: 'Bầy sói tràn vào Thanh Hà Thôn' });
    yield 1.2;
    const kid = w.spawnProp('tieuHo', 27.6, 34.4, 'Tiểu Hổ');
    const wolves = [0, 1].map((i) => w.spawnMonster(getMonster('daLang'), 28.8 + i * 0.6, 35.4 + i * 0.3, { level: 0 }));
    this.s.toast('Tiểu Hổ bị sói vây ở giếng làng!', 'bad');
    w.dmgText.say(27.6, 34.4, 'Cứu… cứu với!', '#ffd0c0');
    let t = 0;
    while (t < 45 && wolves.some((m) => m.alive)) {
      t += w.lastDt;
      yield;
    }
    if (wolves.every((m) => !m.alive)) {
      this.s.setFlag('pro.saved', true);
      this.s.daoTam.change('chinhDao', 5);
      w.dmgText.say(27.6, 34.4, 'Cảm ơn huynh… cảm ơn!', '#c8f0c0');
    } else {
      this.s.toast('Tiếng thét của Tiểu Hổ im bặt…', 'bad');
    }
    yield 1.5;
    w.removeProp(kid);
  }

  private *awaken(): Routine {
    const w = this.w;
    const p = w.player;
    p.locked = true;
    w.fx.glowAt(10.4, 45.2, 1, 0xfff4d0, 3, 1600);
    yield 0.6;
    this.s.dialogue.start('ev_awaken');
    yield () => !this.s.dialogue.active;
    w.fx.beam(p.x, p.y, 0xfff4d0, 1400, 1.4);
    w.fx.formation(p.x, p.y, 2.2, 0xfff4d0, 2.5, 0.9);
    w.fx.burst(p.x, p.y, 1, 0xfff4d0, 40);
    w.fx.flash(0xfff4d0, 300);
    p.refreshLook();
    p.hp = p.stats().maxHp;
    p.mp = p.stats().maxMp;
    p.clearCombat();
    yield 1;
    p.locked = false;
    this.s.toast('Nhấn T để tọa thiền dẫn khí nhập thể.', 'quest');
  }

  private spawnPackLeader(): void {
    const w = this.w;
    w.fx.shake(0.012, 400);
    w.fx.flash(0x5a1a1a, 250);
    this.s.toast('Cửa miếu vỡ tung! Con sói đầu đàn lao vào!', 'bad');
    w.spawnMonster(getMonster('langDauDan'), 13.4, 42.2, { level: 1 }).setAggro(true);
    w.spawnMonster(getMonster('daLang'), 14.2, 44.4, { level: 0 }).setAggro(true);
  }

  private *langSuong(): Routine {
    const w = this.w;
    yield 0.8;
    this.s.toast('Một đạo kiếm quang xé ngang bầu trời đêm…', 'quest');
    w.fx.lightning(12.6, 42.6, 16, 12.6, 42.6, 1, 0xcfe8ff, 4, 500);
    w.fx.beam(12.6, 42.6, 0xcfe8ff, 1200, 1);
    w.fx.ring(12.6, 42.6, 3, 0xcfe8ff, 600);
    for (const m of [...w.monsters]) {
      if (!m.alive) continue;
      yield 0.18;
      w.fx.slash(m.x, m.y, Math.random() * 6, 2.4, 0xcfe8ff, { wide: true });
      m.receive(m.hp + 1, null);
    }
    this.s.setFlag('pro.cleared', true);
    yield 0.6;
    w.refreshNpcs();
    this.s.toast('Nói chuyện với nữ tu áo trắng.', 'quest');
  }

  private *dawn(): Routine {
    const w = this.w;
    yield 0.4;
    yield* w.fadeOut(900);
    this.s.state.world.time = 7;
    this.s.setFlag('pro.done', true);
    this.s.actions.run([A.respawn('thanhHa', 'square')]);
    w.teleportLocal('square');
    w.spawner.refresh();
    w.refreshNpcs();
    yield 0.4;
    yield* w.fadeIn(900);
    this.s.bus.emit('ui:zoneTitle', { name: 'Bình Minh', subtitle: 'Thanh Hà Thôn' });
    this.s.requestAutosave();
  }

  /* ───────── Thanh Vân Tông ───────── */

  /** The test modal opens once the elder has finished speaking. */
  private *spiritRootTest(): Routine {
    yield () => !this.s.dialogue.active;
    yield 0.3;
    if (!this.s.state.character.spiritRoot) this.s.bus.emit('ui:spiritRoot', {});
  }

  chooseSpiritRoot(id: SpiritRootId): void {
    const s = this.s;
    s.state.character.spiritRoot = id;
    s.setFlag('sect.root', true);
    s.codex.unlock('td_linhCan');
    s.stats.invalidate();
    const el = SPIRIT_ROOTS[id].element;
    const tint = hexToInt(ELEMENT_INFO[el].color);
    const p = this.w.player;
    this.w.fx.beam(p.x, p.y, tint, 1500, 1.6);
    this.w.fx.formation(p.x, p.y, 2.4, tint, 2.5, 1);
    this.w.fx.burst(p.x, p.y, 1, tint, 40);
    s.toast(`Linh căn: ${SPIRIT_ROOTS[id].name}`, 'realm');
  }

  private *trial(): Routine {
    const w = this.w;
    const c = w.zone.points.trial ?? { x: 12, y: 41 };
    this.s.toast('Phần thứ hai — thực chiến! Đánh bại khôi lỗi khảo hạch.', 'quest');
    yield 0.8;
    const first = [w.spawnMonster(getMonster('khoiLoiThu'), c.x, c.y - 1.5, {})];
    w.fx.formation(c.x, c.y - 1.5, 1.2, 0xffd87a, 1.5);
    yield () => first.every((m) => !m.alive);
    yield 0.8;
    const second = [w.spawnMonster(getMonster('khoiLoiThu'), c.x - 1.6, c.y - 1, {}), w.spawnMonster(getMonster('khoiLoiThu'), c.x + 1.6, c.y - 1, {})];
    for (const m of second) w.fx.formation(m.x, m.y, 1.2, 0xffd87a, 1.5);
  }

  private duel(): void {
    const w = this.w;
    const c = w.zone.points.trial ?? { x: 12, y: 41 };
    this.s.setFlag('duel.active', true);
    this.s.setFlag('hide.trieuPhongNpc', true);
    w.refreshNpcs();
    w.player.x = c.x + 2.2;
    w.player.y = c.y + 2.2;
    const b = w.spawnMonster(getMonster('trieuPhong'), c.x - 1.8, c.y - 1.8, {});
    b.boss?.start();
    w.fx.formation(c.x, c.y, 4, 0xcfe8ff, 2, 0.6);
  }

  endDuel(boss: Monster, playerWon: boolean): void {
    const w = this.w;
    this.s.setFlag('duel.active', false);
    this.s.setFlag('hide.trieuPhongNpc', false);
    boss.statuses.apply('invuln', 99);
    w.removeMonster(boss);
    w.refreshNpcs();
    if (playerWon) {
      this.s.toast('Triệu Phong chịu thua!', 'good');
      this.s.bus.emit('monster:killed', { defId: 'trieuPhong', zone: w.zone.id, boss: false });
    } else {
      this.s.toast('Ngươi đã thua trận luận võ… hãy tu luyện thêm rồi thử lại.', 'bad');
    }
  }

  private *arena(): Routine {
    const w = this.w;
    const c = w.zone.points.arena ?? { x: 44, y: 45 };
    w.player.x = c.x - 3;
    w.player.y = c.y;
    w.collision.setDynamic(37, 43, 39, 48, true);
    this.s.setFlag('arena.active', true);
    const waves: [string, number][][] = [
      [['hacPhongLang', 3]],
      [['sonTac', 3], ['sonTacCung', 1]],
      [['taTu', 2], ['thietBiTru', 1]],
    ];
    for (let i = 0; i < waves.length; i++) {
      this.s.bus.emit('ui:zoneTitle', { name: `Lượt ${i + 1}`, subtitle: 'Đấu Trường Ngầm' });
      yield 1.5;
      const spawned: Monster[] = [];
      for (const [id, n] of waves[i]!) {
        for (let k = 0; k < n; k++) {
          const pos = w.collision.randomFreeNear(c.x + 2, c.y, 3);
          const m = w.spawnMonster(getMonster(id), pos.x, pos.y, { level: Math.max(2, w.player.level), summoned: true });
          m.setAggro(true);
          spawned.push(m);
        }
      }
      yield () => spawned.every((m) => !m.alive) || !this.s.state.flags['arena.active'];
      if (!this.s.state.flags['arena.active']) return;
    }
    w.collision.setDynamic(37, 43, 39, 48, false);
    this.s.setFlag('arena.active', false);
    this.s.setFlag('arena.won', true);
    this.s.toast('Khán giả gào thét tên ngươi!', 'good');
  }

  failArena(): void {
    this.w.collision.setDynamic(37, 43, 39, 48, false);
    this.w.scripts.cancelTag('arena');
    this.s.setFlag('arena.active', false);
    for (const m of [...this.w.monsters]) if (m.summoned) this.w.removeMonster(m);
  }

  /* ───────── Táng Tiên Cốc ───────── */

  private pillar(el: Element): void {
    const s = this.s;
    if (s.state.flags['tt.puzzle']) {
      s.toast('Ngũ Hành Trận đã được giải.', 'info');
      return;
    }
    const seq = String(s.state.flags['tt.seq'] ?? '').split(',').filter(Boolean) as Element[];
    if (seq.includes(el)) return;
    const expected = PUZZLE_ORDER[seq.length];
    const pos = this.w.zone.interactables.find((i) => i.id === `tt_p_${el}`);
    if (el === expected) {
      seq.push(el);
      s.setFlag('tt.seq', seq.join(','));
      if (pos) this.w.fx.beam(pos.x, pos.y, hexToInt(ELEMENT_INFO[el].color), 800, 0.7);
      const nxt = GENERATES[el];
      s.toast(seq.length < 5 ? `${ELEMENT_INFO[el].name} sáng lên… (${seq.length}/5)` : 'Năm trụ cùng rực sáng!', 'good');
      void nxt;
      if (seq.length === PUZZLE_ORDER.length) {
        s.setFlag('tt.puzzle', true);
        this.w.fx.flash(0xffffff, 300);
        this.w.fx.shake(0.006, 400);
        s.toast('Kết giới Ngũ Hành tan biến!', 'quest');
      }
    } else {
      s.setFlag('tt.seq', '');
      s.toast('Nghịch khắc — trận pháp phản phệ!', 'bad');
      const p = this.w.player;
      this.w.fx.skyBolt(p.x, p.y, 0xff6a5a);
      this.w.combat.apply(p, { attacker: null, scaling: 0, element: 'none', trueDamage: 0.15, percent: true, ignoreInvuln: true });
      const c = this.w.zone.points.puzzle ?? { x: 20, y: 41 };
      for (const id of ['hoaLinh', 'hoaLinh', 'khoiLoi']) {
        const q = this.w.collision.randomFreeNear(c.x, c.y, 3.5);
        this.w.spawnMonster(getMonster(id), q.x, q.y, { summoned: true }).setAggro(true);
      }
    }
  }

  private *macReveal(): Routine {
    const w = this.w;
    const s = this.s;
    s.setFlag('tt.macIntro', true);
    const spot = w.zone.points.macSpawn ?? { x: 20, y: 77 };
    w.player.locked = true;
    const mac = w.spawnProp('macChapSu', spot.x, spot.y, 'Mạc Huyền');
    const han = w.spawnProp('hanThach', spot.x + 0.4, spot.y + 2.6, 'Hàn Thạch', 0xff8a8a);
    w.fx.formation(spot.x, spot.y + 1.4, 3.5, 0xff3a4a, 9999, 0.8);
    this.extra.mac = mac;
    this.extra.han = han;
    yield 0.8;
    s.dialogue.start('ev_macReveal');
    yield () => !s.dialogue.active;
    w.player.locked = false;
  }

  private readonly extra: Record<string, unknown> = {};

  private kiemLinh(): void {
    this.s.setFlag('tt.klIntro', true);
    this.s.dialogue.start('ev_kiemLinh');
  }

  private spawnBoss(id: string): void {
    const w = this.w;
    const def = getMonster(id);
    const pt = id === 'macHuyen' ? w.zone.points.macSpawn : id === 'kiemLinh' ? w.zone.points.kiemLinhSpawn : undefined;
    const pos = pt ?? w.collision.randomFreeNear(w.player.x, w.player.y, 4);
    if (id === 'macHuyen' && this.extra.mac) {
      w.removeProp(this.extra.mac as never);
      this.extra.mac = undefined;
    }
    const b = w.spawnMonster(def, pos.x, pos.y, {});
    w.fx.ring(pos.x, pos.y, 4, def.id === 'macHuyen' ? 0xff3a4a : 0xcfe8ff, 600);
    b.boss?.start();
  }

  /** Extra beats after a boss falls. */
  onBossDefeated(id: string): void {
    const w = this.w;
    const s = this.s;
    s.setFlag(`boss.${id}`, true);
    if (id === 'macHuyen') {
      for (const m of [...w.monsters]) if (m.summoned) m.receive(m.hp + 1, null);
      w.scripts.run((function* (self: StoryEvents): Routine {
        yield 1.6;
        s.dialogue.start('mq16_choice');
        yield () => !s.dialogue.active;
        if (self.extra.han) w.removeProp(self.extra.han as never);
        self.extra.han = undefined;
      })(this));
    } else if (id === 'kiemLinh') {
      s.toast('Kiếm Linh tan thành vạn điểm sáng… Tấm bia hiện ra.', 'quest');
    } else if (id === 'traiChu') {
      s.toast('Đồ Cương quỳ xuống — hãy quyết định số phận hắn.', 'quest');
      w.refreshNpcs();
    }
  }

  private chapterEnd(): void {
    const s = this.s;
    s.setFlag('chapter2', true);
    s.codex.unlock('td_thienMon');
    this.w.player.locked = true;
    s.bus.emit('ui:cinematic', {
      lines: [
        { text: 'Trên tấm bia, phần lớn chữ đã bị kiếm khí mài mòn. Chỉ còn một dòng — khắc sâu như được viết bằng máu:', style: 'narration', hold: 4.5 },
        { text: '「 Thiên Môn không tự đóng. 」', style: 'inscription', hold: 5 },
        { text: 'Vô Tự Thiên Thư nóng rực trong ngực. Lần đầu tiên, cả một trang chữ hiện ra cùng lúc…', style: 'narration', hold: 4.5 },
        { text: 'Các giới từng thông nhau. Có kẻ đã đóng cánh cửa ấy. Và chúng vẫn còn ở đây.', style: 'narration', hold: 4.5 },
        { text: 'Chapter II', style: 'subtitle', hold: 1.5 },
        { text: 'Chính Tà Phong Vân', style: 'title', hold: 5 },
      ],
      onDone: () => {
        this.w.player.locked = false;
        s.toast('Hết Chương I. Cảm ơn ngươi đã đồng hành — thế giới vẫn mở để khám phá.', 'realm');
        void s.saveNow();
      },
    });
  }
}

/** Dark mirror visual for Tâm Ma. */
export function shadowVisual(look: MonsterVisual['look']): MonsterVisual {
  return {
    body: 'humanoid', scale: 1, color: '#1a1420', color2: '#5a2a6a', alpha: 0.88, glow: '#b06aff',
    look: look ? { ...look, robe: '#1a1420', robe2: '#6a2a8a', sash: '#3a1a4a', hair: '#0a0a10', skin: '#9a8aaa' } : undefined,
  };
}

export function npcLook(id: string) {
  return getNpc(id).look;
}
