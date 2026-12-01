import { GROUND } from '@tmvd/shared';
import { HALF_H, HALF_W } from '../config';
import { alpha, line, linear, makeCanvas, poly, seeded, shade, type Ctx } from './canvas';
import { TILE_CH, TILE_CW } from './tiles';
import waterfall from './assets/tang-tien-waterfall.webp';

export const TANG_TIEN_WATERFALL = { key: 'tang-tien-waterfall', url: waterfall };
const tiles = new Map<number, HTMLCanvasElement>();

export function tangTienTile(ground: number, variant: number): HTMLCanvasElement {
  const key = ground * 16 + variant;
  const cached = tiles.get(key);
  if (cached) return cached;
  const { c, g } = makeCanvas(TILE_CW, TILE_CH, 1);
  const rnd = seeded(key + 172);
  const project = (x: number, y: number): [number, number] =>
    [TILE_CW / 2 + (x - y) * HALF_W, TILE_CH / 2 + (x + y - 1) * HALF_H];
  const color = ground === GROUND.bloodStone ? '#544053' : ground === GROUND.moss ? '#454e55'
    : ground === GROUND.plaza ? '#61698b' : ground === GROUND.rock ? '#3e4763' : '#505976';
  poly(g, [project(-0.012, -0.012), project(1.012, -0.012), project(1.012, 1.012), project(-0.012, 1.012)], shade(color, -0.39));

  // Individual chipped slate stones sit inside each walkable tile.
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const x = col / 2;
      const y = row / 2;
      const a = project(x + 0.035, y + 0.026);
      const b = project(x + 0.482, y + 0.034);
      const d = project(x + 0.027, y + 0.48);
      const tone = (rnd() - 0.5) * 0.19;
      poly(g, [a, b, project(x + 0.48, y + 0.43), project(x + 0.43, y + 0.48), d],
        linear(g, 0, a[1], 0, a[1] + HALF_H, [[0, shade(color, tone + 0.055)], [1, shade(color, tone - 0.075)]]));
      line(g, ...a, ...b, alpha('#b9c6ea', 0.25), 0.65);
      line(g, ...a, ...d, alpha('#bdc0dc', 0.15), 0.65);
      const dust = project(x + 0.25, y + 0.19);
      line(g, dust[0], dust[1], dust[0] + 2 + rnd() * 4, dust[1] + 0.75, alpha('#d3d6e9', 0.13), 0.75);
      if (rnd() < 0.4) {
        const crack = ground === GROUND.bloodStone ? '#bf585d' : '#161a33';
        line(g, ...project(x + 0.46, y + 0.18), ...project(x + 0.34, y + 0.25), alpha(crack, 0.62), 0.75);
        line(g, ...project(x + 0.34, y + 0.25), ...project(x + 0.38, y + 0.33), alpha(crack, 0.62), 0.75);
      }
    }
  }
  if (ground === GROUND.moss || rnd() < 0.24) {
    const [mx, my] = project(0.5 + rnd() * 0.12, 0.45 + rnd() * 0.12);
    for (let i = 0; i < 8; i++) {
      const xx = mx + (rnd() - 0.5) * 18;
      const yy = my + (rnd() - 0.5) * 8;
      line(g, xx, yy, xx + 1.4 + rnd() * 2, yy - 1, alpha(i % 2 ? '#93a775' : '#344c3d', 0.5), 1.3);
    }
  }
  tiles.set(key, c);
  return c;
}

export const TANG_TIEN_CLIFF_DEPTH = 128;

/** Faceted stone drops below the edge of the walkable slabs. */
export function drawTangTienCliff(g: Ctx, x: number, y: number, side: -1 | 1, rnd: () => number): void {
  const start = { x, y: y + HALF_H };
  const end = { x: x + HALF_W * side, y };
  const d = 76 + rnd() * 37;
  const at = (t: number, z: number): [number, number] =>
    [start.x + (end.x - start.x) * t, start.y + (end.y - start.y) * t + z];
  const base = side === 1 ? '#37415f' : '#2b3354';
  poly(g, [at(0, 0), at(1, 0), at(1, d - 12), at(0.64, d + 8), at(0.22, d - 5), at(0, d - 18)],
    linear(g, 0, y, 0, y + d + HALF_H, [[0, base], [1, '#101329']]));
  for (let n = 0; n < 4; n++) {
    const a = n / 4;
    const b = (n + 1) / 4;
    const lip = 7 + rnd() * 14;
    const stop = d * (0.58 + rnd() * 0.26);
    poly(g, [at(a, 0), at(b, 0), at(b - 0.03, lip), at(b - 0.11, stop), at(a + 0.05, stop - 13)],
      linear(g, 0, y, 0, y + stop + HALF_H, [[0, shade(base, (rnd() - 0.3) * 0.48)], [1, shade(base, -0.43)]]));
    line(g, ...at(a + 0.07, lip), ...at(a + 0.105, stop * 0.77), alpha('#0b1025', 0.67), 0.8);
  }
  line(g, ...at(0, 0), ...at(1, 0), '#777e9b', 1.7);
  line(g, ...at(0, 3), ...at(1, 3), '#303a51', 2.2);
}
