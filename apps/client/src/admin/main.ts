import './admin.css';
import { h } from '../ui/dom';
import { AdminApi, type AdminUser } from './api';
import { hideTip } from './charts';
import { accountsView, auditView, charactersView, overviewView, type Ctx } from './views';

/**
 * Admin dashboard (/admin/). Plain DOM, hash routes:
 *   #/overview · #/accounts · #/characters · #/audit
 * All data comes from /api/admin/*, which re-checks the admin role on every request.
 */

const root = document.getElementById('admin')!;
const api = new AdminApi();

const ROUTES: { path: string; label: string; view: (ctx: Ctx) => HTMLElement }[] = [
  { path: '/overview', label: 'Tổng quan', view: overviewView },
  { path: '/accounts', label: 'Tài khoản', view: accountsView },
  { path: '/characters', label: 'Nhân vật', view: charactersView },
  { path: '/audit', label: 'Nhật ký', view: auditView },
];

const brand = (sub = true) => h('div', { class: 'brand' }, h('span', { class: 'glyph', 'aria-hidden': 'true' }, '天'),
  h('span', null, 'Thiên Mệnh Vô Danh', sub ? h('small', null, ' · Quản trị') : null));

function showLogin(message = ''): void {
  hideTip();
  document.title = 'Đăng nhập · Quản trị';
  const user = h('input', { class: 'field', id: 'u', autocomplete: 'username', required: true }) as HTMLInputElement;
  const pass = h('input', { class: 'field', id: 'p', type: 'password', autocomplete: 'current-password', required: true }) as HTMLInputElement;
  const remember = h('input', { type: 'checkbox', id: 'r' }) as HTMLInputElement;
  const err = h('div', { class: 'err', role: 'alert' }, message);
  const submit = h('button', { class: 'primary', type: 'submit' }, 'Đăng nhập') as HTMLButtonElement;
  const form = h('form', { class: 'login' },
    brand(),
    h('label', { for: 'u' }, 'Tên đăng nhập'), user,
    h('label', { for: 'p' }, 'Mật khẩu'), pass,
    h('label', { class: 'check', for: 'r' }, remember, 'Ghi nhớ trên máy này'),
    err, submit,
    h('p', { class: 'hint' }, 'Dùng tài khoản game đã được cấp quyền quản trị. Quyền được cấp từ phía máy chủ — xem mục Quản trị trong README.'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submit.disabled = true;
    err.textContent = '';
    try {
      const u = await api.login(user.value.trim(), pass.value, remember.checked);
      showShell(u);
    } catch (e2) {
      err.textContent = e2 instanceof Error ? e2.message : String(e2);
      submit.disabled = false;
    }
  });
  root.replaceChildren(h('div', { class: 'login-wrap' }, form));
  user.focus();
}

let current: AdminUser | null = null;

function showShell(user: AdminUser): void {
  current = user;
  if (!location.hash.startsWith('#/')) history.replaceState(null, '', '#/overview');
  render();
}

function render(): void {
  if (!current) return;
  hideTip();
  const path = location.hash.slice(1) || '/overview';
  const route = ROUTES.find((r) => r.path === path) ?? ROUTES[0]!;
  document.title = `${route.label} · Quản trị · Thiên Mệnh Vô Danh`;
  const ctx: Ctx = { api, go: (p) => { location.hash = p; } };
  const tabs = h('nav', { class: 'tabs', 'aria-label': 'Mục quản trị' }, ROUTES.map((r) =>
    h('a', { href: `#${r.path}`, class: r === route ? 'on' : '', 'aria-current': r === route ? 'page' : null }, r.label)));
  root.replaceChildren(
    h('header', { class: 'topbar' }, brand(), tabs,
      h('div', { class: 'who' },
        h('span', { class: 'muted' }, current.username),
        h('a', { href: '/', class: 'muted' }, 'Vào game'),
        h('button', { class: 'small', type: 'button', onclick: () => { api.logout(); current = null; showLogin(); } }, 'Đăng xuất'))),
    h('main', null, route.view(ctx)));
}

window.addEventListener('hashchange', render);
api.onAuthLost = (msg) => {
  current = null;
  showLogin(msg);
};

if (api.token) {
  api.me().then(showShell).catch((e: unknown) => showLogin(e instanceof Error ? e.message : ''));
} else {
  showLogin();
}
