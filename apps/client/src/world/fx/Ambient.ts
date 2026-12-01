import type { AmbientParticle, ZoneData } from '@tmvd/shared';
import Phaser from 'phaser';
import { ART_SCALE } from '../../art/TextureFactory';
import { toScreen } from '../../core/iso';
import type { LightSource } from '../map/ZoneRenderer';

const KEYFRAMES: [number, number, number][] = [
  // hour, tint colour (multiply), light intensity
  [0, 0x4a5684, 1],
  [4.5, 0x56608a, 1],
  [6, 0xffc9a8, 0.45],
  [7.5, 0xffffff, 0],
  [17, 0xffffff, 0],
  [18.5, 0xffb58a, 0.4],
  [20, 0x5a6290, 0.95],
  [24, 0x4a5684, 1],
];

function lerpColor(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (Math.round(ar + (br - ar) * t) << 16) | (Math.round(ag + (bg - ag) * t) << 8) | Math.round(ab + (bb - ab) * t);
}

export function timeOfDay(hour: number): { tint: number; light: number } {
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const [h0, c0, l0] = KEYFRAMES[i]!;
    const [h1, c1, l1] = KEYFRAMES[i + 1]!;
    if (hour >= h0 && hour <= h1) {
      const t = (hour - h0) / (h1 - h0 || 1);
      return { tint: lerpColor(c0, c1, t), light: l0 + (l1 - l0) * t };
    }
  }
  return { tint: 0xffffff, light: 0 };
}

export function isNightHour(hour: number): boolean {
  return hour >= 19 || hour < 5;
}

const PARTICLES: Record<AmbientParticle, Phaser.Types.GameObjects.Particles.ParticleEmitterConfig & { key: string }> = {
  qi: { key: 'fx_mote', tint: [0x9fe8ff, 0xd8f6ff], speedY: { min: -18, max: -6 }, speedX: { min: -6, max: 6 }, lifespan: 5000, scale: { start: 0.6, end: 0 }, alpha: { start: 0.8, end: 0 }, frequency: 120, blendMode: Phaser.BlendModes.ADD },
  leaves: { key: 'fx_leaf', speedY: { min: 14, max: 30 }, speedX: { min: 10, max: 34 }, lifespan: 7000, rotate: { min: 0, max: 360 }, scale: { min: 0.4, max: 0.7 }, alpha: { start: 0.9, end: 0.2 }, frequency: 380 },
  petals: { key: 'fx_petal', speedY: { min: 12, max: 26 }, speedX: { min: 12, max: 30 }, lifespan: 7000, rotate: { min: 0, max: 360 }, scale: { min: 0.4, max: 0.7 }, alpha: { start: 0.95, end: 0.2 }, frequency: 300 },
  fireflies: { key: 'fx_mote', tint: 0xd8ff8a, speed: { min: 4, max: 14 }, lifespan: 4000, scale: { start: 0.5, end: 0.2 }, alpha: { start: 0, end: 1 }, frequency: 220, blendMode: Phaser.BlendModes.ADD },
  embers: { key: 'fx_ember', speedY: { min: -40, max: -15 }, lifespan: 3000, scale: { start: 0.6, end: 0 }, frequency: 200, blendMode: Phaser.BlendModes.ADD },
  mist: { key: 'fx_cloud', speedX: { min: 6, max: 14 }, lifespan: 12000, scale: { min: 0.8, max: 1.4 }, alpha: { start: 0, end: 0.18 }, frequency: 1800 },
  spores: { key: 'fx_mote', tint: 0xc8a8ff, speedY: { min: -10, max: 4 }, lifespan: 5000, scale: { start: 0.4, end: 0 }, frequency: 260, blendMode: Phaser.BlendModes.ADD },
  ash: { key: 'fx_ash', speedY: { min: 8, max: 20 }, speedX: { min: -6, max: 10 }, lifespan: 7000, scale: { min: 0.6, max: 1.1 }, alpha: { start: 0.7, end: 0 }, frequency: 220 },
  motes: { key: 'fx_mote', tint: 0xffe8b0, speedY: { min: -8, max: -2 }, speedX: { min: -4, max: 4 }, lifespan: 6000, scale: { start: 0.35, end: 0 }, alpha: { start: 0.7, end: 0 }, frequency: 260, blendMode: Phaser.BlendModes.ADD },
};

/** Day/night tinting, darkness for dungeons, light glows and weather particles. */
export class Ambient {
  private readonly overlay: Phaser.GameObjects.Rectangle;
  private readonly lights: { img: Phaser.GameObjects.Image; base: number }[] = [];
  private readonly emitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private readonly vignette: Phaser.GameObjects.Image | null = null;
  light = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly zone: ZoneData, lights: LightSource[]) {
    scene.cameras.main.setBackgroundColor(zone.ambient.bgColor);
    // Oversized so it covers the viewport at any zoom (scrollFactor 0 objects still zoom).
    this.overlay = scene.add.rectangle(-3000, -2000, 9000, 6000, 0xffffff).setOrigin(0, 0).setScrollFactor(0).setDepth(800_000);
    this.overlay.setBlendMode(Phaser.BlendModes.MULTIPLY);
    for (const l of lights) {
      const s = toScreen(l.x, l.y, l.z);
      const img = scene.add.image(s.x, s.y, 'fx_glow').setTint(l.color).setBlendMode(Phaser.BlendModes.ADD).setDepth(800_001).setAlpha(0);
      img.setScale((l.radius / 32) * ART_SCALE * 2);
      this.lights.push({ img, base: 0.55 + Math.random() * 0.15 });
    }
    for (const p of zone.ambient.particles) {
      const cfg = PARTICLES[p];
      const { key, ...rest } = cfg;
      const e = scene.add.particles(0, 0, key, {
        ...rest,
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-700, -450, 1400, 900), quantity: 1 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
      }).setDepth(790_000);
      this.emitters.push(e);
    }
  }

  update(hour: number, playerLight: { x: number; y: number } | null): void {
    const view = this.scene.cameras.main.worldView;
    let tint = 0xffffff;
    let light = 0;
    if (this.zone.ambient.dayNight) {
      const t = timeOfDay(hour);
      tint = t.tint;
      light = t.light;
    }
    if (this.zone.ambient.darkness) {
      const d = this.zone.ambient.darkness;
      tint = lerpColor(tint, 0x2a3050, d);
      light = Math.max(light, d * 1.6);
    }
    if (this.zone.ambient.tint) tint = lerpColor(tint, this.zone.ambient.tint, 0.5);
    this.overlay.setFillStyle(tint);
    this.light = light;
    for (const l of this.lights) l.img.setAlpha(l.base * Math.min(1, light) * (0.92 + Math.random() * 0.08));
    for (const e of this.emitters) e.setPosition(view.centerX, view.centerY);
    void playerLight;
  }

  destroy(): void {
    this.overlay.destroy();
    for (const l of this.lights) l.img.destroy();
    for (const e of this.emitters) e.destroy();
    this.vignette?.destroy();
  }
}
