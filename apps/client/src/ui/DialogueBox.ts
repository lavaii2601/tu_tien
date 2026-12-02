import { NPCS } from '@tmvd/shared';
import { portraitUrl } from '../art/portrait';
import { activeClassAppearance, classPortrait } from '../art/classArt';
import { dollPortrait, dollReady, playerDoll } from '../art/maTuDoll';
import { clear, h } from './dom';
import type { UIManager } from './UIManager';

const GLYPH_SPEAKERS: Record<string, string> = {
  'Vô Tự Thiên Thư': '書', 'Thiên Đạo': '天', 'Vô Danh Kiếm Linh': '劍', 'Tiếng nói trong đầu': '狐', 'Giọng nói trong đầu': '狐',
};

/** Renders the DialogueSystem's current node; typewriter text; number keys pick choices. */
export class DialogueBox {
  readonly el: HTMLElement;
  private typing: ReturnType<typeof setInterval> | null = null;
  private fullText = '';
  private textEl: HTMLElement | null = null;

  constructor(private readonly ui: UIManager) {
    this.el = h('div', { class: 'dialogue', style: { display: 'none' } });
    ui.root.appendChild(this.el);
  }

  get open(): boolean {
    return this.el.style.display !== 'none';
  }

  render(): void {
    const s = this.ui.session!;
    const v = s.dialogue.view();
    if (!v) {
      this.hide();
      return;
    }
    this.el.style.display = 'block';
    const narr = v.narration;
    let avatar: HTMLElement | null = null;
    if (!narr) {
      let src: string | null = null;
      if (v.speakerId && NPCS[v.speakerId]) {
        const n = NPCS[v.speakerId]!;
        src = portraitUrl(`npc:${n.id}`, n.look, n.creature);
      } else if (v.speaker === s.state.character.name) {
        const look = s.playerLook();
        const appearance = activeClassAppearance(s.state);
        const doll = dollReady() ? playerDoll(s.state) : null;
        src = appearance ? classPortrait(appearance) : (doll && dollPortrait(doll)) || portraitUrl(`player:${JSON.stringify(look)}`, look);
      }
      avatar = h('div', { class: 'who' },
        h('div', { class: 'av' }, src ? h('img', { src, alt: '', style: { width: '100%', height: '100%' } }) : GLYPH_SPEAKERS[v.speaker] ?? v.speaker.slice(0, 1)),
        h('div', { class: 'nm' }, v.speaker));
    }
    this.textEl = h('div', { class: 'text' });
    const choices = v.choices.length
      ? h('div', { class: 'choices' }, v.choices.map((c, i) => h('button', {
        class: `choice ${c.tag ?? ''}`, disabled: !c.enabled,
        onclick: (e: Event) => { e.stopPropagation(); this.choose(i); },
      }, h('span', { class: 'num' }, `${i + 1}.`), c.text, c.hint ? h('span', { class: 'lock' }, `(${c.hint})`) : null)))
      : null;
    const box = h('div', { class: `box ${narr ? 'narr' : ''}`, onclick: () => this.advance() }, avatar, this.textEl, choices, choices ? null : h('div', { class: 'cont' }, '▼ Space'));
    clear(this.el).append(box);
    this.typeText(v.text);
  }

  private typeText(text: string): void {
    if (this.typing) clearInterval(this.typing);
    const el = this.textEl!;
    if (text === this.fullText) {
      // Same line (now showing reply choices): no need to type it again.
      el.textContent = text;
      return;
    }
    this.fullText = text;
    let i = 0;
    el.textContent = '';
    this.typing = setInterval(() => {
      i += 2;
      el.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(this.typing!);
        this.typing = null;
      }
    }, 16);
  }

  private finishTyping(): boolean {
    if (!this.typing) return false;
    clearInterval(this.typing);
    this.typing = null;
    if (this.textEl) this.textEl.textContent = this.fullText;
    return true;
  }

  advance(): void {
    if (this.finishTyping()) return;
    const s = this.ui.session!;
    if (s.dialogue.view()?.choices.length) return;
    s.dialogue.advance();
    this.render();
  }

  choose(i: number): void {
    this.finishTyping();
    const s = this.ui.session!;
    s.dialogue.choose(i);
    this.render();
  }

  hide(): void {
    if (this.typing) clearInterval(this.typing);
    this.typing = null;
    this.fullText = '';
    this.el.style.display = 'none';
    clear(this.el);
  }

  onKey(e: KeyboardEvent): boolean {
    if (!this.open) return false;
    if (e.key === ' ' || e.key === 'Enter') {
      this.advance();
      return true;
    }
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 9) {
      const v = this.ui.session!.dialogue.view();
      if (v && v.choices[n - 1]?.enabled) this.choose(n - 1);
      return true;
    }
    return e.key !== 'Escape';
  }
}
