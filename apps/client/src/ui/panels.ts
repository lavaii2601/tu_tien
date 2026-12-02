import {
  CLASS_APPEARANCE_IDS, CODEX_CATEGORIES, DAO_TAM_AXES, DAO_TAM_INFO, EQUIP_SLOTS, FACTIONS, FACTION_IDS, ITEMS, QUESTS, RARITY_INFO, REALMS,
  SPIRIT_ROOTS, STAT_INFO, STAGE_NAMES, favorTier, formatStat, getItem, getQuest, getShop, getSkill, levelOf, realmIndex,
  DEFAULT_DOLL, type Action, type ClassAppearanceId, type CodexCategory, type DollData, type StatKey,
} from '@tmvd/shared';
import { activeClassAppearance, CLASS_ART } from '../art/classArt';
import { drawnFigure } from '../art/lookPreview';
import { iconUrl } from '../art/icons';
import { CONTROLS_HELP, SKILL_KEY_LABELS } from '../config';
import { formatTime } from '../core/util';
import { SLOT_NAMES } from '../modules/equipment/EquipmentSystem';
import {
  buildPlayerLook, CUSTOM_HAIR_STYLES, EYE_COLORS, HAIR_COLORS, MA_TU_ROBE, SKIN_TONES,
  type CustomHairStyle,
} from '../session/GameSession';
import './appearance.css';
import { MaTuDollEditor } from './MaTuDollEditor';
import { bar, h, num } from './dom';
import { Panel } from './Panel';
import type { UIManager } from './UIManager';

const SECT_RANKS = ['Ngoại Môn', 'Nội Môn', 'Chân Truyền', 'Trưởng Lão', 'Tông Chủ'];

export function describeRewards(actions: readonly Action[]): string[] {
  const out: string[] = [];
  for (const a of actions) {
    switch (a.type) {
      case 'giveItem': out.push(`${ITEMS[a.id]?.name ?? a.id}${a.qty > 1 ? ` ×${a.qty}` : ''}`); break;
      case 'linhThach': if (a.amount > 0) out.push(`${a.amount} linh thạch`); break;
      case 'tuVi': out.push(`${a.amount} tu vi`); break;
      case 'contribution': if (a.amount > 0) out.push(`${a.amount} cống hiến`); break;
      case 'insight': out.push(`${a.amount} Điểm Ngộ Đạo`); break;
      case 'daoTam': out.push(`${DAO_TAM_INFO[a.axis].name} ${a.delta > 0 ? '+' : ''}${a.delta}`); break;
      case 'favor': out.push(`${FACTIONS[a.faction].name} ${a.delta > 0 ? '+' : ''}${a.delta}`); break;
      case 'learnTechnique': out.push(`Công pháp mới`); break;
      default: break;
    }
  }
  return out;
}

/* ───────────────────────────── Character (C) ───────────────────────────── */

export class CharacterPanel extends Panel {
  constructor(ui: UIManager) {
    super(ui, 'Nhân Vật · Tu Luyện', '身', 'C', 760);
  }

  render(): void {
    const s = this.ui.session!;
    const w = this.ui.world!;
    const c = s.state.character;
    const cult = s.cultivation;
    const st = s.stats.get();
    const realm = REALMS[realmIndex(c.realm)]!;
    const body = this.reset();
    const req = cult.required;
    const full = cult.full;
    const qi = w.minimap();
    void qi;
    const rate = cult.awakened ? cult.rate(1) : 0;
    const root = c.spiritRoot ? SPIRIT_ROOTS[c.spiritRoot] : null;
    const title = s.daoTam.title();
    body.append(
      h('div', { class: 'cols' },
        h('div', { class: 'col' },
          h('div', { class: 'realm-card' },
            h('div', { class: 'glyph' }, realm.glyph),
            h('div', { style: { flex: '1' } },
              h('div', { class: 'r' }, cult.realmLabel()),
              h('div', { class: 'muted', style: { fontSize: '12px', margin: '2px 0 6px' } }, `${c.name} · ${title.title}`),
              bar('tv', cult.awakened ? c.tuVi / req : 0, cult.awakened ? `Tu vi ${num(c.tuVi)} / ${num(req)}` : 'Chưa dẫn khí nhập thể'),
              h('div', { style: { display: 'flex', gap: '8px', marginTop: '8px', alignItems: 'center' } },
                h('button', { class: `btn ${full ? 'primary' : ''}`, disabled: !full, onclick: () => { w.breakthrough(); this.ui.closeAll(); } }, 'Đột phá'),
                h('span', { class: 'muted', style: { fontSize: '11px' } }, cult.awakened ? `Tọa thiền: ~${rate.toFixed(1)} tu vi/giây (phím T). Linh mạch tăng tốc.` : '')))),
          h('div', { class: 'realm-ladder' }, REALMS.slice(0, 11).map((r, i) => {
            const cur = i === realmIndex(c.realm);
            return h('span', { class: cur ? 'cur' : i < realmIndex(c.realm) ? 'done' : '', title: r.locked ? 'Chương sau' : '' }, `${r.name}${cur && r.stages > 1 ? ` · ${STAGE_NAMES[c.stage]}` : ''}${r.locked ? ' 🔒' : ''}`);
          })),
          h('div', { class: 'divider' }),
          h('h3', { class: 'sub' }, 'Linh Căn'),
          root
            ? h('div', null, h('b', null, root.name), h('div', { class: 'muted', style: { fontSize: '12px' } }, root.summary))
            : h('div', { class: 'muted', style: { fontSize: '12px' } }, 'Chưa trắc nghiệm linh căn — hãy tới Thanh Vân Tông.'),
          h('div', { class: 'divider' }),
          h('h3', { class: 'sub' }, 'Chỉ Số'),
          h('div', { class: 'stat-list' },
            (['maxHp', 'maxMp', 'atk', 'def', 'critRate', 'critDmg', 'moveSpeed', 'hpRegen', 'mpRegen', 'cdr', 'lifesteal', 'skillDmg', 'dmgReduce', 'cultivation'] as StatKey[])
              .flatMap((k) => [h('span', null, STAT_INFO[k].name), h('span', null, formatStat(k, st[k]))]))),
        h('div', { class: 'col' },
          h('h3', { class: 'sub' }, 'Đạo Tâm'),
          h('div', { style: { marginBottom: '8px' } }, h('b', { class: 'gold' }, title.title), h('div', { class: 'muted', style: { fontSize: '12px' } }, title.desc)),
          DAO_TAM_AXES.map((axis) => {
            const info = DAO_TAM_INFO[axis];
            const hidden = info.hiddenUntilFlag && !s.state.flags[info.hiddenUntilFlag];
            const v = s.state.daoTam[axis] ?? 0;
            return h('div', { class: 'dao-row', title: hidden ? 'Thiên Thư chưa hiện chữ…' : info.desc },
              h('span', { style: { color: info.color } }, hidden ? '???' : info.name),
              h('div', { class: 'bar' }, h('i', { style: { background: info.color, transform: `scaleX(${hidden ? 0 : Math.min(1, v / 100)})` } })),
              h('span', { style: { textAlign: 'right' } }, hidden ? '?' : String(v)));
          }),
          h('div', { class: 'divider' }),
          h('h3', { class: 'sub' }, 'Thế Lực'),
          FACTION_IDS.filter((f) => !FACTIONS[f].hidden || (s.state.favor[f] ?? 0) !== 0).map((f) => {
            const v = s.state.favor[f] ?? 0;
            const t = favorTier(v);
            return h('div', { class: 'dao-row', title: FACTIONS[f].desc },
              h('span', null, FACTIONS[f].name),
              h('div', { class: 'bar' }, h('i', { style: { background: t.color, transform: `scaleX(${(v + 100) / 200})` } })),
              h('span', { style: { textAlign: 'right', color: t.color, fontSize: '11px' } }, t.name));
          }),
          h('div', { class: 'divider' }),
          h('div', { class: 'stat-list' },
            h('span', null, 'Tông môn'), h('span', null, c.sect.status === 'member' ? `Thanh Vân · ${SECT_RANKS[c.sect.rank]}` : c.sect.status === 'expelled' ? 'Bị trục xuất' : 'Tán tu'),
            h('span', null, 'Điểm cống hiến'), h('span', null, num(c.contribution)),
            h('span', null, 'Điểm Ngộ Đạo'), h('span', null, String(c.insight)),
            h('span', null, 'Linh thạch'), h('span', null, num(c.linhThach)),
            h('span', null, 'Đạo thệ'), h('span', null, ({ hoVe: 'Hộ vệ', tuDo: 'Tự do', chanTuong: 'Chân tướng', truongSinh: 'Trường sinh', voDanh: 'Vô danh' } as Record<string, string>)[String(s.state.flags.vow ?? '')] ?? '—'),
            h('span', null, 'Thời gian'), h('span', null, formatTime(s.state.meta.playTime)),
            h('span', null, 'Đã hạ'), h('span', null, `${s.state.stats.kills} · tử ${s.state.stats.deaths}`)))));
  }
}

/* ───────────────────────────── Inventory (I) ───────────────────────────── */

export class InventoryPanel extends Panel {
  private selected: string | null = null;

  constructor(ui: UIManager) {
    super(ui, 'Hành Trang · Trang Bị', '囊', 'I', 760, { right: '20px', top: '84px' });
  }

  render(): void {
    const s = this.ui.session!;
    const c = s.state.character;
    const body = this.reset();
    const shopId = this.ui.shopId;
    const equip = h('div', { class: 'equip-grid' }, EQUIP_SLOTS.map((slot) => {
      const it = s.equipment.slots[slot];
      const def = it ? getItem(it.id) : null;
      const el = h('div', { class: 'equip-slot', onclick: () => { if (it) s.equipment.unequip(slot); } },
        h('div', { class: `slot ${def ? `rb-${def.rarity}` : 'empty'}` }, def ? h('img', { src: iconUrl(def.icon) }) : null),
        h('div', null, h('div', { class: 'lbl' }, SLOT_NAMES[slot]), h('div', { class: `nm ${def ? `r-${def.rarity}` : 'muted'}` }, def ? def.name : '—')));
      if (def) this.ui.bindTooltip(el, def.id);
      return el;
    }));
    const quick = h('div', { style: { display: 'flex', gap: '6px', alignItems: 'center', marginTop: '10px' } },
      h('span', { class: 'muted', style: { fontSize: '12px', marginRight: '4px' } }, 'Ô nhanh:'),
      s.state.quickSlots.map((id, i) => {
        const def = id ? getItem(id) : null;
        const el = h('div', { class: `slot small ${def ? `rb-${def.rarity}` : 'empty'}`, style: { cursor: 'pointer' }, onclick: () => {
          if (this.selected && getItem(this.selected).type === 'consumable') {
            s.state.quickSlots[i] = this.selected;
          } else s.state.quickSlots[i] = null;
          this.ui.refreshAll();
        } }, h('span', { class: 'k' }, String(i + 1)), def ? h('img', { src: iconUrl(def.icon) }) : null, def ? h('span', { class: 'n' }, String(s.inventory.count(def.id))) : null);
        return el;
      }));
    const grid = h('div', { class: 'inv-grid' });
    for (let i = 0; i < 60; i++) {
      const st = s.inventory.items[i];
      if (!st) {
        grid.append(h('div', { class: 'slot empty' }));
        continue;
      }
      const def = getItem(st.id);
      const el = h('div', { class: `slot rb-${def.rarity} ${this.selected === st.id ? 'sel' : ''}`, onclick: () => { this.selected = st.id; this.render(); }, ondblclick: () => this.primary(st.id) },
        h('img', { src: iconUrl(def.icon) }), st.qty > 1 ? h('span', { class: 'n' }, String(st.qty)) : null);
      this.ui.bindTooltip(el, st.id);
      grid.append(el);
    }
    const actions = h('div', { class: 'item-actions' });
    if (this.selected && s.inventory.has(this.selected)) {
      const def = getItem(this.selected);
      actions.append(h('b', { class: `r-${def.rarity}`, style: { marginRight: '6px', fontSize: '13px' } }, def.name));
      if (s.equipment.slotFor(def.id)) actions.append(h('button', { class: 'btn small jade', onclick: () => this.primary(def.id) }, 'Trang bị'));
      if (def.type === 'consumable' || def.type === 'manual' || def.id === 'thienThu') actions.append(h('button', { class: 'btn small jade', onclick: () => { s.inventory.use(def.id); this.render(); } }, def.type === 'manual' ? 'Lĩnh ngộ' : 'Sử dụng'));
      if (shopId && getShop(shopId).buys) {
        const p = s.shops.sellPrice(def.id);
        actions.append(h('button', { class: 'btn small', disabled: p <= 0, onclick: () => { s.shops.sell(def.id); this.render(); } }, p > 0 ? `Bán (+${p})` : 'Không thể bán'));
      }
    } else actions.append(h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Chọn một vật phẩm. Nhấp đúp để trang bị/sử dụng. Chọn đan dược rồi bấm ô nhanh để gắn.'));
    body.append(
      h('div', { class: 'cols' },
        h('div', { style: { width: '300px', flex: 'none' } },
          h('div', { class: 'currency' }, h('span', null, 'Linh thạch ', h('b', null, num(c.linhThach))), h('span', null, 'Cống hiến ', h('b', null, num(c.contribution)))),
          equip, quick),
        h('div', { class: 'col' },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' } },
            h('span', { class: 'muted', style: { fontSize: '12px' } }, `${s.inventory.items.length}/60 ô`),
            h('button', { class: 'btn small', onclick: () => s.inventory.sort() }, 'Sắp xếp')),
          grid, actions)));
  }

  private primary(id: string): void {
    const s = this.ui.session!;
    if (s.equipment.slotFor(id)) s.equipment.equip(id);
    else s.inventory.use(id);
    this.render();
  }
}

/* ───────────────────────────── Skills (K) ───────────────────────────── */

export class SkillPanel extends Panel {
  private picked: string | null = null;
  private appearanceOpen = false;
  private previewClass: ClassAppearanceId | 'custom' | null = null;

  constructor(ui: UIManager) {
    super(ui, 'Công Pháp · Kỹ Năng', '功', 'K', 720, { left: '20px', top: 'var(--skill-panel-top)' });
    this.el.classList.add('skill-panel');
  }

  private renderClassGallery(body: HTMLElement): void {
    const s = this.ui.session!;
    const equipped = activeClassAppearance(s.state);
    const selection = this.previewClass ?? (equipped ?? 'custom');
    const options = h('div', { class: 'class-options', role: 'group', 'aria-label': 'Chọn ngoại hình để xem thử' });
    const customOption = h('button', {
      class: 'class-option', type: 'button', 'aria-pressed': selection === 'custom' ? 'true' : 'false', 'data-class': 'custom',
      onclick: () => {
        this.previewClass = 'custom';
        this.render();
        this.body.querySelector<HTMLButtonElement>('[data-class="custom"]')?.focus({ preventScroll: true });
      },
    }, h('span', { class: 'class-option-custom', 'aria-hidden': 'true' }, '✎'), h('span', null, 'Tùy chỉnh'));
    if (selection === 'custom') {
      if (s.state.character.classId === 'maTu') this.renderDollLook(body, equipped === null, options, customOption);
      else this.renderCustomLook(body, equipped === null, options, customOption);
      return;
    }
    const art = CLASS_ART[selection];
    const override = s.state.character.look === 'custom' ? undefined : s.state.character.classAppearance;
    for (const id of CLASS_APPEARANCE_IDS) {
      const option = CLASS_ART[id];
      options.append(h('button', {
        class: 'class-option', type: 'button', 'aria-pressed': id === selection ? 'true' : 'false',
        'data-class': id, style: { borderColor: id === selection ? option.accent : undefined },
        onclick: () => {
          this.previewClass = id;
          this.render();
          this.body.querySelector<HTMLButtonElement>(`[data-class="${id}"]`)?.focus({ preventScroll: true });
        },
      }, h('img', { src: option.portrait, alt: '' }), h('span', null, option.name)));
    }
    options.append(customOption);
    const followsTechnique = equipped !== null && !override;
    const featured = Boolean(art.keyArt);
    body.append(
      h('div', {
        class: `class-preview${featured ? ' class-preview-featured' : ''}`,
        style: { borderColor: art.accent, '--class-accent': art.accent },
      },
        h('div', {
          class: `class-preview-art${featured ? ' key-art' : ''}`,
          style: { backgroundImage: `url("${art.keyArt ?? art.atlas}")` },
          'aria-hidden': 'true',
        }),
        h('div', { class: 'class-preview-copy' },
          art.epithet ? h('div', { class: 'class-preview-kicker' }, art.epithet) : null,
          h('h3', { style: { color: art.accent } }, art.name),
          art.quote ? h('p', { class: 'class-preview-quote' }, art.quote) : null,
          art.tags ? h('div', { class: 'class-preview-tags' }, art.tags.map((tag) => h('span', null, tag))) : null,
          h('p', null, art.detail),
          art.signature ? h('div', { class: 'class-signature' },
            h('span', { class: 'class-signature-glyph', 'aria-hidden': 'true' }, '魔'),
            h('div', null, h('b', null, art.signature.name), h('p', null, art.signature.detail))) : null,
          h('p', { class: 'class-preview-status' },
            h('span', { 'aria-hidden': 'true' }, equipped === selection ? '●' : '○'),
            equipped ? `Đang dùng: ${CLASS_ART[equipped].name}${override ? '' : ' · Theo chủ tu'}` : 'Đang dùng ngoại hình tùy chỉnh.'))),
      options,
      h('p', { class: 'class-note muted' }, 'Ngoại hình này sẽ dùng bộ công pháp và kỹ năng bạn đã trang bị.'),
      h('div', { class: 'class-actions' },
        h('button', { class: 'btn', type: 'button', disabled: followsTechnique, onclick: () => {
          s.setClassAppearance();
          this.previewClass = null;
          this.render();
        } }, 'Theo chủ tu'),
        h('button', { class: 'btn jade', type: 'button', disabled: override === selection, onclick: () => {
          s.setClassAppearance(selection);
          this.render();
        } }, override === selection ? 'Đã áp dụng' : 'Áp dụng ngoại hình')));
  }

  private customGender: 'nam' | 'nu' | null = null;
  private customHair: number | null = null;
  private customHairStyle: CustomHairStyle | null = null;
  private customSkinTone: number | null = null;
  private customEyeColor: number | null = null;

  private dollEditor: MaTuDollEditor | null = null;
  private dollDraft: { doll: DollData; gender: 'nam' | 'nu' } | null = null;

  /** Ma Tu "Tùy chỉnh": the hand-painted paper doll editor; changes apply on "Áp dụng". */
  private renderDollLook(body: HTMLElement, inUse: boolean, options: HTMLElement, customOption: HTMLElement): void {
    const s = this.ui.session!;
    const c = s.state.character;
    for (const id of CLASS_APPEARANCE_IDS) {
      const option = CLASS_ART[id];
      options.append(h('button', {
        class: 'class-option', type: 'button', 'aria-pressed': 'false', 'data-class': id,
        onclick: () => { this.previewClass = id; this.render(); },
      }, h('img', { src: option.portrait, alt: '' }), h('span', null, option.name)));
    }
    options.append(customOption);
    const current = { doll: c.doll ?? { ...DEFAULT_DOLL }, gender: c.gender };
    const apply = h('button', { class: 'btn jade', type: 'button', onclick: () => {
      const d = this.dollDraft ?? current;
      s.setDoll(d.doll, d.gender);
      this.dollDraft = null;
      this.render();
    } }) as HTMLButtonElement;
    const sync = () => {
      const d = this.dollDraft ?? current;
      const unchanged = inUse && d.gender === c.gender && JSON.stringify(d.doll) === JSON.stringify(c.doll ?? null);
      apply.disabled = unchanged;
      apply.textContent = unchanged ? 'Đã áp dụng' : 'Áp dụng ngoại hình';
    };
    this.dollEditor ??= new MaTuDollEditor({
      ...(this.dollDraft ?? current),
      onChange: (doll, gender) => { this.dollDraft = { doll, gender }; sync(); },
    });
    sync();
    body.append(
      this.dollEditor.el,
      options,
      h('p', { class: 'class-note muted' }, 'Ngoại hình tự tạo không ảnh hưởng sức mạnh. Giới tính quyết định cách NPC xưng hô với ngươi.'),
      h('div', { class: 'class-actions' }, apply));
  }

  /** "Tùy chỉnh": drawn look with editable gender and hair colour, previewed with the current robe & weapon. */
  private renderCustomLook(body: HTMLElement, inUse: boolean, options: HTMLElement, customOption: HTMLElement): void {
    const s = this.ui.session!;
    const c = s.state.character;
    const gender = this.customGender ?? c.gender;
    const hair = this.customHair ?? c.hairColor;
    const hairStyle = this.customHairStyle ?? c.hairStyle ?? (gender === 'nam' ? 'crown' : 'long');
    const skinTone = this.customSkinTone ?? c.skinTone ?? 2;
    const eyeColor = this.customEyeColor ?? c.eyeColor ?? 0;
    const maTu = c.classId === 'maTu';
    for (const id of CLASS_APPEARANCE_IDS) {
      const option = CLASS_ART[id];
      options.append(h('button', {
        class: 'class-option', type: 'button', 'aria-pressed': 'false', 'data-class': id,
        onclick: () => { this.previewClass = id; this.render(); },
      }, h('img', { src: option.portrait, alt: '' }), h('span', null, option.name)));
    }
    options.append(customOption);
    const robe = maTu && !s.state.equipment.armor ? MA_TU_ROBE : s.equipment.robeColors();
    const look = buildPlayerLook(gender, hair, robe, s.equipment.weaponKind(), hairStyle, skinTone, eyeColor, maTu ? 'maTu' : undefined);
    const unchanged = inUse && gender === c.gender && hair === c.hairColor && hairStyle === c.hairStyle
      && skinTone === c.skinTone && eyeColor === c.eyeColor;
    body.append(
      h('div', { class: `class-preview custom custom-appearance-editor${maTu ? ' ma-tu' : ''}` },
        h('div', { class: 'class-preview-figure' }, h('span', { class: 'appearance-preview-label' }, maTu ? 'MA TU · HUYẾT ẢNH' : 'XEM TRƯỚC'), drawnFigure(look, 2.2), h('small', null, 'Chính diện · Sau lưng')),
        h('div', { class: 'class-preview-copy appearance-controls' },
          h('div', { class: 'appearance-title' }, h('div', null, h('h3', null, maTu ? 'Ma Tu dung mạo' : 'Tùy tạo dung mạo'), h('p', { class: 'muted' }, inUse ? 'Đang dùng ngoại hình tùy chọn.' : 'Xem thử — chưa áp dụng.')),
            h('span', { class: 'appearance-status' }, unchanged ? 'ĐÃ ÁP DỤNG' : 'BẢN XEM TRƯỚC')),
          h('div', { class: 'appearance-field' }, h('label', null, 'Dáng người'),
            h('div', { class: 'appearance-segment', role: 'group', 'aria-label': 'Giới tính' }, (['nam', 'nu'] as const).map((g) => h('button', {
              type: 'button', class: g === gender ? 'on' : '', 'aria-pressed': String(g === gender),
              onclick: () => { this.customGender = g; this.render(); },
            }, g === 'nam' ? 'Nam tu' : 'Nữ tu')))),
          h('div', { class: 'appearance-field' }, h('label', null, 'Kiểu tóc'),
            h('div', { class: 'appearance-hair-grid', role: 'group', 'aria-label': 'Kiểu tóc' }, CUSTOM_HAIR_STYLES.map((style) => h('button', {
              type: 'button', class: style.id === hairStyle ? 'on' : '', 'aria-pressed': String(style.id === hairStyle),
              onclick: () => { this.customHairStyle = style.id; this.render(); },
            }, style.label)))),
          h('div', { class: 'appearance-field' }, h('label', null, 'Màu tóc'),
            h('div', { class: 'appearance-swatches' }, HAIR_COLORS.map((color, i) => h('button', {
              type: 'button', class: i === hair ? 'on' : '', style: { '--swatch': color },
              'aria-label': `Màu tóc ${i + 1}`, 'aria-pressed': String(i === hair), onclick: () => { this.customHair = i; this.render(); },
            })))),
          h('div', { class: 'appearance-face-row' },
            h('div', { class: 'appearance-field' }, h('label', null, 'Sắc da'),
              h('div', { class: 'appearance-swatches' }, SKIN_TONES.map((color, i) => h('button', {
                type: 'button', class: i === skinTone ? 'on' : '', style: { '--swatch': color },
                'aria-label': `Sắc da ${i + 1}`, 'aria-pressed': String(i === skinTone), onclick: () => { this.customSkinTone = i; this.render(); },
              })))),
            h('div', { class: 'appearance-field' }, h('label', null, 'Màu mắt'),
              h('div', { class: 'appearance-swatches' }, EYE_COLORS.map((color, i) => h('button', {
                type: 'button', class: i === eyeColor ? 'on' : '', style: { '--swatch': color },
                'aria-label': `Màu mắt ${i + 1}`, 'aria-pressed': String(i === eyeColor), onclick: () => { this.customEyeColor = i; this.render(); },
              }))))))),
      options,
      h('p', { class: 'class-note muted' }, 'Giới tính cũng quyết định cách NPC xưng hô với ngươi. Y phục và binh khí theo trang bị đang mặc.'),
      h('div', { class: 'class-actions' },
        h('button', { class: 'btn jade', type: 'button', disabled: unchanged, onclick: () => {
          s.setCustomLook(gender, hair, hairStyle, skinTone, eyeColor);
          this.customGender = null;
          this.customHair = null;
          this.customHairStyle = null;
          this.customSkinTone = null;
          this.customEyeColor = null;
          this.render();
        } }, unchanged ? 'Đã áp dụng' : 'Áp dụng ngoại hình')));
  }

  render(): void {
    const s = this.ui.session!;
    const body = this.reset();
    body.append(h('div', { class: 'skill-tabs', role: 'group', 'aria-label': 'Nội dung bảng công pháp' },
      [false, true].map((open) => h('button', {
        class: 'btn small', type: 'button', 'aria-pressed': this.appearanceOpen === open ? 'true' : 'false',
        onclick: () => { this.appearanceOpen = open; this.render(); body.scrollTop = 0; },
      }, open ? 'Ngoại hình trường phái' : 'Công pháp & kỹ năng'))));
    if (this.appearanceOpen) {
      this.renderClassGallery(body);
      return;
    }
    const sk = s.skills;
    const slots = h('div', { class: 'slot-pick' }, sk.slots.map((id, i) => {
      const def = id ? getSkill(id) : null;
      return h('div', { style: { textAlign: 'center' } },
        h('div', { class: `slot ${def ? '' : 'empty'}`, onclick: () => {
          if (this.picked) sk.setSlot(i, this.picked);
          else sk.setSlot(i, null);
          this.picked = null;
          this.render();
        } }, def ? h('img', { src: iconUrl(def.icon) }) : null),
        h('div', { class: 'muted', style: { fontSize: '11px', marginTop: '3px' } }, SKILL_KEY_LABELS[i]));
    }));
    const art = s.equipment.artifactSkill();
    body.append(h('div', null,
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
        h('span', null, 'Điểm Ngộ Đạo: ', h('b', { class: 'gold' }, String(s.state.character.insight))),
        h('span', { class: 'muted', style: { fontSize: '12px' } }, this.picked ? `Đã chọn ${getSkill(this.picked).name} — bấm một ô để gắn` : 'Chọn kỹ năng rồi bấm ô để gắn · bấm ô trống để gỡ')),
      slots,
      art ? h('div', { class: 'muted', style: { fontSize: '12px', textAlign: 'center', marginBottom: '8px' } }, `Pháp bảo [R]: ${getSkill(art).name} — ${getSkill(art).desc}`) : null));
    const list = sk.learnedList();
    if (!list.length) {
      body.append(h('p', { class: 'muted' }, 'Ngươi chưa lĩnh ngộ công pháp nào.'));
      return;
    }
    for (const { def, level } of list) {
      const chk = sk.upgradeCheck(def.id);
      const isMain = s.state.techniques.main === def.id;
      const compat = sk.rootCompat(def.elements);
      body.append(h('div', { class: `tech ${isMain ? 'main' : ''}` },
        h('div', { class: 'hd' },
          h('div', { class: 'gl', style: { color: def.color } }, def.glyph),
          h('div', { class: 'nm' }, def.name, ' ', h('span', { class: 'tag' }, def.school), def.ma ? h('span', { class: 'tag', style: { color: '#e0304a', marginLeft: '4px' } }, 'Ma công') : null, compat > 0 ? h('span', { class: 'tag', style: { color: '#8fcf8a', marginLeft: '4px' } }, compat >= 1 ? 'Hợp linh căn' : 'Tương thích') : null),
          h('div', { class: 'lv' }, `Tầng ${level}/${def.maxLevel}`)),
        h('div', { class: 'ds' }, def.desc),
        h('div', { class: 'skills' }, def.skills.map((x) => {
          const skd = getSkill(x.id);
          const unlocked = x.at <= level;
          const chip = h('div', { class: `skill-chip ${unlocked ? '' : 'locked'} ${this.picked === x.id ? 'sel' : ''}`, title: `${skd.desc}\nLinh lực ${skd.cost} · Hồi ${skd.cooldown}s`, onclick: () => { if (unlocked) { this.picked = this.picked === x.id ? null : x.id; this.render(); } } },
            h('img', { src: iconUrl(skd.icon) }), unlocked ? skd.name : `${skd.name} (tầng ${x.at})`);
          return chip;
        })),
        h('div', { style: { display: 'flex', gap: '8px', marginTop: '8px', alignItems: 'center' } },
          h('button', { class: 'btn small jade', disabled: !chk.ok, onclick: () => { sk.upgrade(def.id); this.render(); } }, level >= def.maxLevel ? 'Đại thành' : `Lĩnh ngộ tầng ${level + 1} (${chk.cost} điểm)`),
          !chk.ok && chk.reason && level < def.maxLevel ? h('span', { class: 'muted', style: { fontSize: '11px' } }, chk.reason) : null,
          h('span', { style: { flex: '1' } }),
          isMain ? h('span', { class: 'gold', style: { fontSize: '12px' } }, '★ Chủ tu') : h('button', { class: 'btn small', onclick: () => { sk.setMain(def.id); this.render(); } }, `Đặt chủ tu (×${def.cultivationMul.toFixed(2)})`))));
    }
  }
}

/* ───────────────────────────── Quests (J) ───────────────────────────── */

export class QuestPanel extends Panel {
  private sel: string | null = null;

  constructor(ui: UIManager) {
    super(ui, 'Nhiệm Vụ', '卷', 'J', 760);
  }

  render(): void {
    const s = this.ui.session!;
    const body = this.reset();
    const active = Object.keys(s.state.quests.active).map(getQuest).sort((a, b) => (a.kind === 'main' ? -1 : 0) - (b.kind === 'main' ? -1 : 0));
    const done = s.state.quests.completed.map(getQuest);
    if (!this.sel || !QUESTS[this.sel]) this.sel = active[0]?.id ?? done[0]?.id ?? null;
    const item = (q: ReturnType<typeof getQuest>, isDone: boolean) => h('div', { class: `qitem ${q.kind === 'main' ? 'main' : ''} ${isDone ? 'done' : ''} ${this.sel === q.id ? 'sel' : ''}`, onclick: () => { this.sel = q.id; this.render(); } },
      h('div', { class: 'k' }, q.kind === 'main' ? 'CHÍNH TUYẾN' : q.kind === 'sect' ? 'TÔNG VỤ' : 'PHỤ TUYẾN'), q.name);
    const detail = h('div', { class: 'qdetail' });
    if (this.sel) {
      const q = getQuest(this.sel);
      const a = s.state.quests.active[q.id];
      const isDone = s.state.quests.completed.includes(q.id);
      detail.append(h('h3', null, q.name), h('p', null, q.desc),
        h('ol', { class: 'steps' }, q.steps.map((st, i) => {
          const cls = isDone || (a && i < a.step) ? 'done' : a && i === a.step ? 'cur' : '';
          if (!isDone && (!a || i > a.step)) return null;
          const objs = a && i === a.step ? st.obj.map((o, oi) => s.quests.objectiveView(q.id, o, oi)).filter((v) => v.max > 1) : [];
          return h('li', { class: cls }, st.text, objs.map((v) => h('span', { class: 'muted' }, ` (${v.cur}/${v.max})`)));
        })),
        ...(a ? [h('button', {
          class: `btn jade ${s.quests.guidedId === q.id ? 'primary' : ''}`,
          onclick: () => { s.quests.guide(q.id); this.render(); },
        }, s.quests.guidedId === q.id ? 'Đang dẫn đường' : 'Dẫn đường tới nhiệm vụ')] : []),
        h('div', { class: 'divider' }),
        h('div', { class: 'muted', style: { fontSize: '12px' } }, 'Phần thưởng: ', describeRewards(q.rewards).join(' · ') || '—'));
    } else detail.append(h('p', { class: 'muted' }, 'Chưa có nhiệm vụ nào.'));
    body.append(h('div', { class: 'cols' },
      h('div', { style: { width: '250px', flex: 'none' } },
        h('h3', { class: 'sub' }, `Đang làm (${active.length})`), h('div', { class: 'qlist' }, active.map((q) => item(q, false))),
        h('h3', { class: 'sub', style: { marginTop: '14px' } }, `Đã xong (${done.length})`), h('div', { class: 'qlist' }, done.slice().reverse().map((q) => item(q, true)))),
      h('div', { class: 'col' }, detail)));
  }
}

/* ───────────────────────────── Codex (B) ───────────────────────────── */

export class CodexPanel extends Panel {
  private cat: CodexCategory = 'thienDia';
  private entry: string | null = null;

  constructor(ui: UIManager) {
    super(ui, 'Vô Tự Thiên Thư', '書', 'B', 820);
  }

  render(): void {
    const s = this.ui.session!;
    const body = this.reset();
    const all = s.codex.list();
    const prog = s.codex.progress();
    const page = h('div', { class: 'codex-page' });
    if (!s.inventory.has('thienThu')) {
      page.append(h('p', { class: 'blank' }, 'Ngươi chưa có Vô Tự Thiên Thư.'));
    } else if (this.entry) {
      const e = s.codex.entry(this.entry);
      page.append(h('div', { style: { cursor: 'pointer', color: '#8a5a3a', fontSize: '12px', marginBottom: '8px' }, onclick: () => { this.entry = null; this.render(); } }, '← trở lại'),
        h('h3', null, e?.title ?? ''), ...(e?.text ?? '').split('\n').map((p) => h('p', null, p)));
    } else {
      const list = all.filter((e) => e.cat === this.cat);
      page.append(h('h3', null, CODEX_CATEGORIES[this.cat]),
        list.length ? h('div', { class: 'entry-list' }, list.map((e) => h('div', { onclick: () => { this.entry = e.id; this.render(); } }, `◆ ${e.title}`))) : h('p', { class: 'blank' }, 'Trang giấy vẫn trắng tinh… Hãy khám phá thêm thế giới.'));
    }
    page.append(h('div', { class: 'stamp' }, '無'));
    body.append(
      h('div', { class: 'muted', style: { fontSize: '12px', marginBottom: '10px' } }, `Thiên Thư đã hiện chữ: ${prog.have}/${prog.total} trang — mỗi khi ngươi hiểu thêm về thế giới, sách lại ghi thêm một dòng.`),
      h('div', { class: 'codex-book' },
        h('div', { class: 'codex-cats' }, (Object.keys(CODEX_CATEGORIES) as CodexCategory[]).map((c) => h('button', { class: `btn small ${this.cat === c ? 'primary' : ''}`, onclick: () => { this.cat = c; this.entry = null; this.render(); } }, `${CODEX_CATEGORIES[c]} (${all.filter((e) => e.cat === c).length})`))),
        page));
  }
}

/* ───────────────────────────── Shop ───────────────────────────── */

export class ShopPanel extends Panel {
  constructor(ui: UIManager) {
    super(ui, 'Cửa Hàng', '市', '', 560, { left: '20px', top: '84px' });
  }

  override close(): void {
    super.close();
    this.ui.shopId = null;
    this.ui.panels.inventory.refresh();
  }

  render(): void {
    const s = this.ui.session!;
    const id = this.ui.shopId;
    const body = this.reset();
    if (!id) return;
    const shop = getShop(id);
    (this.el.querySelector('h2') as HTMLElement).textContent = shop.name;
    const wallet = s.shops.wallet(shop);
    const mul = s.shops.multiplier(shop);
    body.append(h('div', null,
      h('div', { class: 'currency' },
        h('span', null, shop.currency === 'contribution' ? 'Cống hiến ' : 'Linh thạch ', h('b', null, num(wallet))),
        shop.currency === 'linhThach' && Math.abs(mul - 1) > 0.01 ? h('span', { class: mul < 1 ? 'ok' : 'err' }, mul < 1 ? `Giảm giá ${Math.round((1 - mul) * 100)}% nhờ danh tiếng` : `Đắt hơn ${Math.round((mul - 1) * 100)}% — thanh danh không tốt`) : null),
      h('div', { class: 'shop-list' }, s.shops.entries(id).map((e) => {
        const def = getItem(e.id);
        const el = h('div', { class: `shop-item ${e.available ? '' : 'locked'}`, onclick: () => { if (e.available) { s.shops.buy(id, e.id); this.render(); this.ui.panels.inventory.refresh(); } } },
          h('div', { class: `slot rb-${def.rarity}` }, h('img', { src: iconUrl(def.icon) })),
          h('div', null, h('div', { class: `nm r-${def.rarity}` }, def.name), h('div', { class: 'pr' }, e.available ? `${num(e.price)} ${shop.currency === 'contribution' ? 'cống hiến' : 'linh thạch'}` : e.lockedText ?? 'Chưa mở')));
        this.ui.bindTooltip(el, e.id);
        return el;
      })),
      shop.buys ? h('p', { class: 'muted', style: { fontSize: '12px' } }, 'Chọn vật phẩm trong hành trang để bán.') : null));
  }
}

/* ───────────────────────────── Menu (Esc) ───────────────────────────── */

export class MenuPanel extends Panel {
  private view: 'main' | 'account' | 'keys' = 'main';
  private msg = '';
  private busy = false;

  constructor(ui: UIManager) {
    super(ui, 'Thiên Mệnh Vô Danh', '天', 'Esc', 460);
  }

  override open(): void {
    this.view = 'main';
    this.msg = '';
    super.open();
  }

  render(): void {
    const w = this.ui.world!;
    const s = this.ui.session!;
    const api = s.saves.api;
    const body = this.reset();
    if (this.view === 'keys') {
      body.append(h('div', { class: 'keys-table' }, CONTROLS_HELP.flatMap(([k, d]) => [h('b', null, k), h('span', null, d)])),
        h('p', { class: 'muted', style: { fontSize: '12px' } }, 'Lưu ý: phím W dùng để di chuyển nên ô kỹ năng thứ hai/ba/tư là E, F và chuột phải.'),
        h('button', { class: 'btn', onclick: () => { this.view = 'main'; this.render(); } }, '← Trở lại'));
      return;
    }
    if (this.view === 'account') {
      if (api.loggedIn) {
        body.append(h('p', null, 'Đã đăng nhập: ', h('b', { class: 'gold' }, api.user?.username ?? '')),
          h('p', { class: 'muted', style: { fontSize: '12px' } }, 'Nhân vật được lưu trên máy chủ (và một bản dự phòng trên máy này).'),
          h('div', { style: { display: 'flex', gap: '8px' } },
            h('button', { class: 'btn jade', disabled: this.busy, onclick: () => void this.save() }, 'Lưu ngay'),
            h('button', { class: 'btn', disabled: this.busy, onclick: () => void this.logout() }, 'Lưu & đăng xuất')));
      } else {
        // The session ended mid-game (expired or banned): keep playing on the local backup.
        body.append(h('p', { class: 'err' }, 'Phiên đăng nhập đã kết thúc.'),
          h('p', { class: 'muted', style: { fontSize: '12px' } }, 'Tiến trình vẫn được lưu dự phòng trên máy này. Về màn hình chính và đăng nhập lại — bản mới nhất sẽ tự được đưa lên máy chủ.'),
          h('button', { class: 'btn jade', onclick: () => { this.ui.closeAll(); w.quitToTitle(); } }, 'Về màn hình đăng nhập'));
      }
      body.append(h('div', { class: this.msg.startsWith('Đã') ? 'ok' : 'err' }, this.msg),
        h('button', { class: 'btn', style: { marginTop: '8px' }, onclick: () => { this.view = 'main'; this.msg = ''; this.render(); } }, '← Trở lại'));
      return;
    }
    const classGuideButton = h('button', { class: 'btn', onclick: () => { this.ui.closeAll(); s.tutorials.showClassGuide(true); } }, 'Gợi ý theo class');
    body.append(h('div', { class: 'title-menu', style: { width: '100%' } },
      classGuideButton,
      h('button', { class: 'btn', onclick: () => this.ui.closeAll() }, 'Tiếp tục'),
      h('button', { class: 'btn jade', onclick: () => void this.save() }, 'Lưu game'),
      h('button', { class: 'btn', onclick: () => { this.view = 'account'; this.render(); } }, api.loggedIn ? `Tài khoản: ${api.user?.username}` : 'Tài khoản (cần đăng nhập lại)'),
      h('button', { class: 'btn', onclick: () => { this.view = 'keys'; this.render(); } }, 'Phím điều khiển'),
      h('button', { class: 'btn', onclick: () => { this.ui.closeAll(); w.quitToTitle(); } }, 'Lưu & về màn hình chính')),
      h('div', { class: this.msg.startsWith('Đã') ? 'ok' : 'err', style: { marginTop: '10px' } }, this.msg));
  }

  private async save(): Promise<void> {
    const w = this.ui.world!;
    this.msg = 'Đang lưu…';
    this.render();
    const off = this.ui.session!.bus.on('save:done', (e) => {
      if (!e.ok) this.msg = `Lỗi lưu (${e.where === 'cloud' ? 'đám mây' : 'máy'}): ${e.message ?? ''}`;
    });
    await w.saveGame();
    off();
    if (!this.msg.startsWith('Lỗi')) this.msg = this.ui.session!.saves.api.loggedIn ? 'Đã lưu lên máy chủ.' : 'Đã lưu dự phòng trên máy này (chưa đăng nhập).';
    this.render();
  }

  /** Save to the server first, then end the session and return to the login screen. */
  private async logout(): Promise<void> {
    const w = this.ui.world!;
    const s = this.ui.session!;
    this.busy = true;
    this.msg = 'Đang lưu…';
    this.render();
    let failed = '';
    const off = s.bus.on('save:done', (e) => { if (!e.ok && e.where === 'cloud') failed = e.message ?? 'lỗi'; });
    await w.saveGame();
    off();
    this.busy = false;
    if (failed) {
      this.msg = `Lỗi lưu lên máy chủ: ${failed}. Chưa đăng xuất để tránh mất tiến trình.`;
      this.render();
      return;
    }
    s.saves.api.logout();
    this.ui.closeAll();
    w.quitToTitle();
  }
}

export { RARITY_INFO, levelOf };
