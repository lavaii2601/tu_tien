import {
  SKILLS, TECHNIQUES, elementDamageKey, getSkill, getTechnique, rootCompatibility, SPIRIT_ROOTS,
  type Element, type SkillDef, type TechniqueDef,
} from '@tmvd/shared';
import type { GameSession } from '../../session/GameSession';

/** Công pháp & kỹ năng: learning, leveling (Điểm Ngộ Đạo), skill slots, cooldowns. */
export class SkillSystem {
  private readonly cooldowns = new Map<string, number>();
  private readonly maxCd = new Map<string, number>();

  constructor(private readonly s: GameSession) {}

  technique(id: string): TechniqueDef | null {
    return TECHNIQUES[id] ?? null;
  }

  learnedList(): { def: TechniqueDef; level: number }[] {
    return Object.entries(this.s.state.techniques.learned).map(([id, level]) => ({ def: getTechnique(id), level }));
  }

  levelOf(id: string): number {
    return this.s.state.techniques.learned[id] ?? 0;
  }

  rootCompat(elements: readonly Element[]): number {
    return rootCompatibility(this.s.state.character.spiritRoot, elements);
  }

  learn(id: string): void {
    const t = this.technique(id);
    if (!t) return;
    if (this.levelOf(id) > 0) {
      this.s.toast(`Đã lĩnh ngộ ${t.name}.`, 'info');
      return;
    }
    this.s.state.techniques.learned[id] = 1;
    if (!this.s.state.techniques.main) this.s.state.techniques.main = id;
    this.s.actions.run(t.onLearn);
    this.autoSlot(t, 1);
    this.s.codex.unlock(`cp.${id}`, true);
    this.s.toast(`Lĩnh ngộ công pháp: ${t.name}`, 'realm');
    this.s.bus.emit('technique:learned', { id });
    this.changed();
  }

  upgradeCheck(id: string): { ok: boolean; reason?: string; cost: number } {
    const t = getTechnique(id);
    const lv = this.levelOf(id);
    if (lv <= 0) return { ok: false, reason: 'Chưa học', cost: 0 };
    if (lv >= t.maxLevel) return { ok: false, reason: 'Đã đại thành', cost: 0 };
    const cost = t.insightCost[lv] ?? 99;
    const req = t.levelReq[lv] ?? 99;
    if (this.s.stats.level < req) return { ok: false, reason: 'Cảnh giới chưa đủ', cost };
    if (this.s.state.character.insight < cost) return { ok: false, reason: 'Thiếu Điểm Ngộ Đạo', cost };
    return { ok: true, cost };
  }

  upgrade(id: string): boolean {
    const chk = this.upgradeCheck(id);
    if (!chk.ok) {
      if (chk.reason) this.s.toast(chk.reason, 'bad');
      return false;
    }
    const t = getTechnique(id);
    this.s.state.character.insight -= chk.cost;
    const lv = this.levelOf(id) + 1;
    this.s.state.techniques.learned[id] = lv;
    if (t.ma) this.s.daoTam.change('maKhi', 5);
    this.autoSlot(t, lv);
    this.s.toast(`${t.name} — tầng ${lv}`, 'realm');
    this.changed();
    return true;
  }

  setMain(id: string): void {
    if (this.levelOf(id) <= 0 || this.s.state.techniques.main === id) return;
    this.s.state.techniques.main = id;
    this.s.toast(`Chủ tu: ${getTechnique(id).name}`, 'info');
    this.changed();
    this.s.requestAutosave();
  }

  unlockedSkills(): SkillDef[] {
    const out: SkillDef[] = [];
    for (const { def, level } of this.learnedList()) {
      for (const sk of def.skills) if (sk.at <= level) out.push(getSkill(sk.id));
    }
    return out;
  }

  isUnlocked(skillId: string): boolean {
    return this.unlockedSkills().some((s) => s.id === skillId);
  }

  get slots(): (string | null)[] {
    return this.s.state.skillSlots;
  }

  setSlot(i: number, skillId: string | null): void {
    if (i < 0 || i >= 4) return;
    if (skillId && !this.isUnlocked(skillId)) return;
    const slots = this.slots;
    if (skillId) for (let k = 0; k < slots.length; k++) if (slots[k] === skillId) slots[k] = null;
    slots[i] = skillId;
    this.changed();
  }

  private autoSlot(t: TechniqueDef, level: number): void {
    for (const sk of t.skills) {
      if (sk.at !== level && !(level === 1 && sk.at <= 1)) continue;
      if (this.slots.includes(sk.id)) continue;
      const free = this.slots.indexOf(null);
      if (free >= 0) this.slots[free] = sk.id;
    }
  }

  /** Bonus damage % for a skill from the spirit root and the stats' elemental bonus. */
  damageBonus(skill: SkillDef): number {
    const st = this.s.stats.get();
    let bonus = st.skillDmg;
    const key = elementDamageKey(skill.element);
    if (key) bonus += st[key];
    const root = this.s.state.character.spiritRoot;
    if (root && skill.element !== 'none') {
      const c = rootCompatibility(root, [skill.element]);
      bonus += SPIRIT_ROOTS[root].skillBonus * c;
    }
    // technique mastery: +4% per technique level above 1
    for (const { def, level } of this.learnedList()) {
      if (def.skills.some((x) => x.id === skill.id)) bonus += (level - 1) * 0.04;
    }
    return bonus;
  }

  /* ── cooldowns (runtime only) ── */

  tick(dt: number): void {
    for (const [k, v] of this.cooldowns) {
      const n = v - dt;
      if (n <= 0) this.cooldowns.delete(k);
      else this.cooldowns.set(k, n);
    }
  }

  ready(id: string): boolean {
    return !this.cooldowns.has(id);
  }

  remaining(id: string): { left: number; total: number } {
    return { left: this.cooldowns.get(id) ?? 0, total: this.maxCd.get(id) ?? 1 };
  }

  trigger(id: string, cooldown: number): void {
    const cd = cooldown * (1 - this.s.stats.get().cdr);
    this.cooldowns.set(id, cd);
    this.maxCd.set(id, cd);
  }

  resetCooldowns(): void {
    this.cooldowns.clear();
  }

  private changed(): void {
    this.s.bus.emit('skills:changed', {});
    this.s.stats.invalidate();
  }

  static exists(id: string): boolean {
    return !!SKILLS[id];
  }
}
