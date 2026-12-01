import Phaser from 'phaser';
import { KEYS } from '../../config';
import { screenDirToWorld, toWorld } from '../../core/iso';
import type { InteractableObj } from '../entities/Interactable';
import type { Npc } from '../entities/Npc';
import type { PlayerInput } from '../entities/Player';
import type { WorldScene } from '../WorldScene';

type Target = Npc | InteractableObj;
type KeyName = keyof typeof KEYS;

function isTyping(): boolean {
  const el = document.activeElement;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || (el as HTMLElement).isContentEditable);
}

/** Keyboard + mouse → PlayerInput. WASD is screen-relative (rotated into iso world space). */
export class PlayerController {
  private readonly keys: Record<KeyName, Phaser.Input.Keyboard.Key>;
  private lmb = false;
  private rmbPressed = false;
  private clickConsumed = false;
  private pendingTarget: Target | null = null;
  hover: Target | null = null;
  private hintText: string | null = null;

  constructor(private readonly w: WorldScene) {
    const kb = w.input.keyboard!;
    const keys = {} as Record<KeyName, Phaser.Input.Keyboard.Key>;
    for (const [name, code] of Object.entries(KEYS)) keys[name as KeyName] = kb.addKey(code, false);
    this.keys = keys;
    w.input.mouse?.disableContextMenu();
    w.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.rightButtonDown()) this.rmbPressed = true;
      if (p.leftButtonDown()) {
        this.lmb = true;
        this.clickConsumed = false;
        const t = this.targetAt(p);
        if (t) {
          this.clickConsumed = true;
          this.pendingTarget = t;
        }
      }
    });
    w.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (!p.leftButtonDown()) this.lmb = false;
    });
    w.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => w.zoomBy(dy > 0 ? -0.08 : 0.08));
    w.game.canvas.addEventListener('mouseleave', () => {
      this.lmb = false;
    });
  }

  private aimWorld(p: Phaser.Input.Pointer): { x: number; y: number } {
    const cam = this.w.cameras.main;
    const wp = cam.getWorldPoint(p.x, p.y);
    return toWorld(wp.x, wp.y + 14);
  }

  private targetAt(p: Phaser.Input.Pointer): Target | null {
    const a = this.aimWorld(p);
    // Clicking near a hostile means "attack", never "walk over and chat".
    if (this.w.monsters.some((m) => m.alive && m.def.ai !== 'passive' && Math.hypot(m.x - a.x, m.y - a.y) < 1.6)) return null;
    let best: Target | null = null;
    let bd = 1.1;
    for (const n of this.w.npcs) {
      const d = Math.hypot(n.x - a.x, n.y - a.y + 0.6);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    for (const it of this.w.interactables) {
      if (!it.present || it.def.kind === 'door') continue;
      const d = Math.hypot(it.x - a.x, it.y - a.y);
      if (d < bd) {
        bd = d;
        best = it;
      }
    }
    return best;
  }

  private just(name: KeyName): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys[name]);
  }

  /** Returns undefined while gameplay input is suspended (UI open, cutscene). */
  read(): PlayerInput | undefined {
    const w = this.w;
    const p = w.player;
    const pointer = w.input.activePointer;
    const aim = this.aimWorld(pointer);
    this.hover = this.targetAt(pointer);
    w.game.canvas.style.cursor = this.hover ? 'pointer' : 'crosshair';
    if (w.uiBlocking || isTyping()) {
      this.lmb = false;
      this.rmbPressed = false;
      for (const k of Object.values(this.keys)) k.reset();
      return undefined;
    }
    let sx = 0;
    let sy = 0;
    if (this.keys.up.isDown) sy -= 1;
    if (this.keys.down.isDown) sy += 1;
    if (this.keys.left.isDown) sx -= 1;
    if (this.keys.right.isDown) sx += 1;
    let move = screenDirToWorld(sx, sy);
    // click-to-talk: walk to the target, then interact
    if (this.pendingTarget) {
      const t = this.pendingTarget;
      if (sx || sy || !t.alive) this.pendingTarget = null;
      else {
        const d = Math.hypot(t.x - p.x, t.y - p.y);
        if (d <= 1.9) {
          this.pendingTarget = null;
          w.tryInteract(t);
        } else {
          const l = d || 1;
          move = { x: (t.x - p.x) / l, y: (t.y - p.y) / l };
        }
      }
    }
    if (this.just('interact')) {
      const t = w.nearestTarget(2.2);
      if (t) w.tryInteract(t);
    }
    // contextual hint
    const near = w.nearestTarget(2.2);
    const hint = near ? `[G] ${'def' in near && 'talk' in near.def ? `Nói chuyện: ${near.def.name}` : (near as InteractableObj).label}` : null;
    if (hint !== this.hintText) {
      this.hintText = hint;
      w.session.bus.emit('ui:hint', { text: hint });
    }
    let skill = -1;
    if (this.just('skill1')) skill = 0;
    else if (this.just('skill2')) skill = 1;
    else if (this.just('skill3')) skill = 2;
    else if (this.rmbPressed) skill = 3;
    this.rmbPressed = false;
    let quick = -1;
    if (this.just('quick1')) quick = 0;
    else if (this.just('quick2')) quick = 1;
    else if (this.just('quick3')) quick = 2;
    return {
      moveX: move.x,
      moveY: move.y,
      aimX: aim.x,
      aimY: aim.y,
      attack: this.lmb && !this.clickConsumed,
      skill,
      artifact: this.just('artifact'),
      dodge: this.just('dodge'),
      meditate: this.just('meditate'),
      quick,
    };
  }
}
