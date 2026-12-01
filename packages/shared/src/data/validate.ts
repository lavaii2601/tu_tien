import type { Action } from '../logic/actions.js';
import type { Condition } from '../logic/conditions.js';
import { ZONE_DEFS, getZone } from '../world/zones/index.js';
import { CODEX } from './codex.js';
import { DIALOGUES } from './dialogues/index.js';
import { ITEMS } from './items.js';
import { MONSTERS } from './monsters.js';
import { NPCS } from './npcs.js';
import { QUESTS } from './quests.js';
import { SHOPS } from './shops.js';
import { SKILLS } from './skills.js';
import { TECHNIQUES } from './techniques.js';

/** Known story event ids handled by the client's StorySystem. */
export const STORY_EVENTS = [
  'prologueNight', 'thienThuAwaken', 'spawnPackLeader', 'langSuongArrives', 'dawn',
  'spiritRootTest', 'sectTrial', 'duelTrieuPhong', 'arenaWaves', 'pillar',
  'macReveal', 'kiemLinhAwaken', 'spawnBoss', 'chapterEnd', 'tribulation',
] as const;

/**
 * Referential integrity check for all content. Returns a list of human readable problems.
 * Runs in unit tests and (in dev builds) at client boot.
 */
export function validateGameData(): string[] {
  const errors: string[] = [];
  const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
  const events = new Set<string>(STORY_EVENTS);

  const checkCond = (where: string, c: Condition) => {
    switch (c.type) {
      case 'quest': case 'questStep': if (!QUESTS[c.id]) err(where, `unknown quest ${c.id}`); break;
      case 'item': if (!ITEMS[c.id]) err(where, `unknown item ${c.id}`); break;
      case 'technique': if (!TECHNIQUES[c.id]) err(where, `unknown technique ${c.id}`); break;
      case 'not': checkCond(where, c.cond); break;
      case 'all': case 'any': c.conds.forEach((x) => checkCond(where, x)); break;
      default: break;
    }
  };
  const checkConds = (where: string, cs?: readonly Condition[]) => cs?.forEach((c) => checkCond(where, c));

  const checkAction = (where: string, a: Action) => {
    switch (a.type) {
      case 'giveItem': case 'takeItem': if (!ITEMS[a.id]) err(where, `unknown item ${a.id}`); break;
      case 'startQuest': case 'completeQuest': case 'failQuest': if (!QUESTS[a.id]) err(where, `unknown quest ${a.id}`); break;
      case 'learnTechnique': if (!TECHNIQUES[a.id]) err(where, `unknown technique ${a.id}`); break;
      case 'codex': if (!CODEX[a.id] && !a.id.startsWith('mon.') && !a.id.startsWith('cp.')) err(where, `unknown codex ${a.id}`); break;
      case 'openShop': if (!SHOPS[a.id]) err(where, `unknown shop ${a.id}`); break;
      case 'dialogue': if (!DIALOGUES[a.id]) err(where, `unknown dialogue ${a.id}`); break;
      case 'teleport': case 'setRespawn': if (!ZONE_DEFS[a.zone]) err(where, `unknown zone ${a.zone}`); break;
      case 'event': if (!events.has(a.id)) err(where, `unknown event ${a.id}`); break;
      case 'if': checkConds(where, a.cond); a.then.forEach((x) => checkAction(where, x)); a.else?.forEach((x) => checkAction(where, x)); break;
      default: break;
    }
  };
  const checkActions = (where: string, as?: readonly Action[]) => as?.forEach((a) => checkAction(where, a));

  for (const it of Object.values(ITEMS)) {
    if (it.artifactSkill && !SKILLS[it.artifactSkill]) err(`item ${it.id}`, `unknown skill ${it.artifactSkill}`);
    if (it.manual && !TECHNIQUES[it.manual]) err(`item ${it.id}`, `unknown technique ${it.manual}`);
    checkActions(`item ${it.id}`, it.use?.actions);
  }
  for (const t of Object.values(TECHNIQUES)) {
    for (const s of t.skills) if (!SKILLS[s.id]) err(`technique ${t.id}`, `unknown skill ${s.id}`);
    if (t.levelReq.length !== t.maxLevel || t.insightCost.length !== t.maxLevel) err(`technique ${t.id}`, 'levelReq/insightCost length mismatch');
  }
  for (const m of Object.values(MONSTERS)) {
    for (const d of m.drops) if (!ITEMS[d.id]) err(`monster ${m.id}`, `unknown drop ${d.id}`);
    for (const a of m.attacks) if (a.summon && !MONSTERS[a.summon.id]) err(`monster ${m.id}`, `unknown summon ${a.summon.id}`);
    checkActions(`monster ${m.id}`, m.onKill);
  }
  for (const n of Object.values(NPCS)) {
    for (const t of n.talk) {
      if (!DIALOGUES[t.dialogue]) err(`npc ${n.id}`, `unknown dialogue ${t.dialogue}`);
      checkConds(`npc ${n.id}`, t.when);
    }
    for (const s of n.spawns) {
      if (!ZONE_DEFS[s.zone]) err(`npc ${n.id}`, `unknown zone ${s.zone}`);
      checkConds(`npc ${n.id}`, s.when);
    }
  }
  for (const d of Object.values(DIALOGUES)) {
    const ids = new Set(d.nodes.map((n) => n.id).filter(Boolean));
    if (d.npc && !NPCS[d.npc]) err(`dialogue ${d.id}`, `unknown npc ${d.npc}`);
    d.nodes.forEach((n, i) => {
      const where = `dialogue ${d.id}#${n.id ?? i}`;
      if (n.go && n.go !== 'end' && !ids.has(n.go)) err(where, `bad go ${n.go}`);
      if (n.s && !['p', 'n'].includes(n.s) && !n.s.startsWith('#') && !NPCS[n.s]) err(where, `unknown speaker ${n.s}`);
      checkConds(where, n.if);
      checkActions(where, n.a);
      for (const c of n.c ?? []) {
        if (c.go && c.go !== 'end' && !ids.has(c.go)) err(where, `bad choice go ${c.go}`);
        checkConds(where, c.if);
        checkActions(where, c.a);
      }
    });
  }
  for (const q of Object.values(QUESTS)) {
    const where = `quest ${q.id}`;
    if (q.giver && !NPCS[q.giver]) err(where, `unknown giver ${q.giver}`);
    if (q.offer && !DIALOGUES[q.offer]) err(where, `unknown offer ${q.offer}`);
    if (q.next && !QUESTS[q.next]) err(where, `unknown next ${q.next}`);
    checkConds(where, q.req);
    checkActions(where, q.rewards);
    q.steps.forEach((s, si) => {
      checkActions(`${where} step ${si}`, s.onDone);
      if (s.hint && !ZONE_DEFS[s.hint.zone]) err(where, `unknown hint zone ${s.hint.zone}`);
      for (const o of s.obj) {
        switch (o.type) {
          case 'kill': for (const t of Array.isArray(o.target) ? o.target : [o.target]) if (!MONSTERS[t]) err(where, `unknown monster ${t}`); break;
          case 'collect': if (!ITEMS[o.item]) err(where, `unknown item ${o.item}`); break;
          case 'deliver':
            if (!ITEMS[o.item]) err(where, `unknown item ${o.item}`);
            if (!NPCS[o.npc]) err(where, `unknown npc ${o.npc}`);
            if (!DIALOGUES[o.dialogue]) err(where, `unknown dialogue ${o.dialogue}`);
            break;
          case 'talk':
            if (!NPCS[o.npc]) err(where, `unknown npc ${o.npc}`);
            if (!DIALOGUES[o.dialogue]) err(where, `unknown dialogue ${o.dialogue}`);
            break;
          case 'reach': if (!ZONE_DEFS[o.zone]) err(where, `unknown zone ${o.zone}`); break;
          default: break;
        }
      }
    });
  }
  for (const s of Object.values(SHOPS)) for (const i of s.items) if (!ITEMS[i.id]) err(`shop ${s.id}`, `unknown item ${i.id}`);

  for (const id of Object.keys(ZONE_DEFS)) {
    const z = getZone(id);
    for (const p of z.portals) {
      if (!ZONE_DEFS[p.to]) err(`zone ${id}`, `portal to unknown zone ${p.to}`);
      else if (!getZone(p.to).points[p.spawn]) err(`zone ${id}`, `portal ${p.id} → missing spawn point ${p.to}.${p.spawn}`);
      checkConds(`zone ${id} portal ${p.id}`, p.when);
    }
    for (const s of z.spawns) {
      if (!MONSTERS[s.monster]) err(`zone ${id}`, `unknown monster ${s.monster}`);
      checkConds(`zone ${id} spawn ${s.id}`, s.when);
    }
    for (const it of z.interactables) {
      const where = `zone ${id} interactable ${it.id}`;
      if (it.item && !ITEMS[it.item.id]) err(where, `unknown item ${it.item.id}`);
      if (it.dialogue && !DIALOGUES[it.dialogue]) err(where, `unknown dialogue ${it.dialogue}`);
      checkConds(where, it.when);
      checkConds(where, it.requires);
      checkActions(where, it.actions);
    }
    for (const t of z.triggers) checkActions(`zone ${id} trigger ${t.id}`, t.actions);
    for (const [name, pt] of Object.entries(z.points)) {
      const tx = Math.floor(pt.x);
      const ty = Math.floor(pt.y);
      if (z.blocked[ty * z.width + tx]) err(`zone ${id}`, `point ${name} is on a blocked tile`);
    }
  }
  return errors;
}
