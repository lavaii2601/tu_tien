import type { DialogueDef } from '../types.js';
import { HAC_PHONG_DIALOGUES } from './hacPhong.js';
import { CLASS_GUIDE_DIALOGUES } from './classGuides.js';
import { TANG_TIEN_DIALOGUES } from './tangTien.js';
import { THANH_HA_DIALOGUES } from './thanhHa.js';
import { THANH_VAN_DIALOGUES } from './thanhVan.js';
import { VONG_NGUYET_DIALOGUES } from './vongNguyet.js';

const ALL: DialogueDef[] = [
  ...CLASS_GUIDE_DIALOGUES,
  ...THANH_HA_DIALOGUES,
  ...THANH_VAN_DIALOGUES,
  ...HAC_PHONG_DIALOGUES,
  ...VONG_NGUYET_DIALOGUES,
  ...TANG_TIEN_DIALOGUES,
];

export const DIALOGUES: Record<string, DialogueDef> = Object.fromEntries(ALL.map((d) => [d.id, d]));

export function getDialogue(id: string): DialogueDef {
  const d = DIALOGUES[id];
  if (!d) throw new Error(`Unknown dialogue ${id}`);
  return d;
}
