import Phaser from 'phaser';
import { ART_SCALE } from '../../art/TextureFactory';
import { depthOf, toScreen } from '../../core/iso';
import { GROUND_FX_DEPTH } from '../map/ZoneRenderer';
import type { WorldScene } from '../WorldScene';

/** Anything placed in the world: position in tile space, a display container, depth sorting. */
export abstract class Entity {
  private static nextUid = 1;
  readonly uid = Entity.nextUid++;
  x: number;
  y: number;
  z = 0;
  alive = true;
  depthBias = 0;
  readonly view: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Image | null = null;

  constructor(readonly world: WorldScene, x: number, y: number, public radius: number, shadowSize = 0) {
    this.x = x;
    this.y = y;
    this.view = world.add.container(0, 0);
    if (shadowSize > 0) {
      this.shadow = world.add.image(0, 0, 'fx_shadow').setScale(ART_SCALE * shadowSize).setDepth(GROUND_FX_DEPTH + 5).setAlpha(0.85);
    }
  }

  sync(): void {
    const s = toScreen(this.x, this.y, this.z);
    this.view.setPosition(s.x, s.y);
    this.view.setDepth(depthOf(this.x, this.y) + this.depthBias);
    if (this.shadow) {
      const g = toScreen(this.x, this.y);
      this.shadow.setPosition(g.x, g.y);
      this.shadow.setAlpha(Math.max(0.25, 0.85 - this.z * 0.12));
    }
  }

  dist(o: { x: number; y: number }): number {
    return Math.hypot(o.x - this.x, o.y - this.y);
  }

  update(_dt: number): void {
    /* override */
  }

  destroy(): void {
    this.alive = false;
    this.view.destroy();
    this.shadow?.destroy();
  }
}
