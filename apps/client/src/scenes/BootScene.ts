import { validateGameData } from '@tmvd/shared';
import Phaser from 'phaser';
import { TextureFactory } from '../art/TextureFactory';
import { CLASS_ART } from '../art/classArt';
import { CLASS_MOTION } from '../art/classMotion';
import { TRIBULATION_ART } from '../art/tribulation';
import { TANG_TIEN_WATERFALL } from '../art/tangTien';

/** Generates procedural textures, validates content in dev, then shows the title. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    for (const { texture, atlas } of Object.values(CLASS_ART)) this.load.image(texture, atlas);
    for (const { key, url, atlas } of Object.values(CLASS_MOTION)) this.load.atlas(key, url, atlas);
    for (const { key, url } of Object.values(TRIBULATION_ART)) this.load.image(key, url);
    this.load.image(TANG_TIEN_WATERFALL.key, TANG_TIEN_WATERFALL.url);
  }

  create(): void {
    const t = this.add.text(this.scale.width / 2, this.scale.height / 2, 'Thiên Thư đang mở…', {
      fontFamily: "'Noto Serif', serif", fontSize: '20px', color: '#c9a45c',
    }).setOrigin(0.5);
    // Let the loading text paint before the (synchronous) texture generation.
    this.time.delayedCall(30, () => {
      const tex = new TextureFactory(this);
      tex.generateStatic();
      for (const k of ['pine', 'willow', 'bamboo', 'house', 'houseTile', 'rock', 'bush'] as const) tex.prop(k, 0);
      if (import.meta.env.DEV) {
        const errors = validateGameData();
        if (errors.length) console.warn('[content] problems found:\n' + errors.join('\n'));
      }
      t.destroy();
      this.scene.start('Title');
    });
  }
}
