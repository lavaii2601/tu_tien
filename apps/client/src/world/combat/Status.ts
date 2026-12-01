import { STATUSES, type StatusId } from '@tmvd/shared';

export interface ActiveStatus {
  id: StatusId;
  left: number;
  duration: number;
  /** Meaning depends on the status (see StatusSet getters). */
  power: number;
  stacks: number;
  tickLeft: number;
  /** DoT damage per tick per stack (snapshot of the attacker's attack). */
  value: number;
}

export interface StatusOwner {
  takeDot(amount: number, color: string): void;
  healBy(amount: number): void;
  maxHpValue(): number;
}

const DEBUFF_KINDS = new Set(['dot', 'cc', 'debuff']);

/** Status effects on an actor. Pure logic; visuals read `list` for icons/tints. */
export class StatusSet {
  readonly list = new Map<StatusId, ActiveStatus>();

  apply(id: StatusId, duration: number, power = 0, value = 0): void {
    const def = STATUSES[id];
    const cur = this.list.get(id);
    if (cur) {
      cur.left = Math.max(cur.left, duration);
      cur.duration = Math.max(cur.duration, duration);
      cur.power = Math.max(cur.power, power);
      cur.value = Math.max(cur.value, value);
      cur.stacks = Math.min(def.maxStacks, cur.stacks + 1);
      return;
    }
    this.list.set(id, { id, left: duration, duration, power, stacks: 1, tickLeft: def.tick ?? 0, value });
  }

  has(id: StatusId): boolean {
    return this.list.has(id);
  }

  get(id: StatusId): ActiveStatus | undefined {
    return this.list.get(id);
  }

  remove(id: StatusId): void {
    this.list.delete(id);
  }

  cleanse(): void {
    for (const [id] of this.list) if (DEBUFF_KINDS.has(STATUSES[id].kind) && id !== 'heavyInjury') this.list.delete(id);
  }

  clear(): void {
    this.list.clear();
  }

  update(dt: number, owner: StatusOwner): void {
    for (const [id, s] of this.list) {
      s.left -= dt;
      const def = STATUSES[id];
      if (def.tick) {
        s.tickLeft -= dt;
        while (s.tickLeft <= 0 && s.left > -def.tick) {
          s.tickLeft += def.tick;
          if (def.kind === 'dot' && s.value > 0) owner.takeDot(s.value * s.stacks, def.color);
          if (id === 'regen') owner.healBy(owner.maxHpValue() * s.power);
        }
      }
      if (s.left <= 0) this.list.delete(id);
    }
  }

  get stunned(): boolean {
    return this.list.has('stun') || this.list.has('freeze');
  }

  get rooted(): boolean {
    return this.list.has('root');
  }

  speedMul(): number {
    let m = 1;
    const slow = this.list.get('slow');
    if (slow) m *= 1 - Math.min(0.7, slow.power || 0.3);
    const haste = this.list.get('haste');
    if (haste) m *= 1 + (haste.power || 0.3);
    if (this.list.has('heavyInjury')) m *= 0.9;
    return m;
  }

  atkMul(): number {
    let m = 1;
    const up = this.list.get('atkUp');
    if (up) m += up.power || 0.2;
    const rage = this.list.get('bloodRage');
    if (rage) m += rage.power || 0.4;
    if (this.list.has('heavyInjury')) m -= 0.2;
    return m;
  }

  defMul(): number {
    return this.list.has('heavyInjury') ? 0.8 : 1;
  }

  dmgReduce(): number {
    return this.list.get('defUp')?.power ?? 0;
  }

  lifesteal(): number {
    return this.list.has('bloodRage') ? 0.1 : 0;
  }

  vulnerability(): number {
    let v = this.list.get('vulnerable')?.power ?? 0;
    if (this.list.has('freeze')) v += 0.2;
    return v;
  }
}
