import { ELEMENT_INFO, SPIRIT_ROOTS, SPIRIT_ROOT_IDS, STAT_INFO, formatStatBonus, getItem, RARITY_INFO, type StatKey } from '@tmvd/shared';
import type { PartyInvite } from '@tmvd/shared';
import type { CinematicLine, TutorialPayload } from '../core/events';
import { clear, h } from './dom';
import type { UIManager } from './UIManager';

/** Spirit-root test: the player picks the qi that resonates (trade-offs shown). */
export function spiritRootModal(ui: UIManager, onPick: (id: (typeof SPIRIT_ROOT_IDS)[number]) => void): HTMLElement {
  const el = h('div', { class: 'overlay' },
    h('div', { class: 'panel', style: { position: 'relative', width: 'min(980px, 94vw)', maxHeight: '90vh' } },
      h('div', { class: 'panel-head' }, h('span', { class: 'seal' }, '靈'), h('h2', null, 'Trắc Linh Thạch — linh khí nào cộng hưởng với ngươi?')),
      h('div', { class: 'panel-body' },
        h('p', { class: 'muted', style: { marginTop: 0, fontSize: '13px' } }, 'Phiến đá sáng lên tám sắc. Hãy chọn sắc màu ngươi cảm thấy gần gũi nhất. Linh căn biến dị mạnh ở một mặt nhưng tu luyện chậm hơn — không có linh căn nào mạnh tuyệt đối.'),
        h('div', { class: 'roots' }, SPIRIT_ROOT_IDS.map((id) => {
          const r = SPIRIT_ROOTS[id];
          const col = ELEMENT_INFO[r.element].color;
          return h('div', { class: `root ${r.mutated ? 'mut' : ''}`, onclick: () => { el.remove(); onPick(id); ui.onPanelChange(); } },
            h('div', { class: 'gl', style: { color: col, textShadow: `0 0 18px ${col}` } }, ELEMENT_INFO[r.element].glyph),
            h('div', { class: 'nm', style: { color: col } }, r.name),
            h('div', { class: 'muted', style: { fontSize: '11px', textAlign: 'center' } }, `Tốc độ tu luyện ×${r.cultivationMul}`),
            h('ul', null, r.pros.map((p) => h('li', { class: 'pro' }, p)), r.cons.map((c) => h('li', { class: 'con' }, c))));
        })))));
  ui.root.appendChild(el);
  return el;
}

export function deathModal(ui: UIManager, onRespawn: () => void): HTMLElement {
  const el = h('div', { class: 'overlay' },
    h('div', { class: 'death' },
      h('h1', null, 'Thân Tử Đạo Tiêu'),
      h('p', { class: 'muted' }, 'Kinh mạch đứt đoạn, nguyên thần suýt tan… Thiên Thư lật một trang, như chưa muốn khép lại.'),
      h('button', { class: 'btn primary', onclick: () => { el.remove(); onRespawn(); ui.onPanelChange(); } }, 'Hồi sinh tại điểm an toàn')));
  ui.root.appendChild(el);
  return el;
}

export function tutorialModal(ui: UIManager, data: TutorialPayload, onClose: () => void): HTMLElement {
  const close = () => { el.remove(); onClose(); };
  const el = h('div', { class: 'overlay tutorial-overlay' },
    h('div', { class: 'panel center tutorial-card' },
      h('div', { class: 'panel-head' }, h('span', { class: 'seal' }, '?'), h('h2', null, data.title)),
      h('div', { class: 'panel-body' },
        h('p', { class: 'tutorial-body' }, data.body),
        data.classNote ? h('div', { class: 'tutorial-class-note' }, data.classNote) : null,
        h('ul', { class: 'tutorial-tips' }, data.tips.map((tip) => h('li', null, tip))),
        h('div', { class: 'tutorial-actions' },
          h('span', { class: 'muted' }, 'Có thể xem lại gợi ý class trong Menu.'),
          h('button', { class: 'btn primary', onclick: close }, 'Đã hiểu')))));
  ui.root.appendChild(el);
  return el;
}

export function partyInviteModal(ui: UIManager, invite: PartyInvite, onAccept: () => void, onDecline: () => void): HTMLElement {
  const finish = (accept: boolean) => {
    el.remove();
    if (accept) onAccept(); else onDecline();
  };
  const el = h('div', { class: 'overlay party-invite-overlay' },
    h('div', { class: 'panel center party-invite-card' },
      h('div', { class: 'panel-head' }, h('span', { class: 'seal' }, '組'), h('h2', null, 'Lời mời tổ đội')),
      h('div', { class: 'panel-body' },
        h('p', null, h('b', { class: 'gold' }, invite.fromName), ' muốn cùng bạn lập tổ đội.'),
        h('div', { class: 'tutorial-actions' },
          h('button', { class: 'btn', onclick: () => finish(false) }, 'Từ chối'),
          h('button', { class: 'btn jade', onclick: () => finish(true) }, 'Đồng ý')))));
  ui.root.appendChild(el);
  return el;
}

/** Full-screen story card sequence (chapter end). */
export class Cinematic {
  readonly el: HTMLElement;
  private idx = -1;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly lineEl: HTMLElement;

  constructor(private readonly ui: UIManager, private readonly lines: CinematicLine[], private readonly onDone?: () => void) {
    this.lineEl = h('div', { class: 'line' });
    this.el = h('div', { class: 'cinematic', onclick: () => this.next() }, this.lineEl, h('div', { class: 'skip' }, 'Bấm để tiếp tục'));
    ui.root.appendChild(this.el);
    this.next();
  }

  next(): void {
    if (this.timer) clearTimeout(this.timer);
    this.idx++;
    const l = this.lines[this.idx];
    if (!l) {
      this.close();
      return;
    }
    this.lineEl.classList.remove('show');
    setTimeout(() => {
      this.lineEl.className = `line ${l.style ?? 'narration'}`;
      this.lineEl.textContent = l.text;
      requestAnimationFrame(() => this.lineEl.classList.add('show'));
    }, 350);
    this.timer = setTimeout(() => this.next(), (l.hold ?? 4) * 1000 + 700);
  }

  close(): void {
    if (this.timer) clearTimeout(this.timer);
    this.el.remove();
    this.ui.cinematic = null;
    this.ui.onPanelChange();
    this.onDone?.();
  }
}

/** Item tooltip content. */
export function itemTooltip(el: HTMLElement, id: string, equippedId?: string | null, levelOk = true): void {
  const d = getItem(id);
  const lines: HTMLElement[] = [];
  const statLines = (stats?: Partial<Record<StatKey, number>>, pct = false) =>
    Object.entries(stats ?? {}).map(([k, v]) => h('div', { class: `st ${(v ?? 0) < 0 ? 'neg' : ''}` }, formatStatBonus(k as StatKey, v ?? 0, pct)));
  lines.push(...statLines(d.stats), ...statLines(d.pct, true));
  if (d.weapon && d.weapon.element !== 'none') lines.push(h('div', { class: 'st' }, `Thuộc tính: ${ELEMENT_INFO[d.weapon.element].name}`));
  if (d.artifactSkill) lines.push(h('div', { class: 'st' }, 'Kích hoạt (R): xem bảng Công Pháp'));
  if (d.use) {
    const u = d.use;
    if (u.heal) lines.push(h('div', { class: 'st' }, `Hồi ${Math.round(u.heal * 100)}% khí huyết`));
    if (u.mana) lines.push(h('div', { class: 'st' }, `Hồi ${Math.round(u.mana * 100)}% linh lực`));
    if (u.tuVi) lines.push(h('div', { class: 'st' }, `+${u.tuVi} tu vi`));
  }
  const cmp = equippedId && equippedId !== id ? getItem(equippedId) : null;
  clear(el).append(h('div', null,
    h('h4', { class: `r-${d.rarity}` }, d.name),
    h('div', { class: 'ty' }, `${RARITY_INFO[d.rarity].name} · ${TYPE_NAMES[d.type]}${d.levelReq ? ` · Yêu cầu cảnh giới ${d.levelReq}` : ''}`),
    ...lines,
    h('div', { class: 'ds' }, d.desc),
    !levelOk ? h('div', { class: 'st neg' }, 'Cảnh giới chưa đủ') : null,
    cmp ? h('div', { class: 'cmp' }, `Đang dùng: ${cmp.name} (${Object.entries(cmp.stats ?? {}).map(([k, v]) => `${STAT_INFO[k as StatKey].name} ${v}`).join(', ')})`) : null,
    d.price > 0 ? h('div', { class: 'cmp' }, `Giá trị: ${d.price} linh thạch`) : null));
}

const TYPE_NAMES = {
  weapon: 'Vũ khí', armor: 'Y phục', head: 'Phát quan', boots: 'Hài', accessory: 'Ngọc bội', artifact: 'Pháp bảo',
  consumable: 'Đan dược', material: 'Nguyên liệu', quest: 'Vật phẩm nhiệm vụ', manual: 'Bí tịch',
} as const;
