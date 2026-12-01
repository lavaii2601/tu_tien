import type { Element, MonsterTag, Stats } from '@tmvd/shared';
import Phaser from 'phaser';
import { ART_SCALE, type SpriteInfo } from '../../art/TextureFactory';
import { facesViewer, screenSide } from '../../core/iso';
import { StatusSet, type StatusOwner } from '../combat/Status';
import type { WorldScene } from '../WorldScene';
import { Entity } from './Entity';

export type Team = 'player' | 'enemy' | 'neutral';

const STATUS_TINT: [string, number][] = [
  ['freeze', 0x9fdcff], ['stun', 0xfff0a0], ['root', 0xb8f0a0], ['poison', 0xb8e890], ['burn', 0xffb890], ['bloodRage', 0xff9aa0],
];

/** Combat-capable entity: HP/MP, statuses, knockback, hit flash, facing & animation. */
export abstract class Actor extends Entity implements StatusOwner {
  abstract readonly team: Team;
  hp = 1;
  mp = 0;
  shield = 0;
  level = 1;
  element: Element = 'none';
  tags: MonsterTag[] = [];
  readonly statuses = new StatusSet();
  sprite!: Phaser.GameObjects.Sprite;
  info!: SpriteInfo;
  dirX = 0.7;
  dirY = 0.7;
  kvx = 0;
  kvy = 0;
  invuln = 0;
  flash = 0;
  hitstun = 0;
  /** Controlled by a scripted move (dash/leap): controllers must not steer meanwhile. */
  busy = 0;
  flying = false;
  baseScale = 1;
  private animKey = '';
  private tintKey = 0;

  constructor(world: WorldScene, x: number, y: number, radius: number, shadow: number) {
    super(world, x, y, radius, shadow);
  }

  abstract baseStats(): Stats;
  abstract onDeath(killer: Actor | null): void;

  stats(): Stats {
    const b = this.baseStats();
    const s = this.statuses;
    return {
      ...b,
      atk: b.atk * s.atkMul(),
      def: b.def * s.defMul(),
      dmgReduce: Math.min(0.8, b.dmgReduce + s.dmgReduce()),
      lifesteal: b.lifesteal + s.lifesteal(),
      moveSpeed: b.moveSpeed * s.speedMul(),
    };
  }

  maxHpValue(): number {
    return this.baseStats().maxHp;
  }

  setSprite(info: SpriteInfo, scale = 1): void {
    this.sprite?.destroy();
    this.info = info;
    this.baseScale = scale;
    this.sprite = this.world.add.sprite(0, 0, info.key, info.kind === 'creature' ? 'idle0' : 'f_idle0');
    this.sprite.setOrigin(info.originX, info.originY).setScale(ART_SCALE * scale);
    this.view.addAt(this.sprite, 0);
    this.animKey = '';
    this.anim('idle');
  }

  face(dx: number, dy: number): void {
    if (Math.abs(dx) + Math.abs(dy) < 1e-4) return;
    const l = Math.hypot(dx, dy);
    this.dirX = dx / l;
    this.dirY = dy / l;
    this.sprite?.setFlipX(screenSide(dx, dy) < 0);
  }

  private facingPrefix(): string {
    return facesViewer(this.dirX, this.dirY) ? 'f' : 'b';
  }

  anim(base: 'idle' | 'walk'): void {
    if (!this.sprite) return;
    const key = this.info.kind === 'humanoid' ? `${this.info.key}:${this.facingPrefix()}_${base}` : `${this.info.key}:${base}`;
    if (key !== this.animKey || !this.sprite.anims.isPlaying) {
      this.animKey = key;
      this.sprite.play(key, true);
    }
  }

  frame(name: string): void {
    if (!this.sprite) return;
    this.sprite.anims.stop();
    this.animKey = '';
    this.sprite.setFrame(this.info.kind === 'humanoid' ? `${this.facingPrefix()}_${name}` : name);
  }

  canAct(): boolean {
    return this.alive && !this.statuses.stunned && this.hitstun <= 0;
  }

  canMove(): boolean {
    return this.canAct() && !this.statuses.rooted;
  }

  moveBy(dx: number, dy: number): boolean {
    const r = this.world.collision.move(this.x, this.y, this.radius * 0.7, dx, dy, this.flying);
    this.x = r.x;
    this.y = r.y;
    return r.hit;
  }

  /** Applies final damage (after mitigation). Returns HP actually lost. */
  receive(amount: number, attacker: Actor | null): number {
    if (!this.alive || amount <= 0) return 0;
    let dmg = amount;
    if (this.shield > 0) {
      const absorbed = Math.min(this.shield, dmg);
      this.shield -= absorbed;
      dmg -= absorbed;
      if (this.shield <= 0) this.statuses.remove('shield');
    }
    this.hp -= dmg;
    this.flash = 0.08;
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
      this.onDeath(attacker);
    }
    return dmg;
  }

  takeDot(amount: number, color: string): void {
    if (!this.alive) return;
    const n = Math.max(1, Math.round(amount));
    this.world.dmgText.show(this.x, this.y, `${n}`, color, 0.8);
    this.receive(n, null);
  }

  healBy(amount: number): void {
    if (!this.alive || amount <= 0) return;
    const max = this.stats().maxHp;
    const before = this.hp;
    this.hp = Math.min(max, this.hp + amount);
    const gained = Math.round(this.hp - before);
    if (gained >= 2) this.world.dmgText.show(this.x, this.y, `+${gained}`, '#7fe08a', 0.85);
  }

  updateActor(dt: number): void {
    this.statuses.update(dt, this);
    if (this.invuln > 0) this.invuln -= dt;
    if (this.hitstun > 0) this.hitstun -= dt;
    if (this.busy > 0) this.busy -= dt;
    if (Math.abs(this.kvx) + Math.abs(this.kvy) > 0.05) {
      this.moveBy(this.kvx * dt, this.kvy * dt);
      const decay = Math.pow(0.0008, dt);
      this.kvx *= decay;
      this.kvy *= decay;
    } else {
      this.kvx = 0;
      this.kvy = 0;
    }
    this.updateTint(dt);
  }

  private updateTint(dt: number): void {
    if (!this.sprite) return;
    if (this.flash > 0) {
      this.flash -= dt;
      if (this.tintKey !== -1) {
        this.sprite.setTintFill(0xffffff);
        this.tintKey = -1;
      }
      return;
    }
    let tint = 0;
    for (const [id, c] of STATUS_TINT) {
      if (this.statuses.has(id as never)) {
        tint = c;
        break;
      }
    }
    if (tint !== this.tintKey) {
      this.tintKey = tint;
      if (tint) this.sprite.setTint(tint);
      else this.sprite.clearTint();
    }
  }

  knock(dx: number, dy: number, force: number, poise = 0): void {
    const f = force * (1 - poise);
    if (f <= 0) return;
    const l = Math.hypot(dx, dy) || 1;
    this.kvx += (dx / l) * f * 6;
    this.kvy += (dy / l) * f * 6;
  }
}
