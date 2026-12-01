import { ELEMENT_INFO, computeDamage, type Element, type MonsterTag, type StatusApply } from '@tmvd/shared';
import { angleDiff } from '../../core/util';
import type { Actor, Team } from '../entities/Actor';
import type { WorldScene } from '../WorldScene';

export interface HitInfo {
  attacker: Actor | null;
  scaling: number;
  flat?: number;
  element: Element;
  status?: StatusApply;
  knockback?: number;
  fromX?: number;
  fromY?: number;
  lifesteal?: number;
  bonusPct?: number;
  /** Fixed damage (or fraction of max HP when `percent`). */
  trueDamage?: number;
  percent?: boolean;
  bane?: { tags: MonsterTag[]; mul: number };
  canCrit?: boolean;
  hitstop?: number;
  shake?: number;
  spark?: number;
  ignoreInvuln?: boolean;
}

const ELEM_TINT: Record<Element, number> = {
  none: 0xffffff, kim: 0xffe08a, moc: 0x8fe08a, thuy: 0x7fc6ff, hoa: 0xff9a5a, tho: 0xe0b878, phong: 0xa8f0d8, loi: 0xd0b0ff, bang: 0xbfeaff,
};

export function elementTint(e: Element): number {
  return ELEM_TINT[e];
}

/** Hit queries in world space + damage application (formula shared with the server). */
export class CombatSystem {
  constructor(private readonly world: WorldScene) {}

  targetsOf(team: Team): Actor[] {
    const out: Actor[] = [];
    const p = this.world.player;
    if (team !== 'player' && p.alive) out.push(p);
    if (team !== 'enemy') for (const m of this.world.monsters) if (m.alive && m.targetable) out.push(m);
    return out;
  }

  inCircle(team: Team, x: number, y: number, r: number): Actor[] {
    return this.targetsOf(team).filter((a) => Math.hypot(a.x - x, a.y - y) <= r + a.radius);
  }

  inCone(team: Team, x: number, y: number, angle: number, range: number, arcDeg: number): Actor[] {
    const half = (arcDeg * Math.PI) / 360;
    return this.targetsOf(team).filter((a) => {
      const dx = a.x - x;
      const dy = a.y - y;
      const d = Math.hypot(dx, dy);
      if (d > range + a.radius) return false;
      if (d < a.radius + 0.3 || arcDeg >= 360) return true;
      return Math.abs(angleDiff(angle, Math.atan2(dy, dx))) <= half + Math.atan2(a.radius, d);
    });
  }

  inLine(team: Team, x1: number, y1: number, x2: number, y2: number, width: number): Actor[] {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1;
    return this.targetsOf(team).filter((a) => {
      const t = Math.max(0, Math.min(1, ((a.x - x1) * dx + (a.y - y1) * dy) / len2));
      return Math.hypot(a.x - (x1 + dx * t), a.y - (y1 + dy * t)) <= width / 2 + a.radius;
    });
  }

  inRing(team: Team, x: number, y: number, r1: number, r2: number): Actor[] {
    return this.targetsOf(team).filter((a) => {
      const d = Math.hypot(a.x - x, a.y - y);
      return d + a.radius >= r1 && d - a.radius <= r2;
    });
  }

  hitCircle(team: Team, x: number, y: number, r: number, hit: HitInfo): Actor[] {
    const t = this.inCircle(team, x, y, r);
    for (const a of t) this.apply(a, { fromX: x, fromY: y, ...hit });
    return t;
  }

  hitCone(team: Team, x: number, y: number, angle: number, range: number, arcDeg: number, hit: HitInfo): Actor[] {
    const t = this.inCone(team, x, y, angle, range, arcDeg);
    for (const a of t) this.apply(a, { fromX: x, fromY: y, ...hit });
    return t;
  }

  hitLine(team: Team, x1: number, y1: number, x2: number, y2: number, width: number, hit: HitInfo): Actor[] {
    const t = this.inLine(team, x1, y1, x2, y2, width);
    for (const a of t) this.apply(a, { fromX: x1, fromY: y1, ...hit });
    return t;
  }

  hitRing(team: Team, x: number, y: number, r1: number, r2: number, hit: HitInfo): Actor[] {
    const t = this.inRing(team, x, y, r1, r2);
    for (const a of t) this.apply(a, { fromX: x, fromY: y, ...hit });
    return t;
  }

  apply(target: Actor, hit: HitInfo): number {
    if (!target.alive) return 0;
    const w = this.world;
    if (target.invuln > 0 && !hit.ignoreInvuln) {
      if (target === w.player) w.dmgText.show(target.x, target.y, 'Né', '#bfe8ff', 0.75);
      return 0;
    }
    if (target.statuses.has('invuln')) {
      w.dmgText.show(target.x, target.y, 'Bất Hoại', '#ffffff', 0.8);
      return 0;
    }
    const att = hit.attacker;
    let amount: number;
    let crit = false;
    if (hit.trueDamage !== undefined) {
      amount = Math.round(hit.percent ? target.stats().maxHp * hit.trueDamage : hit.trueDamage);
    } else {
      const as = att ? att.stats() : null;
      const ds = target.stats();
      const r = computeDamage({
        atk: as ? as.atk : 10,
        scaling: hit.scaling,
        flat: hit.flat,
        def: ds.def,
        attackerLevel: att ? att.level : target.level,
        defenderLevel: target.level,
        element: hit.element,
        defenderElement: target.element,
        critRate: as ? as.critRate : 0,
        critDmg: as ? as.critDmg : 1.5,
        bonusPct: (hit.bonusPct ?? 0) + target.statuses.vulnerability(),
        dmgReduce: ds.dmgReduce,
        rng: Math.random,
        canCrit: hit.canCrit,
      });
      amount = r.amount;
      crit = r.crit;
      if (hit.bane && target.tags.some((t) => hit.bane!.tags.includes(t))) amount = Math.round(amount * hit.bane.mul);
    }
    const dealt = target.receive(amount, att);
    // feedback
    const toPlayer = target === w.player;
    const color = toPlayer ? '#ff6a5a' : crit ? '#ffd86a' : hit.element !== 'none' ? ELEMENT_INFO[hit.element].color : '#ffffff';
    w.dmgText.show(target.x, target.y, `${dealt > 0 ? Math.round(dealt) : amount}`, color, toPlayer ? 0.95 : 1, crit);
    w.fx.sparks(target.x, target.y, 0.9, hit.spark ?? ELEM_TINT[hit.element], crit ? 10 : 5);
    if (hit.hitstop || crit) w.hitstop = Math.max(w.hitstop, hit.hitstop ?? 0.05);
    if (hit.shake || crit) w.fx.shake(hit.shake ?? 0.0025, 90);
    if (toPlayer) w.onPlayerHurt(dealt);
    if (hit.knockback && target.alive) {
      const fx = hit.fromX ?? att?.x ?? target.x;
      const fy = hit.fromY ?? att?.y ?? target.y;
      const poise = 'poise' in target ? (target as unknown as { poise: number }).poise : 0;
      target.knock(target.x - fx, target.y - fy, hit.knockback, poise);
    }
    if (hit.status && target.alive && Math.random() < hit.status.chance) {
      const sp = att ? att.stats().statusPower : 0;
      const atkVal = att ? att.stats().atk : 10;
      target.statuses.apply(hit.status.id, hit.status.duration * (1 + sp * 0.5), (hit.status.power ?? 0) * (1 + sp * 0.3), (hit.status.power ?? 0) * atkVal);
    }
    if (att && att.alive && dealt > 0) {
      const ls = (hit.lifesteal ?? 0) + att.stats().lifesteal;
      if (ls > 0) att.healBy(dealt * ls);
    }
    w.onActorDamaged(target, att, dealt);
    return dealt;
  }
}
