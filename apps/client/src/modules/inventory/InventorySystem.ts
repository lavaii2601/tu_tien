import { ITEMS, getItem, isEquipment, type ItemDef, type ItemStack } from '@tmvd/shared';
import type { GameSession } from '../../session/GameSession';

export const INVENTORY_SLOTS = 60;

/** Hành trang: stacking, capacity, consumable use. */
export class InventorySystem {
  constructor(private readonly s: GameSession) {}

  get items(): ItemStack[] {
    return this.s.state.inventory;
  }

  count(id: string): number {
    let n = 0;
    for (const st of this.items) if (st.id === id) n += st.qty;
    return n;
  }

  has(id: string, qty = 1): boolean {
    return this.count(id) >= qty;
  }

  freeSlots(): number {
    return INVENTORY_SLOTS - this.items.length;
  }

  /** Adds items; returns how many fit. */
  add(id: string, qty = 1, silent = false): number {
    if (!ITEMS[id] || qty <= 0) return 0;
    const def = getItem(id);
    const max = def.stack ?? (isEquipment(def) ? 1 : 99);
    let left = qty;
    for (const st of this.items) {
      if (left <= 0) break;
      if (st.id !== id || st.qty >= max) continue;
      const take = Math.min(max - st.qty, left);
      st.qty += take;
      left -= take;
    }
    while (left > 0 && this.items.length < INVENTORY_SLOTS) {
      const take = Math.min(max, left);
      this.items.push({ id, qty: take });
      left -= take;
    }
    const added = qty - left;
    if (added > 0) {
      this.s.bus.emit('item:gained', { id, qty: added });
      this.s.bus.emit('inventory:changed', { id });
      if (!silent) this.s.toast(`Nhận được ${def.name}${added > 1 ? ` ×${added}` : ''}`, 'loot');
    }
    if (left > 0) this.s.toast('Hành trang đã đầy!', 'bad');
    return added;
  }

  remove(id: string, qty = 1): boolean {
    if (this.count(id) < qty) return false;
    let left = qty;
    for (let i = this.items.length - 1; i >= 0 && left > 0; i--) {
      const st = this.items[i]!;
      if (st.id !== id) continue;
      const take = Math.min(st.qty, left);
      st.qty -= take;
      left -= take;
      if (st.qty <= 0) this.items.splice(i, 1);
    }
    this.s.bus.emit('inventory:changed', { id });
    return true;
  }

  /** Uses a consumable / manual. Combat effects (heal, buffs) are applied by the world via 'item:used'. */
  use(id: string): boolean {
    if (!this.has(id)) return false;
    const def = getItem(id);
    if (def.type === 'manual' && def.manual) {
      if (this.s.state.techniques.learned[def.manual]) {
        this.s.toast('Ngươi đã lĩnh ngộ công pháp này rồi.', 'info');
        return false;
      }
      this.remove(id);
      this.s.skills.learn(def.manual);
      return true;
    }
    if (def.type !== 'consumable' || !def.use) {
      if (id === 'thienThu') {
        this.s.bus.emit('ui:open', { panel: 'codex' });
        return true;
      }
      return false;
    }
    if (!this.s.canUseItem(def)) return false;
    this.remove(id);
    const u = def.use;
    if (u.tuVi) this.s.cultivation.addTuVi(u.tuVi, true);
    if (u.insight) this.s.addInsight(u.insight);
    this.s.actions.run(u.actions);
    this.s.bus.emit('item:used', { id });
    return true;
  }

  sort(): void {
    const order: Record<ItemDef['type'], number> = { quest: 0, weapon: 1, armor: 2, head: 3, boots: 4, accessory: 5, artifact: 6, manual: 7, consumable: 8, material: 9 };
    const rarity = { thien: 0, dia: 1, huyen: 2, hoang: 3, pham: 4 } as const;
    this.items.sort((a, b) => {
      const da = getItem(a.id);
      const db = getItem(b.id);
      return order[da.type] - order[db.type] || rarity[da.rarity] - rarity[db.rarity] || da.name.localeCompare(db.name, 'vi');
    });
    this.s.bus.emit('inventory:changed', {});
  }
}
