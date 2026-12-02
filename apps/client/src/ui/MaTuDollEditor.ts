import {
  DEFAULT_DOLL, DOLL_BACK, DOLL_COUNTS, DOLL_HEAD, DOLL_HELD, DOLL_ORNAMENT, DOLL_WAIST, type DollData,
} from '@tmvd/shared';
import { DOLL_PALETTES, dollReady, loadDoll, partCanvas, renderDoll } from '../art/maTuDoll';
import { h } from './dom';
import './doll.css';

/**
 * "Tùy tạo dung mạo" for Ma Tu: builds a DollData from the hand-painted parts.
 * Used by character creation and by the K panel (change the look later).
 */

type Gender = 'nam' | 'nu';
type Tab = 'hair' | 'face' | 'outfit' | 'acc';

const TABS: { id: Tab; label: string; glyph: string }[] = [
  { id: 'hair', label: 'Tóc', glyph: '髮' },
  { id: 'face', label: 'Dung mạo', glyph: '容' },
  { id: 'outfit', label: 'Y phục', glyph: '衣' },
  { id: 'acc', label: 'Phụ kiện', glyph: '飾' },
];
const HAIR_NAMES = ['Bồng tóc', 'Xõa vai', 'Búi cao', 'Bím tóc', 'Đuôi ngựa', 'Kim quan', 'Song búi', 'Song đuôi'];
const OUTFIT_NAMES = ['Huyết Y', 'Tử Vân', 'Ám Hồng', 'Hắc Liên', 'Bạch Cốt', 'Hồ Cừu'];
const ACC_NAMES: Record<string, string> = {
  crown: 'Ma Miện', tiara: 'Kim Quan', lily: 'Bỉ Ngạn trâm', pin: 'Ngọc trâm', lily2: 'Huyết Hoa',
  cape: 'Áo choàng lông', scarf: 'Huyết khăn', gourd: 'Hồ lô', tassel: 'Ngọc bội', tassel2: 'Tua tử', bag: 'Túi gấm',
  sword: 'Huyết kiếm', blade: 'Trường kiếm', fan: 'Thiết phiến', scroll: 'Quyển trục', lantern: 'Đèn hồn', talisman: 'Phù chú',
};

const thumbs = new Map<string, string>();
function thumb(name: string, hair?: number, skin?: number): string {
  const key = `${name}|${hair}|${skin}`;
  let url = thumbs.get(key);
  if (!url) {
    url = partCanvas(name, hair, skin).toDataURL('image/png');
    thumbs.set(key, url);
  }
  return url;
}

const rand = (n: number) => Math.floor(Math.random() * n);
const pickOrNull = <T,>(list: readonly T[]): T | null => (Math.random() < 0.35 ? null : list[rand(list.length)]!);

export interface DollEditorOptions {
  doll: DollData;
  gender: Gender;
  onChange: (doll: DollData, gender: Gender) => void;
}

export class MaTuDollEditor {
  readonly el: HTMLElement;
  private doll: DollData;
  private gender: Gender;
  private tab: Tab = 'hair';
  private view: 'front' | 'back' = 'front';
  private error = '';

  constructor(private readonly o: DollEditorOptions) {
    this.el = h('div', { class: 'doll-editor' });
    this.doll = { ...o.doll };
    this.gender = o.gender;
    if (!dollReady()) {
      loadDoll().then(() => this.render(), (e: unknown) => { this.error = e instanceof Error ? e.message : String(e); this.render(); });
    }
    this.render();
  }

  get value(): DollData {
    return { ...this.doll };
  }

  private set(change: Partial<DollData>): void {
    this.doll = { ...this.doll, ...change };
    this.o.onChange(this.value, this.gender);
    this.render();
  }

  render(): void {
    const scrollTop = this.el.querySelector('.doll-options')?.scrollTop ?? 0;
    if (!dollReady()) {
      this.el.replaceChildren(h('p', { class: this.error ? 'err center' : 'muted center' }, this.error || 'Đang tải bộ phận ngoại hình…'));
      return;
    }
    const d = this.doll;
    const figure = renderDoll(d, this.view, 1.35);
    figure.classList.add('doll-figure');
    figure.setAttribute('role', 'img');
    figure.setAttribute('aria-label', this.view === 'front' ? 'Nhân vật — chính diện' : 'Nhân vật — sau lưng');

    const stage = h('section', { class: 'doll-stage', 'aria-label': 'Xem trước' },
      h('span', { class: 'customizer-kicker' }, 'MA TU · HUYẾT ẢNH'),
      figure,
      h('div', { class: 'doll-stage-tools' },
        h('div', { class: 'customizer-segment', role: 'group', 'aria-label': 'Hướng nhìn' }, (['front', 'back'] as const).map((v) => h('button', {
          type: 'button', class: this.view === v ? 'on' : '', 'aria-pressed': String(this.view === v),
          onclick: () => { this.view = v; this.render(); },
        }, v === 'front' ? 'Chính diện' : 'Sau lưng'))),
        h('button', { class: 'btn small', type: 'button', onclick: () => this.randomize() }, '⟳ Ngẫu nhiên'),
        h('button', { class: 'btn small ghost', type: 'button', onclick: () => this.set({ ...DEFAULT_DOLL }) }, 'Mặc định')));

    const tabs = h('div', { class: 'doll-tabs', role: 'tablist', 'aria-label': 'Nhóm tùy chỉnh' }, TABS.map((t) => h('button', {
      type: 'button', role: 'tab', 'aria-selected': String(this.tab === t.id), class: this.tab === t.id ? 'on' : '',
      onclick: () => { this.tab = t.id; this.render(); },
    }, h('span', { class: 'glyph', 'aria-hidden': 'true' }, t.glyph), t.label)));

    const options = h('div', { class: 'doll-options', role: 'tabpanel' }, this.panel());
    this.el.replaceChildren(stage, h('div', { class: 'doll-controls' },
      h('div', { class: 'doll-gender' }, h('span', null, 'Xưng hô'),
        h('div', { class: 'customizer-segment', role: 'group', 'aria-label': 'Giới tính' }, (['nam', 'nu'] as const).map((g) => h('button', {
          type: 'button', class: this.gender === g ? 'on' : '', 'aria-pressed': String(this.gender === g),
          onclick: () => { this.gender = g; this.o.onChange(this.value, g); this.render(); },
        }, g === 'nam' ? 'Nam tu' : 'Nữ tu')))),
      tabs, options));
    options.scrollTop = scrollTop;
  }

  private panel(): HTMLElement[] {
    const d = this.doll;
    switch (this.tab) {
      case 'hair':
        return [
          this.group('Kiểu tóc', range(DOLL_COUNTS.hair).map((n) => this.opt(d.hair === n, thumb(`hair.${n}.front`, d.hairColor, d.skin), HAIR_NAMES[n - 1]!, () => this.set({ hair: n }), 'tall'))),
          this.group('Màu tóc', [this.swatches(DOLL_PALETTES.hair, d.hairColor, (i) => this.set({ hairColor: i }), 'Màu tóc')]),
        ];
      case 'face':
        return [
          this.group('Sắc da', [this.swatches(DOLL_PALETTES.skin, d.skin, (i) => this.set({ skin: i }), 'Sắc da')]),
          this.group('Ánh mắt', range(DOLL_COUNTS.eyes).map((n) => this.opt(d.eyes === n, thumb(`eye.${n}.l`), `Mắt ${n}`, () => this.set({ eyes: n }), 'wide'))),
          this.group('Lông mày', range(DOLL_COUNTS.brows).map((n) => this.opt(d.brows === n, thumb(`brow.${n}.l`, d.hairColor), `Mày ${n}`, () => this.set({ brows: n }), 'wide'))),
          this.group('Khóe miệng', range(DOLL_COUNTS.mouth).map((n) => this.opt(d.mouth === n, thumb(`mouth.${n}`), `Miệng ${n}`, () => this.set({ mouth: n }), 'wide'))),
        ];
      case 'outfit':
        return [
          this.group('Áo', range(DOLL_COUNTS.outfit).map((n) => this.opt(d.top === n, thumb(`top.${n}`), OUTFIT_NAMES[n - 1]!, () => this.set({ top: n })))),
          this.group('Hạ y', range(DOLL_COUNTS.outfit).map((n) => this.opt(d.skirt === n, thumb(`skirt.${n}`), OUTFIT_NAMES[n - 1]!, () => this.set({ skirt: n })))),
          this.group('Đai lưng', [this.none(d.belt === 0, () => this.set({ belt: 0 })),
            ...range(DOLL_COUNTS.outfit).map((n) => this.opt(d.belt === n, thumb(`belt.${n}`), OUTFIT_NAMES[n - 1]!, () => this.set({ belt: n })))]),
          this.group('Giày', range(DOLL_COUNTS.outfit).map((n) => this.opt(d.boots === n, thumb(`boot.${n}.l`), OUTFIT_NAMES[n - 1]!, () => this.set({ boots: n })))),
        ];
      case 'acc':
        return [
          this.accGroup('Đầu', 'head', DOLL_HEAD, d.head, (v) => this.set({ head: v as DollData['head'] })),
          this.accGroup('Trâm cài', 'orn', DOLL_ORNAMENT, d.ornament, (v) => this.set({ ornament: v as DollData['ornament'] })),
          this.accGroup('Sau lưng', 'back', DOLL_BACK, d.back, (v) => this.set({ back: v as DollData['back'] })),
          this.accGroup('Bên hông', 'waist', DOLL_WAIST, d.waist, (v) => this.set({ waist: v as DollData['waist'] })),
          this.accGroup('Cầm tay', 'held', DOLL_HELD, d.held, (v) => this.set({ held: v as DollData['held'] })),
        ];
    }
  }

  private group(label: string, children: HTMLElement[]): HTMLElement {
    return h('section', { class: 'doll-group' }, h('h4', null, label), h('div', { class: 'doll-grid' }, children));
  }

  private accGroup(label: string, prefix: string, ids: readonly string[], current: string | null, set: (v: string | null) => void): HTMLElement {
    return this.group(label, [this.none(current === null, () => set(null)),
      ...ids.map((id) => this.opt(current === id, thumb(`${prefix}.${id}`), ACC_NAMES[id] ?? id, () => set(id)))]);
  }

  private opt(on: boolean, src: string, label: string, pick: () => void, shape = ''): HTMLElement {
    return h('button', {
      type: 'button', class: `doll-opt ${shape}${on ? ' on' : ''}`, 'aria-pressed': String(on), title: label, onclick: pick,
    }, h('span', { class: 'doll-thumb' }, h('img', { src, alt: '' })), h('span', { class: 'doll-label' }, label));
  }

  private none(on: boolean, pick: () => void): HTMLElement {
    return h('button', { type: 'button', class: `doll-opt${on ? ' on' : ''}`, 'aria-pressed': String(on), onclick: pick },
      h('span', { class: 'doll-thumb none', 'aria-hidden': 'true' }, '∅'), h('span', { class: 'doll-label' }, 'Không'));
  }

  private swatches(colors: readonly string[], selected: number, set: (i: number) => void, label: string): HTMLElement {
    return h('div', { class: 'customizer-swatches', role: 'group', 'aria-label': label }, colors.map((color, i) => h('button', {
      type: 'button', class: `customizer-swatch${selected === i ? ' on' : ''}`, style: { '--swatch': color },
      'aria-label': `${label} ${i + 1}`, 'aria-pressed': String(selected === i), onclick: () => set(i),
    })));
  }

  private randomize(): void {
    this.set({
      hair: 1 + rand(DOLL_COUNTS.hair), hairColor: rand(DOLL_COUNTS.hairColor), skin: rand(DOLL_COUNTS.skin),
      eyes: 1 + rand(DOLL_COUNTS.eyes), brows: 1 + rand(DOLL_COUNTS.brows), mouth: 1 + rand(DOLL_COUNTS.mouth),
      top: 1 + rand(DOLL_COUNTS.outfit), skirt: 1 + rand(DOLL_COUNTS.outfit), belt: rand(DOLL_COUNTS.outfit + 1), boots: 1 + rand(DOLL_COUNTS.outfit),
      head: pickOrNull(DOLL_HEAD), ornament: pickOrNull(DOLL_ORNAMENT), back: pickOrNull(DOLL_BACK),
      waist: pickOrNull(DOLL_WAIST), held: pickOrNull(DOLL_HELD),
    });
  }
}

function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1);
}
