import {
  MVP_MAX_REALM, SPIRIT_ROOTS, getItem, getRealm, levelOf, meditationRate, minorBreakthroughChance, nextStage,
  realmIndex, realmName, tuViRequired, REALMS, type RealmId,
} from '@tmvd/shared';
import type { GameSession } from '../../session/GameSession';

export type BreakthroughResult =
  | { kind: 'notReady' }
  | { kind: 'locked'; message: string }
  | { kind: 'needItem'; item: string }
  | { kind: 'tribulation'; realm: RealmId }
  | { kind: 'success'; name: string }
  | { kind: 'fail'; lost: number };

/** Tu luyện: tu vi, tọa thiền, đột phá tiểu cảnh giới; đại cảnh giới chuyển sang Thiên Kiếp. */
export class CultivationSystem {
  meditating = false;
  private meditateTime = 0;
  private fullNotified = false;

  constructor(private readonly s: GameSession) {}

  get c() {
    return this.s.state.character;
  }

  get level(): number {
    return levelOf(this.c.realm, this.c.stage);
  }

  get required(): number {
    return tuViRequired(this.level);
  }

  get awakened(): boolean {
    return this.c.realm !== 'phamNhan';
  }

  get full(): boolean {
    return this.awakened && this.c.tuVi >= this.required;
  }

  realmLabel(): string {
    return realmName(this.c.realm, this.c.stage);
  }

  /** Main technique multiplier, boosted when it matches the spirit root. */
  techniqueMul(): number {
    const main = this.s.state.techniques.main;
    if (!main) return 1;
    const t = this.s.skills.technique(main);
    if (!t) return 1;
    const compat = this.s.skills.rootCompat(t.elements);
    return t.cultivationMul * (1 + 0.15 * compat);
  }

  rootMul(): number {
    const r = this.c.spiritRoot;
    return r ? SPIRIT_ROOTS[r].cultivationMul : 0.85;
  }

  rate(qiMul: number): number {
    return meditationRate(this.level, this.s.stats.get().cultivation, this.rootMul(), this.techniqueMul(), qiMul);
  }

  addTuVi(amount: number, notify = false): void {
    if (!this.awakened || amount <= 0) return;
    const before = this.c.tuVi;
    this.c.tuVi = Math.min(this.required, this.c.tuVi + amount);
    const gained = this.c.tuVi - before;
    if (gained > 0) this.s.bus.emit('tuvi:changed', { amount: gained });
    if (notify && gained > 0) this.s.toast(`Tu vi +${Math.round(gained)}`, 'good');
    if (this.full && !this.fullNotified) {
      this.fullNotified = true;
      this.s.toast('Tu vi đã đầy — mở bảng Tu Luyện (C) để đột phá!', 'realm');
    }
  }

  setMeditating(on: boolean): void {
    if (this.meditating === on) return;
    if (on && !this.awakened) {
      this.s.toast('Ngươi chưa cảm nhận được linh khí…', 'info');
      return;
    }
    this.meditating = on;
    this.meditateTime = 0;
    this.s.bus.emit('meditate:changed', { active: on });
  }

  tickMeditation(dt: number, qiMul: number): void {
    if (!this.meditating) return;
    this.meditateTime += dt;
    this.addTuVi(this.rate(qiMul) * dt);
    if (this.meditateTime > 3 && !this.s.state.flags['tut.meditate']) this.s.setFlag('tut.meditate', true);
  }

  /** Attempts a breakthrough. Major realms return 'tribulation' — the world runs the event. */
  tryBreakthrough(): BreakthroughResult {
    if (!this.full) return { kind: 'notReady' };
    const next = nextStage(this.c.realm, this.c.stage);
    if (!next) return { kind: 'locked', message: 'Đã tới đỉnh phong của thế giới này.' };
    const def = getRealm(next.realm);
    if (next.major) {
      if (def.locked || realmIndex(next.realm) > realmIndex(MVP_MAX_REALM)) {
        return { kind: 'locked', message: `${def.name} — Chương II: Chính Tà Phong Vân. Linh khí Phàm Giới không đủ để kết đan…` };
      }
      if (def.entryItem && !this.s.inventory.has(def.entryItem)) return { kind: 'needItem', item: def.entryItem };
      return { kind: 'tribulation', realm: next.realm };
    }
    const pill = this.s.inventory.has('hoMachDan');
    if (pill) this.s.inventory.remove('hoMachDan');
    if (Math.random() < minorBreakthroughChance(this.level, pill)) {
      this.applyStage(next.realm, next.stage);
      this.s.addInsight(1);
      return { kind: 'success', name: this.realmLabel() };
    }
    const lost = pill ? 0 : Math.round(this.c.tuVi * 0.15);
    this.c.tuVi -= lost;
    this.fullNotified = false;
    this.s.bus.emit('tuvi:changed', { amount: -lost });
    return { kind: 'fail', lost };
  }

  /** Called by the tribulation event on success. */
  completeMajor(realm: RealmId): void {
    const def = getRealm(realm);
    if (def.entryItem) this.s.inventory.remove(def.entryItem);
    this.applyStage(realm, 0);
    this.s.addInsight(2);
  }

  /** Story-driven realm change (awakening). */
  setRealm(realm: RealmId, stage: number): void {
    this.applyStage(realm, stage);
  }

  private applyStage(realm: RealmId, stage: number): void {
    const major = realm !== this.c.realm;
    this.c.realm = realm;
    this.c.stage = stage;
    this.c.tuVi = 0;
    this.fullNotified = false;
    this.s.stats.invalidate();
    const st = this.s.stats.get();
    this.c.hp = st.maxHp;
    this.c.mp = st.maxMp;
    this.s.bus.emit('realm:changed', { level: this.level, major });
    this.s.toast(`Đột phá: ${this.realmLabel()}`, 'realm');
    this.s.requestAutosave();
  }

  entryItemName(realm: RealmId): string | null {
    const def = getRealm(realm);
    return def.entryItem ? getItem(def.entryItem).name : null;
  }

  static allRealms() {
    return REALMS;
  }
}
