import type { PropKind } from '@tmvd/shared';
import { HALF_H, HALF_W } from '../config';
import {
  alpha, circle, ellipse, glow, groundShadow, isoBox, isoCorners, line, linear, makeCanvas, mix, poly, radial, seeded, shade,
  stripes, type Ctx, type Drawn,
} from './canvas';

type P = [number, number];

function make(w: number, h: number, ax: number, ay: number, fn: (g: Ctx, ax: number, ay: number) => void): Drawn {
  const { c, g } = makeCanvas(w, h);
  fn(g, ax, ay);
  return { canvas: c, ax, ay, w, h };
}

const lerpP = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const up = (p: P, v: number): P => [p[0], p[1] - v];
const CJK = "'KaiTi','STKaiti','Kaiti SC','BiauKai','SimSun','Songti SC','Noto Serif CJK SC',serif";

/* ─────────────────────────────── foliage ─────────────────────────────── */

function blob(g: Ctx, x: number, y: number, r: number, base: string, light: string, rnd: () => number, n = 7, flat = 0.75): void {
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * r * 0.55;
    const bx = x + Math.cos(a) * d;
    const by = y + Math.sin(a) * d * flat;
    const br = r * (0.42 + rnd() * 0.3);
    ellipse(g, bx, by, br, br * flat, radial(g, bx - br * 0.35, by - br * 0.4, br * 1.3, [[0, light], [0.55, base], [1, shade(base, -0.35)]]));
  }
}

function trunk(g: Ctx, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, color: string): void {
  const nx = (y1 - y0) === 0 ? 0 : 1;
  poly(g, [[x0 - w0 / 2 * nx, y0], [x1 - w1 / 2, y1], [x1 + w1 / 2, y1], [x0 + w0 / 2, y0]], linear(g, x0 - w0, 0, x0 + w0, 0, [[0, shade(color, 0.15)], [0.6, color], [1, shade(color, -0.4)]]));
}

function pine(dark: boolean, seed: number): Drawn {
  return make(116, 176, 58, 166, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax, ay, 26, 10);
    const top = ay - 118;
    trunk(g, ax, ay, ax - 4, top + 20, 9, 4, dark ? '#3a2e28' : '#5b4232');
    const base = dark ? '#1f3a33' : '#2e5a3a';
    const light = dark ? '#3e6152' : '#5b8f58';
    const pads: [number, number, number][] = [[0, -26, 34], [-8, -48, 30], [10, -66, 27], [-4, -86, 24], [4, -104, 18], [0, -118, 12]];
    for (const [dx, dy, r] of pads) {
      const x = ax + dx + (rnd() - 0.5) * 6;
      const y = ay + dy;
      blob(g, x - r * 0.4, y, r * 0.7, base, light, rnd, 6, 0.45);
      blob(g, x + r * 0.45, y + 2, r * 0.6, base, light, rnd, 5, 0.45);
    }
    for (let i = 0; i < 18; i++) circle(g, ax + (rnd() - 0.5) * 50, ay - 30 - rnd() * 85, 1 + rnd() * 1.4, alpha(dark ? '#7fa89a' : '#9fcf7a', 0.5));
  });
}

function willow(seed: number): Drawn {
  return make(130, 156, 65, 146, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax, ay, 30, 11);
    trunk(g, ax, ay, ax + 3, ay - 60, 12, 7, '#4e3c2c');
    line(g, ax + 2, ay - 50, ax - 18, ay - 76, '#4e3c2c', 4);
    line(g, ax + 3, ay - 56, ax + 22, ay - 80, '#4e3c2c', 4);
    blob(g, ax, ay - 92, 42, '#5f8f45', '#9cc46a', rnd, 12, 0.62);
    for (let i = 0; i < 46; i++) {
      const x = ax + (rnd() - 0.5) * 84;
      const y = ay - 100 + rnd() * 26;
      const len = 28 + rnd() * 34;
      g.strokeStyle = alpha(rnd() < 0.5 ? '#7fae58' : '#a6cc78', 0.75);
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (rnd() - 0.5) * 8, y + len * 0.5, x + (rnd() - 0.5) * 6, y + len);
      g.stroke();
    }
  });
}

function bamboo(seed: number): Drawn {
  return make(84, 178, 42, 170, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax, ay, 22, 8);
    const n = 6 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      const x = ax + (rnd() - 0.5) * 30;
      const h = 110 + rnd() * 54;
      const lean = (rnd() - 0.5) * 16;
      const col = rnd() < 0.3 ? '#8aa84a' : '#5f9448';
      g.strokeStyle = col;
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(x, ay - (rnd() * 4));
      g.quadraticCurveTo(x + lean * 0.3, ay - h * 0.5, x + lean, ay - h);
      g.stroke();
      for (let k = 14; k < h; k += 15) {
        const t = k / h;
        const nx = x + lean * t * t;
        line(g, nx - 1.6, ay - k, nx + 1.6, ay - k, shade(col, -0.35), 1);
      }
      for (let k = 0; k < 4; k++) {
        const t = 0.55 + rnd() * 0.45;
        const lx = x + lean * t * t;
        const ly = ay - h * t;
        const dir = rnd() < 0.5 ? -1 : 1;
        g.fillStyle = alpha(rnd() < 0.5 ? '#7fb45a' : '#5c8f3e', 0.9);
        g.beginPath();
        g.moveTo(lx, ly);
        g.quadraticCurveTo(lx + dir * 8, ly - 4, lx + dir * 17, ly + 3);
        g.quadraticCurveTo(lx + dir * 8, ly + 1, lx, ly);
        g.fill();
      }
    }
  });
}

function blossomTree(seed: number, colors: string[], trunkCol: string, w = 120, h = 136): Drawn {
  return make(w, h, w / 2, h - 10, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax, ay, 28, 10);
    trunk(g, ax, ay, ax - 6, ay - 46, 10, 6, trunkCol);
    line(g, ax - 5, ay - 40, ax - 26, ay - 66, trunkCol, 4);
    line(g, ax - 5, ay - 44, ax + 20, ay - 70, trunkCol, 4);
    line(g, ax - 6, ay - 46, ax - 2, ay - 84, trunkCol, 3);
    const clusters: P[] = [[-26, -74], [20, -78], [-2, -94], [-14, -86], [14, -92], [0, -70]];
    for (const [dx, dy] of clusters) blob(g, ax + dx, ay + dy, 22, colors[1]!, colors[0]!, rnd, 7, 0.7);
    for (let i = 0; i < 40; i++) circle(g, ax + (rnd() - 0.5) * 80, ay - 60 - rnd() * 50, 1 + rnd() * 1.3, alpha(colors[2]!, 0.9));
  });
}

function banyan(seed: number): Drawn {
  return make(220, 214, 110, 196, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax, ay, 62, 24, 0.38);
    const col = '#4a3a2c';
    poly(g, [[ax - 24, ay], [ax - 12, ay - 70], [ax + 12, ay - 74], [ax + 26, ay]], linear(g, ax - 26, 0, ax + 26, 0, [[0, shade(col, 0.15)], [1, shade(col, -0.4)]]));
    for (let i = 0; i < 9; i++) {
      const x = ax + (rnd() - 0.5) * 140;
      line(g, x, ay - 4 - rnd() * 6, x + (rnd() - 0.5) * 6, ay - 100, alpha('#5a4636', 0.8), 1.4 + rnd());
    }
    line(g, ax - 10, ay - 60, ax - 60, ay - 100, col, 8);
    line(g, ax + 10, ay - 62, ax + 64, ay - 104, col, 8);
    const clusters: P[] = [[-62, -112], [60, -116], [0, -140], [-30, -150], [32, -150], [-80, -128], [84, -128], [0, -110]];
    for (const [dx, dy] of clusters) blob(g, ax + dx, ay + dy, 44, '#2c5532', '#5c8c4c', rnd, 9, 0.6);
    for (let i = 0; i < 30; i++) circle(g, ax + (rnd() - 0.5) * 180, ay - 100 - rnd() * 70, 1.2, alpha('#a6cf7a', 0.5));
    // red cloth ribbons tied around the trunk (village shrine tree)
    line(g, ax - 18, ay - 30, ax + 18, ay - 34, '#b33a2b', 2.4);
    line(g, ax + 6, ay - 32, ax + 10, ay - 18, '#b33a2b', 1.6);
  });
}

function deadTree(seed: number): Drawn {
  return make(110, 140, 55, 132, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax, ay, 20, 7);
    const col = '#3c3632';
    const branch = (x: number, y: number, a: number, len: number, w: number, depth: number) => {
      const x2 = x + Math.cos(a) * len;
      const y2 = y + Math.sin(a) * len;
      line(g, x, y, x2, y2, col, w);
      if (depth > 0) {
        branch(x2, y2, a - 0.4 - rnd() * 0.4, len * 0.7, w * 0.65, depth - 1);
        branch(x2, y2, a + 0.3 + rnd() * 0.4, len * 0.65, w * 0.6, depth - 1);
      }
    };
    trunk(g, ax, ay, ax + 2, ay - 56, 10, 6, col);
    branch(ax + 2, ay - 54, -Math.PI / 2 - 0.3, 26, 5, 3);
    branch(ax + 2, ay - 50, -Math.PI / 2 + 0.5, 22, 4, 2);
  });
}

/* ─────────────────────────────── small plants & rocks ─────────────────────────────── */

function bush(seed: number): Drawn {
  return make(52, 38, 26, 32, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax, ay, 17, 6, 0.25);
    blob(g, ax, ay - 9, 15, '#3f6a3a', '#7aa65a', rnd, 7, 0.65);
    if (rnd() < 0.4) for (let i = 0; i < 6; i++) circle(g, ax + (rnd() - 0.5) * 22, ay - 6 - rnd() * 12, 1.3, '#e8d6f0');
  });
}

function tallGrass(seed: number): Drawn {
  return make(40, 34, 20, 30, (g, ax, ay) => {
    const rnd = seeded(seed);
    for (let i = 0; i < 16; i++) {
      const x = ax + (rnd() - 0.5) * 22;
      const h = 10 + rnd() * 14;
      g.strokeStyle = rnd() < 0.5 ? '#5c8a46' : '#7ea65a';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x, ay);
      g.quadraticCurveTo(x + (rnd() - 0.5) * 6, ay - h * 0.6, x + (rnd() - 0.5) * 10, ay - h);
      g.stroke();
    }
  });
}

function flowers(seed: number): Drawn {
  return make(36, 26, 18, 22, (g, ax, ay) => {
    const rnd = seeded(seed);
    const cols = ['#f2d36b', '#e88aa8', '#ffffff', '#b49ae0', '#f08a5a'];
    for (let i = 0; i < 8; i++) {
      const x = ax + (rnd() - 0.5) * 24;
      const y = ay - rnd() * 6;
      line(g, x, y, x, y - 6, '#5c8a46', 1);
      circle(g, x, y - 7, 1.8, cols[Math.floor(rnd() * cols.length)]!);
    }
  });
}

function reeds(seed: number): Drawn {
  return make(36, 60, 18, 54, (g, ax, ay) => {
    const rnd = seeded(seed);
    for (let i = 0; i < 7; i++) {
      const x = ax + (rnd() - 0.5) * 18;
      const h = 30 + rnd() * 18;
      line(g, x, ay, x + (rnd() - 0.5) * 6, ay - h, '#7a8a4a', 1.2);
      if (rnd() < 0.6) ellipse(g, x + (rnd() - 0.5) * 4, ay - h + 4, 1.6, 5, '#7a5432');
    }
  });
}

function mushroom(seed: number): Drawn {
  return make(30, 24, 15, 20, (g, ax, ay) => {
    const rnd = seeded(seed);
    for (let i = 0; i < 3; i++) {
      const x = ax + (i - 1) * 7 + (rnd() - 0.5) * 3;
      const h = 4 + rnd() * 5;
      line(g, x, ay, x, ay - h, '#e8e0d0', 1.8);
      ellipse(g, x, ay - h, 4 + rnd() * 2, 2.4, '#b48ad6', alpha('#3a2a4a', 0.6));
      glow(g, x, ay - h, 6, '#b48ad6', 0.35);
    }
  });
}

function lotus(): Drawn {
  return make(36, 20, 18, 14, (g, ax, ay) => {
    ellipse(g, ax - 4, ay, 10, 4, '#3f7a4a', alpha('#2a5a3a', 0.8));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI - Math.PI;
      ellipse(g, ax + 6 + Math.cos(a) * 3, ay - 3 + Math.sin(a) * 2, 2.2, 3.6, '#f2a6c0', undefined, 1, a + Math.PI / 2);
    }
    circle(g, ax + 6, ay - 4, 1.6, '#f2d36b');
  });
}

function rock(w: number, h: number, seed: number, tone = '#7a766e'): Drawn {
  return make(w + 12, h + 14, (w + 12) / 2, h + 8, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax, ay, w * 0.5, w * 0.18);
    const pts: P[] = [];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / (n - 1)) * Math.PI;
      const r = 0.75 + rnd() * 0.25;
      pts.push([ax + Math.cos(a) * w * 0.5 * r, ay - 2 + Math.sin(a) * h * r]);
    }
    pts.push([ax + w * 0.45, ay], [ax - w * 0.45, ay]);
    poly(g, pts, linear(g, ax - w / 2, ay - h, ax + w / 2, ay, [[0, shade(tone, 0.25)], [0.5, tone], [1, shade(tone, -0.45)]]), alpha('#2a2622', 0.6), 0.8);
    line(g, ax - w * 0.1, ay - h * 0.75, ax + w * 0.15, ay - h * 0.25, alpha('#2a2622', 0.4), 0.8);
    if (rnd() < 0.5) ellipse(g, ax - w * 0.15, ay - h * 0.8, w * 0.18, h * 0.12, alpha('#5f7a45', 0.6));
  });
}

function crystal(seed: number): Drawn {
  return make(44, 60, 22, 54, (g, ax, ay) => {
    const rnd = seeded(seed);
    glow(g, ax, ay - 18, 26, '#6fe3ff', 0.35);
    for (let i = 0; i < 4; i++) {
      const x = ax + (i - 1.5) * 6 + (rnd() - 0.5) * 3;
      const h = 18 + rnd() * 22;
      const lean = (rnd() - 0.5) * 8;
      poly(g, [[x - 4, ay], [x + lean - 1, ay - h], [x + lean + 1.5, ay - h - 4], [x + 4, ay]], linear(g, x - 4, 0, x + 4, 0, [[0, '#dff8ff'], [0.5, '#7fd6f0'], [1, '#3a8aaa']]), alpha('#1a4a5a', 0.7), 0.7);
    }
  });
}

function stalagmite(seed: number): Drawn {
  return make(40, 62, 20, 56, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax, ay, 12, 4);
    poly(g, [[ax - 11, ay], [ax - 2 + (rnd() - 0.5) * 4, ay - 46 - rnd() * 8], [ax + 10, ay]], linear(g, ax - 10, 0, ax + 10, 0, [[0, '#8a847a'], [1, '#45413c']]));
  });
}

/* ─────────────────────────────── architecture ─────────────────────────────── */

interface RoofOpts {
  color: string;
  ridge: string;
  style: 'tile' | 'thatch';
  rise: number;
  overhang: number;
  curl?: number;
}

/** Hip roof with upturned eaves. cx,cy: footprint centre on screen; z: eave height. */
function roof(g: Ctx, cx: number, cy: number, fw: number, fd: number, z: number, o: RoofOpts): void {
  const ex = fw / 2 + o.overhang;
  const ey = fd / 2 + o.overhang;
  const S = (wx: number, wy: number, h: number): P => [cx + (wx - wy) * HALF_W, cy + (wx + wy) * HALF_H - h];
  const curl = o.curl ?? 5;
  const T = S(-ex, -ey, z + curl * 0.5);
  const R = S(ex, -ey, z + curl);
  const B = S(ex, ey, z + curl * 0.4);
  const L = S(-ex, ey, z + curl);
  const H = z + o.rise;
  let faces: { pts: P[]; tone: number; visible: boolean }[];
  if (ex >= ey) {
    const P1 = S(-(ex - ey), 0, H);
    const P2 = S(ex - ey, 0, H);
    faces = [
      { pts: [T, R, P2, P1], tone: -0.3, visible: false },
      { pts: [L, T, P1], tone: -0.15, visible: false },
      { pts: [R, B, P2], tone: -0.2, visible: true },
      { pts: [B, L, P1, P2], tone: 0.08, visible: true },
    ];
  } else {
    const Q1 = S(0, -(ey - ex), H);
    const Q2 = S(0, ey - ex, H);
    faces = [
      { pts: [T, L, Q2, Q1], tone: -0.25, visible: false },
      { pts: [T, R, Q1], tone: -0.3, visible: false },
      { pts: [R, B, Q2, Q1], tone: -0.2, visible: true },
      { pts: [B, L, Q2], tone: 0.08, visible: true },
    ];
  }
  for (const f of faces) {
    const col = shade(o.color, f.tone);
    poly(g, f.pts, col);
    if (!f.visible) continue;
    // tile channels run down the slope
    const top = f.pts.length === 4 ? lerpP(f.pts[2]!, f.pts[3]!, 0.5) : f.pts[2]!;
    const bottom = lerpP(f.pts[0]!, f.pts[1]!, 0.5);
    const dx = top[0] - bottom[0];
    const dy = top[1] - bottom[1];
    const l = Math.hypot(dx, dy) || 1;
    if (o.style === 'tile') {
      stripes(g, f.pts, bottom, [dx / l, dy / l], 3.2, 40, alpha(shade(o.color, -0.55), 0.7), 0.9);
      const ex2 = f.pts[1]![0] - f.pts[0]![0];
      const ey2 = f.pts[1]![1] - f.pts[0]![1];
      const l2 = Math.hypot(ex2, ey2) || 1;
      stripes(g, f.pts, bottom, [ex2 / l2, ey2 / l2], 6, 20, alpha(shade(o.color, 0.25), 0.25), 0.7);
    } else {
      const rnd = seeded(Math.floor(cx * 13 + cy * 7 + f.tone * 100));
      g.save();
      g.beginPath();
      g.moveTo(f.pts[0]![0], f.pts[0]![1]);
      for (const p of f.pts.slice(1)) g.lineTo(p[0], p[1]);
      g.closePath();
      g.clip();
      for (let i = 0; i < 160; i++) {
        const t = rnd();
        const sx = bottom[0] + (rnd() - 0.5) * 120;
        const sy = bottom[1] + (rnd() - 0.5) * 60;
        line(g, sx, sy, sx + dx / l * (6 + t * 6), sy + dy / l * (6 + t * 6), alpha(rnd() < 0.5 ? shade(o.color, -0.3) : shade(o.color, 0.25), 0.7), 0.8);
      }
      g.restore();
    }
    // eave trim
    line(g, f.pts[0]![0], f.pts[0]![1], f.pts[1]![0], f.pts[1]![1], shade(o.color, -0.6), o.style === 'tile' ? 2.2 : 1.6);
  }
  // ridge
  const ridgeA = ex >= ey ? S(-(ex - ey), 0, H) : S(0, -(ey - ex), H);
  const ridgeB = ex >= ey ? S(ex - ey, 0, H) : S(0, ey - ex, H);
  line(g, ridgeA[0], ridgeA[1], ridgeB[0], ridgeB[1], o.ridge, o.style === 'tile' ? 3 : 2.2);
  if (o.style === 'tile') {
    for (const p of [ridgeA, ridgeB]) {
      g.strokeStyle = o.ridge;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(p[0], p[1]);
      g.quadraticCurveTo(p[0] + (p === ridgeA ? -3 : 3), p[1] - 3, p[0] + (p === ridgeA ? -4 : 4), p[1] - 7);
      g.stroke();
    }
    // upturned corner tips
    for (const p of [L, B, R]) {
      g.strokeStyle = shade(o.color, -0.6);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(p[0], p[1]);
      g.quadraticCurveTo(p[0] + (p === L ? -3 : p === R ? 3 : 0), p[1] - 1, p[0] + (p === L ? -5 : p === R ? 5 : 0), p[1] - curl - 2);
      g.stroke();
    }
  }
}

/** Decorations on an iso wall face. face 'left' = +y face (front-left), 'right' = +x face (front-right). */
function faceRect(g: Ctx, base: { L: P; B: P; R: P }, face: 'left' | 'right', u0: number, u1: number, v0: number, v1: number, fill: string, stroke?: string): void {
  const a = face === 'left' ? base.L : base.B;
  const b = face === 'left' ? base.B : base.R;
  const p = (u: number, v: number): P => up(lerpP(a, b, u), v);
  poly(g, [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], fill, stroke, 0.8);
}

function lattice(g: Ctx, base: { L: P; B: P; R: P }, face: 'left' | 'right', u0: number, u1: number, v0: number, v1: number, frame: string, paper: string): void {
  faceRect(g, base, face, u0, u1, v0, v1, paper, frame);
  const a = face === 'left' ? base.L : base.B;
  const b = face === 'left' ? base.B : base.R;
  const p = (u: number, v: number): P => up(lerpP(a, b, u), v);
  for (let i = 1; i < 3; i++) {
    const u = u0 + ((u1 - u0) * i) / 3;
    const A = p(u, v0);
    const Bp = p(u, v1);
    line(g, A[0], A[1], Bp[0], Bp[1], frame, 0.7);
    const v = v0 + ((v1 - v0) * i) / 3;
    const C = p(u0, v);
    const D = p(u1, v);
    line(g, C[0], C[1], D[0], D[1], frame, 0.7);
  }
}

interface BuildingOpts {
  fw: number;
  fd: number;
  wallH: number;
  wall: string;
  frame: string;
  roof: RoofOpts;
  baseH?: number;
  baseColor?: string;
  door?: 'left' | 'right' | 'none';
  windows?: boolean;
  lantern?: boolean;
  plaque?: string;
  pillars?: string;
  openFront?: boolean;
}

function drawBuilding(g: Ctx, cx: number, cy: number, o: BuildingOpts): number {
  const baseH = o.baseH ?? 4;
  const baseCol = o.baseColor ?? '#8a857c';
  isoBox(g, cx, cy, o.fw + 0.3, o.fd + 0.3, baseH, { top: shade(baseCol, 0.1), left: shade(baseCol, -0.1), right: shade(baseCol, -0.35), edge: alpha('#2a2622', 0.4) });
  const z0 = baseH;
  const wallTop = isoBox(g, cx, cy, o.fw, o.fd, o.wallH, {
    top: shade(o.wall, -0.2),
    left: linear(g, 0, cy - z0 - o.wallH, 0, cy, [[0, shade(o.wall, 0.08)], [1, shade(o.wall, -0.12)]]),
    right: linear(g, 0, cy - z0 - o.wallH, 0, cy, [[0, shade(o.wall, -0.18)], [1, shade(o.wall, -0.38)]]),
  }, z0);
  void wallTop;
  const base = isoCorners(cx, cy, o.fw, o.fd, z0);
  const vb = { L: base.L, B: base.B, R: base.R };
  // timber frame
  const pil = o.pillars ?? o.frame;
  for (const p of [base.L, base.B, base.R]) line(g, p[0], p[1], p[0], p[1] - o.wallH, pil, 2.4);
  const midL = lerpP(base.L, base.B, 0.5);
  const midR = lerpP(base.B, base.R, 0.5);
  line(g, midL[0], midL[1], midL[0], midL[1] - o.wallH, pil, 1.6);
  line(g, midR[0], midR[1], midR[0], midR[1] - o.wallH, pil, 1.6);
  const topL = up(base.L, o.wallH - 2);
  const topB = up(base.B, o.wallH - 2);
  const topR = up(base.R, o.wallH - 2);
  line(g, topL[0], topL[1], topB[0], topB[1], o.frame, 2);
  line(g, topB[0], topB[1], topR[0], topR[1], o.frame, 2);
  if (o.openFront) {
    faceRect(g, vb, 'left', 0.08, 0.92, 2, o.wallH * 0.72, alpha('#1a1410', 0.7));
  } else if (o.door && o.door !== 'none') {
    faceRect(g, vb, o.door, 0.38, 0.62, 0, o.wallH * 0.68, '#3a2618', o.frame);
    faceRect(g, vb, o.door, 0.5, 0.505, 0, o.wallH * 0.68, alpha('#000', 0.4));
  }
  if (o.windows) {
    const wf = o.door === 'left' ? ['right'] as const : o.door === 'right' ? ['left'] as const : ['left', 'right'] as const;
    for (const f of wf) {
      lattice(g, vb, f, 0.14, 0.38, o.wallH * 0.38, o.wallH * 0.72, o.frame, '#e8dcc0');
      lattice(g, vb, f, 0.62, 0.86, o.wallH * 0.38, o.wallH * 0.72, o.frame, '#e8dcc0');
    }
    if (o.door === 'left') lattice(g, vb, 'left', 0.1, 0.28, o.wallH * 0.38, o.wallH * 0.7, o.frame, '#e8dcc0');
    if (o.door === 'right') lattice(g, vb, 'right', 0.72, 0.9, o.wallH * 0.38, o.wallH * 0.7, o.frame, '#e8dcc0');
  }
  roof(g, cx, cy, o.fw, o.fd, z0 + o.wallH, o.roof);
  if (o.plaque) {
    const at = up(lerpP(base.L, base.B, 0.5), o.wallH + 3);
    poly(g, [[at[0] - 12, at[1] - 9], [at[0] + 12, at[1] - 3], [at[0] + 12, at[1] + 6], [at[0] - 12, at[1]]], '#2a1a12', '#c9a45c', 1);
    g.save();
    g.translate(at[0], at[1] + 1.5);
    g.transform(1, 0.25, 0, 1, 0, 0);
    g.fillStyle = '#e8c872';
    g.font = `bold 7px ${CJK}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(o.plaque, 0, 0);
    g.restore();
  }
  if (o.lantern) {
    const d = up(lerpP(base.L, base.B, o.door === 'left' ? 0.3 : 0.7), o.wallH * 0.82);
    line(g, d[0], d[1] - 4, d[0], d[1], '#3a2618', 0.8);
    glow(g, d[0], d[1] + 4, 12, '#ff8a3a', 0.45);
    ellipse(g, d[0], d[1] + 4, 3.4, 4.6, '#d63a2a', '#6a1a12', 0.6);
  }
  return z0 + o.wallH + o.roof.rise;
}

function sizeFor(fw: number, fd: number, height: number, pad = 18): { w: number; h: number; ax: number; ay: number } {
  const w = (fw + fd) * HALF_W + pad * 2 + 20;
  const h = (fw + fd) * HALF_H + height + pad * 2;
  return { w, h, ax: w / 2, ay: h - (fw + fd) * HALF_H / 2 - pad };
}

function building(o: BuildingOpts, extraH = 0, after?: (g: Ctx, ax: number, ay: number) => void): Drawn {
  const height = (o.baseH ?? 4) + o.wallH + o.roof.rise + 30 + extraH;
  const s = sizeFor(o.fw + o.roof.overhang * 2, o.fd + o.roof.overhang * 2, height);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    groundShadow(g, ax + 6, ay + 4, (o.fw + o.fd) * HALF_W * 0.62, (o.fw + o.fd) * HALF_H * 0.62, 0.3);
    drawBuilding(g, ax, ay, o);
    after?.(g, ax, ay);
  });
}

function pagodaTower(tiers: number, fw: number, wall: string, frame: string, roofCol: string, ridge: string, tierH: number, topOrnament: 'spire' | 'moon'): Drawn {
  const total = tiers * (tierH + 20) + 70;
  const s = sizeFor(fw + 1.2, fw + 1.2, total);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    groundShadow(g, ax + 6, ay + 4, fw * HALF_W * 1.3, fw * HALF_H * 1.3, 0.32);
    isoBox(g, ax, ay, fw + 0.5, fw + 0.5, 6, { top: '#9a958a', left: '#857f74', right: '#6a655c', edge: alpha('#2a2622', 0.4) });
    let z = 6;
    for (let t = 0; t < tiers; t++) {
      const k = 1 - t * 0.17;
      const f = fw * k;
      isoBox(g, ax, ay, f, f, tierH, {
        top: shade(wall, -0.2),
        left: shade(wall, 0.02),
        right: shade(wall, -0.25),
      }, z);
      const base = isoCorners(ax, ay, f, f, z);
      const vb = { L: base.L, B: base.B, R: base.R };
      for (const p of [base.L, base.B, base.R]) line(g, p[0], p[1], p[0], p[1] - tierH, frame, 2);
      lattice(g, vb, 'left', 0.2, 0.8, tierH * 0.2, tierH * 0.75, frame, '#e8dcc0');
      lattice(g, vb, 'right', 0.2, 0.8, tierH * 0.2, tierH * 0.75, frame, '#e8dcc0');
      z += tierH;
      roof(g, ax, ay, f, f, z, { color: roofCol, ridge, style: 'tile', rise: 13, overhang: 0.42, curl: 6 });
      z += 9;
    }
    const top: P = [ax, ay - z - 6];
    if (topOrnament === 'spire') {
      line(g, top[0], top[1] + 8, top[0], top[1] - 22, '#c9a45c', 2.2);
      for (let i = 0; i < 4; i++) circle(g, top[0], top[1] - 2 - i * 5, 2.6 - i * 0.4, '#e8c872', '#8a6a2a', 0.6);
    } else {
      glow(g, top[0], top[1] - 14, 22, '#fff4d0', 0.5);
      circle(g, top[0], top[1] - 14, 8, radial(g, top[0] - 2, top[1] - 16, 9, [[0, '#ffffff'], [1, '#e8dca0']]));
      line(g, top[0], top[1] + 8, top[0], top[1] - 6, '#c9a45c', 2);
    }
  });
}

function gateDraw(stone: boolean, alongX: boolean): Drawn {
  const s = sizeFor(4, 4, 150, 10);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    const span = 1.6;
    const S = (wx: number, wy: number, h: number): P => [ax + (wx - wy) * HALF_W, ay + (wx + wy) * HALF_H - h];
    const pA = alongX ? S(0, -span, 0) : S(-span, 0, 0);
    const pB = alongX ? S(0, span, 0) : S(span, 0, 0);
    const pillarCol = stone ? '#6f6f78' : '#8e2a22';
    const H = stone ? 96 : 104;
    for (const p of [pA, pB]) {
      groundShadow(g, p[0] + 4, p[1] + 2, 12, 5);
      isoBox(g, p[0], p[1], 0.5, 0.5, 8, { top: '#a8a296', left: '#8a857c', right: '#6a655c' });
      isoBox(g, p[0], p[1], 0.34, 0.34, H, {
        top: shade(pillarCol, 0.1), left: shade(pillarCol, 0.05), right: shade(pillarCol, -0.3),
      }, 8);
      if (stone) for (let i = 0; i < 4; i++) ellipse(g, p[0] + (i % 2 ? 3 : -3), p[1] - 20 - i * 18, 3, 2, alpha('#5f7a45', 0.6));
    }
    const beamZ = H - 6;
    const a = up(pA, beamZ);
    const b = up(pB, beamZ);
    const beamCol = stone ? '#5f5f68' : '#7a2a22';
    poly(g, [[a[0] - 10, a[1] - 1], [b[0] + 10, b[1] - 1], [b[0] + 10, b[1] + 9], [a[0] - 10, a[1] + 9]], linear(g, 0, a[1], 0, a[1] + 9, [[0, shade(beamCol, 0.15)], [1, shade(beamCol, -0.3)]]));
    const a2 = up(pA, beamZ - 26);
    const b2 = up(pB, beamZ - 26);
    poly(g, [[a2[0], a2[1]], [b2[0], b2[1]], [b2[0], b2[1] + 6], [a2[0], a2[1] + 6]], shade(beamCol, -0.1));
    // plaque
    const mid = lerpP(a, b, 0.5);
    poly(g, [[mid[0] - 16, mid[1] + 9 + (alongX ? 4 : -4)], [mid[0] + 16, mid[1] + 9 - (alongX ? 4 : -4)], [mid[0] + 16, mid[1] + 24 - (alongX ? 4 : -4)], [mid[0] - 16, mid[1] + 24 + (alongX ? 4 : -4)]], stone ? '#3a3c44' : '#1e2a3a', '#c9a45c', 1.2);
    g.save();
    g.translate(mid[0], mid[1] + 16.5);
    g.transform(1, alongX ? -0.25 : 0.25, 0, 1, 0, 0);
    g.fillStyle = stone ? '#7fe6ff' : '#e8c872';
    g.font = `bold 9px ${CJK}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(stone ? '天門' : '青雲宗', 0, 0);
    g.restore();
    // roof on the beam
    const rc = lerpP(pA, pB, 0.5);
    const len = 3.2 + 0.8;
    roof(g, rc[0], rc[1], alongX ? 0.6 : len, alongX ? len : 0.6, H + 2, { color: stone ? '#4a4e58' : '#2f4a5a', ridge: stone ? '#2a2e38' : '#c9a45c', style: 'tile', rise: 12, overhang: 0.3, curl: 6 });
  });
}

function cavernArch(): Drawn {
  const s = sizeFor(4, 3, 148, 10);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    const project = (x: number, h: number): P => [ax + x * HALF_W, ay + x * HALF_H - h];
    for (const side of [-1.6, 1.6]) {
      const p = project(side, 0);
      groundShadow(g, p[0], p[1], 17, 7);
      const edge = '#292a40';
      isoBox(g, p[0], p[1], 0.84, 0.7, 10, { top: '#8389a0', left: '#5b627a', right: '#383d58', edge });
      for (let i = 0; i < 4; i++) {
        isoBox(g, p[0], p[1], 0.56, 0.49, 17.5, { top: '#7790ab', left: '#626e92', right: '#424967', edge }, 10 + i * 17.5);
      }
      isoBox(g, p[0], p[1], 0.76, 0.6, 8, { top: '#8f9ab9', left: '#686f91', right: '#484d6c', edge }, 80);
    }
    const spring = 85;
    for (let i = 0; i < 11; i++) {
      const a = i * Math.PI / 11;
      const b = (i + 1) * Math.PI / 11;
      const outer = (t: number) => project(Math.cos(t) * 1.99, spring + Math.sin(t) * 48);
      const inner = (t: number) => project(Math.cos(t) * 1.27, spring + Math.sin(t) * 32);
      poly(g, [outer(a), outer(b), inner(b), inner(a)], i % 2 ? '#666f93' : '#777fa0', '#2e344d', 1.1);
      line(g, ...outer(a), ...outer(b), alpha('#b9d0eb', 0.65), 1.35);
      line(g, ...inner(a + 0.03), ...inner(b - 0.03), alpha('#78c8fa', 0.55), 1.1);
    }
    const gem = project(0, 124);
    glow(g, gem[0], gem[1], 19, '#75c4ff', 0.53);
    circle(g, gem[0], gem[1], 7, '#354774', '#b1dcff', 1.15);
    circle(g, gem[0], gem[1], 3.4, '#80cffa');
  });
}

function wallSeg(alongX: boolean, h: number, col: string, crenel: boolean): Drawn {
  const s = sizeFor(1, 1, h + 10, 6);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    const fw = alongX ? 1.02 : 0.55;
    const fd = alongX ? 0.55 : 1.02;
    isoBox(g, ax, ay, fw, fd, h, {
      top: shade(col, 0.1),
      left: linear(g, 0, ay - h, 0, ay, [[0, shade(col, 0.05)], [1, shade(col, -0.15)]]),
      right: linear(g, 0, ay - h, 0, ay, [[0, shade(col, -0.25)], [1, shade(col, -0.45)]]),
      edge: alpha('#1a1816', 0.35),
    });
    if (crenel) {
      for (const t of [-0.3, 0.3]) {
        const cx = ax + (alongX ? t * HALF_W : -t * HALF_W);
        const cy = ay + t * HALF_H;
        isoBox(g, cx, cy, alongX ? 0.32 : 0.55, alongX ? 0.55 : 0.32, 7, { top: shade(col, 0.15), left: shade(col, 0), right: shade(col, -0.3) }, h);
      }
    }
    // brick hints
    const c = isoCorners(ax, ay, fw, fd, 0);
    for (let row = 1; row < h / 7; row++) {
      const L = up(c.L, row * 7);
      const B = up(c.B, row * 7);
      line(g, L[0], L[1], B[0], B[1], alpha('#000', 0.12), 0.6);
    }
  });
}

function fenceDraw(alongX: boolean, sharp: boolean): Drawn {
  const h = sharp ? 34 : 18;
  const s = sizeFor(1, 1, h + 8, 4);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    const a: P = alongX ? [ax - HALF_W / 2, ay - HALF_H / 2] : [ax + HALF_W / 2, ay - HALF_H / 2];
    const b: P = alongX ? [ax + HALF_W / 2, ay + HALF_H / 2] : [ax - HALF_W / 2, ay + HALF_H / 2];
    const col = sharp ? '#5a4632' : '#7a5c3c';
    const n = sharp ? 5 : 3;
    for (let i = 0; i <= n; i++) {
      const p = lerpP(a, b, i / n);
      if (sharp) {
        poly(g, [[p[0] - 2.4, p[1]], [p[0] - 2.4, p[1] - h + 6], [p[0], p[1] - h], [p[0] + 2.4, p[1] - h + 6], [p[0] + 2.4, p[1]]], linear(g, p[0] - 2.4, 0, p[0] + 2.4, 0, [[0, shade(col, 0.2)], [1, shade(col, -0.35)]]));
      } else {
        line(g, p[0], p[1], p[0], p[1] - h, col, 2.4);
      }
    }
    if (!sharp) {
      for (const v of [h * 0.4, h * 0.8]) line(g, a[0], a[1] - v, b[0], b[1] - v, shade(col, -0.1), 1.8);
    } else {
      line(g, a[0], a[1] - h * 0.5, b[0], b[1] - h * 0.5, '#3a2a1a', 1.4);
    }
  });
}

/* ─────────────────────────────── misc props ─────────────────────────────── */

function well(): Drawn {
  return make(70, 84, 35, 70, (g, ax, ay) => {
    groundShadow(g, ax + 3, ay + 2, 22, 9);
    ellipse(g, ax, ay - 8, 18, 9, '#7a766e', '#4a4640', 1);
    poly(g, [[ax - 18, ay - 8], [ax - 18, ay], [ax + 18, ay], [ax + 18, ay - 8]], linear(g, ax - 18, 0, ax + 18, 0, [[0, '#8a857c'], [1, '#56524a']]));
    ellipse(g, ax, ay, 18, 9, undefined, '#4a4640', 1);
    ellipse(g, ax, ay - 8, 13, 6, '#1e2a30');
    for (const dx of [-15, 15]) line(g, ax + dx, ay - 8, ax + dx, ay - 42, '#5a4030', 2.4);
    poly(g, [[ax - 22, ay - 40], [ax, ay - 56], [ax + 22, ay - 40], [ax, ay - 34]], '#6a5a3a', '#3a2a1a', 1);
    line(g, ax, ay - 42, ax, ay - 20, '#8a7a5a', 0.8);
    ellipse(g, ax, ay - 18, 3, 2, '#6a4a2a');
  });
}

function haystack(seed: number): Drawn {
  return make(56, 52, 28, 44, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax + 3, ay + 1, 22, 8);
    g.beginPath();
    g.moveTo(ax - 22, ay);
    g.quadraticCurveTo(ax - 20, ay - 34, ax, ay - 38);
    g.quadraticCurveTo(ax + 20, ay - 34, ax + 22, ay);
    g.closePath();
    g.fillStyle = linear(g, ax - 22, 0, ax + 22, 0, [[0, '#e0c070'], [0.6, '#c8a24e'], [1, '#8a6a30']]);
    g.fill();
    for (let i = 0; i < 40; i++) {
      const x = ax + (rnd() - 0.5) * 38;
      const y = ay - rnd() * 32;
      line(g, x, y, x + (rnd() - 0.5) * 6, y + 5, alpha(rnd() < 0.5 ? '#f0d890' : '#8a6a30', 0.7), 0.7);
    }
  });
}

function stoneLantern(): Drawn {
  return make(36, 62, 18, 56, (g, ax, ay) => {
    groundShadow(g, ax + 2, ay + 1, 10, 4);
    isoBox(g, ax, ay, 0.4, 0.4, 6, { top: '#9a958a', left: '#857f74', right: '#6a655c' });
    poly(g, [[ax - 3, ay - 6], [ax - 3, ay - 24], [ax + 3, ay - 24], [ax + 3, ay - 6]], '#7a766e');
    isoBox(g, ax, ay - 24, 0.45, 0.45, 12, { top: '#9a958a', left: '#857f74', right: '#6a655c' });
    glow(g, ax, ay - 30, 16, '#ffb85a', 0.55);
    poly(g, [[ax - 3, ay - 26], [ax + 3, ay - 26], [ax + 3, ay - 33], [ax - 3, ay - 33]], '#ffd890');
    poly(g, [[ax - 12, ay - 37], [ax, ay - 46], [ax + 12, ay - 37], [ax, ay - 32]], '#6a655c', '#4a4640', 0.8);
    circle(g, ax, ay - 47, 2, '#7a766e');
  });
}

function lanternPole(): Drawn {
  return make(34, 92, 17, 86, (g, ax, ay) => {
    groundShadow(g, ax, ay, 7, 3);
    line(g, ax, ay, ax, ay - 74, '#4a3426', 2.4);
    line(g, ax, ay - 70, ax + 9, ay - 70, '#4a3426', 1.8);
    glow(g, ax + 9, ay - 58, 18, '#ff7a3a', 0.5);
    ellipse(g, ax + 9, ay - 58, 5, 7, radial(g, ax + 7, ay - 60, 8, [[0, '#ff8a5a'], [1, '#b22a1a']]), '#5a1a12', 0.6);
    line(g, ax + 9, ay - 51, ax + 9, ay - 47, '#e8c872', 1);
  });
}

function stall(variant: number): Drawn {
  const s = sizeFor(2, 2, 70);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    groundShadow(g, ax + 4, ay + 2, 40, 16);
    const awn = variant === 1 ? '#2a2a30' : variant === 2 ? '#3f6e4a' : '#b33a2b';
    const c = isoCorners(ax, ay, 1.8, 1.8, 0);
    for (const p of [c.L, c.B, c.R, c.T]) line(g, p[0], p[1], p[0], p[1] - 44, '#5a4030', 1.8);
    isoBox(g, ax, ay, 1.5, 1.2, 16, { top: '#8a6a44', left: '#6a4e32', right: '#4e3a26' });
    const rnd = seeded(variant * 31 + 7);
    for (let i = 0; i < 7; i++) {
      const x = ax + (rnd() - 0.5) * 40;
      const y = ay - 16 - (rnd()) * 8 + (rnd() - 0.5) * 6;
      const cols = variant === 1 ? ['#6a5aaa', '#a03a4a', '#4a8a6a'] : ['#e0b050', '#c85a3a', '#7ab05a', '#e8dcc0'];
      ellipse(g, x, y, 3.4, 2.4, cols[i % cols.length]!);
    }
    const t = isoCorners(ax, ay, 2.1, 2.1, 46);
    poly(g, [t.T, t.R, t.B, t.L], shade(awn, -0.1), alpha('#000', 0.4), 0.8);
    stripes(g, [t.T, t.R, t.B, t.L], t.B, [Math.SQRT1_2, -Math.SQRT1_2 / 2], 5, 12, alpha('#f4ead0', 0.45), 2);
    for (let i = 0; i <= 6; i++) {
      const p = lerpP(t.L, t.B, i / 6);
      ellipse(g, p[0], p[1] + 2, 2.6, 3, shade(awn, -0.2));
      const q = lerpP(t.B, t.R, i / 6);
      ellipse(g, q[0], q[1] + 2, 2.6, 3, shade(awn, -0.35));
    }
  });
}

function barrel(): Drawn {
  return make(28, 36, 14, 31, (g, ax, ay) => {
    groundShadow(g, ax + 2, ay + 1, 9, 3.5);
    poly(g, [[ax - 9, ay - 2], [ax - 10, ay - 14], [ax - 9, ay - 25], [ax + 9, ay - 25], [ax + 10, ay - 14], [ax + 9, ay - 2]], linear(g, ax - 10, 0, ax + 10, 0, [[0, '#9a744a'], [0.5, '#7a5634'], [1, '#4a3420']]));
    ellipse(g, ax, ay - 25, 9, 3.5, '#8a6a44', '#3a2a1a', 0.8);
    ellipse(g, ax, ay - 2, 9, 3.5, undefined, '#3a2a1a', 0.8);
    for (const y of [-7, -19]) line(g, ax - 10, ay + y, ax + 10, ay + y, '#3a3632', 1.4);
  });
}

function crate(big: boolean): Drawn {
  const k = big ? 1 : 0.62;
  const s = sizeFor(k, k, 30 * k + 10, 6);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    groundShadow(g, ax + 3, ay + 2, 22 * k, 9 * k);
    const t = isoBox(g, ax, ay, 0.8 * k, 0.8 * k, 24 * k, { top: '#a8845a', left: '#8a6a44', right: '#6a4e32', edge: '#3a2a1a' });
    line(g, t.L[0], t.L[1], t.R[0], t.R[1], alpha('#3a2a1a', 0.5), 0.8);
    const c = isoCorners(ax, ay, 0.8 * k, 0.8 * k, 0);
    line(g, c.L[0], c.L[1], t.B[0], t.B[1], alpha('#3a2a1a', 0.6), 1);
    line(g, c.B[0], c.B[1], t.R[0], t.R[1], alpha('#3a2a1a', 0.6), 1);
    if (big) {
      const t2 = isoBox(g, ax + 6, ay - 22, 0.5, 0.5, 14, { top: '#b08c60', left: '#8a6a44', right: '#6a4e32', edge: '#3a2a1a' });
      void t2;
    }
  });
}

function chest(): Drawn {
  return make(44, 40, 22, 33, (g, ax, ay) => {
    groundShadow(g, ax + 2, ay + 1, 16, 6);
    glow(g, ax, ay - 12, 24, '#ffd86a', 0.25);
    const t = isoBox(g, ax, ay, 0.62, 0.42, 12, { top: '#7a4a2a', left: '#8a5a32', right: '#5a3a20', edge: '#2a1a10' });
    const lid = isoCorners(ax, ay, 0.62, 0.42, 12);
    poly(g, [lid.L, lid.B, up(lid.B, 6), up(lid.L, 6)], '#9a6a3a', '#2a1a10', 0.8);
    poly(g, [lid.B, lid.R, up(lid.R, 6), up(lid.B, 6)], '#6a4424', '#2a1a10', 0.8);
    poly(g, [up(lid.T, 6), up(lid.R, 6), up(lid.B, 6), up(lid.L, 6)], '#a8784a', '#2a1a10', 0.8);
    void t;
    const m = lerpP(lid.L, lid.B, 0.5);
    poly(g, [[m[0] - 2, m[1] - 4], [m[0] + 2, m[1] - 3], [m[0] + 2, m[1] + 3], [m[0] - 2, m[1] + 2]], '#e8c872', '#6a4a1a', 0.6);
    line(g, lid.L[0], lid.L[1] - 3, lid.B[0], lid.B[1] - 3, '#c9a45c', 1);
  });
}

function signpost(): Drawn {
  return make(44, 62, 22, 56, (g, ax, ay) => {
    groundShadow(g, ax, ay, 7, 3);
    line(g, ax, ay, ax, ay - 46, '#5a4030', 2.6);
    poly(g, [[ax - 18, ay - 46], [ax + 14, ay - 40], [ax + 18, ay - 36], [ax + 14, ay - 32], [ax - 18, ay - 38]], '#9a7a52', '#4a3420', 0.8);
    poly(g, [[ax + 16, ay - 30], [ax - 14, ay - 24], [ax - 18, ay - 20], [ax - 14, ay - 16], [ax + 16, ay - 22]], '#8a6a44', '#4a3420', 0.8);
  });
}

function grave(variant: number): Drawn {
  return make(44, 46, 22, 38, (g, ax, ay) => {
    groundShadow(g, ax + 2, ay + 1, 16, 6);
    ellipse(g, ax + 2, ay - 2, 16, 7, '#5a5a3a');
    if (variant === 1) {
      poly(g, [[ax - 7, ay - 2], [ax - 7, ay - 22], [ax, ay - 27], [ax + 7, ay - 22], [ax + 7, ay - 2]], linear(g, ax - 7, 0, ax + 7, 0, [[0, '#8a867e'], [1, '#55524c']]), '#3a3632', 0.8);
    } else {
      poly(g, [[ax - 6, ay - 2], [ax - 6, ay - 24], [ax + 6, ay - 24], [ax + 6, ay - 2]], linear(g, ax - 6, 0, ax + 6, 0, [[0, '#8a867e'], [1, '#55524c']]), '#3a3632', 0.8);
      poly(g, [[ax - 8, ay - 24], [ax, ay - 28], [ax + 8, ay - 24]], '#6a665e');
    }
    for (let i = 0; i < 3; i++) line(g, ax - 2, ay - 18 + i * 5, ax + 2, ay - 18 + i * 5, alpha('#2a2622', 0.7), 0.8);
  });
}

function anvil(): Drawn {
  return make(44, 40, 22, 34, (g, ax, ay) => {
    groundShadow(g, ax + 2, ay + 1, 14, 5);
    isoBox(g, ax, ay, 0.4, 0.4, 10, { top: '#6a4e32', left: '#5a4030', right: '#3a2a1a' });
    poly(g, [[ax - 16, ay - 16], [ax + 12, ay - 16], [ax + 16, ay - 20], [ax + 6, ay - 20], [ax + 6, ay - 24], [ax - 12, ay - 24], [ax - 16, ay - 20]], linear(g, 0, ay - 24, 0, ay - 10, [[0, '#7a7a84'], [1, '#2e2e34']]), '#1e1e22', 0.8);
    poly(g, [[ax - 8, ay - 10], [ax + 4, ay - 10], [ax + 4, ay - 16], [ax - 8, ay - 16]], '#3e3e44');
  });
}

function cart(): Drawn {
  const s = sizeFor(2, 1, 40);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    groundShadow(g, ax + 3, ay + 2, 34, 12);
    const t = isoBox(g, ax, ay, 1.6, 0.8, 10, { top: '#8a6a44', left: '#7a5a3a', right: '#5a3e26', edge: '#2a1a10' }, 10);
    void t;
    const c = isoCorners(ax, ay, 1.6, 0.8, 0);
    for (const p of [lerpP(c.L, c.B, 0.25), lerpP(c.L, c.B, 0.8)]) {
      ellipse(g, p[0], p[1] - 8, 7, 9, undefined, '#3a2a1a', 2.2);
      line(g, p[0] - 6, p[1] - 8, p[0] + 6, p[1] - 8, '#3a2a1a', 1);
      line(g, p[0], p[1] - 16, p[0], p[1], '#3a2a1a', 1);
    }
    line(g, c.L[0], c.L[1] - 14, c.L[0] - 18, c.L[1] - 4, '#5a3e26', 2);
    // spilled goods
    ellipse(g, ax + 10, ay - 20, 6, 4, '#c8a24e');
    ellipse(g, ax + 2, ay - 22, 5, 3.5, '#9a7a52');
  });
}

function swordStatue(): Drawn {
  const s = sizeFor(2, 2, 150);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    groundShadow(g, ax + 6, ay + 4, 44, 18, 0.35);
    isoBox(g, ax, ay, 2, 2, 10, { top: '#d8d4c8', left: '#b8b2a4', right: '#948e80', edge: alpha('#4a4640', 0.4) });
    isoBox(g, ax, ay, 1.3, 1.3, 14, { top: '#e0dcd0', left: '#c4beb0', right: '#a09a8c' }, 10);
    const base = ay - 24;
    glow(g, ax, base - 60, 60, '#9fd7ff', 0.25);
    poly(g, [[ax - 5, base], [ax - 5, base - 100], [ax, base - 112], [ax + 5, base - 100], [ax + 5, base]], linear(g, ax - 5, 0, ax + 5, 0, [[0, '#f4f8fc'], [0.5, '#b8c8d8'], [1, '#6a7a8a']]), alpha('#3a4a5a', 0.6), 0.8);
    line(g, ax, base, ax, base - 108, alpha('#ffffff', 0.6), 0.8);
    poly(g, [[ax - 16, base + 2], [ax + 16, base + 2], [ax + 13, base + 7], [ax - 13, base + 7]], '#c9a45c', '#6a4a1a', 0.8);
    poly(g, [[ax - 3, base + 7], [ax + 3, base + 7], [ax + 3, base + 26], [ax - 3, base + 26]], '#3a2a3a');
    circle(g, ax, base + 28, 4, '#c9a45c');
  });
}

function incense(): Drawn {
  return make(52, 64, 26, 54, (g, ax, ay) => {
    groundShadow(g, ax + 2, ay + 1, 17, 7);
    for (const dx of [-9, 0, 9]) line(g, ax + dx, ay, ax + dx * 0.8, ay - 10, '#5a4a2a', 2.2);
    ellipse(g, ax, ay - 16, 16, 7, linear(g, ax - 16, 0, ax + 16, 0, [[0, '#a8864a'], [1, '#5a4422']]), '#3a2a12', 1);
    poly(g, [[ax - 16, ay - 16], [ax - 12, ay - 28], [ax + 12, ay - 28], [ax + 16, ay - 16]], linear(g, ax - 16, 0, ax + 16, 0, [[0, '#b8965a'], [0.5, '#8a6a34'], [1, '#4a3418']]), '#3a2a12', 1);
    ellipse(g, ax, ay - 28, 12, 4.5, '#3a2a1a', '#c9a45c', 1);
    for (const dx of [-3, 0, 3]) {
      line(g, ax + dx, ay - 28, ax + dx, ay - 40, '#a04a2a', 0.8);
      circle(g, ax + dx, ay - 40, 0.9, '#ff7a3a');
    }
  });
}

function tent(seed: number): Drawn {
  const s = sizeFor(2, 2, 60);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    void seed;
    groundShadow(g, ax + 4, ay + 2, 40, 16);
    const c = isoCorners(ax, ay, 1.9, 1.9, 0);
    const apex: P = [ax, ay - 56];
    poly(g, [c.L, c.B, apex], linear(g, c.L[0], 0, c.B[0], 0, [[0, '#7a6a52'], [1, '#5a4c3a']]), alpha('#2a2218', 0.6), 0.8);
    poly(g, [c.B, c.R, apex], linear(g, c.B[0], 0, c.R[0], 0, [[0, '#4e4232'], [1, '#3a3026']]), alpha('#2a2218', 0.6), 0.8);
    const m = lerpP(c.L, c.B, 0.5);
    poly(g, [[m[0] - 6, m[1] - 2], [m[0] + 5, m[1] + 2], [apex[0] - 2, apex[1] + 22]], '#1e1812');
    line(g, apex[0], apex[1], apex[0], apex[1] - 10, '#3a2a1a', 1.6);
    poly(g, [[apex[0], apex[1] - 10], [apex[0] + 10, apex[1] - 7], [apex[0], apex[1] - 4]], '#2a2a2e');
  });
}

function watchtower(): Drawn {
  const s = sizeFor(2, 2, 120);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    groundShadow(g, ax + 5, ay + 3, 34, 14);
    const c = isoCorners(ax, ay, 1.5, 1.5, 0);
    const pz = 64;
    for (const p of [c.T, c.L, c.R, c.B]) line(g, p[0], p[1], p[0], p[1] - pz, '#4e3a28', 3);
    line(g, c.L[0], c.L[1] - 10, c.B[0], c.B[1] - 50, '#4e3a28', 1.6);
    line(g, c.B[0], c.B[1] - 10, c.L[0], c.L[1] - 50, '#4e3a28', 1.6);
    line(g, c.B[0], c.B[1] - 10, c.R[0], c.R[1] - 50, '#4e3a28', 1.6);
    isoBox(g, ax, ay, 1.7, 1.7, 5, { top: '#7a5a3a', left: '#6a4e32', right: '#4e3a26' }, pz);
    const fz = pz + 5;
    const r = isoCorners(ax, ay, 1.7, 1.7, fz);
    for (const p of [r.L, r.B, r.R]) line(g, p[0], p[1], p[0], p[1] - 14, '#5a4030', 2);
    line(g, r.L[0], r.L[1] - 12, r.B[0], r.B[1] - 12, '#5a4030', 1.6);
    line(g, r.B[0], r.B[1] - 12, r.R[0], r.R[1] - 12, '#5a4030', 1.6);
    for (const p of [r.L, r.B, r.R, r.T]) line(g, p[0], p[1], p[0], p[1] - 30, '#4e3a28', 1.6);
    roof(g, ax, ay, 1.7, 1.7, fz + 30, { color: '#5a4a32', ridge: '#2a2218', style: 'thatch', rise: 14, overhang: 0.2 });
  });
}

function campfire(): Drawn {
  return make(44, 40, 22, 30, (g, ax, ay) => {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ellipse(g, ax + Math.cos(a) * 11, ay + Math.sin(a) * 5, 3.4, 2.4, '#6a665e', '#3a3632', 0.6);
    }
    line(g, ax - 8, ay + 2, ax + 8, ay - 4, '#4a3020', 3);
    line(g, ax + 8, ay + 2, ax - 8, ay - 4, '#4a3020', 3);
    glow(g, ax, ay - 8, 22, '#ff8a3a', 0.5);
    poly(g, [[ax - 7, ay], [ax - 3, ay - 16], [ax, ay - 8], [ax + 3, ay - 20], [ax + 7, ay]], radial(g, ax, ay - 4, 18, [[0, '#fff2a0'], [0.5, '#ffa040'], [1, '#d6401a']]));
  });
}

function banner(): Drawn {
  return make(36, 104, 12, 98, (g, ax, ay) => {
    groundShadow(g, ax, ay, 6, 2.5);
    line(g, ax, ay, ax, ay - 92, '#3a2a1a', 2.4);
    circle(g, ax, ay - 93, 2, '#c9a45c');
    g.beginPath();
    g.moveTo(ax + 1, ay - 86);
    g.lineTo(ax + 16, ay - 84);
    g.quadraticCurveTo(ax + 19, ay - 60, ax + 15, ay - 36);
    g.lineTo(ax + 9, ay - 42);
    g.lineTo(ax + 1, ay - 38);
    g.closePath();
    g.fillStyle = linear(g, ax, 0, ax + 18, 0, [[0, '#2a2a34'], [1, '#14141a']]);
    g.fill();
    line(g, ax + 4, ay - 80, ax + 14, ay - 79, '#8a2a2a', 1.4);
    circle(g, ax + 9, ay - 66, 3, '#8a2a2a');
  });
}

function ruinPillar(seed: number): Drawn {
  return make(40, 86, 20, 78, (g, ax, ay) => {
    const rnd = seeded(seed);
    groundShadow(g, ax + 3, ay + 2, 14, 6);
    isoBox(g, ax, ay, 0.7, 0.7, 6, { top: '#8a8a94', left: '#6f6f78', right: '#55555c' });
    const h = 40 + rnd() * 26;
    isoBox(g, ax, ay, 0.45, 0.45, h, { top: '#7a7a84', left: linear(g, 0, ay - h, 0, ay, [[0, '#8a8a94'], [1, '#64646c']]), right: '#4e4e56' }, 6);
    const t = isoCorners(ax, ay, 0.45, 0.45, h + 6);
    poly(g, [t.T, [t.R[0], t.R[1] + 5], t.B, [t.L[0], t.L[1] - 4]], '#5e5e66');
    for (let i = 0; i < 4; i++) ellipse(g, ax + (rnd() - 0.5) * 10, ay - 10 - rnd() * h, 3, 2, alpha('#5f7a45', 0.7));
    line(g, ax - 2, ay - 20, ax + 3, ay - 32, alpha('#2a2a30', 0.6), 0.8);
  });
}

function brokenSword(seed: number): Drawn {
  return make(32, 52, 16, 46, (g, ax, ay) => {
    const rnd = seeded(seed);
    const lean = (rnd() - 0.5) * 0.6;
    const len = 18 + rnd() * 16;
    g.save();
    g.translate(ax, ay);
    g.rotate(lean);
    poly(g, [[-2, 0], [-2, -len], [0, -len - (rnd() < 0.5 ? 4 : 0)], [2, -len + 2], [2, 0]], linear(g, -2, 0, 2, 0, [[0, '#d8e0e8'], [1, '#6a7480']]));
    poly(g, [[-7, -len], [7, -len], [6, -len - 2.4], [-6, -len - 2.4]], '#8a7a52');
    line(g, 0, -len - 2.4, 0, -len - 10, '#3a2a2a', 2);
    circle(g, 0, -len - 11, 1.8, '#8a7a52');
    g.restore();
    ellipse(g, ax, ay, 5, 2, alpha('#000', 0.3));
  });
}

function stele(): Drawn {
  return make(56, 84, 28, 76, (g, ax, ay) => {
    groundShadow(g, ax + 4, ay + 2, 22, 9);
    // turtle base
    ellipse(g, ax, ay - 6, 20, 9, linear(g, ax - 20, 0, ax + 20, 0, [[0, '#7a7a74'], [1, '#4a4a46']]), '#3a3a36', 0.8);
    ellipse(g, ax + 18, ay - 2, 5, 3.4, '#6a6a64');
    poly(g, [[ax - 11, ay - 8], [ax - 11, ay - 58], [ax - 6, ay - 64], [ax + 6, ay - 64], [ax + 11, ay - 58], [ax + 11, ay - 8]], linear(g, ax - 11, 0, ax + 11, 0, [[0, '#8e8e8a'], [0.6, '#74746e'], [1, '#52524e']]), '#3a3a36', 0.8);
    for (let i = 0; i < 6; i++) line(g, ax - 6, ay - 52 + i * 7, ax + 6, ay - 52 + i * 7, alpha('#2a2a28', 0.55), 1);
    line(g, ax, ay - 56, ax, ay - 14, alpha('#2a2a28', 0.3), 0.6);
  });
}

function formationPillar(): Drawn {
  return make(44, 92, 22, 84, (g, ax, ay) => {
    groundShadow(g, ax + 3, ay + 2, 16, 7);
    isoBox(g, ax, ay, 0.8, 0.8, 8, { top: '#7a7e8c', left: '#62667a', right: '#4a4e5c' });
    isoBox(g, ax, ay, 0.5, 0.5, 50, { top: '#6a6e7c', left: linear(g, 0, ay - 58, 0, ay, [[0, '#7a7e8c'], [1, '#585c6a']]), right: '#44485a' }, 8);
    for (let i = 0; i < 4; i++) line(g, ax - 6, ay - 18 - i * 10, ax - 1, ay - 15 - i * 10, alpha('#a8f0ff', 0.6), 1);
    // orb socket (orb colour/glow is rendered dynamically by the client)
    ellipse(g, ax, ay - 62, 8, 4, '#3a3e4a');
    circle(g, ax, ay - 68, 6, radial(g, ax - 2, ay - 70, 7, [[0, '#c8ccd8'], [1, '#585c6a']]));
  });
}

function altar(): Drawn {
  const s = sizeFor(2, 1, 46);
  return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
    groundShadow(g, ax + 3, ay + 2, 30, 11);
    isoBox(g, ax, ay, 1.6, 0.8, 18, { top: '#7a5a3a', left: '#6a4a2e', right: '#4a321e', edge: '#2a1a10' });
    const t = isoCorners(ax, ay, 1.6, 0.8, 18);
    poly(g, [lerpP(t.L, t.T, 0.1), lerpP(t.B, t.R, 0.1), lerpP(t.B, t.R, 0.25), lerpP(t.L, t.T, 0.25)], '#b33a2b');
    for (const k of [0.25, 0.75]) {
      const p = lerpP(lerpP(t.L, t.B, k), lerpP(t.T, t.R, k), 0.5);
      line(g, p[0], p[1], p[0], p[1] - 8, '#e8dcc0', 2.4);
      glow(g, p[0], p[1] - 10, 8, '#ffb85a', 0.5);
      circle(g, p[0], p[1] - 10, 1.2, '#ffe0a0');
    }
    ellipse(g, ax, ay - 20, 6, 3, '#8a6a34', '#4a3418', 0.6);
  });
}

function bones(seed: number): Drawn {
  return make(40, 22, 20, 16, (g, ax, ay) => {
    const rnd = seeded(seed);
    for (let i = 0; i < 4; i++) {
      const x = ax + (rnd() - 0.5) * 22;
      const y = ay - rnd() * 6;
      const a = rnd() * Math.PI;
      line(g, x - Math.cos(a) * 6, y - Math.sin(a) * 2, x + Math.cos(a) * 6, y + Math.sin(a) * 2, '#e8e0cc', 1.8);
    }
    if (rnd() < 0.6) ellipse(g, ax + 5, ay - 4, 4, 3.4, '#e8e0cc', '#8a8270', 0.6);
  });
}

function bloodPillar(): Drawn {
  return make(44, 96, 22, 88, (g, ax, ay) => {
    glow(g, ax, ay - 40, 40, '#ff2a3a', 0.35);
    groundShadow(g, ax + 2, ay + 1, 14, 6);
    poly(g, [[ax - 9, ay], [ax - 7, ay - 60], [ax, ay - 74], [ax + 7, ay - 60], [ax + 9, ay]], linear(g, ax - 9, 0, ax + 9, 0, [[0, '#ff6a7a'], [0.5, '#c0182a'], [1, '#5a0a12']]), '#3a0a10', 0.8);
    for (let i = 0; i < 5; i++) line(g, ax - 3, ay - 10 - i * 11, ax + 3, ay - 14 - i * 11, alpha('#ffd0d8', 0.55), 0.8);
  });
}

function brazier(warm: boolean): Drawn {
  return make(40, 60, 20, 54, (g, ax, ay) => {
    groundShadow(g, ax + 2, ay + 1, 12, 5);
    for (const dx of [-7, 0, 7]) line(g, ax + dx, ay, ax + dx * 0.6, ay - 18, '#3e3a40', 2);
    ellipse(g, ax, ay - 20, 11, 4.4, '#4e4a54', '#2a2830', 0.8);
    glow(g, ax, ay - 30, 22, warm ? '#ff9c55' : '#5ad0ff', 0.5);
    poly(g, [[ax - 7, ay - 21], [ax - 3, ay - 36], [ax, ay - 27], [ax + 3, ay - 40], [ax + 7, ay - 21]],
      radial(g, ax, ay - 24, 18, [[0, '#ffffff'], [0.4, warm ? '#ffd487' : '#8fe6ff'], [1, warm ? '#e35e29' : '#2a7aaa']]));
  });
}

function herbNode(): Drawn {
  return make(36, 32, 18, 26, (g, ax, ay) => {
    glow(g, ax, ay - 8, 16, '#9fff9a', 0.35);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.32;
      g.fillStyle = i % 2 ? '#5fb86a' : '#7fd88a';
      g.beginPath();
      g.moveTo(ax, ay);
      g.quadraticCurveTo(ax + Math.cos(a) * 9 - 3, ay + Math.sin(a) * 12, ax + Math.cos(a) * 12, ay + Math.sin(a) * 15);
      g.quadraticCurveTo(ax + Math.cos(a) * 9 + 3, ay + Math.sin(a) * 9, ax, ay);
      g.fill();
    }
    circle(g, ax, ay - 14, 2.2, '#fff6b0');
  });
}

function oreNode(): Drawn {
  return make(46, 40, 23, 32, (g, ax, ay) => {
    groundShadow(g, ax + 2, ay + 1, 17, 6);
    poly(g, [[ax - 17, ay], [ax - 13, ay - 16], [ax - 3, ay - 24], [ax + 10, ay - 20], [ax + 17, ay - 6], [ax + 14, ay]], linear(g, ax - 17, 0, ax + 17, 0, [[0, '#8a867e'], [1, '#45423d']]), '#2a2724', 0.8);
    for (let i = 0; i < 5; i++) {
      const x = ax - 10 + i * 5;
      const y = ay - 8 - (i % 2) * 7;
      poly(g, [[x, y], [x + 2, y - 3], [x + 4, y], [x + 2, y + 2]], '#d8dce8');
      glow(g, x + 2, y, 5, '#b8c8ff', 0.4);
    }
  });
}

function catSpot(): Drawn {
  return make(46, 36, 23, 30, (g, ax, ay) => {
    const rnd = seeded(77);
    blob(g, ax, ay - 10, 15, '#3f6a3a', '#7aa65a', rnd, 7, 0.65);
    circle(g, ax - 3, ay - 12, 1.3, '#9fe0ff');
    circle(g, ax + 3, ay - 12, 1.3, '#9fe0ff');
  });
}

function hallDraw(): Drawn {
  const o: BuildingOpts = {
    fw: 6, fd: 5, wallH: 40, wall: '#d8d0c0', frame: '#6a2a1e', pillars: '#9a2e22', baseH: 12, baseColor: '#b8b2a4',
    door: 'left', windows: true, plaque: '青雲殿', lantern: false,
    roof: { color: '#3d6a62', ridge: '#c9a45c', style: 'tile', rise: 34, overhang: 0.55, curl: 9 },
  };
  return building(o, 30, (g, ax, ay) => {
    // second tier roof
    const z = (o.baseH ?? 0) + o.wallH + 16;
    isoBox(g, ax, ay, 3.6, 2.6, 18, { top: '#c8c0b0', left: '#d8d0c0', right: '#b0a898' }, z);
    roof(g, ax, ay, 3.6, 2.6, z + 18, { color: '#3d6a62', ridge: '#c9a45c', style: 'tile', rise: 24, overhang: 0.5, curl: 9 });
    // steps
    const c = isoCorners(ax, ay, 6.3, 5.3, 0);
    const m = lerpP(c.L, c.B, 0.5);
    for (let i = 0; i < 3; i++) poly(g, [[m[0] - 18 + i * 1.5, m[1] + 3 - i * 4], [m[0] + 6 + i * 1.5, m[1] + 15 - i * 4], [m[0] + 6 + i * 1.5, m[1] + 11 - i * 4], [m[0] - 18 + i * 1.5, m[1] - 1 - i * 4]], i % 2 ? '#c8c2b4' : '#b0aa9c');
  });
}

/* ─────────────────────────────── registry ─────────────────────────────── */

type PropDrawer = (variant: number) => Drawn;

const DRAWERS: Record<PropKind, PropDrawer> = {
  pine: (v) => pine(false, 11 + v),
  darkPine: (v) => pine(true, 21 + v),
  willow: (v) => willow(31 + v),
  bamboo: (v) => bamboo(41 + v),
  peach: (v) => blossomTree(51 + v, ['#fbd3e0', '#ee9ab8', '#fff0f4'], '#4a3028'),
  maple: (v) => blossomTree(61 + v, ['#f4a04a', '#cf4a2a', '#ffd070'], '#4a3426'),
  banyan: (v) => banyan(71 + v),
  deadTree: (v) => deadTree(81 + v),
  bush: (v) => bush(91 + v),
  tallGrass: (v) => tallGrass(101 + v),
  flowers: (v) => flowers(111 + v),
  reeds: (v) => reeds(121 + v),
  mushroom: (v) => mushroom(131 + v),
  lotus: () => lotus(),
  rock: (v) => rock(26, 16, 141 + v),
  rockBig: (v) => rock(44, 30, 151 + v),
  boulder: (v) => rock(84, 54, 161 + v, '#6e6a62'),
  crystal: (v) => crystal(171 + v),
  stalagmite: (v) => stalagmite(181 + v),
  house: () => building({ fw: 3, fd: 3, wallH: 26, wall: '#d6c9ad', frame: '#5a4632', door: 'left', windows: true, roof: { color: '#b39654', ridge: '#6a5430', style: 'thatch', rise: 26, overhang: 0.35 } }),
  houseTile: () => building({ fw: 3, fd: 3, wallH: 28, wall: '#e2dccd', frame: '#5a2e22', door: 'left', windows: true, lantern: true, roof: { color: '#4b5664', ridge: '#2a2f38', style: 'tile', rise: 24, overhang: 0.4 } }),
  shrine: () => building({ fw: 4, fd: 4, wallH: 32, wall: '#c8baa0', frame: '#5a2a1e', pillars: '#8a2a22', baseH: 8, door: 'right', windows: true, plaque: '山神', roof: { color: '#3e4a44', ridge: '#2a2a26', style: 'tile', rise: 30, overhang: 0.5, curl: 8 } }, 0, (g, ax, ay) => {
    const rnd = seeded(5);
    for (let i = 0; i < 26; i++) ellipse(g, ax + (rnd() - 0.5) * 120, ay - 60 - rnd() * 40, 3, 1.6, alpha('#5f7a45', 0.65));
  }),
  hall: () => hallDraw(),
  pagoda: (v) => v === 1
    ? pagodaTower(3, 3.4, '#4a3a5a', '#2a1a2a', '#2a2a3e', '#c9a45c', 26, 'spire')
    : pagodaTower(3, 3.6, '#5a3a2a', '#2a1a12', '#34404e', '#c9a45c', 28, 'spire'),
  gate: (v) => gateDraw(false, v === 1),
  arch: (v) => v === 2 ? cavernArch() : gateDraw(true, v === 1),
  pavilion: () => {
    const s = sizeFor(3.8, 3.8, 110);
    return make(s.w, s.h, s.ax, s.ay, (g, ax, ay) => {
      groundShadow(g, ax + 5, ay + 3, 56, 22, 0.28);
      isoBox(g, ax, ay, 3, 3, 6, { top: '#c8c2b4', left: '#aaa496', right: '#8a8478' });
      const c = isoCorners(ax, ay, 2.6, 2.6, 6);
      for (const p of [c.T, c.L, c.R, c.B]) line(g, p[0], p[1], p[0], p[1] - 40, '#9a2e22', 3);
      roof(g, ax, ay, 2.6, 2.6, 46, { color: '#2f5a52', ridge: '#c9a45c', style: 'tile', rise: 28, overhang: 0.6, curl: 10 });
    });
  },
  swordStatue: () => swordStatue(),
  incense: () => incense(),
  tent: (v) => tent(v),
  palisade: () => fenceDraw(true, true),
  palisadeY: () => fenceDraw(false, true),
  fence: () => fenceDraw(true, false),
  fenceY: () => fenceDraw(false, false),
  watchtower: () => watchtower(),
  campfire: () => campfire(),
  banner: () => banner(),
  cityWall: () => wallSeg(true, 46, '#8a8276', true),
  cityWallY: () => wallSeg(false, 46, '#8a8276', true),
  shop: (v) => {
    const wall = v === 1 ? '#8a7a6a' : v === 2 ? '#dcd8c4' : '#e6dcc8';
    const roofCol = v === 1 ? '#3a3a40' : v === 2 ? '#3f6a52' : '#7a2a22';
    const o: BuildingOpts = { fw: 4, fd: 3, wallH: 30, wall, frame: '#4a2a1e', pillars: '#8a2a22', door: 'none', openFront: true, windows: false, roof: { color: roofCol, ridge: '#c9a45c', style: 'tile', rise: 14, overhang: 0.25 } };
    return building(o, 44, (g, ax, ay) => {
      const z = (o.baseH ?? 4) + o.wallH + 10;
      isoBox(g, ax, ay, 3.6, 2.6, 24, { top: '#c8c0b0', left: shade(wall, 0.05), right: shade(wall, -0.25) }, z);
      const b2 = isoCorners(ax, ay, 3.6, 2.6, z);
      lattice(g, { L: b2.L, B: b2.B, R: b2.R }, 'left', 0.1, 0.9, 4, 20, '#4a2a1e', '#f0e4c8');
      lattice(g, { L: b2.L, B: b2.B, R: b2.R }, 'right', 0.15, 0.85, 4, 20, '#4a2a1e', '#f0e4c8');
      roof(g, ax, ay, 3.6, 2.6, z + 24, { color: roofCol, ridge: '#c9a45c', style: 'tile', rise: 22, overhang: 0.42, curl: 7 });
      // hanging lanterns & sign
      const fr = isoCorners(ax, ay, 4, 3, (o.baseH ?? 4) + o.wallH);
      for (const k of [0.15, 0.85]) {
        const p = lerpP(fr.L, fr.B, k);
        glow(g, p[0], p[1] + 8, 12, '#ff7a3a', 0.45);
        ellipse(g, p[0], p[1] + 8, 3.6, 5, '#d63a2a', '#6a1a12', 0.6);
      }
      const sp = lerpP(fr.B, fr.R, 0.5);
      poly(g, [[sp[0] - 4, sp[1] - 2], [sp[0] + 4, sp[1] - 4], [sp[0] + 4, sp[1] + 22], [sp[0] - 4, sp[1] + 24]], v === 2 ? '#2a4a32' : '#1e1a16', '#c9a45c', 0.8);
      g.save();
      g.fillStyle = '#e8c872';
      g.font = `bold 6px ${CJK}`;
      g.textAlign = 'center';
      const glyphs = v === 1 ? '鐵' : v === 2 ? '藥' : '寶';
      g.fillText(glyphs, sp[0], sp[1] + 8);
      g.restore();
    });
  },
  inn: () => building({ fw: 5, fd: 4, wallH: 34, wall: '#e4dac6', frame: '#4a2a1e', pillars: '#8a2a22', door: 'left', windows: true, lantern: true, plaque: '客棧', roof: { color: '#5a3a2a', ridge: '#c9a45c', style: 'tile', rise: 30, overhang: 0.45, curl: 7 } }),
  tower: () => pagodaTower(4, 3.6, '#7a2a22', '#3a1410', '#2e3a46', '#e8c872', 28, 'moon'),
  well: () => well(),
  haystack: (v) => haystack(201 + v),
  lantern: () => stoneLantern(),
  lanternPole: () => lanternPole(),
  stall: (v) => stall(v),
  barrel: () => barrel(),
  crates: () => crate(true),
  crate: () => crate(false),
  chest: () => chest(),
  signpost: () => signpost(),
  grave: (v) => grave(v),
  anvil: () => anvil(),
  cart: () => cart(),
  ruinPillar: (v) => ruinPillar(301 + v),
  brokenSword: (v) => brokenSword(311 + v),
  stele: () => stele(),
  formationPillar: () => formationPillar(),
  altar: () => altar(),
  bones: (v) => bones(321 + v),
  bloodPillar: () => bloodPillar(),
  brazier: (v) => brazier(v === 1),
  herbNode: () => herbNode(),
  oreNode: () => oreNode(),
  catSpot: () => catSpot(),
};

/** Kinds whose look changes with the placement variant (others share one texture). */
export const VARIANT_PROPS: ReadonlySet<PropKind> = new Set<PropKind>([
  'pine', 'darkPine', 'willow', 'bamboo', 'peach', 'maple', 'deadTree', 'bush', 'tallGrass', 'flowers', 'reeds', 'mushroom',
  'rock', 'rockBig', 'boulder', 'crystal', 'stalagmite', 'haystack', 'ruinPillar', 'brokenSword', 'bones', 'grave',
  'pagoda', 'gate', 'arch', 'shop', 'stall', 'tent',
]);

export function drawProp(kind: PropKind, variant: number): Drawn {
  return DRAWERS[kind](variant);
}

export function propTextureKey(kind: PropKind, variant = 0): string {
  return VARIANT_PROPS.has(kind) ? `prop_${kind}_${variant % 3}` : `prop_${kind}`;
}

export { mix };
