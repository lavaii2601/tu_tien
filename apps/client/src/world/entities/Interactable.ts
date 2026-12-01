import { ELEMENT_INFO, evalAll, getItem, type Element, type InteractableDef } from '@tmvd/shared';
import Phaser from 'phaser';
import { ART_SCALE } from '../../art/TextureFactory';
import { hexToInt } from '../../core/util';
import type { WorldScene } from '../WorldScene';
import { Entity } from './Entity';

/** Herbs, ores, chests, steles, puzzle pillars, barriers… */
export class InteractableObj extends Entity {
  private img: Phaser.GameObjects.Image | null = null;
  private orb: Phaser.GameObjects.Image | null = null;
  present = false;
  private checkTimer = 0;
  private readonly isDoor: boolean;

  constructor(world: WorldScene, readonly def: InteractableDef) {
    super(world, def.x, def.y, 0.45, 0);
    this.isDoor = def.kind === 'door';
    if (this.isDoor) {
      const tint = def.id === 'tt_gate2' ? 0xff3a4a : 0x9ff0ff;
      this.img = world.add.image(0, 0, 'fx_barrier').setOrigin(0.5, 0.92).setScale(ART_SCALE * 1.15).setTint(tint).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.85);
      world.tweens.add({ targets: this.img, alpha: 0.55, duration: 900, yoyo: true, repeat: -1 });
    } else {
      const t = world.tex.prop(def.visual, 0);
      this.img = world.add.image(0, 0, t.key).setOrigin(t.ox, t.oy).setScale(ART_SCALE);
      if (def.kind === 'herb' || def.kind === 'ore' || def.kind === 'chest') {
        world.tweens.add({ targets: this.img, scaleY: ART_SCALE * 1.04, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
      if (def.kind === 'pillar') {
        this.orb = world.add.image(0, -34, 'fx_glow').setScale(ART_SCALE * 0.55).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.25);
        this.view.add(this.orb);
      }
    }
    this.view.addAt(this.img, 0);
    this.refresh(true);
    this.sync();
  }

  private computePresent(): boolean {
    const s = this.world.session;
    const d = this.def;
    if (!evalAll(d.when, s.ctx())) return false;
    if (d.once && s.state.flags[`int.${d.id}`]) return false;
    const until = s.state.world.harvested[d.id];
    if (until !== undefined && until > s.state.meta.playTime) return false;
    return true;
  }

  refresh(force = false): void {
    const now = this.computePresent();
    if (now === this.present && !force) return;
    this.present = now;
    this.view.setVisible(now);
    if (this.def.block || this.def.blockRect) {
      const r = this.def.blockRect ?? [Math.floor(this.def.x), Math.floor(this.def.y), Math.floor(this.def.x) + 1, Math.floor(this.def.y) + 1];
      this.world.collision.setDynamic(r[0], r[1], r[2], r[3], now);
    }
    if (!now && !force && this.isDoor) {
      this.world.fx.burst(this.x, this.y, 1, 0x9ff0ff, 40);
      this.world.fx.ring(this.x, this.y, 2.5, 0x9ff0ff, 500);
    }
  }

  override update(dt: number): void {
    this.checkTimer -= dt;
    if (this.checkTimer <= 0) {
      this.checkTimer = 0.4;
      this.refresh();
      if (this.orb) {
        const el = this.def.id.replace('tt_p_', '') as Element;
        const lit = String(this.world.session.state.flags['tt.seq'] ?? '').split(',').includes(el) || !!this.world.session.state.flags['tt.puzzle'];
        this.orb.setTint(hexToInt(ELEMENT_INFO[el]?.color ?? '#ffffff')).setAlpha(lit ? 1 : 0.25).setScale(ART_SCALE * (lit ? 0.9 : 0.55));
      }
    }
  }

  get label(): string {
    return this.def.label;
  }

  interact(): void {
    if (!this.present) return;
    const s = this.world.session;
    if (this.def.dialogue && !this.def.actions && !this.def.item) {
      s.dialogue.start(this.def.dialogue);
      return;
    }
    if (!evalAll(this.def.requires, s.ctx())) {
      s.toast(this.def.failText ?? 'Chưa thể tương tác.', 'info');
      return;
    }
    if (this.def.channel && this.def.channel > 0) {
      this.world.player.startChannel(this, this.def.channel);
      s.bus.emit('ui:hint', { text: `${this.def.label}…` });
      return;
    }
    this.complete();
  }

  complete(): void {
    const s = this.world.session;
    const d = this.def;
    s.bus.emit('ui:hint', { text: null });
    if (d.item) s.inventory.add(d.item.id, d.item.qty);
    if (d.once) s.setFlag(`int.${d.id}`, true);
    if (d.respawn) s.state.world.harvested[d.id] = s.state.meta.playTime + d.respawn;
    if (d.kind === 'herb' || d.kind === 'ore') this.world.fx.burst(this.x, this.y, 0.6, d.kind === 'herb' ? 0x9fff9a : 0xd8dce8, 14);
    if (d.kind === 'chest') {
      this.world.fx.beam(this.x, this.y, 0xffd86a, 700, 0.6);
      this.world.fx.burst(this.x, this.y, 0.6, 0xffd86a, 20);
    }
    s.actions.run(d.actions);
    if (d.dialogue) s.dialogue.start(d.dialogue);
    s.bus.emit('interacted', { id: d.id });
    if (d.item && getItem(d.item.id).type === 'quest') s.requestAutosave();
    this.refresh();
  }
}
