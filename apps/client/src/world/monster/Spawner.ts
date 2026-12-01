import { getMonster, type SpawnGroup, type ZoneData } from '@tmvd/shared';
import type { Monster } from '../entities/Monster';
import type { WorldScene } from '../WorldScene';

interface Group {
  def: SpawnGroup;
  members: (Monster | null)[];
  timers: number[];
  active: boolean;
}

/** Keeps zone spawn groups populated according to story conditions, night and respawn timers. */
export class Spawner {
  private readonly groups: Group[];
  private checkTimer = 0;

  constructor(private readonly w: WorldScene, zone: ZoneData) {
    this.groups = zone.spawns.map((def) => ({ def, members: Array(def.count).fill(null), timers: Array(def.count).fill(0), active: false }));
    this.refresh();
  }

  private conditionsMet(g: Group): boolean {
    const s = this.w.session;
    if (g.def.night && !s.isNight) return false;
    return s.check(g.def.when);
  }

  refresh(): void {
    for (const g of this.groups) {
      const ok = this.conditionsMet(g);
      if (ok && !g.active) {
        g.active = true;
        for (let i = 0; i < g.members.length; i++) if (!g.members[i]) this.spawnAt(g, i);
      } else if (!ok && g.active) {
        g.active = false;
        for (let i = 0; i < g.members.length; i++) {
          const m = g.members[i];
          if (m && m.alive && !m.aggroed) {
            m.destroy();
            g.members[i] = null;
          }
        }
      }
    }
  }

  private spawnAt(g: Group, i: number): void {
    const d = g.def;
    const pos = d.r > 0 ? this.w.collision.randomFreeNear(d.x, d.y, d.r) : { x: d.x, y: d.y };
    g.members[i] = this.w.spawnMonster(getMonster(d.monster), pos.x, pos.y, { level: d.level, spawnId: d.id });
    g.timers[i] = 0;
  }

  update(dt: number): void {
    this.checkTimer -= dt;
    if (this.checkTimer <= 0) {
      this.checkTimer = 0.5;
      this.refresh();
    }
    for (const g of this.groups) {
      if (!g.active) continue;
      for (let i = 0; i < g.members.length; i++) {
        const m = g.members[i];
        if (m && m.alive) continue;
        if (m && !m.alive) {
          g.members[i] = null;
          g.timers[i] = g.def.respawn;
          continue;
        }
        if (g.def.respawn <= 0 || g.timers[i]! < 0) continue;
        g.timers[i]! -= dt;
        if (g.timers[i]! <= 0) {
          const p = this.w.player;
          // don't pop monsters in right next to the player
          if (Math.hypot(p.x - g.def.x, p.y - g.def.y) < 7) g.timers[i] = 3;
          else this.spawnAt(g, i);
        }
      }
    }
  }

  /** Marks one-shot groups (respawn 0) as permanently cleared for this zone visit. */
  onKilled(m: Monster): void {
    for (const g of this.groups) {
      const i = g.members.indexOf(m);
      if (i >= 0) {
        g.members[i] = null;
        g.timers[i] = g.def.respawn > 0 ? g.def.respawn : -1;
      }
    }
  }
}
