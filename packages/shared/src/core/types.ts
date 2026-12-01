/** Core primitive types shared by every module. */

export type Element = 'none' | 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho' | 'phong' | 'loi' | 'bang';

export const ELEMENTS: readonly Element[] = ['kim', 'moc', 'thuy', 'hoa', 'tho', 'phong', 'loi', 'bang'];

/** Item / technique grades, lowest → highest (Phàm < Hoàng < Huyền < Địa < Thiên). */
export type Rarity = 'pham' | 'hoang' | 'huyen' | 'dia' | 'thien';

export type FlagValue = boolean | number | string;

export type Gender = 'nam' | 'nu';

export interface Vec2 {
  x: number;
  y: number;
}

/** Procedural icon description — the client draws icons from this, no image assets needed. */
export interface IconSpec {
  shape:
    | 'sword' | 'saber' | 'fist' | 'fan' | 'staff'
    | 'robe' | 'crown' | 'boots' | 'pendant'
    | 'mirror' | 'bell' | 'gourd' | 'rope' | 'pagoda'
    | 'pill' | 'herb' | 'ore' | 'fang' | 'pelt' | 'core' | 'scroll' | 'token' | 'letter' | 'book' | 'relic' | 'crate' | 'incense' | 'purse'
    | 'skill';
  color: string;
  color2?: string;
  glyph?: string;
}
