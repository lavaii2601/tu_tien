import type { BossPhase } from '@tmvd/shared';
import { Script } from '../../core/coroutine';
import type { Monster } from '../entities/Monster';
import type { Hazard, SwordSummon } from '../combat/Objects';
import { makeCtx, PATTERNS, ONCE_PATTERNS, type BossCtx } from './patterns';

/**
 * Drives a boss: waits dormant until the player approaches, then runs pattern coroutines,
 * switching phases at HP thresholds (with a short transition and a line of dialogue).
 */
export class BossController {
  phase = 0;
  started = false;
  private script: Script | null = null;
  private last = '';
  private readonly done = new Set<string>();
  private reportTimer = 0;
  private idleTimer = 0;
  readonly ctx: BossCtx;
  readonly hazards: Hazard[] = [];
  readonly summons: SwordSummon[] = [];
  readonly minions: Monster[] = [];
  /** Extra mechanic state for specific patterns (blood orbs…). */
  extra: Record<string, unknown> = {};

  constructor(readonly m: Monster) {
    this.ctx = makeCtx(m, this);
  }

  private get phases(): BossPhase[] {
    return this.m.def.boss?.phases ?? [];
  }

  private get w() {
    return this.m.world;
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    const def = this.m.def;
    this.m.setAggro(true);
    this.w.session.bus.emit('boss:start', { id: def.id, name: this.m.name, title: def.boss?.title ?? '' });
    if (def.boss?.intro) this.w.dmgText.say(this.m.x, this.m.y, def.boss.intro, '#ffcf7a', 3.6);
    this.idleTimer = 1;
  }

  update(dt: number): void {
    const m = this.m;
    const p = this.w.player;
    if (!this.started) {
      m.anim('idle');
      if (p.alive && Math.hypot(p.x - m.x, p.y - m.y) <= (m.def.aggro || 9)) this.start();
      return;
    }
    if (!p.alive) {
      m.anim('idle');
      return;
    }
    // phase transitions
    const ratio = m.hp / m.maxHp;
    let target = this.phase;
    for (let i = this.phase + 1; i < this.phases.length; i++) if (ratio <= this.phases[i]!.at) target = i;
    if (target !== this.phase) this.enterPhase(target);
    if (m.def.nonLethal && ratio <= 0.1) {
      this.w.onBossYield(m);
      return;
    }
    this.reportTimer -= dt;
    if (this.reportTimer <= 0) {
      this.reportTimer = 0.1;
      this.w.session.bus.emit('boss:update', { ratio, phase: this.phases[this.phase]?.name });
    }
    if (!m.canAct()) return;
    if (this.script && !this.script.done) {
      this.script.update(dt);
      return;
    }
    if (this.idleTimer > 0) {
      this.idleTimer -= dt;
      this.ctx.stepToward(p.x, p.y, dt, 0.6, 2);
      return;
    }
    this.next();
  }

  private enterPhase(i: number): void {
    this.phase = i;
    this.script?.cancel();
    this.script = null;
    const ph = this.phases[i]!;
    if (ph.line) {
      this.w.session.bus.emit('toast', { text: ph.line, kind: 'bad' });
      this.w.dmgText.say(this.m.x, this.m.y, ph.name ?? '', '#ff9a8a', 3.4);
    }
    this.m.statuses.apply('invuln', 0.9);
    this.w.fx.ring(this.m.x, this.m.y, 3.5, 0xff6a5a, 600);
    this.w.fx.shake(0.006, 300);
    this.idleTimer = 1;
  }

  private next(): void {
    let pool = (this.phases[this.phase]?.patterns ?? []).filter((n) => !(ONCE_PATTERNS.has(n) && this.done.has(n)));
    if (!pool.length) pool = (this.phases[0]?.patterns ?? []).filter((n) => !ONCE_PATTERNS.has(n));
    if (!pool.length) return;
    const once = pool.find((n) => ONCE_PATTERNS.has(n));
    let name = once ?? pool[Math.floor(Math.random() * pool.length)]!;
    if (!once && name === this.last && pool.length > 1) name = pool.find((n) => n !== this.last)!;
    this.last = name;
    const fn = PATTERNS[name];
    if (!fn) {
      console.warn('Missing boss pattern', name);
      this.idleTimer = 1;
      return;
    }
    if (ONCE_PATTERNS.has(name)) this.done.add(name);
    this.script = new Script(fn(this.ctx), name);
    this.idleTimer = 0.35 / (this.phases[this.phase]?.speedMul ?? 1);
  }

  speedMul(): number {
    return this.phases[this.phase]?.speedMul ?? 1;
  }

  dispose(): void {
    this.script?.cancel();
    for (const h of this.hazards) h.destroy();
    for (const s of this.summons) s.destroy();
    for (const mn of this.minions) if (mn.alive) mn.receive(mn.hp + 1, null);
    if (this.started) this.w.session.bus.emit('boss:end', { id: this.m.def.id, victory: !this.m.alive });
  }
}
