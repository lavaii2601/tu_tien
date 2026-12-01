import { ZoneBuilder } from '../builder.js';
import type { ZoneData, ZoneDef } from '../types.js';
import { doKiep } from './doKiep.js';

export { TRIBULATION_RADIUS } from './doKiep.js';
export { TANG_TIEN_CHAMBERS, tangTienChamberAt } from './tangTien.js';
import { hacPhong } from './hacPhong.js';
import { tangTien } from './tangTien.js';
import { thanhHa } from './thanhHa.js';
import { thanhVan } from './thanhVan.js';
import { vongNguyet } from './vongNguyet.js';

export const ZONE_DEFS: Record<string, ZoneDef> = {
  thanhHa, thanhVan, hacPhong, vongNguyet, tangTien, doKiep,
};

const cache = new Map<string, ZoneData>();

/** Builds (and caches) a zone. Deterministic: same id → same map. */
export function getZone(id: string): ZoneData {
  const hit = cache.get(id);
  if (hit) return hit;
  const def = ZONE_DEFS[id];
  if (!def) throw new Error(`Unknown zone ${id}`);
  const b = new ZoneBuilder(def.id, def.width, def.height);
  def.build(b);
  const zone = b.build(def);
  cache.set(id, zone);
  return zone;
}
