import { getMonster, getSkill, type MonsterDef, type MonsterVisual } from '@tmvd/shared';
import type { Routine } from '../../core/coroutine';
import { clamp } from '../../core/util';
import type { HitInfo } from '../combat/CombatSystem';
import { Hazard, Projectile, SwordSummon } from '../combat/Objects';
import { projectileVisual } from '../combat/SkillExecutor';
import { TELE_ENEMY, TELE_SAFE } from '../combat/Telegraphs';
import type { Monster } from '../entities/Monster';
import type { WorldScene } from '../WorldScene';
import type { BossController } from './BossController';

/** Helpers available to every boss pattern. */
export interface BossCtx {
  readonly m: Monster;
  readonly ctl: BossController;
  readonly w: WorldScene;
  sp(): number;
  aim(): number;
  dist(): number;
  hit(scaling: number, extra?: Partial<HitInfo>): HitInfo;
  stepToward(x: number, y: number, dt: number, speedMul: number, stop: number): boolean;
  approach(stop: number, maxTime: number, speedMul?: number): Routine;
  dash(angle: number, len: number, dur: number, width: number, scaling: number, extra?: Partial<HitInfo>): Routine;
  leap(x: number, y: number, dur: number, height: number): Routine;
  t(seconds: number): number;
  say(text: string): void;
  near(r: number): { x: number; y: number };
}

export function makeCtx(m: Monster, ctl: BossController): BossCtx {
  const ctx: BossCtx = {
    m, ctl,
    get w() { return m.world; },
    sp: () => ctl.speedMul(),
    aim: () => Math.atan2(m.world.player.y - m.y, m.world.player.x - m.x),
    dist: () => Math.hypot(m.world.player.x - m.x, m.world.player.y - m.y),
    hit: (scaling, extra = {}) => ({ attacker: m, scaling, element: m.element, ...extra }),
    stepToward(x, y, dt, speedMul, stop) {
      const d = Math.hypot(x - m.x, y - m.y);
      if (d <= stop) {
        m.face(x - m.x, y - m.y);
        m.anim('idle');
        return true;
      }
      const sp = m.stats().moveSpeed * speedMul * ctl.speedMul();
      m.moveBy(((x - m.x) / d) * sp * dt, ((y - m.y) / d) * sp * dt);
      m.face(x - m.x, y - m.y);
      m.anim('walk');
      return false;
    },
    *approach(stop, maxTime, speedMul = 1) {
      let t = 0;
      while (t < maxTime) {
        const p = m.world.player;
        if (ctx.stepToward(p.x, p.y, m.world.lastDt, speedMul, stop)) return;
        t += m.world.lastDt;
        yield;
      }
    },
    *dash(angle, len, dur, width, scaling, extra = {}) {
      const sx = m.x;
      const sy = m.y;
      m.face(Math.cos(angle), Math.sin(angle));
      m.frame('atk1');
      yield* m.world.skills.moveOver(m, Math.cos(angle) * len, Math.sin(angle) * len, dur, undefined, true);
      m.world.combat.hitLine('enemy', sx, sy, m.x, m.y, width, ctx.hit(scaling, { knockback: 1.6, ...extra }));
    },
    *leap(x, y, dur, height) {
      yield* m.world.skills.leap(m, x, y, dur, height);
    },
    t: (s) => s / ctl.speedMul(),
    say: (text) => m.world.dmgText.say(m.x, m.y, text, '#ffcf7a', 3.4),
    near(r) {
      const p = m.world.player;
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * r;
      return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
    },
  };
  return ctx;
}

/** Patterns that run once per fight (phase mechanics). */
export const ONCE_PATTERNS: ReadonlySet<string> = new Set(['mh_pillars']);

const ORB: MonsterDef = {
  id: 'huyetChau', name: 'Huyết Châu', level: 6, element: 'none', ai: 'passive', desc: 'Huyết trận ngưng tụ thành châu.',
  hpMul: 1.6, atkMul: 0, defMul: 0.6, speed: 0, radius: 0.5, aggro: 0, leash: 0, poise: 1, attacks: [], drops: [],
  visual: { body: 'wisp', scale: 1.1, color: '#c0182a', color2: '#ff9aa8', glow: '#ff2a3a' },
};

function clone(def: MonsterDef, visual: MonsterVisual): MonsterDef {
  return {
    ...def, id: 'tamMaAnh', name: 'Tâm Ma Phân Thân', ai: 'melee', hpMul: 1.2, speed: 4, aggro: 30, leash: 0, boss: undefined, visual,
    attacks: [{ id: 'slash', kind: 'melee', range: 1.5, angle: 90, windup: 0.4, cooldown: 1.4, scaling: 0.8 }],
  };
}

/* ───────────────────────── helpers ───────────────────────── */

function* swing(c: BossCtx, range: number, arc: number, windup: number, scaling: number, tint = 0xffd0c0, extra: Partial<HitInfo> = {}): Routine {
  const a = c.aim();
  c.m.face(Math.cos(a), Math.sin(a));
  c.m.frame('atk0');
  c.w.telegraphs.cone(c.m.x, c.m.y, a, range, arc, c.t(windup), TELE_ENEMY);
  yield c.t(windup);
  c.m.frame('atk1');
  c.w.combat.hitCone('enemy', c.m.x, c.m.y, a, range, arc, c.hit(scaling, extra));
  c.w.fx.slash(c.m.x, c.m.y, a, range, tint, { wide: arc > 120 });
}

function* lineAttack(c: BossCtx, len: number, width: number, windup: number, scaling: number, dashDur: number): Routine {
  const a = c.aim();
  c.w.telegraphs.line(c.m.x, c.m.y, a, len, width, c.t(windup));
  c.m.frame('atk0');
  yield c.t(windup);
  yield* c.dash(a, len, dashDur, width, scaling);
}

function* circles(c: BossCtx, n: number, r: number, spread: number, windup: number, gap: number, scaling: number, tint: number, onHit?: (x: number, y: number) => void): Routine {
  for (let i = 0; i < n; i++) {
    const pt = i === 0 ? { x: c.w.player.x, y: c.w.player.y } : c.near(spread);
    c.w.telegraphs.circle(pt.x, pt.y, r, c.t(windup), TELE_ENEMY, () => {
      c.w.combat.hitCircle('enemy', pt.x, pt.y, r, c.hit(scaling));
      c.w.fx.burst(pt.x, pt.y, 0.3, tint, 14);
      c.w.fx.ring(pt.x, pt.y, r, tint, 280);
      onHit?.(pt.x, pt.y);
    });
    yield c.t(gap);
  }
  yield c.t(windup);
}

function swordDrop(w: WorldScene, x: number, y: number, tint = 0xcfe8ff): void {
  const img = w.fx.sprite('fx_flyingSword', x, y, 7, tint, 1.3);
  img.setRotation(Math.PI / 2);
  const end = img.y + 7 * 30;
  w.tweens.add({ targets: img, y: end, duration: 140, ease: 'Quad.easeIn', onComplete: () => {
    w.fx.sparks(x, y, 0.2, tint, 6);
    w.tweens.add({ targets: img, alpha: 0, duration: 300, onComplete: () => img.destroy() });
  } });
}

/* ───────────────────────── patterns ───────────────────────── */

export const PATTERNS: Record<string, (c: BossCtx) => Routine> = {
  /* Huyết Nhãn Lang Vương */
  *lv_bite(c) {
    yield* c.approach(2.3, 2.5, 1.1);
    for (let i = 0; i < 2; i++) {
      yield* swing(c, 2.7, 100, 0.45, 1.1, 0xff8a8a);
      yield c.t(0.22);
    }
  },
  *lv_lunge(c) {
    yield* lineAttack(c, 6, 1.6, 0.7, 1.5, 0.3);
  },
  *lv_lunge3(c) {
    for (let i = 0; i < 3; i++) {
      yield* lineAttack(c, 5.5, 1.6, 0.5, 1.3, 0.26);
      yield c.t(0.2);
    }
  },
  *lv_claws(c) {
    yield* c.approach(2.6, 2.5, 1.1);
    yield* swing(c, 3.5, 160, 0.75, 1.8, 0xff5a5a);
    c.w.fx.shake(0.006, 180);
    yield c.t(0.4);
  },
  *lv_howl(c) {
    c.say('Hú—!!!');
    c.w.telegraphs.circle(c.m.x, c.m.y, 3.2, c.t(0.6));
    yield c.t(0.6);
    c.w.combat.hitCircle('enemy', c.m.x, c.m.y, 3.2, c.hit(0.6, { knockback: 2.4 }));
    c.w.fx.ring(c.m.x, c.m.y, 3.4, 0xff5a5a, 500);
    for (let i = 0; i < 2; i++) {
      const pos = c.w.collision.randomFreeNear(c.m.x, c.m.y, 3);
      c.ctl.minions.push(c.w.spawnMonster(getMonster('daLang'), pos.x, pos.y, { level: 2, summoned: true }));
    }
    yield c.t(0.6);
  },
  *lv_bloodMoon(c) {
    c.say('Huyết Nguyệt!');
    yield* circles(c, 5, 1.6, 1.2, 0.8, 0.45, 1.3, 0xff3a4a);
  },

  /* Đồ Cương — Trại chủ */
  *tc_cleave(c) {
    yield* c.approach(2.4, 2.5);
    yield* swing(c, 3, 120, 0.6, 1.6, 0xffe0c0);
    yield c.t(0.15);
    const a = c.aim();
    c.w.telegraphs.line(c.m.x, c.m.y, a, 5, 1.2, c.t(0.5));
    yield c.t(0.5);
    c.w.combat.hitLine('enemy', c.m.x, c.m.y, c.m.x + Math.cos(a) * 5, c.m.y + Math.sin(a) * 5, 1.2, c.hit(1.4, { knockback: 1.2 }));
    c.w.fx.slash(c.m.x + Math.cos(a) * 2, c.m.y + Math.sin(a) * 2, a, 3, 0xffe0c0, { wide: true });
  },
  *tc_spin(c) {
    c.say('Hắc Phong Toàn!');
    let t = 0;
    let tick = 0;
    while (t < 2.6) {
      const dt = c.w.lastDt;
      t += dt;
      tick -= dt;
      c.stepToward(c.w.player.x, c.w.player.y, dt, 0.55, 0.5);
      c.m.frame(Math.floor(t * 10) % 2 ? 'atk1' : 'atk2');
      if (tick <= 0) {
        tick = 0.32;
        c.w.telegraphs.circle(c.m.x, c.m.y, 2.1, 0.12);
        c.w.combat.hitCircle('enemy', c.m.x, c.m.y, 2.1, c.hit(0.5, { knockback: 0.8 }));
        c.w.fx.slash(c.m.x, c.m.y, t * 9, 2, 0xc8b8e8, { wide: true, dur: 160 });
      }
      yield;
    }
    yield c.t(0.6);
  },
  *tc_bomb(c) {
    c.m.frame('atk1');
    yield* circles(c, 4, 1.5, 2.2, 1.0, 0.22, 1.4, 0xff8a3a, () => c.w.fx.shake(0.004, 100));
  },
  *tc_charge(c) {
    const a = c.aim();
    c.w.telegraphs.line(c.m.x, c.m.y, a, 8, 1.4, c.t(0.8));
    c.m.frame('atk0');
    yield c.t(0.8);
    const sx = c.m.x;
    const sy = c.m.y;
    yield* c.w.skills.moveOver(c.m, Math.cos(a) * 8, Math.sin(a) * 8, 0.55, undefined, true);
    c.w.combat.hitLine('enemy', sx, sy, c.m.x, c.m.y, 1.4, c.hit(1.8, { knockback: 2.5 }));
    if (Math.hypot(c.m.x - sx, c.m.y - sy) < 7) {
      c.m.statuses.apply('stun', 1.3);
      c.say('Hự…!');
      c.w.fx.shake(0.008, 220);
    }
    yield c.t(0.5);
  },
  *tc_tornado(c) {
    c.say('Hắc Phong Phù — khởi!');
    for (let i = 0; i < 3; i++) {
      const pos = c.w.collision.randomFreeNear(c.m.x, c.m.y, 3);
      const h = new Hazard(c.w, { team: 'enemy', x: pos.x, y: pos.y, r: 0.9, duration: 9, tick: 0.5, hit: c.hit(0.35, { knockback: 1.2 }), visual: 'tornado', wander: true });
      c.w.addHazard(h);
      c.ctl.hazards.push(h);
    }
    yield c.t(1);
  },

  /* Thanh Lân Mãng Vương */
  *mv_tail(c) {
    yield* c.approach(3, 2);
    yield* swing(c, 3.8, 200, 0.9, 1.6, 0x9fe05a, { knockback: 2 });
  },
  *mv_spit(c) {
    const a = c.aim();
    c.m.frame('atk0');
    yield c.t(0.5);
    c.m.frame('atk1');
    for (let i = -1; i <= 1; i++) {
      const aa = a + i * 0.35;
      c.w.addProjectile(new Projectile(c.w, {
        team: 'enemy', x: c.m.x, y: c.m.y, z: 1.2, dirX: Math.cos(aa), dirY: Math.sin(aa), speed: 8, range: 6, radius: 0.4,
        hit: c.hit(1, { status: { id: 'poison', chance: 0.8, duration: 4, power: 0.1 } }), key: 'fx_venom', scale: 1.4,
      }));
      const px = c.m.x + Math.cos(aa) * 6;
      const py = c.m.y + Math.sin(aa) * 6;
      c.w.time.delayedCall(750, () => {
        const h = new Hazard(c.w, { team: 'enemy', x: px, y: py, r: 1.3, duration: 6, tick: 0.6, hit: c.hit(0.25, { status: { id: 'poison', chance: 0.6, duration: 3, power: 0.08 } }), visual: 'poison' });
        c.w.addHazard(h);
        c.ctl.hazards.push(h);
      });
    }
    yield c.t(0.8);
  },
  *mv_burrow(c) {
    c.m.targetable = false;
    c.m.sprite.setAlpha(0.15);
    c.w.fx.burst(c.m.x, c.m.y, 0.2, 0x7a6a4a, 24);
    let t = 0;
    while (t < 1.1) {
      t += c.w.lastDt;
      c.stepToward(c.w.player.x, c.w.player.y, c.w.lastDt, 1.6, 0.3);
      yield;
    }
    const tx = c.w.player.x;
    const ty = c.w.player.y;
    c.w.telegraphs.circle(tx, ty, 2.2, c.t(0.9));
    yield c.t(0.9);
    c.m.x = tx;
    c.m.y = ty;
    c.m.targetable = true;
    c.m.sprite.setAlpha(1);
    c.w.combat.hitCircle('enemy', tx, ty, 2.2, c.hit(2, { knockback: 2.2 }));
    c.w.fx.burst(tx, ty, 0.3, 0x7a6a4a, 30);
    c.w.fx.shake(0.01, 260);
    yield c.t(0.8);
  },
  *mv_poisonRing(c) {
    c.say('Xì—!');
    c.w.telegraphs.ring(c.m.x, c.m.y, 3.5, 13, c.t(1.7));
    c.w.telegraphs.circle(c.m.x, c.m.y, 3.4, c.t(1.7), TELE_SAFE);
    yield c.t(1.7);
    c.w.combat.hitRing('enemy', c.m.x, c.m.y, 3.5, 13, c.hit(1.5, { status: { id: 'poison', chance: 1, duration: 5, power: 0.1 } }));
    c.w.fx.ring(c.m.x, c.m.y, 10, 0x9fe05a, 700, 0.05, 0.4);
    yield c.t(0.6);
  },

  /* Mạc Huyền */
  *mh_bloodSpear(c) {
    for (let i = 0; i < 3; i++) {
      const a = c.aim();
      c.w.telegraphs.line(c.m.x, c.m.y, a, 9, 1, c.t(0.55));
      c.m.frame('cast0');
      yield c.t(0.3);
      const sx = c.m.x;
      const sy = c.m.y;
      c.w.time.delayedCall(c.t(0.25) * 1000, () => {
        c.w.combat.hitLine('enemy', sx, sy, sx + Math.cos(a) * 9, sy + Math.sin(a) * 9, 1, c.hit(1.4, { status: { id: 'bleed', chance: 0.5, duration: 3, power: 0.12 } }));
        c.w.addProjectile(new Projectile(c.w, { team: 'enemy', x: sx, y: sy, z: 1, dirX: Math.cos(a), dirY: Math.sin(a), speed: 30, range: 9, radius: 0.01, hit: c.hit(0), key: 'fx_bloodSpear', scale: 1.3, reflectable: false }));
      });
      c.m.frame('cast1');
      yield c.t(0.3);
    }
  },
  *mh_bloodNova(c) {
    c.m.frame('cast1');
    c.w.telegraphs.circle(c.m.x, c.m.y, 3.2, c.t(0.8));
    yield c.t(0.8);
    c.w.combat.hitCircle('enemy', c.m.x, c.m.y, 3.2, c.hit(1.6, { knockback: 1.6, status: { id: 'bleed', chance: 0.7, duration: 3, power: 0.12 } }));
    c.w.fx.ring(c.m.x, c.m.y, 3.4, 0xff3a4a, 450);
    c.w.fx.burst(c.m.x, c.m.y, 0.5, 0xff3a4a, 30);
  },
  *mh_summon(c) {
    c.say('Các con… đứng dậy cho ta!');
    c.m.frame('cast1');
    yield c.t(0.6);
    for (let i = 0; i < 2; i++) {
      const pos = c.w.collision.randomFreeNear(c.m.x, c.m.y, 3);
      c.w.fx.formation(pos.x, pos.y, 1, 0xff3a4a, 1.2);
      c.ctl.minions.push(c.w.spawnMonster(getMonster('huyetKhoi'), pos.x, pos.y, { summoned: true }));
    }
    yield c.t(0.6);
  },
  *mh_blink(c) {
    c.w.fx.burst(c.m.x, c.m.y, 1, 0xff3a4a, 20);
    const p = c.w.player;
    const a = Math.random() * Math.PI * 2;
    const pos = c.w.collision.randomFreeNear(p.x + Math.cos(a) * 3.5, p.y + Math.sin(a) * 3.5, 1);
    c.m.x = pos.x;
    c.m.y = pos.y;
    c.w.fx.burst(c.m.x, c.m.y, 1, 0xff3a4a, 20);
    c.w.telegraphs.circle(c.m.x, c.m.y, 1.8, c.t(0.5));
    yield c.t(0.5);
    c.w.combat.hitCircle('enemy', c.m.x, c.m.y, 1.8, c.hit(1, { knockback: 1 }));
    c.w.fx.ring(c.m.x, c.m.y, 1.8, 0xff3a4a, 300);
  },
  *mh_pillars(c) {
    const w = c.w;
    const center = w.zone.points.macSpawn ?? { x: c.m.x, y: c.m.y };
    c.m.statuses.apply('invuln', 999);
    c.say('Huyết trận — khởi!');
    yield* c.leap(center.x, center.y, 0.6, 2);
    const orbs: Monster[] = [];
    for (const [dx, dy] of [[-5, -5], [5, -5], [-5, 5], [5, 5]] as const) {
      const pos = w.collision.randomFreeNear(center.x + dx, center.y + dy, 0.8);
      const orb = w.spawnMonster(ORB, pos.x, pos.y, { summoned: true });
      orbs.push(orb);
      c.ctl.minions.push(orb);
      w.fx.beam(pos.x, pos.y, 0xff3a4a, 900);
    }
    w.session.toast('Phá hủy bốn Huyết Châu để phá trận!', 'quest');
    let rain = 1.5;
    while (orbs.some((o) => o.alive)) {
      const dt = w.lastDt;
      rain -= dt;
      c.m.frame('cast1');
      if (rain <= 0) {
        rain = 2.6;
        for (const o of orbs) if (o.alive) w.fx.lightning(o.x, o.y, 1, c.m.x, c.m.y, 1.4, 0xff3a4a, 2, 300);
        for (let i = 0; i < 3; i++) {
          const pt = c.near(2.5);
          w.telegraphs.circle(pt.x, pt.y, 1.4, 0.9, TELE_ENEMY, () => {
            w.combat.hitCircle('enemy', pt.x, pt.y, 1.4, c.hit(0.9));
            w.fx.burst(pt.x, pt.y, 0.3, 0xff3a4a, 12);
          });
        }
      }
      yield;
    }
    c.m.statuses.remove('invuln');
    c.m.statuses.apply('stun', 2.2);
    c.say('Không… trận pháp của ta!');
    w.fx.shake(0.01, 300);
    yield c.t(0.5);
  },
  *mh_bloodRain(c) {
    c.say('Huyết hải vô biên!');
    c.m.frame('cast1');
    yield* circles(c, 10, 1.4, 5, 1, 0.12, 1.2, 0xff3a4a);
  },

  /* Vô Danh Kiếm Linh */
  *kl_swordRain(c) {
    yield* circles(c, 10, 1.2, 4.5, 0.85, 0.14, 1.3, 0xcfe8ff, (x, y) => swordDrop(c.w, x, y));
  },
  *kl_dash(c) {
    for (let i = 0; i < 3; i++) {
      yield* lineAttack(c, 10, 1.1, 0.45, 1.6, 0.25);
      yield c.t(0.15);
    }
  },
  *kl_ring(c) {
    const cx = c.m.x;
    const cy = c.m.y;
    const bands: [number, number][] = [[0.8, 2], [2.6, 3.8], [4.4, 5.6], [6.2, 7.4]];
    bands.forEach(([r1, r2], i) => {
      c.w.time.delayedCall(c.t(i * 0.35) * 1000, () => {
        c.w.telegraphs.ring(cx, cy, r1, r2, c.t(0.6), TELE_ENEMY, () => {
          c.w.combat.hitRing('enemy', cx, cy, r1, r2, c.hit(1.2));
          c.w.fx.ring(cx, cy, (r1 + r2) / 2, 0xcfe8ff, 300, 0.05, 0.9);
        });
      });
    });
    yield c.t(0.35 * 4 + 0.7);
  },
  *kl_beams(c) {
    let base = Math.random() * Math.PI;
    for (let cyc = 0; cyc < 2; cyc++) {
      for (let k = 0; k < 4; k++) {
        const a = base + (k * Math.PI) / 2;
        c.w.telegraphs.line(c.m.x, c.m.y, a, 12, 1.2, c.t(0.9), TELE_ENEMY, () => {
          c.w.combat.hitLine('enemy', c.m.x, c.m.y, c.m.x + Math.cos(a) * 12, c.m.y + Math.sin(a) * 12, 1.2, c.hit(1.5));
          c.w.fx.lightning(c.m.x, c.m.y, 1, c.m.x + Math.cos(a) * 12, c.m.y + Math.sin(a) * 12, 0.5, 0xcfe8ff, 3, 300);
        });
      }
      yield c.t(1.1);
      base += Math.PI / 4;
    }
  },
  *kl_vanKiem(c) {
    const w = c.w;
    const arena = w.zone.points.kiemLinhSpawn ?? { x: c.m.x, y: c.m.y };
    c.say('Vạn Kiếm — Quy Tông!');
    c.m.statuses.apply('invuln', 3);
    const safes: { x: number; y: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.random();
      safes.push(w.collision.randomFreeNear(arena.x + Math.cos(a) * 4.5, arena.y + Math.sin(a) * 4.5, 1));
    }
    for (const s of safes) w.telegraphs.circle(s.x, s.y, 1.5, c.t(2.4), TELE_SAFE);
    w.telegraphs.circle(arena.x, arena.y, 9, c.t(2.4));
    let t = 0;
    while (t < c.t(2.4)) {
      t += w.lastDt;
      if (Math.random() < 0.5) swordDrop(w, arena.x + (Math.random() - 0.5) * 16, arena.y + (Math.random() - 0.5) * 16);
      yield;
    }
    const p = w.player;
    if (!safes.some((s) => Math.hypot(p.x - s.x, p.y - s.y) <= 1.5 + p.radius)) w.combat.apply(p, c.hit(2.6));
    for (let i = 0; i < 30; i++) swordDrop(w, arena.x + (Math.random() - 0.5) * 18, arena.y + (Math.random() - 0.5) * 18);
    w.fx.shake(0.012, 400);
    c.m.statuses.apply('stun', 1.6);
    yield 1.6;
  },

  /* Triệu Phong (luận võ) */
  *tp_slash(c) {
    yield* c.approach(2, 2);
    for (let i = 0; i < 2; i++) {
      yield* swing(c, 2.2, 110, 0.4, 1.1, 0xcfe8ff);
      yield c.t(0.2);
    }
  },
  *tp_wave(c) {
    const a = c.aim();
    c.w.telegraphs.line(c.m.x, c.m.y, a, 7, 1.2, c.t(0.5));
    c.m.frame('atk0');
    yield c.t(0.5);
    c.m.frame('atk1');
    c.w.addProjectile(new Projectile(c.w, { team: 'enemy', x: c.m.x, y: c.m.y, z: 1, dirX: Math.cos(a), dirY: Math.sin(a), speed: 11, range: 7.5, radius: 0.6, pierce: 9, hit: c.hit(1.3), key: 'fx_crescent', tint: 0xcfe8ff, scale: 1.2 }));
    yield c.t(0.4);
  },
  *tp_dash(c) {
    yield* lineAttack(c, 6, 0.9, 0.45, 1.4, 0.2);
    yield c.t(0.3);
  },
  *tp_swords(c) {
    c.say('Ngự Kiếm!');
    for (let i = 0; i < 3; i++) {
      const s = new SwordSummon(c.w, c.m, i, { duration: 8, strikeRange: 6, interval: 1.2, hit: c.hit(0.6), tint: 0x9fd7ff });
      c.w.addSummon(s);
      c.ctl.summons.push(s);
    }
    yield c.t(0.6);
  },

  /* Tâm Ma */
  *tm_mirror(c) {
    const slots = c.w.session.state.skillSlots.filter((s): s is string => !!s);
    const id = slots.length ? slots[Math.floor(Math.random() * slots.length)]! : 'linhKhiDan';
    const def = getSkill(id);
    c.m.frame('cast0');
    c.w.fx.glowAt(c.m.x, c.m.y, 1, 0xb06aff, 1.4, 500);
    yield c.t(0.5);
    c.m.frame('cast1');
    const p = c.w.player;
    c.w.skills.execute(c.m, def, p.x, p.y, 0);
    c.say(`${def.name}…`);
    yield c.t(0.6);
  },
  *tm_dash(c) {
    yield* lineAttack(c, 6, 1, 0.45, 1.3, 0.2);
  },
  *tm_bolts(c) {
    const a = c.aim();
    c.m.frame('cast0');
    yield c.t(0.45);
    c.m.frame('cast1');
    const v = projectileVisual('darkFire');
    for (let i = -2; i <= 2; i++) {
      const aa = a + i * 0.22;
      c.w.addProjectile(new Projectile(c.w, { team: 'enemy', x: c.m.x, y: c.m.y, z: 1, dirX: Math.cos(aa), dirY: Math.sin(aa), speed: 9, range: 8, radius: 0.35, hit: c.hit(0.8), key: v.key, scale: v.scale, trail: v.trail }));
    }
    yield c.t(0.5);
  },
  *tm_clones(c) {
    c.say('Ngươi không thể giết chính mình.');
    for (let i = 0; i < 2; i++) {
      const pos = c.w.collision.randomFreeNear(c.m.x, c.m.y, 2.5);
      const mn = c.w.spawnMonster(clone(c.m.def, c.m.visual), pos.x, pos.y, { level: c.m.level, summoned: true, visual: c.m.visual, name: 'Tâm Ma Phân Thân' });
      c.ctl.minions.push(mn);
    }
    yield c.t(0.8);
  },
};

export function clampToArena(x: number, y: number, cx: number, cy: number, r: number): { x: number; y: number } {
  const d = Math.hypot(x - cx, y - cy);
  if (d <= r) return { x, y };
  return { x: cx + ((x - cx) / d) * r, y: cy + ((y - cy) / d) * clamp(r, 0, r) };
}
