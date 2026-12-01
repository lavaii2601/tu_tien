import type { Collision } from './Collision';

/** Grid A* (8-way, no corner cutting) used by monsters when the direct line is blocked. */
export class Pathfinder {
  private readonly g: Float32Array;
  private readonly f: Float32Array;
  private readonly from: Int32Array;
  private readonly stamp: Uint32Array;
  private readonly closed: Uint32Array;
  private gen = 1;

  constructor(private readonly col: Collision) {
    const n = col.w * col.h;
    this.g = new Float32Array(n);
    this.f = new Float32Array(n);
    this.from = new Int32Array(n);
    this.stamp = new Uint32Array(n);
    this.closed = new Uint32Array(n);
  }

  find(sx: number, sy: number, tx: number, ty: number, maxNodes = 1800): { x: number; y: number }[] | null {
    const W = this.col.w;
    const start = Math.floor(sy) * W + Math.floor(sx);
    const goalX = Math.floor(tx);
    const goalY = Math.floor(ty);
    if (this.col.blocked(goalX, goalY)) return null;
    const goal = goalY * W + goalX;
    const gen = ++this.gen;
    const open: number[] = [start];
    this.stamp[start] = gen;
    this.g[start] = 0;
    this.f[start] = Math.hypot(goalX - (start % W), goalY - Math.floor(start / W));
    this.from[start] = -1;
    let expanded = 0;
    while (open.length && expanded < maxNodes) {
      // pop lowest f (linear scan is fine for small open sets)
      let bi = 0;
      for (let i = 1; i < open.length; i++) if (this.f[open[i]!]! < this.f[open[bi]!]!) bi = i;
      const cur = open[bi]!;
      open[bi] = open[open.length - 1]!;
      open.pop();
      if (cur === goal) return this.build(cur, W);
      this.closed[cur] = gen;
      expanded++;
      const cx = cur % W;
      const cy = Math.floor(cur / W);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = cx + dx;
          const ny = cy + dy;
          if (this.col.blocked(nx, ny)) continue;
          if (dx && dy && (this.col.blocked(cx + dx, cy) || this.col.blocked(cx, cy + dy))) continue;
          const ni = ny * W + nx;
          if (this.closed[ni] === gen) continue;
          const cost = this.g[cur]! + (dx && dy ? 1.4142 : 1);
          if (this.stamp[ni] !== gen || cost < this.g[ni]!) {
            if (this.stamp[ni] !== gen) open.push(ni);
            this.stamp[ni] = gen;
            this.g[ni] = cost;
            this.f[ni] = cost + Math.hypot(goalX - nx, goalY - ny);
            this.from[ni] = cur;
          }
        }
      }
    }
    return null;
  }

  private build(end: number, W: number): { x: number; y: number }[] {
    const out: { x: number; y: number }[] = [];
    let c = end;
    while (c >= 0) {
      out.push({ x: (c % W) + 0.5, y: Math.floor(c / W) + 0.5 });
      c = this.from[c]!;
    }
    out.reverse();
    return out;
  }
}
