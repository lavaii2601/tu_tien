import {
  CLASSES, CLASS_LIST, DEFAULT_DOLL, ELEMENT_INFO, ITEMS, SKILLS, TECHNIQUES, ZONE_DEFS, realmName,
  type ClassId, type DollData, type HumanoidLook, type NewCharacterOptions, type SaveSummary,
} from '@tmvd/shared';
import { CLASS_ART, CLASS_POSES, classPortrait, resolveClassAppearance, type ClassPose } from '../art/classArt';
import { drawnBust, drawnFigure } from '../art/lookPreview';
import { dollPortrait, dollReady, loadDoll } from '../art/maTuDoll';
import { MaTuDollEditor } from './MaTuDollEditor';
import { formatTime } from '../core/util';
import { ApiError, type CloudCharacter } from '../modules/save/ApiClient';
import type { SaveService } from '../modules/save/SaveService';
import {
  buildPlayerLook, CUSTOM_HAIR_STYLES, EYE_COLORS, HAIR_COLORS, MA_TU_ROBE, SKIN_TONES,
  type CustomHairStyle,
} from '../session/GameSession';
import { clear, h } from './dom';
import './title.css';
import type { UIManager } from './UIManager';

export interface TitleCallbacks {
  onPlay: (id: string) => Promise<void>;
  onCreate: (o: NewCharacterOptions) => Promise<void>;
}

type View = 'boot' | 'auth' | 'characters' | 'create';

/** Same rules as the server (apps/server/src/auth/auth.controller.ts). */
const USERNAME_RE = /^[\p{L}\p{N}_.]+$/u;
const NAME_RE = /^[\p{L}\p{M}\p{N}' -]+$/u;
const MAX_CHARACTERS = 5;

const POSE_LABEL: Record<ClassPose, string> = {
  f_idle0: 'Chính diện', 'front-diagonal': 'Nghiêng trước', side: 'Bên hông', back: 'Sau lưng', 'back-diagonal': 'Nghiêng sau',
  focus: 'Tụ khí', windup: 'Vận lực', slash: 'Xuất chiêu', guard: 'Thủ thế', cast: 'Thi pháp',
  command: 'Hiệu lệnh', dash: 'Thân pháp', land: 'Hạ thế', meditate: 'Tọa thiền',
};
const STEPS = ['Trường phái', 'Ngoại hình', 'Đạo hiệu'] as const;

function validateUsername(v: string): string | null {
  if (v.length < 3) return 'Tên đăng nhập tối thiểu 3 ký tự.';
  if (v.length > 24) return 'Tên đăng nhập tối đa 24 ký tự.';
  if (!USERNAME_RE.test(v)) return 'Chỉ dùng chữ, số, "_" và ".".';
  return null;
}

function validatePassword(v: string): string | null {
  if (v.length < 6) return 'Mật khẩu tối thiểu 6 ký tự.';
  if (v.length > 128) return 'Mật khẩu quá dài.';
  return null;
}

function cleanName(v: string): string {
  return v.replace(/\s+/g, ' ').trim();
}

function validateName(v: string): string | null {
  if (v.length < 2) return 'Đạo hiệu cần ít nhất 2 ký tự.';
  if (v.length > 24) return 'Đạo hiệu tối đa 24 ký tự.';
  if (!NAME_RE.test(v)) return 'Chỉ dùng chữ, số, khoảng trắng, dấu "-" hoặc "\'".';
  return null;
}

function describe(s: SaveSummary): string {
  return `${realmName(s.realm, s.stage)} · ${ZONE_DEFS[s.zone]?.name ?? s.zone}`;
}

function ago(ms: number): string {
  const d = (Date.now() - ms) / 1000;
  if (d < 90) return 'vừa xong';
  if (d < 3600) return `${Math.round(d / 60)} phút trước`;
  if (d < 86400) return `${Math.round(d / 3600)} giờ trước`;
  return `${Math.round(d / 86400)} ngày trước`;
}

/** Background-position of pose `i` in a 5×3 class atlas. */
function posePosition(i: number): string {
  const col = i % 5;
  const row = Math.floor(i / 5);
  return `${col * 25}% ${row * 50}%`;
}

const STARTER_ROBE = (ITEMS.aoVai?.robe ?? ['#8a7f6a', '#5e5446']) as [string, string];
const STARTER_WEAPON = ITEMS.gayGo?.weapon?.kind ?? 'quyen';

function customLook(gender: 'nam' | 'nu', hair: number, hairStyle?: CustomHairStyle, skinTone?: number, eyeColor?: number, classId?: ClassId): HumanoidLook {
  const maTu = classId === 'maTu';
  return buildPlayerLook(gender, hair, maTu ? MA_TU_ROBE : STARTER_ROBE, STARTER_WEAPON, hairStyle, skinTone, eyeColor, maTu ? 'maTu' : undefined);
}

/** Portrait for a character summary: class illustration or drawn look. */
function summaryPortrait(s: SaveSummary): { src: string | null; accent: string } {
  const a = s.appearance;
  const classId = a ? resolveClassAppearance(a) : s.classId ?? 'kiemTu';
  if (classId) return { src: classPortrait(classId), accent: CLASS_ART[classId].accent };
  if (a?.doll && s.classId === 'maTu' && a.look === 'custom') {
    const src = dollPortrait(a.doll);
    if (src) return { src, accent: '#d35a62' };
  }
  const look = customLook(a!.gender, a!.hairColor, a!.hairStyle, a!.skinTone, a!.eyeColor, s.classId);
  return { src: drawnBust(look), accent: s.classId === 'maTu' ? '#d35a62' : '#c9a45c' };
}

/**
 * DOM title flow shown over the animated TitleScene background:
 *   đăng nhập / đăng ký → danh sách nhân vật → tạo nhân vật (trường phái → ngoại hình → đạo hiệu).
 * Login is mandatory; characters live on the server.
 */
export class TitleScreen {
  readonly el: HTMLElement;
  private view: View = 'boot';
  private busy = false;
  private msg = '';
  private bootError = '';

  // auth
  private authMode: 'login' | 'register' = 'login';
  private form = { user: '', pass: '', pass2: '', remember: true };
  private authError = '';

  // characters
  private chars: CloudCharacter[] = [];
  private deleting: string | null = null;

  // creation
  private step = 0;
  private classId: ClassId = 'kiemTu';
  private look: 'class' | 'custom' = 'class';
  private gender: 'nam' | 'nu' = 'nam';
  private hair = 0;
  private hairStyle: CustomHairStyle = 'crown';
  private skinTone = 2;
  private eyeColor = 0;
  /** Ma Tu custom look (hand-painted paper doll). */
  private doll: DollData = { ...DEFAULT_DOLL };
  private dollEditor: MaTuDollEditor | null = null;
  private name = '';
  private pose = 0;
  private autoplay = true;
  private timer: ReturnType<typeof setInterval> | null = null;
  private stage: { art: HTMLElement; caption: HTMLElement; strip: HTMLElement[] } | null = null;

  constructor(ui: UIManager, private readonly saves: SaveService, private readonly cb: TitleCallbacks) {
    this.el = h('div', { class: 'title-screen' });
    ui.root.appendChild(this.el);
    saves.api.onSessionLost = (message) => {
      this.authError = message;
      this.view = 'auth';
      this.render();
    };
    void this.boot();
  }

  destroy(): void {
    this.stopAutoplay();
    if (this.saves.api.onSessionLost) this.saves.api.onSessionLost = null;
    this.el.remove();
  }

  // ------------------------------------------------------------------ flow

  private async boot(): Promise<void> {
    const api = this.saves.api;
    this.bootError = '';
    if (!api.loggedIn) {
      this.go('auth');
      return;
    }
    this.go('boot');
    try {
      await api.me();
      await this.loadCharacters();
    } catch (e) {
      if (e instanceof ApiError && e.status === 0) {
        this.bootError = e.message;
        this.render();
      } else {
        if (!this.authError && e instanceof Error) this.authError = e.message;
        this.go('auth');
      }
    }
  }

  private async loadCharacters(): Promise<void> {
    this.chars = await this.saves.api.listCharacters();
    this.deleting = null;
    if (!this.chars.length && !this.saves.listLocal().length) this.startCreate();
    else this.go('characters');
  }

  private go(view: View): void {
    this.view = view;
    this.msg = '';
    if (view !== 'create') this.stopAutoplay();
    this.render();
  }

  private startCreate(): void {
    this.step = 0;
    this.doll = { ...DEFAULT_DOLL };
    this.dollEditor = null;
    this.pose = 0;
    this.autoplay = true;
    this.msg = '';
    this.view = 'create';
    this.render();
  }

  private logout(): void {
    this.saves.api.logout();
    this.chars = [];
    this.form.pass = '';
    this.form.pass2 = '';
    this.authError = '';
    this.go('auth');
  }

  // ---------------------------------------------------------------- render

  render(): void {
    clear(this.el);
    this.stage = null;
    const wide = this.view === 'characters' || this.view === 'create';
    this.el.classList.toggle('wide', wide);
    this.el.append(h('div', { class: `title-logo${wide ? ' compact' : ''}` },
      h('div', { class: 'cjk' }, '天命無名'),
      h('div', { class: 'vn' }, 'THIÊN MỆNH VÔ DANH'),
      wide ? null : h('div', { class: 'tag' }, 'CHƯƠNG I · THANH HÀ KHỞI DUYÊN')));
    if (this.view === 'boot') this.el.append(this.renderBoot());
    else if (this.view === 'auth') this.el.append(this.renderAuth());
    else if (this.view === 'characters') this.el.append(this.renderCharacters());
    else this.el.append(this.renderCreate());
    this.el.append(h('div', { class: 'title-foot' }, 'WASD di chuyển · Chuột trái đánh · Q/E/F/Chuột phải kỹ năng · Space né · T tọa thiền · Esc menu'));
  }

  private renderBoot(): HTMLElement {
    return h('div', { class: 'panel auth-card', style: { animation: 'none' } },
      this.bootError
        ? [h('p', { class: 'err', role: 'alert' }, this.bootError),
          h('div', { class: 'row-end' },
            h('button', { class: 'btn', type: 'button', onclick: () => this.logout() }, 'Đăng xuất'),
            h('button', { class: 'btn primary', type: 'button', onclick: () => void this.boot() }, 'Thử lại'))]
        : h('p', { class: 'muted center' }, 'Đang kết nối máy chủ…'));
  }

  // ------------------------------------------------------------------ auth

  private renderAuth(): HTMLElement {
    const reg = this.authMode === 'register';
    const f = this.form;
    let tried = false;

    const hint = (text = '') => h('div', { class: 'field-hint' }, text);
    const user = h('input', {
      class: 'field', id: 'auth-user', name: 'username', autocomplete: 'username', maxlength: '24',
      value: f.user, spellcheck: 'false', autocapitalize: 'off', 'aria-describedby': 'auth-user-hint',
    }) as HTMLInputElement;
    const userHint = hint(reg ? '3–24 ký tự: chữ, số, "_" hoặc ".".' : '');
    userHint.id = 'auth-user-hint';
    const pass = h('input', {
      class: 'field', id: 'auth-pass', name: 'password', type: 'password', maxlength: '128',
      autocomplete: reg ? 'new-password' : 'current-password', value: f.pass,
    }) as HTMLInputElement;
    const passHint = hint(reg ? 'Tối thiểu 6 ký tự.' : '');
    const pass2 = reg ? h('input', {
      class: 'field', id: 'auth-pass2', type: 'password', maxlength: '128', autocomplete: 'new-password', value: f.pass2,
    }) as HTMLInputElement : null;
    const pass2Hint = hint();
    const caps = h('div', { class: 'caps-hint', hidden: true }, 'Caps Lock đang bật');
    const toggle = h('button', { class: 'pw-toggle', type: 'button', 'aria-pressed': 'false', 'aria-label': 'Hiện mật khẩu' }, 'Hiện');
    toggle.addEventListener('click', () => {
      const show = pass.type === 'password';
      for (const p of [pass, pass2]) if (p) p.type = show ? 'text' : 'password';
      toggle.textContent = show ? 'Ẩn' : 'Hiện';
      toggle.setAttribute('aria-pressed', String(show));
      toggle.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
    });
    const remember = h('input', { type: 'checkbox', id: 'auth-remember', checked: f.remember }) as HTMLInputElement;
    const err = h('div', { class: 'err', role: 'alert' }, this.authError);
    const submit = h('button', { class: 'btn primary big', type: 'submit', disabled: this.busy },
      this.busy ? 'Đang xử lý…' : reg ? 'Tạo tài khoản' : 'Đăng nhập') as HTMLButtonElement;

    const check = (): boolean => {
      const eu = validateUsername(user.value.trim());
      const ep = reg ? validatePassword(pass.value) : pass.value ? null : 'Hãy nhập mật khẩu.';
      const e2 = reg && pass2 && pass2.value !== pass.value ? 'Mật khẩu nhập lại không khớp.' : null;
      if (tried) {
        userHint.textContent = eu ?? (reg ? '3–24 ký tự: chữ, số, "_" hoặc ".".' : '');
        userHint.classList.toggle('bad', !!eu);
        passHint.textContent = ep ?? (reg ? 'Tối thiểu 6 ký tự.' : '');
        passHint.classList.toggle('bad', !!ep);
        pass2Hint.textContent = e2 ?? '';
        pass2Hint.classList.toggle('bad', !!e2);
        user.setAttribute('aria-invalid', String(!!eu));
        pass.setAttribute('aria-invalid', String(!!ep));
      }
      return !eu && !ep && !e2;
    };
    const capsCheck = (e: KeyboardEvent) => { caps.hidden = !e.getModifierState?.('CapsLock'); };
    for (const p of [pass, pass2]) {
      p?.addEventListener('keyup', capsCheck);
      p?.addEventListener('keydown', capsCheck);
    }
    const form = h('form', { class: 'panel auth-card', novalidate: true, style: { animation: 'none' } },
      h('div', { class: 'auth-tabs', role: 'tablist', 'aria-label': 'Tài khoản' },
        (['login', 'register'] as const).map((m) => h('button', {
          type: 'button', role: 'tab', 'aria-selected': String(this.authMode === m), class: this.authMode === m ? 'on' : '',
          onclick: () => {
            if (this.authMode === m) return;
            this.authMode = m;
            this.authError = '';
            this.form.pass2 = '';
            this.render();
          },
        }, m === 'login' ? 'Đăng nhập' : 'Đăng ký'))),
      h('p', { class: 'auth-lead' }, reg
        ? 'Lập danh tính để bắt đầu hành trình. Nhân vật được lưu trên máy chủ — chơi tiếp ở bất kỳ máy nào.'
        : 'Chào mừng đạo hữu trở lại.'),
      h('label', { for: 'auth-user' }, 'Tên đăng nhập'), user, userHint,
      h('label', { for: 'auth-pass' }, 'Mật khẩu'), h('div', { class: 'pw-wrap' }, pass, toggle), passHint,
      pass2 ? [h('label', { for: 'auth-pass2' }, 'Nhập lại mật khẩu'), pass2, pass2Hint] : null,
      caps,
      h('label', { class: 'check', for: 'auth-remember' }, remember, 'Ghi nhớ đăng nhập trên máy này'),
      err, submit,
      h('p', { class: 'auth-switch' }, reg ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? ',
        h('button', { class: 'link', type: 'button', onclick: () => { this.authMode = reg ? 'login' : 'register'; this.authError = ''; this.render(); } },
          reg ? 'Đăng nhập' : 'Đăng ký ngay')));

    form.addEventListener('input', () => {
      f.user = user.value;
      f.pass = pass.value;
      f.pass2 = pass2?.value ?? '';
      f.remember = remember.checked;
      check();
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (this.busy) return;
      tried = true;
      if (!check()) {
        (form.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus();
        return;
      }
      this.busy = true;
      this.authError = '';
      submit.disabled = true;
      submit.textContent = 'Đang xử lý…';
      err.textContent = '';
      try {
        const api = this.saves.api;
        if (reg) await api.register(user.value.trim(), pass.value, remember.checked);
        else await api.login(user.value.trim(), pass.value, remember.checked);
        f.pass = '';
        f.pass2 = '';
        this.busy = false;
        await this.loadCharacters();
      } catch (e2) {
        this.busy = false;
        this.authError = e2 instanceof Error ? e2.message : String(e2);
        this.render();
      }
    });
    setTimeout(() => (f.user ? pass : user).focus(), 30);
    return form;
  }

  // ------------------------------------------------------------ characters

  private accountBar(back?: { label: string; action: () => void }): HTMLElement {
    return h('header', { class: 'title-bar' },
      back ? h('button', { class: 'btn small', type: 'button', onclick: back.action }, back.label) : h('span'),
      h('div', { class: 'who' },
        h('span', { class: 'muted' }, 'Đạo hữu '), h('b', { class: 'gold' }, this.saves.api.user?.username ?? ''),
        h('button', { class: 'btn small', type: 'button', onclick: () => this.logout() }, 'Đăng xuất')));
  }

  private renderCharacters(): HTMLElement {
    if (!dollReady() && this.chars.some((c) => c.summary.appearance?.doll)) {
      void loadDoll().then(() => { if (this.view === 'characters') this.render(); }, () => undefined);
    }
    const legacy = this.saves.listLocal();
    const full = this.chars.length >= MAX_CHARACTERS;
    const grid = h('div', { class: 'char-grid' },
      this.chars.map((c, i) => this.charCard(c, i === 0)),
      full ? null : h('button', { class: 'char-card new', type: 'button', onclick: () => this.startCreate() },
        h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), h('b', null, 'Tạo nhân vật mới'),
        h('span', { class: 'muted' }, `${this.chars.length}/${MAX_CHARACTERS} nhân vật`)));
    return h('section', { class: 'title-shell' },
      this.accountBar(),
      h('h2', { class: 'title-h' }, 'Chọn nhân vật'),
      grid,
      full ? h('p', { class: 'muted small' }, `Mỗi tài khoản tối đa ${MAX_CHARACTERS} nhân vật — xóa bớt để tạo mới.`) : null,
      legacy.length ? h('div', { class: 'legacy' },
        h('h3', { class: 'sub' }, 'Hành trình cũ trên trình duyệt này'),
        h('p', { class: 'muted small' }, 'Từ nay mọi nhân vật được lưu trên tài khoản. Đưa hành trình cũ lên để chơi tiếp ở bất kỳ máy nào.'),
        legacy.map((sl) => h('div', { class: 'save-slot' },
          h('div', { class: 'info' }, h('b', null, sl.summary.name), h('div', { class: 'muted' }, `${describe(sl.summary)} · ${formatTime(sl.summary.playTime)}`)),
          h('button', { class: 'btn small jade', type: 'button', disabled: this.busy || full, onclick: () => void this.importLegacy(sl.slot) }, 'Đưa lên tài khoản')))) : null,
      h('div', { class: 'err', role: 'alert' }, this.msg));
  }

  private charCard(c: CloudCharacter, recent: boolean): HTMLElement {
    const p = summaryPortrait(c.summary);
    const cls = c.summary.classId ? CLASSES[c.summary.classId] : null;
    const school = cls?.name ?? TECHNIQUES[c.summary.appearance?.mainTechnique ?? '']?.school ?? 'Tán tu';
    const deleting = this.deleting === c.id;
    let actions: HTMLElement;
    if (deleting) {
      const confirmInput = h('input', { class: 'field', placeholder: c.name, 'aria-label': `Gõ "${c.name}" để xác nhận xóa` }) as HTMLInputElement;
      const del = h('button', { class: 'btn small primary', type: 'button', disabled: true, onclick: () => void this.deleteCharacter(c) }, 'Xóa vĩnh viễn') as HTMLButtonElement;
      confirmInput.addEventListener('input', () => { del.disabled = confirmInput.value.trim() !== c.name; });
      actions = h('div', { class: 'char-delete' },
        h('p', { class: 'small' }, 'Không khôi phục được. Gõ đúng tên nhân vật để xác nhận:'),
        confirmInput,
        h('div', { class: 'row-end' }, h('button', { class: 'btn small', type: 'button', onclick: () => { this.deleting = null; this.render(); } }, 'Hủy'), del));
      setTimeout(() => confirmInput.focus(), 30);
    } else {
      actions = h('div', { class: 'char-actions' },
        h('button', { class: 'btn primary', type: 'button', disabled: this.busy, onclick: () => void this.play(c) }, 'Vào game'),
        h('button', { class: 'btn small ghost', type: 'button', disabled: this.busy, onclick: () => { this.deleting = c.id; this.render(); } }, 'Xóa'));
    }
    return h('article', { class: `char-card${deleting ? ' deleting' : ''}`, style: { '--accent': p.accent } as unknown as Record<string, string> },
      h('div', { class: 'char-portrait' }, p.src ? h('img', { src: p.src, alt: '' }) : null),
      h('div', { class: 'char-info' },
        h('b', { class: 'char-name' }, c.name),
        h('div', { class: 'char-class' }, school, recent ? h('span', { class: 'tag recent' }, 'Gần nhất') : null),
        h('div', { class: 'muted' }, describe(c.summary)),
        h('div', { class: 'muted small' }, `${formatTime(c.summary.playTime)} · chơi ${ago(Date.parse(c.updatedAt))}`)),
      actions);
  }

  private async play(c: CloudCharacter): Promise<void> {
    this.busy = true;
    this.msg = '';
    this.render();
    try {
      await this.cb.onPlay(c.id);
    } catch (e) {
      this.busy = false;
      this.msg = e instanceof Error ? e.message : String(e);
      if (this.view === 'characters') this.render();
    }
  }

  private async deleteCharacter(c: CloudCharacter): Promise<void> {
    this.busy = true;
    try {
      await this.saves.api.deleteCharacter(c.id);
      this.saves.deleteLocal(this.saves.cacheSlot(c.id));
      this.busy = false;
      await this.loadCharacters();
    } catch (e) {
      this.busy = false;
      this.msg = e instanceof Error ? e.message : String(e);
      this.render();
    }
  }

  private async importLegacy(slot: string): Promise<void> {
    const save = this.saves.loadLocal(slot);
    if (!save) return;
    this.busy = true;
    this.render();
    try {
      const r = await this.saves.api.createCharacter(save);
      const cache = this.saves.cacheSlot(r.id);
      this.saves.saveLocal(cache, save);
      this.saves.setCloudLink(cache, r.id);
      this.saves.deleteLocal(slot);
      this.busy = false;
      await this.loadCharacters();
    } catch (e) {
      this.busy = false;
      this.msg = e instanceof Error ? e.message : String(e);
      this.render();
    }
  }

  // ---------------------------------------------------------------- create

  private renderCreate(): HTMLElement {
    const steps = h('ol', { class: 'steps', 'aria-label': 'Các bước tạo nhân vật' }, STEPS.map((label, i) =>
      h('li', { class: i === this.step ? 'on' : i < this.step ? 'done' : '' },
        h('button', { type: 'button', disabled: i > this.step, 'aria-current': i === this.step ? 'step' : null, onclick: () => { this.step = i; this.render(); } },
          h('span', { class: 'n' }, String(i + 1)), label))));
    const body = this.step === 0 ? this.stepClass() : this.step === 1 ? this.stepLook() : this.stepName();
    if (this.step === 0) this.startAutoplay();
    else this.stopAutoplay();
    return h('section', { class: 'title-shell' },
      this.accountBar(this.chars.length || this.saves.listLocal().length ? { label: '← Danh sách nhân vật', action: () => this.go('characters') } : undefined),
      steps, body);
  }

  private nav(back: (() => void) | null, nextLabel: string, next: () => void, nextDisabled = false): HTMLElement {
    return h('div', { class: 'create-nav' },
      back ? h('button', { class: 'btn', type: 'button', onclick: back }, '← Trở lại') : h('span'),
      h('button', { class: 'btn primary big', type: 'button', disabled: nextDisabled || this.busy, onclick: next }, nextLabel));
  }

  /** Step 1 — pick a school: gallery of the class art + what it plays like. */
  private stepClass(): HTMLElement {
    const cls = CLASSES[this.classId];
    const art = CLASS_ART[this.classId];
    const tech = TECHNIQUES[cls.technique]!;

    const list = h('div', { class: 'class-list', role: 'radiogroup', 'aria-label': 'Trường phái' }, CLASS_LIST.map((c) => {
      const a = CLASS_ART[c.id];
      const on = c.id === this.classId;
      return h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(on), class: `class-pick${on ? ' on' : ''}`,
        style: { '--accent': a.accent } as unknown as Record<string, string>,
        onclick: () => {
          const enteringMaTu = c.id === 'maTu' && this.classId !== 'maTu';
          this.classId = c.id;
          if (enteringMaTu) { this.hair = 0; this.hairStyle = 'crown'; this.skinTone = 1; this.eyeColor = 5; }
          this.pose = 0; this.autoplay = true; this.render();
        },
      }, h('img', { src: a.portrait, alt: '' }), h('span', null, h('b', null, c.name), h('small', null, c.roles[0])));
    }));

    const artEl = h('div', { class: 'stage-art', role: 'img', 'aria-label': `${cls.name} — ${POSE_LABEL[CLASS_POSES[this.pose]!]}`, style: { backgroundImage: `url("${art.atlas}")`, backgroundPosition: posePosition(this.pose) } });
    const caption = h('div', { class: 'stage-caption' }, POSE_LABEL[CLASS_POSES[this.pose]!]);
    const strip = CLASS_POSES.map((p, i) => h('button', {
      type: 'button', class: `pose${i === this.pose ? ' on' : ''}`, title: POSE_LABEL[p], 'aria-label': POSE_LABEL[p],
      style: { backgroundImage: `url("${art.atlas}")`, backgroundPosition: posePosition(i) },
      onclick: () => { this.autoplay = false; this.setPose(i); this.stopAutoplay(); playBtn.textContent = '▶ Tự xoay'; },
    }));
    const playBtn = h('button', { class: 'btn small', type: 'button', onclick: () => {
      this.autoplay = !this.autoplay;
      playBtn.textContent = this.autoplay ? '❚❚ Dừng' : '▶ Tự xoay';
      if (this.autoplay) this.startAutoplay(); else this.stopAutoplay();
    } }, this.autoplay ? '❚❚ Dừng' : '▶ Tự xoay');
    const stage = h('div', { class: 'stage', style: { '--accent': art.accent } as unknown as Record<string, string> },
      artEl, caption,
      h('div', { class: 'stage-controls' },
        h('button', { class: 'btn small', type: 'button', 'aria-label': 'Tư thế trước', onclick: () => { this.autoplay = false; this.stopAutoplay(); playBtn.textContent = '▶ Tự xoay'; this.setPose((this.pose + CLASS_POSES.length - 1) % CLASS_POSES.length); } }, '◀'),
        playBtn,
        h('button', { class: 'btn small', type: 'button', 'aria-label': 'Tư thế sau', onclick: () => { this.autoplay = false; this.stopAutoplay(); playBtn.textContent = '▶ Tự xoay'; this.setPose((this.pose + 1) % CLASS_POSES.length); } }, '▶')),
      h('div', { class: 'pose-strip' }, strip));
    this.stage = { art: artEl, caption, strip };

    const info = h('div', { class: 'class-info' },
      h('h2', { style: { color: art.accent } }, cls.name),
      h('p', { class: 'tagline' }, cls.tagline),
      h('p', null, cls.desc),
      h('div', { class: 'chips' }, cls.roles.map((r) => h('span', { class: 'chip' }, r))),
      h('div', { class: 'difficulty', 'aria-label': `Độ khó ${cls.difficulty} trên 3` }, 'Độ khó ',
        [1, 2, 3].map((n) => h('i', { class: n <= cls.difficulty ? 'on' : '' })),
        h('span', { class: 'muted' }, cls.difficulty === 1 ? 'Dễ' : cls.difficulty === 2 ? 'Vừa' : 'Khó')),
      h('h3', { class: 'sub' }, 'Công pháp khởi đầu'),
      h('div', { class: 'tech' },
        h('span', { class: 'glyph', style: { color: tech.color, borderColor: tech.color } }, tech.glyph),
        h('div', null, h('b', null, tech.name),
          h('div', { class: 'muted small' }, tech.elements.map((e) => ELEMENT_INFO[e].name).join(' · ')))),
      h('ul', { class: 'skills' }, tech.skills.map(({ id, at }) => {
        const sk = SKILLS[id]!;
        return h('li', null,
          h('span', { class: 'sk-glyph', style: { background: sk.icon.color } }, sk.icon.glyph ?? '·'),
          h('div', null,
            h('b', null, sk.name), h('span', { class: 'muted small' }, at <= 1 ? ' · có ngay' : ` · công pháp tầng ${at}`),
            h('div', { class: 'small' }, sk.desc)));
      })),
      cls.note ? h('p', { class: 'note' }, cls.note) : null);

    return h('div', null,
      h('div', { class: 'create-grid' }, list, stage, info),
      this.nav(null, 'Tiếp: Ngoại hình →', () => { this.step = 1; this.render(); }));
  }

  private setPose(i: number): void {
    this.pose = i;
    if (!this.stage) return;
    this.stage.art.style.backgroundPosition = posePosition(i);
    this.stage.caption.textContent = POSE_LABEL[CLASS_POSES[i]!];
    this.stage.art.setAttribute('aria-label', `${CLASSES[this.classId].name} — ${POSE_LABEL[CLASS_POSES[i]!]}`);
    this.stage.strip.forEach((b, j) => b.classList.toggle('on', j === i));
  }

  private startAutoplay(): void {
    if (!this.autoplay || this.timer) return;
    this.timer = setInterval(() => this.setPose((this.pose + 1) % CLASS_POSES.length), 1400);
  }

  private stopAutoplay(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Step 2 — class illustration or a detailed custom drawn look. */
  private stepLook(): HTMLElement {
    const cls = CLASSES[this.classId];
    const art = CLASS_ART[this.classId];
    const maTu = this.classId === 'maTu';
    const look = customLook(this.gender, this.hair, this.hairStyle, this.skinTone, this.eyeColor, this.classId);
    const pick = (mode: 'class' | 'custom') => {
      this.look = mode;
      this.render();
    };
    const choose = (change: () => void) => { change(); this.look = 'custom'; this.render(); };
    const swatches = (label: string, colors: readonly string[], selected: number, set: (i: number) => void) =>
      h('div', { class: 'customizer-swatches', role: 'group', 'aria-label': label }, colors.map((color, i) => h('button', {
        type: 'button', class: `customizer-swatch${selected === i ? ' on' : ''}`, style: { '--swatch': color },
        'aria-label': `${label} ${i + 1}`, 'aria-pressed': String(selected === i), onclick: () => choose(() => set(i)),
      })));

    const modeSwitch = h('div', { class: 'look-mode-switch', role: 'radiogroup', 'aria-label': 'Kiểu ngoại hình' },
      h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(this.look === 'class'),
        class: this.look === 'class' ? 'on' : '', onclick: () => pick('class'),
      }, h('span', { class: 'mode-icon' }, '派'), h('span', null, h('b', null, `Hình ${cls.name}`), h('small', null, 'Minh họa trường phái'))),
      h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(this.look === 'custom'),
        class: this.look === 'custom' ? 'on' : '', onclick: () => pick('custom'),
      }, h('span', { class: 'mode-icon' }, '容'), h('span', null, h('b', null, 'Tùy tạo dung mạo'), h('small', null, maTu ? 'Tóc · dung mạo · y phục · phụ kiện' : 'Tóc · da · ánh mắt'))));

    const classPreview = h('div', { class: 'look-class-showcase', style: { '--accent': art.accent } as unknown as Record<string, string> },
      h('div', { class: 'look-figure class', style: { backgroundImage: `url("${art.atlas}")`, backgroundPosition: posePosition(0) }, 'aria-hidden': 'true' }),
      h('div', null, h('span', { class: 'customizer-kicker' }, 'NGOẠI HÌNH TRƯỜNG PHÁI'), h('h2', null, cls.name),
        h('p', null, art.detail), h('p', { class: 'muted' }, 'Ngoại hình minh họa được thiết kế đồng bộ với công pháp khởi đầu.')));

    const customPreview = h('div', { class: `customizer-shell${maTu ? ' ma-tu' : ''}` },
      h('section', { class: 'customizer-preview', 'aria-label': 'Xem trước nhân vật' },
        h('span', { class: 'customizer-kicker' }, maTu ? 'MA TU · HUYẾT ẢNH' : 'DUNG MẠO HIỆN TẠI'),
        h('div', { class: 'customizer-figure' }, drawnFigure(look, 2.8)),
        h('div', { class: 'customizer-view-label' }, h('span', null, 'Chính diện'), h('span', null, 'Sau lưng')),
        h('p', null, 'Y phục và binh khí sẽ thay đổi theo trang bị trong hành trình.')),
      h('div', { class: 'customizer-controls' },
        h('section', { class: 'customizer-section' },
          h('header', null, h('span', null, '01'), h('div', null, h('b', null, 'Dáng người'), h('small', null, 'Chọn cách xưng hô trong thế giới'))),
          h('div', { class: 'customizer-segment', role: 'group', 'aria-label': 'Giới tính' }, (['nam', 'nu'] as const).map((g) => h('button', {
            type: 'button', class: this.gender === g ? 'on' : '', 'aria-pressed': String(this.gender === g),
            onclick: () => choose(() => { this.gender = g; }),
          }, g === 'nam' ? 'Nam tu' : 'Nữ tu')))),
        h('section', { class: 'customizer-section' },
          h('header', null, h('span', null, '02'), h('div', null, h('b', null, 'Kiểu tóc'), h('small', null, 'Sáu kiểu phát quan và búi tóc'))),
          h('div', { class: 'hair-style-grid', role: 'group', 'aria-label': 'Kiểu tóc' }, CUSTOM_HAIR_STYLES.map((style) => {
            const styleLook = customLook(this.gender, this.hair, style.id, this.skinTone, this.eyeColor, this.classId);
            return h('button', {
              type: 'button', class: this.hairStyle === style.id ? 'on' : '', 'aria-pressed': String(this.hairStyle === style.id),
              onclick: () => choose(() => { this.hairStyle = style.id; }),
            }, h('img', { src: drawnBust(styleLook, 72), alt: '' }), h('span', null, style.label));
          })),
          h('label', null, 'Màu tóc'), swatches('Màu tóc', HAIR_COLORS, this.hair, (i) => { this.hair = i; })),
        h('section', { class: 'customizer-section customizer-face' },
          h('header', null, h('span', null, '03'), h('div', null, h('b', null, 'Khuôn mặt'), h('small', null, 'Sắc da và màu mắt'))),
          h('label', null, 'Sắc da'), swatches('Sắc da', SKIN_TONES, this.skinTone, (i) => { this.skinTone = i; }),
          h('label', null, 'Màu mắt'), swatches('Màu mắt', EYE_COLORS, this.eyeColor, (i) => { this.eyeColor = i; })),
        h('div', { class: 'customizer-outfit-note' }, h('span', null, maTu ? '魔' : '衣'), h('div', null,
          h('b', null, maTu ? 'Huyền Viêm pháp y' : 'Y phục nhập môn'),
          h('small', null, maTu ? 'Đen huyền · đỏ máu · kim văn, riêng cho Ma Tu' : 'Áo vải Thanh Hà · thay đổi khi trang bị y phục mới')))));

    return h('div', null,
      modeSwitch,
      this.look === 'class' ? classPreview : maTu ? this.maTuEditor().el : customPreview,
      h('p', { class: 'muted small center' }, 'Ngoại hình không ảnh hưởng sức mạnh. Đổi lại bất cứ lúc nào trong game: phím K → Ngoại hình trường phái.'),
      this.nav(() => { this.step = 0; this.render(); }, 'Tiếp: Đạo hiệu →', () => { this.step = 2; this.render(); }));
  }

  /** One editor instance per creation, so its tab and view survive re-renders. */
  private maTuEditor(): MaTuDollEditor {
    this.dollEditor ??= new MaTuDollEditor({
      doll: this.doll, gender: this.gender,
      onChange: (doll, gender) => { this.doll = doll; this.gender = gender; this.look = 'custom'; },
    });
    return this.dollEditor;
  }

  /** Step 3 — name + summary, then create on the server. */
  private stepName(): HTMLElement {
    const cls = CLASSES[this.classId];
    const art = CLASS_ART[this.classId];
    const tech = TECHNIQUES[cls.technique]!;
    const look = customLook(this.gender, this.hair, this.hairStyle, this.skinTone, this.eyeColor, this.classId);
    const dollLook = this.look === 'custom' && this.classId === 'maTu';
    const portrait = this.look === 'class' ? classPortrait(this.classId) : (dollLook && dollPortrait(this.doll)) || drawnBust(look);
    const input = h('input', {
      class: 'field big', id: 'char-name', maxlength: '24', value: this.name, placeholder: 'Ví dụ: Lâm Phong',
      autocomplete: 'off', spellcheck: 'false', 'aria-describedby': 'char-name-hint',
    }) as HTMLInputElement;
    const hint = h('div', { class: 'field-hint', id: 'char-name-hint' }, '2–24 ký tự. Người trong thiên hạ sẽ gọi ngươi bằng tên này.');
    const preview = h('b', { class: 'summary-name' }, cleanName(this.name) || 'Vô Danh');
    const err = h('div', { class: 'err', role: 'alert' }, this.msg);
    const submit = () => {
      const name = cleanName(input.value);
      const e = validateName(name);
      if (e) {
        hint.textContent = e;
        hint.classList.add('bad');
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      void this.create(name, err);
    };
    input.addEventListener('input', () => {
      this.name = input.value;
      preview.textContent = cleanName(input.value) || 'Vô Danh';
      if (hint.classList.contains('bad') && !validateName(cleanName(input.value))) {
        hint.classList.remove('bad');
        hint.textContent = '2–24 ký tự. Người trong thiên hạ sẽ gọi ngươi bằng tên này.';
        input.removeAttribute('aria-invalid');
      }
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    setTimeout(() => input.focus(), 30);

    return h('div', null,
      h('div', { class: 'name-grid' },
        h('div', { class: 'name-form' },
          h('label', { for: 'char-name' }, 'Đạo hiệu'), input, hint,
          h('p', { class: 'story' }, 'Ngươi là một thiếu niên bình thường ở Thanh Hà Thôn. Không sư môn, không danh tiếng — chỉ có một cuốn sách cũ không chữ và con đường do chính ngươi lựa chọn.'),
          err),
        h('div', { class: 'summary-card', style: { '--accent': this.look === 'class' ? art.accent : '#c9a45c' } as unknown as Record<string, string> },
          h('div', { class: 'char-portrait big' }, portrait ? h('img', { src: portrait, alt: '' }) : null),
          preview,
          h('div', { class: 'char-class' }, cls.name),
          h('dl', null,
            h('dt', null, 'Công pháp'), h('dd', null, tech.name),
            h('dt', null, 'Kỹ năng đầu'), h('dd', null, SKILLS[tech.skills[0]!.id]?.name ?? '—'),
            h('dt', null, 'Ngoại hình'), h('dd', null, this.look === 'class' ? `Hình ${cls.name}` : `${dollLook ? 'Tùy tạo Ma Tu' : 'Tùy chỉnh'} · ${this.gender === 'nam' ? 'Nam' : 'Nữ'}`)))),
      this.nav(() => { this.step = 1; this.render(); }, this.busy ? 'Đang khai mở…' : 'Bắt đầu tu tiên', submit));
  }

  private async create(name: string, err: HTMLElement): Promise<void> {
    this.busy = true;
    this.name = name;
    this.msg = '';
    err.textContent = '';
    this.el.querySelectorAll<HTMLButtonElement>('.create-nav button').forEach((b) => { b.disabled = true; });
    try {
      await this.cb.onCreate({
        name, classId: this.classId, look: this.look,
        gender: this.look === 'class' ? 'nam' : this.gender,
        hairColor: this.look === 'class' ? 0 : this.hair,
        hairStyle: this.look === 'class' ? undefined : this.hairStyle,
        skinTone: this.look === 'class' ? undefined : this.skinTone,
        eyeColor: this.look === 'class' ? undefined : this.eyeColor,
        doll: this.look === 'custom' && this.classId === 'maTu' ? this.doll : undefined,
      });
    } catch (e) {
      this.busy = false;
      this.msg = e instanceof Error ? e.message : String(e);
      if (this.view === 'create') this.render();
    }
  }
}
