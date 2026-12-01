import type { SkillBehavior, SkillDef } from '@tmvd/shared';
import { clamp } from '../../core/util';
import type { Routine } from '../../core/coroutine';
import type { Actor } from '../entities/Actor';
import type { WorldScene } from '../WorldScene';
import { elementTint, type HitInfo } from './CombatSystem';
import { Hazard, Projectile, SwordSummon } from './Objects';
import { TELE_PLAYER } from './Telegraphs';

const VISUAL: Record<string, { key?: string; tint?: number; scale?: number; trail?: number }> = {
  qiBolt: { key: 'fx_bolt', tint: 0xbfe8ff, scale: 0.9, trail: 0x9fd7ff },
  swordWave: { key: 'fx_crescent', tint: 0xcfe8ff, scale: 1.3 },
  fireball: { key: 'fx_fireball', scale: 1, trail: 0xff8a3a },
  iceShard: { key: 'fx_iceShard', scale: 1 },
  rope: { key: 'fx_rope', scale: 1.1 },
  windBlade: { key: 'fx_windBlade', tint: 0xc8f5e0, scale: 1 },
  venom: { key: 'fx_venom', scale: 1 },
  darkFire: { key: 'fx_darkFire', scale: 1, trail: 0xa050ff },
  arrow: { key: 'fx_arrow', scale: 1, tint: 0xffffff },
  bloodSpear: { key: 'fx_bloodSpear', scale: 1.1, trail: 0xff3a4a },
};

export function projectileVisual(name: string): { key: string; tint?: number; scale: number; trail?: number } {
  const v = VISUAL[name] ?? VISUAL.qiBolt!;
  return { key: v.key ?? 'fx_bolt', tint: v.tint, scale: v.scale ?? 1, trail: v.trail };
}

/** Executes skill behaviors for any caster (player, Tâm Ma mirror). */
export class SkillExecutor {
  constructor(private readonly w: WorldScene) {}

  execute(caster: Actor, skill: SkillDef, aimX: number, aimY: number, bonusPct = 0): void {
    const b = skill.behavior;
    const angle = Math.atan2(aimY - caster.y, aimX - caster.x);
    const hit: HitInfo = {
      attacker: caster, scaling: skill.scaling, element: skill.element, status: skill.status,
      lifesteal: skill.lifesteal, bonusPct, bane: skill.bane,
    };
    const tint = skill.ma ? 0xff3a4a : elementTint(skill.element);
    this.run(caster, b, angle, aimX, aimY, hit, tint);
  }

  private clampPoint(caster: Actor, x: number, y: number, range: number): { x: number; y: number } {
    const dx = x - caster.x;
    const dy = y - caster.y;
    const d = Math.hypot(dx, dy);
    if (d <= range || d === 0) return { x, y };
    return { x: caster.x + (dx / d) * range, y: caster.y + (dy / d) * range };
  }

  private run(caster: Actor, b: SkillBehavior, angle: number, ax: number, ay: number, hit: HitInfo, tint: number): void {
    const w = this.w;
    const team = caster.team;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    switch (b.kind) {
      case 'projectile': {
        const n = b.count ?? 1;
        const spread = ((b.spread ?? 0) * Math.PI) / 180;
        const v = projectileVisual(b.visual);
        for (let i = 0; i < n; i++) {
          const a = angle + (n > 1 ? -spread / 2 + (spread * i) / (n - 1) : 0);
          w.addProjectile(new Projectile(w, {
            team, x: caster.x + Math.cos(a) * 0.5, y: caster.y + Math.sin(a) * 0.5, z: 1, dirX: Math.cos(a), dirY: Math.sin(a),
            speed: b.speed, range: b.range, radius: b.radius, pierce: b.pierce ?? 0,
            hit: { ...hit, knockback: b.knockback }, key: v.key, tint: v.tint, scale: v.scale, trail: v.trail,
            explode: b.explode ? { radius: b.explode, tint } : undefined,
            reflectable: false,
          }));
        }
        if (b.visual === 'swordWave') w.fx.slash(caster.x, caster.y, angle, 2, 0xcfe8ff, { wide: true });
        break;
      }
      case 'melee': {
        const hits = b.hits ?? 1;
        const interval = b.interval ?? 0;
        const doHit = () => {
          w.combat.hitCone(team, caster.x, caster.y, angle, b.range, b.angle, { ...hit, knockback: b.knockback, hitstop: hits > 1 ? 0 : 0.06 });
          if (b.visual === 'flameBreath') {
            for (let k = 0; k < 4; k++) {
              const d = 0.8 + Math.random() * b.range;
              const a = angle + (Math.random() - 0.5) * (b.angle * Math.PI / 180);
              w.fx.burst(caster.x + Math.cos(a) * d, caster.y + Math.sin(a) * d, 0.8, 0xff8a3a, 4);
            }
          } else if (b.visual === 'bloodClaw') {
            w.fx.slash(caster.x, caster.y, angle, b.range, 0xff3a4a, { key: 'fx_claw' });
          } else {
            w.fx.slash(caster.x, caster.y, angle, b.range * 0.9, tint, { wide: true });
            w.fx.ring(caster.x + dirX * 1.2, caster.y + dirY * 1.2, b.range * 0.7, tint, 300);
            w.fx.shake(0.004, 120);
          }
        };
        if (hits <= 1) doHit();
        else w.scripts.run((function* () { for (let i = 0; i < hits; i++) { doHit(); yield interval; } })());
        break;
      }
      case 'dash': {
        const sx = caster.x;
        const sy = caster.y;
        caster.invuln = Math.max(caster.invuln, b.duration + 0.1);
        caster.busy = Math.max(caster.busy, b.duration);
        w.scripts.run(this.moveOver(caster, dirX * b.distance, dirY * b.distance, b.duration, () => {
          w.combat.hitLine(team, sx, sy, caster.x, caster.y, b.width, { ...hit, hitstop: 0.07, shake: 0.004 });
          w.fx.slash(caster.x, caster.y, angle, 2.2, tint, { wide: true });
        }, true));
        break;
      }
      case 'aoe': {
        const p = b.atSelf ? { x: caster.x, y: caster.y } : this.clampPoint(caster, ax, ay, b.range);
        const fire = () => {
          const hits = b.hits ?? 1;
          const one = () => {
            w.combat.hitCircle(team, p.x, p.y, b.radius, { ...hit, knockback: b.knockback, hitstop: 0.05 });
            w.fx.ring(p.x, p.y, b.radius, tint, 380);
            w.fx.burst(p.x, p.y, 0.4, tint, 22);
            if (b.visual === 'vines') this.vines(p.x, p.y, b.radius);
            if (b.visual === 'frostNova') w.fx.glowAt(p.x, p.y, 0.3, 0xbfeaff, b.radius * 1.6, 420);
            if (b.visual === 'bellRing') w.fx.ring(p.x, p.y, b.radius * 1.3, 0xffe08a, 520);
            if (b.visual === 'runeBurst') w.fx.glowAt(p.x, p.y, 0.3, 0x86f2e4, b.radius * 1.4, 380);
            if (b.visual === 'flute') w.fx.ring(p.x, p.y, b.radius * 1.3, 0xb8e8f2, 520);
          };
          if (hits <= 1) one();
          else w.scripts.run((function* () { for (let i = 0; i < hits; i++) { one(); yield b.interval ?? 0.3; } })());
        };
        if (b.delay > 0.06) w.telegraphs.circle(p.x, p.y, b.radius, b.delay, TELE_PLAYER, fire);
        else fire();
        break;
      }
      case 'field': {
        const p = b.atSelf ? { x: caster.x, y: caster.y } : this.clampPoint(caster, ax, ay, b.range);
        w.addHazard(new Hazard(w, {
          team, x: p.x, y: p.y, r: b.radius, duration: b.duration, tick: b.tick, hit,
          visual: b.visual === 'pagoda' ? 'pagoda' : b.visual === 'jadeArray' ? 'jade' : 'fire',
        }));
        break;
      }
      case 'chain': {
        const first = w.combat.inCircle(team, ax, ay, 2.2).concat(w.combat.inCircle(team, caster.x, caster.y, b.range))
          .filter((t) => Math.hypot(t.x - caster.x, t.y - caster.y) <= b.range + t.radius)
          .sort((p, q) => Math.hypot(p.x - ax, p.y - ay) - Math.hypot(q.x - ax, q.y - ay))[0];
        if (!first) {
          const p = this.clampPoint(caster, ax, ay, b.range);
          w.fx.lightning(caster.x, caster.y, 1.2, p.x, p.y, 0.2, 0xd0b0ff);
          break;
        }
        const hitSet = new Set<number>();
        let prev: { x: number; y: number; z: number } = { x: caster.x, y: caster.y, z: 1.2 };
        let cur: Actor | undefined = first;
        let mul = 1;
        for (let j = 0; j <= b.jumps && cur; j++) {
          hitSet.add(cur.uid);
          w.fx.lightning(prev.x, prev.y, prev.z, cur.x, cur.y, 0.9, 0xd0b0ff);
          w.combat.apply(cur, { ...hit, scaling: hit.scaling * mul, hitstop: 0.03 });
          prev = { x: cur.x, y: cur.y, z: 0.9 };
          mul *= 0.85;
          const from: Actor = cur;
          cur = w.combat.inCircle(team, from.x, from.y, b.jumpRange).filter((t) => !hitSet.has(t.uid))
            .sort((p, q) => Math.hypot(p.x - from.x, p.y - from.y) - Math.hypot(q.x - from.x, q.y - from.y))[0];
        }
        break;
      }
      case 'summon': {
        // Ngự Thú's spirit beasts reuse the flying-sword behaviour with a glowing spirit body.
        const beast = b.visual === 'spiritBeast';
        const summonTint = beast ? 0x9ddbec : 0xbfe8ff;
        for (let i = 0; i < b.count; i++) {
          w.addSummon(new SwordSummon(w, caster, i, { duration: b.duration, strikeRange: b.strikeRange, interval: b.strikeInterval, hit, tint: summonTint, texture: beast ? 'fx_glow' : undefined }));
        }
        w.fx.ring(caster.x, caster.y, 1.6, summonTint, 400);
        break;
      }
      case 'buff': {
        const st = caster.stats();
        if (b.selfDamage) {
          caster.hp = Math.max(1, caster.hp - st.maxHp * b.selfDamage);
          w.dmgText.show(caster.x, caster.y, `-${Math.round(st.maxHp * b.selfDamage)}`, '#ff4a5a');
        }
        if (b.shield) {
          caster.shield = Math.max(caster.shield, st.maxHp * b.shield);
          caster.statuses.apply('shield', b.duration, 0);
          this.w.scripts.run((function* () {
            yield b.duration;
            if (!caster.statuses.has('shield')) caster.shield = 0;
          })());
        }
        if (b.status) caster.statuses.apply(b.status, b.duration, b.power ?? 0);
        const aura = b.visual === 'bloodAura' ? 0xff3a4a : b.visual === 'mirrorShield' ? 0xdfe8ff
          : b.visual === 'jadeBarrier' ? 0x86f2e4 : b.visual === 'beastSpirit' ? 0x9ddbec : 0xffd86a;
        w.fx.ring(caster.x, caster.y, 1.4, aura, 420);
        w.fx.glowAt(caster.x, caster.y, 1, aura, 2.2, 600);
        w.fx.burst(caster.x, caster.y, 1, aura, 20);
        break;
      }
      case 'heal': {
        const st = caster.stats();
        caster.healBy(st.maxHp * b.amount * (1 + st.healPower));
        if (b.hot && b.duration) caster.statuses.apply('regen', b.duration, b.hot * (1 + st.healPower));
        if (b.cleanse) caster.statuses.cleanse();
        w.fx.formation(caster.x, caster.y, 1.6, 0x7fe08a, 1.2, 0.8);
        w.fx.burst(caster.x, caster.y, 1, 0x9fff9a, 26);
        break;
      }
      case 'blink': {
        const target = this.clampPoint(caster, ax, ay, b.distance);
        let tx = target.x;
        let ty = target.y;
        for (let k = 0; k < 12 && !w.collision.isFree(tx, ty, caster.radius * 0.7); k++) {
          tx += (caster.x - tx) * 0.15;
          ty += (caster.y - ty) * 0.15;
        }
        const sx = caster.x;
        const sy = caster.y;
        w.fx.lightning(sx, sy, 1, tx, ty, 1, 0xd0b0ff, 3);
        w.fx.burst(sx, sy, 1, 0xd0b0ff, 14);
        caster.x = tx;
        caster.y = ty;
        caster.invuln = Math.max(caster.invuln, 0.2);
        w.combat.hitLine(team, sx, sy, tx, ty, b.trailWidth, { ...hit, hitstop: 0.04 });
        w.fx.burst(tx, ty, 1, 0xd0b0ff, 18);
        w.fx.ring(tx, ty, 1.4, 0xd0b0ff, 300);
        break;
      }
      case 'leap': {
        const target = this.clampPoint(caster, ax, ay, b.range);
        caster.invuln = Math.max(caster.invuln, b.duration);
        caster.busy = Math.max(caster.busy, b.duration);
        w.telegraphs.circle(target.x, target.y, b.radius, b.duration, TELE_PLAYER);
        w.scripts.run(this.leap(caster, target.x, target.y, b.duration, 2.4, () => {
          w.combat.hitCircle(team, caster.x, caster.y, b.radius, { ...hit, knockback: 1.5, hitstop: 0.08, shake: 0.008 });
          w.fx.ring(caster.x, caster.y, b.radius * 1.2, 0xe0b878, 420);
          w.fx.burst(caster.x, caster.y, 0.2, 0xc09a5b, 30);
          w.fx.shake(0.009, 220);
        }));
        break;
      }
    }
  }

  private vines(x: number, y: number, r: number): void {
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * r * 0.8;
      const img = this.w.fx.sprite('fx_vines', x + Math.cos(a) * d, y + Math.sin(a) * d, 0, undefined, 0.8, false).setOrigin(0.5, 1).setAlpha(0);
      this.w.tweens.add({ targets: img, alpha: 1, duration: 150, yoyo: true, hold: 1600, onComplete: () => img.destroy() });
    }
  }

  /** Moves an actor by (dx, dy) over `dur` seconds (collision-aware). */
  *moveOver(a: Actor, dx: number, dy: number, dur: number, onEnd?: () => void, afterimages = false): Routine {
    let t = 0;
    let last = 0;
    let trail = 0;
    while (t < dur) {
      yield;
      const dt = this.w.lastDt;
      t += dt;
      const k = clamp(t / dur, 0, 1);
      const step = k - last;
      last = k;
      a.moveBy(dx * step, dy * step);
      trail -= dt;
      if (afterimages && trail <= 0 && a.sprite) {
        trail = 0.035;
        this.w.fx.afterimage(a.sprite);
      }
    }
    onEnd?.();
  }

  *leap(a: Actor, tx: number, ty: number, dur: number, height: number, onLand?: () => void): Routine {
    const sx = a.x;
    const sy = a.y;
    let t = 0;
    while (t < dur) {
      yield;
      t += this.w.lastDt;
      const k = clamp(t / dur, 0, 1);
      const nx = sx + (tx - sx) * k;
      const ny = sy + (ty - sy) * k;
      if (this.w.collision.isFree(nx, ny, a.radius * 0.5, true)) {
        a.x = nx;
        a.y = ny;
      }
      a.z = Math.sin(k * Math.PI) * height;
    }
    a.z = 0;
    onLand?.();
  }
}
