import { createRng, fbm2D, hashString, type Rng } from '../core/rng.js';
import { PROP_FOOTPRINT } from './props.js';
import {
  GROUND_INFO,
  type InteractableDef, type PortalDef, type PropKind, type PropPlacement, type QiSpot,
  type SpawnGroup, type TriggerDef, type ZoneData, type ZoneDef,
} from './types.js';

export type Pt = [number, number];
export type Rect = [number, number, number, number];

export interface PaintOpts {
  /** Only paint over these ground ids. */
  over?: number[];
}

export interface ScatterOpts {
  onlyOn?: number[];
  avoid?: number[];
  spacing?: number;
  scale?: [number, number];
}

/**
 * Procedural-but-authored map construction. Zone files describe landmarks with this API;
 * the same seed always yields the same map (client rendering, future server collision).
 */
export class ZoneBuilder {
  readonly ground: Uint8Array;
  readonly propBlock: Uint8Array;
  readonly reserved: Uint8Array;
  readonly occupied: Uint8Array;
  readonly edgeBlock: Uint8Array;
  readonly props: PropPlacement[] = [];
  /** Props placed by scatter()/border(): decoration that may be cleared around key spots. */
  private readonly scattered = new Set<PropPlacement>();
  readonly portals: PortalDef[] = [];
  readonly spawns: SpawnGroup[] = [];
  readonly interactables: InteractableDef[] = [];
  readonly triggers: TriggerDef[] = [];
  readonly points: Record<string, { x: number; y: number }> = {};
  readonly qiSpots: QiSpot[] = [];
  readonly rng: Rng;
  readonly noise: (x: number, y: number) => number;

  constructor(readonly id: string, readonly w: number, readonly h: number) {
    const n = w * h;
    this.ground = new Uint8Array(n);
    this.propBlock = new Uint8Array(n);
    this.reserved = new Uint8Array(n);
    this.occupied = new Uint8Array(n);
    this.edgeBlock = new Uint8Array(n);
    this.rng = createRng(`zone:${id}`);
    this.noise = fbm2D(hashString(id));
  }

  in(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  get(x: number, y: number): number {
    return this.in(x, y) ? this.ground[y * this.w + x]! : 0;
  }

  set(x: number, y: number, g: number, o?: PaintOpts): void {
    if (!this.in(x, y)) return;
    const i = y * this.w + x;
    if (o?.over && !o.over.includes(this.ground[i]!)) return;
    this.ground[i] = g;
  }

  fill(g: number): this {
    this.ground.fill(g);
    return this;
  }

  /** Organic patches using fractal noise. */
  patches(g: number, scale: number, threshold: number, rect?: Rect, o?: PaintOpts): this {
    const [x0, y0, x1, y1] = rect ?? [0, 0, this.w, this.h];
    const off = (hashString(`${this.id}:${g}:${scale}`) % 1000) * 0.37;
    for (let y = Math.max(0, y0); y < Math.min(this.h, y1); y++) {
      for (let x = Math.max(0, x0); x < Math.min(this.w, x1); x++) {
        if (this.noise(x / scale + off, y / scale - off) > threshold) this.set(x, y, g, o);
      }
    }
    return this;
  }

  rect(x0: number, y0: number, x1: number, y1: number, g: number, o?: PaintOpts): this {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, Math.ceil(x1)); x++) this.set(x, y, g, o);
    }
    return this;
  }

  disc(cx: number, cy: number, r: number, g: number, jitter = 0, o?: PaintOpts): this {
    const R = r + jitter + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        const edge = r + (jitter ? (this.noise(x * 0.35, y * 0.35) - 0.5) * 2 * jitter : 0);
        if (d <= edge) this.set(x, y, g, o);
      }
    }
    return this;
  }

  /** Thick polyline (roads, rivers, corridors). */
  line(pts: Pt[], width: number, g: number, jitter = 0, o?: PaintOpts): this {
    for (let s = 0; s < pts.length - 1; s++) {
      const [ax, ay] = pts[s]!;
      const [bx, by] = pts[s + 1]!;
      const pad = width / 2 + jitter + 1;
      for (let y = Math.floor(Math.min(ay, by) - pad); y <= Math.ceil(Math.max(ay, by) + pad); y++) {
        for (let x = Math.floor(Math.min(ax, bx) - pad); x <= Math.ceil(Math.max(ax, bx) + pad); x++) {
          const d = distToSegment(x + 0.5, y + 0.5, ax, ay, bx, by);
          const half = width / 2 + (jitter ? (this.noise(x * 0.3 + 7, y * 0.3 - 3) - 0.5) * 2 * jitter : 0);
          if (d <= half) this.set(x, y, g, o);
        }
      }
    }
    return this;
  }

  river(pts: Pt[], width: number, water: number, shallow: number): this {
    this.line(pts, width + 2.2, shallow, 0.6);
    this.line(pts, width, water, 0.5);
    return this;
  }

  /** Mark tiles so scatter() never places decoration there (roads, plazas, doorsteps). */
  reserve(x0: number, y0: number, x1: number, y1: number): this {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, Math.ceil(x1)); x++) this.reserved[y * this.w + x] = 1;
    }
    return this;
  }

  reserveGround(grounds: number[]): this {
    for (let i = 0; i < this.ground.length; i++) if (grounds.includes(this.ground[i]!)) this.reserved[i] = 1;
    return this;
  }

  blockRect(x0: number, y0: number, x1: number, y1: number): this {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, Math.ceil(x1)); x++) this.propBlock[y * this.w + x] = 1;
    }
    return this;
  }

  prop(kind: PropKind, x: number, y: number, opts: { flip?: boolean; scale?: number; variant?: number; noBlock?: boolean } = {}): this {
    this.props.push({ kind, x, y, flip: opts.flip, scale: opts.scale, variant: opts.variant });
    const fp = PROP_FOOTPRINT[kind];
    if (Array.isArray(fp)) {
      const [fw, fh] = fp;
      const x0 = Math.floor(x - fw / 2 + 0.001);
      const x1 = Math.ceil(x + fw / 2 - 0.001);
      const y0 = Math.floor(y - fh / 2 + 0.001);
      const y1 = Math.ceil(y + fh / 2 - 0.001);
      for (let ty = y0; ty < y1; ty++) {
        for (let tx = x0; tx < x1; tx++) {
          if (!this.in(tx, ty)) continue;
          const i = ty * this.w + tx;
          if (!opts.noBlock) this.propBlock[i] = 1;
          this.occupied[i] = 1;
          this.reserved[i] = 1;
        }
      }
    } else {
      const tx = Math.floor(x);
      const ty = Math.floor(y);
      if (this.in(tx, ty)) {
        const i = ty * this.w + tx;
        if (fp >= 0.25 && !opts.noBlock) this.propBlock[i] = 1;
        this.occupied[i] = 1;
      }
    }
    return this;
  }

  /** Gate / arch whose passage runs along the y axis (variant 0) or x axis (variant 1). Pillars block. */
  gate(kind: 'gate' | 'arch', x: number, y: number, alongX = false): this {
    this.props.push({ kind, x, y, variant: alongX ? 1 : 0 });
    const offs: Pt[] = alongX ? [[0, -1.6], [0, 1.6]] : [[-1.6, 0], [1.6, 0]];
    for (const [dx, dy] of offs) {
      const tx = Math.floor(x + dx);
      const ty = Math.floor(y + dy);
      if (this.in(tx, ty)) this.propBlock[ty * this.w + tx] = 1;
    }
    return this;
  }

  /** Straight run of wall / fence segments between two tile coordinates (inclusive). */
  wall(kindX: PropKind, kindY: PropKind, x0: number, y0: number, x1: number, y1: number, skip?: (x: number, y: number) => boolean): this {
    if (y0 === y1) {
      for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) if (!skip?.(x, y0)) this.prop(kindX, x + 0.5, y0 + 0.5);
    } else {
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) if (!skip?.(x0, y)) this.prop(kindY, x0 + 0.5, y + 0.5);
    }
    return this;
  }

  scatter(kinds: PropKind[], count: number, rect: Rect, o: ScatterOpts = {}): this {
    const [x0, y0, x1, y1] = rect;
    const spacing = o.spacing ?? 1;
    let placed = 0;
    let tries = 0;
    while (placed < count && tries < count * 25) {
      tries++;
      const x = x0 + this.rng() * (x1 - x0);
      const y = y0 + this.rng() * (y1 - y0);
      const tx = Math.floor(x);
      const ty = Math.floor(y);
      if (!this.in(tx, ty)) continue;
      const i = ty * this.w + tx;
      const g = this.ground[i]!;
      if (GROUND_INFO[g]!.blocked || this.reserved[i] || this.propBlock[i]) continue;
      if (o.onlyOn && !o.onlyOn.includes(g)) continue;
      if (o.avoid?.includes(g)) continue;
      if (spacing > 0 && this.nearOccupied(tx, ty, spacing)) continue;
      const kind = kinds[Math.floor(this.rng() * kinds.length)]!;
      const scale = o.scale ? o.scale[0] + this.rng() * (o.scale[1] - o.scale[0]) : undefined;
      this.prop(kind, x, y, { flip: this.rng() < 0.5, scale, variant: Math.floor(this.rng() * 3) });
      this.scattered.add(this.props[this.props.length - 1]!);
      placed++;
    }
    return this;
  }

  private nearOccupied(tx: number, ty: number, spacing: number): boolean {
    const r = Math.ceil(spacing) - 1;
    for (let y = ty - r; y <= ty + r; y++) {
      for (let x = tx - r; x <= tx + r; x++) if (this.in(x, y) && this.occupied[y * this.w + x]) return true;
    }
    return false;
  }

  /** Impassable decorated border with openings (exits). */
  border(thickness: number, kinds: PropKind[], gaps: Rect[], density = 0.5): this {
    const inGap = (x: number, y: number) => gaps.some(([a, b, c, d]) => x >= a && x < c && y >= b && y < d);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const edge = Math.min(x, y, this.w - 1 - x, this.h - 1 - y);
        if (edge >= thickness || inGap(x, y)) continue;
        const i = y * this.w + x;
        this.propBlock[i] = 1;
        this.edgeBlock[i] = 1;
        this.reserved[i] = 1;
        const keep = edge === thickness - 1 ? density : density * 0.6;
        if (this.rng() < keep && !this.occupied[i]) {
          const p: PropPlacement = {
            kind: kinds[Math.floor(this.rng() * kinds.length)]!,
            x: x + 0.2 + this.rng() * 0.6,
            y: y + 0.2 + this.rng() * 0.6,
            flip: this.rng() < 0.5,
            scale: 0.9 + this.rng() * 0.35,
          };
          this.props.push(p);
          this.scattered.add(p);
          this.occupied[i] = 1;
        }
      }
    }
    return this;
  }

  /** Removes scattered decoration around a spot so key locations stay reachable. */
  clearAround(x: number, y: number, r: number): this {
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i]!;
      if (!this.scattered.has(p)) continue;
      const fp = PROP_FOOTPRINT[p.kind];
      const [hw, hh] = Array.isArray(fp) ? [fp[0] / 2, fp[1] / 2] : [0.5, 0.5];
      const dx = Math.max(0, Math.abs(p.x - x) - hw);
      const dy = Math.max(0, Math.abs(p.y - y) - hh);
      if (Math.hypot(dx, dy) <= r) this.props.splice(i, 1);
    }
    for (let ty = Math.floor(y - r); ty <= Math.floor(y + r); ty++) {
      for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) {
        if (!this.in(tx, ty)) continue;
        const i = ty * this.w + tx;
        // Re-evaluate: unblock unless a remaining prop footprint still covers this tile.
        const covered = this.props.some((p) => {
          const fp = PROP_FOOTPRINT[p.kind];
          if (Array.isArray(fp)) {
            return tx >= Math.floor(p.x - fp[0] / 2 + 0.001) && tx < Math.ceil(p.x + fp[0] / 2 - 0.001)
              && ty >= Math.floor(p.y - fp[1] / 2 + 0.001) && ty < Math.ceil(p.y + fp[1] / 2 - 0.001);
          }
          return fp >= 0.25 && Math.floor(p.x) === tx && Math.floor(p.y) === ty;
        });
        if (!covered && !this.edgeBlock[i]) this.propBlock[i] = 0;
      }
    }
    return this;
  }

  point(name: string, x: number, y: number): this {
    this.points[name] = { x, y };
    this.clearAround(x, y, 1.2);
    return this;
  }

  portal(p: PortalDef): this {
    this.portals.push(p);
    return this;
  }

  spawn(s: SpawnGroup): this {
    this.spawns.push(s);
    return this;
  }

  interact(d: InteractableDef): this {
    this.interactables.push(d);
    this.clearAround(d.x, d.y, 0.9);
    const tx = Math.floor(d.x);
    const ty = Math.floor(d.y);
    if (this.in(tx, ty)) {
      this.reserved[ty * this.w + tx] = 1;
      this.occupied[ty * this.w + tx] = 1;
    }
    return this;
  }

  trigger(t: TriggerDef): this {
    this.triggers.push(t);
    return this;
  }

  qi(spot: QiSpot): this {
    this.qiSpots.push(spot);
    return this;
  }

  build(def: ZoneDef): ZoneData {
    const blocked = new Uint8Array(this.w * this.h);
    for (let i = 0; i < blocked.length; i++) {
      blocked[i] = GROUND_INFO[this.ground[i]!]!.blocked || this.propBlock[i] ? 1 : 0;
    }
    return {
      id: def.id,
      name: def.name,
      subtitle: def.subtitle,
      width: this.w,
      height: this.h,
      ground: this.ground,
      blocked,
      props: this.props,
      portals: this.portals,
      spawns: this.spawns,
      interactables: this.interactables,
      triggers: this.triggers,
      points: this.points,
      qiSpots: this.qiSpots,
      ambient: def.ambient,
      qiDensity: def.qiDensity,
      safe: def.safe,
    };
  }
}

export function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
