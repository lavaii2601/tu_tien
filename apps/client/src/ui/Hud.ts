import { CLASSES, GROUND, REALMS, STATUSES, TANG_TIEN_CHAMBERS, ZONE_DEFS, getItem, getSkill, realmIndex, tangTienChamberAt } from '@tmvd/shared';
import { iconUrl } from '../art/icons';
import { drawnBust } from '../art/lookPreview';
import { dollPortrait, dollReady, playerDoll } from '../art/maTuDoll';
import { activeClassAppearance, CLASS_ART, classPortrait, type PortraitMood } from '../art/classArt';
import { isVoid } from '../art/tiles';
import { SKILL_KEY_LABELS } from '../config';
import type { MinimapData } from '../world/WorldApi';
import { clear, h } from './dom';
import type { UIManager } from './UIManager';

const GROUND_COLOR: Record<number, string> = {
  [GROUND.grass]: '#4a6e40', [GROUND.grassDark]: '#3a5634', [GROUND.grassFlower]: '#527a46', [GROUND.dirt]: '#8a7052',
  [GROUND.path]: '#8c8880', [GROUND.plaza]: '#cfcbbf', [GROUND.wood]: '#8a6440', [GROUND.water]: '#2d5a6e', [GROUND.shallow]: '#4f8c8e',
  [GROUND.sand]: '#c2ac82', [GROUND.rock]: '#6c6862', [GROUND.swamp]: '#465036', [GROUND.farm]: '#6a7a48', [GROUND.moss]: '#4b6a3e',
  [GROUND.ancient]: '#5c6070', [GROUND.cloud]: '#c8d4de', [GROUND.darkSoil]: '#3d3631', [GROUND.bloodStone]: '#5a2228', [GROUND.brick]: '#94583f',
  [GROUND.forest]: '#4a5534',
};

/** Heads-up display: vitals, skill bar, minimap, quest tracker, boss bar, toasts. Updated every frame. */
export class Hud {
  readonly el: HTMLElement;
  private readonly hpFill: HTMLElement;
  private readonly hpShield: HTMLElement;
  private readonly hpText: HTMLElement;
  private readonly mpFill: HTMLElement;
  private readonly mpText: HTMLElement;
  private readonly tvFill: HTMLElement;
  private readonly nameEl: HTMLElement;
  private readonly portraitImage: HTMLImageElement;
  private readonly portraitFrame: HTMLElement;
  private fallbackPortrait: string | null = null;
  private fallbackKey = '';
  private readonly portraitGlyph: HTMLElement;
  private readonly portraitLevel: HTMLElement;
  private readonly statusEl: HTMLElement;
  private readonly skillbar: HTMLElement;
  private readonly tracker: HTMLElement;
  private readonly party: HTMLElement;
  private readonly toasts: HTMLElement;
  private readonly zoneTitle: HTMLElement;
  private readonly hintEl: HTMLElement;
  private readonly channelEl: HTMLElement;
  private readonly bossEl: HTMLElement;
  private readonly tribEl: HTMLElement;
  private readonly zoneLabel: HTMLElement;
  private readonly clock: HTMLElement;
  private readonly mini: HTMLCanvasElement;
  private miniBase: HTMLCanvasElement | null = null;
  private miniZone = '';
  private slotEls: { el: HTMLElement; cd: HTMLElement; cdt: HTMLElement; id: string | null; kind: 'skill' | 'artifact' | 'quick' | 'dodge' }[] = [];
  private bossFill: HTMLElement | null = null;
  private bossTrail: HTMLElement | null = null;
  private bossPhase: HTMLElement | null = null;
  private zoneTitleTimer: ReturnType<typeof setTimeout> | null = null;
  private trackerTimer = 0;
  private statusKey = '';

  constructor(private readonly ui: UIManager) {
    this.hpFill = h('i');
    this.hpShield = h('b', { style: { transform: 'scaleX(0)' } });
    this.hpText = h('span');
    this.mpFill = h('i');
    this.mpText = h('span');
    this.tvFill = h('i');
    this.nameEl = h('div', { class: 'hud-name' });
    this.portraitGlyph = h('span', { class: 'realm-glyph', 'aria-hidden': 'true' });
    this.portraitLevel = h('span', { class: 'lv' });
    this.portraitImage = h('img', { alt: '', draggable: 'false' }) as HTMLImageElement;
    this.portraitFrame = h('div', { class: 'portrait' },
      h('span', { class: 'portrait-halo', 'aria-hidden': 'true' }),
      this.portraitImage,
      this.portraitGlyph, this.portraitLevel);
    this.statusEl = h('div', { class: 'hud-status' });
    this.skillbar = h('div', { class: 'skillbar interactive' });
    this.tracker = h('div', { class: 'tracker' });
    this.party = h('div', { class: 'party-panel interactive' });
    this.toasts = h('div', { class: 'toasts' });
    this.zoneTitle = h('div', { class: 'zone-title' });
    this.hintEl = h('div', { class: 'hint', style: { display: 'none' } });
    this.channelEl = h('div', { class: 'channel', style: { display: 'none' } }, h('div', { class: 'bar' }, h('i')));
    this.bossEl = h('div', { class: 'bossbar', style: { display: 'none' } });
    this.tribEl = h('div', { class: 'trib-banner', style: { display: 'none' } });
    this.mini = h('canvas', { width: '380', height: '380' }) as HTMLCanvasElement;
    this.zoneLabel = h('div', { class: 'hud-zone' });
    this.clock = h('div', { class: 'clock' });
    this.el = h('div', { class: 'hud' },
      h('div', { class: 'hud-player' }, this.portraitFrame,
        h('div', { class: 'hud-bars' }, this.nameEl,
          h('div', { class: 'bar hp' }, this.hpFill, this.hpShield, this.hpText),
          h('div', { class: 'bar mp' }, this.mpFill, this.mpText),
          h('div', { class: 'bar tv' }, this.tvFill),
          this.statusEl)),
      h('div', { class: 'minimap' }, this.mini), h('div', { class: 'minimap-n' }, 'BẮC'),
      this.zoneLabel, this.clock, this.tracker, this.party, this.toasts, this.zoneTitle, this.hintEl, this.channelEl, this.bossEl, this.tribEl,
      this.skillbar,
      h('div', { class: 'menu-hint' }, h('b', null, 'C'), ' Nhân vật · ', h('b', null, 'I'), ' Hành trang · ', h('b', null, 'K'), ' Công pháp · ', h('b', null, 'J'), ' Nhiệm vụ · ', h('b', null, 'B'), ' Thiên Thư · ', h('b', null, 'T'), ' Tọa thiền · ', h('b', null, 'Esc'), ' Menu'));
    ui.root.appendChild(this.el);
    this.buildSkillbar();
    this.buildTracker();
    this.buildParty();
  }

  /* ───────── skill bar ───────── */

  buildSkillbar(): void {
    const s = this.ui.session!;
    clear(this.skillbar);
    this.slotEls = [];
    const make = (id: string | null, key: string, kind: 'skill' | 'artifact' | 'quick' | 'dodge', icon: string | null, small = false, count?: number) => {
      const cd = h('div', { class: 'cd' });
      const cdt = h('div', { class: 'cdt' });
      const el = h('div', { class: `slot ${small ? 'small' : ''} ${icon ? '' : 'empty'}` }, h('span', { class: 'k' }, key), icon ? h('img', { src: icon }) : null, cd, cdt, count !== undefined ? h('span', { class: 'n' }, String(count)) : null);
      if (id && kind === 'skill') el.title = `${getSkill(id).name}\n${getSkill(id).desc}`;
      this.slotEls.push({ el, cd, cdt, id, kind });
      return el;
    };
    s.skills.slots.forEach((id, i) => this.skillbar.append(make(id, SKILL_KEY_LABELS[i] === 'Chuột phải' ? 'RMB' : SKILL_KEY_LABELS[i]!, 'skill', id ? iconUrl(getSkill(id).icon) : null)));
    this.skillbar.append(h('div', { class: 'sep' }));
    const art = s.equipment.artifactSkill();
    this.skillbar.append(make(art, 'R', 'artifact', art ? iconUrl(getSkill(art).icon) : null));
    const dodge = h('div', { style: { textAlign: 'center' } }, make('dodge', 'Space', 'dodge', iconUrl({ shape: 'skill', color: '#bfe8ff', glyph: '閃' }), true), h('div', { class: 'dodge-pips' }, h('i'), h('i')));
    this.skillbar.append(dodge);
    this.skillbar.append(h('div', { class: 'sep' }));
    s.state.quickSlots.forEach((id, i) => this.skillbar.append(make(id, String(i + 1), 'quick', id ? iconUrl(getItem(id).icon) : null, true, id ? s.inventory.count(id) : undefined)));
  }

  private updateSkillbar(): void {
    const w = this.ui.world!;
    const s = this.ui.session!;
    const v = w.vitals();
    for (const sl of this.slotEls) {
      let left = 0;
      let total = 1;
      if ((sl.kind === 'skill' || sl.kind === 'artifact') && sl.id) {
        const r = s.skills.remaining(sl.id);
        left = r.left;
        total = r.total;
        sl.el.classList.toggle('nomp', getSkill(sl.id).cost > v.mp);
      } else if (sl.kind === 'quick' && sl.id) {
        left = v.potionCd;
        total = 1.2;
      } else if (sl.kind === 'dodge') {
        left = v.dodge > 0 ? 0 : (1 - v.dodgeProgress) * 1.4;
        total = 1.4;
        const pips = sl.el.parentElement?.querySelectorAll('.dodge-pips i');
        pips?.forEach((p, i) => p.classList.toggle('on', i < v.dodge));
      }
      const p = left > 0 ? Math.min(100, (left / total) * 100) : 0;
      sl.cd.style.setProperty('--p', `${p}%`);
      sl.cdt.textContent = left > 0.05 && sl.kind !== 'dodge' ? (left >= 1 ? String(Math.ceil(left)) : left.toFixed(1)) : '';
    }
  }

  /* ───────── tracker ───────── */

  buildTracker(): void {
    const s = this.ui.session!;
    clear(this.tracker);
    for (const q of s.quests.tracker().slice(0, 5)) {
      this.tracker.append(h('div', {
        class: `q ${q.kind === 'main' ? 'main' : ''} ${s.quests.guidedId === q.id ? 'guided' : ''}`,
        title: 'Nhấp để dẫn đường',
        onclick: () => { s.quests.guide(q.id); this.buildTracker(); },
      },
        h('h4', null, q.name),
        h('p', null, q.step),
        q.objectives.map((o) => h('div', { class: `o ${o.done ? 'done' : ''}` }, `${o.text} ${o.cur}/${o.max}`))));
    }
  }

  buildParty(): void {
    const s = this.ui.session!;
    const party = s.realtime.party;
    clear(this.party);
    this.party.style.display = party ? 'block' : 'none';
    if (!party) return;
    this.party.append(h('div', { class: 'party-head' }, h('b', null, 'Tổ đội'), h('span', null, `${party.members.length}/4`)));
    for (const member of party.members) {
      const cls = member.classId ? CLASSES[member.classId] : null;
      this.party.append(h('div', { class: `party-member ${member.peerId === party.leaderId ? 'leader' : ''}` },
        h('span', { class: 'party-role' }, member.peerId === party.leaderId ? '◆' : '◇'),
        h('div', null, h('b', null, member.name), h('small', null, `${cls?.name ?? 'Tu sĩ'} · Cấp ${member.level} · ${ZONE_DEFS[member.zone]?.name ?? member.zone}`))));
    }
    this.party.append(h('button', { class: 'btn small', onclick: () => s.realtime.leave() }, 'Rời tổ đội'));
  }

  /* ───────── notifications ───────── */

  toast(text: string, kind: string): void {
    const t = h('div', { class: `toast ${kind}` }, text);
    this.toasts.append(t);
    while (this.toasts.children.length > 7) this.toasts.firstChild?.remove();
    setTimeout(() => t.classList.add('out'), kind === 'realm' || kind === 'quest' ? 5200 : 3800);
    setTimeout(() => t.remove(), kind === 'realm' || kind === 'quest' ? 5800 : 4400);
  }

  showZoneTitle(name: string, subtitle: string): void {
    clear(this.zoneTitle).append(h('h1', null, name), h('div', { class: 'rule' }), h('p', null, subtitle));
    this.zoneTitle.classList.add('show');
    if (this.zoneTitleTimer) clearTimeout(this.zoneTitleTimer);
    this.zoneTitleTimer = setTimeout(() => this.zoneTitle.classList.remove('show'), 3200);
  }

  setHint(text: string | null): void {
    this.hintEl.style.display = text ? 'block' : 'none';
    if (text) this.hintEl.textContent = text;
  }

  setTribulation(open: boolean, text?: string): void {
    this.tribEl.style.display = open ? 'block' : 'none';
    if (text) this.tribEl.textContent = `⚡ ${text} ⚡`;
  }

  bossStart(name: string, title: string): void {
    this.bossFill = h('i');
    this.bossTrail = h('b');
    this.bossPhase = h('div', { class: 'phase' });
    clear(this.bossEl).append(h('div', { class: 'name' }, name), h('div', { class: 'title' }, title), h('div', { class: 'bar' }, this.bossTrail, this.bossFill), this.bossPhase);
    this.bossEl.style.display = 'block';
  }

  bossUpdate(ratio: number, phase?: string): void {
    if (!this.bossFill || !this.bossTrail || !this.bossPhase) return;
    this.bossFill.style.transform = `scaleX(${Math.max(0, ratio)})`;
    this.bossTrail.style.transform = `scaleX(${Math.max(0, ratio)})`;
    this.bossPhase.textContent = phase ? `— ${phase} —` : '';
  }

  bossEnd(): void {
    this.bossEl.style.display = 'none';
  }

  /* ───────── per-frame ───────── */

  update(dt: number): void {
    const w = this.ui.world;
    const s = this.ui.session;
    if (!w || !s) return;
    const v = w.vitals();
    const c = s.state.character;
    this.hpFill.style.transform = `scaleX(${v.hp / v.maxHp})`;
    this.hpShield.style.transform = `scaleX(${Math.min(1, v.shield / v.maxHp)})`;
    this.hpText.textContent = `${Math.ceil(v.hp)} / ${v.maxHp}`;
    this.mpFill.style.transform = `scaleX(${v.mp / Math.max(1, v.maxMp)})`;
    this.mpText.textContent = `${Math.floor(v.mp)} / ${v.maxMp}`;
    this.tvFill.style.transform = `scaleX(${s.cultivation.awakened ? Math.min(1, c.tuVi / s.cultivation.required) : 0})`;
    const realm = REALMS[realmIndex(c.realm)]!;
    const nameHtml = `${c.name}<small>${s.cultivation.realmLabel()}</small>`;
    if (this.nameEl.innerHTML !== nameHtml) this.nameEl.innerHTML = nameHtml;
    this.portraitGlyph.textContent = realm.glyph;
    this.portraitLevel.textContent = s.cultivation.awakened ? (s.cultivation.full ? 'Đột phá!' : `${Math.floor((c.tuVi / s.cultivation.required) * 100) || 0}%`) : 'Phàm';
    const appearance = activeClassAppearance(s.state);
    let picture: string | null;
    if (appearance) {
      const art = CLASS_ART[appearance];
      let mood: PortraitMood = 'neutral';
      if (v.hp <= v.maxHp * 0.25) mood = 'hurt';
      else if (v.meditating || v.channel !== null) mood = 'focus';
      else if (s.inCombat) mood = 'combat';
      picture = classPortrait(appearance, mood);
      this.portraitFrame.title = art.name;
      this.portraitFrame.style.setProperty('--portrait-accent', art.accent);
    } else {
      // Re-derive when the drawn look changes (custom gender/hair can be edited in-game).
      // Ma Tu paper doll, else the drawn look.
      const doll = dollReady() ? playerDoll(s.state) : null;
      const look = doll ? null : s.playerLook();
      const lookKey = doll ? `doll:${JSON.stringify(doll)}` : `player:${JSON.stringify(look)}`;
      if (lookKey !== this.fallbackKey) {
        this.fallbackKey = lookKey;
        this.fallbackPortrait = doll ? dollPortrait(doll) : drawnBust(look!);
      }
      picture = this.fallbackPortrait;
      this.portraitFrame.title = '';
      this.portraitFrame.style.removeProperty('--portrait-accent');
    }
    if (picture && this.portraitImage.getAttribute('src') !== picture) this.portraitImage.src = picture;
    const sk = v.statuses.map((x) => `${x.id}${x.stacks}`).join(',') + (v.meditating ? 'med' : '');
    if (sk !== this.statusKey) {
      this.statusKey = sk;
      clear(this.statusEl);
      if (v.meditating) this.statusEl.append(h('span', { class: 'st', style: { color: '#9fe8ff' } }, 'Tọa thiền'));
      for (const st of v.statuses) {
        const d = STATUSES[st.id];
        this.statusEl.append(h('span', { class: 'st', style: { color: d.color }, title: d.desc }, `${d.name}${st.stacks > 1 ? ` ×${st.stacks}` : ''}`));
      }
    }
    if (v.channel !== null) {
      this.channelEl.style.display = 'block';
      (this.channelEl.querySelector('i') as HTMLElement).style.transform = `scaleX(${v.channel})`;
    } else this.channelEl.style.display = 'none';
    this.updateSkillbar();
    const map = w.minimap();
    this.trackerTimer -= dt;
    if (this.trackerTimer <= 0 || this.miniZone !== map.zoneId) {
      this.trackerTimer = 1;
      this.buildTracker();
      this.el.dataset.zone = map.zoneId;
      this.zoneLabel.innerHTML = '';
      this.zoneLabel.append(h('b', null, map.zoneId ? this.ui.zoneName() : ''));
      this.clock.textContent = map.zoneId === 'doKiep' ? 'Trúc Cơ Chi Kiếp'
        : map.zoneId === 'tangTien' ? tangTienChamberAt(map.py).name : `${w.timeLabel()} · ${s.isNight ? 'Đêm' : 'Ngày'}`;
    }
    this.drawMinimap(map);
  }

  private drawMinimap(m: MinimapData): void {
    if (m.zoneId === 'tangTien') {
      this.drawTangTienOverview(m);
      return;
    }
    const K = 3;
    if (m.zoneId !== this.miniZone) {
      this.miniZone = m.zoneId;
      const cw = (m.width + m.height) * K + 8;
      const ch = ((m.width + m.height) * K) / 2 + 8;
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const g = c.getContext('2d')!;
      for (let y = 0; y < m.height; y++) {
        for (let x = 0; x < m.width; x++) {
          const gr = m.ground[y * m.width + x]!;
          if (isVoid(gr) && gr !== GROUND.cloud) continue;
          const blocked = m.blocked[y * m.width + x];
          if (m.zoneId === 'doKiep') {
            g.fillStyle = blocked ? '#493765' : gr === GROUND.plaza ? '#d1b383' : '#8273b1';
          } else {
            g.fillStyle = blocked && gr !== GROUND.water && gr !== GROUND.cloud ? '#1e1a14' : GROUND_COLOR[gr] ?? '#444';
          }
          const sx = (x - y) * K + m.height * K + 4;
          const sy = ((x + y) * K) / 2 + 4;
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(sx + K, sy + K / 2);
          g.lineTo(sx, sy + K);
          g.lineTo(sx - K, sy + K / 2);
          g.closePath();
          g.fill();
        }
      }
      this.miniBase = c;
    }
    const g = this.mini.getContext('2d')!;
    const W = this.mini.width;
    g.fillStyle = '#0b0a08';
    g.fillRect(0, 0, W, W);
    const scale = m.zoneId === 'doKiep' ? 3.9 : 2.2;
    const toMini = (x: number, y: number) => ({ x: (x - y) * K + m.height * K + 4, y: ((x + y) * K) / 2 + 4 });
    const pc = toMini(m.px, m.py);
    g.save();
    g.translate(W / 2, W / 2);
    g.scale(scale, scale);
    g.translate(-pc.x, -pc.y);
    if (this.miniBase) g.drawImage(this.miniBase, 0, 0);
    for (const p of m.portals) {
      const q = toMini(p.x + p.w / 2, p.y + p.h / 2);
      g.fillStyle = '#9fd7ff';
      g.beginPath();
      g.arc(q.x, q.y, 2.6, 0, Math.PI * 2);
      g.fill();
    }
    for (const mo of m.monsters) {
      const q = toMini(mo.x, mo.y);
      g.fillStyle = mo.boss ? '#ff4030' : '#d06a50';
      g.beginPath();
      g.arc(q.x, q.y, mo.boss ? 2.6 : 1.4, 0, Math.PI * 2);
      g.fill();
    }
    for (const n of m.npcs) {
      const q = toMini(n.x, n.y);
      g.fillStyle = n.marker === 'turnin' || n.marker === 'main' ? '#ffd86a' : n.marker === 'side' ? '#9fd7ff' : '#e8dcc0';
      g.beginPath();
      g.arc(q.x, q.y, n.marker ? 2.2 : 1.4, 0, Math.PI * 2);
      g.fill();
    }
    for (const player of m.players) {
      const q = toMini(player.x, player.y);
      g.fillStyle = player.party ? '#ffd86a' : '#72d9ff';
      g.beginPath();
      g.arc(q.x, q.y, player.party ? 2.8 : 2.2, 0, Math.PI * 2);
      g.fill();
    }
    // quest hint
    const hint = m.guide;
    if (hint) {
      const q = toMini(hint.x, hint.y);
      g.strokeStyle = '#ffd86a';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(q.x, q.y, 3.6, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
    g.fillStyle = '#ffffff';
    g.strokeStyle = '#000';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(W / 2, W / 2, 5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }

  private drawTangTienOverview(m: MinimapData): void {
    const W = this.mini.width;
    const mapX = (x: number) => W / 2 + (x - 20) * 12;
    const mapY = (y: number) => 20 + y * (W - 40) / m.height;
    if (this.miniZone !== m.zoneId) {
      this.miniZone = m.zoneId;
      const base = document.createElement('canvas');
      base.width = W;
      base.height = W;
      const art = base.getContext('2d')!;
      art.fillStyle = '#0c1123';
      art.fillRect(0, 0, W, W);
      for (let y = 0; y < m.height; y++) {
        for (let x = 0; x < m.width; x++) {
          const i = y * m.width + x;
          const gr = m.ground[i]!;
          if (isVoid(gr)) continue;
          art.fillStyle = m.blocked[i] ? '#303655' : gr === GROUND.plaza ? '#9c98c8'
            : gr === GROUND.bloodStone ? '#824c64' : '#586589';
          art.fillRect(mapX(x), mapY(y), 12.15, (W - 40) / m.height + 0.15);
        }
      }
      for (const room of TANG_TIEN_CHAMBERS) {
        art.strokeStyle = `#${room.color.toString(16).padStart(6, '0')}`;
        art.lineWidth = 2;
        art.beginPath();
        art.ellipse(mapX(20), mapY(room.y), room.radius * 10, room.radius * 2.8, 0, 0, Math.PI * 2);
        art.stroke();
      }
      this.miniBase = base;
    }
    const g = this.mini.getContext('2d')!;
    if (this.miniBase) g.drawImage(this.miniBase, 0, 0);
    const s = this.ui.session!;
    for (const [y, flag] of [[49.6, 'tt.puzzle'], [87.4, 'boss.macHuyen']] as const) {
      if (s.state.flags[flag]) continue;
      g.fillStyle = '#e6ab87';
      g.fillRect(mapX(18.3), mapY(y) - 1.5, 40, 3);
    }
    const dot = (x: number, y: number, radius: number, color: string) => {
      g.fillStyle = color;
      g.beginPath();
      g.arc(mapX(x), mapY(y), radius, 0, Math.PI * 2);
      g.fill();
    };
    for (const p of m.portals) dot(p.x + p.w / 2, p.y + p.h / 2, 5, '#9fd7ff');
    for (const mo of m.monsters) if (mo.boss) dot(mo.x, mo.y, 5.5, '#ff716c');
    const hint = m.guide;
    if (hint) dot(hint.x, hint.y, 5, hint.final ? '#ffd86a' : '#72d9ff');
    dot(m.px, m.py, 7, '#121a2f');
    dot(m.px, m.py, 4.6, '#ffffff');
  }

  destroy(): void {
    this.el.remove();
  }
}
