import { TRIBULATION_RADIUS, type ZoneData } from '@tmvd/shared';
import Phaser from 'phaser';
import { seeded } from '../../art/canvas';
import { ART_SCALE, type TextureFactory } from '../../art/TextureFactory';
import { TRIBULATION_ART, TRIBULATION_SURFACE } from '../../art/tribulation';
import { depthOf, ellipseRadii, toScreen } from '../../core/iso';

export class TribulationStage {
  private readonly objects: Phaser.GameObjects.GameObject[] = [];
  private readonly halo: Phaser.GameObjects.Image;
  private readonly seal: Phaser.GameObjects.Graphics;
  private readonly pillars: Phaser.GameObjects.Image[] = [];
  private readonly center: { x: number; y: number };

  constructor(
    private readonly scene: Phaser.Scene,
    tex: TextureFactory,
    zone: ZoneData,
    groundDepth: number,
    groundFxDepth: number,
  ) {
    const point = zone.points.center!;
    this.center = toScreen(point.x, point.y);
    const { x, y } = this.center;
    const { rx, ry } = ellipseRadii(TRIBULATION_RADIUS);
    const surface = TRIBULATION_SURFACE;

    const platform = scene.add.image(x, y, TRIBULATION_ART.platform.key).setOrigin(0);
    platform.setScale(rx * 2 / surface.width, ry * 2 / surface.height);
    platform.setPosition(x - (surface.left + surface.width / 2) * platform.scaleX,
      y - (surface.top + surface.height / 2) * platform.scaleY).setDepth(groundDepth);
    this.objects.push(platform);

    this.halo = scene.add.image(x, y - 110, 'fx_glow').setDisplaySize(1850, 1080)
      .setDepth(groundDepth - 3).setTint(0x5039a2).setAlpha(0.7);
    this.objects.push(this.halo);

    const rnd = seeded(3419);
    for (let i = 0; i < 13; i++) {
      const angle = (i / 13) * Math.PI * 2;
      const cx = x + Math.cos(angle) * (rx + 60 + rnd() * 135);
      const cy = y + Math.sin(angle) * (ry + 42 + rnd() * 110) + 20;
      const cloud = scene.add.image(cx, cy, 'fx_cloud')
        .setDisplaySize(280 + rnd() * 230, 76 + rnd() * 68)
        .setTint(i % 3 === 0 ? 0xac92ef : 0x695aa8).setAlpha(0.2 + rnd() * 0.2)
        .setDepth(groundDepth - 1);
      scene.tweens.add({ targets: cloud, x: cx + 35 + rnd() * 75, duration: 6500 + rnd() * 5000,
        ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
      this.objects.push(cloud);

      if (i % 2 !== 0) continue;
      const rockArt = tex.prop('rockBig', i % 3);
      const height = 25 + rnd() * 40;
      const rock = scene.add.image(cx, cy - height, rockArt.key).setOrigin(rockArt.ox, rockArt.oy)
        .setScale(ART_SCALE * (0.68 + rnd() * 0.87)).setTint(0xb8a4ed)
        .setAlpha(0.72).setDepth(groundDepth - 2);
      scene.tweens.add({ targets: rock, y: rock.y - 12 - rnd() * 13, duration: 2400 + rnd() * 2100,
        ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
      this.objects.push(rock);
    }

    this.seal = scene.add.graphics().setDepth(groundFxDepth - 30).setBlendMode(Phaser.BlendModes.ADD);
    this.objects.push(this.seal);
    this.addPillarChains(zone);
    this.setCharge(0.25);
  }

  addPillarLight(x: number, y: number, height: number): void {
    const p = toScreen(x, y);
    const glow = this.scene.add.image(p.x, p.y - height, 'fx_glow')
      .setDisplaySize(120, 120).setTint(0xc2acff).setAlpha(0.28)
      .setBlendMode(Phaser.BlendModes.ADD).setDepth(depthOf(x, y) + 0.5);
    this.pillars.push(glow);
    this.objects.push(glow);
  }

  private addPillarChains(zone: ZoneData): void {
    if (!this.scene.textures.exists(TRIBULATION_ART.pillar.key)) return;
    const posts = zone.props.filter(p => p.kind === 'ruinPillar');
    const chain = this.scene.add.graphics();
    chain.setDepth(Math.min(...posts.map(p => depthOf(p.x, p.y))) - 0.5);
    for (let i = 1; i < posts.length; i++) {
      const prev = posts[i - 1]!;
      const curr = posts[i]!;
      const a = toScreen(prev.x, prev.y);
      const b = toScreen(curr.x, curr.y);
      const at = (t: number) => ({
        x: Phaser.Math.Linear(a.x, b.x, t),
        y: Phaser.Math.Linear(a.y - 117 * (prev.scale ?? 1), b.y - 117 * (curr.scale ?? 1), t) + 34 * Math.sin(t * Math.PI),
      });
      const points = Array.from({ length: 19 }, (_, n) => at(n / 18));
      chain.lineStyle(4, 0x302545, 0.9).strokePoints(points);
      chain.lineStyle(1.7, 0xb99a58, 0.9).strokePoints(points);
      for (const t of [0.29, 0.53, 0.77]) {
        const p = at(t);
        chain.fillStyle(0xe5c188, 0.9).fillPoints([
          { x: p.x - 5, y: p.y + 1 }, { x: p.x + 5, y: p.y + 1 },
          { x: p.x + 4, y: p.y + 20 }, { x: p.x, y: p.y + 16 }, { x: p.x - 4, y: p.y + 20 },
        ], true);
      }
    }
    this.objects.push(chain);
  }

  setCharge(amount: number, color = 0xa78bff): void {
    const { x, y } = this.center;
    const { rx, ry } = ellipseRadii(TRIBULATION_RADIUS * 0.91);
    const intensity = Phaser.Math.Clamp(amount, 0, 1);
    const { r, g, b } = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(0x5039a2), Phaser.Display.Color.ValueToColor(color), 3, 1,
    );
    this.halo.setTint(Phaser.Display.Color.GetColor(r, g, b));
    this.halo.setAlpha(0.55 + intensity * 0.4);
    this.seal.clear()
      .lineStyle(5, color, intensity * 0.16).strokeEllipse(x, y, rx * 2, ry * 2, 80)
      .lineStyle(1.5, color, intensity * 0.42).strokeEllipse(x, y, rx * 2, ry * 2, 80);
    for (const glow of this.pillars) glow.setTint(color).setAlpha(0.12 + intensity * 0.5);
  }

  destroy(): void {
    for (const object of this.objects) {
      this.scene.tweens.killTweensOf(object);
      object.destroy();
    }
  }
}
