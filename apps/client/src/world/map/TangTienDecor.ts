import { TANG_TIEN_CHAMBERS } from '@tmvd/shared';
import Phaser from 'phaser';
import { seeded } from '../../art/canvas';
import { ART_SCALE, type TextureFactory } from '../../art/TextureFactory';
import { TANG_TIEN_WATERFALL } from '../../art/tangTien';
import { ellipseRadii, toScreen } from '../../core/iso';

const AXIS = 20;

function ring(g: Phaser.GameObjects.Graphics, y: number, r: number, color: number, opacity: number, width = 1): void {
  const center = toScreen(AXIS, y);
  const { rx, ry } = ellipseRadii(r);
  g.lineStyle(width, color, opacity).strokeEllipse(center.x, center.y, rx * 2, ry * 2, 72);
}

function star(g: Phaser.GameObjects.Graphics, y: number, r: number, vertices: number, color: number): void {
  const points = Array.from({ length: vertices * 2 }, (_, i) => {
    const a = i * Math.PI / vertices;
    const d = i % 2 === 0 ? r : r * 0.44;
    return toScreen(AXIS + Math.cos(a) * d, y + Math.sin(a) * d);
  });
  g.lineStyle(1.4, color, 0.6).strokePoints(points, true);
}

function labyrinth(g: Phaser.GameObjects.Graphics, y: number, r: number, color: number): void {
  for (const f of [0.66, 0.8, 1]) {
    const n = r * f;
    const points = [toScreen(AXIS - n, y - n), toScreen(AXIS + n, y - n),
      toScreen(AXIS + n, y + n), toScreen(AXIS - n, y + n)];
    g.lineStyle(f === 1 ? 1.9 : 1, color, f === 1 ? 0.62 : 0.42).strokePoints(points, true);
  }
  g.strokePoints([toScreen(AXIS + r * 0.42, y + r * 0.46), toScreen(AXIS - r * 0.43, y + r * 0.46),
    toScreen(AXIS - r * 0.43, y - r * 0.42), toScreen(AXIS + r * 0.25, y - r * 0.42), toScreen(AXIS + r * 0.25, y + r * 0.2)]);
}

function carvedSeal(g: Phaser.GameObjects.Graphics, chamber: (typeof TANG_TIEN_CHAMBERS)[number], index: number): void {
  const { y, radius, color } = chamber;
  if (index === 1) {
    labyrinth(g, y, radius * 0.82, color);
    return;
  }
  const center = toScreen(AXIS, y);
  const { rx, ry } = ellipseRadii(radius);
  g.fillStyle(color, index >= 4 ? 0.065 : 0.045).fillEllipse(center.x, center.y, rx * 2, ry * 2, 62);
  ring(g, y, radius, color, 0.65, 1.8);
  ring(g, y, radius * 0.88, color, 0.42);
  ring(g, y, radius * 0.7, color, 0.35);
  for (let i = 0; i < 40; i++) {
    const angle = i * Math.PI / 20;
    const a = toScreen(AXIS + Math.cos(angle) * radius * 0.9, y + Math.sin(angle) * radius * 0.9);
    const b = toScreen(AXIS + Math.cos(angle) * radius * 0.97, y + Math.sin(angle) * radius * 0.97);
    g.lineStyle(i % 5 === 0 ? 2 : 1, color, 0.5).lineBetween(a.x, a.y, b.x, b.y);
  }
  if (index === 0) labyrinth(g, y, radius * 0.47, color);
  else if (index === 2) {
    const { rx: rX, ry: rY } = ellipseRadii(radius * 0.46);
    g.fillStyle(0x1e2747, 0.42).fillEllipse(center.x, center.y, rX * 2, rY * 2, 54);
    const lightHalf = Array.from({ length: 33 }, (_, i) => {
      const a = Math.PI * i / 32;
      return { x: center.x + Math.cos(a) * rX, y: center.y - Math.sin(a) * rY };
    });
    g.fillStyle(color, 0.45).fillPoints(lightHalf, true);
    g.fillEllipse(center.x + rX / 2, center.y, rX, rY, 32);
    g.fillStyle(0x25304f, 1).fillEllipse(center.x - rX / 2, center.y, rX, rY, 32);
    g.fillStyle(color, 0.75).fillEllipse(center.x - rX / 2, center.y, rX * 0.21, rY * 0.21);
    g.fillStyle(0x25304f, 1).fillEllipse(center.x + rX / 2, center.y, rX * 0.21, rY * 0.21);
  } else {
    star(g, y, radius * 0.64, index === 3 ? 4 : index === 4 ? 8 : 6, color);
    ring(g, y, radius * 0.26, color, 0.73, 1.4);
  }
}

export function addTangTienDecor(
  scene: Phaser.Scene,
  tex: TextureFactory,
  ground: number,
  groundFx: number,
): Phaser.GameObjects.GameObject[] {
  const objects: Phaser.GameObjects.GameObject[] = [];
  const rnd = seeded(43187);
  const seal = scene.add.graphics().setName('Táng Tiên · địa văn').setDepth(groundFx - 45);
  objects.push(seal);
  TANG_TIEN_CHAMBERS.forEach((room, i) => {
    carvedSeal(seal, room, i);
    const center = toScreen(AXIS, room.y);
    const vapor = scene.add.image(center.x, center.y + 55, 'fx_glow')
      .setTint(i === 4 ? 0x782439 : 0x2d467e).setDisplaySize(920, 560)
      .setAlpha(0.44).setDepth(ground - 6);
    objects.push(vapor);
    if (i >= 4) {
      const light = scene.add.image(center.x, center.y, 'fx_glow').setTint(room.color)
        .setDisplaySize(460, 214).setDepth(groundFx - 46).setAlpha(0.08)
        .setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({ targets: light, alpha: 0.18, duration: 2100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      objects.push(light);
    }
    for (const side of [-1, 1]) {
      for (let n = 0; n < 5; n++) {
        const x = AXIS + side * (10.8 + rnd() * 5 + (i === 0 ? -2 : 0));
        const y = room.y + (n - 2) * 2.8 + rnd();
        const pos = toScreen(x, y);
        const art = tex.prop(n % 3 === 0 ? 'stalagmite' : 'boulder', n % 3);
        const rock = scene.add.image(pos.x, pos.y + 30, art.key).setOrigin(art.ox, art.oy)
          .setScale(ART_SCALE * (1.4 + rnd() * 1.55)).setTint(0x69739d).setAlpha(0.6)
          .setDepth(ground - 4 + (x + y) * 0.01);
        objects.push(rock);
      }
    }
  });

  if (scene.textures.exists(TANG_TIEN_WATERFALL.key)) {
    const placements = [[10.6, 94.2, 0.63], [10.8, 99.9, 0.58], [29.4, 93.7, 0.7], [29.4, 98.4, 0.6]] as const;
    for (const [x, y, scale] of placements) {
      const p = toScreen(x, y);
      const waterfall = scene.add.image(p.x, p.y - 24, TANG_TIEN_WATERFALL.key)
        .setName('Táng Tiên · thác lam').setOrigin(0.5, 0.1).setScale(scale).setDepth(ground - 0.5);
      waterfall.setFlipX(x > AXIS);
      const sprayX = p.x + (x < AXIS ? 1 : -1) * waterfall.displayWidth * 0.11;
      const spray = scene.add.image(sprayX, p.y + waterfall.displayHeight * 0.71, 'fx_cloud')
        .setDisplaySize(120, 48).setDepth(ground - 0.45).setTint(0x79cef2).setAlpha(0.24);
      scene.tweens.add({ targets: spray, alpha: 0.42, x: sprayX + 13, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      objects.push(waterfall, spray);
    }
  }
  return objects;
}
