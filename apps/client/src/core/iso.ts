import { HALF_H, HALF_W, Z_PX } from '../config';

/**
 * Isometric (2:1 dimetric) projection. All gameplay runs in world tile coordinates on the
 * ground plane; only rendering converts to screen pixels.
 */
export function toScreen(x: number, y: number, z = 0): { x: number; y: number } {
  return { x: (x - y) * HALF_W, y: (x + y) * HALF_H - z * Z_PX };
}

export function toWorld(sx: number, sy: number): { x: number; y: number } {
  return { x: (sx / HALF_W + sy / HALF_H) / 2, y: (sy / HALF_H - sx / HALF_W) / 2 };
}

/** Painter's order: larger x+y is closer to the viewer. */
export function depthOf(x: number, y: number): number {
  return (x + y) * 10;
}

/** A world-space circle of radius r projects to an axis-aligned ellipse with these radii. */
export function ellipseRadii(r: number): { rx: number; ry: number } {
  return { rx: r * HALF_W * Math.SQRT2, ry: r * HALF_H * Math.SQRT2 };
}

/** Converts a screen-space direction (e.g. WASD) into a normalized world direction. */
export function screenDirToWorld(dx: number, dy: number): { x: number; y: number } {
  const wx = (dx / HALF_W + dy / HALF_H) / 2;
  const wy = (dy / HALF_H - dx / HALF_W) / 2;
  const len = Math.hypot(wx, wy);
  return len > 0 ? { x: wx / len, y: wy / len } : { x: 0, y: 0 };
}

/** Whether a world direction points "down" the screen (towards the viewer). */
export function facesViewer(dx: number, dy: number): boolean {
  return dx + dy >= -0.0001;
}

/** Screen-space horizontal sign of a world direction (for sprite flipping). */
export function screenSide(dx: number, dy: number): number {
  return Math.sign(dx - dy) || 1;
}
