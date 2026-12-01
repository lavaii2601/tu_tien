import { clear, h } from './dom';
import type { UIManager } from './UIManager';

/** Base class for toggleable panels (inventory, skills, quests…). */
export abstract class Panel {
  readonly el: HTMLElement;
  protected readonly body: HTMLElement;
  isOpen = false;

  constructor(protected readonly ui: UIManager, title: string, seal: string, key: string, width: number, pos: { left?: string; right?: string; top?: string } = {}) {
    this.body = h('div', { class: 'panel-body' });
    this.el = h('div', { class: 'panel', style: { width: `${width}px`, left: pos.left ?? '50%', top: pos.top ?? '84px', right: pos.right, transform: pos.left || pos.right ? undefined : 'translateX(-50%)', display: 'none' } },
      h('div', { class: 'panel-head' },
        h('span', { class: 'seal' }, seal),
        h('h2', null, title),
        key ? h('span', { class: 'key' }, key) : null,
        h('span', { class: 'close', onclick: () => this.close() }, '×')),
      this.body);
    ui.root.appendChild(this.el);
  }

  open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.el.style.display = 'flex';
    this.render();
    this.ui.onPanelChange();
  }

  close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.el.style.display = 'none';
    this.ui.hideTooltip();
    this.ui.onPanelChange();
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  refresh(): void {
    if (this.isOpen) this.render();
  }

  protected reset(): HTMLElement {
    return clear(this.body);
  }

  abstract render(): void;

  destroy(): void {
    this.el.remove();
  }
}
