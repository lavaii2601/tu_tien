import { BASIC_ATTACKS, DODGE, getItem, getSkill, type BasicHit, type HumanoidLook, type SkillDef, type Stats } from '@tmvd/shared';
import Phaser from 'phaser';
import { activeClassAppearance, type ClassPose } from '../../art/classArt';
import { toScreen } from '../../core/iso';
import { elementTint, type HitInfo } from '../combat/CombatSystem';
import { Projectile } from '../combat/Objects';
import type { GameSession } from '../../session/GameSession';
import type { WorldScene } from '../WorldScene';
import { Actor, type Team } from './Actor';
import type { InteractableObj } from './Interactable';

export interface PlayerInput {
  moveX: number;
  moveY: number;
  aimX: number;
  aimY: number;
  attack: boolean;
  skill: number;
  artifact: boolean;
  dodge: boolean;
  meditate: boolean;
  quick: number;
}

type PlayerState = 'idle' | 'move' | 'attack' | 'cast' | 'dodge' | 'meditate' | 'channel' | 'dead';

/** The cultivator. Reads intents from PlayerController; stats come from the session. */
export class Player extends Actor {
  readonly team: Team = 'player';
  state: PlayerState = 'idle';
  locked = false;
  private combo = 0;
  private comboTimer = 0;
  private actionTime = 0;
  private hitDone = false;
  private currentHit: BasicHit | null = null;
  private attackAngle = 0;
  private castSkill: SkillDef | null = null;
  private castTimer = 0;
  private castAim = { x: 0, y: 0 };
  dodgeCharges: number = DODGE.charges;
  dodgeRecharge = 0;
  private dodgeT = 0;
  private dodgeDX = 0;
  private dodgeDY = 0;
  channel: { obj: InteractableObj; t: number; total: number } | null = null;
  potionCd = 0;
  private combatTimer = 0;
  private aura: Phaser.GameObjects.Container | null = null;
  private qiEmitter: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private lookKey = '';

  constructor(world: WorldScene, private readonly session: GameSession, x: number, y: number) {
    super(world, x, y, 0.38, 0.9);
    const c = session.state.character;
    const st = session.stats.get();
    this.hp = Math.min(c.hp > 0 ? c.hp : st.maxHp, st.maxHp);
    this.mp = Math.min(c.mp, st.maxMp);
    this.level = session.stats.level;
    this.refreshLook();
    this.sync();
  }

  baseStats(): Stats {
    return this.session.stats.get();
  }

  look(): HumanoidLook {
    return this.session.playerLook();
  }

  refreshLook(): void {
    const appearance = activeClassAppearance(this.session.state);
    const art = appearance ? this.world.tex.classSprite(appearance) : null;
    const look = this.look();
    const key = art?.key ?? JSON.stringify(look);
    if (key === this.lookKey) return;
    this.lookKey = key;
    this.setSprite(art ?? this.world.tex.humanoid(look), art ? 1 : 1.14);
    if (this.state === 'meditate') this.frame('sit');
    else if (this.state === 'channel' || this.state === 'cast') this.frame('cast0');
    else if (this.state === 'dead') this.frame('hurt');
  }

  override anim(base: 'idle' | 'walk'): void {
    if (this.info?.kind !== 'player-art') {
      super.anim(base);
      return;
    }
    this.standingPose();
    const cycle = this.world.time.now * (base === 'walk' ? 0.021 : 0.003);
    const lift = base === 'walk' ? Math.abs(Math.sin(cycle)) * 2.4 : (1 - Math.cos(cycle)) * 0.6;
    this.sprite.setPosition(base === 'walk' ? Math.sin(cycle) * 0.65 : 0, -lift);
  }

  override frame(name: string): void {
    if (this.info?.kind !== 'player-art') {
      super.frame(name);
      return;
    }
    this.sprite.setPosition(0, 0);
    const classId = activeClassAppearance(this.session.state);
    const usesClassAttack = classId !== 'kiemTu' || this.session.equipment.weaponKind() === 'kiem';
    switch (name) {
      case 'atk0': if (usesClassAttack) return this.showPose('windup'); break;
      case 'atk1': return this.showPose(usesClassAttack ? 'slash' : 'command');
      case 'atk2': if (usesClassAttack) return this.showPose('guard'); break;
      case 'cast0': return this.showPose(this.state === 'channel' ? 'focus' : 'cast', classId === 'kiemTu');
      case 'cast1': return this.showPose(this.state === 'channel' ? 'cast' : 'command', classId === 'kiemTu' && this.state === 'channel');
      case 'dash': return this.showPose('dash');
      case 'hurt': return this.showPose('land');
      case 'sit': return this.showPose('meditate', true);
    }
    this.standingPose();
  }

  private standingPose(): void {
    const { x, y } = toScreen(this.dirX, this.dirY);
    const angle = Math.atan2(y, Math.abs(x));
    if (Math.abs(angle) <= Math.PI / 8) return this.showPose('side');
    if (Math.abs(angle) >= 3 * Math.PI / 8) {
      return this.showPose(angle > 0 ? 'f_idle0' : 'back', true);
    }
    this.showPose(angle > 0 ? 'front-diagonal' : 'back-diagonal');
  }

  private showPose(pose: ClassPose, centered = false): void {
    if (this.sprite.frame.name !== pose) this.sprite.setFrame(pose);
    this.sprite.setFlipX(!centered && this.dirX < this.dirY);
  }

  get inCombat(): boolean {
    return this.combatTimer > 0;
  }

  clearCombat(): void {
    this.combatTimer = 0;
  }

  markCombat(): void {
    this.combatTimer = 5;
    if (this.state === 'meditate') this.stopMeditate();
  }

  onDeath(): void {
    this.state = 'dead';
    this.stopMeditate();
    this.frame('hurt');
    this.world.onPlayerDeath();
  }

  /* ───────────────────────── update ───────────────────────── */

  override update(dt: number, input?: PlayerInput): void {
    if (!this.alive) {
      this.sync();
      return;
    }
    this.updateActor(dt);
    const st = this.stats();
    if (this.hp > st.maxHp) this.hp = st.maxHp;
    if (this.mp > st.maxMp) this.mp = st.maxMp;
    if (this.combatTimer > 0) this.combatTimer -= dt;
    this.session.inCombat = this.combatTimer > 0;
    if (this.potionCd > 0) this.potionCd -= dt;
    // regeneration
    const outOfCombat = this.combatTimer <= 0;
    const meditating = this.state === 'meditate';
    const regenMul = (outOfCombat ? 2.2 : 1) * (meditating ? 2.5 : 1) * (this.world.zone.safe && outOfCombat ? 1.8 : 1);
    if (this.hp < st.maxHp) this.hp = Math.min(st.maxHp, this.hp + st.hpRegen * regenMul * dt);
    this.mp = Math.min(st.maxMp, this.mp + st.mpRegen * (meditating ? 3 : outOfCombat ? 1.6 : 1) * dt);
    if (this.dodgeCharges < DODGE.charges) {
      this.dodgeRecharge += dt * (1 + st.dodgeCdr);
      if (this.dodgeRecharge >= DODGE.recharge) {
        this.dodgeRecharge = 0;
        this.dodgeCharges++;
      }
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.locked || !input) {
      if (this.state !== 'meditate' && this.state !== 'channel') {
        this.state = 'idle';
        this.anim('idle');
      }
      this.sync();
      return;
    }
    if (this.busy > 0) {
      this.anim('walk');
      this.sync();
      return;
    }
    if (!this.canAct()) {
      this.frame('hurt');
      this.sync();
      return;
    }
    switch (this.state) {
      case 'dodge': this.updateDodge(dt); break;
      case 'attack': this.updateAttack(dt, input); break;
      case 'cast': this.updateCast(dt); break;
      case 'meditate': this.updateMeditate(dt, input); break;
      case 'channel': this.updateChannel(dt, input); break;
      default: this.updateFree(dt, input, st); break;
    }
    this.sync();
  }

  private updateFree(dt: number, input: PlayerInput, st: Stats): void {
    if (input.dodge && this.dodgeCharges > 0 && this.canMove()) {
      this.startDodge(input);
      return;
    }
    if (input.skill >= 0) {
      const id = this.session.skills.slots[input.skill];
      if (id && this.tryCast(id, input)) return;
    }
    if (input.artifact) {
      const id = this.session.equipment.artifactSkill();
      if (id) {
        if (this.tryCast(id, input)) return;
      } else this.world.dmgText.show(this.x, this.y, 'Chưa có pháp bảo', '#c9c1ae', 0.7);
    }
    if (input.quick >= 0) this.useQuick(input.quick);
    if (input.meditate) {
      this.startMeditate();
      return;
    }
    if (input.attack) {
      this.startAttack(input);
      return;
    }
    const moving = input.moveX !== 0 || input.moveY !== 0;
    if (moving && this.canMove()) {
      const speed = st.moveSpeed * this.world.collision.speedAt(this.x, this.y);
      this.moveBy(input.moveX * speed * dt, input.moveY * speed * dt);
      this.face(input.moveX, input.moveY);
      this.state = 'move';
      this.anim('walk');
    } else {
      this.state = 'idle';
      this.anim('idle');
    }
  }

  /* ── attack combo ── */

  private startAttack(input: PlayerInput): void {
    const def = BASIC_ATTACKS[this.session.equipment.weaponKind()];
    const h = def.combo[this.combo % def.combo.length]!;
    this.currentHit = h;
    this.attackAngle = Math.atan2(input.aimY - this.y, input.aimX - this.x);
    this.face(Math.cos(this.attackAngle), Math.sin(this.attackAngle));
    this.state = 'attack';
    this.actionTime = 0;
    this.hitDone = false;
    this.frame('atk0');
  }

  private updateAttack(dt: number, input: PlayerInput): void {
    const h = this.currentHit!;
    const spd = this.stats().attackSpeed;
    this.actionTime += dt * spd;
    const impact = h.delay * 0.38;
    if (this.actionTime < impact) this.frame('atk0');
    else if (this.actionTime < h.delay * 0.75) this.frame('atk1');
    else this.frame('atk2');
    if (!this.hitDone && this.actionTime >= impact) {
      this.hitDone = true;
      this.performBasicHit(h);
    }
    // slight forward drift sells the swing
    if (this.actionTime < impact && !h.projectile) this.moveBy(Math.cos(this.attackAngle) * 1.4 * dt, Math.sin(this.attackAngle) * 1.4 * dt);
    if (input.dodge && this.dodgeCharges > 0 && this.actionTime > impact) {
      this.startDodge(input);
      return;
    }
    if (this.actionTime >= h.delay) {
      const def = BASIC_ATTACKS[this.session.equipment.weaponKind()];
      this.combo = (this.combo + 1) % def.combo.length;
      this.comboTimer = def.reset;
      this.state = 'idle';
      if (input.attack) this.startAttack(input);
    }
  }

  private performBasicHit(h: BasicHit): void {
    const w = this.world;
    const el = this.session.equipment.weaponElement();
    const tint = el === 'none' ? 0xdfefff : elementTint(el);
    const a = this.attackAngle;
    const hit: HitInfo = { attacker: this, scaling: h.scaling, element: el, knockback: h.knockback, hitstop: h.knockback ? 0.075 : 0.035 };
    this.markCombat();
    if (h.projectile) {
      const n = h.projectile.count ?? 1;
      const spread = ((h.projectile.spread ?? 0) * Math.PI) / 180;
      for (let i = 0; i < n; i++) {
        const ang = a + (n > 1 ? -spread / 2 + (spread * i) / (n - 1) : 0);
        w.addProjectile(new Projectile(w, {
          team: 'player', x: this.x + Math.cos(ang) * 0.5, y: this.y + Math.sin(ang) * 0.5, z: 1, dirX: Math.cos(ang), dirY: Math.sin(ang),
          speed: h.projectile.speed, range: h.projectile.range, radius: h.projectile.radius, hit, key: 'fx_windBlade', tint: el === 'hoa' ? 0xffb070 : 0xd8fff0, scale: 1, reflectable: false,
        }));
      }
      return;
    }
    const hits = w.combat.hitCone('player', this.x, this.y, a, h.range, h.angle, hit);
    switch (h.visual) {
      case 'spin':
        w.fx.slash(this.x, this.y, a, h.range, tint, { wide: true });
        w.fx.slash(this.x, this.y, a + Math.PI, h.range, tint, { wide: true });
        w.fx.ring(this.x, this.y, h.range, tint, 300);
        break;
      case 'punch':
        w.fx.sparks(this.x + Math.cos(a) * 1.1, this.y + Math.sin(a) * 1.1, 1, tint, 3);
        break;
      case 'punchBig':
        w.fx.ring(this.x + Math.cos(a) * 1.2, this.y + Math.sin(a) * 1.2, 1.1, tint, 260);
        w.fx.slash(this.x, this.y, a, h.range, tint, {});
        break;
      default:
        w.fx.slash(this.x, this.y, a, h.range, tint, { wide: h.visual.includes('Big') || h.visual.includes('heavy') || h.visual === 'sweep', flip: this.combo % 2 === 1 });
    }
    if (hits.length && h.knockback) w.fx.shake(0.003, 80);
  }

  /* ── skills ── */

  private tryCast(id: string, input: PlayerInput): boolean {
    const def = getSkill(id);
    const sk = this.session.skills;
    if (!sk.ready(id)) {
      this.world.dmgText.show(this.x, this.y, 'Chưa hồi chiêu', '#c9c1ae', 0.65);
      return false;
    }
    if (this.mp < def.cost) {
      this.world.dmgText.show(this.x, this.y, 'Thiếu linh lực', '#7fb6ff', 0.7);
      return false;
    }
    this.mp -= def.cost;
    sk.trigger(id, def.cooldown);
    this.markCombat();
    this.castAim = { x: input.aimX, y: input.aimY };
    this.face(input.aimX - this.x, input.aimY - this.y);
    if (def.castTime > 0) {
      this.state = 'cast';
      this.castTimer = def.castTime;
      this.castSkill = def;
      this.frame('cast0');
      this.world.fx.glowAt(this.x, this.y, 1.1, elementTint(def.element), 1.2, def.castTime * 1000 + 100);
    } else {
      this.frame('cast1');
      this.fire(def);
      this.state = 'cast';
      this.castTimer = 0.12;
      this.castSkill = null;
    }
    return true;
  }

  private fire(def: SkillDef): void {
    this.world.skills.execute(this, def, this.castAim.x, this.castAim.y, this.session.skills.damageBonus(def));
  }

  private updateCast(dt: number): void {
    this.castTimer -= dt;
    if (this.castTimer <= 0) {
      if (this.castSkill) {
        this.frame('cast1');
        this.fire(this.castSkill);
        this.castSkill = null;
        this.castTimer = 0.12;
        return;
      }
      this.state = 'idle';
    }
  }

  /* ── dodge ── */

  private startDodge(input: PlayerInput): void {
    let dx = input.moveX;
    let dy = input.moveY;
    if (!dx && !dy) {
      dx = input.aimX - this.x;
      dy = input.aimY - this.y;
    }
    const l = Math.hypot(dx, dy) || 1;
    this.dodgeDX = dx / l;
    this.dodgeDY = dy / l;
    this.dodgeT = 0;
    this.dodgeCharges--;
    this.invuln = Math.max(this.invuln, DODGE.iframes);
    this.state = 'dodge';
    this.face(this.dodgeDX, this.dodgeDY);
    if (this.info.kind === 'player-art') this.frame('dash');
    else this.anim('walk');
    this.world.fx.burst(this.x, this.y, 0.3, 0xcfe8ff, 6);
  }

  private updateDodge(dt: number): void {
    const speed = DODGE.distance / DODGE.duration;
    this.dodgeT += dt;
    this.moveBy(this.dodgeDX * speed * dt, this.dodgeDY * speed * dt);
    if (Math.floor(this.dodgeT / 0.04) !== Math.floor((this.dodgeT - dt) / 0.04)) this.world.fx.afterimage(this.sprite);
    if (this.info.kind === 'player-art' && this.dodgeT >= DODGE.duration * 0.8) this.frame('hurt');
    if (this.dodgeT >= DODGE.duration) {
      this.state = 'idle';
    }
  }

  /* ── meditation ── */

  startMeditate(): void {
    if (this.combatTimer > 0) {
      this.world.dmgText.show(this.x, this.y, 'Đang chiến đấu', '#ff9a8a', 0.7);
      return;
    }
    this.session.cultivation.setMeditating(true);
    if (!this.session.cultivation.meditating) return;
    this.state = 'meditate';
    this.frame('sit');
    this.aura = this.world.fx.formation(this.x, this.y, 1.5, 0x9fe8ff, 9999, 0.6, 0.4);
    const s = toScreen(this.x, this.y);
    this.qiEmitter = this.world.add.particles(0, 0, 'fx_mote', {
      lifespan: 1100,
      frequency: 70,
      scale: { start: 0.7, end: 0.15 },
      alpha: { start: 0, end: 0.9 },
      tint: [0x9fe8ff, 0xd8f6ff, 0xe8d8a0],
      blendMode: Phaser.BlendModes.ADD,
      moveToX: s.x,
      moveToY: s.y - 28,
      emitZone: { type: 'edge', source: new Phaser.Geom.Ellipse(s.x, s.y - 20, 230, 120), quantity: 30 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
    }).setDepth(this.view.depth + 5);
  }

  stopMeditate(): void {
    if (this.state === 'meditate') this.state = 'idle';
    this.session.cultivation.setMeditating(false);
    if (this.aura) {
      const a = this.aura;
      this.world.tweens.add({ targets: a, alpha: 0, duration: 300, onComplete: () => a.destroy() });
      this.aura = null;
    }
    if (this.qiEmitter) {
      const e = this.qiEmitter;
      e.stop();
      this.world.time.delayedCall(1200, () => e.destroy());
      this.qiEmitter = null;
    }
  }

  private updateMeditate(dt: number, input: PlayerInput): void {
    if (input.moveX || input.moveY || input.attack || input.skill >= 0 || input.dodge || input.meditate) {
      this.stopMeditate();
      return;
    }
    this.frame('sit');
    this.session.cultivation.tickMeditation(dt, this.world.qiMultiplierAt(this.x, this.y));
  }

  /* ── gathering / channel ── */

  startChannel(obj: InteractableObj, seconds: number): void {
    this.stopMeditate();
    this.channel = { obj, t: 0, total: seconds };
    this.state = 'channel';
    this.face(obj.x - this.x, obj.y - this.y);
    this.frame('cast0');
  }

  private updateChannel(dt: number, input: PlayerInput): void {
    const c = this.channel;
    if (!c) {
      this.state = 'idle';
      return;
    }
    if (input.moveX || input.moveY || input.attack || input.dodge || !c.obj.alive) {
      this.channel = null;
      this.state = 'idle';
      this.world.session.bus.emit('ui:hint', { text: null });
      return;
    }
    c.t += dt;
    this.frame(Math.floor(c.t * 4) % 2 ? 'cast0' : 'cast1');
    if (c.t >= c.total) {
      this.channel = null;
      this.state = 'idle';
      c.obj.complete();
    }
  }

  /* ── consumables ── */

  useQuick(i: number): void {
    const id = this.session.state.quickSlots[i];
    if (!id) return;
    if (this.potionCd > 0) {
      this.world.dmgText.show(this.x, this.y, 'Đan dược chưa hồi', '#c9c1ae', 0.65);
      return;
    }
    if (!this.session.inventory.has(id)) {
      this.world.dmgText.show(this.x, this.y, `Hết ${getItem(id).name}`, '#c9c1ae', 0.65);
      return;
    }
    if (this.session.inventory.use(id)) this.potionCd = 1.2;
  }

  /** Applies combat effects of a used consumable (called on 'item:used'). */
  applyItem(id: string): void {
    const u = getItem(id).use;
    if (!u) return;
    const st = this.stats();
    if (u.heal) this.healBy(st.maxHp * u.heal);
    if (u.mana) {
      this.mp = Math.min(st.maxMp, this.mp + st.maxMp * u.mana);
      this.world.dmgText.show(this.x, this.y, `+${Math.round(st.maxMp * u.mana)}`, '#7fb6ff', 0.85);
    }
    if (u.cure) {
      this.statuses.remove('poison');
      this.statuses.remove('burn');
      this.statuses.remove('bleed');
    }
    if (u.buff) this.statuses.apply(u.buff.status, u.buff.duration, u.buff.power ?? 0);
    this.world.fx.burst(this.x, this.y, 1, u.mana ? 0x7fb6ff : 0x9fff9a, 14);
  }

  /** Writes runtime vitals back to the save. */
  persist(): void {
    const c = this.session.state.character;
    c.hp = Math.max(1, Math.round(this.hp));
    c.mp = Math.round(this.mp);
  }
}
