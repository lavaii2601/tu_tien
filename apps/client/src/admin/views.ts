import {
  CLASSES, DAO_TAM_AXES, DAO_TAM_INFO, EQUIP_SLOTS, FACTIONS, ITEMS, QUESTS, SPIRIT_ROOTS, TECHNIQUES, ZONE_DEFS,
  daoTamTitle, realmNameOfLevel,
  type AdminAccount, type AdminCharacterDetail, type AdminCharacterRow, type AdminOverview, type AuditEntry, type CountRow,
  type DaoTamAxis,
} from '@tmvd/shared';
import { clear, h } from '../ui/dom';
import type { AdminApi } from './api';
import { barList, chartCard, columnChart, statTile, table, type BarRow } from './charts';
import { debounce, drawer, errorBox, fmt, fmtDate, modal, pager, playTime, relTime, toast } from './ui';

export interface Ctx {
  api: AdminApi;
  /** Navigate within the dashboard (updates the hash). */
  go: (route: string) => void;
}

const pct = (n: number, of: number) => (of > 0 ? Math.round((n / of) * 100) : 0);
const share = (rows: CountRow[]) => rows.reduce((s, r) => s + r.count, 0);

// =================================================================== overview

const RANGES: { days: number; label: string; phrase: string }[] = [
  { days: 7, label: '7 ngày', phrase: 'trong 7 ngày qua' },
  { days: 30, label: '30 ngày', phrase: 'trong 30 ngày qua' },
  { days: 90, label: '90 ngày', phrase: 'trong 90 ngày qua' },
  { days: 0, label: 'Tất cả', phrase: 'từ trước đến nay' },
];
let overviewDays = 30;

export function overviewView(ctx: Ctx): HTMLElement {
  const content = h('div');
  const stamp = h('span', { class: 'muted' });
  const seg = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Khoảng thời gian' });
  const load = async () => {
    for (const b of seg.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.days === String(overviewDays)));
    // Refetch keeps the frame: dim the previous render instead of clearing it.
    if (content.firstChild) content.classList.add('stale');
    try {
      const o = await ctx.api.overview(overviewDays);
      content.replaceChildren(renderOverview(o, ctx));
      stamp.textContent = `Cập nhật ${new Date(o.generatedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`;
    } catch (e) {
      content.replaceChildren(errorBox(e));
    }
    content.classList.remove('stale');
  };
  for (const r of RANGES) {
    seg.append(h('button', { type: 'button', 'data-days': String(r.days), onclick: () => { overviewDays = r.days; void load(); } }, r.label));
  }
  void load();
  return h('div', null,
    h('h2', null, 'Tổng quan'),
    h('p', { class: 'muted', style: { margin: '0' } }, 'Số liệu nhân vật tính trên các nhân vật có lưu trong khoảng thời gian đã chọn.'),
    h('div', { class: 'filters' }, seg, h('span', { class: 'spacer' }), stamp,
      h('button', { class: 'small', type: 'button', onclick: () => void load() }, 'Làm mới')),
    content);
}

function renderOverview(o: AdminOverview, ctx: Ctx): HTMLElement {
  const range = RANGES.find((r) => r.days === o.range.days) ?? RANGES[1]!;
  const inRange = o.characters.inRange;
  const rows = (list: CountRow[], color?: (r: CountRow) => string): BarRow[] => {
    const total = share(list);
    return list.map((r) => ({ label: r.label, value: r.count, color: color?.(r), extra: `${pct(r.count, total)}% nhân vật` }));
  };
  const countTable = (list: CountRow[], head: string) => () => {
    const total = share(list);
    return table(list, [
      { head, cell: (r) => r.label },
      { head: 'Nhân vật', cell: (r) => r.count, num: true },
      { head: 'Tỉ lệ', cell: (r) => `${pct(r.count, total)}%`, num: true },
    ]);
  };
  const ranked = (title: string, list: CountRow[], head: string) => chartCard({
    title, subtitle: `Nhân vật có lưu ${range.phrase}`,
    chart: () => barList(rows(list.filter((r) => r.count > 0))), table: countTable(list, head),
  });

  const firstQuest = o.mainQuests[0]?.count ?? 0;
  const days = o.signups.map((d) => {
    const dt = new Date(`${d.date}T00:00:00`);
    return {
      tick: `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`,
      label: dt.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }),
      value: d.count,
    };
  });
  const tierColor = (r: CountRow & { tier: number }) => `var(--tier-${Math.min(2, r.tier)})`;

  return h('div', null,
    h('div', { class: 'kpis' },
      statTile(`Người chơi hoạt động`, o.accounts.activeInRange, `${range.phrase} · trên ${fmt(o.accounts.total)} tài khoản`),
      statTile('Tài khoản mới', o.accounts.newInRange, `${range.phrase} · ${fmt(o.accounts.banned)} đang bị khóa`),
      statTile('Nhân vật có lưu', inRange, `${range.phrase} · tổng ${fmt(o.characters.total)} nhân vật`),
      statTile('Hoàn thành Chương I', o.characters.chapterOneDone, `${pct(o.characters.chapterOneDone, inRange)}% nhân vật · TB ${fmt(o.characters.avgPlayMinutes)} phút chơi`)),
    h('div', { class: 'grid' },
      chartCard({
        wide: true, title: 'Tài khoản mới mỗi ngày',
        subtitle: o.range.days ? `${range.label} gần nhất, theo giờ máy bạn` : `Tối đa 365 ngày gần nhất, theo giờ máy bạn`,
        chart: () => columnChart(days),
        table: () => table([...days].reverse(), [
          { head: 'Ngày', cell: (d) => d.label },
          { head: 'Tài khoản mới', cell: (d) => d.value, num: true },
        ]),
      }),
      chartCard({
        title: 'Phân bố cảnh giới', subtitle: `Nhân vật có lưu ${range.phrase}`,
        legend: [
          { label: 'Phàm Nhân', color: 'var(--tier-0)' },
          { label: 'Luyện Khí', color: 'var(--tier-1)' },
          { label: 'Trúc Cơ', color: 'var(--tier-2)' },
        ],
        chart: () => barList(rows(o.realms, (r) => tierColor(r as CountRow & { tier: number })), {}),
        table: countTable(o.realms, 'Cảnh giới'),
      }),
      chartCard({
        title: 'Tiến độ cốt truyện chính', subtitle: 'Số nhân vật đã hoàn thành từng nhiệm vụ, theo thứ tự cốt truyện',
        chart: () => barList(o.mainQuests.map((q, i) => ({
          label: `${i + 1}. ${q.label}`, value: q.count,
          extra: `${pct(q.count, firstQuest)}% so với nhiệm vụ đầu`,
        }))),
        table: () => table(o.mainQuests, [
          { head: 'Nhiệm vụ', cell: (q) => `${q.key} · ${q.label}` },
          { head: 'Hoàn thành', cell: (q) => q.count, num: true },
          { head: 'So với đầu', cell: (q) => `${pct(q.count, firstQuest)}%`, num: true },
        ]),
      })),
    h('div', { class: 'grid three' },
      ranked('Vị trí hiện tại', o.zones, 'Khu vực'),
      ranked('Linh căn', o.spiritRoots, 'Linh căn'),
      ranked('Danh hiệu Đạo Tâm', o.daoTamTitles, 'Danh hiệu')),
    h('p', { class: 'muted', style: { fontSize: '12.5px', marginTop: '16px' } },
      `Lưu trữ: ${o.storage === 'postgres' ? 'PostgreSQL' : 'file JSON (phát triển)'} · `,
      h('a', { href: '#/characters', onclick: (e: Event) => { e.preventDefault(); ctx.go('/characters'); } }, 'Xem danh sách nhân vật →')));
}

// =================================================================== accounts

const accState = { search: '', page: 1 };

export function accountsView(ctx: Ctx): HTMLElement {
  const list = h('div', { class: 'panel' });
  const load = async () => {
    if (list.firstChild) list.classList.add('stale');
    try {
      const p = await ctx.api.accounts(accState.search, accState.page);
      list.replaceChildren(
        p.items.length ? table(p.items, accountColumns(ctx, load)) : h('p', { class: 'empty' }, 'Không có tài khoản nào khớp.'),
        pager(p.total, p.page, p.pageSize, 'tài khoản', (n) => { accState.page = n; void load(); }));
    } catch (e) {
      list.replaceChildren(errorBox(e));
    }
    list.classList.remove('stale');
  };
  const search = h('input', { class: 'field search', type: 'search', placeholder: 'Tìm theo tên đăng nhập…', value: accState.search, 'aria-label': 'Tìm tài khoản' }) as HTMLInputElement;
  search.addEventListener('input', debounce(() => { accState.search = search.value.trim(); accState.page = 1; void load(); }, 300));
  void load();
  return h('div', null, h('h2', null, 'Tài khoản'), h('div', { class: 'filters' }, search), list);
}

function accountColumns(ctx: Ctx, reload: () => Promise<void>) {
  return [
    { head: 'Tài khoản', cell: (a: AdminAccount) => h('span', null, a.username, a.role === 'admin' ? h('span', { class: 'badge admin' }, 'Quản trị') : null) },
    { head: 'Tạo lúc', cell: (a: AdminAccount) => fmtDate(a.createdAt) },
    { head: 'Đăng nhập gần nhất', cell: (a: AdminAccount) => h('span', { title: fmtDate(a.lastLoginAt) }, relTime(a.lastLoginAt)) },
    {
      head: 'Nhân vật', num: true,
      cell: (a: AdminAccount) => a.characterCount
        ? h('a', { href: '#/characters', onclick: (e: Event) => { e.preventDefault(); chrState.accountId = a.id; chrState.accountLabel = a.username; chrState.page = 1; ctx.go('/characters'); } }, fmt(a.characterCount))
        : '0',
    },
    {
      head: 'Trạng thái',
      cell: (a: AdminAccount) => a.bannedAt
        ? h('span', { class: 'status banned' }, h('span', null, 'Bị khóa', h('small', null, `${a.banReason ?? ''} · ${fmtDate(a.bannedAt, false)}`)))
        : h('span', { class: 'status muted' }, 'Bình thường'),
    },
    {
      head: '',
      cell: (a: AdminAccount) => {
        if (a.role === 'admin') return '';
        if (a.bannedAt) {
          return h('button', { class: 'small', type: 'button', onclick: () => modal({
            title: `Mở khóa ${a.username}?`, body: [h('p', null, 'Người chơi sẽ đăng nhập và lưu game lại được ngay.')], confirm: 'Mở khóa',
            onConfirm: async () => { await ctx.api.unban(a.id); toast(`Đã mở khóa ${a.username}`); await reload(); },
          }) }, 'Mở khóa');
        }
        return h('button', { class: 'small danger', type: 'button', onclick: () => {
          const reason = h('textarea', { class: 'field', maxlength: '200', placeholder: 'Ví dụ: dùng phần mềm gian lận', 'aria-label': 'Lý do khóa' }) as HTMLTextAreaElement;
          modal({
            title: `Khóa tài khoản ${a.username}`, danger: true, confirm: 'Khóa tài khoản',
            body: [h('p', { class: 'muted' }, 'Người chơi bị đăng xuất ngay ở lần gọi máy chủ kế tiếp và không đăng nhập được nữa. Lý do sẽ hiện cho họ.'), reason],
            ready: () => reason.value.trim().length > 0,
            onConfirm: async () => { await ctx.api.ban(a.id, reason.value.trim()); toast(`Đã khóa ${a.username}`); await reload(); },
          });
        } }, 'Khóa');
      },
    },
  ];
}

// ================================================================= characters

const chrState = { search: '', accountId: '', accountLabel: '', page: 1 };

export function charactersView(ctx: Ctx): HTMLElement {
  const list = h('div', { class: 'panel' });
  const filters = h('div', { class: 'filters' });
  const load = async () => {
    if (list.firstChild) list.classList.add('stale');
    try {
      const p = await ctx.api.characters(chrState.search, chrState.accountId, chrState.page);
      const t = table(p.items, [
        { head: 'Nhân vật', cell: (c: AdminCharacterRow) => c.name },
        { head: 'Tài khoản', cell: (c: AdminCharacterRow) => c.username },
        { head: 'Cảnh giới', cell: (c: AdminCharacterRow) => realmNameOfLevel(c.level) },
        { head: 'Khu vực', cell: (c: AdminCharacterRow) => ZONE_DEFS[c.summary.zone]?.name ?? c.summary.zone },
        { head: 'Thời gian chơi', cell: (c: AdminCharacterRow) => playTime(c.summary.playTime), num: true },
        { head: 'Lưu gần nhất', cell: (c: AdminCharacterRow) => h('span', { title: fmtDate(c.updatedAt) }, relTime(c.updatedAt)) },
      ]);
      // Whole row opens the detail drawer (keyboard: Enter on the focused row).
      t.querySelectorAll('tbody tr').forEach((tr, i) => {
        const c = p.items[i]!;
        tr.classList.add('clickable');
        tr.setAttribute('tabindex', '0');
        tr.addEventListener('click', () => openCharacter(ctx, c.id, load));
        tr.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') openCharacter(ctx, c.id, load); });
      });
      list.replaceChildren(
        p.items.length ? t : h('p', { class: 'empty' }, 'Không có nhân vật nào khớp.'),
        pager(p.total, p.page, p.pageSize, 'nhân vật', (n) => { chrState.page = n; void load(); }));
    } catch (e) {
      list.replaceChildren(errorBox(e));
    }
    list.classList.remove('stale');
  };
  const renderFilters = () => {
    const search = h('input', { class: 'field search', type: 'search', placeholder: 'Tìm theo tên nhân vật hoặc tài khoản…', value: chrState.search, 'aria-label': 'Tìm nhân vật' }) as HTMLInputElement;
    search.addEventListener('input', debounce(() => { chrState.search = search.value.trim(); chrState.page = 1; void load(); }, 300));
    clear(filters).append(search);
    if (chrState.accountId) {
      filters.append(h('span', { class: 'chip' }, `Tài khoản: ${chrState.accountLabel}`,
        h('button', { type: 'button', 'aria-label': 'Bỏ lọc tài khoản', onclick: () => { chrState.accountId = ''; chrState.accountLabel = ''; chrState.page = 1; renderFilters(); void load(); } }, '✕')));
    }
  };
  renderFilters();
  void load();
  return h('div', null, h('h2', null, 'Nhân vật'), filters, list);
}

const SLOT_NAMES: Record<string, string> = { weapon: 'Vũ khí', armor: 'Y phục', head: 'Mũ', boots: 'Giày', accessory: 'Phụ kiện', artifact: 'Pháp bảo' };
const SECT_RANKS = ['Tạp dịch', 'Ngoại môn', 'Nội môn', 'Chân truyền', 'Trưởng lão'];

function openCharacter(ctx: Ctx, id: string, reload: () => Promise<void>): void {
  const title = h('div', null, h('h3', null, 'Đang tải…'));
  const d = drawer(title);
  ctx.api.character(id).then((c) => {
    title.replaceChildren(h('h3', null, c.name), h('div', { class: 'muted', style: { fontSize: '13px' } }, `Tài khoản ${c.username} · tạo ${fmtDate(c.createdAt, false)} · phiên bản lưu ${c.version}`));
    d.body.replaceChildren(...characterDetail(c), characterActions(ctx, c, () => { d.close(); void reload(); }));
  }).catch((e) => d.body.replaceChildren(errorBox(e)));
}

function characterDetail(c: AdminCharacterDetail): Node[] {
  const s = c.data;
  const ch = s.character;
  const dao = Object.fromEntries(DAO_TAM_AXES.map((a) => [a, s.daoTam[a] ?? 0])) as Record<DaoTamAxis, number>;
  const mainQuests = Object.values(QUESTS).filter((q) => q.kind === 'main');
  const mainDone = mainQuests.filter((q) => s.quests.completed.includes(q.id)).length;
  const fact = (k: string, v: string | number) => h('div', null, h('dt', null, k), h('dd', null, typeof v === 'number' ? fmt(v) : v));
  const sect = ch.sect.id ? `${FACTIONS[ch.sect.id as keyof typeof FACTIONS]?.name ?? ch.sect.id} · ${SECT_RANKS[ch.sect.rank] ?? ch.sect.rank}${ch.sect.status !== 'member' ? ` (${ch.sect.status})` : ''}` : 'Tán tu';
  const active = Object.entries(s.quests.active);
  return [
    h('dl', { class: 'facts' },
      fact('Trường phái', ch.classId ? CLASSES[ch.classId].name : (s.techniques.main ? TECHNIQUES[s.techniques.main]?.school ?? '—' : 'Chưa chọn')),
      fact('Ngoại hình', ch.look === 'custom' ? `Tùy chỉnh · ${ch.gender === 'nam' ? 'Nam' : 'Nữ'}` : 'Hình trường phái'),
      fact('Cảnh giới', realmNameOfLevel(c.level)),
      fact('Tu vi', Math.floor(ch.tuVi)),
      fact('Linh căn', ch.spiritRoot ? SPIRIT_ROOTS[ch.spiritRoot].name : 'Chưa thức tỉnh'),
      fact('Linh thạch', ch.linhThach),
      fact('Tông môn', sect),
      fact('Vị trí', `${ZONE_DEFS[ch.position.zone]?.name ?? ch.position.zone} (${Math.round(ch.position.x)}, ${Math.round(ch.position.y)})`),
      fact('Thời gian chơi', playTime(s.meta.playTime)),
      fact('Hạ quái · Tử vong', `${fmt(s.stats.kills)} · ${fmt(s.stats.deaths)}`),
      fact('Công pháp chính', s.techniques.main ? TECHNIQUES[s.techniques.main]?.name ?? s.techniques.main : '—'),
      fact('Danh hiệu Đạo Tâm', daoTamTitle(dao).title)),
    h('h4', null, 'Đạo Tâm'),
    h('ul', { class: 'list' }, DAO_TAM_AXES.map((a) => h('li', null, h('span', null, DAO_TAM_INFO[a].name), h('span', null, fmt(dao[a]))))),
    h('h4', null, `Nhiệm vụ · chính tuyến ${mainDone}/${mainQuests.length}`),
    active.length
      ? h('ul', { class: 'list' }, active.map(([qid, st]) => h('li', null, h('span', null, QUESTS[qid]?.name ?? qid), h('span', null, `bước ${st.step + 1}`))))
      : h('p', { class: 'muted' }, 'Không có nhiệm vụ đang làm.'),
    h('h4', null, 'Trang bị'),
    h('ul', { class: 'list' }, EQUIP_SLOTS.map((slot) => {
      const it = s.equipment[slot];
      return h('li', null, h('span', null, SLOT_NAMES[slot] ?? slot), h('span', null, it ? ITEMS[it.id]?.name ?? it.id : '—'));
    })),
    h('h4', null, `Hành trang · ${s.inventory.length} ô`),
    s.inventory.length
      ? h('ul', { class: 'list' }, s.inventory.map((it) => h('li', null, h('span', null, ITEMS[it.id]?.name ?? it.id), h('span', null, `× ${fmt(it.qty)}`))))
      : h('p', { class: 'muted' }, 'Trống.'),
  ];
}

function characterActions(ctx: Ctx, c: AdminCharacterDetail, onDeleted: () => void): HTMLElement {
  const json = JSON.stringify(c.data, null, 2);
  const pre = h('pre', { class: 'json', hidden: true }, json);
  const viewBtn = h('button', { type: 'button', onclick: () => { pre.hidden = !pre.hidden; viewBtn.textContent = pre.hidden ? 'Xem JSON' : 'Ẩn JSON'; } }, 'Xem JSON');
  const download = () => {
    const a = h('a', { href: URL.createObjectURL(new Blob([json], { type: 'application/json' })), download: `${c.name}-${c.id.slice(0, 8)}.json` }) as HTMLAnchorElement;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const del = () => {
    const confirmInput = h('input', { class: 'field', placeholder: c.name, 'aria-label': 'Gõ tên nhân vật để xác nhận' }) as HTMLInputElement;
    modal({
      title: `Xóa nhân vật ${c.name}?`, danger: true, confirm: 'Xóa vĩnh viễn',
      body: [h('p', { class: 'muted' }, `Bản lưu đám mây của ${c.username} sẽ bị xóa và không khôi phục được (bản trên máy người chơi vẫn còn). Gõ tên nhân vật để xác nhận.`), confirmInput],
      ready: () => confirmInput.value.trim() === c.name,
      onConfirm: async () => { await ctx.api.deleteCharacter(c.id); toast(`Đã xóa ${c.name}`); onDeleted(); },
    });
  };
  return h('div', null,
    h('div', { class: 'actions' },
      viewBtn,
      h('button', { type: 'button', onclick: download }, 'Tải JSON'),
      h('button', { class: 'danger', type: 'button', onclick: del, style: { marginLeft: 'auto' } }, 'Xóa nhân vật')),
    pre);
}

// ====================================================================== audit

const ACTION_LABEL: Record<AuditEntry['action'], string> = { ban: 'Khóa tài khoản', unban: 'Mở khóa tài khoản', deleteCharacter: 'Xóa nhân vật' };
let auditPage = 1;

export function auditView(ctx: Ctx): HTMLElement {
  const list = h('div', { class: 'panel' });
  const load = async () => {
    if (list.firstChild) list.classList.add('stale');
    try {
      const p = await ctx.api.audit(auditPage);
      list.replaceChildren(
        p.items.length
          ? table(p.items, [
            { head: 'Thời gian', cell: (e) => fmtDate(e.createdAt) },
            { head: 'Quản trị viên', cell: (e) => e.adminName },
            { head: 'Hành động', cell: (e) => ACTION_LABEL[e.action] ?? e.action },
            { head: 'Đối tượng', cell: (e) => e.targetLabel },
            { head: 'Chi tiết', cell: (e) => describeDetail(e) },
          ])
          : h('p', { class: 'empty' }, 'Chưa có thao tác quản trị nào.'),
        pager(p.total, p.page, p.pageSize, 'mục', (n) => { auditPage = n; void load(); }));
    } catch (e) {
      list.replaceChildren(errorBox(e));
    }
    list.classList.remove('stale');
  };
  void load();
  return h('div', null,
    h('h2', null, 'Nhật ký quản trị'),
    h('p', { class: 'muted', style: { margin: '0 0 16px' } }, 'Mọi thao tác khóa, mở khóa và xóa đều được ghi lại.'),
    list);
}

function describeDetail(e: AuditEntry): string {
  const d = e.detail ?? {};
  if (e.action === 'ban') return `Lý do: ${String(d.reason ?? '')}`;
  if (e.action === 'unban') return d.previousReason ? `Lý do cũ: ${String(d.previousReason)}` : '';
  if (e.action === 'deleteCharacter') return [d.realm, typeof d.playTime === 'number' ? playTime(d.playTime) : null].filter(Boolean).join(' · ');
  return '';
}
