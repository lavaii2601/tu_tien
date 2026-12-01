import type Phaser from 'phaser';
import atlas from './assets/swordsman-motion.webp';

export const SWORDSMAN_MOTION = { key: 'player-swordsman-motion', url: atlas };

// Atlas packed from the two supplied sprite sheets. The foot anchor is at
// (96, 180), the same normalized origin as the original class poses.
const WIDTH = 192;
const HEIGHT = 210;
const ROWS = {
  'walk-front': 8,
  'walk-back': 8,
  'walk-side': 8,
  'quick-side': 8,
  'idle-front': 6,
  light: 8,
  heavy: 8,
  cast: 8,
  recover: 8,
} as const;
export type SwordsmanMotionRow = keyof typeof ROWS;

export function swordMotionKey(row: SwordsmanMotionRow, index: number): string {
  return `${row}:${index}`;
}

export function swordMotionFrame(row: SwordsmanMotionRow, progress: number): number {
  return Math.max(0, Math.min(ROWS[row] - 1, Math.floor(progress * ROWS[row])));
}

export function registerSwordsmanMotion(textures: Phaser.Textures.TextureManager): void {
  if (!textures.exists(SWORDSMAN_MOTION.key)) return;
  const sheet = textures.get(SWORDSMAN_MOTION.key);
  if (sheet.has(swordMotionKey('idle-front', 0))) return;
  const rows = Object.keys(ROWS) as SwordsmanMotionRow[];
  rows.forEach((row, y) => {
    for (let x = 0; x < ROWS[row]; x++) {
      sheet.add(swordMotionKey(row, x), 0, x * WIDTH, y * HEIGHT, WIDTH, HEIGHT);
    }
  });
}
