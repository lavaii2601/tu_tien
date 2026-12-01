import {
  NPCS, evalAll, getItem, getZone, killTuVi, type MonsterDef, type SpiritRootId, type ZoneData,
} from '@tmvd/shared';
import Phaser from 'phaser';
import { ART_SCALE, TextureFactory } from '../art/TextureFactory';
import { ScriptRunner, type Routine } from '../core/coroutine';
import { depthOf, toScreen } from '../core/iso';
import { pointInRect } from '../core/util';
import type { GameSession } from '../session/GameSession';
import { BossController } from './boss/BossController';
import { CombatSystem } from './combat/CombatSystem';
import type { Hazard, Projectile, SwordSummon } from './combat/Objects';
import { SkillExecutor } from './combat/SkillExecutor';
import { Telegraphs } from './combat/Telegraphs';
import type { Actor } from './entities/Actor';
import { InteractableObj } from './entities/Interactable';
import { Monster, type MonsterOpts } from './entities/Monster';
import { Npc } from './entities/Npc';
import { Player } from './entities/Player';
import { RemotePlayer } from './entities/RemotePlayer';
import { Ambient, isNightHour } from './fx/Ambient';
import { DamageText } from './fx/DamageText';
import { Fx } from './fx/Fx';
import { PlayerController } from './input/PlayerController';
import { Collision } from './map/Collision';
import { Pathfinder } from './map/Pathfinder';
import { GROUND_FX_DEPTH, ZoneRenderer } from './map/ZoneRenderer';
import { Spawner } from './monster/Spawner';
import { StoryEvents } from './story/StoryEvents';
import { tribulationRoutine } from './story/Tribulation';
import type { MinimapData, PlayerVitals, WorldApi } from './WorldApi';

export interface WorldInit {
  session: GameSession;
  onExit: () => void;
  onReady: (api: WorldApi) => void;
}

/** Non-interactive story actor (cutscene stand-ins). */
interface PropActor {
  sprite: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
}

const HOUR_SECONDS = 50;

/** The playable world: zones, entities, combat, AI, story events. */
export class WorldScene extends Phaser.Scene implements WorldApi {
  session!: GameSession;
  private onExit!: () => void;
  private onReady!: (api: WorldApi) => void;
  tex!: TextureFactory;
  zone!: ZoneData;
  collision!: Collision;
  pathfinder!: Pathfinder;
  zoneView!: ZoneRenderer;
  ambient!: Ambient;
  fx!: Fx;
  dmgText!: DamageText;
  telegraphs!: Telegraphs;
  combat!: CombatSystem;
  skills!: SkillExecutor;
  story!: StoryEvents;
  spawner!: Spawner;
  controller!: PlayerController;
  player!: Player;
  readonly scripts = new ScriptRunner();
  monsters: Monster[] = [];
  npcs: Npc[] = [];
  interactables: InteractableObj[] = [];
  private projectiles: Projectile[] = [];
  private hazards: Hazard[] = [];
  private summons: SwordSummon[] = [];
  private propActors: PropActor[] = [];
  private readonly remotePlayers = new Map<string, RemotePlayer>();
  private questGuide!: Phaser.GameObjects.Graphics;
  private guideTimer = 0;
  hitstop = 0;
  lastDt = 1 / 60;
  uiBlocking = false;
  playerHidden = false;
  private loading = false;
  private reachTimer = 0;
  private autosaveTimer = 60;
  private refreshTimer = -1;
  private portalCooldown = 0;
  private readonly insideTriggers = new Set<string>();
  private tribReturn: { zone: string; x: number; y: number } | null = null;
  private userZoom = 1;
  private arenaOverview = false;
  private deathShown = false;
  private readonly resizeCamera = () => this.applyZoom();

  constructor() {
    super('World');
  }

  init(data: WorldInit): void {
    this.session = data.session;
    this.onExit = data.onExit;
    this.onReady = data.onReady;
  }

  create(): void {
    this.tex = new TextureFactory(this);
    this.tex.generateStatic();
    this.fx = new Fx(this);
    this.dmgText = new DamageText(this);
    this.telegraphs = new Telegraphs(this);
    this.combat = new CombatSystem(this);
    this.skills = new SkillExecutor(this);
    this.story = new StoryEvents(this);
    this.controller = new PlayerController(this);
    this.questGuide = this.add.graphics().setDepth(GROUND_FX_DEPTH + 20);
    this.registerWorldActions();
    this.subscribe();
    const pos = this.session.state.character.position;
    this.loadZone(pos.zone, { x: pos.x, y: pos.y }, true);
    this.scale.on('resize', this.resizeCamera);
    this.events.once('shutdown', () => this.cleanup());
    if (this.renderer.type === Phaser.WEBGL) {
      this.cameras.main.postFX.addVignette(0.5, 0.5, 0.92, 0.32);
    }
    this.onReady(this);
    const posNow = this.session.state.character.position;
    this.session.realtime.connect(posNow.zone, posNow.x, posNow.y, this.player.dirX, this.player.dirY);
    this.session.tutorials.start();
    if (!this.session.state.quests.completed.length && !this.session.state.quests.active.mq01) {
      this.session.quests.start('mq01');
      this.session.bus.emit('ui:zoneTitle', { name: 'Thiên Mệnh Vô Danh', subtitle: 'Chương I · Thanh Hà Khởi Duyên' });
    }
  }

  private registerWorldActions(): void {
    const a = this.session.actions;
    a.register('heal', () => {
      if (!this.player) return;
      const st = this.player.stats();
      this.player.hp = st.maxHp;
      this.player.mp = st.maxMp;
      this.player.statuses.cleanse();
    });
    a.register('teleport', (x) => void this.changeZone(x.zone, x.spawn));
  }

  private subscribe(): void {
    const bus = this.session.bus;
    bus.on('item:used', (e) => this.player?.applyItem(e.id));
    bus.on('equipment:changed', () => this.player?.refreshLook());
    bus.on('skills:changed', () => this.player?.refreshLook());
    bus.on('appearance:changed', () => this.player?.refreshLook());
    bus.on('appearance:changed', () => this.session.realtime.refreshProfile());
    bus.on('equipment:changed', () => this.session.realtime.refreshProfile());
    bus.on('presence:snapshot', (e) => {
      this.clearRemotePlayers();
      for (const state of e.players) this.upsertRemotePlayer(state);
    });
    bus.on('presence:upsert', (e) => this.upsertRemotePlayer(e.player));
    bus.on('presence:left', (e) => this.removeRemotePlayer(e.peerId));
    bus.on('party:updated', () => this.refreshRemoteParty());
    bus.on('quest:guided', () => { this.guideTimer = 0; });
    bus.on('realm:changed', (e) => {
      if (!this.player) return;
      this.player.level = e.level;
      this.fx.beam(this.player.x, this.player.y, 0xffe8a0, 1400, e.major ? 2 : 1.2);
      this.fx.formation(this.player.x, this.player.y, 2, 0xffe8a0, 2, 0.9);
      this.fx.burst(this.player.x, this.player.y, 1, 0xffe8a0, 30);
    });
    bus.on('flag:changed', () => this.scheduleRefresh());
    bus.on('quest:started', () => this.scheduleRefresh());
    bus.on('quest:completed', () => this.scheduleRefresh());
    bus.on('dialogue:ended', () => this.scheduleRefresh());
  }

  private scheduleRefresh(): void {
    if (this.refreshTimer < 0) this.refreshTimer = 0.15;
  }

  /* ───────────────────────── zones ───────────────────────── */

  private loadZone(id: string, pos: { x: number; y: number } | string, newSession = false): void {
    this.loading = true;
    this.zone = getZone(id);
    const z = this.zone;
    this.collision = new Collision(z);
    this.pathfinder = new Pathfinder(this.collision);
    this.zoneView = new ZoneRenderer(this, this.tex, z);
    this.ambient = new Ambient(this, z, this.zoneView.lights);
    const p = typeof pos === 'string' ? (z.points[pos] ?? Object.values(z.points)[0]!) : pos;
    const safe = this.collision.isFree(p.x, p.y, 0.3) ? p : this.collision.randomFreeNear(p.x, p.y, 2);
    if (newSession) this.player = new Player(this, this.session, safe.x, safe.y);
    else {
      this.player.x = safe.x;
      this.player.y = safe.y;
      this.player.sync();
    }
    this.session.state.character.position = { zone: id, x: safe.x, y: safe.y };
    for (const d of z.interactables) this.interactables.push(new InteractableObj(this, d));
    this.refreshNpcs();
    this.spawner = new Spawner(this, z);
    this.insideTriggers.clear();
    for (const t of z.triggers) if (pointInRect(safe.x, safe.y, t.x, t.y, t.w, t.h)) this.insideTriggers.add(t.id);
    const cam = this.cameras.main;
    cam.startFollow(this.player.view, true, 0.12, 0.12, 0, 26);
    this.arenaOverview = false;
    this.applyZoom();
    if (!this.session.state.codex.includes(`zone.${id}`)) this.session.codex.unlock(`zone.${id}`, true);
    this.session.bus.emit('zone:entered', { zone: id });
    this.session.bus.emit('ui:zoneTitle', { name: z.name, subtitle: z.subtitle });
    this.loading = false;
  }

  private unloadZone(): void {
    this.scripts.cancelTag('arena');
    for (const m of this.monsters) m.destroy();
    for (const n of this.npcs) n.destroy();
    for (const i of this.interactables) i.destroy();
    for (const p of this.projectiles) p.expire(false);
    for (const h of this.hazards) h.destroy();
    for (const s of this.summons) s.destroy();
    for (const pa of this.propActors) this.removeProp(pa);
    this.clearRemotePlayers();
    this.questGuide.clear();
    this.monsters = [];
    this.npcs = [];
    this.interactables = [];
    this.projectiles = [];
    this.hazards = [];
    this.summons = [];
    this.propActors = [];
    this.telegraphs.clear();
    this.fx.clearPersistent();
    this.zoneView.destroy();
    this.ambient.destroy();
  }

  *fadeOut(ms: number): Routine {
    let done = false;
    this.cameras.main.fadeOut(ms, 8, 6, 5);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => (done = true));
    yield () => done;
  }

  *fadeIn(ms: number): Routine {
    this.cameras.main.fadeIn(ms, 8, 6, 5);
    yield ms / 1000;
  }

  changeZone(zoneId: string, spawn: string | { x: number; y: number }, after?: () => void): void {
    if (this.loading) return;
    this.loading = true;
    this.player.stopMeditate();
    this.player.persist();
    this.scripts.run((function* (w: WorldScene): Routine {
      yield* w.fadeOut(450);
      w.unloadZone();
      w.loadZone(zoneId, spawn);
      w.session.requestAutosave();
      yield 0.05;
      yield* w.fadeIn(500);
      after?.();
    })(this), 'zone');
  }

  teleportLocal(point: string): void {
    const p = this.zone.points[point];
    if (!p) return;
    this.player.x = p.x;
    this.player.y = p.y;
    this.player.sync();
  }

  private applyZoom(): void {
    const cam = this.cameras.main;
    const center = this.zone.id === 'doKiep' ? this.zone.points.center : undefined;
    const base = Phaser.Math.Clamp(cam.height / 820, 0.85, 1.6);
    if (center && cam.width >= 900 && cam.height >= 620 && this.userZoom <= 1) {
      const arena = toScreen(center.x, center.y);
      const fit = Math.min(base, (cam.width - 104) / 860, (cam.height - 142) / 790);
      cam.stopFollow();
      cam.setZoom(fit * this.userZoom).centerOn(arena.x, arena.y + 59);
      this.arenaOverview = true;
      return;
    }
    cam.setZoom(base * this.userZoom);
    if (this.arenaOverview) {
      cam.startFollow(this.player.view, true, 0.12, 0.12, 0, 26);
      this.arenaOverview = false;
    }
  }

  zoomBy(d: number): void {
    this.userZoom = Phaser.Math.Clamp(this.userZoom + d, 0.75, 1.45);
    this.applyZoom();
  }

  /* ───────────────────────── spawning ───────────────────────── */

  spawnMonster(def: MonsterDef, x: number, y: number, o: MonsterOpts = {}): Monster {
    const m = new Monster(this, def, x, y, o);
    if (def.ai === 'boss') m.boss = new BossController(m);
    this.monsters.push(m);
    return m;
  }

  removeMonster(m: Monster): void {
    m.alive = false;
    m.destroy();
    this.monsters = this.monsters.filter((x) => x !== m);
  }

  addProjectile(p: Projectile): void {
    this.projectiles.push(p);
  }

  addHazard(h: Hazard): void {
    this.hazards.push(h);
  }

  addSummon(s: SwordSummon): void {
    this.summons.push(s);
  }

  spawnProp(npcId: string, x: number, y: number, label: string, tint?: number): PropActor {
    const def = NPCS[npcId];
    const info = this.tex.humanoid(def?.look ?? { gender: 'nam', hair: '#222', hairStyle: 'short', robe: '#777', robe2: '#555' });
    const s = toScreen(x, y);
    const sprite = this.add.sprite(s.x, s.y, info.key, 'f_idle0').setOrigin(info.originX, info.originY).setScale(ART_SCALE).setDepth(depthOf(x, y));
    sprite.play(`${info.key}:f_idle`);
    if (tint) sprite.setTint(tint);
    const t = this.add.text(s.x, s.y - 86, label, { fontFamily: "'Noto Serif', serif", fontSize: '12px', color: '#f4ead0', stroke: '#140c08', strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(depthOf(x, y) + 1);
    const pa = { sprite, label: t };
    this.propActors.push(pa);
    return pa;
  }

  removeProp(p: PropActor): void {
    this.tweens.add({ targets: [p.sprite, p.label], alpha: 0, duration: 400, onComplete: () => { p.sprite.destroy(); p.label.destroy(); } });
    this.propActors = this.propActors.filter((x) => x !== p);
  }

  /** Spawns/removes NPCs according to their spawn conditions in this zone. */
  refreshNpcs(): void {
    const s = this.session;
    const want = new Map<string, { x: number; y: number; face?: 'left' | 'right' }>();
    for (const def of Object.values(NPCS)) {
      if (s.state.flags[`hide.${def.id}`]) continue;
      const sp = def.spawns.find((x) => x.zone === this.zone.id && evalAll(x.when, s.ctx()));
      if (sp) want.set(def.id, sp);
    }
    for (const n of [...this.npcs]) {
      const w = want.get(n.def.id);
      if (!w) {
        n.destroy();
        this.npcs = this.npcs.filter((x) => x !== n);
      } else if (Math.hypot(n.x - w.x, n.y - w.y) > 4) {
        n.x = w.x;
        n.y = w.y;
      }
    }
    for (const [id, sp] of want) {
      if (this.npcs.some((n) => n.def.id === id)) continue;
      this.npcs.push(new Npc(this, NPCS[id]!, sp.x, sp.y, sp.face));
    }
  }

  qiMultiplierAt(x: number, y: number): number {
    let mul = 1;
    for (const q of this.zone.qiSpots) if (Math.hypot(x - q.x, y - q.y) <= q.r) mul = Math.max(mul, q.mul);
    return this.zone.qiDensity * mul;
  }

  /* ───────────────────────── interaction ───────────────────────── */

  nearestTarget(range: number): Npc | InteractableObj | null {
    const p = this.player;
    let best: Npc | InteractableObj | null = null;
    let bd = range;
    for (const n of this.npcs) {
      const d = Math.hypot(n.x - p.x, n.y - p.y);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    for (const i of this.interactables) {
      if (!i.present || i.def.kind === 'door' && !i.def.dialogue) continue;
      const d = Math.hypot(i.x - p.x, i.y - p.y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  }

  tryInteract(t: Npc | InteractableObj): void {
    if (!this.player.alive || this.player.locked) return;
    if (Math.hypot(t.x - this.player.x, t.y - this.player.y) > 2.4) return;
    this.player.stopMeditate();
    this.player.face(t.x - this.player.x, t.y - this.player.y);
    t.interact();
  }

  /* ───────────────────────── combat callbacks ───────────────────────── */

  onActorDamaged(target: Actor, attacker: Actor | null, _dealt: number): void {
    if (target instanceof Monster) target.onDamaged(attacker);
    if (target === this.player || attacker === this.player) this.player.markCombat();
  }

  onPlayerHurt(dealt: number): void {
    if (dealt > this.player.stats().maxHp * 0.12) this.fx.shake(0.006, 160);
    if (this.player.channel) this.player.channel = null;
  }

  onMonsterAggro(m: Monster): void {
    if (!m.spawnId) return;
    for (const o of this.monsters) {
      if (o !== m && o.alive && o.spawnId === m.spawnId && !o.aggroed && Math.hypot(o.x - m.x, o.y - m.y) < 6) {
        o.target = this.player;
        o.setAggro(true);
      }
    }
  }

  onBossYield(m: Monster): void {
    if (m.def.id === 'trieuPhong') this.story.endDuel(m, true);
  }

  onMonsterKilled(m: Monster, killer: Actor | null): void {
    const s = this.session;
    const def = m.def;
    if (def.nonLethal) {
      m.alive = true;
      m.hp = 1;
      this.onBossYield(m);
      return;
    }
    const byPlayer = killer === this.player || killer === null;
    const reward = byPlayer && !(m.summoned && killer === null);
    if (reward) {
      for (const d of def.drops) {
        if (Math.random() < d.chance) {
          const n = (d.min ?? 1) + Math.floor(Math.random() * ((d.max ?? d.min ?? 1) - (d.min ?? 1) + 1));
          s.inventory.add(d.id, n);
        }
      }
      if (def.stones) {
        const n = def.stones[0] + Math.floor(Math.random() * (def.stones[1] - def.stones[0] + 1));
        if (n > 0) s.addStones(n);
      }
      const tv = killTuVi(m.level, this.player.level, !!def.boss) * (m.summoned ? 0.4 : 1);
      s.cultivation.addTuVi(Math.round(tv));
      if (tv >= 1) this.dmgText.show(m.x, m.y, `+${Math.round(tv)} tu vi`, '#9fe8ff', 0.75, false, 1.6);
      s.actions.run(def.onKill);
    }
    s.state.stats.kills++;
    s.state.stats.bestiary[def.id] = (s.state.stats.bestiary[def.id] ?? 0) + 1;
    if (!s.state.codex.includes(`mon.${def.id}`)) s.codex.unlock(`mon.${def.id}`, true);
    s.bus.emit('monster:killed', { defId: def.id, zone: this.zone.id, boss: !!def.boss });
    this.spawner.onKilled(m);
    if (def.boss && def.id !== 'tamMa') this.story.onBossDefeated(def.id);
    if (def.boss) {
      this.hitstop = 0.25;
      this.fx.flash(0xffffff, 200);
      this.fx.shake(0.012, 500);
    }
    this.fx.burst(m.x, m.y, 0.8, m.visual.glow ? parseInt(m.visual.glow.slice(1), 16) : 0xffe0c0, 18);
    m.boss?.dispose();
    m.boss = null;
    this.tweens.add({ targets: m.view, alpha: 0, duration: 450, onComplete: () => m.destroy() });
    if (m.shadow) this.tweens.add({ targets: m.shadow, alpha: 0, duration: 450 });
  }

  onPlayerDeath(): void {
    const s = this.session;
    const flags = s.state.flags;
    const revive = (ratio: number) => {
      const p = this.player;
      p.alive = true;
      p.state = 'idle';
      p.hp = p.stats().maxHp * ratio;
      p.statuses.clear();
      p.invuln = 1.5;
    };
    if (flags['duel.active']) {
      const b = this.monsters.find((m) => m.def.id === 'trieuPhong');
      if (b) this.story.endDuel(b, false);
      revive(0.4);
      return;
    }
    if (flags['arena.active']) {
      this.story.failArena();
      revive(0.3);
      this.teleportLocal('arenaEntry');
      s.toast('Ngươi bị khiêng ra khỏi đấu trường…', 'bad');
      return;
    }
    if (flags['trib.active']) {
      this.failTribulation();
      return;
    }
    s.state.stats.deaths++;
    const lost = Math.round(s.state.character.tuVi * 0.1);
    s.state.character.tuVi -= lost;
    this.deathShown = true;
    s.bus.emit('player:died', {});
    s.toast(lost > 0 ? `Thân tử đạo tiêu… mất ${lost} tu vi.` : 'Thân tử đạo tiêu…', 'bad');
  }

  respawn(): void {
    if (!this.deathShown) return;
    this.deathShown = false;
    const r = this.session.state.character.respawn;
    this.player.alive = true;
    this.player.state = 'idle';
    this.player.statuses.clear();
    this.player.hp = this.player.stats().maxHp * 0.5;
    this.player.mp = this.player.stats().maxMp * 0.5;
    this.player.invuln = 2;
    for (const m of this.monsters) {
      m.aggroed = false;
      m.target = null;
    }
    this.changeZone(r.zone, { x: r.x, y: r.y });
  }

  /* ───────────────────────── tribulation ───────────────────────── */

  breakthrough(): void {
    const c = this.session.cultivation;
    if (this.player.inCombat) {
      this.session.toast('Không thể đột phá khi đang chiến đấu.', 'bad');
      return;
    }
    const r = c.tryBreakthrough();
    switch (r.kind) {
      case 'notReady': this.session.toast('Tu vi chưa đủ.', 'info'); break;
      case 'locked': this.session.toast(r.message, 'realm'); break;
      case 'needItem': this.session.toast(`Cần ${getItem(r.item).name} để đột phá đại cảnh giới.`, 'bad'); break;
      case 'success': break;
      case 'fail': this.session.toast(`Đột phá thất bại — kinh mạch chấn động${r.lost ? `, mất ${r.lost} tu vi` : ''}.`, 'bad'); break;
      case 'tribulation': this.startTribulation(); break;
    }
  }

  startTribulation(): void {
    if (this.session.state.flags['trib.active']) return;
    const pos = this.session.state.character.position;
    this.tribReturn = { zone: pos.zone, x: this.player.x, y: this.player.y };
    this.session.setFlag('trib.active', true);
    this.session.toast('Mây kiếp cuồn cuộn kéo đến… Thiên Kiếp giáng lâm!', 'realm');
    this.changeZone('doKiep', 'entry', () => this.scripts.run(tribulationRoutine(this), 'trib'));
  }

  returnFromTribulation(): void {
    const r = this.tribReturn ?? { zone: 'thanhVan', x: 40.5, y: 22 };
    this.tribReturn = null;
    this.session.setFlag('trib.active', false);
    this.session.bus.emit('ui:tribulation', { open: false });
    this.changeZone(r.zone, { x: r.x, y: r.y });
  }

  failTribulation(): void {
    const s = this.session;
    this.scripts.cancelTag('trib');
    const lost = Math.round(s.state.character.tuVi * 0.2);
    s.state.character.tuVi -= lost;
    const p = this.player;
    p.alive = true;
    p.state = 'idle';
    p.statuses.clear();
    p.hp = p.stats().maxHp * 0.3;
    p.statuses.apply('heavyInjury', 240);
    s.toast(`Độ kiếp thất bại! Trọng thương, mất ${lost} tu vi. Trúc Cơ Đan vẫn còn — hãy chuẩn bị kỹ hơn.`, 'bad');
    this.returnFromTribulation();
  }

  chooseSpiritRoot(id: SpiritRootId): void {
    this.story.chooseSpiritRoot(id);
  }

  /* ───────────────────────── WorldApi ───────────────────────── */

  vitals(): PlayerVitals {
    const p = this.player;
    const st = p.stats();
    return {
      hp: p.hp, maxHp: st.maxHp, mp: p.mp, maxMp: st.maxMp, shield: p.shield,
      dodge: p.dodgeCharges, dodgeMax: 2, dodgeProgress: p.dodgeRecharge / 1.4, potionCd: p.potionCd,
      statuses: [...p.statuses.list.values()].map((x) => ({ id: x.id, left: x.left, duration: x.duration, stacks: x.stacks })),
      meditating: p.state === 'meditate',
      channel: p.channel ? p.channel.t / p.channel.total : null,
    };
  }

  minimap(): MinimapData {
    const z = this.zone;
    return {
      zoneId: z.id, width: z.width, height: z.height, ground: z.ground, blocked: z.blocked,
      px: this.player.x, py: this.player.y,
      monsters: this.monsters.filter((m) => m.alive).map((m) => ({ x: m.x, y: m.y, boss: !!m.def.boss })),
      npcs: this.npcs.map((n) => ({ x: n.x, y: n.y, marker: this.session.quests.marker(n.def.id) })),
      portals: z.portals.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, label: p.label })),
      players: [...this.remotePlayers.values()].map((p) => ({
        x: p.x, y: p.y,
        party: !!this.session.realtime.party?.members.some((m) => m.peerId === p.peerId),
      })),
      guide: this.resolveGuideTarget(),
    };
  }

  setUiBlocking(on: boolean): void {
    this.uiBlocking = on;
    if (on) this.player?.stopMeditate();
  }

  async saveGame(): Promise<void> {
    this.player.persist();
    this.session.state.character.position = { zone: this.zone.id, x: this.player.x, y: this.player.y };
    await this.session.saveNow();
  }

  quitToTitle(): void {
    void this.saveGame().finally(() => this.onExit());
  }

  timeLabel(): string {
    const h = this.session.state.world.time;
    const names: [number, string][] = [[5, 'Giờ Dần'], [7, 'Giờ Mão'], [9, 'Giờ Thìn'], [11, 'Giờ Tỵ'], [13, 'Giờ Ngọ'], [15, 'Giờ Mùi'], [17, 'Giờ Thân'], [19, 'Giờ Dậu'], [21, 'Giờ Tuất'], [23, 'Giờ Hợi'], [25, 'Giờ Tý']];
    const hh = h < 1 ? h + 24 : h;
    return names.find(([lim]) => hh < lim)?.[1] ?? 'Giờ Tý';
  }

  /* ───────────────────────── loop ───────────────────────── */

  override update(_time: number, deltaMs: number): void {
    if (!this.player || this.loading) {
      this.scripts.update(Math.min(0.05, deltaMs / 1000));
      return;
    }
    let dt = Math.min(0.05, deltaMs / 1000);
    this.lastDt = dt;
    const s = this.session;
    const paused = this.uiBlocking || s.dialogue.active;
    if (this.refreshTimer >= 0) {
      this.refreshTimer -= dt;
      if (this.refreshTimer < 0) {
        this.refreshNpcs();
        for (const i of this.interactables) i.refresh();
        this.spawner.refresh();
      }
    }
    this.ambient.update(s.state.world.time, this.player);
    for (const remote of this.remotePlayers.values()) remote.update(dt);
    const realtimeMotion = paused ? 'idle'
      : this.player.state === 'move' ? 'move'
        : this.player.state === 'attack' ? 'attack'
          : this.player.state === 'cast' || this.player.state === 'channel' ? 'cast'
            : this.player.state === 'dodge' ? 'dodge'
              : this.player.state === 'meditate' ? 'meditate' : 'idle';
    s.realtime.update(this.zone.id, this.player.x, this.player.y, this.player.dirX, this.player.dirY, realtimeMotion, dt);
    this.updateQuestGuide(dt);
    if (paused) {
      this.player.anim('idle');
      this.scripts.update(dt);
      return;
    }
    s.tick(dt);
    if (this.zone.ambient.dayNight) {
      s.state.world.time = (s.state.world.time + dt / HOUR_SECONDS) % 24;
      s.isNight = isNightHour(s.state.world.time);
    } else s.isNight = false;
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      dt *= 0.06;
    }
    this.lastDt = dt;
    const input = this.controller.read();
    this.player.update(dt, this.player.alive ? input : undefined);
    for (const m of this.monsters) m.update(dt);
    if (this.monsters.some((m) => !m.alive && !m.view.active)) this.monsters = this.monsters.filter((m) => m.view.active);
    for (const n of this.npcs) n.update(dt);
    for (const i of this.interactables) i.update(dt);
    for (const p of this.projectiles) p.update(dt);
    for (const h of this.hazards) h.update(dt);
    for (const sm of this.summons) sm.update(dt);
    if (this.projectiles.some((p) => !p.alive)) this.projectiles = this.projectiles.filter((p) => p.alive);
    if (this.hazards.some((h) => !h.alive)) this.hazards = this.hazards.filter((h) => h.alive);
    if (this.summons.some((x) => !x.alive)) this.summons = this.summons.filter((x) => x.alive);
    this.telegraphs.update(dt);
    this.scripts.update(dt);
    this.spawner.update(dt);
    this.checkPortals(dt);
    this.checkTriggers();
    this.reachTimer -= dt;
    if (this.reachTimer <= 0) {
      this.reachTimer = 0.25;
      s.quests.checkReach(this.zone.id, this.player.x, this.player.y);
      s.state.character.position = { zone: this.zone.id, x: this.player.x, y: this.player.y };
    }
    this.zoneView.updateOcclusion(dt, this.player.x, this.player.y);
    this.autosaveTimer -= dt;
    if (this.autosaveTimer <= 0) {
      this.autosaveTimer = 60;
      this.player.persist();
      void s.saveNow(true);
    }
  }

  private checkPortals(dt: number): void {
    if (this.portalCooldown > 0) {
      this.portalCooldown -= dt;
      return;
    }
    const p = this.player;
    for (const portal of this.zone.portals) {
      if (!pointInRect(p.x, p.y, portal.x, portal.y, portal.w, portal.h)) continue;
      if (!this.session.check(portal.when)) {
        this.session.toast(portal.locked ?? 'Lối này chưa mở.', 'info');
        this.portalCooldown = 2.5;
        const cx = portal.x + portal.w / 2;
        const cy = portal.y + portal.h / 2;
        p.moveBy((p.x - cx) * 0.6, (p.y - cy) * 0.6);
        return;
      }
      if (this.session.state.flags['trib.active'] || this.session.state.flags['arena.active']) return;
      this.portalCooldown = 1.5;
      this.changeZone(portal.to, portal.spawn);
      return;
    }
  }

  private checkTriggers(): void {
    const p = this.player;
    for (const t of this.zone.triggers) {
      const inside = pointInRect(p.x, p.y, t.x, t.y, t.w, t.h);
      if (!inside) {
        this.insideTriggers.delete(t.id);
        continue;
      }
      if (this.insideTriggers.has(t.id)) continue;
      this.insideTriggers.add(t.id);
      if (t.once && this.session.state.flags[`trg.${t.id}`]) continue;
      if (!this.session.check(t.when)) continue;
      if (t.once) this.session.setFlag(`trg.${t.id}`, true);
      this.session.actions.run(t.actions);
    }
  }

  private cleanup(): void {
    this.scale.off('resize', this.resizeCamera);
    this.scripts.clear();
    this.fx.destroy();
    this.dmgText.destroy();
    this.telegraphs.destroy();
    this.session.realtime.disconnect();
    this.clearRemotePlayers();
    this.zoneView.destroy();
    // Phaser destroys the display objects on shutdown. Drop the matching game
    // objects so a subsequent save starts with its own character and world.
    this.monsters = [];
    this.npcs = [];
    this.interactables = [];
    this.projectiles = [];
    this.hazards = [];
    this.summons = [];
    this.propActors = [];
    this.hitstop = 0;
    this.uiBlocking = false;
    this.playerHidden = false;
    this.autosaveTimer = 60;
    this.refreshTimer = -1;
    this.portalCooldown = 0;
    this.tribReturn = null;
    this.deathShown = false;
  }

  private upsertRemotePlayer(state: import('@tmvd/shared').PresenceState): void {
    if (!this.zone || state.zone !== this.zone.id) {
      this.removeRemotePlayer(state.peerId);
      return;
    }
    const existing = this.remotePlayers.get(state.peerId);
    if (existing) existing.apply(state);
    else {
      const remote = new RemotePlayer(this, state, (peerId) => this.session.realtime.invite(peerId));
      this.remotePlayers.set(state.peerId, remote);
    }
    this.refreshRemoteParty();
  }

  private removeRemotePlayer(peerId: string): void {
    this.remotePlayers.get(peerId)?.destroy();
    this.remotePlayers.delete(peerId);
  }

  private clearRemotePlayers(): void {
    for (const remote of this.remotePlayers.values()) remote.destroy();
    this.remotePlayers.clear();
  }

  private refreshRemoteParty(): void {
    const members = new Set(this.session.realtime.party?.members.map((m) => m.peerId) ?? []);
    for (const [id, remote] of this.remotePlayers) remote.setPartyMember(members.has(id));
  }

  private updateQuestGuide(dt: number): void {
    this.guideTimer -= dt;
    if (this.guideTimer > 0) return;
    this.guideTimer = 0.45;
    const graphics = this.questGuide;
    graphics.clear();
    const targetHint = this.resolveGuideTarget();
    if (!targetHint) return;
    const path = this.pathfinder.find(this.player.x, this.player.y, targetHint.x, targetHint.y, 5000);
    graphics.fillStyle(0x8ed8ff, 0.72);
    if (path) {
      for (let i = 1; i < path.length; i += 2) {
        const point = toScreen(path[i]!.x, path[i]!.y);
        graphics.fillCircle(point.x, point.y, 2.4);
      }
    }
    const target = toScreen(targetHint.x, targetHint.y);
    graphics.lineStyle(2, targetHint.final ? 0xffdc76 : 0x8ed8ff, 0.9);
    graphics.strokeCircle(target.x, target.y, 15 + Math.sin(this.time.now * 0.005) * 3);
    graphics.lineStyle(1, 0x8ed8ff, 0.65);
    graphics.strokeCircle(target.x, target.y, 22);
  }

  /** Finds the next portal on the shortest zone route, or the final objective in this zone. */
  private resolveGuideTarget(): { x: number; y: number; final: boolean } | null {
    const hint = this.session.quests.guided()?.hint;
    if (!hint) return null;
    if (hint.zone === this.zone.id) return { x: hint.x, y: hint.y, final: true };
    const queue: { zone: string; first: ZoneData['portals'][number] | null }[] = [{ zone: this.zone.id, first: null }];
    const seen = new Set([this.zone.id]);
    while (queue.length) {
      const cur = queue.shift()!;
      for (const portal of getZone(cur.zone).portals) {
        if (!this.session.check(portal.when)) continue;
        if (seen.has(portal.to)) continue;
        const first = cur.first ?? portal;
        if (portal.to === hint.zone) return { x: first.x + first.w / 2, y: first.y + first.h / 2, final: false };
        seen.add(portal.to);
        queue.push({ zone: portal.to, first });
      }
    }
    return null;
  }
}
