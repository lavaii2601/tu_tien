import Phaser from 'phaser';
import { toScreen } from '../../core/iso';
import { GROUND_FX_DEPTH } from '../map/ZoneRenderer';

type Shape =
  | { kind: 'circle'; x: number; y: number; r: number }
  | { kind: 'cone'; x: number; y: number; angle: number; range: number; arc: number }
  | { kind: 'line'; x: number; y: number; angle: number; length: number; width: number }
  | { kind: 'ring'; x: number; y: number; r1: number; r2: number };

interface Tele {
  shape: Shape;
  t: number;
  dur: number;
  color: number;
  onDone?: () => void;
  persist: number;
}

export const TELE_ENEMY = 0xff4a32;
export const TELE_PLAYER = 0x7fd6ff;
export const TELE_SAFE = 0x6fe3a0;

/** Ground warnings for attacks (skill telegraphs): outline + fill that grows until impact. */
export class Telegraphs {
  private readonly g: Phaser.GameObjects.Graphics;
  private list: Tele[] = [];

  constructor(scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(GROUND_FX_DEPTH + 20);
  }

  private add(shape: Shape, dur: number, color: number, onDone?: () => void): Tele {
    const t: Tele = { shape, t: 0, dur: Math.max(0.01, dur), color, onDone, persist: 0.12 };
    this.list.push(t);
    return t;
  }

  circle(x: number, y: number, r: number, dur: number, color = TELE_ENEMY, onDone?: () => void): void {
    this.add({ kind: 'circle', x, y, r }, dur, color, onDone);
  }

  cone(x: number, y: number, angle: number, range: number, arcDeg: number, dur: number, color = TELE_ENEMY, onDone?: () => void): void {
    this.add({ kind: 'cone', x, y, angle, range, arc: (arcDeg * Math.PI) / 180 }, dur, color, onDone);
  }

  line(x: number, y: number, angle: number, length: number, width: number, dur: number, color = TELE_ENEMY, onDone?: () => void): void {
    this.add({ kind: 'line', x, y, angle, length, width }, dur, color, onDone);
  }

  ring(x: number, y: number, r1: number, r2: number, dur: number, color = TELE_ENEMY, onDone?: () => void): void {
    this.add({ kind: 'ring', x, y, r1, r2 }, dur, color, onDone);
  }

  clear(): void {
    this.list = [];
    this.g.clear();
  }

  update(dt: number): void {
    const g = this.g;
    g.clear();
    const done: Tele[] = [];
    for (const t of this.list) {
      t.t += dt;
      const p = Math.min(1, t.t / t.dur);
      if (t.t >= t.dur) {
        if (t.onDone) {
          const cb = t.onDone;
          t.onDone = undefined;
          cb();
        }
        t.persist -= dt;
        if (t.persist <= 0) done.push(t);
      }
      const flashA = t.t >= t.dur ? 0.55 : 0;
      this.draw(t.shape, p, t.color, flashA);
    }
    if (done.length) this.list = this.list.filter((t) => !done.includes(t));
  }

  private pts(shape: Shape, k: number): Phaser.Types.Math.Vector2Like[] {
    const out: Phaser.Types.Math.Vector2Like[] = [];
    switch (shape.kind) {
      case 'circle': {
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * Math.PI * 2;
          out.push(toScreen(shape.x + Math.cos(a) * shape.r * k, shape.y + Math.sin(a) * shape.r * k));
        }
        break;
      }
      case 'cone': {
        out.push(toScreen(shape.x, shape.y));
        for (let i = 0; i <= 16; i++) {
          const a = shape.angle - shape.arc / 2 + (shape.arc * i) / 16;
          out.push(toScreen(shape.x + Math.cos(a) * shape.range * k, shape.y + Math.sin(a) * shape.range * k));
        }
        break;
      }
      case 'line': {
        const dx = Math.cos(shape.angle);
        const dy = Math.sin(shape.angle);
        const nx = -dy * shape.width / 2;
        const ny = dx * shape.width / 2;
        const L = shape.length * k;
        out.push(toScreen(shape.x + nx, shape.y + ny), toScreen(shape.x + dx * L + nx, shape.y + dy * L + ny), toScreen(shape.x + dx * L - nx, shape.y + dy * L - ny), toScreen(shape.x - nx, shape.y - ny));
        break;
      }
      case 'ring':
        break;
    }
    return out;
  }

  private draw(shape: Shape, p: number, color: number, flash: number): void {
    const g = this.g;
    if (shape.kind === 'ring') {
      const seg = 48;
      g.fillStyle(color, 0.18 + p * 0.25 + flash);
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2;
        const a1 = ((i + 1) / seg) * Math.PI * 2;
        const q = [
          toScreen(shape.x + Math.cos(a0) * shape.r2, shape.y + Math.sin(a0) * shape.r2),
          toScreen(shape.x + Math.cos(a1) * shape.r2, shape.y + Math.sin(a1) * shape.r2),
          toScreen(shape.x + Math.cos(a1) * shape.r1, shape.y + Math.sin(a1) * shape.r1),
          toScreen(shape.x + Math.cos(a0) * shape.r1, shape.y + Math.sin(a0) * shape.r1),
        ];
        g.fillPoints(q, true);
      }
      return;
    }
    const outer = this.pts(shape, 1);
    g.fillStyle(color, 0.12 + flash);
    g.fillPoints(outer, true);
    g.lineStyle(2, color, 0.85);
    g.strokePoints(outer, true, true);
    const inner = this.pts(shape, Math.max(0.02, p));
    g.fillStyle(color, 0.22 + p * 0.2 + flash);
    g.fillPoints(inner, true);
  }

  destroy(): void {
    this.g.destroy();
  }
}
