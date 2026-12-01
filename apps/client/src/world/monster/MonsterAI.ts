import { getMonster, type MonsterAttackDef } from '@tmvd/shared';
import { angleDiff } from '../../core/util';
import type { HitInfo } from '../combat/CombatSystem';
import { Projectile } from '../combat/Objects';
import { projectileVisual } from '../combat/SkillExecutor';
import type { Monster } from '../entities/Monster';

type State = 'idle' | 'chase' | 'windup' | 'recover' | 'return';

/** Behaviour of regular monsters: wander → aggro → approach/kite → telegraphed attacks. */
export class MonsterAI {
  private state: State = 'idle';
  private timer = 0;
  private wander: { x: number; y: number } | null = null;
  private path: { x: number; y: number }[] | null = null;
  private pathTimer = 0;
  private readonly cds = new Map<string, number>();
  private attack: MonsterAttackDef | null = null;
  private lockAngle = 0;
  private lockX = 0;
  private lockY = 0;
  private wobble = Math.random() * 10;

  constructor(private readonly m: Monster) {
    for (const a of m.def.attacks) this.cds.set(a.id, Math.random() * a.cooldown * 0.5);
  }

  private get w() {
    return this.m.world;
  }

  onDamaged(): void {
    if (this.state === 'idle' || this.state === 'return') this.state = 'chase';
    // light stagger for weak monsters
    if (this.state === 'windup' && Math.random() > this.m.poise + 0.55) {
      this.state = 'recover';
      this.timer = 0.25;
    }
  }

  update(dt: number): void {
    const m = this.m;
    for (const [k, v] of this.cds) if (v > 0) this.cds.set(k, v - dt);
    if (m.def.ai === 'passive') {
      m.anim('idle');
      return;
    }
    if (!m.canAct()) return;
    const p = this.w.player;
    const distHome = Math.hypot(m.x - m.homeX, m.y - m.homeY);
    const playerOk = p.alive && !this.w.playerHidden;
    const d = Math.hypot(p.x - m.x, p.y - m.y);

    if (this.state === 'idle') {
      if (playerOk && d <= m.def.aggro) {
        m.target = p;
        m.setAggro(true);
        this.state = 'chase';
      } else {
        this.doWander(dt);
        return;
      }
    }
    if (this.state === 'return') {
      if (distHome < 0.8) {
        this.state = 'idle';
        m.aggroed = false;
        return;
      }
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.25 * dt);
      this.moveToward(m.homeX, m.homeY, dt, 1.3);
      return;
    }
    if (!playerOk || (m.def.leash > 0 && distHome > m.def.leash && !m.summoned)) {
      this.state = 'return';
      m.target = null;
      m.aggroed = false;
      this.path = null;
      return;
    }
    if (this.state === 'windup') {
      this.timer -= dt;
      if (m.def.ai !== 'tank' || this.attack?.kind !== 'nova') m.face(Math.cos(this.lockAngle), Math.sin(this.lockAngle));
      m.frame('atk0');
      if (this.timer <= 0 && this.attack) this.execute(this.attack);
      return;
    }
    if (this.state === 'recover') {
      this.timer -= dt;
      if (this.timer <= 0) this.state = 'chase';
      m.anim('idle');
      return;
    }
    // chase
    const atk = this.pickAttack(d);
    if (atk) {
      this.startWindup(atk);
      return;
    }
    const ranged = m.def.ai === 'ranged';
    const maxRange = Math.max(...m.def.attacks.map((a) => a.range), 1.2);
    const minRange = Math.min(...m.def.attacks.map((a) => a.range), 1.2);
    if (ranged) {
      const ideal = maxRange * 0.7;
      if (d < 2.6) this.moveAway(p.x, p.y, dt);
      else if (d > ideal) this.moveToward(p.x, p.y, dt);
      else {
        // strafe
        const a = Math.atan2(p.y - m.y, p.x - m.x) + Math.PI / 2;
        this.step(Math.cos(a) * 0.5, Math.sin(a) * 0.5, dt, 0.6);
      }
    } else if (d > minRange * 0.75) {
      this.moveToward(p.x, p.y, dt);
    } else {
      m.face(p.x - m.x, p.y - m.y);
      m.anim('idle');
    }
  }

  private pickAttack(d: number): MonsterAttackDef | null {
    const list = this.m.def.attacks.filter((a) => (this.cds.get(a.id) ?? 0) <= 0 && d <= a.range + this.w.player.radius);
    if (!list.length) return null;
    if (this.m.def.ai === 'exploder') return list.find((a) => a.kind === 'explode' && d <= a.range) ?? null;
    return list[Math.floor(Math.random() * list.length)]!;
  }

  private startWindup(a: MonsterAttackDef): void {
    const m = this.m;
    const p = this.w.player;
    this.attack = a;
    this.state = 'windup';
    this.timer = a.windup;
    this.lockAngle = Math.atan2(p.y - m.y, p.x - m.x);
    this.lockX = p.x;
    this.lockY = p.y;
    this.cds.set(a.id, a.cooldown);
    const t = this.w.telegraphs;
    const big = a.windup >= 0.4;
    switch (a.kind) {
      case 'melee':
        if (big) t.cone(m.x, m.y, this.lockAngle, a.range + 0.3, a.angle ?? 80, a.windup);
        break;
      case 'lunge':
      case 'charge':
      case 'line':
        t.line(m.x, m.y, this.lockAngle, (a.distance ?? a.range) + 0.6, a.width ?? 1, a.windup);
        break;
      case 'aoe':
        t.circle(this.lockX, this.lockY, a.radius ?? 1.5, a.windup);
        break;
      case 'nova':
      case 'explode':
        t.circle(m.x, m.y, a.radius ?? 2, a.windup);
        break;
      default:
        break;
    }
    if (a.kind === 'projectile' || a.kind === 'summon') this.w.fx.glowAt(m.x, m.y, 1, 0xff9a6a, 1.1, a.windup * 1000);
    if (a.kind === 'explode') this.w.tweens.add({ targets: m.sprite, scale: m.sprite.scale * 1.35, duration: a.windup * 1000, yoyo: false });
  }

  private hit(a: MonsterAttackDef, extra: Partial<HitInfo> = {}): HitInfo {
    return { attacker: this.m, scaling: a.scaling, element: this.m.element, status: a.status, ...extra };
  }

  private execute(a: MonsterAttackDef): void {
    const m = this.m;
    const w = this.w;
    const c = w.combat;
    const ang = this.lockAngle;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    m.frame('atk1');
    this.state = 'recover';
    this.timer = 0.35 + Math.random() * 0.2;
    switch (a.kind) {
      case 'melee':
        c.hitCone('enemy', m.x, m.y, ang, a.range + 0.2, a.angle ?? 80, this.hit(a));
        w.fx.slash(m.x, m.y, ang, a.range, m.visual.glow ? parseInt(m.visual.glow.slice(1), 16) : 0xffd0c0, { key: m.visual.body === 'wolf' || m.visual.body === 'fox' ? 'fx_claw' : undefined, dur: 160 });
        break;
      case 'lunge':
      case 'charge': {
        const dist = a.distance ?? a.range;
        const dur = a.kind === 'charge' ? dist / (a.speed ?? 10) : 0.24;
        const sx = m.x;
        const sy = m.y;
        let done = false;
        m.busy = dur;
        w.scripts.run(w.skills.moveOver(m, dx * dist, dy * dist, dur, () => {
          if (!done) {
            const hitList = c.hitLine('enemy', sx, sy, m.x, m.y, (a.width ?? 0.8) + 0.2, this.hit(a, { knockback: a.kind === 'charge' ? 2 : 0.8 }));
            done = hitList.length > 0;
          }
        }, a.kind === 'charge'));
        this.timer = dur + 0.4;
        break;
      }
      case 'projectile': {
        const n = a.count ?? 1;
        const spread = ((a.spread ?? 0) * Math.PI) / 180;
        const v = projectileVisual(a.visual ?? 'darkFire');
        for (let i = 0; i < n; i++) {
          const aa = ang + (n > 1 ? -spread / 2 + (spread * i) / (n - 1) : 0);
          w.addProjectile(new Projectile(w, {
            team: 'enemy', x: m.x + Math.cos(aa) * 0.5, y: m.y + Math.sin(aa) * 0.5, z: 1, dirX: Math.cos(aa), dirY: Math.sin(aa),
            speed: a.speed ?? 9, range: a.range + 2, radius: 0.32, hit: this.hit(a), key: v.key, tint: v.tint, scale: v.scale, trail: v.trail,
          }));
        }
        break;
      }
      case 'aoe':
        c.hitCircle('enemy', this.lockX, this.lockY, a.radius ?? 1.5, this.hit(a));
        w.fx.ring(this.lockX, this.lockY, a.radius ?? 1.5, a.visual === 'roots' ? 0x7fcf6a : a.visual === 'wail' ? 0x9fd7ff : 0xa050ff, 350);
        w.fx.burst(this.lockX, this.lockY, 0.4, a.visual === 'roots' ? 0x7fcf6a : 0xa050ff, 16);
        break;
      case 'nova':
        c.hitCircle('enemy', m.x, m.y, a.radius ?? 2, this.hit(a, { knockback: 1 }));
        w.fx.ring(m.x, m.y, a.radius ?? 2, 0xffc890, 380);
        w.fx.shake(0.004, 140);
        break;
      case 'line':
        c.hitLine('enemy', m.x, m.y, m.x + dx * (a.distance ?? a.range), m.y + dy * (a.distance ?? a.range), a.width ?? 1, this.hit(a, { knockback: 1 }));
        w.fx.slash(m.x + dx * 1.5, m.y + dy * 1.5, ang, (a.distance ?? a.range) * 0.7, 0xbfd8ff, { wide: true });
        break;
      case 'explode':
        c.hitCircle('enemy', m.x, m.y, a.radius ?? 2, this.hit(a, { knockback: 1.5 }));
        w.fx.ring(m.x, m.y, a.radius ?? 2, 0xff8a3a, 420);
        w.fx.burst(m.x, m.y, 0.6, 0xff8a3a, 40);
        w.fx.shake(0.008, 200);
        m.alive = false;
        m.hp = 0;
        m.onDeath(null);
        break;
      case 'summon': {
        const s = a.summon;
        if (!s) break;
        const alive = w.monsters.filter((x) => x.alive && x.summoned).length;
        const n = Math.max(0, Math.min(s.count, 5 - alive));
        for (let i = 0; i < n; i++) {
          const pos = w.collision.randomFreeNear(m.x, m.y, 2.5);
          w.spawnMonster(getMonster(s.id), pos.x, pos.y, { level: Math.max(0, m.level - 1), summoned: true });
        }
        w.fx.ring(m.x, m.y, 2.5, 0xffd0a0, 420);
        w.dmgText.say(m.x, m.y, 'Gràooo!', '#ffd0a0');
        break;
      }
    }
  }

  /* ───────────── movement ───────────── */

  private doWander(dt: number): void {
    const m = this.m;
    this.timer -= dt;
    if (!this.wander || this.timer <= 0) {
      if (Math.random() < 0.5) {
        this.wander = null;
        this.timer = 1.5 + Math.random() * 2.5;
      } else {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 3;
        this.wander = { x: m.homeX + Math.cos(a) * r, y: m.homeY + Math.sin(a) * r };
        this.timer = 3;
      }
    }
    if (this.wander && Math.hypot(this.wander.x - m.x, this.wander.y - m.y) > 0.3) this.moveToward(this.wander.x, this.wander.y, dt, 0.45);
    else m.anim('idle');
  }

  private step(dx: number, dy: number, dt: number, speedMul = 1): void {
    const m = this.m;
    if (!m.canMove()) return;
    const sp = m.stats().moveSpeed * speedMul * (m.flying ? 1 : this.w.collision.speedAt(m.x, m.y));
    const l = Math.hypot(dx, dy) || 1;
    let vx = (dx / l) * sp;
    let vy = (dy / l) * sp;
    if (m.def.ai === 'flyer') {
      this.wobble += dt * 5;
      vx += Math.cos(this.wobble) * sp * 0.45;
      vy += Math.sin(this.wobble * 1.3) * sp * 0.45;
    }
    // separation from other monsters
    for (const o of this.w.monsters) {
      if (o === m || !o.alive) continue;
      const ox = m.x - o.x;
      const oy = m.y - o.y;
      const dd = Math.hypot(ox, oy);
      const minD = m.radius + o.radius;
      if (dd > 0 && dd < minD) {
        vx += (ox / dd) * (minD - dd) * 6;
        vy += (oy / dd) * (minD - dd) * 6;
      }
    }
    m.moveBy(vx * dt, vy * dt);
    m.face(dx, dy);
    m.anim('walk');
  }

  private moveAway(x: number, y: number, dt: number): void {
    this.step(this.m.x - x, this.m.y - y, dt, 0.85);
  }

  private moveToward(x: number, y: number, dt: number, speedMul = 1): void {
    const m = this.m;
    const col = this.w.collision;
    if (m.flying || col.lineClear(m.x, m.y, x, y, false)) {
      this.path = null;
      this.step(x - m.x, y - m.y, dt, speedMul);
      return;
    }
    this.pathTimer -= dt;
    if (!this.path || this.pathTimer <= 0) {
      this.path = this.w.pathfinder.find(m.x, m.y, x, y);
      this.pathTimer = 0.6;
    }
    const next = this.path?.[1] ?? this.path?.[0];
    if (!next) {
      this.step(x - m.x, y - m.y, dt, speedMul);
      return;
    }
    if (Math.hypot(next.x - m.x, next.y - m.y) < 0.35 && this.path) this.path.shift();
    this.step(next.x - m.x, next.y - m.y, dt, speedMul);
  }

  /** Used by bosses' basic chase too. */
  static facingDiff(m: Monster, x: number, y: number): number {
    return Math.abs(angleDiff(Math.atan2(m.dirY, m.dirX), Math.atan2(y - m.y, x - m.x)));
  }
}
