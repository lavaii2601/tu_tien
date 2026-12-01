import { h } from '../ui/dom';
import { hideTip } from './charts';

/** Shared bits of the admin UI: formatting, modal, drawer, toast, pager. */

export const fmt = (n: number) => n.toLocaleString('vi-VN');

export function fmtDate(iso: string | null, withTime = true): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('vi-VN', withTime
    ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const rtf = new Intl.RelativeTimeFormat('vi', { numeric: 'auto' });

export function relTime(iso: string | null): string {
  if (!iso) return 'Chưa bao giờ';
  const s = (Date.parse(iso) - Date.now()) / 1000;
  const a = Math.abs(s);
  if (a < 60) return 'Vừa xong';
  if (a < 3600) return rtf.format(Math.round(s / 60), 'minute');
  if (a < 86400) return rtf.format(Math.round(s / 3600), 'hour');
  if (a < 86400 * 30) return rtf.format(Math.round(s / 86400), 'day');
  return fmtDate(iso, false);
}

export function playTime(seconds: number): string {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} phút`;
  return `${Math.floor(m / 60)} giờ ${m % 60} phút`;
}

export function toast(text: string): void {
  const t = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}

export interface ModalOpts {
  title: string;
  body: (Node | string)[];
  confirm: string;
  danger?: boolean;
  /** Return a message to keep the modal open and show it as an error. */
  onConfirm: () => Promise<string | void>;
  /** Enable the confirm button only when this returns true (re-checked on input). */
  ready?: () => boolean;
}

export function modal(o: ModalOpts): void {
  const err = h('div', { class: 'err', role: 'alert' });
  const ok = h('button', { class: o.danger ? 'danger solid' : 'primary', type: 'submit' }, o.confirm) as HTMLButtonElement;
  const cancel = h('button', { type: 'button' }, 'Hủy');
  const form = h('form', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title },
    h('h3', null, o.title), ...o.body, err, h('div', { class: 'row' }, cancel, ok));
  const bg = h('div', { class: 'backdrop modal-bg' });
  const close = () => {
    bg.remove();
    form.remove();
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  const sync = () => {
    ok.disabled = o.ready ? !o.ready() : false;
  };
  form.addEventListener('input', sync);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (ok.disabled) return;
    ok.disabled = true;
    err.textContent = '';
    try {
      const msg = await o.onConfirm();
      if (msg) err.textContent = msg;
      else close();
    } catch (e2) {
      err.textContent = e2 instanceof Error ? e2.message : String(e2);
    }
    sync();
  });
  cancel.addEventListener('click', close);
  bg.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.append(bg, form);
  sync();
  (form.querySelector('input, textarea') as HTMLElement | null ?? ok).focus();
}

/** Right-hand drawer. Returns the body element to fill and a close function. */
export function drawer(title: Node, onClose?: () => void): { body: HTMLElement; close: () => void } {
  const body = h('div', { class: 'drawer-body' });
  const bg = h('div', { class: 'backdrop' });
  const closeBtn = h('button', { class: 'ghost', type: 'button', 'aria-label': 'Đóng' }, '✕');
  const panel = h('aside', { class: 'drawer', role: 'dialog', 'aria-modal': 'true' },
    h('div', { class: 'drawer-head' }, title, closeBtn), body);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !document.querySelector('.modal')) close();
  };
  const close = () => {
    hideTip();
    bg.remove();
    panel.remove();
    document.removeEventListener('keydown', onKey);
    onClose?.();
  };
  closeBtn.addEventListener('click', close);
  bg.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.append(bg, panel);
  closeBtn.focus();
  return { body, close };
}

export function pager(total: number, page: number, pageSize: number, unit: string, go: (page: number) => void): HTMLElement {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return h('div', { class: 'pager' },
    h('span', null, `${fmt(total)} ${unit} · Trang ${page}/${pages}`),
    h('button', { class: 'small', type: 'button', disabled: page <= 1, onclick: () => go(page - 1) }, '← Trước'),
    h('button', { class: 'small', type: 'button', disabled: page >= pages, onclick: () => go(page + 1) }, 'Sau →'));
}

export function debounce<A extends unknown[]>(fn: (...a: A) => void, ms: number): (...a: A) => void {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...a: A) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

export function errorBox(e: unknown): HTMLElement {
  return h('p', { class: 'err', role: 'alert' }, e instanceof Error ? e.message : String(e));
}
