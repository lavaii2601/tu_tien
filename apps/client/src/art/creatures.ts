import type { MonsterVisual } from '@tmvd/shared';
import { alpha, circle, ellipse, glow, line, linear, makeCanvas, poly, radial, shade, type Ctx } from './canvas';

/** Creature frames face right (flip for left). Ground contact at (CFW/2, C_FOOT). */
export const CFW = 120;
export const CFH = 112;
export const C_FOOT = 102;

export const CREATURE_FRAMES = ['idle0', 'idle1', 'walk0', 'walk1', 'walk2', 'walk3', 'atk0', 'atk1', 'hurt'] as const;
export type CreatureFrame = (typeof CREATURE_FRAMES)[number];

interface FrameState {
  phase: number;
  bob: number;
  crouch: number;
  lunge: number;
  hurt: boolean;
  open: boolean;
}

function stateOf(f: CreatureFrame): FrameState {
  switch (f) {
    case 'idle0': return { phase: 0, bob: 0, crouch: 0, lunge: 0, hurt: false, open: false };
    case 'idle1': return { phase: 0, bob: 1, crouch: 0, lunge: 0, hurt: false, open: false };
    case 'walk0': return { phase: 0, bob: 0.5, crouch: 0, lunge: 0, hurt: false, open: false };
    case 'walk1': return { phase: Math.PI / 2, bob: 1.5, crouch: 0, lunge: 0, hurt: false, open: false };
    case 'walk2': return { phase: Math.PI, bob: 0.5, crouch: 0, lunge: 0, hurt: false, open: false };
    case 'walk3': return { phase: Math.PI * 1.5, bob: 1.5, crouch: 0, lunge: 0, hurt: false, open: false };
    case 'atk0': return { phase: 0.4, bob: 0, crouch: 4, lunge: -3, hurt: false, open: false };
    case 'atk1': return { phase: 2.2, bob: -1, crouch: 0, lunge: 7, hurt: false, open: true };
    case 'hurt': return { phase: 0, bob: 0, crouch: 1, lunge: -4, hurt: true, open: true };
  }
}

function eye(g: Ctx, x: number, y: number, col: string, r = 1.5): void {
  glow(g, x, y, r * 4, col, 0.55);
  circle(g, x, y, r, col);
  circle(g, x + 0.3, y - 0.3, r * 0.35, '#ffffff');
}

function quadruped(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState, kind: 'wolf' | 'fox' | 'boar'): void {
  const col = v.color;
  const belly = v.color2;
  const boar = kind === 'boar';
  const fox = kind === 'fox';
  const bodyY = gy - (boar ? 26 : 30) + s.crouch + s.bob * 0.6;
  const bx = gx - 4 + s.lunge * 0.5;
  const legLen = boar ? 15 : 19;
  const leg = (x: number, ph: number, back: boolean) => {
    const sw = Math.sin(s.phase + ph) * 5;
    const kneeX = x + sw * 0.4 + (back ? -2 : 2);
    const kneeY = bodyY + legLen * 0.55;
    const footX = x + sw;
    line(g, x, bodyY + 4, kneeX, kneeY, back ? shade(col, -0.35) : shade(col, -0.1), boar ? 4.5 : 3.6);
    line(g, kneeX, kneeY, footX, gy - 1 - Math.max(0, -Math.cos(s.phase + ph)) * 2, back ? shade(col, -0.35) : shade(col, -0.1), boar ? 3.6 : 2.6);
    ellipse(g, footX + 1.5, gy - 1, 2.4, 1.2, shade(col, -0.5));
  };
  // far legs
  leg(bx - 14, Math.PI, true);
  leg(bx + 14, 0, true);
  // tail
  if (!boar) {
    const tails = fox ? (v.glow ? 3 : 1) : 1;
    for (let t = 0; t < tails; t++) {
      const spread = (t - (tails - 1) / 2) * 7;
      g.strokeStyle = shade(col, fox ? 0.05 : -0.1);
      g.lineWidth = fox ? 6 : 4;
      g.beginPath();
      g.moveTo(bx - 20, bodyY - 2);
      g.quadraticCurveTo(bx - 32, bodyY - 8 + spread + Math.sin(s.phase) * 2, bx - 38, bodyY - 18 + spread + Math.sin(s.phase * 2) * 3);
      g.stroke();
      if (fox) circle(g, bx - 38, bodyY - 18 + spread + Math.sin(s.phase * 2) * 3, 3, belly);
    }
  } else {
    line(g, bx - 23, bodyY - 2, bx - 28, bodyY + 3, shade(col, -0.2), 1.6);
  }
  // body
  const rx = boar ? 25 : fox ? 19 : 21;
  const ry = boar ? 15 : fox ? 9 : 10.5;
  ellipse(g, bx, bodyY, rx, ry, linear(g, 0, bodyY - ry, 0, bodyY + ry, [[0, shade(col, 0.12)], [0.65, col], [1, belly]]));
  if (boar) {
    for (let i = 0; i < 9; i++) line(g, bx - 18 + i * 4.5, bodyY - ry + 2, bx - 19 + i * 4.5, bodyY - ry - 4, shade(col, -0.45), 1.4);
  } else {
    for (let i = 0; i < 5; i++) line(g, bx - 12 + i * 6, bodyY - ry + 2, bx - 8 + i * 6, bodyY - ry + 5, alpha(shade(col, -0.4), 0.7), 1);
  }
  // near legs
  leg(bx - 12, 0, false);
  leg(bx + 16, Math.PI, false);
  // neck & head
  const hx = bx + rx - 2 + s.lunge * 0.4;
  const hy = bodyY - (boar ? 2 : 9) + (s.crouch ? 3 : 0);
  ellipse(g, hx - 3, hy + 4, boar ? 10 : 8, boar ? 11 : 9, shade(col, 0.04));
  ellipse(g, hx + 4, hy, boar ? 10 : 8.5, boar ? 9 : 7, linear(g, 0, hy - 8, 0, hy + 8, [[0, shade(col, 0.15)], [1, shade(col, -0.1)]]));
  if (boar) {
    ellipse(g, hx + 13, hy + 3, 3.2, 4, shade(belly, -0.1), shade(col, -0.5), 0.8);
    g.strokeStyle = '#f4ecd8';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(hx + 10, hy + 6);
    g.quadraticCurveTo(hx + 15, hy + 7, hx + 15, hy + 1);
    g.stroke();
  } else {
    const snout = fox ? 13 : 11;
    poly(g, [[hx + 8, hy - 3], [hx + 8 + snout, hy + 1], [hx + 8 + snout - 1, hy + 3.5], [hx + 7, hy + 5]], shade(col, 0.08));
    circle(g, hx + 8 + snout, hy + 1.5, 1.3, '#1a1412');
    if (s.open) {
      poly(g, [[hx + 8, hy + 4], [hx + 6 + snout, hy + 5], [hx + 7, hy + 9]], '#5a1a1a');
      line(g, hx + 9, hy + 4.5, hx + 15, hy + 5, '#f4ecd8', 0.8);
    }
    // ears
    poly(g, [[hx - 1, hy - 4], [hx + 1, hy - (fox ? 15 : 12)], [hx + 5, hy - 5]], shade(col, -0.05));
    poly(g, [[hx + 3, hy - 5], [hx + 6, hy - (fox ? 16 : 13)], [hx + 8.5, hy - 4]], shade(col, 0.1));
  }
  eye(g, hx + (boar ? 7 : 6), hy - 1.5, v.eye ?? '#f2c14e', boar ? 1.3 : 1.4);
  if (v.glow && !fox) glow(g, hx + 6, hy - 1.5, 14, v.glow, 0.25);
}

function snake(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState): void {
  const col = v.color;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    pts.push([gx - 36 + t * 52 + s.lunge * t, gy - 4 - Math.sin(t * Math.PI * 2 + s.phase) * 4 * (1 - t)]);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const w = 3 + Math.sin((i / 14) * Math.PI) * 6;
    line(g, pts[i]![0], pts[i]![1], pts[i + 1]![0], pts[i + 1]![1], shade(col, -0.25), w + 1.6);
    line(g, pts[i]![0], pts[i]![1], pts[i + 1]![0], pts[i + 1]![1], col, w);
  }
  // raised neck
  const nx = pts[14]![0];
  const ny = pts[14]![1];
  const hx = nx + 8 + s.lunge * 0.6;
  const hy = gy - 30 - s.bob + s.crouch * 2;
  g.strokeStyle = col;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(nx, ny);
  g.quadraticCurveTo(nx + 10, gy - 6, hx - 2, hy + 4);
  g.stroke();
  g.strokeStyle = v.color2;
  g.lineWidth = 3.6;
  g.beginPath();
  g.moveTo(nx + 3, ny - 1);
  g.quadraticCurveTo(nx + 12, gy - 8, hx - 1, hy + 5);
  g.stroke();
  ellipse(g, hx + 2, hy, 8, 5.4, linear(g, 0, hy - 5, 0, hy + 5, [[0, shade(col, 0.2)], [1, shade(col, -0.15)]]));
  for (let i = 0; i < 6; i++) circle(g, pts[i * 2 + 1]![0], pts[i * 2 + 1]![1] - 2, 1, alpha(v.color2, 0.7));
  eye(g, hx + 5, hy - 1.6, v.eye ?? '#ffe14a', 1.2);
  if (s.open) {
    line(g, hx + 9, hy + 1, hx + 15, hy + 2, '#d03a4a', 0.8);
    line(g, hx + 15, hy + 2, hx + 17, hy, '#d03a4a', 0.6);
  }
  if (v.glow) glow(g, hx, hy, 26, v.glow, 0.18);
}

function wasp(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState, frame: number): void {
  const y = gy - 46 + Math.sin(frame * 1.7) * 3 + s.crouch;
  const x = gx + s.lunge;
  const flap = frame % 2 === 0;
  ellipse(g, x - 4, y - 9, 13, flap ? 5 : 3, alpha('#e8f4ff', 0.55), alpha('#ffffff', 0.6), 0.5, flap ? -0.5 : -0.2);
  ellipse(g, x + 2, y - 9, 11, flap ? 4 : 2.6, alpha('#e8f4ff', 0.5), alpha('#ffffff', 0.6), 0.5, flap ? -0.8 : -0.4);
  ellipse(g, x - 11, y + 3, 10, 6.4, v.color, shade(v.color2, 0), 0.6, 0.3);
  for (let i = 0; i < 3; i++) line(g, x - 17 + i * 5, y - 1 + i * 1.5, x - 14 + i * 5, y + 7 + i * 1.5, v.color2, 2);
  line(g, x - 20, y + 6, x - 25, y + 9, '#1a1412', 1.4);
  ellipse(g, x, y, 6, 5, shade(v.color2, 0.2));
  circle(g, x + 7, y - 1, 4, v.color2);
  eye(g, x + 9, y - 2, v.eye ?? '#ff3030', 1.3);
  for (const d of [-1, 1, 3]) line(g, x + d, y + 4, x + d - 2, y + 11, '#1a1412', 0.9);
}

function bat(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState, frame: number): void {
  const y = gy - 50 + Math.sin(frame * 1.3) * 4 + s.crouch;
  const x = gx + s.lunge;
  const upW = frame % 2 === 0;
  const wing = (dir: number) => {
    const tipY = upW ? y - 18 : y + 8;
    poly(g, [[x, y - 2], [x + dir * 10, tipY - 2], [x + dir * 22, tipY + 4], [x + dir * 16, y + 4], [x + dir * 10, y + 2], [x + dir * 5, y + 4]], shade(v.color2, -0.1), alpha(shade(v.color, -0.4), 0.8), 0.7);
  };
  wing(-1);
  wing(1);
  ellipse(g, x, y, 6, 7.5, v.color);
  poly(g, [[x - 4, y - 6], [x - 3, y - 12], [x - 1, y - 7]], v.color);
  poly(g, [[x + 1, y - 7], [x + 3, y - 12], [x + 4, y - 6]], v.color);
  eye(g, x - 2, y - 3, v.eye ?? '#ff4a4a', 1);
  eye(g, x + 2.5, y - 3, v.eye ?? '#ff4a4a', 1);
}

function treant(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState): void {
  const x = gx + s.lunge * 0.4;
  const top = gy - 74 + s.crouch;
  for (const d of [-1, 1]) {
    const sw = Math.sin(s.phase + (d > 0 ? 0 : Math.PI)) * 4;
    line(g, x + d * 6, gy - 16, x + d * 11 + sw, gy - 1, shade(v.color, -0.2), 5);
    line(g, x + d * 11 + sw, gy - 1, x + d * 16 + sw, gy, shade(v.color, -0.3), 3);
  }
  poly(g, [[x - 12, gy - 14], [x - 10, top + 10], [x + 10, top + 8], [x + 13, gy - 14]], linear(g, x - 12, 0, x + 13, 0, [[0, shade(v.color, 0.15)], [1, shade(v.color, -0.35)]]));
  for (let i = 0; i < 6; i++) line(g, x - 8 + i * 3, gy - 18, x - 7 + i * 3, top + 14, alpha(shade(v.color, -0.45), 0.6), 0.8);
  // arms
  const armA = s.lunge > 0 ? -0.2 : 0.4;
  line(g, x - 10, top + 22, x - 26, top + 34 + armA * 10, shade(v.color, -0.1), 4);
  line(g, x + 10, top + 20, x + 26 + s.lunge, top + 30 - armA * 12, shade(v.color, -0.1), 4);
  ellipse(g, x - 28, top + 34, 7, 5, v.color2);
  ellipse(g, x + 28 + s.lunge, top + 28, 7, 5, v.color2);
  // crown
  const rr = 22;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    const cx = x + Math.cos(a) * rr * 0.8;
    const cy = top + 4 + Math.sin(a) * rr * 0.5;
    circle(g, cx, cy, 9, radial(g, cx - 3, cy - 3, 12, [[0, shade(v.color2, 0.3)], [1, shade(v.color2, -0.25)]]));
  }
  // face
  ellipse(g, x, top + 30, 7, 4, '#1a120a');
  eye(g, x - 4, top + 20, v.eye ?? '#b6ff6a', 1.6);
  eye(g, x + 4, top + 20, v.eye ?? '#b6ff6a', 1.6);
}

function ghost(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState, frame: number): void {
  const x = gx + s.lunge * 0.6;
  const y = gy - 40 + Math.sin(frame) * 2.5 + s.crouch;
  glow(g, x, y - 8, 38, v.glow ?? v.color, 0.25);
  g.beginPath();
  g.moveTo(x - 12, y - 10);
  g.quadraticCurveTo(x - 14, y + 18, x - 6 + Math.sin(frame) * 4, y + 34);
  g.quadraticCurveTo(x, y + 24, x + 4 + Math.sin(frame + 1) * 3, y + 30);
  g.quadraticCurveTo(x + 14, y + 16, x + 12, y - 10);
  g.closePath();
  g.fillStyle = linear(g, 0, y - 20, 0, y + 34, [[0, alpha(v.color, 0.95)], [1, alpha(v.color2, 0.05)]]);
  g.fill();
  ellipse(g, x, y - 20, 10, 12, linear(g, 0, y - 32, 0, y - 8, [[0, shade(v.color, 0.2)], [1, v.color]]));
  ellipse(g, x + 1, y - 18, 6.4, 7, alpha('#0a0c14', 0.85));
  eye(g, x - 1.4, y - 19, v.eye ?? '#dff6ff', 1.2);
  eye(g, x + 3.4, y - 19, v.eye ?? '#dff6ff', 1.2);
  const reach = s.lunge > 0 ? 10 : 0;
  line(g, x - 10, y - 6, x - 18, y + 8, alpha(v.color, 0.8), 3);
  line(g, x + 10, y - 6, x + 18 + reach, y + 4 - reach * 0.5, alpha(v.color, 0.8), 3);
}

function puppet(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState): void {
  const wood = v.color;
  const dark = v.color2;
  const x = gx + s.lunge * 0.4;
  const hip = gy - 30 + s.crouch + s.bob * 0.5;
  for (const d of [-1, 1]) {
    const sw = Math.sin(s.phase + (d > 0 ? 0 : Math.PI)) * 5;
    line(g, x + d * 4, hip, x + d * 5 + sw * 0.5, hip + 14, shade(wood, d > 0 ? -0.1 : -0.35), 4);
    circle(g, x + d * 5 + sw * 0.5, hip + 14, 2.4, dark);
    line(g, x + d * 5 + sw * 0.5, hip + 14, x + d * 5 + sw, gy - 1, shade(wood, d > 0 ? -0.1 : -0.35), 3.6);
  }
  poly(g, [[x - 9, hip - 26], [x + 9, hip - 26], [x + 7, hip], [x - 7, hip]], linear(g, x - 9, 0, x + 9, 0, [[0, shade(wood, 0.15)], [1, shade(wood, -0.3)]]), dark, 0.8);
  line(g, x - 9, hip - 13, x + 9, hip - 13, dark, 1);
  glow(g, x, hip - 18, 10, v.eye ?? '#7ae0ff', 0.6);
  poly(g, [[x - 3, hip - 18], [x, hip - 22], [x + 3, hip - 18], [x, hip - 14]], v.eye ?? '#7ae0ff');
  const armR = s.lunge > 0 ? -1.3 : s.crouch > 0 ? -2.4 : Math.sin(s.phase) * 0.3;
  for (const [d, a] of [[-1, -Math.sin(s.phase) * 0.3], [1, armR]] as const) {
    g.save();
    g.translate(x + d * 10, hip - 24);
    g.rotate(d < 0 ? a : -a * (d > 0 ? -1 : 1));
    line(g, 0, 0, 0, 12, shade(wood, d > 0 ? -0.05 : -0.3), 3.6);
    circle(g, 0, 12, 2.2, dark);
    line(g, 0, 12, 0, 22, shade(wood, d > 0 ? -0.05 : -0.3), 3.2);
    circle(g, 0, 23, 2.6, shade(wood, 0.1));
    g.restore();
  }
  circle(g, x, hip - 33, 6.5, radial(g, x - 2, hip - 35, 8, [[0, shade(wood, 0.2)], [1, shade(wood, -0.25)]]), dark, 0.8);
  eye(g, x + 2, hip - 33, v.eye ?? '#7ae0ff', 1.4);
}

function swordSpirit(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState, frame: number): void {
  const x = gx + s.lunge * 0.8;
  const y = gy - 48 + Math.sin(frame * 1.2) * 3 + s.crouch;
  const tilt = s.lunge > 0 ? 1.2 : s.crouch > 0 ? -0.4 : 0.15;
  glow(g, x, y, 34, v.glow ?? v.color2, 0.35);
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  poly(g, [[-2.6, -20], [2.6, -20], [2.2, 22], [0, 30], [-2.2, 22]], linear(g, -2.6, 0, 2.6, 0, [[0, '#ffffff'], [0.5, v.color], [1, shade(v.color2, -0.2)]]), alpha(v.color2, 0.8), 0.6);
  line(g, 0, -18, 0, 26, alpha('#ffffff', 0.7), 0.6);
  poly(g, [[-9, -21], [9, -21], [7, -24], [-7, -24]], '#c9a45c', '#6a4a1a', 0.6);
  line(g, 0, -24, 0, -34, '#3a3040', 2.6);
  circle(g, 0, -35, 2.2, '#c9a45c');
  g.strokeStyle = alpha('#d63a4a', 0.85);
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(0, -36);
  g.quadraticCurveTo(-6 + Math.sin(frame) * 3, -42, -4, -50);
  g.stroke();
  g.restore();
}

function golem(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState): void {
  const st = v.color;
  const x = gx + s.lunge * 0.3;
  const hip = gy - 34 + s.crouch;
  for (const d of [-1, 1]) {
    const sw = Math.sin(s.phase + (d > 0 ? 0 : Math.PI)) * 3;
    poly(g, [[x + d * 4 - 5 + sw, hip], [x + d * 4 + 5 + sw, hip], [x + d * 5 + 6 + sw, gy], [x + d * 5 - 6 + sw, gy]], d > 0 ? shade(st, -0.1) : shade(st, -0.35));
  }
  poly(g, [[x - 16, hip - 34], [x + 16, hip - 36], [x + 13, hip + 2], [x - 13, hip + 2]], linear(g, x - 16, 0, x + 16, 0, [[0, shade(st, 0.2)], [1, shade(st, -0.35)]]), alpha('#1a1a1e', 0.6), 0.8);
  glow(g, x, hip - 18, 14, v.eye ?? '#6fe3ff', 0.5);
  poly(g, [[x - 4, hip - 20], [x, hip - 26], [x + 4, hip - 20], [x, hip - 14]], v.eye ?? '#6fe3ff');
  const swing = s.lunge > 0 ? 12 : s.crouch > 0 ? -10 : 0;
  poly(g, [[x + 14, hip - 32], [x + 22, hip - 30], [x + 26 + swing * 0.4, hip - 6 - swing], [x + 16 + swing * 0.4, hip - 4 - swing]], shade(st, -0.05), alpha('#1a1a1e', 0.5), 0.6);
  poly(g, [[x - 14, hip - 32], [x - 22, hip - 30], [x - 25, hip - 4], [x - 15, hip - 2]], shade(st, -0.4), alpha('#1a1a1e', 0.5), 0.6);
  poly(g, [[x - 7, hip - 46], [x + 7, hip - 47], [x + 6, hip - 34], [x - 6, hip - 34]], shade(st, 0.05), alpha('#1a1a1e', 0.6), 0.6);
  eye(g, x - 2, hip - 41, v.eye ?? '#6fe3ff', 1.3);
  eye(g, x + 3, hip - 41, v.eye ?? '#6fe3ff', 1.3);
  line(g, x - 10, hip - 28, x - 4, hip - 10, alpha('#1a1a1e', 0.4), 0.8);
}

function wisp(g: Ctx, gx: number, gy: number, v: MonsterVisual, s: FrameState, frame: number): void {
  const x = gx + s.lunge;
  const y = gy - 36 + Math.sin(frame * 1.6) * 3 + s.crouch * 1.5;
  const k = s.crouch > 0 ? 1.25 : 1;
  glow(g, x, y, 30 * k, v.glow ?? v.color, 0.55);
  g.beginPath();
  g.moveTo(x - 9 * k, y);
  g.quadraticCurveTo(x - 6, y - 16 * k - Math.sin(frame * 2) * 3, x + 1, y - 26 * k);
  g.quadraticCurveTo(x + 4, y - 14 * k, x + 9 * k, y);
  g.arc(x, y, 9 * k, 0, Math.PI);
  g.closePath();
  g.fillStyle = radial(g, x, y - 2, 18 * k, [[0, '#fffbe0'], [0.35, v.color2], [1, v.color]]);
  g.fill();
  circle(g, x - 2.6, y - 1, 1.2, '#3a1a0a');
  circle(g, x + 2.6, y - 1, 1.2, '#3a1a0a');
}

function drawCreature(g: Ctx, gx: number, gy: number, v: MonsterVisual, frame: CreatureFrame, idx: number): void {
  const s = stateOf(frame);
  switch (v.body) {
    case 'wolf': quadruped(g, gx, gy, v, s, 'wolf'); break;
    case 'fox': quadruped(g, gx, gy, v, s, 'fox'); break;
    case 'boar': quadruped(g, gx, gy, v, s, 'boar'); break;
    case 'snake': snake(g, gx, gy, v, s); break;
    case 'wasp': wasp(g, gx, gy, v, s, idx); break;
    case 'bat': bat(g, gx, gy, v, s, idx); break;
    case 'treant': treant(g, gx, gy, v, s); break;
    case 'ghost': ghost(g, gx, gy, v, s, idx); break;
    case 'puppet': puppet(g, gx, gy, v, s); break;
    case 'swordSpirit': swordSpirit(g, gx, gy, v, s, idx); break;
    case 'golem': golem(g, gx, gy, v, s); break;
    case 'wisp': wisp(g, gx, gy, v, s, idx); break;
    case 'humanoid': break;
  }
}

export function drawCreatureSheet(v: MonsterVisual): HTMLCanvasElement {
  const { c, g } = makeCanvas(CFW * CREATURE_FRAMES.length, CFH);
  CREATURE_FRAMES.forEach((f, i) => drawCreature(g, i * CFW + CFW / 2, C_FOOT, v, f, i));
  return c;
}

/** Hovering bodies cast their shadow on the ground but float above it. */
export function isFlying(body: MonsterVisual['body']): boolean {
  return body === 'wasp' || body === 'bat' || body === 'ghost' || body === 'swordSpirit' || body === 'wisp';
}
