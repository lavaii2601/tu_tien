import {
  QUESTS, evalAll, getItem, getMonster, getQuest, getZone, levelOf, questState,
  type ObjectiveDef, type QuestDef, type QuestStep,
} from '@tmvd/shared';
import type { GameSession } from '../../session/GameSession';

/** Quests that start automatically as the `next` of another quest. */
const CHAINED = new Set(Object.values(QUESTS).map((q) => q.next).filter((x): x is string => !!x));
CHAINED.add('mq01');

export interface ObjectiveView {
  text: string;
  cur: number;
  max: number;
  done: boolean;
}

export interface TrackerEntry {
  id: string;
  name: string;
  kind: QuestDef['kind'];
  step: string;
  objectives: ObjectiveView[];
  hint?: { zone: string; x: number; y: number };
}

/**
 * Nhiệm vụ: listens to gameplay events and advances objectives. Objective progress for the
 * current step lives in save.quests.active[id].progress keyed by objective index.
 */
export class QuestSystem {
  guidedId: string | null = null;
  constructor(private readonly s: GameSession) {
    const bus = s.bus;
    bus.on('monster:killed', (e) => this.onKill(e.defId));
    bus.on('inventory:changed', () => this.reevaluateAll());
    bus.on('dialogue:ended', (e) => this.onDialogue(e.dialogueId, e.npcId));
    bus.on('interacted', (e) => this.onInteract(e.id));
    bus.on('zone:entered', () => this.reevaluateAll());
    bus.on('flag:changed', () => this.reevaluateAll());
    bus.on('realm:changed', () => this.reevaluateAll());
  }

  private get save() {
    return this.s.state;
  }

  state(id: string) {
    return questState(this.save, id);
  }

  isAvailable(q: QuestDef): boolean {
    return this.state(q.id) === 'notStarted' && evalAll(q.req, this.s.ctx());
  }

  start(id: string): void {
    if (!QUESTS[id] || this.state(id) !== 'notStarted') return;
    const q = getQuest(id);
    this.save.quests.active[id] = { step: 0, progress: {} };
    this.s.bus.emit('quest:started', { id });
    this.s.toast(`${q.kind === 'main' ? 'Chính tuyến' : 'Nhiệm vụ'}: ${q.name}`, 'quest');
    this.evaluate(id);
  }

  complete(id: string): void {
    if (this.state(id) === 'completed') return;
    const q = getQuest(id);
    delete this.save.quests.active[id];
    this.save.quests.completed.push(id);
    this.s.toast(`Hoàn thành: ${q.name}`, 'quest');
    this.s.actions.run(q.rewards);
    this.s.bus.emit('quest:completed', { id });
    if (this.guidedId === id) this.guidedId = null;
    this.s.requestAutosave();
    if (q.next) this.start(q.next);
  }

  fail(id: string): void {
    if (!this.save.quests.active[id]) return;
    delete this.save.quests.active[id];
    this.save.quests.failed.push(id);
    this.s.toast(`Thất bại: ${getQuest(id).name}`, 'bad');
    this.s.bus.emit('quest:updated', { id });
  }

  currentStep(id: string): QuestStep | null {
    const a = this.save.quests.active[id];
    if (!a) return null;
    return getQuest(id).steps[a.step] ?? null;
  }

  private progress(id: string, i: number): number {
    return this.save.quests.active[id]?.progress[String(i)] ?? 0;
  }

  private setProgress(id: string, i: number, v: number): void {
    const a = this.save.quests.active[id];
    if (a) a.progress[String(i)] = v;
  }

  objectiveView(id: string, o: ObjectiveDef, i: number): ObjectiveView {
    const p = this.progress(id, i);
    switch (o.type) {
      case 'kill': {
        const name = o.label ?? getMonster(Array.isArray(o.target) ? o.target[0]! : o.target).name;
        return { text: name, cur: Math.min(p, o.count), max: o.count, done: p >= o.count };
      }
      case 'collect': {
        const have = this.s.inventory.count(o.item);
        return { text: getItem(o.item).name, cur: Math.min(have, o.count), max: o.count, done: have >= o.count };
      }
      case 'deliver': {
        const have = this.s.inventory.count(o.item);
        return { text: `${getItem(o.item).name} → ${this.s.npcName(o.npc)}`, cur: p ? o.count : Math.min(have, o.count), max: o.count, done: p > 0 };
      }
      case 'talk':
        return { text: `Nói chuyện: ${this.s.npcName(o.npc)}`, cur: p ? 1 : 0, max: 1, done: p > 0 };
      case 'reach': {
        const done = p > 0 || (o.x === undefined && this.save.character.position.zone === o.zone);
        return { text: `Tới ${getZone(o.zone).name}`, cur: done ? 1 : 0, max: 1, done };
      }
      case 'interact':
        return { text: 'Tương tác', cur: Math.min(p, o.count ?? 1), max: o.count ?? 1, done: p >= (o.count ?? 1) };
      case 'flag': {
        const v = this.save.flags[o.key];
        const done = o.value === undefined ? !!v : v === o.value;
        return { text: '', cur: done ? 1 : 0, max: 1, done };
      }
      case 'level': {
        const lv = levelOf(this.save.character.realm, this.save.character.stage);
        return { text: 'Cảnh giới', cur: Math.min(lv, o.value), max: o.value, done: lv >= o.value };
      }
    }
  }

  /** Advances through every completed step (several may already be satisfied). */
  evaluate(id: string): void {
    for (let guard = 0; guard < 20; guard++) {
      const a = this.save.quests.active[id];
      if (!a) return;
      const q = getQuest(id);
      const step = q.steps[a.step];
      if (!step) {
        this.complete(id);
        return;
      }
      const allDone = step.obj.every((o, i) => this.objectiveView(id, o, i).done);
      if (!allDone) {
        this.s.bus.emit('quest:updated', { id });
        return;
      }
      this.s.actions.run(step.onDone);
      if (!this.save.quests.active[id]) return;
      a.step += 1;
      a.progress = {};
      if (a.step >= q.steps.length) {
        this.complete(id);
        return;
      }
      this.s.toast(`☐ ${q.steps[a.step]!.text}`, 'quest');
    }
  }

  reevaluateAll(): void {
    for (const id of Object.keys(this.save.quests.active)) this.evaluate(id);
  }

  private forEachObjective(fn: (id: string, o: ObjectiveDef, i: number) => void): void {
    for (const id of Object.keys(this.save.quests.active)) {
      const step = this.currentStep(id);
      step?.obj.forEach((o, i) => fn(id, o, i));
    }
  }

  private onKill(defId: string): void {
    const touched = new Set<string>();
    this.forEachObjective((id, o, i) => {
      if (o.type !== 'kill') return;
      const targets = Array.isArray(o.target) ? o.target : [o.target];
      if (!targets.includes(defId)) return;
      const p = this.progress(id, i);
      if (p >= o.count) return;
      this.setProgress(id, i, p + 1);
      touched.add(id);
    });
    touched.forEach((id) => this.evaluate(id));
  }

  private onInteract(target: string): void {
    const touched = new Set<string>();
    this.forEachObjective((id, o, i) => {
      if (o.type === 'interact' && o.target === target) {
        this.setProgress(id, i, this.progress(id, i) + 1);
        touched.add(id);
      }
    });
    touched.forEach((id) => this.evaluate(id));
  }

  private onDialogue(dialogueId: string, npcId?: string): void {
    const touched = new Set<string>();
    this.forEachObjective((id, o, i) => {
      if (o.type === 'talk' && o.dialogue === dialogueId && (!npcId || o.npc === npcId)) {
        this.setProgress(id, i, 1);
        touched.add(id);
      }
      if (o.type === 'deliver' && o.dialogue === dialogueId && (!npcId || o.npc === npcId) && !this.progress(id, i)) {
        if (this.s.inventory.remove(o.item, o.count)) {
          this.setProgress(id, i, 1);
          touched.add(id);
        }
      }
    });
    touched.forEach((id) => this.evaluate(id));
  }

  /** Called by the world each frame-ish with the player's position. */
  checkReach(zone: string, x: number, y: number): void {
    const touched = new Set<string>();
    this.forEachObjective((id, o, i) => {
      if (o.type !== 'reach' || o.zone !== zone || this.progress(id, i)) return;
      if (o.x === undefined || o.y === undefined || Math.hypot(x - o.x, y - o.y) <= (o.r ?? 2.5)) {
        this.setProgress(id, i, 1);
        touched.add(id);
      }
    });
    touched.forEach((id) => this.evaluate(id));
  }

  /** Dialogue an NPC should play because of an active objective (talk, or deliver with items). */
  npcQuestDialogue(npcId: string): string | null {
    let found: string | null = null;
    this.forEachObjective((id, o) => {
      if (found) return;
      if (o.type === 'talk' && o.npc === npcId) found = o.dialogue;
      if (o.type === 'deliver' && o.npc === npcId) {
        const step = this.currentStep(id)!;
        const ready = step.obj.every((x, i) => x.type !== 'deliver' || x.npc !== npcId || this.progress(id, i) > 0 || this.s.inventory.count(x.item) >= x.count);
        if (ready) found = o.dialogue;
      }
    });
    return found;
  }

  /** Quests this NPC can offer right now (auto-chained main quests start by themselves). */
  offersFrom(npcId: string): QuestDef[] {
    return Object.values(QUESTS).filter((q) => q.giver === npcId && !CHAINED.has(q.id) && this.isAvailable(q));
  }

  marker(npcId: string): 'turnin' | 'main' | 'side' | null {
    if (this.npcQuestDialogue(npcId)) return 'turnin';
    const offers = this.offersFrom(npcId);
    if (offers.some((q) => q.kind === 'main')) return 'main';
    if (offers.length) return 'side';
    return null;
  }

  /** Selects the active quest whose world hint should be used by HUD and path guidance. */
  guide(id: string): void {
    const entry = this.tracker().find((q) => q.id === id);
    if (!entry) return;
    if (!entry.hint) {
      this.s.toast('Bước nhiệm vụ này chưa có vị trí dẫn đường.', 'info');
      return;
    }
    this.guidedId = id;
    this.s.bus.emit('quest:guided', { id, ...entry.hint });
    const here = this.save.character.position.zone;
    this.s.toast(entry.hint.zone === here
      ? `Đang dẫn đường: ${entry.name}`
      : `Đích đến: ${getZone(entry.hint.zone).name}`, 'quest');
  }

  guided(): TrackerEntry | null {
    if (!this.guidedId) return null;
    return this.tracker().find((q) => q.id === this.guidedId && q.hint) ?? null;
  }

  tracker(): TrackerEntry[] {
    const out: TrackerEntry[] = [];
    for (const id of Object.keys(this.save.quests.active)) {
      const q = getQuest(id);
      const step = this.currentStep(id);
      if (!step) continue;
      out.push({
        id, name: q.name, kind: q.kind, step: step.text, hint: step.hint,
        objectives: step.obj.map((o, i) => this.objectiveView(id, o, i)).filter((v) => v.max > 1 || (v.text && !v.done && v.max > 1)),
      });
    }
    const rank = { main: 0, sect: 1, side: 2 } as const;
    return out.sort((a, b) => rank[a.kind] - rank[b.kind]);
  }
}
