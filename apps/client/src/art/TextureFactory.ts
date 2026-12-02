import type { ClassAppearanceId, DollData, HumanoidLook, MonsterVisual, PropKind } from '@tmvd/shared';
import Phaser from 'phaser';
import { ART_RES } from '../config';
import { CFH, CFW, CREATURE_FRAMES, C_FOOT, drawCreatureSheet } from './creatures';
import { FX_TEXTURES, drawFxTexture } from './fx';
import { FOOT_Y, HFH, HFW, HUMANOID_FRAMES, drawHumanoidSheet, lookHash } from './humanoid';
import { drawProp, propTextureKey } from './props';
import { CLASS_ART, CLASS_FRAME, CLASS_POSES } from './classArt';
import { dollKey, dollReady, dollSheet } from './maTuDoll';
import { VARIANTS, drawGroundTile } from './tiles';

export interface SpriteInfo {
  key: string;
  /** Origin so the ground contact point sits on the entity position. */
  originX: number;
  originY: number;
  kind: 'humanoid' | 'creature' | 'player-art';
}

/** Shared across scenes: textures live in the global Phaser texture manager. */
const propAnchors = new Map<string, { ox: number; oy: number }>();
const groundCache = new Map<string, HTMLCanvasElement | null>();

export class TextureFactory {
  private readonly groundCache = groundCache;
  private readonly propAnchors = propAnchors;

  constructor(private readonly scene: Phaser.Scene) {}

  private get textures(): Phaser.Textures.TextureManager {
    return this.scene.textures;
  }

  generateStatic(): void {
    for (const t of FX_TEXTURES) {
      if (!this.textures.exists(t.key)) this.textures.addCanvas(t.key, drawFxTexture(t));
    }
  }

  groundTile(ground: number, variant: number): HTMLCanvasElement | null {
    const k = `${ground}:${variant % VARIANTS}`;
    if (!this.groundCache.has(k)) this.groundCache.set(k, drawGroundTile(ground, variant % VARIANTS));
    return this.groundCache.get(k) ?? null;
  }

  /** Ensures a prop texture exists; returns key + origin. */
  prop(kind: PropKind, variant = 0): { key: string; ox: number; oy: number } {
    const key = propTextureKey(kind, variant);
    let a = this.propAnchors.get(key);
    if (!a || !this.textures.exists(key)) {
      const d = drawProp(kind, variant % 3);
      this.textures.addCanvas(key, d.canvas);
      a = { ox: d.ax / d.w, oy: d.ay / d.h };
      this.propAnchors.set(key, a);
    }
    return { key, ...a };
  }

  humanoid(look: HumanoidLook): SpriteInfo {
    const key = `hum_${lookHash(look)}`;
    if (!this.textures.exists(key)) {
      const { canvas } = drawHumanoidSheet(look);
      const tex = this.textures.addCanvas(key, canvas);
      if (tex) {
        (['f', 'b'] as const).forEach((facing, row) => {
          HUMANOID_FRAMES.forEach((fr, col) => {
            tex.add(`${facing}_${fr.name}`, 0, col * HFW * ART_RES, row * HFH * ART_RES, HFW * ART_RES, HFH * ART_RES);
          });
        });
      }
      const anims = this.scene.anims;
      for (const facing of ['f', 'b'] as const) {
        anims.create({ key: `${key}:${facing}_idle`, frames: [0, 1].map((i) => ({ key, frame: `${facing}_idle${i}` })), frameRate: 2.2, repeat: -1 });
        anims.create({ key: `${key}:${facing}_walk`, frames: [0, 1, 2, 3, 4, 5].map((i) => ({ key, frame: `${facing}_walk${i}` })), frameRate: 10, repeat: -1 });
      }
    }
    return { key, originX: 0.5, originY: FOOT_Y / HFH, kind: 'humanoid' };
  }

  classSprite(id: ClassAppearanceId): SpriteInfo | null {
    const key = CLASS_ART[id].texture;
    if (!this.textures.exists(key)) return null;
    const texture = this.textures.get(key);
    const { width, height, footY, columns } = CLASS_FRAME;
    if (!texture.has('f_idle0')) {
      CLASS_POSES.forEach((pose, i) => {
        texture.add(pose, 0, i % columns * width, Math.floor(i / columns) * height, width, height);
      });
    }
    return { key, originX: 0.5, originY: footY / height, kind: 'player-art' };
  }

  /** Ma Tu paper doll in the class-art frame format (front/back images under every pose name). */
  dollSprite(d: DollData): SpriteInfo | null {
    if (!dollReady()) return null;
    const key = dollKey(d);
    if (!this.textures.exists(key)) {
      const { canvas, frames } = dollSheet(d);
      const tex = this.textures.addCanvas(key, canvas);
      if (tex) for (const [pose, cell] of Object.entries(frames)) tex.add(pose, 0, cell * CLASS_FRAME.width, 0, CLASS_FRAME.width, CLASS_FRAME.height);
    }
    return { key, originX: 0.5, originY: CLASS_FRAME.footY / CLASS_FRAME.height, kind: 'player-art' };
  }

  creature(v: MonsterVisual): SpriteInfo {
    const key = `cre_${lookHash(v as unknown as HumanoidLook)}`;
    if (!this.textures.exists(key)) {
      const tex = this.textures.addCanvas(key, drawCreatureSheet(v));
      if (tex) CREATURE_FRAMES.forEach((f, i) => tex.add(f, 0, i * CFW * ART_RES, 0, CFW * ART_RES, CFH * ART_RES));
      const anims = this.scene.anims;
      anims.create({ key: `${key}:idle`, frames: [{ key, frame: 'idle0' }, { key, frame: 'idle1' }], frameRate: 2.5, repeat: -1 });
      anims.create({ key: `${key}:walk`, frames: ['walk0', 'walk1', 'walk2', 'walk3'].map((f) => ({ key, frame: f })), frameRate: 9, repeat: -1 });
    }
    return { key, originX: 0.5, originY: C_FOOT / CFH, kind: 'creature' };
  }

  /** Sprite for any monster/npc visual (humanoid bodies use the humanoid generator). */
  visual(v: MonsterVisual): SpriteInfo {
    if (v.body === 'humanoid' && v.look) return this.humanoid(v.look);
    return this.creature(v);
  }

  /** Bakes an arbitrary canvas as a texture (used for ground chunks). */
  addCanvas(key: string, canvas: HTMLCanvasElement): void {
    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, canvas);
  }

  remove(key: string): void {
    if (this.textures.exists(key)) this.textures.remove(key);
  }
}

/** Display scale for textures drawn at ART_RES. */
export const ART_SCALE = 1 / ART_RES;
