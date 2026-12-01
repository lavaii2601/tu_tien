import type { HumanoidLook, MonsterVisual } from '@tmvd/shared';
import { glow, makeCanvas } from './canvas';
import { drawCreatureSheet, CFW, CFH } from './creatures';
import { drawHumanoid, HUMANOID_FRAMES } from './humanoid';

const cache = new Map<string, string>();

/** Head-and-shoulders portrait (data URL) for dialogue boxes. */
export function portraitUrl(key: string, look?: HumanoidLook, creature?: MonsterVisual): string | null {
  const hit = cache.get(key);
  if (hit) return hit;
  const size = 80;
  const { c, g } = makeCanvas(size, size, 2);
  glow(g, size / 2, size / 2, size / 2, '#c9a45c', 0.18);
  if (look) {
    g.save();
    const k = look.build === 'child' ? 1.9 : 1.55;
    g.translate(size / 2, size + 52 * k);
    g.scale(k, k);
    drawHumanoid(g, 0, 0, look, 'f', HUMANOID_FRAMES[0]!.pose);
    g.restore();
  } else if (creature) {
    const sheet = drawCreatureSheet(creature);
    g.drawImage(sheet, 0, 0, CFW * 2, CFH * 2, -18, -10, size * 1.45, size * 1.45 * (CFH / CFW));
  } else return null;
  const url = c.toDataURL('image/png');
  cache.set(key, url);
  return url;
}

export function clearPortrait(key: string): void {
  cache.delete(key);
}
