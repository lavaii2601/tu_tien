import { EQUIP_SLOTS, getItem, isEquipment, type EquipSlot, type WeaponKind } from '@tmvd/shared';
import type { GameSession } from '../../session/GameSession';

export const SLOT_NAMES: Record<EquipSlot, string> = {
  weapon: 'Vũ khí', armor: 'Y phục', head: 'Phát quan', boots: 'Hài', accessory: 'Ngọc bội', artifact: 'Pháp bảo',
};

/** Trang bị: equip/unequip with level requirements; drives stats and the player's look. */
export class EquipmentSystem {
  constructor(private readonly s: GameSession) {}

  get slots(): Record<EquipSlot, { id: string; qty: number } | null> {
    return this.s.state.equipment;
  }

  slotFor(itemId: string): EquipSlot | null {
    const def = getItem(itemId);
    if (!isEquipment(def)) return null;
    return def.type as EquipSlot;
  }

  equip(itemId: string): boolean {
    const slot = this.slotFor(itemId);
    if (!slot) return false;
    const def = getItem(itemId);
    if ((def.levelReq ?? 0) > this.s.stats.level) {
      this.s.toast(`Cảnh giới chưa đủ để dùng ${def.name}.`, 'bad');
      return false;
    }
    if (!this.s.inventory.remove(itemId, 1)) return false;
    const prev = this.slots[slot];
    this.slots[slot] = { id: itemId, qty: 1 };
    if (prev) this.s.inventory.add(prev.id, 1, true);
    this.changed();
    return true;
  }

  unequip(slot: EquipSlot): boolean {
    const cur = this.slots[slot];
    if (!cur) return false;
    if (this.s.inventory.freeSlots() <= 0) {
      this.s.toast('Hành trang đã đầy!', 'bad');
      return false;
    }
    this.slots[slot] = null;
    this.s.inventory.add(cur.id, 1, true);
    this.changed();
    return true;
  }

  weaponKind(): WeaponKind {
    const w = this.slots.weapon;
    return w ? getItem(w.id).weapon?.kind ?? 'quyen' : 'quyen';
  }

  weaponElement() {
    const w = this.slots.weapon;
    return w ? getItem(w.id).weapon?.element ?? 'none' : 'none';
  }

  artifactSkill(): string | null {
    const a = this.slots.artifact;
    return a ? getItem(a.id).artifactSkill ?? null : null;
  }

  robeColors(): [string, string] {
    const a = this.slots.armor;
    return a ? getItem(a.id).robe ?? ['#8a7f6a', '#5e5446'] : ['#9a8f7a', '#6e6456'];
  }

  private changed(): void {
    this.s.bus.emit('equipment:changed', {});
    this.s.bus.emit('inventory:changed', {});
    this.s.stats.invalidate();
  }

  static readonly ORDER: readonly EquipSlot[] = EQUIP_SLOTS;
}
