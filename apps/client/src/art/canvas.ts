import { ART_RES, HALF_H, HALF_W } from '../config';

export type Ctx = CanvasRenderingContext2D;

export interface Drawn {
  canvas: HTMLCanvasElement;
  /** Anchor (ground contact point) in logical (1×) pixels. */
  ax: number;
  ay: number;
  w: number;
  h: number;
}

/** Canvas at `res`× resolution; drawing code uses logical (1×) units. */
export function makeCanvas(w: number, h: number, res = ART_RES): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * res));
  c.height = Math.max(1, Math.ceil(h * res));
  const g = c.getContext('2d')!;
  g.scale(res, res);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  return { c, g };
}

/* ───────────────────────── colours ───────────────────────── */

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const v = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export function rgba(r: number, g: number, b: number, a = 1): string {
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
}

/** amt in [-1, 1]: negative darkens towards black, positive lightens towards white. */
export function shade(hex: string, amt: number, alpha = 1): string {
  const [r, g, b] = hexToRgb(hex);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  return rgba(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p, alpha);
}

export function mix(a: string, b: string, t: number, alpha = 1): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgba(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t, alpha);
}

export function alpha(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgba(r, g, b, a);
}

/* ───────────────────────── random ───────────────────────── */

export function seeded(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ───────────────────────── primitives ───────────────────────── */

export function poly(g: Ctx, pts: [number, number][], fill?: string | CanvasGradient, stroke?: string, lw = 1): void {
  if (pts.length === 0) return;
  g.beginPath();
  g.moveTo(pts[0]![0], pts[0]![1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i]![0], pts[i]![1]);
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
}

export function ellipse(g: Ctx, x: number, y: number, rx: number, ry: number, fill?: string | CanvasGradient, stroke?: string, lw = 1, rot = 0): void {
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
}

export function circle(g: Ctx, x: number, y: number, r: number, fill?: string | CanvasGradient, stroke?: string, lw = 1): void {
  ellipse(g, x, y, r, r, fill, stroke, lw);
}

export function line(g: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, lw = 1): void {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.stroke();
}

export function radial(g: Ctx, x: number, y: number, r: number, stops: [number, string][]): CanvasGradient {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
}

export function linear(g: Ctx, x1: number, y1: number, x2: number, y2: number, stops: [number, string][]): CanvasGradient {
  const gr = g.createLinearGradient(x1, y1, x2, y2);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
}

export function glow(g: Ctx, x: number, y: number, r: number, color: string, a = 0.6): void {
  g.fillStyle = radial(g, x, y, r, [[0, alpha(color, a)], [0.4, alpha(color, a * 0.45)], [1, alpha(color, 0)]]);
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** Soft elliptical ground shadow. */
export function groundShadow(g: Ctx, x: number, y: number, rx: number, ry: number, a = 0.32): void {
  g.save();
  g.translate(x, y);
  g.scale(1, ry / rx);
  g.fillStyle = radial(g, 0, 0, rx, [[0, `rgba(0,0,0,${a})`], [0.7, `rgba(0,0,0,${a * 0.55})`], [1, 'rgba(0,0,0,0)']]);
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/* ───────────────────────── isometric helpers ───────────────────────── */

export interface IsoCorners {
  T: [number, number];
  R: [number, number];
  B: [number, number];
  L: [number, number];
}

/** Corners of a world-space footprint (fw × fd tiles) centred at screen (cx, cy), lifted by z px. */
export function isoCorners(cx: number, cy: number, fw: number, fd: number, z = 0): IsoCorners {
  const hx = fw / 2;
  const hy = fd / 2;
  const p = (wx: number, wy: number): [number, number] => [cx + (wx - wy) * HALF_W, cy + (wx + wy) * HALF_H - z];
  return { T: p(-hx, -hy), R: p(hx, -hy), B: p(hx, hy), L: p(-hx, hy) };
}

export interface BoxColors {
  top: string | CanvasGradient;
  left: string | CanvasGradient;
  right: string | CanvasGradient;
  edge?: string;
}

/** Iso box: left (+y) face, right (+x) face and top. */
export function isoBox(g: Ctx, cx: number, cy: number, fw: number, fd: number, h: number, col: BoxColors, z0 = 0): IsoCorners {
  const b = isoCorners(cx, cy, fw, fd, z0);
  const t = isoCorners(cx, cy, fw, fd, z0 + h);
  poly(g, [b.L, b.B, t.B, t.L], col.left, col.edge, 0.6);
  poly(g, [b.B, b.R, t.R, t.B], col.right, col.edge, 0.6);
  poly(g, [t.T, t.R, t.B, t.L], col.top, col.edge, 0.6);
  return t;
}

export function diamond(g: Ctx, cx: number, cy: number, hw: number, hh: number, fill?: string | CanvasGradient, stroke?: string): void {
  poly(g, [[cx, cy - hh], [cx + hw, cy], [cx, cy + hh], [cx - hw, cy]], fill, stroke);
}

/** Clip to a polygon then draw parallel stripes (roof tiles, planks). */
export function stripes(g: Ctx, clip: [number, number][], from: [number, number], dir: [number, number], step: number, count: number, color: string, lw = 1): void {
  g.save();
  g.beginPath();
  g.moveTo(clip[0]![0], clip[0]![1]);
  for (const p of clip.slice(1)) g.lineTo(p[0], p[1]);
  g.closePath();
  g.clip();
  const nx = -dir[1];
  const ny = dir[0];
  g.strokeStyle = color;
  g.lineWidth = lw;
  for (let i = -count; i <= count; i++) {
    const ox = from[0] + nx * step * i;
    const oy = from[1] + ny * step * i;
    g.beginPath();
    g.moveTo(ox - dir[0] * 400, oy - dir[1] * 400);
    g.lineTo(ox + dir[0] * 400, oy + dir[1] * 400);
    g.stroke();
  }
  g.restore();
}

/** Scatter little strokes (grass blades, texture noise) inside a clip polygon. */
export function speckle(g: Ctx, clip: [number, number][], rng: () => number, n: number, colors: string[], size: [number, number], bounds: [number, number, number, number]): void {
  g.save();
  g.beginPath();
  g.moveTo(clip[0]![0], clip[0]![1]);
  for (const p of clip.slice(1)) g.lineTo(p[0], p[1]);
  g.closePath();
  g.clip();
  const [x0, y0, x1, y1] = bounds;
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[Math.floor(rng() * colors.length)]!;
    const s = size[0] + rng() * (size[1] - size[0]);
    g.fillRect(x0 + rng() * (x1 - x0), y0 + rng() * (y1 - y0), s, s * 0.6);
  }
  g.restore();
}
