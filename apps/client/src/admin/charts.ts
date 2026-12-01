import { h } from '../ui/dom';

/**
 * Small chart kit for the admin dashboard (plain DOM + SVG, no library).
 * Colors come from CSS custom properties in admin.css; values validated for both themes.
 * Every chart has a hover/focus tooltip and a table twin (the card's "Bảng" toggle).
 */

const fmt = (n: number) => n.toLocaleString('vi-VN');
const SVG = 'http://www.w3.org/2000/svg';

// ------------------------------------------------------------------ tooltip

let tipEl: HTMLElement | null = null;

function tip(): HTMLElement {
  if (!tipEl) {
    tipEl = h('div', { class: 'tip', role: 'tooltip' });
    document.body.append(tipEl);
  }
  return tipEl;
}

/** Value leads (strong), label follows (secondary). */
export function showTip(target: Element, value: string, label: string, extra?: string): void {
  const t = tip();
  t.replaceChildren(h('strong', null, value), h('span', null, label), ...(extra ? [h('em', null, extra)] : []));
  t.style.display = 'block';
  const r = target.getBoundingClientRect();
  const tw = t.offsetWidth;
  const th = t.offsetHeight;
  const x = Math.min(window.innerWidth - tw - 8, Math.max(8, r.left + r.width / 2 - tw / 2));
  const above = r.top - th - 8;
  t.style.left = `${x}px`;
  t.style.top = `${above > 8 ? above : r.bottom + 8}px`;
}

export function hideTip(): void {
  if (tipEl) tipEl.style.display = 'none';
}

function hoverable(el: Element, value: string, label: string, extra?: string): void {
  el.setAttribute('tabindex', '0');
  el.setAttribute('aria-label', `${label}: ${value}${extra ? `, ${extra}` : ''}`);
  const show = () => showTip(el, value, label, extra);
  el.addEventListener('pointerenter', show);
  el.addEventListener('focus', show);
  el.addEventListener('pointerleave', hideTip);
  el.addEventListener('blur', hideTip);
}

// --------------------------------------------------------------- containers

export interface Column<T> {
  head: string;
  cell: (row: T) => string | number | Node;
  num?: boolean;
}

export function table<T>(rows: T[], cols: Column<T>[]): HTMLElement {
  return h('div', { class: 'table-wrap' },
    h('table', { class: 'data' },
      h('thead', null, h('tr', null, cols.map((c) => h('th', { class: c.num ? 'num' : '' }, c.head)))),
      h('tbody', null, rows.map((r) => h('tr', null, cols.map((c) => {
        const v = c.cell(r);
        return h('td', { class: c.num ? 'num' : '' }, typeof v === 'number' ? fmt(v) : v);
      }))))));
}

export interface CardOpts {
  title: string;
  subtitle?: string;
  legend?: { label: string; color: string }[];
  chart: () => HTMLElement;
  table: () => HTMLElement;
  wide?: boolean;
}

/** Card with title, optional legend, and a chart ⇄ table toggle. */
export function chartCard(o: CardOpts): HTMLElement {
  const body = h('div', { class: 'card-body' });
  let asTable = false;
  const toggle = h('button', { class: 'ghost small', type: 'button', 'aria-pressed': 'false' }, 'Bảng');
  const render = () => {
    body.replaceChildren(asTable ? o.table() : o.chart());
    toggle.textContent = asTable ? 'Biểu đồ' : 'Bảng';
    toggle.setAttribute('aria-pressed', String(asTable));
  };
  toggle.addEventListener('click', () => {
    asTable = !asTable;
    hideTip();
    render();
  });
  render();
  return h('section', { class: `card${o.wide ? ' wide' : ''}` },
    h('header', { class: 'card-head' },
      h('div', null, h('h3', null, o.title), o.subtitle ? h('p', { class: 'muted' }, o.subtitle) : null),
      toggle),
    o.legend && o.legend.length > 1
      ? h('ul', { class: 'legend' }, o.legend.map((l) => h('li', null, h('i', { style: { background: l.color } }), l.label)))
      : null,
    body);
}

export function statTile(label: string, value: number | string, note?: string): HTMLElement {
  return h('div', { class: 'stat' },
    h('div', { class: 'stat-label' }, label),
    h('div', { class: 'stat-value' }, typeof value === 'number' ? fmt(value) : value),
    note ? h('div', { class: 'stat-note' }, note) : null);
}

// -------------------------------------------------------- horizontal bars

export interface BarRow {
  label: string;
  value: number;
  /** CSS color (custom property) for this bar; defaults to the single-series hue. */
  color?: string;
  /** Extra tooltip line, e.g. a share. */
  extra?: string;
}

/**
 * One bar per row on a shared baseline: name · bar · value at the tip.
 * Bars are ≤ 14px thick with a 4px rounded data-end, square at the baseline.
 */
export function barList(rows: BarRow[], opts: { empty?: string } = {}): HTMLElement {
  const max = Math.max(0, ...rows.map((r) => r.value));
  if (!rows.length || max === 0) return h('p', { class: 'empty' }, opts.empty ?? 'Chưa có dữ liệu trong khoảng thời gian này.');
  return h('div', { class: 'bars' }, rows.map((r) => {
    const row = h('div', { class: 'bar-row' },
      h('span', { class: 'bar-label', title: r.label }, r.label),
      h('span', { class: 'bar-track' },
        r.value > 0 ? h('i', { style: { width: `${(r.value / max) * 100}%`, background: r.color ?? 'var(--series-1)' } }) : null),
      h('span', { class: 'bar-value' }, fmt(r.value)));
    hoverable(row, fmt(r.value), r.label, r.extra);
    return row;
  }));
}

// ----------------------------------------------------------- column chart

export interface ColumnPoint {
  /** Short axis label (e.g. 01/12). */
  tick: string;
  /** Full label for the tooltip (e.g. Thứ hai, 01/12/2026). */
  label: string;
  value: number;
}

function niceStep(max: number): number {
  if (max <= 5) return 1;
  const raw = max / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const m = raw / pow;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
}

/**
 * Single-series column chart (SVG), redrawn on resize so text never scales.
 * Labels: the tallest column and the latest one get a value on the cap; the rest via tooltip/table.
 */
export function columnChart(points: ColumnPoint[]): HTMLElement {
  const host = h('div', { class: 'col-chart' });
  const draw = () => {
    const width = Math.max(280, host.clientWidth || 600);
    const height = 220;
    const pad = { l: 34, r: 8, t: 22, b: 26 };
    const pw = width - pad.l - pad.r;
    const ph = height - pad.t - pad.b;
    const maxV = Math.max(0, ...points.map((p) => p.value));
    const step = niceStep(Math.max(1, maxV));
    const top = Math.max(step, Math.ceil(maxV / step) * step);
    const y = (v: number) => pad.t + ph - (v / top) * ph;
    const slot = pw / Math.max(1, points.length);
    const bw = Math.max(2, Math.min(24, slot - 2));

    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Biểu đồ cột');
    const el = (tag: string, attrs: Record<string, string | number>, text?: string) => {
      const n = document.createElementNS(SVG, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      if (text !== undefined) n.textContent = text;
      svg.append(n);
      return n;
    };

    // grid + y ticks (hairline, solid)
    for (let v = 0; v <= top; v += step) {
      el('line', { x1: pad.l, x2: width - pad.r, y1: y(v), y2: y(v), class: v === 0 ? 'axis' : 'gridline' });
      el('text', { x: pad.l - 6, y: y(v) + 4, class: 'tick', 'text-anchor': 'end' }, fmt(v));
    }
    // x ticks: thin out so labels never collide
    const every = Math.max(1, Math.ceil(points.length / Math.max(1, Math.floor(pw / 46))));
    const maxIdx = points.reduce((bi, p, i) => (p.value > points[bi]!.value ? i : bi), 0);
    points.forEach((p, i) => {
      const cx = pad.l + slot * i + slot / 2;
      if ((points.length - 1 - i) % every === 0) el('text', { x: cx, y: height - 8, class: 'tick', 'text-anchor': 'middle' }, p.tick);
      if (p.value > 0) {
        const x0 = cx - bw / 2;
        const y0 = y(p.value);
        const r = Math.min(4, bw / 2, y(0) - y0);
        el('path', {
          class: 'col',
          d: `M${x0},${y(0)} V${y0 + r} Q${x0},${y0} ${x0 + r},${y0} H${x0 + bw - r} Q${x0 + bw},${y0} ${x0 + bw},${y0 + r} V${y(0)} Z`,
        });
        if (i === maxIdx || i === points.length - 1) el('text', { x: cx, y: y0 - 6, class: 'cap', 'text-anchor': 'middle' }, fmt(p.value));
      }
      // Hit target = the whole slot (taller and wider than the mark).
      const hit = el('rect', { x: pad.l + slot * i, y: pad.t, width: slot, height: ph, class: 'hit' });
      hoverable(hit, fmt(p.value), p.label);
    });
    host.replaceChildren(svg);
  };
  new ResizeObserver(() => draw()).observe(host);
  queueMicrotask(draw);
  return host;
}
