import { SELL_RATIO, evalAll, getItem, getShop, priceMultiplier, type ShopDef } from '@tmvd/shared';
import type { GameSession } from '../../session/GameSession';

export interface ShopEntryView {
  id: string;
  price: number;
  available: boolean;
  lockedText?: string;
}

/** Cửa hàng: giá chịu ảnh hưởng của Danh Vọng, thiện cảm thế lực và Sát Nghiệp. */
export class ShopSystem {
  constructor(private readonly s: GameSession) {}

  multiplier(shop: ShopDef): number {
    if (shop.currency === 'contribution') return 1;
    const d = this.s.state.daoTam;
    const favor = shop.faction ? this.s.state.favor[shop.faction] ?? 0 : 0;
    return priceMultiplier(d.danhVong ?? 0, favor, d.satNghiep ?? 0);
  }

  entries(shopId: string): ShopEntryView[] {
    const shop = getShop(shopId);
    const mul = this.multiplier(shop);
    return shop.items.map((e) => {
      const base = e.price ?? getItem(e.id).price;
      const available = evalAll(e.req, this.s.ctx());
      return { id: e.id, price: Math.max(1, Math.round(base * mul)), available, lockedText: available ? undefined : e.lockedText };
    });
  }

  wallet(shop: ShopDef): number {
    return shop.currency === 'contribution' ? this.s.state.character.contribution : this.s.state.character.linhThach;
  }

  buy(shopId: string, itemId: string): boolean {
    const shop = getShop(shopId);
    const e = this.entries(shopId).find((x) => x.id === itemId);
    if (!e || !e.available) return false;
    if (this.wallet(shop) < e.price) {
      this.s.toast(shop.currency === 'contribution' ? 'Không đủ điểm cống hiến.' : 'Không đủ linh thạch.', 'bad');
      return false;
    }
    if (this.s.inventory.add(itemId, 1, true) <= 0) return false;
    if (shop.currency === 'contribution') this.s.state.character.contribution -= e.price;
    else this.s.state.character.linhThach -= e.price;
    this.s.bus.emit('currency:changed', {});
    this.s.toast(`Mua ${getItem(itemId).name} (−${e.price})`, 'loot');
    return true;
  }

  sellPrice(itemId: string): number {
    const def = getItem(itemId);
    if (def.type === 'quest' || def.price <= 0) return 0;
    return Math.max(1, Math.floor(def.price * SELL_RATIO));
  }

  sell(itemId: string): boolean {
    const p = this.sellPrice(itemId);
    if (p <= 0 || !this.s.inventory.remove(itemId, 1)) return false;
    this.s.state.character.linhThach += p;
    this.s.bus.emit('currency:changed', {});
    this.s.toast(`Bán ${getItem(itemId).name} (+${p})`, 'loot');
    return true;
  }
}
