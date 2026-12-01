import {
  DIALOGUES, NPCS, evalAll, getDialogue,
  type ChoiceTag, type DialogueChoice, type DialogueDef, type DialogueNode,
} from '@tmvd/shared';
import { fillText } from '../../core/util';
import type { GameSession } from '../../session/GameSession';

export interface ChoiceView {
  text: string;
  enabled: boolean;
  tag?: ChoiceTag;
  hint?: string;
}

export interface DialogueView {
  speaker: string;
  speakerId?: string;
  narration: boolean;
  text: string;
  choices: ChoiceView[];
}

interface Running {
  def: DialogueDef;
  index: number;
  npcId?: string;
  /** Side-quest offers appended to the first choice node (or shown at the end). */
  injected: DialogueChoice[];
  injectedShown: boolean;
  /** Synthetic final node showing injected offers. */
  synthetic: boolean;
}

/**
 * Hội thoại: a data-driven node runner. The UI only renders `view()` and calls
 * `advance()` / `choose(i)`; conditions & actions come from content.
 */
export class DialogueSystem {
  private run: Running | null = null;

  constructor(private readonly s: GameSession) {}

  get active(): boolean {
    return this.run !== null;
  }

  /** Picks what an NPC says: quest objective → main-quest offer → default talk (+ side offers). */
  startForNpc(npcId: string): void {
    const npc = NPCS[npcId];
    if (!npc || this.run) return;
    this.s.bus.emit('npc:talked', { npcId });
    const questDlg = this.s.quests.npcQuestDialogue(npcId);
    if (questDlg) return this.start(questDlg, npcId);
    const offers = this.s.quests.offersFrom(npcId);
    const main = offers.find((q) => q.kind === 'main' && q.offer);
    if (main?.offer) return this.start(main.offer, npcId);
    const entry = npc.talk.find((t) => evalAll(t.when, this.s.ctx()));
    const injected: DialogueChoice[] = offers
      .filter((q) => q.offer)
      .map((q) => ({ t: `「Nhiệm vụ」 ${q.name}`, tag: 'info' as const, a: [{ type: 'dialogue' as const, id: q.offer! }] }));
    if (!entry) {
      if (offers[0]?.offer) this.start(offers[0].offer, npcId);
      return;
    }
    this.start(entry.dialogue, npcId, injected);
  }

  start(id: string, npcId?: string, injected: DialogueChoice[] = []): void {
    if (!DIALOGUES[id]) {
      console.warn('Unknown dialogue', id);
      return;
    }
    this.run = { def: getDialogue(id), index: -1, npcId: npcId ?? getDialogue(id).npc, injected, injectedShown: false, synthetic: false };
    this.lastLine = null;
    this.enter(0);
    this.s.bus.emit('ui:dialogue', { id, npcId });
  }

  /** Moves to node `i`, skipping nodes whose conditions fail and running node actions. */
  private enter(i: number): void {
    const r = this.run;
    if (!r) return;
    for (let guard = 0; guard < 200; guard++) {
      if (i >= r.def.nodes.length) {
        if (r.injected.length && !r.injectedShown) {
          r.synthetic = true;
          r.injectedShown = true;
          r.index = r.def.nodes.length;
          return;
        }
        this.end();
        return;
      }
      const node = r.def.nodes[i]!;
      if (!evalAll(node.if, this.s.ctx())) {
        i++;
        continue;
      }
      r.index = i;
      const before = this.run;
      this.s.actions.run(node.a);
      if (this.run !== before) return; // an action switched dialogue
      if (node.t === '') {
        const next = this.jumpTarget(node.go, i + 1);
        if (next === -1) {
          this.end();
          return;
        }
        i = next;
        continue;
      }
      return;
    }
  }

  private jumpTarget(go: string | undefined, fallback: number): number {
    const r = this.run!;
    if (!go) return fallback;
    if (go === 'end') return -1;
    const idx = r.def.nodes.findIndex((n) => n.id === go);
    return idx >= 0 ? idx : fallback;
  }

  private node(): DialogueNode | null {
    const r = this.run;
    if (!r || r.synthetic) return null;
    return r.def.nodes[r.index] ?? null;
  }

  private visibleChoices(): { choice: DialogueChoice; enabled: boolean }[] {
    const r = this.run;
    if (!r) return [];
    if (r.synthetic) return [...r.injected, { t: 'Tạm biệt.', go: 'end' }].map((c) => ({ choice: c, enabled: true }));
    const n = this.node();
    if (!n?.c) return [];
    const ctx = this.s.ctx();
    const list = n.c
      .map((c) => ({ choice: c, enabled: evalAll(c.if, ctx) }))
      .filter((c) => c.enabled || c.choice.locked);
    if (r.injected.length && this.isFirstChoiceNode()) {
      r.injectedShown = true;
      return [...r.injected.map((c) => ({ choice: c, enabled: true })), ...list];
    }
    return list;
  }

  private isFirstChoiceNode(): boolean {
    const r = this.run!;
    const first = r.def.nodes.findIndex((n) => n.c && n.c.length);
    return first === r.index;
  }

  view(): DialogueView | null {
    const r = this.run;
    if (!r) return null;
    const name = this.s.state.character.name;
    const gender = this.s.state.character.gender;
    const choices = this.visibleChoices().map(({ choice, enabled }) => ({
      text: fillText(choice.t, name, gender),
      enabled,
      tag: choice.tag,
      hint: enabled ? undefined : choice.locked,
    }));
    const n = this.node();
    // A bare "…" prompt (player picking a reply) keeps the previous line on screen.
    if (r.synthetic || (n && n.s === 'p' && (n.t === '…' || n.t === '...'))) {
      const prev = this.lastLine ?? { speaker: this.speakerName(r.npcId ?? 'n'), speakerId: r.npcId, narration: false, text: '…' };
      return { ...prev, choices };
    }
    const sp = n!.s ?? r.def.npc ?? r.npcId ?? 'n';
    const line = {
      speaker: this.speakerName(sp),
      speakerId: sp.startsWith('#') || sp === 'n' || sp === 'p' ? undefined : sp,
      narration: sp === 'n',
      text: fillText(n!.t, name, gender),
    };
    this.lastLine = line;
    return { ...line, choices };
  }

  private lastLine: Omit<DialogueView, 'choices'> | null = null;

  private speakerName(sp: string): string {
    if (sp === 'p') return this.s.state.character.name;
    if (sp === 'n') return '';
    if (sp.startsWith('#')) return sp.slice(1);
    const npc = NPCS[sp];
    return npc ? npc.name : sp;
  }

  advance(): void {
    const r = this.run;
    if (!r) return;
    if (this.visibleChoices().length) return;
    const n = this.node();
    const next = this.jumpTarget(n?.go, r.index + 1);
    if (next === -1) this.end();
    else this.enter(next);
  }

  choose(i: number): void {
    const r = this.run;
    if (!r) return;
    const list = this.visibleChoices();
    const pick = list[i];
    if (!pick || !pick.enabled) return;
    const node = this.node();
    const before = this.run;
    this.s.actions.run(pick.choice.a);
    if (this.run !== before) return; // switched to another dialogue (e.g. quest offer)
    if (r.synthetic) {
      this.end();
      return;
    }
    const next = this.jumpTarget(pick.choice.go ?? node?.go, r.index + 1);
    if (next === -1) this.end();
    else this.enter(next);
  }

  end(): void {
    const r = this.run;
    if (!r) return;
    this.run = null;
    this.s.bus.emit('dialogue:ended', { dialogueId: r.def.id, npcId: r.npcId });
  }

  /** Switches to another dialogue (action `dialogue`), ending the current one silently. */
  switchTo(id: string): void {
    const npcId = this.run?.npcId;
    this.run = null;
    this.start(id, npcId);
  }
}
