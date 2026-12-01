import Phaser from 'phaser';
import { ART_SCALE } from '../../art/TextureFactory';
import { depthOf, ellipseRadii, toScreen } from '../../core/iso';
import type { Actor, Team } from '../entities/Actor';
import { GROUND_FX_DEPTH } from '../map/ZoneRenderer';
import type { WorldScene } from '../WorldScene';
import type { HitInfo } from './CombatSystem';
import { screenAngle } from '../fx/Fx';

export interface ProjectileOpts {
  team: Team;
  x: number;
  y: number;
  z?: number;
  dirX: number;
  dirY: number;
  speed: number;
  range: number;
  radius: number;
  pierce?: number;
  hit: HitInfo;
  key: string;
  tint?: number;
  scale?: number;
  additive?: boolean;
  spin?: number;
  explode?: { radius: number; tint: number; hit?: HitInfo };
  trail?: number;
  reflectable?: boolean;
  onHit?: (target: Actor) => void;
}

/** Straight-flying projectile in world space. */
export class Projectile {
  alive = true;
  private traveled = 0;
  private readonly hitSet = new Set<number>();
  private readonly img: Phaser.GameObjects.Image;
  private pierceLeft: number;
  x: number;
  y: number;
  z: number;
  team: Team;
  dirX: number;
  dirY: number;
  private trailTimer = 0;

  constructor(private readonly world: WorldScene, readonly o: ProjectileOpts) {
    this.x = o.x;
    this.y = o.y;
    this.z = o.z ?? 1;
    this.team = o.team;
    const l = Math.hypot(o.dirX, o.dirY) || 1;
    this.dirX = o.dirX / l;
    this.dirY = o.dirY / l;
    this.pierceLeft = o.pierce ?? 0;
    this.img = world.fx.sprite(o.key, this.x, this.y, this.z, o.tint, o.scale ?? 1, o.additive ?? true);
    this.img.setRotation(screenAngle(this.dirX, this.dirY));
  }

  get reflectable(): boolean {
    return this.o.reflectable ?? true;
  }

  reflect(team: Team): void {
    this.team = team;
    this.dirX = -this.dirX;
    this.dirY = -this.dirY;
    this.traveled = 0;
    this.hitSet.clear();
    this.img.setRotation(screenAngle(this.dirX, this.dirY));
    this.world.fx.sparks(this.x, this.y, this.z, 0xd9e6ff, 6);
  }

  update(dt: number): void {
    if (!this.alive) return;
    const step = this.o.speed * dt;
    this.x += this.dirX * step;
    this.y += this.dirY * step;
    this.traveled += step;
    const s = toScreen(this.x, this.y, this.z);
    this.img.setPosition(s.x, s.y).setDepth(depthOf(this.x, this.y) + 6);
    if (this.o.spin) this.img.rotation += this.o.spin * dt;
    if (this.o.trail !== undefined) {
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        this.trailTimer = 0.04;
        this.world.fx.burst(this.x, this.y, this.z, this.o.trail, 1);
      }
    }
    if (this.world.collision.solidAt(this.x, this.y)) {
      this.expire(true);
      return;
    }
    // mirror artifact
    if (this.team === 'enemy' && this.reflectable && this.world.player.statuses.has('reflect') && Math.hypot(this.world.player.x - this.x, this.world.player.y - this.y) < 1.4) {
      this.reflect('player');
      return;
    }
    for (const t of this.world.combat.targetsOf(this.team)) {
      if (this.hitSet.has(t.uid)) continue;
      if (Math.hypot(t.x - this.x, t.y - this.y) > this.o.radius + t.radius) continue;
      this.hitSet.add(t.uid);
      this.world.combat.apply(t, { fromX: this.x - this.dirX, fromY: this.y - this.dirY, ...this.o.hit });
      this.o.onHit?.(t);
      if (this.pierceLeft-- <= 0) {
        this.expire(true);
        return;
      }
    }
    if (this.traveled >= this.o.range) this.expire(!!this.o.explode);
  }

  expire(impact: boolean): void {
    if (!this.alive) return;
    this.alive = false;
    if (impact && this.o.explode) {
      const e = this.o.explode;
      this.world.fx.ring(this.x, this.y, e.radius, e.tint, 320);
      this.world.fx.burst(this.x, this.y, 0.6, e.tint, 18);
      this.world.fx.glowAt(this.x, this.y, 0.5, e.tint, 2.2, 300);
      this.world.combat.hitCircle(this.team, this.x, this.y, e.radius, e.hit ?? this.o.hit);
    } else if (impact) {
      this.world.fx.burst(this.x, this.y, this.z, this.o.tint ?? 0xffffff, 6);
    }
    this.img.destroy();
  }
}

export type HazardVisual = 'fire' | 'poison' | 'pagoda' | 'tornado' | 'blood' | 'vines' | 'frost' | 'thunder' | 'jade';

const HAZARD_TINT: Record<HazardVisual, number> = {
  fire: 0xff7a3a, poison: 0x9fe05a, pagoda: 0xe8c872, tornado: 0xc8b8e8, blood: 0xff3a4a, vines: 0x7fcf6a, frost: 0xbfeaff, thunder: 0xd0b0ff, jade: 0x86f2e4,
};

export interface HazardOpts {
  team: Team;
  x: number;
  y: number;
  r: number;
  duration: number;
  tick: number;
  hit: HitInfo;
  visual: HazardVisual;
  vx?: number;
  vy?: number;
  wander?: boolean;
  follow?: Actor;
}

/** Persistent damaging area (formations, poison pools, tornadoes). */
export class Hazard {
  alive = true;
  private t = 0;
  private tickLeft = 0;
  private readonly parts: Phaser.GameObjects.GameObject[] = [];
  private readonly emitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly sprite: Phaser.GameObjects.Image | null = null;
  x: number;
  y: number;
  private vx: number;
  private vy: number;

  constructor(private readonly world: WorldScene, readonly o: HazardOpts) {
    this.x = o.x;
    this.y = o.y;
    this.vx = o.vx ?? 0;
    this.vy = o.vy ?? 0;
    const tint = HAZARD_TINT[o.visual];
    if (o.visual === 'fire' || o.visual === 'pagoda' || o.visual === 'blood' || o.visual === 'frost' || o.visual === 'jade') {
      this.parts.push(world.fx.formation(o.x, o.y, o.r, tint, o.duration, 0.7, o.visual === 'pagoda' ? -0.5 : 1));
    }
    if (o.visual === 'poison') {
      const s = toScreen(o.x, o.y);
      const { rx, ry } = ellipseRadii(o.r);
      const g = world.add.graphics().setDepth(GROUND_FX_DEPTH + 25);
      g.fillStyle(0x6a9a2a, 0.35);
      g.fillEllipse(s.x, s.y, rx * 2, ry * 2);
      g.fillStyle(0x9fe05a, 0.25);
      g.fillEllipse(s.x, s.y, rx * 1.3, ry * 1.3);
      this.parts.push(g);
    }
    if (o.visual === 'pagoda') {
      this.sprite = world.add.image(0, 0, 'prop_pagoda_0').setOrigin(0.5, 0.9).setScale(ART_SCALE * 0.3).setTint(0xffe8a0);
    }
    if (o.visual === 'tornado') {
      this.sprite = world.add.image(0, 0, 'fx_tornado').setOrigin(0.5, 0.92).setScale(ART_SCALE * 1.2).setBlendMode(Phaser.BlendModes.ADD).setTint(tint);
    }
    const { rx } = ellipseRadii(o.r);
    this.emitter = world.add.particles(0, 0, o.visual === 'fire' ? 'fx_ember' : 'fx_mote', {
      speedY: { min: -60, max: -20 },
      speedX: { min: -12, max: 12 },
      lifespan: { min: 500, max: 1000 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint,
      frequency: o.visual === 'tornado' ? 40 : 90,
      blendMode: Phaser.BlendModes.ADD,
      emitZone: { type: 'random', source: new Phaser.Geom.Ellipse(0, 0, rx * 1.6, rx * 0.8), quantity: 1 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
    });
    this.sync();
  }

  private sync(): void {
    const s = toScreen(this.x, this.y);
    this.emitter.setPosition(s.x, s.y).setDepth(depthOf(this.x, this.y) + 3);
    if (this.sprite) this.sprite.setPosition(s.x, s.y).setDepth(depthOf(this.x, this.y) + 2);
  }

  update(dt: number): void {
    if (!this.alive) return;
    this.t += dt;
    if (this.o.follow?.alive) {
      this.x = this.o.follow.x;
      this.y = this.o.follow.y;
    } else if (this.o.wander) {
      const p = this.world.player;
      const dx = p.x - this.x;
      const dy = p.y - this.y;
      const l = Math.hypot(dx, dy) || 1;
      this.vx += (dx / l) * dt * 1.6 + (Math.random() - 0.5) * dt * 6;
      this.vy += (dy / l) * dt * 1.6 + (Math.random() - 0.5) * dt * 6;
      const sp = Math.hypot(this.vx, this.vy);
      if (sp > 2.2) {
        this.vx = (this.vx / sp) * 2.2;
        this.vy = (this.vy / sp) * 2.2;
      }
    }
    if (this.vx || this.vy) {
      const nx = this.x + this.vx * dt;
      const ny = this.y + this.vy * dt;
      if (!this.world.collision.blockedAt(nx, ny, true)) {
        this.x = nx;
        this.y = ny;
      } else {
        this.vx = -this.vx;
        this.vy = -this.vy;
      }
    }
    if (this.sprite && this.o.visual === 'tornado') this.sprite.setScale(ART_SCALE * (1.2 + Math.sin(this.t * 9) * 0.06), ART_SCALE * 1.2);
    this.sync();
    this.tickLeft -= dt;
    if (this.tickLeft <= 0) {
      this.tickLeft += this.o.tick;
      this.world.combat.hitCircle(this.o.team, this.x, this.y, this.o.r, { ...this.o.hit, knockback: this.o.hit.knockback ?? 0 });
    }
    if (this.t >= this.o.duration) this.destroy();
  }

  destroy(): void {
    if (!this.alive) return;
    this.alive = false;
    this.emitter.stop();
    this.world.time.delayedCall(1100, () => this.emitter.destroy());
    this.sprite?.destroy();
    for (const p of this.parts) if (p.active) (p as Phaser.GameObjects.Graphics).destroy();
  }
}

/** Orbiting flying sword that darts at nearby enemies (Ngự Kiếm Thuật, boss swords). */
export class SwordSummon {
  alive = true;
  private readonly img: Phaser.GameObjects.Image;
  private x: number;
  private y: number;
  private z = 1.4;
  private t = 0;
  private strikeCd: number;
  private target: Actor | null = null;
  private mode: 'orbit' | 'strike' | 'return' = 'orbit';

  constructor(
    private readonly world: WorldScene,
    private readonly owner: Actor,
    private readonly phase: number,
    private readonly o: { duration: number; strikeRange: number; interval: number; hit: HitInfo; tint: number; texture?: string },
  ) {
    this.x = owner.x;
    this.y = owner.y;
    this.strikeCd = o.interval * (0.3 + phase * 0.25);
    this.img = world.fx.sprite(o.texture ?? 'fx_flyingSword', this.x, this.y, this.z, o.tint, 1);
  }

  update(dt: number): void {
    if (!this.alive) return;
    this.t += dt;
    if (!this.owner.alive || this.t >= this.o.duration) {
      this.destroy();
      return;
    }
    const team = this.owner.team;
    if (this.mode === 'orbit') {
      const a = this.t * 2.6 + this.phase * ((Math.PI * 2) / 3);
      const tx = this.owner.x + Math.cos(a) * 1.1;
      const ty = this.owner.y + Math.sin(a) * 1.1;
      this.x += (tx - this.x) * Math.min(1, dt * 12);
      this.y += (ty - this.y) * Math.min(1, dt * 12);
      this.z = 1.5 + Math.sin(this.t * 4 + this.phase) * 0.15;
      this.strikeCd -= dt;
      if (this.strikeCd <= 0) {
        const foes = this.world.combat.inCircle(team, this.owner.x, this.owner.y, this.o.strikeRange);
        if (foes.length) {
          this.target = foes[Math.floor(Math.random() * foes.length)]!;
          this.mode = 'strike';
        }
        this.strikeCd = this.o.interval;
      }
      this.img.setRotation(screenAngleTo(this.x, this.y, this.owner.x + Math.cos(this.t * 2.6 + this.phase * 2.1 + 1.6), this.owner.y + Math.sin(this.t * 2.6 + this.phase * 2.1 + 1.6)));
    } else if (this.mode === 'strike') {
      const tg = this.target;
      if (!tg || !tg.alive) {
        this.mode = 'return';
      } else {
        const dx = tg.x - this.x;
        const dy = tg.y - this.y;
        const d = Math.hypot(dx, dy);
        this.img.setRotation(screenAngle(dx, dy));
        const step = 16 * dt;
        if (d <= step + tg.radius) {
          this.world.combat.apply(tg, { ...this.o.hit, fromX: this.x, fromY: this.y });
          this.world.fx.slash(tg.x, tg.y, Math.atan2(dy, dx), 1.2, this.o.tint, { dur: 160 });
          this.mode = 'return';
        } else {
          this.x += (dx / d) * step;
          this.y += (dy / d) * step;
          this.z += (0.8 - this.z) * Math.min(1, dt * 8);
        }
      }
    } else {
      const dx = this.owner.x - this.x;
      const dy = this.owner.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d < 1.3) this.mode = 'orbit';
      else {
        this.x += (dx / d) * 14 * dt;
        this.y += (dy / d) * 14 * dt;
        this.img.setRotation(screenAngle(dx, dy));
      }
    }
    const s = toScreen(this.x, this.y, this.z);
    this.img.setPosition(s.x, s.y).setDepth(depthOf(this.x, this.y) + 8);
  }

  destroy(): void {
    if (!this.alive) return;
    this.alive = false;
    this.world.fx.burst(this.x, this.y, this.z, this.o.tint, 8);
    this.img.destroy();
  }
}

function screenAngleTo(x1: number, y1: number, x2: number, y2: number): number {
  return screenAngle(x2 - x1, y2 - y1);
}
