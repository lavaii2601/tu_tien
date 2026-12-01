import Phaser from 'phaser';
import { toScreen } from '../../core/iso';

const FONT = "'Noto Serif', 'Times New Roman', serif";

/** Floating combat numbers & short barks, pooled. */
export class DamageText {
  private pool: Phaser.GameObjects.Text[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  private get(): Phaser.GameObjects.Text {
    const t = this.pool.pop();
    if (t) {
      t.setActive(true).setVisible(true);
      return t;
    }
    return this.scene.add.text(0, 0, '', {
      fontFamily: FONT,
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#140c08',
      strokeThickness: 4,
    }).setOrigin(0.5, 1).setDepth(950_000);
  }

  show(x: number, y: number, text: string, color = '#ffffff', scale = 1, crit = false, z = 2.3): void {
    const t = this.get();
    const s = toScreen(x, y, z);
    t.setText(text).setColor(color).setPosition(s.x + (Math.random() - 0.5) * 18, s.y).setAlpha(1);
    t.setFontSize(Math.round((crit ? 26 : 18) * scale));
    t.setScale(crit ? 0.6 : 1);
    this.scene.tweens.add({
      targets: t,
      y: t.y - (crit ? 46 : 34),
      scale: 1,
      duration: crit ? 180 : 120,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: t,
          alpha: 0,
          y: t.y - 14,
          delay: crit ? 380 : 260,
          duration: 380,
          onComplete: () => {
            t.setActive(false).setVisible(false);
            this.pool.push(t);
          },
        });
      },
    });
  }

  /** Speech-like line above an entity (boss taunts, NPC barks). */
  say(x: number, y: number, text: string, color = '#f4ead0', z = 3.2): void {
    const s = toScreen(x, y, z);
    const t = this.scene.add.text(s.x, s.y, text, {
      fontFamily: FONT,
      fontSize: '15px',
      color,
      stroke: '#140c08',
      strokeThickness: 4,
      wordWrap: { width: 300 },
      align: 'center',
    }).setOrigin(0.5, 1).setDepth(950_001).setAlpha(0);
    this.scene.tweens.add({ targets: t, alpha: 1, y: s.y - 10, duration: 250 });
    this.scene.tweens.add({ targets: t, alpha: 0, delay: 2600, duration: 500, onComplete: () => t.destroy() });
  }

  destroy(): void {
    for (const t of this.pool) t.destroy();
    this.pool = [];
  }
}
