import { GROUND, OCCLUDING_PROPS, hashString, type PropKind, type ZoneData } from '@tmvd/shared';
import Phaser from 'phaser';
import { makeCanvas, seeded } from '../../art/canvas';
import { ART_SCALE, type TextureFactory } from '../../art/TextureFactory';
import { OUTSIDE, TILE_CH, TILE_CW, decal, drawBank, drawCliff, groundPriority, isVoid } from '../../art/tiles';
import { TRIBULATION_ART } from '../../art/tribulation';
import { drawTangTienCliff, TANG_TIEN_CLIFF_DEPTH, tangTienTile } from '../../art/tangTien';
import { HALF_H, HALF_W } from '../../config';
import { depthOf, toScreen } from '../../core/iso';
import { TribulationStage } from './TribulationStage';
import { addTangTienDecor } from './TangTienDecor';

const CELL = 512;
const CLIFF = 46;
export const GROUND_DEPTH = -1_000_000;
export const GROUND_FX_DEPTH = -600_000;

export interface LightSource {
  x: number;
  y: number;
  z: number;
  color: number;
  radius: number;
}

interface PropView {
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
  occluding: boolean;
}

const LIGHTS: Partial<Record<PropKind, { color: number; radius: number; z: number }>> = {
  lantern: { color: 0xffb060, radius: 90, z: 1 },
  lanternPole: { color: 0xff8a50, radius: 110, z: 1.9 },
  campfire: { color: 0xff8a3a, radius: 150, z: 0.3 },
  brazier: { color: 0x5ad0ff, radius: 130, z: 1 },
  houseTile: { color: 0xffa050, radius: 70, z: 0.9 },
  shop: { color: 0xff9050, radius: 100, z: 1.2 },
  inn: { color: 0xffa050, radius: 120, z: 1.2 },
  tower: { color: 0xfff0c0, radius: 140, z: 6 },
  crystal: { color: 0x7fe6ff, radius: 80, z: 0.6 },
  mushroom: { color: 0xc08aff, radius: 50, z: 0.2 },
  bloodPillar: { color: 0xff3a4a, radius: 120, z: 1.5 },
  swordStatue: { color: 0x9fd7ff, radius: 120, z: 2.5 },
  incense: { color: 0xffa040, radius: 60, z: 0.9 },
  altar: { color: 0xffb060, radius: 70, z: 0.6 },
  stall: { color: 0xffb060, radius: 70, z: 1 },
};

/** Bakes the ground into large image cells and places prop sprites with depth sorting. */
export class ZoneRenderer {
  private readonly ground: Phaser.GameObjects.Image[] = [];
  private readonly groundKeys: string[] = [];
  private readonly props: PropView[] = [];
  private readonly decor: Phaser.GameObjects.GameObject[] = [];
  private readonly tribulation: TribulationStage | null;
  readonly lights: LightSource[] = [];
  private occlusionTimer = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly tex: TextureFactory, private readonly zone: ZoneData) {
    this.tribulation = zone.id === 'doKiep' && scene.textures.exists(TRIBULATION_ART.platform.key)
      ? new TribulationStage(scene, tex, zone, GROUND_DEPTH, GROUND_FX_DEPTH)
      : null;
    if (!this.tribulation) this.bakeGround();
    this.placeProps();
    this.addAmbientDecor();
    if (zone.id === 'tangTien') this.decor.push(...addTangTienDecor(scene, tex, GROUND_DEPTH, GROUND_FX_DEPTH));
  }

  private bakeGround(): void {
    const z = this.zone;
    const W = z.width;
    const H = z.height;
    const cavern = z.id === 'tangTien';
    const cliffDepth = cavern ? TANG_TIEN_CLIFF_DEPTH : CLIFF;
    const minX = -H * HALF_W - TILE_CW;
    const maxX = W * HALF_W + TILE_CW;
    const minY = -TILE_CH;
    const maxY = (W + H) * HALF_H + TILE_CH + cliffDepth;
    const cols = Math.ceil((maxX - minX) / CELL);
    const rows = Math.ceil((maxY - minY) / CELL);
    const buckets: number[][] = Array.from({ length: cols * rows }, () => []);
    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        const g = z.ground[ty * W + tx]!;
        if (g === GROUND.abyss) continue;
        const sx = (tx - ty) * HALF_W;
        const sy = (tx + ty + 1) * HALF_H;
        const c0 = Math.floor((sx - TILE_CW / 2 - minX) / CELL);
        const c1 = Math.floor((sx + TILE_CW / 2 - minX) / CELL);
        const r0 = Math.floor((sy - TILE_CH / 2 - minY) / CELL);
        const r1 = Math.floor((sy + TILE_CH / 2 + cliffDepth - minY) / CELL);
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (r >= 0 && c >= 0 && r < rows && c < cols) buckets[r * cols + c]!.push(ty * W + tx);
      }
    }
    const order = (i: number) => groundPriority(z.ground[i]!) * 100000 + (i % W) + Math.floor(i / W);
    const zoneSeed = hashString(z.id);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const list = buckets[r * cols + c]!;
        if (!list.length) continue;
        list.sort((a, b) => order(a) - order(b));
        const ox = minX + c * CELL;
        const oy = minY + r * CELL;
        const { c: canvas, g } = makeCanvas(CELL, CELL, 1);
        g.translate(-ox, -oy);
        if (cavern) {
          // Bake the drop before painting walkable tiles, including on the far
          // sides of neighboring chambers.
          const caveOrder = (i: number) => i % W + Math.floor(i / W);
          const edges = [...list].sort((a, b) => caveOrder(a) - caveOrder(b));
          for (const i of edges) {
            const tx = i % W;
            const ty = Math.floor(i / W);
            const sx = (tx - ty) * HALF_W;
            const sy = (tx + ty + 1) * HALF_H;
            const variation = seeded(i * 278371 + zoneSeed);
            if (tx + 1 < W && isVoid(z.ground[i + 1]!)) drawTangTienCliff(g, sx, sy, 1, variation);
            if (ty + 1 < H && isVoid(z.ground[i + W]!)) drawTangTienCliff(g, sx, sy, -1, variation);
          }
        }
        for (const i of list) {
          const tx = i % W;
          const ty = Math.floor(i / W);
          const gr = z.ground[i]!;
          const tile = cavern ? tangTienTile(gr, (tx * 23 + ty * 17 + zoneSeed) % 8)
            : this.tex.groundTile(gr, (tx * 7 + ty * 13 + zoneSeed) % 4);
          if (!tile) continue;
          const sx = (tx - ty) * HALF_W;
          const sy = (tx + ty + 1) * HALF_H;
          g.drawImage(tile, sx - TILE_CW / 2, sy - TILE_CH / 2);
        }
        // decals, cliffs and banks on top
        for (const i of list) {
          const tx = i % W;
          const ty = Math.floor(i / W);
          const gr = z.ground[i]!;
          if (isVoid(gr) || gr === GROUND.water) continue;
          const sx = (tx - ty) * HALF_W;
          const sy = (tx + ty + 1) * HALF_H;
          const rnd = seeded(i * 2654435761 + zoneSeed);
          if ((gr === GROUND.grass || gr === GROUND.grassDark || gr === GROUND.dirt) && rnd() < 0.18) decal(g, sx + (rnd() - 0.5) * 30, sy + (rnd() - 0.5) * 10, gr === GROUND.dirt ? 0 : 1, rnd);
          const right = tx + 1 < W ? z.ground[i + 1]! : OUTSIDE;
          const left = ty + 1 < H ? z.ground[i + W]! : OUTSIDE;
          if (!cavern && isVoid(right)) drawCliff(g, sx, sy, 'right', cliffDepth);
          if (!cavern && isVoid(left)) drawCliff(g, sx, sy, 'left', cliffDepth);
          if (gr !== GROUND.shallow && gr !== GROUND.wood && right === GROUND.water) drawBank(g, sx, sy, 'right');
          if (gr !== GROUND.shallow && gr !== GROUND.wood && left === GROUND.water) drawBank(g, sx, sy, 'left');
        }
        const key = `ground_${z.id}_${c}_${r}`;
        this.tex.addCanvas(key, canvas);
        this.groundKeys.push(key);
        const img = this.scene.add.image(ox, oy, key).setOrigin(0, 0).setDepth(GROUND_DEPTH);
        this.ground.push(img);
      }
    }
  }

  private placeProps(): void {
    for (const p of this.zone.props) {
      const s = toScreen(p.x, p.y);
      const stormPillar = this.tribulation && p.kind === 'ruinPillar' && this.scene.textures.exists(TRIBULATION_ART.pillar.key);
      let img: Phaser.GameObjects.Image;
      if (stormPillar) {
        const height = 159 * (p.scale ?? 1);
        img = this.scene.add.image(s.x, s.y, TRIBULATION_ART.pillar.key).setOrigin(0.5, 0.99);
        img.setScale(height / img.height);
        this.tribulation?.addPillarLight(p.x, p.y, height * 0.77);
      } else {
        const variant = this.zone.id === 'tangTien' && p.kind === 'arch' ? 2 : (p.variant ?? 0);
        const t = this.tex.prop(p.kind, variant);
        img = this.scene.add.image(s.x, s.y, t.key).setOrigin(t.ox, t.oy).setScale(ART_SCALE * (p.scale ?? 1));
      }
      if (p.flip && p.kind !== 'gate' && p.kind !== 'arch') img.setFlipX(true);
      img.setDepth(depthOf(p.x, p.y));
      this.props.push({ img, x: p.x, y: p.y, occluding: OCCLUDING_PROPS.has(p.kind) });
      const l = LIGHTS[p.kind];
      if (l) {
        const color = p.kind === 'brazier' && p.variant === 1 ? 0xffa059 : l.color;
        this.lights.push({ x: p.x, y: p.y, z: l.z, color, radius: l.radius * (p.scale ?? 1) });
      }
    }
  }

  setTribulationCharge(amount: number, color?: number): void {
    this.tribulation?.setCharge(amount, color);
  }

  private addAmbientDecor(): void {
    const z = this.zone;
    const rnd = seeded(hashString(z.id) + 99);
    // drifting clouds over the cloud sea
    const cloudTiles: number[] = [];
    const waterTiles: number[] = [];
    for (let i = 0; i < z.ground.length; i++) {
      if (z.ground[i] === GROUND.cloud) cloudTiles.push(i);
      else if (z.ground[i] === GROUND.water) waterTiles.push(i);
    }
    for (let k = 0; k < Math.min(26, Math.floor(cloudTiles.length / 40)); k++) {
      const i = cloudTiles[Math.floor(rnd() * cloudTiles.length)]!;
      const s = toScreen((i % z.width) + 0.5, Math.floor(i / z.width) + 0.5);
      const img = this.scene.add.image(s.x, s.y + 10, 'fx_cloud').setScale(ART_SCALE * (1.2 + rnd() * 1.4)).setAlpha(0.55 + rnd() * 0.3).setDepth(GROUND_FX_DEPTH - 10);
      this.scene.tweens.add({ targets: img, x: s.x + 60 + rnd() * 80, duration: 14000 + rnd() * 12000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.decor.push(img);
    }
    for (let k = 0; k < Math.min(50, Math.floor(waterTiles.length / 6)); k++) {
      const i = waterTiles[Math.floor(rnd() * waterTiles.length)]!;
      const s = toScreen((i % z.width) + rnd(), Math.floor(i / z.width) + rnd());
      const img = this.scene.add.image(s.x, s.y, 'fx_spark').setScale(ART_SCALE * (0.3 + rnd() * 0.3)).setAlpha(0).setTint(0xcfefff).setDepth(GROUND_FX_DEPTH);
      img.setBlendMode(Phaser.BlendModes.ADD);
      this.scene.tweens.add({ targets: img, alpha: 0.8, duration: 700 + rnd() * 600, yoyo: true, repeat: -1, delay: rnd() * 4000, repeatDelay: 1500 + rnd() * 3000 });
      this.decor.push(img);
    }
  }

  /** Fades trees/buildings in front of the player so the character stays visible. */
  updateOcclusion(dt: number, px: number, py: number): void {
    this.occlusionTimer -= dt;
    const ps = toScreen(px, py);
    const recompute = this.occlusionTimer <= 0;
    if (recompute) this.occlusionTimer = 0.1;
    for (const p of this.props) {
      if (!p.occluding) continue;
      let target = 1;
      const dx = p.x - px;
      const dy = p.y - py;
      const im = p.img;
      if (dx + dy > 0 && Math.abs(dx) < 7 && Math.abs(dy) < 7) {
        const w = im.displayWidth;
        const h = im.displayHeight;
        const left = im.x - w * im.originX;
        const top = im.y - h * im.originY;
        if (ps.x > left + w * 0.1 && ps.x < left + w * 0.9 && ps.y - 30 > top && ps.y - 30 < im.y) target = 0.42;
      }
      const a = im.alpha;
      if (Math.abs(a - target) > 0.01) im.setAlpha(a + (target - a) * Math.min(1, dt * 10));
    }
    void recompute;
  }

  destroy(): void {
    this.tribulation?.destroy();
    for (const i of this.ground) i.destroy();
    for (const p of this.props) p.img.destroy();
    for (const d of this.decor) {
      this.scene.tweens.killTweensOf(d);
      d.destroy();
    }
    for (const k of this.groundKeys) this.tex.remove(k);
  }
}
