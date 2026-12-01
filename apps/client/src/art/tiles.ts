import { GROUND } from '@tmvd/shared';
import { HALF_H, HALF_W } from '../config';
import { alpha, circle, diamond, line, linear, makeCanvas, poly, radial, seeded, shade, type Ctx } from './canvas';

/** Ground tiles are baked at 1× into big zone images, so they are drawn at res 1. */
export const TILE_PAD = 10;
export const TILE_CW = HALF_W * 2 + TILE_PAD * 2;
export const TILE_CH = HALF_H * 2 + TILE_PAD * 2;
export const VARIANTS = 4;

interface GroundStyle {
  base: string;
  dark: string;
  light: string;
  /** Ragged organic edges that spill onto neighbours. */
  ragged: boolean;
  priority: number;
  detail: (g: Ctx, cx: number, cy: number, rnd: () => number, s: GroundStyle) => void;
}

const DIAMOND = (cx: number, cy: number, k = 1): [number, number][] => [
  [cx, cy - HALF_H * k], [cx + HALF_W * k, cy], [cx, cy + HALF_H * k], [cx - HALF_W * k, cy],
];

function inDiamond(x: number, y: number, cx: number, cy: number, k = 0.95): boolean {
  return Math.abs(x - cx) / (HALF_W * k) + Math.abs(y - cy) / (HALF_H * k) <= 1;
}

function blades(g: Ctx, cx: number, cy: number, rnd: () => number, n: number, colors: string[], len: [number, number]): void {
  for (let i = 0; i < n; i++) {
    const x = cx + (rnd() * 2 - 1) * HALF_W;
    const y = cy + (rnd() * 2 - 1) * HALF_H;
    if (!inDiamond(x, y, cx, cy, 1.05)) continue;
    const l = len[0] + rnd() * (len[1] - len[0]);
    line(g, x, y, x + (rnd() - 0.5) * 2, y - l, colors[Math.floor(rnd() * colors.length)]!, 0.9);
  }
}

function dots(g: Ctx, cx: number, cy: number, rnd: () => number, n: number, colors: string[], r: [number, number], k = 1): void {
  for (let i = 0; i < n; i++) {
    const x = cx + (rnd() * 2 - 1) * HALF_W * k;
    const y = cy + (rnd() * 2 - 1) * HALF_H * k;
    if (!inDiamond(x, y, cx, cy, k)) continue;
    g.fillStyle = colors[Math.floor(rnd() * colors.length)]!;
    g.beginPath();
    g.ellipse(x, y, r[0] + rnd() * (r[1] - r[0]), (r[0] + rnd() * (r[1] - r[0])) * 0.6, 0, 0, Math.PI * 2);
    g.fill();
  }
}

/** Iso-aligned grid lines (flagstones, bricks, plaza slabs). */
function isoGrid(g: Ctx, cx: number, cy: number, div: number, color: string, lw = 0.8, offsetRows = false): void {
  g.save();
  g.beginPath();
  const d = DIAMOND(cx, cy);
  g.moveTo(d[0]![0], d[0]![1]);
  for (const p of d.slice(1)) g.lineTo(p[0], p[1]);
  g.closePath();
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = lw;
  for (let i = 1; i < div; i++) {
    const t = i / div;
    // lines parallel to the world y axis (screen "/")
    const ax = cx - HALF_W + t * HALF_W;
    const ay = cy - t * HALF_H;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(ax + HALF_W, ay + HALF_H);
    g.stroke();
    if (!offsetRows) {
      const bx = cx + t * HALF_W;
      const by = cy - HALF_H + t * HALF_H;
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx - HALF_W, by + HALF_H);
      g.stroke();
    }
  }
  g.restore();
}

const STYLES: Partial<Record<number, GroundStyle>> = {
  [GROUND.grass]: {
    base: '#557f48', dark: '#4a7340', light: '#68935a', ragged: true, priority: 14,
    detail: (g, cx, cy, r, s) => {
      dots(g, cx, cy, r, 5, [alpha(s.dark, 0.3), alpha(s.light, 0.25)], [3, 7]);
      blades(g, cx, cy, r, 22, [s.dark, s.light, '#76a062', '#4f7a45'], [2, 4]);
    },
  },
  [GROUND.grassDark]: {
    base: '#46663f', dark: '#3c5a37', light: '#55764b', ragged: true, priority: 13,
    detail: (g, cx, cy, r, s) => {
      dots(g, cx, cy, r, 5, [alpha(s.dark, 0.3), alpha(s.light, 0.25)], [3, 7]);
      blades(g, cx, cy, r, 22, [s.dark, s.light, '#5d7a50'], [2, 4]);
    },
  },
  [GROUND.grassFlower]: {
    base: '#5a8549', dark: '#45703e', light: '#73a05c', ragged: true, priority: 15,
    detail: (g, cx, cy, r, s) => {
      blades(g, cx, cy, r, 22, [s.dark, s.light], [2, 4]);
      dots(g, cx, cy, r, 9, ['#f4efe2', '#f2d36b', '#e88aa8', '#b49ae0', '#ffffff'], [0.9, 1.6], 0.9);
    },
  },
  [GROUND.dirt]: {
    base: '#8b7152', dark: '#6f5a40', light: '#a2896a', ragged: true, priority: 6,
    detail: (g, cx, cy, r, s) => {
      dots(g, cx, cy, r, 10, [alpha(s.dark, 0.6), alpha(s.light, 0.6)], [1.5, 4]);
      dots(g, cx, cy, r, 6, ['#bfae92', '#6a5a48'], [0.6, 1.2]);
    },
  },
  [GROUND.path]: {
    base: '#8c8880', dark: '#66625c', light: '#a8a49c', ragged: false, priority: 7,
    detail: (g, cx, cy, r, s) => {
      // irregular flagstones
      for (let i = 0; i < 5; i++) {
        const x = cx + (r() * 1.4 - 0.7) * HALF_W;
        const y = cy + (r() * 1.4 - 0.7) * HALF_H;
        const w = 7 + r() * 8;
        const h = 3.5 + r() * 4;
        poly(g, [[x - w, y], [x - w * 0.3, y - h], [x + w, y - h * 0.4], [x + w * 0.5, y + h]], alpha(i % 2 ? s.light : s.base, 0.9), alpha(s.dark, 0.7), 0.7);
      }
    },
  },
  [GROUND.plaza]: {
    base: '#d3cfc3', dark: '#aaa597', light: '#ebe7dc', ragged: false, priority: 8,
    detail: (g, cx, cy, r, s) => {
      g.fillStyle = linear(g, cx - HALF_W, cy - HALF_H, cx + HALF_W, cy + HALF_H, [[0, alpha(s.light, 0.6)], [1, alpha(s.dark, 0.3)]]);
      poly(g, DIAMOND(cx, cy));
      g.fill();
      isoGrid(g, cx, cy, 2, alpha(s.dark, 0.9), 0.8);
      dots(g, cx, cy, r, 3, [alpha('#b8b2a2', 0.6)], [1, 2.5]);
    },
  },
  [GROUND.wood]: {
    base: '#8a6440', dark: '#5e4329', light: '#a27a52', ragged: false, priority: 9,
    detail: (g, cx, cy, _r, s) => {
      isoGrid(g, cx, cy, 4, alpha(s.dark, 0.95), 1, true);
      diamond(g, cx, cy, HALF_W, HALF_H, undefined, alpha(s.dark, 0.8));
    },
  },
  [GROUND.water]: {
    base: '#2d5a6e', dark: '#21465a', light: '#4d8aa0', ragged: false, priority: 1,
    detail: (g, cx, cy, r, s) => {
      g.fillStyle = radial(g, cx, cy, HALF_W, [[0, alpha('#3a7088', 0.6)], [1, alpha(s.dark, 0)]]);
      poly(g, DIAMOND(cx, cy));
      g.fill();
      for (let i = 0; i < 3; i++) {
        const x = cx + (r() - 0.5) * HALF_W * 1.2;
        const y = cy + (r() - 0.5) * HALF_H * 1.2;
        g.strokeStyle = alpha('#9fd0e0', 0.35 + r() * 0.2);
        g.lineWidth = 0.8;
        g.beginPath();
        g.ellipse(x, y, 5 + r() * 5, 1.4, 0, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
      }
    },
  },
  [GROUND.shallow]: {
    base: '#4f8c8e', dark: '#3a6e72', light: '#7fb6b2', ragged: true, priority: 2,
    detail: (g, cx, cy, r, s) => {
      dots(g, cx, cy, r, 5, [alpha('#b8a87e', 0.35)], [3, 6]);
      for (let i = 0; i < 2; i++) {
        g.strokeStyle = alpha(s.light, 0.55);
        g.lineWidth = 0.8;
        g.beginPath();
        g.ellipse(cx + (r() - 0.5) * 30, cy + (r() - 0.5) * 14, 6, 1.5, 0, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
      }
    },
  },
  [GROUND.sand]: {
    base: '#c2ac82', dark: '#a48e66', light: '#d8c69e', ragged: true, priority: 4,
    detail: (g, cx, cy, r, s) => dots(g, cx, cy, r, 16, [s.dark, s.light, '#b09a72'], [0.5, 1.4]),
  },
  [GROUND.rock]: {
    base: '#6c6862', dark: '#4e4a45', light: '#86827a', ragged: true, priority: 6,
    detail: (g, cx, cy, r, s) => {
      dots(g, cx, cy, r, 6, [alpha(s.light, 0.6), alpha(s.dark, 0.6)], [2, 5]);
      for (let i = 0; i < 2; i++) {
        const x = cx + (r() - 0.5) * 36;
        const y = cy + (r() - 0.5) * 16;
        g.strokeStyle = alpha(s.dark, 0.8);
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 4 + r() * 4, y + 1 + r() * 2);
        g.lineTo(x + 7 + r() * 5, y - 1);
        g.stroke();
      }
    },
  },
  [GROUND.swamp]: {
    base: '#465036', dark: '#2f3a28', light: '#5f6a40', ragged: true, priority: 3,
    detail: (g, cx, cy, r, s) => {
      dots(g, cx, cy, r, 4, [alpha('#2a3a30', 0.8)], [4, 8]);
      dots(g, cx, cy, r, 10, [alpha('#8fae4a', 0.5), alpha(s.light, 0.7)], [0.6, 1.4]);
    },
  },
  [GROUND.farm]: {
    base: '#5e6c45', dark: '#46523a', light: '#7ea05a', ragged: false, priority: 5,
    detail: (g, cx, cy, r, s) => {
      g.fillStyle = alpha('#6a8a9a', 0.25);
      poly(g, DIAMOND(cx, cy, 0.9));
      g.fill();
      for (let row = -3; row <= 3; row++) {
        for (let k = -3; k <= 3; k++) {
          const wx = row * 0.26;
          const wy = k * 0.26;
          const x = cx + (wx - wy) * HALF_W;
          const y = cy + (wx + wy) * HALF_H;
          if (!inDiamond(x, y, cx, cy, 0.9)) continue;
          line(g, x, y, x - 1, y - 3 - r() * 2, s.light, 1);
          line(g, x, y, x + 1.2, y - 2.5 - r() * 2, '#9cc06a', 0.8);
        }
      }
      diamond(g, cx, cy, HALF_W, HALF_H, undefined, alpha(s.dark, 0.7));
    },
  },
  [GROUND.moss]: {
    base: '#4b6a3e', dark: '#38543a', light: '#6a8a4a', ragged: true, priority: 12,
    detail: (g, cx, cy, r, s) => dots(g, cx, cy, r, 14, [s.light, s.dark, '#7a9a52'], [1, 3]),
  },
  [GROUND.ancient]: {
    base: '#5c6070', dark: '#41444f', light: '#757a8a', ragged: false, priority: 8,
    detail: (g, cx, cy, r, s) => {
      isoGrid(g, cx, cy, 2, alpha(s.dark, 0.95), 1);
      dots(g, cx, cy, r, 4, [alpha(s.light, 0.5)], [1, 3]);
      if (r() < 0.35) {
        g.strokeStyle = alpha('#7fe6ff', 0.35);
        g.lineWidth = 0.8;
        const x = cx + (r() - 0.5) * 20;
        const y = cy + (r() - 0.5) * 8;
        g.beginPath();
        g.moveTo(x - 4, y);
        g.lineTo(x, y - 2);
        g.lineTo(x + 4, y);
        g.lineTo(x, y + 2);
        g.closePath();
        g.stroke();
      }
    },
  },
  [GROUND.cloud]: {
    base: '#dfe7ee', dark: '#b8c6d4', light: '#ffffff', ragged: true, priority: 0,
    detail: (g, cx, cy, r, s) => {
      // very soft highlights only — the drifting cloud sprites carry the motion
      for (let i = 0; i < 2; i++) {
        const x = cx + (r() - 0.5) * 40;
        const y = cy + (r() - 0.5) * 16;
        g.fillStyle = radial(g, x, y, 16, [[0, alpha(s.light, 0.3)], [1, alpha(s.light, 0)]]);
        g.beginPath();
        g.ellipse(x, y, 18, 9, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
  },
  [GROUND.darkSoil]: {
    base: '#3d3631', dark: '#2a2420', light: '#524840', ragged: true, priority: 10,
    detail: (g, cx, cy, r, s) => dots(g, cx, cy, r, 14, [s.dark, s.light, '#5c5248'], [0.8, 2.6]),
  },
  [GROUND.bloodStone]: {
    base: '#4f1f24', dark: '#33121a', light: '#6e2a30', ragged: false, priority: 9,
    detail: (g, cx, cy, r, s) => {
      isoGrid(g, cx, cy, 2, alpha(s.dark, 0.9), 1);
      for (let i = 0; i < 2; i++) {
        g.strokeStyle = alpha('#ff3a4a', 0.25 + r() * 0.25);
        g.lineWidth = 0.8;
        const x = cx + (r() - 0.5) * 34;
        const y = cy + (r() - 0.5) * 14;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 4, y - 3, x + 9, y + 1);
        g.stroke();
      }
    },
  },
  [GROUND.brick]: {
    base: '#94583f', dark: '#6e3e2c', light: '#ad6c50', ragged: false, priority: 8,
    detail: (g, cx, cy, r, s) => {
      isoGrid(g, cx, cy, 3, alpha('#5a3022', 0.9), 0.9, true);
      dots(g, cx, cy, r, 5, [alpha(s.light, 0.5), alpha(s.dark, 0.4)], [2, 4]);
    },
  },
  [GROUND.forest]: {
    base: '#4a5534', dark: '#363f26', light: '#5f6a40', ragged: true, priority: 11,
    detail: (g, cx, cy, r, s) => {
      dots(g, cx, cy, r, 12, ['#8a6a3a', '#a0783a', '#6a5030', s.light, s.dark], [1, 2.4]);
      blades(g, cx, cy, r, 8, [s.light, '#6f7a48'], [2, 3]);
    },
  },
};

export function groundPriority(g: number): number {
  return STYLES[g]?.priority ?? -1;
}

/** Sentinel for "outside the map": never draws a cliff. */
export const OUTSIDE = 255;

export function isVoid(g: number): boolean {
  return g === GROUND.abyss || g === GROUND.cloud;
}

/** One tile variant on a (TILE_CW × TILE_CH) canvas; tile centre at (TILE_CW/2, TILE_CH/2). */
export function drawGroundTile(ground: number, variant: number): HTMLCanvasElement | null {
  const s = STYLES[ground];
  if (!s) return null;
  const { c, g } = makeCanvas(TILE_CW, TILE_CH, 1);
  const cx = TILE_CW / 2;
  const cy = TILE_CH / 2;
  const rnd = seeded(ground * 7919 + variant * 104729 + 17);
  // base diamond (slightly oversized to hide seams)
  g.fillStyle = s.base;
  poly(g, DIAMOND(cx, cy, 1.04));
  g.fill();
  if (s.ragged) {
    // organic blobs along the edge that spill over neighbours
    const pts = DIAMOND(cx, cy, 1);
    for (let e = 0; e < 4; e++) {
      const [ax, ay] = pts[e]!;
      const [bx, by] = pts[(e + 1) % 4]!;
      for (let i = 0; i < 9; i++) {
        const t = rnd();
        const x = ax + (bx - ax) * t + (rnd() - 0.5) * 6;
        const y = ay + (by - ay) * t + (rnd() - 0.5) * 3;
        g.fillStyle = rnd() < 0.5 ? s.base : shade(s.base, -0.06);
        g.beginPath();
        g.ellipse(x, y, 3 + rnd() * 4, 2 + rnd() * 2, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  // Man-made surfaces get a faint per-slab shading; natural ground stays flat so the grid disappears.
  if (!s.ragged) {
    g.save();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = linear(g, cx - HALF_W, cy - HALF_H, cx + HALF_W, cy + HALF_H, [[0, alpha('#ffffff', 0.05)], [1, alpha('#000000', 0.06)]]);
    g.fillRect(0, 0, TILE_CW, TILE_CH);
    g.restore();
  }
  s.detail(g, cx, cy, rnd, s);
  return c;
}

/** Cliff face hanging below a tile edge that borders the void (floating islands). */
export function drawCliff(g: Ctx, tx: number, ty: number, side: 'right' | 'left', depth: number, rockTone = '#5f5a52'): void {
  // tx, ty: screen position of the tile centre
  const B: [number, number] = [tx, ty + HALF_H];
  const E: [number, number] = side === 'right' ? [tx + HALF_W, ty] : [tx - HALF_W, ty];
  const grad = linear(g, 0, ty, 0, ty + HALF_H + depth, [[0, shade(rockTone, side === 'right' ? -0.15 : 0.02)], [1, shade(rockTone, -0.75, 0.85)]]);
  poly(g, [E, B, [B[0], B[1] + depth], [E[0], E[1] + depth * 0.92]], grad);
  g.strokeStyle = alpha('#2a2622', 0.55);
  g.lineWidth = 0.8;
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    const x = E[0] + (B[0] - E[0]) * t;
    const y = E[1] + (B[1] - E[1]) * t;
    g.beginPath();
    g.moveTo(x, y + 2);
    g.lineTo(x + (i % 2 ? 1.5 : -1.5), y + depth * 0.6);
    g.stroke();
  }
  // grassy lip
  line(g, E[0], E[1] + 0.5, B[0], B[1] + 0.5, alpha('#2f3a26', 0.6), 1.4);
}

/** Small earth bank where land meets water on the viewer side. */
export function drawBank(g: Ctx, tx: number, ty: number, side: 'right' | 'left'): void {
  const B: [number, number] = [tx, ty + HALF_H];
  const E: [number, number] = side === 'right' ? [tx + HALF_W, ty] : [tx - HALF_W, ty];
  poly(g, [E, B, [B[0], B[1] + 5], [E[0], E[1] + 5]], side === 'right' ? '#4a3e2c' : '#5a4a34');
}

/** Small decorative stamp drawn on top of baked ground (pebbles, tufts). */
export function decal(g: Ctx, x: number, y: number, kind: number, rnd: () => number): void {
  if (kind === 0) {
    for (let i = 0; i < 3; i++) circle(g, x + (rnd() - 0.5) * 6, y + (rnd() - 0.5) * 3, 0.8 + rnd(), alpha('#9a958a', 0.8));
  } else {
    for (let i = 0; i < 5; i++) line(g, x + i - 2, y, x + i - 2 + (rnd() - 0.5) * 2, y - 3 - rnd() * 3, alpha('#7fa865', 0.9), 0.9);
  }
}
