import type { PresenceState } from '@tmvd/shared';
import Phaser from 'phaser';
import { ART_SCALE, type SpriteInfo } from '../../art/TextureFactory';
import { facesViewer, screenSide, toScreen } from '../../core/iso';
import type { WorldScene } from '../WorldScene';
import { Entity } from './Entity';

/** A non-authoritative, interpolated representation of another online player. */
export class RemotePlayer extends Entity {
  readonly peerId: string;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly label: Phaser.GameObjects.Text;
  private info: SpriteInfo;
  private targetX: number;
  private targetY: number;
  private dirX: number;
  private dirY: number;
  private motion: PresenceState['motion'];
  private animKey = '';

  constructor(world: WorldScene, state: PresenceState, onInvite: (peerId: string) => void) {
    super(world, state.x, state.y, 0.35, 0.75);
    this.peerId = state.peerId;
    this.targetX = state.x;
    this.targetY = state.y;
    this.dirX = state.dirX;
    this.dirY = state.dirY;
    this.motion = state.motion;
    this.info = state.classAppearance
      ? world.tex.classSprite(state.classAppearance) ?? world.tex.humanoid(state.look)
      : world.tex.humanoid(state.look);
    const firstFrame = this.info.kind === 'player-art' ? 'f_idle0' : 'f_idle0';
    this.sprite = world.add.sprite(0, 0, this.info.key, firstFrame)
      .setOrigin(this.info.originX, this.info.originY)
      .setScale(ART_SCALE * (this.info.kind === 'player-art' ? 1 : 1.14))
      .setInteractive({ useHandCursor: true });
    this.label = world.add.text(0, this.info.kind === 'player-art' ? -116 : -72, `${state.name} · Lv.${state.level}`, {
      fontFamily: "'Noto Serif', serif",
      fontSize: '12px',
      color: '#d8edff',
      backgroundColor: 'rgba(4, 13, 27, 0.78)',
      padding: { x: 5, y: 2 },
      stroke: '#07101d',
      strokeThickness: 2,
      resolution: 2,
    }).setOrigin(0.5, 1).setInteractive({ useHandCursor: true });
    const invite = (
      pointer: Phaser.Input.Pointer,
      _localX: number,
      _localY: number,
      event: Phaser.Types.Input.EventData,
    ) => {
      if (!pointer.leftButtonDown()) return;
      event.stopPropagation();
      onInvite(this.peerId);
    };
    this.sprite.on('pointerdown', invite);
    this.label.on('pointerdown', invite);
    this.view.add([this.sprite, this.label]);
    this.depthBias = 2;
    this.paint();
    this.sync();
  }

  apply(state: PresenceState): void {
    this.targetX = state.x;
    this.targetY = state.y;
    this.dirX = state.dirX;
    this.dirY = state.dirY;
    this.motion = state.motion;
    this.label.setText(`${state.name} · Lv.${state.level}`);
  }

  setPartyMember(on: boolean): void {
    this.label.setColor(on ? '#ffe59a' : '#d8edff');
    this.label.setBackgroundColor(on ? 'rgba(55, 40, 8, 0.86)' : 'rgba(4, 13, 27, 0.78)');
  }

  override update(dt: number): void {
    const distance = Math.hypot(this.targetX - this.x, this.targetY - this.y);
    if (distance > 12) {
      this.x = this.targetX;
      this.y = this.targetY;
    } else {
      const k = 1 - Math.exp(-14 * dt);
      this.x += (this.targetX - this.x) * k;
      this.y += (this.targetY - this.y) * k;
    }
    this.paint();
    this.sync();
  }

  private paint(): void {
    if (this.info.kind === 'player-art') {
      this.sprite.anims.stop();
      this.animKey = '';
      let frame = 'f_idle0';
      if (this.motion === 'attack') frame = 'slash';
      else if (this.motion === 'cast') frame = 'cast';
      else if (this.motion === 'dodge') frame = 'dash';
      else if (this.motion === 'meditate') frame = 'meditate';
      else {
        const d = toScreen(this.dirX, this.dirY);
        const angle = Math.atan2(d.y, Math.abs(d.x));
        frame = Math.abs(angle) <= Math.PI / 8 ? 'side'
          : Math.abs(angle) >= 3 * Math.PI / 8 ? (angle > 0 ? 'f_idle0' : 'back')
            : angle > 0 ? 'front-diagonal' : 'back-diagonal';
      }
      if (this.sprite.frame.name !== frame) this.sprite.setFrame(frame);
      this.sprite.setFlipX(frame !== 'f_idle0' && frame !== 'back' && frame !== 'meditate' && this.dirX < this.dirY);
      const cycle = this.world.time.now * (this.motion === 'move' ? 0.021 : 0.003);
      this.sprite.setPosition(this.motion === 'move' ? Math.sin(cycle) * 0.65 : 0,
        -(this.motion === 'move' ? Math.abs(Math.sin(cycle)) * 2.4 : (1 - Math.cos(cycle)) * 0.6));
      return;
    }
    this.sprite.setFlipX(screenSide(this.dirX, this.dirY) < 0);
    const facing = facesViewer(this.dirX, this.dirY) ? 'f' : 'b';
    const base = this.motion === 'move' || this.motion === 'dodge' ? 'walk' : 'idle';
    const key = `${this.info.key}:${facing}_${base}`;
    if (key !== this.animKey || !this.sprite.anims.isPlaying) {
      this.animKey = key;
      this.sprite.play(key, true);
    }
  }
}
