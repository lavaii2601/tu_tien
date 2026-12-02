import type { HumanoidLook } from '@tmvd/shared';
import { alpha, circle, ellipse, glow, line, linear, makeCanvas, poly, radial, shade, type Ctx } from './canvas';

/** Logical frame size; the ground contact point is (FW/2, FOOT_Y). */
export const HFW = 64;
export const HFH = 100;
export const FOOT_Y = 94;

export type Facing = 'f' | 'b';

export interface Pose {
  bob: number;
  stepL: number;
  stepR: number;
  armL: number;
  armR: number;
  lean: number;
  sit?: boolean;
  cast?: boolean;
  hurt?: boolean;
  /** Weapon drawn in hand (attack frames). */
  armed?: boolean;
}

/** Frame names in sheet order (per facing row). */
export const HUMANOID_FRAMES: { name: string; pose: Pose }[] = [
  { name: 'idle0', pose: { bob: 0, stepL: 0, stepR: 0, armL: 0.08, armR: -0.08, lean: 0 } },
  { name: 'idle1', pose: { bob: 0.8, stepL: 0, stepR: 0, armL: 0.1, armR: -0.1, lean: 0 } },
  ...[0, 1, 2, 3, 4, 5].map((i) => {
    const t = (i / 6) * Math.PI * 2;
    const s = Math.sin(t);
    return { name: `walk${i}`, pose: { bob: Math.abs(Math.cos(t)) * 1.2, stepL: s, stepR: -s, armL: -s * 0.32, armR: s * 0.32, lean: 0 } };
  }),
  { name: 'atk0', pose: { bob: 0.5, stepL: -0.4, stepR: 0.5, armL: 0.35, armR: -2.5, lean: -1.5, armed: true } },
  { name: 'atk1', pose: { bob: -0.5, stepL: 0.6, stepR: -0.3, armL: 0.5, armR: -1.15, lean: 2.2, armed: true } },
  { name: 'atk2', pose: { bob: 0, stepL: 0.3, stepR: -0.2, armL: 0.3, armR: 0.65, lean: 1, armed: true } },
  { name: 'cast0', pose: { bob: 0.5, stepL: -0.2, stepR: 0.2, armL: 0.9, armR: -0.9, lean: 0, cast: true } },
  { name: 'cast1', pose: { bob: -0.6, stepL: 0.2, stepR: -0.2, armL: 1.35, armR: -1.35, lean: 1, cast: true } },
  { name: 'hurt', pose: { bob: 1, stepL: -0.3, stepR: 0.3, armL: 0.6, armR: -0.6, lean: -2.5, hurt: true } },
  { name: 'sit', pose: { bob: 0, stepL: 0, stepR: 0, armL: -0.55, armR: 0.55, lean: 0, sit: true } },
];

const SKIN = '#ecc9a4';

interface Build {
  w: number;
  h: number;
  hunch: number;
}

function buildOf(look: HumanoidLook): Build {
  switch (look.build) {
    case 'slim': return { w: 0.88, h: 1.02, hunch: 0 };
    case 'stout': return { w: 1.16, h: 0.95, hunch: 0 };
    case 'big': return { w: 1.3, h: 1.1, hunch: 0 };
    case 'old': return { w: 0.95, h: 0.92, hunch: 2 };
    case 'child': return { w: 0.78, h: 0.7, hunch: 0 };
    default: return { w: 1, h: 1, hunch: 0 };
  }
}

/** Draw one frame with its ground contact at (gx, gy). */
export function drawHumanoid(g: Ctx, gx: number, gy: number, look: HumanoidLook, facing: Facing, pose: Pose): void {
  const b = buildOf(look);
  const skin = look.skin ?? SKIN;
  const front = facing === 'f';
  const sit = !!pose.sit;
  const Y = (dy: number) => gy - dy * b.h; // dy measured upwards from the feet
  const drop = sit ? 15 : 0;
  const bob = pose.bob;
  const cx = gx + pose.lean * 0.6;
  const headX = cx + pose.lean * 0.5 + b.hunch;
  const headY = Y(64 - drop) + bob + (b.hunch ? 1.5 : 0);
  // Chibi proportions stay readable when the isometric camera zooms out.
  const headR = look.build === 'child' ? 9.2 : look.hairStyle === 'crown' ? 8.8 : 7.8;
  const shoulderY = Y(50 - drop) + bob;
  const waistY = Y(32 - drop) + bob;
  const hemY = sit ? gy - 4 : Y(9);
  const shW = 10.2 * b.w;
  const waW = 7.8 * b.w;
  const hemW = (sit ? 17 : 12.8) * b.w;
  const robe = look.robe;
  const robe2 = look.robe2;
  const robeDark = shade(robe, -0.28);
  const lit = (x0: number, x1: number, col: string) => linear(g, x0, 0, x1, 0, [[0, shade(col, front ? 0.12 : -0.05)], [0.55, shade(col, front ? 0 : -0.12)], [1, shade(col, front ? -0.3 : -0.38)]]);

  // ── back layer ───────────────────────────────
  if (front) {
    hairBack(g, look, headX, headY, headR, shoulderY, waistY, true);
    if (look.held === 'kiem' || look.held === 'dao' || look.held === 'cung') backWeapon(g, look.held, cx, shoulderY, waistY, true, !!pose.armed);
  } else {
    heldItem(g, look, cx + shW + 1, waistY + 4, pose.armR, false, pose);
  }

  // ── legs / feet ───────────────────────────────
  if (!sit) {
    const footY = gy - 1.5;
    const fl = footY + pose.stepL * 1.6;
    const fr = footY + pose.stepR * 1.6;
    ellipse(g, cx - 3.4 * b.w + pose.stepL * 0.6, fl, 3, 1.8, '#2a2220');
    ellipse(g, cx + 3.4 * b.w + pose.stepR * 0.6, fr, 3, 1.8, '#2a2220');
    line(g, cx - 3.2 * b.w, hemY, cx - 3.4 * b.w + pose.stepL * 0.6, fl - 1, shade(robe2, -0.4), 2.6);
    line(g, cx + 3.2 * b.w, hemY, cx + 3.4 * b.w + pose.stepR * 0.6, fr - 1, shade(robe2, -0.4), 2.6);
  }

  // ── lower robe ───────────────────────────────
  const sway = (pose.stepL - pose.stepR) * 0.6;
  if (sit) {
    ellipse(g, cx, hemY - 4, hemW, 6.5, lit(cx - hemW, cx + hemW, robe));
    ellipse(g, cx, hemY - 2.5, hemW * 0.92, 3.2, undefined, shade(robe2, 0), 1.2);
    poly(g, [[cx - waW, waistY], [cx + waW, waistY], [cx + hemW * 0.7, hemY - 6], [cx - hemW * 0.7, hemY - 6]], lit(cx - hemW, cx + hemW, robe));
  } else {
    poly(g, [[cx - waW, waistY], [cx + waW, waistY], [cx + hemW + sway, hemY], [cx - hemW + sway, hemY]], lit(cx - hemW, cx + hemW, robe));
    // folds
    line(g, cx - 2 + sway * 0.4, waistY + 4, cx - 4 + sway, hemY - 1, alpha(robeDark, 0.5), 0.8);
    line(g, cx + 3 + sway * 0.4, waistY + 4, cx + 5 + sway, hemY - 1, alpha(robeDark, 0.5), 0.8);
    // hem trim
    poly(g, [[cx - hemW + sway, hemY - 2.2], [cx + hemW + sway, hemY - 2.2], [cx + hemW + sway, hemY], [cx - hemW + sway, hemY]], robe2);
    if (front) line(g, cx + 1.5, waistY + 1, cx + 2 + sway, hemY, alpha(robe2, 0.9), 1.4);
  }

  // ── torso ───────────────────────────────
  poly(g, [[cx - shW, shoulderY + 1], [cx + shW, shoulderY + 1], [cx + waW + 0.5, waistY + 1], [cx - waW - 0.5, waistY + 1]], lit(cx - shW, cx + shW, robe));
  ellipse(g, cx - shW + 1, shoulderY + 2, 3, 2.4, shade(robe, front ? 0.05 : -0.1));
  ellipse(g, cx + shW - 1, shoulderY + 2, 3, 2.4, shade(robe, -0.2));
  if (front) {
    // cross collar (left over right)
    poly(g, [[cx - 4.6, shoulderY], [cx - 2.6, shoulderY], [cx + 4.2, waistY - 5], [cx + 2.4, waistY - 4]], robe2);
    poly(g, [[cx + 4.4, shoulderY], [cx + 2.6, shoulderY], [cx - 0.5, shoulderY + 6], [cx + 0.6, shoulderY + 7]], shade(robe2, -0.15));
    poly(g, [[cx - 2.6, shoulderY], [cx + 2.6, shoulderY], [cx, shoulderY + 4]], skin);
  } else {
    line(g, cx, shoulderY + 2, cx, waistY, alpha(robeDark, 0.45), 0.8);
  }
  // sash
  const sash = look.sash ?? robe2;
  poly(g, [[cx - waW - 0.6, waistY - 2.6], [cx + waW + 0.6, waistY - 2.6], [cx + waW + 0.8, waistY + 1.4], [cx - waW - 0.8, waistY + 1.4]], sash);
  if (front && !sit) {
    line(g, cx + 2, waistY + 1, cx + 3 + sway, waistY + 10, sash, 1.4);
    line(g, cx + 3.5, waistY + 1, cx + 5 + sway, waistY + 9, shade(sash, -0.2), 1.2);
  }

  // Gold-and-sapphire detailing for the protagonist-style crown look.
  if (front && look.hairStyle === 'crown') {
    const gold = '#d7ad4a';
    const paleGold = '#f3dc8c';
    poly(g, [[cx - shW - 1, shoulderY + 1], [cx - shW + 4.5, shoulderY - 1.5], [cx - shW + 5.4, shoulderY + 3.5], [cx - shW + 0.5, shoulderY + 5]], gold, paleGold, 0.55);
    poly(g, [[cx + shW + 1, shoulderY + 1], [cx + shW - 4.5, shoulderY - 1.5], [cx + shW - 5.4, shoulderY + 3.5], [cx + shW - 0.5, shoulderY + 5]], gold, paleGold, 0.55);
    line(g, cx - hemW + sway + 1, hemY - 3.8, cx - 1 + sway, hemY - 5.5, paleGold, 0.9);
    line(g, cx + 1 + sway, hemY - 5.5, cx + hemW + sway - 1, hemY - 3.8, gold, 0.9);
    poly(g, [[cx, waistY - 4.2], [cx + 3.2, waistY - 1], [cx, waistY + 2.2], [cx - 3.2, waistY - 1]], '#2f70b8', gold, 0.8);
    line(g, cx, waistY + 2.2, cx + 0.3, waistY + 8.5, gold, 0.8);
    circle(g, cx + 0.5, waistY + 10.5, 2.5, '#86b99a', '#d8c77a', 0.7);
    line(g, cx - 5, waistY + 7, cx - 2, waistY + 5.5, alpha(paleGold, 0.75), 0.7);
    line(g, cx - 2, waistY + 5.5, cx + 0.5, waistY + 7, alpha(paleGold, 0.75), 0.7);
  }

  // ── arms ───────────────────────────────
  const sleeve = (sx: number, ang: number, side: -1 | 1, glowing: boolean) => {
    g.save();
    g.translate(sx, shoulderY + 2);
    g.rotate(ang);
    const len = sit ? 14 : 19;
    poly(g, [[-2.8, 0], [2.8, 0], [4.8 * (sit ? 0.8 : 1), len], [-4.8 * (sit ? 0.8 : 1), len + 1]], linear(g, -5, 0, 5, 0, [[0, shade(robe, side < 0 ? 0.05 : -0.15)], [1, shade(robe, side < 0 ? -0.15 : -0.35)]]));
    poly(g, [[-4.8, len - 1.6], [4.8, len - 2.2], [5, len + 0.8], [-5, len + 1.4]], robe2);
    if (glowing) glow(g, 0, len + 4, 9, '#bfe8ff', 0.7);
    circle(g, 0, len + 3, 2.2, skin, alpha(shade(skin, -0.35), 0.6), 0.5);
    g.restore();
  };
  const leftX = cx - shW + 1.5;
  const rightX = cx + shW - 1.5;
  if (front) {
    sleeve(leftX, pose.armL, -1, !!pose.cast);
    sleeve(rightX, pose.armR, 1, !!pose.cast);
  } else {
    sleeve(rightX, -pose.armR, 1, false);
    sleeve(leftX, -pose.armL, -1, false);
  }

  // ── head ───────────────────────────────
  line(g, headX, headY + headR - 1, headX, shoulderY + 1, shade(skin, -0.12), 3.6);
  if (front) {
    circle(g, headX, headY, headR, radial(g, headX - 2, headY - 2, headR * 1.3, [[0, shade(skin, 0.1)], [1, shade(skin, -0.15)]]));
    face(g, look, headX + 0.6, headY, headR, pose);
  } else {
    circle(g, headX, headY, headR, look.hairStyle === 'bald' ? shade(skin, -0.05) : look.hair);
  }
  hairFront(g, look, headX, headY, headR, front);
  hat(g, look, headX, headY, headR, front);
  if (look.beard && front) {
    poly(g, [[headX - 3.4, headY + 3.6], [headX + 3.8, headY + 3.6], [headX + 1.2, headY + 13], [headX + 0.2, headY + 15]], look.hair === '#141010' ? '#2a2420' : shade(look.hair, 0.15));
  }
  if (!front) {
    hairBack(g, look, headX, headY, headR, shoulderY, waistY, false);
    if (look.held === 'kiem' || look.held === 'dao' || look.held === 'cung') backWeapon(g, look.held, cx, shoulderY, waistY, false, !!pose.armed);
  } else {
    heldItem(g, look, rightX, shoulderY + 2, pose.armR, true, pose);
  }
}

function face(g: Ctx, look: HumanoidLook, x: number, y: number, r: number, pose: Pose): void {
  if (look.mask) {
    poly(g, [[x - r + 0.5, y - 2.5], [x + r - 0.5, y - 2.5], [x + r - 1, y + 1.5], [x, y + 3], [x - r + 1, y + 1.5]], look.robe2 === '#4a3a2a' ? '#e8e0d0' : '#d8d4cc', alpha('#2a2626', 0.6), 0.5);
    line(g, x - 3.6, y - 0.6, x - 1.2, y - 0.4, '#1a1616', 1);
    line(g, x + 1.2, y - 0.4, x + 3.6, y - 0.6, '#1a1616', 1);
    return;
  }
  const eyeY = y + 0.4;
  if (pose.sit) {
    line(g, x - 3.2, eyeY, x - 1.4, eyeY + 0.4, '#3a2a22', 0.8);
    line(g, x + 1.4, eyeY + 0.4, x + 3.2, eyeY, '#3a2a22', 0.8);
  } else if (pose.hurt) {
    line(g, x - 3.2, eyeY - 0.8, x - 1.4, eyeY + 0.6, '#2a1a14', 0.9);
    line(g, x + 1.4, eyeY + 0.6, x + 3.2, eyeY - 0.8, '#2a1a14', 0.9);
  } else {
    const eyeH = look.gender === 'nu' ? 1.65 : 1.45;
    const eye = look.eye ?? '#3a2b2a';
    ellipse(g, x - 2.7, eyeY, 1.25, eyeH, eye);
    ellipse(g, x + 2.7, eyeY, 1.25, eyeH, eye);
    circle(g, x - 3.05, eyeY - 0.45, 0.34, '#ffffff');
    circle(g, x + 2.35, eyeY - 0.45, 0.34, '#ffffff');
  }
  line(g, x - 4, eyeY - 2.5, x - 1.4, eyeY - 2.8, alpha(look.hair, 0.9), 0.9);
  line(g, x + 1.4, eyeY - 2.8, x + 4, eyeY - 2.5, alpha(look.hair, 0.9), 0.9);
  line(g, x - 0.8, y + 3.4, x + 0.8, y + 3.4, alpha('#8a4a3a', 0.7), 0.7);
  if (look.gender === 'nu') {
    ellipse(g, x - 3.6, y + 2, 1.4, 0.8, alpha('#e88a8a', 0.35));
    ellipse(g, x + 3.6, y + 2, 1.4, 0.8, alpha('#e88a8a', 0.35));
  }
}

function hairFront(g: Ctx, look: HumanoidLook, x: number, y: number, r: number, front: boolean): void {
  const h = look.hair;
  const hl = shade(h, 0.25);
  if (look.hairStyle === 'bald') {
    ellipse(g, x - 2, y - r * 0.6, 2.2, 1.2, alpha('#ffffff', 0.35));
    return;
  }
  if (look.hairStyle === 'hood') return;
  if (front) {
    // cap of hair over the top of the head with a parting
    g.beginPath();
    g.arc(x, y, r + 0.6, Math.PI * 1.02, Math.PI * 1.98);
    g.quadraticCurveTo(x + r * 0.5, y - r * 0.15, x + 0.5, y - r * 0.45);
    g.quadraticCurveTo(x - r * 0.4, y - r * 0.1, x - r - 0.6, y + 0.5);
    g.closePath();
    g.fillStyle = h;
    g.fill();
    line(g, x - r * 0.2, y - r * 0.95, x - r * 0.55, y - r * 0.4, alpha(hl, 0.6), 0.7);
    if (look.hairStyle === 'short') {
      for (let i = -3; i <= 3; i++) line(g, x + i * 1.7, y - r * 0.55, x + i * 2.1, y - r * 0.15, h, 1.4);
    }
  }
  // top knots
  const topY = y - r - 2;
  switch (look.hairStyle) {
    case 'bun':
      circle(g, x, topY, 3.4, h, alpha(hl, 0.4), 0.5);
      line(g, x - 5, topY - 0.5, x + 5, topY + 0.5, '#c9a45c', 0.9);
      break;
    case 'crown':
      circle(g, x, topY + 0.5, 4, h);
      poly(g, [[x - 4.8, topY + 1.8], [x - 3.8, topY - 4.5], [x, topY - 2.4], [x + 3.8, topY - 4.5], [x + 4.8, topY + 1.8]], '#d7ad4a', '#f3dc8c', 0.65);
      poly(g, [[x, topY - 3.2], [x + 1.7, topY - 1.4], [x, topY + 0.4], [x - 1.7, topY - 1.4]], '#3d84d1', '#f3dc8c', 0.5);
      line(g, x - 7, topY + 0.5, x + 7, topY + 0.8, '#e8c872', 1);
      break;
    case 'tail':
      circle(g, x + 0.5, topY + 0.4, 2.8, h);
      line(g, x - 1, topY + 1, x + 2.5, topY, '#b33a2b', 1.2);
      break;
    case 'twin':
      circle(g, x - r * 0.7, topY + 1.4, 2.8, h);
      circle(g, x + r * 0.7, topY + 1.4, 2.8, h);
      break;
    case 'granny':
      if (!front) circle(g, x, y + 1, 3.6, h);
      break;
    default:
      break;
  }
}

function hairBack(g: Ctx, look: HumanoidLook, x: number, y: number, r: number, shoulderY: number, waistY: number, behind: boolean): void {
  const h = look.hair;
  if (look.hairStyle === 'long' || look.hairStyle === 'crown') {
    const bottom = behind ? shoulderY + 10 : waistY + 4;
    poly(g, [[x - r - 0.5, y], [x + r + 0.5, y], [x + r + 2.8, bottom], [x + 2, bottom + 5], [x, bottom + 2], [x - r - 2.8, bottom]], linear(g, x - r, 0, x + r, 0, [[0, shade(h, 0.18)], [0.55, h], [1, shade(h, -0.25)]]));
    if (look.hairStyle === 'crown') {
      line(g, x - r + 2, y + 1, x - r - 1.5, bottom + 2, alpha(shade(h, 0.35), 0.7), 0.8);
      line(g, x + r - 1, y + 1, x + r + 1.5, bottom - 1, alpha(shade(h, 0.2), 0.6), 0.8);
      line(g, x - 2, y - r - 1, x - r - 4, bottom - 3, '#6f78b9', 1.2);
      line(g, x + 1, y - r - 1, x + r + 5, bottom, '#4f5f9f', 1.1);
    }
  } else if (look.hairStyle === 'tail') {
    g.strokeStyle = h;
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(x + 1, y - r - 2);
    g.quadraticCurveTo(x + r + 4, y - 2, x + (behind ? r + 1 : 2), behind ? shoulderY + 8 : waistY - 4);
    g.stroke();
  } else if (look.hairStyle === 'hood') {
    poly(g, [[x - r - 2.5, y + 2], [x - r, y - r - 1], [x, y - r - 3.5], [x + r, y - r - 1], [x + r + 2.5, y + 2], [x + r + 4, shoulderY + 4], [x - r - 4, shoulderY + 4]], linear(g, x - r, 0, x + r, 0, [[0, shade(look.robe2, 0.1)], [1, shade(look.robe2, -0.3)]]));
    if (behind) ellipse(g, x + 0.5, y + 1, r - 1.5, r - 0.5, alpha('#000', 0.55));
  }
}

function hat(g: Ctx, look: HumanoidLook, x: number, y: number, r: number, front: boolean): void {
  switch (look.hat) {
    case 'straw': {
      const by = y - r * 0.35;
      poly(g, [[x - 15, by + 1.5], [x, by - 13], [x + 15, by + 1.5]], linear(g, x - 15, 0, x + 15, 0, [[0, '#f0dfa8'], [0.5, '#d8c48a'], [1, '#a8925a']]));
      ellipse(g, x, by + 1.5, 15, 3, front ? '#c8b47a' : '#b8a46a', alpha('#6a5a2a', 0.5), 0.6);
      for (let i = -2; i <= 2; i++) line(g, x, by - 12, x + i * 6, by + 1, alpha('#8a7a4a', 0.45), 0.5);
      break;
    }
    case 'scholar':
      poly(g, [[x - r * 0.9, y - r * 0.4], [x - r * 0.8, y - r - 3], [x + r * 0.8, y - r - 3], [x + r * 0.9, y - r * 0.4]], '#1e1a1a');
      line(g, x + r * 0.8, y - r - 1, x + r + 4, y - r + 3, '#1e1a1a', 1.2);
      break;
    case 'veil':
      ellipse(g, x, y - r + 1, r + 6, 2.6, '#e8e0d0', alpha('#8a8070', 0.6), 0.6);
      poly(g, [[x - r * 0.7, y - r - 0.5], [x - r * 0.5, y - r - 4], [x + r * 0.5, y - r - 4], [x + r * 0.7, y - r - 0.5]], '#e8e0d0');
      poly(g, [[x - r - 5, y - r + 2], [x + r + 5, y - r + 2], [x + r + 6, y + r + 3], [x - r - 6, y + r + 3]], alpha('#ffffff', 0.32));
      break;
    case 'headband':
      line(g, x - r + 0.3, y - r * 0.35, x + r - 0.3, y - r * 0.35, '#b33a2b', 1.8);
      if (!front) {
        line(g, x, y - r * 0.3, x - 2, y + 5, '#b33a2b', 1.2);
        line(g, x, y - r * 0.3, x + 2, y + 6, '#b33a2b', 1.2);
      }
      break;
    default:
      break;
  }
}

function backWeapon(g: Ctx, kind: string, cx: number, shoulderY: number, waistY: number, behind: boolean, armed: boolean): void {
  if (armed && kind !== 'cung') return;
  if (kind === 'cung') {
    g.strokeStyle = '#6a4a2a';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(cx + (behind ? 5 : -5), shoulderY + 10, 13, -Math.PI * 0.6, Math.PI * 0.6);
    g.stroke();
    return;
  }
  const col = kind === 'dao' ? '#5a4a3a' : '#3a2a2a';
  const x1 = cx - 9;
  const y1 = shoulderY - 9;
  const x2 = cx + 8;
  const y2 = waistY + 6;
  if (behind) {
    line(g, x1, y1, x1 + 4, y1 + 5, '#8a7a52', 2);
    circle(g, x1, y1, 1.4, '#c9a45c');
  } else {
    line(g, x1, y1, x2, y2, col, kind === 'dao' ? 3.6 : 2.6);
    line(g, x1 + 3, y1 + 3.5, x1 + 6, y1 + 1.5, '#c9a45c', 2.4);
  }
}

function heldItem(g: Ctx, look: HumanoidLook, sx: number, sy: number, ang: number, front: boolean, pose: Pose): void {
  const held = look.held ?? 'none';
  if (held === 'none' || held === 'cung') return;
  if ((held === 'kiem' || held === 'dao') && !pose.armed) return;
  g.save();
  g.translate(sx, sy);
  g.rotate(ang);
  const handY = 22;
  switch (held) {
    case 'kiem':
      poly(g, [[-1.2, handY], [1.2, handY], [0.9, handY + 30], [0, handY + 34], [-0.9, handY + 30]], linear(g, -1.2, 0, 1.2, 0, [[0, '#f4f8fc'], [1, '#8a9aaa']]));
      line(g, -4, handY + 0.5, 4, handY + 0.5, '#c9a45c', 1.6);
      line(g, 0, handY, 0, handY - 6, '#3a2a2a', 1.8);
      break;
    case 'dao':
      poly(g, [[-1.5, handY], [1.6, handY], [3.6, handY + 28], [-0.5, handY + 33], [-1.6, handY + 26]], linear(g, -2, 0, 3, 0, [[0, '#e8ecf0'], [1, '#7a828a']]));
      line(g, -4, handY, 4, handY, '#5a4a3a', 2);
      break;
    case 'truong':
    case 'giao':
    case 'hoe': {
      g.rotate(-ang);
      const top = held === 'giao' ? -42 : -36;
      line(g, 0, handY + 14, 0, handY + top, '#6a4a2a', 2);
      if (held === 'giao') poly(g, [[-2, handY + top], [0, handY + top - 9], [2, handY + top]], '#c8d0d8');
      if (held === 'truong') circle(g, 0, handY + top, 2.4, '#8a6a3a');
      if (held === 'hoe') poly(g, [[0, handY + top], [7, handY + top + 2], [7, handY + top + 5], [0, handY + top + 3]], '#8a8a8a');
      break;
    }
    case 'phien':
      g.fillStyle = '#e8dcc0';
      g.beginPath();
      g.moveTo(0, handY + 2);
      g.arc(0, handY + 2, 10, -Math.PI * 0.85, -Math.PI * 0.15);
      g.closePath();
      g.fill();
      g.strokeStyle = '#6a4a2a';
      g.lineWidth = 0.6;
      g.stroke();
      break;
    case 'book':
      poly(g, [[-3, handY], [3, handY], [3, handY + 6], [-3, handY + 6]], '#5a3a2a', '#2a1a10', 0.6);
      break;
    default:
      break;
  }
  g.restore();
  void front;
}

/** Full sheet: rows = facing (f, b), columns = HUMANOID_FRAMES. */
export function drawHumanoidSheet(look: HumanoidLook): { canvas: HTMLCanvasElement; cols: number } {
  const cols = HUMANOID_FRAMES.length;
  const { c, g } = makeCanvas(HFW * cols, HFH * 2);
  (['f', 'b'] as Facing[]).forEach((facing, row) => {
    HUMANOID_FRAMES.forEach((fr, col) => {
      drawHumanoid(g, col * HFW + HFW / 2, row * HFH + FOOT_Y, look, facing, fr.pose);
    });
  });
  return { canvas: c, cols };
}

export function lookHash(look: HumanoidLook): string {
  const s = JSON.stringify(look);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}
