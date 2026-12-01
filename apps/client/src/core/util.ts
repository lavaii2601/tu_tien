export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const rand = (min: number, max: number): number => min + Math.random() * (max - min);
export const randInt = (min: number, max: number): number => Math.floor(min + Math.random() * (max - min + 1));
export const chance = (p: number): boolean => Math.random() < p;
export const dist = (ax: number, ay: number, bx: number, by: number): number => Math.hypot(bx - ax, by - ay);

export function angleOf(dx: number, dy: number): number {
  return Math.atan2(dy, dx);
}

/** Smallest signed difference between two angles (radians). */
export function angleDiff(a: number, b: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function normalize(x: number, y: number): { x: number; y: number } {
  const l = Math.hypot(x, y);
  return l > 1e-6 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
}

export function hexToInt(hex: string): number {
  return parseInt(hex.replace('#', '').slice(0, 6), 16);
}

export function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h} giờ ${m} phút` : `${m} phút`;
}

/** `{name}` and `{{nam|nữ}}` substitution for dialogue text. */
export function fillText(text: string, name: string, gender: 'nam' | 'nu'): string {
  return text
    .replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, (_m, a: string, b: string) => (gender === 'nam' ? a : b))
    .replace(/\{name\}/g, name);
}

export function pointInRect(px: number, py: number, x: number, y: number, w: number, h: number): boolean {
  return px >= x && py >= y && px < x + w && py < y + h;
}
