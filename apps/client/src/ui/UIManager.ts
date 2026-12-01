import { ZONE_DEFS } from '@tmvd/shared';
import type { SaveService } from '../modules/save/SaveService';
import type { TutorialPayload } from '../core/events';
import type { GameSession } from '../session/GameSession';
import type { WorldApi } from '../world/WorldApi';
import { DialogueBox } from './DialogueBox';
import { h } from './dom';
import { Hud } from './Hud';
import { Cinematic, deathModal, itemTooltip, partyInviteModal, spiritRootModal, tutorialModal } from './Modals';
import { CharacterPanel, CodexPanel, InventoryPanel, MenuPanel, QuestPanel, ShopPanel, SkillPanel } from './panels';
import { TitleScreen, type TitleCallbacks } from './TitleScreen';

interface Panels {
  character: CharacterPanel;
  inventory: InventoryPanel;
  skills: SkillPanel;
  quests: QuestPanel;
  codex: CodexPanel;
  shop: ShopPanel;
  menu: MenuPanel;
}

/** Owns all DOM UI. Talks to the game only through GameSession events and the WorldApi. */
export class UIManager {
  session: GameSession | null = null;
  world: WorldApi | null = null;
  hud: Hud | null = null;
  dialogue: DialogueBox | null = null;
  panels!: Panels;
  shopId: string | null = null;
  cinematic: Cinematic | null = null;
  private title: TitleScreen | null = null;
  private readonly modals = new Set<HTMLElement>();
  private readonly tutorialQueue: TutorialPayload[] = [];
  private tutorialOpen: HTMLElement | null = null;
  private readonly tooltip: HTMLElement;
  private offs: (() => void)[] = [];
  private raf = 0;
  private lastT = 0;

  constructor(readonly root: HTMLElement) {
    this.tooltip = h('div', { class: 'tooltip', style: { display: 'none' } });
    document.body.appendChild(this.tooltip);
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  /* ───────── title ───────── */

  showTitle(saves: SaveService, cb: TitleCallbacks): void {
    this.hideTitle();
    this.title = new TitleScreen(this, saves, cb);
  }

  hideTitle(): void {
    this.title?.destroy();
    this.title = null;
  }

  /* ───────── in-game ───────── */

  attach(world: WorldApi): void {
    this.detach();
    this.world = world;
    this.session = world.session;
    const s = world.session;
    this.hud = new Hud(this);
    this.dialogue = new DialogueBox(this);
    this.panels = {
      character: new CharacterPanel(this),
      inventory: new InventoryPanel(this),
      skills: new SkillPanel(this),
      quests: new QuestPanel(this),
      codex: new CodexPanel(this),
      shop: new ShopPanel(this),
      menu: new MenuPanel(this),
    };
    const bus = s.bus;
    const on = <K extends Parameters<typeof bus.on>[0]>(k: K, fn: Parameters<typeof bus.on<K>>[1]) => this.offs.push(bus.on(k, fn));
    on('toast', (e) => this.hud?.toast(e.text, e.kind));
    on('ui:zoneTitle', (e) => this.hud?.showZoneTitle(e.name, e.subtitle));
    on('ui:hint', (e) => this.hud?.setHint(e.text));
    on('ui:tribulation', (e) => this.hud?.setTribulation(e.open, e.text));
    on('ui:tutorial', (e) => this.enqueueTutorial(e));
    on('party:invite', (invite) => {
      const m = partyInviteModal(this, invite, () => {
        this.modals.delete(m);
        s.realtime.accept(invite);
        this.onPanelChange();
      }, () => {
        this.modals.delete(m);
        s.realtime.decline(invite);
        this.onPanelChange();
      });
      this.modals.add(m);
      this.onPanelChange();
    });
    on('party:updated', () => this.hud?.buildParty());
    on('boss:start', (e) => this.hud?.bossStart(e.name, e.title));
    on('boss:update', (e) => this.hud?.bossUpdate(e.ratio, e.phase));
    on('boss:end', () => this.hud?.bossEnd());
    on('ui:dialogue', () => {
      this.closeAll();
      this.dialogue?.render();
      this.onPanelChange();
    });
    on('dialogue:ended', () => {
      setTimeout(() => {
        if (!s.dialogue.active) this.dialogue?.hide();
        else this.dialogue?.render();
        this.onPanelChange();
      }, 0);
    });
    on('ui:shop', (e) => {
      this.shopId = e.id;
      this.panels.shop.open();
      this.panels.inventory.open();
      this.panels.shop.render();
    });
    on('ui:open', (e) => {
      const p = (this.panels as unknown as Record<string, { open: () => void }>)[e.panel];
      p?.open();
    });
    on('ui:spiritRoot', () => {
      if (this.root.querySelector('.roots')) return;
      const m = spiritRootModal(this, (id) => {
        this.modals.delete(m);
        this.world?.chooseSpiritRoot(id);
      });
      this.modals.add(m);
      this.onPanelChange();
    });
    on('ui:cinematic', (e) => {
      this.closeAll();
      this.cinematic = new Cinematic(this, e.lines, e.onDone);
      this.onPanelChange();
    });
    on('player:died', () => {
      const m = deathModal(this, () => {
        this.modals.delete(m);
        this.world?.respawn();
      });
      this.modals.add(m);
      this.onPanelChange();
    });
    const refreshSkills = () => {
      this.hud?.buildSkillbar();
      this.panels.skills.refresh();
    };
    on('skills:changed', refreshSkills);
    on('equipment:changed', () => {
      refreshSkills();
      this.panels.inventory.refresh();
      this.panels.character.refresh();
    });
    on('inventory:changed', () => {
      this.hud?.buildSkillbar();
      this.panels.inventory.refresh();
    });
    on('currency:changed', () => {
      this.panels.inventory.refresh();
      this.panels.shop.refresh();
    });
    on('stats:changed', () => this.panels.character.refresh());
    on('quest:updated', () => this.panels.quests.refresh());
    on('quest:completed', () => this.panels.quests.refresh());
    on('codex:unlocked', () => this.panels.codex.refresh());
    on('realm:changed', () => this.panels.character.refresh());
    this.lastT = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.1, (t - this.lastT) / 1000);
      this.lastT = t;
      this.hud?.update(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  detach(): void {
    cancelAnimationFrame(this.raf);
    for (const off of this.offs) off();
    this.offs = [];
    this.hud?.destroy();
    this.hud = null;
    this.dialogue?.hide();
    this.dialogue?.el.remove();
    this.dialogue = null;
    if (this.panels) for (const p of Object.values(this.panels)) p.destroy();
    for (const m of this.modals) m.remove();
    this.modals.clear();
    this.tutorialQueue.length = 0;
    this.tutorialOpen = null;
    this.cinematic?.el.remove();
    this.cinematic = null;
    this.world = null;
    this.session = null;
    this.hideTooltip();
  }

  isBlocking(): boolean {
    if (!this.panels) return false;
    return Object.values(this.panels).some((p) => p.isOpen) || this.modals.size > 0 || !!this.cinematic || !!this.dialogue?.open;
  }

  onPanelChange(): void {
    this.world?.setUiBlocking(this.isBlocking());
  }

  closeAll(): void {
    if (!this.panels) return;
    for (const p of Object.values(this.panels)) p.close();
    this.shopId = null;
  }

  refreshAll(): void {
    if (!this.panels) return;
    for (const p of Object.values(this.panels)) p.refresh();
    this.hud?.buildSkillbar();
  }

  zoneName(): string {
    const id = this.session?.state.character.position.zone ?? '';
    return ZONE_DEFS[id]?.name ?? '';
  }

  bindTooltip(el: HTMLElement, itemId: string): void {
    el.addEventListener('mouseenter', () => {
      const s = this.session;
      if (!s) return;
      const slot = s.equipment.slotFor(itemId);
      const equipped = slot ? s.equipment.slots[slot]?.id ?? null : null;
      itemTooltip(this.tooltip, itemId, equipped);
      this.tooltip.style.display = 'block';
    });
    el.addEventListener('mousemove', (e) => {
      const r = this.tooltip.getBoundingClientRect();
      const x = Math.min(window.innerWidth - r.width - 8, e.clientX + 16);
      const y = Math.min(window.innerHeight - r.height - 8, e.clientY + 12);
      this.tooltip.style.left = `${x}px`;
      this.tooltip.style.top = `${y}px`;
    });
    el.addEventListener('mouseleave', () => this.hideTooltip());
  }

  hideTooltip(): void {
    this.tooltip.style.display = 'none';
  }

  private enqueueTutorial(data: TutorialPayload): void {
    this.tutorialQueue.push(data);
    if (!this.tutorialOpen) this.openNextTutorial();
  }

  private openNextTutorial(): void {
    const data = this.tutorialQueue.shift();
    if (!data) {
      this.tutorialOpen = null;
      this.onPanelChange();
      return;
    }
    const modal = tutorialModal(this, data, () => {
      this.modals.delete(modal);
      this.tutorialOpen = null;
      this.openNextTutorial();
    });
    this.tutorialOpen = modal;
    this.modals.add(modal);
    this.onPanelChange();
  }

  private onKey(e: KeyboardEvent): void {
    if (this.title || !this.world) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) {
      if (e.key === 'Escape') t.blur();
      return;
    }
    if (this.cinematic) {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') this.cinematic.next();
      e.preventDefault();
      return;
    }
    if (this.modals.size) return;
    if (this.dialogue?.onKey(e)) {
      e.preventDefault();
      return;
    }
    const key = e.key.toLowerCase();
    const map: Record<string, keyof Panels> = { c: 'character', i: 'inventory', k: 'skills', j: 'quests', b: 'codex' };
    if (key === 'escape') {
      const anyOpen = Object.values(this.panels).some((p) => p.isOpen);
      if (anyOpen) this.closeAll();
      else this.panels.menu.open();
      e.preventDefault();
      return;
    }
    const p = map[key];
    if (p) {
      if (p === 'codex' && !this.session?.inventory.has('thienThu')) {
        this.session?.toast('Ngươi chưa có Vô Tự Thiên Thư.', 'info');
        return;
      }
      this.panels[p].toggle();
      e.preventDefault();
    }
  }
}
