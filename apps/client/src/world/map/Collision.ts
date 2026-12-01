import { GROUND, GROUND_INFO, type ZoneData } from '@tmvd/shared';

const PASSABLE_FOR_FLIGHT = new Set<number>([GROUND.water, GROUND.cloud, GROUND.abyss]);

/**
 * Tile collision in world space. `walk` = blocked for walkers, `solid` = blocks projectiles
 * and flyers (props/walls, but not water or void). Doors/barriers toggle `dynamic`.
 */
export class Collision {
  readonly w: number;
  readonly h: number;
  private readonly walk: Uint8Array;
  private readonly solid: Uint8Array;
  private readonly dynamic: Uint8Array;
  private readonly speed: Float32Array;

  constructor(zone: ZoneData) {
    this.w = zone.width;
    this.h = zone.height;
    this.walk = zone.blocked.slice();
    this.solid = new Uint8Array(this.w * this.h);
    this.dynamic = new Uint8Array(this.w * this.h);
    this.speed = new Float32Array(this.w * this.h);
    for (let i = 0; i < this.walk.length; i++) {
      const g = zone.ground[i]!;
      this.solid[i] = this.walk[i] && !PASSABLE_FOR_FLIGHT.has(g) ? 1 : 0;
      this.speed[i] = GROUND_INFO[g]!.speed || 1;
    }
  }

  inBounds(tx: number, ty: number): boolean {
    return tx >= 0 && ty >= 0 && tx < this.w && ty < this.h;
  }

  blocked(tx: number, ty: number, flying = false): boolean {
    if (!this.inBounds(tx, ty)) return true;
    const i = ty * this.w + tx;
    if (this.dynamic[i]) return true;
    return flying ? this.solid[i] === 1 : this.walk[i] === 1;
  }

  blockedAt(x: number, y: number, flying = false): boolean {
    return this.blocked(Math.floor(x), Math.floor(y), flying);
  }

  solidAt(x: number, y: number): boolean {
    const tx = Math.floor(x);
    const ty = Math.floor(y);
    if (!this.inBounds(tx, ty)) return true;
    const i = ty * this.w + tx;
    return this.dynamic[i] === 1 || this.solid[i] === 1;
  }

  speedAt(x: number, y: number): number {
    const tx = Math.floor(x);
    const ty = Math.floor(y);
    return this.inBounds(tx, ty) ? this.speed[ty * this.w + tx]! : 1;
  }

  setDynamic(x0: number, y0: number, x1: number, y1: number, on: boolean): void {
    for (let y = Math.max(0, y0); y < Math.min(this.h, y1); y++) {
      for (let x = Math.max(0, x0); x < Math.min(this.w, x1); x++) this.dynamic[y * this.w + x] = on ? 1 : 0;
    }
  }

  private boxFree(x: number, y: number, r: number, flying: boolean): boolean {
    const x0 = Math.floor(x - r);
    const x1 = Math.floor(x + r);
    const y0 = Math.floor(y - r);
    const y1 = Math.floor(y + r);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.blocked(tx, ty, flying)) return false;
    return true;
  }

  /** Axis-separated slide movement for a circle approximated by its AABB. */
  move(x: number, y: number, r: number, dx: number, dy: number, flying = false): { x: number; y: number; hit: boolean } {
    let nx = x;
    let ny = y;
    let hit = false;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.25));
    const sx = dx / steps;
    const sy = dy / steps;
    for (let i = 0; i < steps; i++) {
      if (sx !== 0) {
        if (this.boxFree(nx + sx, ny, r, flying)) nx += sx;
        else hit = true;
      }
      if (sy !== 0) {
        if (this.boxFree(nx, ny + sy, r, flying)) ny += sy;
        else hit = true;
      }
    }
    return { x: nx, y: ny, hit };
  }

  isFree(x: number, y: number, r = 0.3, flying = false): boolean {
    return this.boxFree(x, y, r, flying);
  }

  /** Clear straight line (for AI and projectiles). */
  lineClear(x1: number, y1: number, x2: number, y2: number, flying = true): boolean {
    const d = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(1, Math.ceil(d / 0.3));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      if (flying ? this.solidAt(x, y) : this.blockedAt(x, y)) return false;
    }
    return true;
  }

  randomFreeNear(x: number, y: number, r: number, radius = 0.35, tries = 30): { x: number; y: number } {
    for (let i = 0; i < tries; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * r;
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d;
      if (this.isFree(px, py, radius)) return { x: px, y: py };
    }
    return { x, y };
  }
}
