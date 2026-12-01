import type { NpcDef } from '@tmvd/shared';
import Phaser from 'phaser';
import { ART_SCALE, type SpriteInfo } from '../../art/TextureFactory';
import { facesViewer, screenSide } from '../../core/iso';
import type { WorldScene } from '../WorldScene';
import { Entity } from './Entity';

/** Non-hostile character: idles/wanders, shows quest markers, opens dialogue on interact. */
export class Npc extends Entity {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly info: SpriteInfo;
  private readonly label: Phaser.GameObjects.Text;
  private marker: Phaser.GameObjects.Image | null = null;
  private markerKind: string | null = null;
  private markerTimer = 0;
  private barkTimer = 8 + Math.random() * 12;
  private wanderTarget: { x: number; y: number } | null = null;
  private wanderTimer = 2;
  private readonly homeX: number;
  private readonly homeY: number;
  private dirX = 1;
  private dirY = 1;
  private animKey = '';

  constructor(world: WorldScene, readonly def: NpcDef, x: number, y: number, face?: 'left' | 'right') {
    super(world, x, y, 0.4, def.creature ? def.creature.scale : def.look?.build === 'child' ? 0.6 : 0.85);
    this.homeX = x;
    this.homeY = y;
    if (def.creature) {
      this.info = world.tex.creature(def.creature);
      this.sprite = world.add.sprite(0, 0, this.info.key, 'idle0').setScale(ART_SCALE * def.creature.scale);
    } else {
      this.info = world.tex.humanoid(def.look!);
      this.sprite = world.add.sprite(0, 0, this.info.key, 'f_idle0').setScale(ART_SCALE);
    }
    this.sprite.setOrigin(this.info.originX, this.info.originY);
    this.view.add(this.sprite);
    const headY = def.creature ? -54 * def.creature.scale : def.look?.build === 'child' ? -58 : -84;
    this.label = world.add.text(0, headY, def.title ? `${def.name}\n` : def.name, {
      fontFamily: "'Noto Serif', serif", fontSize: '12px', color: '#f4ead0', stroke: '#140c08', strokeThickness: 3, align: 'center',
    }).setOrigin(0.5, 1);
    if (def.title) {
      this.label.setText(def.name);
      const t = world.add.text(0, headY + 13, `«${def.title}»`, { fontFamily: "'Noto Serif', serif", fontSize: '10px', color: '#c9a45c', stroke: '#140c08', strokeThickness: 3 }).setOrigin(0.5, 1);
      this.view.add(t);
    }
    this.view.add(this.label);
    if (face === 'left') this.dirX = -1;
    this.updateFacing();
    this.play('idle');
    this.sync();
  }

  private play(base: 'idle' | 'walk'): void {
    const key = this.info.kind === 'humanoid' ? `${this.info.key}:${facesViewer(this.dirX, this.dirY) ? 'f' : 'b'}_${base}` : `${this.info.key}:${base}`;
    if (key !== this.animKey) {
      this.animKey = key;
      this.sprite.play(key, true);
    }
  }

  private updateFacing(): void {
    this.sprite.setFlipX(screenSide(this.dirX, this.dirY) < 0);
  }

  override update(dt: number): void {
    const p = this.world.player;
    const d = Math.hypot(p.x - this.x, p.y - this.y);
    // markers
    this.markerTimer -= dt;
    if (this.markerTimer <= 0) {
      this.markerTimer = 0.4;
      const kind = this.world.session.quests.marker(this.def.id);
      if (kind !== this.markerKind) {
        this.markerKind = kind;
        this.marker?.destroy();
        this.marker = null;
        if (kind) {
          const key = kind === 'turnin' ? 'fx_markerTurnin' : kind === 'main' ? 'fx_markerAvail' : 'fx_markerSide';
          this.marker = this.world.add.image(0, this.label.y - 30, key).setScale(ART_SCALE * 1.1);
          this.view.add(this.marker);
          this.world.tweens.add({ targets: this.marker, y: this.marker.y - 5, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
      }
    }
    // behaviour
    if (d < 3.2 && p.alive) {
      this.dirX = p.x - this.x;
      this.dirY = p.y - this.y;
      this.updateFacing();
      this.wanderTarget = null;
      this.play('idle');
    } else if (this.def.wander) {
      this.wanderTimer -= dt;
      if (this.wanderTimer <= 0) {
        this.wanderTimer = 2 + Math.random() * 4;
        const a = Math.random() * Math.PI * 2;
        this.wanderTarget = Math.random() < 0.6 ? { x: this.homeX + Math.cos(a) * this.def.wander, y: this.homeY + Math.sin(a) * this.def.wander } : null;
      }
      const t = this.wanderTarget;
      if (t && Math.hypot(t.x - this.x, t.y - this.y) > 0.2) {
        const dx = t.x - this.x;
        const dy = t.y - this.y;
        const l = Math.hypot(dx, dy);
        const r = this.world.collision.move(this.x, this.y, 0.25, (dx / l) * 1.4 * dt, (dy / l) * 1.4 * dt);
        this.x = r.x;
        this.y = r.y;
        if (r.hit) this.wanderTarget = null;
        this.dirX = dx;
        this.dirY = dy;
        this.updateFacing();
        this.play('walk');
      } else this.play('idle');
    }
    if (this.def.barks?.length && d < 6) {
      this.barkTimer -= dt;
      if (this.barkTimer <= 0) {
        this.barkTimer = 18 + Math.random() * 20;
        this.world.dmgText.say(this.x, this.y, this.def.barks[Math.floor(Math.random() * this.def.barks.length)]!, '#f4ead0', 3);
      }
    }
    this.sync();
  }

  interact(): void {
    this.world.session.dialogue.startForNpc(this.def.id);
  }
}
