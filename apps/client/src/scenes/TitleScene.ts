import Phaser from 'phaser';
import { glow, linear, makeCanvas, radial, seeded } from '../art/canvas';
import { ART_SCALE } from '../art/TextureFactory';
import { app } from '../app';

/** Animated ink-wash mountains behind the DOM title menu. */
export class TitleScene extends Phaser.Scene {
  private layers: Phaser.GameObjects.Image[] = [];

  constructor() {
    super('Title');
  }

  create(): void {
    this.build();
    this.scale.on('resize', this.build, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.build, this));
    app.showTitle();
  }

  private build(): void {
    for (const l of this.layers) l.destroy();
    this.layers = [];
    this.children.removeAll(true);
    const W = this.scale.width;
    const H = this.scale.height;
    this.cameras.main.setBackgroundColor('#08070b');
    const key = 'title_bg';
    if (this.textures.exists(key)) this.textures.remove(key);
    const { c, g } = makeCanvas(W, H, 1);
    g.fillStyle = linear(g, 0, 0, 0, H, [[0, '#07060c'], [0.45, '#141424'], [0.72, '#2a2232'], [1, '#0a0809']]);
    g.fillRect(0, 0, W, H);
    glow(g, W * 0.78, H * 0.22, H * 0.32, '#f4e6c4', 0.18);
    g.fillStyle = radial(g, W * 0.78, H * 0.22, H * 0.07, [[0, '#fffbe8'], [0.8, '#efe2bc'], [1, 'rgba(239,226,188,0)']]);
    g.beginPath();
    g.arc(W * 0.78, H * 0.22, H * 0.07, 0, Math.PI * 2);
    g.fill();
    const rnd = seeded(7);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.5})`;
      g.fillRect(rnd() * W, rnd() * H * 0.55, 1.2, 1.2);
    }
    const ridge = (base: number, amp: number, col: string, seed: number, peaks: number) => {
      const r = seeded(seed);
      g.beginPath();
      g.moveTo(0, H);
      const pts: [number, number][] = [];
      for (let x = 0; x <= W; x += W / (peaks * 6)) {
        const t = x / W;
        const y = base - Math.abs(Math.sin(t * Math.PI * peaks + seed)) * amp - r() * amp * 0.25;
        pts.push([x, y]);
      }
      for (const [x, y] of pts) g.lineTo(x, y);
      g.lineTo(W, H);
      g.closePath();
      g.fillStyle = col;
      g.fill();
      return pts;
    };
    ridge(H * 0.68, H * 0.26, 'rgba(58,62,88,0.75)', 3, 3);
    ridge(H * 0.78, H * 0.22, 'rgba(34,36,52,0.92)', 11, 4);
    const near = ridge(H * 0.9, H * 0.2, '#0b0a0e', 23, 2.5);
    // pagoda on the highest near peak
    const peak = near.reduce((a, b) => (b[1] < a[1] ? b : a));
    const px = peak[0];
    const py = peak[1] + 4;
    g.fillStyle = '#0b0a0e';
    for (let i = 0; i < 5; i++) {
      const w = 34 - i * 5;
      const y = py - i * 15;
      g.fillRect(px - w / 2, y - 10, w, 10);
      g.beginPath();
      g.moveTo(px - w / 2 - 9, y - 9);
      g.quadraticCurveTo(px, y - 18, px + w / 2 + 9, y - 9);
      g.lineTo(px + w / 2 + 12, y - 13);
      g.quadraticCurveTo(px, y - 24, px - w / 2 - 12, y - 13);
      g.closePath();
      g.fill();
    }
    g.fillRect(px - 1, py - 92, 2, 16);
    glow(g, px, py - 30, 26, '#ffb860', 0.25);
    this.textures.addCanvas(key, c);
    const bg = this.add.image(0, 0, key).setOrigin(0, 0);
    this.layers.push(bg);
    for (let i = 0; i < 7; i++) {
      const cl = this.add.image(rnd() * W, H * (0.5 + rnd() * 0.35), 'fx_cloud').setScale(ART_SCALE * (2 + rnd() * 2.5)).setAlpha(0.12 + rnd() * 0.18);
      this.tweens.add({ targets: cl, x: cl.x + 120 + rnd() * 160, duration: 30000 + rnd() * 20000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    this.add.particles(0, 0, 'fx_mote', {
      x: { min: 0, max: W }, y: H + 10, speedY: { min: -40, max: -14 }, speedX: { min: -8, max: 8 }, lifespan: 9000,
      scale: { start: 0.7, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0x9fe8ff, 0xffe8b0], frequency: 120, blendMode: Phaser.BlendModes.ADD,
    });
    const ring = this.add.container(W / 2, H * 0.37);
    const f = this.add.image(0, 0, 'fx_formation').setTint(0xc9a45c).setAlpha(0.13).setBlendMode(Phaser.BlendModes.ADD).setScale(Math.min(W, H) / 256 * 0.55);
    ring.add(f);
    this.tweens.add({ targets: f, rotation: Math.PI * 2, duration: 90000, repeat: -1 });
  }
}
