import Phaser from 'phaser';
import { ART_SCALE } from '../../art/TextureFactory';
import { HALF_W } from '../../config';
import { depthOf, ellipseRadii, toScreen } from '../../core/iso';
import { GROUND_FX_DEPTH } from '../map/ZoneRenderer';

/** Screen angle of a world direction (for rotating sprites). */
export function screenAngle(dx: number, dy: number): number {
  const s = toScreen(dx, dy);
  return Math.atan2(s.y, s.x);
}

/** Visual effects: slashes, bursts, rings, formations, lightning, beams. */
export class Fx {
  private readonly burstEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly sparkEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(private readonly scene: Phaser.Scene) {
    this.burstEmitter = scene.add.particles(0, 0, 'fx_mote', {
      speed: { min: 40, max: 160 },
      lifespan: { min: 300, max: 650 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    }).setDepth(900_000);
    this.sparkEmitter = scene.add.particles(0, 0, 'fx_spark', {
      speed: { min: 60, max: 220 },
      lifespan: { min: 160, max: 320 },
      scale: { start: 0.45, end: 0 },
      rotate: { min: 0, max: 360 },
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    }).setDepth(900_001);
  }

  private depth(x: number, y: number, bias = 6): number {
    return depthOf(x, y) + bias;
  }

  burst(x: number, y: number, z: number, tint: number, count = 12): void {
    const s = toScreen(x, y, z);
    this.burstEmitter.setParticleTint(tint);
    this.burstEmitter.explode(count, s.x, s.y);
  }

  sparks(x: number, y: number, z: number, tint: number, count = 6): void {
    const s = toScreen(x, y, z);
    this.sparkEmitter.setParticleTint(tint);
    this.sparkEmitter.explode(count, s.x, s.y);
  }

  /** Melee arc. range in tiles; angle = world direction angle. */
  slash(x: number, y: number, angle: number, range: number, tint: number, opts: { wide?: boolean; flip?: boolean; z?: number; dur?: number; key?: string } = {}): void {
    const s = toScreen(x, y, opts.z ?? 0.9);
    const key = opts.key ?? (opts.wide ? 'fx_slashWide' : 'fx_slash');
    const img = this.scene.add.image(s.x, s.y, key).setBlendMode(Phaser.BlendModes.ADD).setTint(tint);
    const texW = key === 'fx_slashWide' ? 160 : key === 'fx_claw' ? 96 : 128;
    const px = range * HALF_W * 1.35;
    const sc = (px / (texW * 0.45)) * ART_SCALE;
    img.setScale(sc * 0.75, sc * 0.75 * 0.62).setRotation(screenAngle(Math.cos(angle), Math.sin(angle))).setDepth(this.depth(x, y));
    if (opts.flip) img.setFlipY(true);
    this.scene.tweens.add({ targets: img, scaleX: sc, scaleY: sc * 0.62, alpha: 0, duration: opts.dur ?? 220, ease: 'Cubic.easeOut', onComplete: () => img.destroy() });
  }

  ring(x: number, y: number, r: number, tint: number, dur = 400, z = 0.05, startScale = 0.15): void {
    const s = toScreen(x, y, z);
    const { rx } = ellipseRadii(r);
    const k = (rx / 58) * ART_SCALE;
    const img = this.scene.add.image(s.x, s.y, 'fx_ring').setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setDepth(GROUND_FX_DEPTH + 40);
    img.setScale(k * startScale, k * startScale * 0.5);
    this.scene.tweens.add({ targets: img, scaleX: k, scaleY: k * 0.5, alpha: 0, duration: dur, ease: 'Cubic.easeOut', onComplete: () => img.destroy() });
  }

  /** Rotating formation circle lying on the ground. Returns the container to allow manual cleanup. */
  formation(x: number, y: number, r: number, tint: number, dur: number, alpha = 0.85, spin = 1): Phaser.GameObjects.Container {
    const s = toScreen(x, y);
    const { rx } = ellipseRadii(r);
    const c = this.scene.add.container(s.x, s.y).setDepth(GROUND_FX_DEPTH + 30);
    const img = this.scene.add.image(0, 0, 'fx_formation').setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setAlpha(0);
    img.setScale((rx / 122) * ART_SCALE);
    c.add(img);
    c.setScale(1, 0.5);
    this.scene.tweens.add({ targets: img, alpha, duration: 300 });
    this.scene.tweens.add({ targets: img, rotation: spin * Math.PI * 2 * (dur / 6), duration: dur * 1000 });
    if (dur > 0 && Number.isFinite(dur)) {
      this.scene.tweens.add({ targets: img, alpha: 0, delay: Math.max(0, dur * 1000 - 400), duration: 400, onComplete: () => c.destroy() });
    }
    // Long-lived formations (cutscene circles, the tribulation platform) belong to the current zone.
    if (dur >= 20) this.persistent.push(c);
    return c;
  }

  private persistent: Phaser.GameObjects.GameObject[] = [];

  /** Removes zone-bound long-lived effects (called when the zone unloads). */
  clearPersistent(): void {
    for (const o of this.persistent) if (o.active) o.destroy();
    this.persistent = [];
  }

  beam(x: number, y: number, tint: number, dur = 900, width = 1): void {
    const s = toScreen(x, y);
    const img = this.scene.add.image(s.x, s.y, 'fx_beam').setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD).setTint(tint);
    img.setScale(ART_SCALE * width * 1.6, ART_SCALE * 3.2).setDepth(this.depth(x, y, 8)).setAlpha(0);
    this.scene.tweens.add({ targets: img, alpha: 1, duration: 120, yoyo: true, hold: dur - 300, onComplete: () => img.destroy() });
  }

  glowAt(x: number, y: number, z: number, tint: number, scale: number, dur: number): void {
    const s = toScreen(x, y, z);
    const img = this.scene.add.image(s.x, s.y, 'fx_glow').setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setScale(ART_SCALE * scale).setDepth(this.depth(x, y, 7));
    this.scene.tweens.add({ targets: img, alpha: 0, scale: ART_SCALE * scale * 1.6, duration: dur, onComplete: () => img.destroy() });
  }

  /** Jagged lightning between two world points (with heights). */
  lightning(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, color = 0xd9c2ff, width = 2.5, dur = 260): void {
    const a = toScreen(x1, y1, z1);
    const b = toScreen(x2, y2, z2);
    const g = this.scene.add.graphics().setDepth(this.depth(Math.max(x1, x2), Math.max(y1, y2), 20)).setBlendMode(Phaser.BlendModes.ADD);
    const pts: { x: number; y: number }[] = [a];
    const n = Math.max(4, Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 18));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      pts.push({ x: a.x + (b.x - a.x) * t + (Math.random() - 0.5) * 22, y: a.y + (b.y - a.y) * t + (Math.random() - 0.5) * 22 });
    }
    pts.push(b);
    g.lineStyle(width * 3, color, 0.25);
    g.strokePoints(pts);
    g.lineStyle(width, 0xffffff, 1);
    g.strokePoints(pts);
    this.scene.tweens.add({ targets: g, alpha: 0, duration: dur, onComplete: () => g.destroy() });
  }

  /** Lightning bolt from the sky onto a ground point. */
  skyBolt(x: number, y: number, color = 0xd9c2ff): void {
    this.lightning(x - 0.6, y - 0.6, 14, x, y, 0, color, 3.2, 320);
    this.glowAt(x, y, 0.2, color, 2.4, 380);
    this.ring(x, y, 1.6, color, 380);
    this.sparks(x, y, 0.3, color, 10);
  }

  /** Image that lives at a world position (projectiles, summons). Caller manages lifetime. */
  sprite(key: string, x: number, y: number, z: number, tint?: number, scale = 1, add = true): Phaser.GameObjects.Image {
    const s = toScreen(x, y, z);
    const img = this.scene.add.image(s.x, s.y, key).setScale(ART_SCALE * scale).setDepth(this.depth(x, y));
    if (tint !== undefined) img.setTint(tint);
    if (add) img.setBlendMode(Phaser.BlendModes.ADD);
    return img;
  }

  afterimage(source: Phaser.GameObjects.Sprite, tint = 0x9fd7ff): void {
    const parent = source.parentContainer;
    const x = (parent?.x ?? 0) + source.x;
    const y = (parent?.y ?? 0) + source.y;
    const img = this.scene.add.image(x, y, source.texture.key, source.frame.name)
      .setOrigin(source.originX, source.originY).setScale(source.scaleX, source.scaleY).setFlipX(source.flipX)
      .setTint(tint).setAlpha(0.55).setBlendMode(Phaser.BlendModes.ADD).setDepth((parent?.depth ?? 0) - 1);
    this.scene.tweens.add({ targets: img, alpha: 0, duration: 260, onComplete: () => img.destroy() });
  }

  shake(intensity = 0.004, ms = 120): void {
    this.scene.cameras.main.shake(ms, intensity);
  }

  flash(color = 0xffffff, ms = 120): void {
    const c = Phaser.Display.Color.IntegerToColor(color);
    this.scene.cameras.main.flash(ms, c.red, c.green, c.blue);
  }

  destroy(): void {
    this.burstEmitter.destroy();
    this.sparkEmitter.destroy();
  }
}
