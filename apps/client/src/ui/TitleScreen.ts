import { REALMS, ZONE_DEFS, realmIndex, realmName, type SaveSummary } from '@tmvd/shared';
import { formatTime } from '../core/util';
import type { SaveService } from '../modules/save/SaveService';
import { HAIR_COLORS } from '../session/GameSession';
import { clear, h } from './dom';
import type { UIManager } from './UIManager';

export interface TitleCallbacks {
  onNew: (name: string, gender: 'nam' | 'nu', hair: number, slot: string) => void;
  onLoadLocal: (slot: string) => void;
  onLoadCloud: (id: string) => Promise<void>;
}

function describe(s: SaveSummary): string {
  void REALMS;
  void realmIndex;
  return `${realmName(s.realm, s.stage)} · ${ZONE_DEFS[s.zone]?.name ?? s.zone} · ${formatTime(s.playTime)}`;
}

/** DOM title menu shown over the animated TitleScene background. */
export class TitleScreen {
  readonly el: HTMLElement;
  private view: 'main' | 'new' | 'load' | 'account' = 'main';
  private msg = '';
  private gender: 'nam' | 'nu' = 'nam';
  private hair = 0;
  private name = '';
  private busy = false;

  constructor(ui: UIManager, private readonly saves: SaveService, private readonly cb: TitleCallbacks) {
    this.el = h('div', { class: 'title-screen' });
    ui.root.appendChild(this.el);
    this.render();
  }

  private logo(): HTMLElement {
    return h('div', { class: 'title-logo' },
      h('div', { class: 'cjk' }, '天命無名'),
      h('div', { class: 'vn' }, 'THIÊN MỆNH VÔ DANH'),
      h('div', { class: 'tag' }, 'CHƯƠNG I · THANH HÀ KHỞI DUYÊN'));
  }

  render(): void {
    clear(this.el);
    this.el.append(this.logo());
    const body = h('div', { class: 'panel', style: { position: 'relative', padding: '18px 22px', minWidth: '340px', animation: 'none' } });
    const api = this.saves.api;
    if (this.view === 'main') {
      const last = this.saves.lastSlot();
      const lastSave = last ? this.saves.loadLocal(last) : null;
      body.append(h('div', { class: 'title-menu' },
        lastSave ? h('button', { class: 'btn primary', onclick: () => this.cb.onLoadLocal(last!) }, `Tiếp tục — ${lastSave.character.name}`) : null,
        h('button', { class: `btn ${lastSave ? '' : 'primary'}`, onclick: () => { this.view = 'new'; this.render(); } }, 'Hành trình mới'),
        h('button', { class: 'btn', onclick: () => { this.view = 'load'; this.render(); } }, 'Tải hành trình'),
        h('button', { class: 'btn', onclick: () => { this.view = 'account'; this.render(); } }, api.loggedIn ? `Tài khoản: ${api.user?.username}` : 'Đăng nhập · Lưu đám mây')));
    } else if (this.view === 'new') {
      const name = h('input', { class: 'field', placeholder: 'Đạo hiệu của ngươi', maxlength: '24', value: this.name, oninput: (e: Event) => { this.name = (e.target as HTMLInputElement).value; } }) as HTMLInputElement;
      const slot = this.saves.freeSlot();
      body.append(
        h('div', { class: 'form-row' }, h('label', null, 'Tên nhân vật'), name),
        h('div', { class: 'form-row' }, h('label', null, 'Giới tính'),
          h('div', { class: 'choice-row' }, (['nam', 'nu'] as const).map((g) => h('div', { class: `opt ${this.gender === g ? 'on' : ''}`, onclick: () => { this.gender = g; this.render(); } }, g === 'nam' ? 'Nam' : 'Nữ')))),
        h('div', { class: 'form-row' }, h('label', null, 'Màu tóc'),
          h('div', { class: 'choice-row' }, HAIR_COLORS.map((c, i) => h('div', { class: `swatch ${this.hair === i ? 'on' : ''}`, style: { background: c }, onclick: () => { this.hair = i; this.render(); } })))),
        h('p', { class: 'muted', style: { fontSize: '12px', maxWidth: '320px' } }, 'Ngươi là một thiếu niên bình thường ở Thanh Hà Thôn. Không phe phái, không sư môn — con đường sẽ do chính lựa chọn của ngươi vạch ra.'),
        h('div', { class: 'err' }, this.msg),
        h('div', { style: { display: 'flex', gap: '8px', marginTop: '6px' } },
          h('button', { class: 'btn', onclick: () => { this.view = 'main'; this.msg = ''; this.render(); } }, '← Trở lại'),
          h('button', { class: 'btn primary', style: { flex: '1' }, onclick: () => {
            const n = name.value.trim();
            if (!n) { this.msg = 'Hãy đặt tên cho nhân vật.'; this.render(); return; }
            const target = slot ?? 'slot1';
            if (!slot && !confirm('Đã đủ 3 ô lưu. Ghi đè ô 1?')) return;
            this.cb.onNew(n, this.gender, this.hair, target);
          } }, 'Bắt đầu tu tiên')));
      setTimeout(() => name.focus(), 50);
    } else if (this.view === 'load') {
      const list = this.saves.listLocal();
      const cloud = h('div', { class: 'slots-list', style: { marginTop: '10px' } });
      body.append(h('h3', { class: 'sub' }, 'Trên máy này'),
        h('div', { class: 'slots-list' }, list.length ? list.map((sl) => h('div', { class: 'save-slot' },
          h('div', { class: 'info' }, h('b', null, sl.summary.name), h('div', { class: 'muted' }, describe(sl.summary)), sl.cloudId ? h('span', { class: 'tag' }, 'đã liên kết đám mây') : null),
          h('button', { class: 'btn small primary', onclick: () => this.cb.onLoadLocal(sl.slot) }, 'Chơi'),
          h('button', { class: 'btn small', onclick: () => { if (confirm(`Xóa hành trình của ${sl.summary.name}?`)) { this.saves.deleteLocal(sl.slot); this.render(); } } }, 'Xóa'))) : h('p', { class: 'muted' }, 'Chưa có bản lưu nào.')));
      if (api.loggedIn) {
        body.append(h('h3', { class: 'sub', style: { marginTop: '14px' } }, `Đám mây (${api.user?.username})`), cloud);
        cloud.append(h('p', { class: 'muted' }, 'Đang tải…'));
        api.listCharacters().then((chars) => {
          clear(cloud);
          if (!chars.length) cloud.append(h('p', { class: 'muted' }, 'Chưa có nhân vật trên máy chủ.'));
          for (const c of chars) {
            cloud.append(h('div', { class: 'save-slot' },
              h('div', { class: 'info' }, h('b', null, c.name), h('div', { class: 'muted' }, describe(c.summary))),
              h('button', { class: 'btn small jade', disabled: this.busy, onclick: () => { this.busy = true; void this.cb.onLoadCloud(c.id).catch((e) => { this.msg = String(e); this.busy = false; this.render(); }); } }, 'Tải về & chơi')));
          }
        }).catch((e: unknown) => {
          clear(cloud).append(h('p', { class: 'err' }, e instanceof Error ? e.message : String(e)));
        });
      }
      body.append(h('div', { class: 'err' }, this.msg), h('button', { class: 'btn', style: { marginTop: '10px' }, onclick: () => { this.view = 'main'; this.msg = ''; this.render(); } }, '← Trở lại'));
    } else {
      if (api.loggedIn) {
        body.append(h('p', null, 'Đang đăng nhập: ', h('b', { class: 'gold' }, api.user?.username ?? '')),
          h('div', { style: { display: 'flex', gap: '8px' } },
            h('button', { class: 'btn', onclick: () => { api.logout(); this.render(); } }, 'Đăng xuất'),
            h('button', { class: 'btn', onclick: () => { this.view = 'main'; this.render(); } }, '← Trở lại')));
      } else {
        const u = h('input', { class: 'field', placeholder: 'Tên đăng nhập', maxlength: '24' }) as HTMLInputElement;
        const p = h('input', { class: 'field', type: 'password', placeholder: 'Mật khẩu (≥ 6 ký tự)' }) as HTMLInputElement;
        const go = async (register: boolean) => {
          this.busy = true;
          this.msg = '';
          try {
            if (register) await api.register(u.value.trim(), p.value);
            else await api.login(u.value.trim(), p.value);
            this.view = 'load';
          } catch (e) {
            this.msg = e instanceof Error ? e.message : String(e);
          }
          this.busy = false;
          this.render();
        };
        body.append(h('div', { class: 'form-row' }, u), h('div', { class: 'form-row' }, p),
          h('div', { class: 'err' }, this.msg),
          h('div', { style: { display: 'flex', gap: '8px' } },
            h('button', { class: 'btn jade', disabled: this.busy, onclick: () => void go(false) }, 'Đăng nhập'),
            h('button', { class: 'btn', disabled: this.busy, onclick: () => void go(true) }, 'Đăng ký'),
            h('button', { class: 'btn', onclick: () => { this.view = 'main'; this.msg = ''; this.render(); } }, '← Trở lại')),
          h('p', { class: 'muted', style: { fontSize: '12px', maxWidth: '330px' } }, 'Tài khoản chỉ cần cho lưu đám mây. Trò chơi vẫn lưu trên trình duyệt khi chơi ngoại tuyến.'));
      }
    }
    this.el.append(body, h('div', { class: 'title-foot' }, 'WASD di chuyển · Chuột trái đánh · Q/E/F/Chuột phải kỹ năng · Space né · T tọa thiền · Esc menu'));
  }

  destroy(): void {
    this.el.remove();
  }
}
