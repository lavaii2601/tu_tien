import type { Element } from '../core/types.js';

export interface ElementInfo {
  name: string;
  glyph: string;
  color: string;
}

export const ELEMENT_INFO: Record<Element, ElementInfo> = {
  none: { name: 'Vô thuộc tính', glyph: '氣', color: '#d8d2c4' },
  kim: { name: 'Kim', glyph: '金', color: '#e8c872' },
  moc: { name: 'Mộc', glyph: '木', color: '#6fbf73' },
  thuy: { name: 'Thủy', glyph: '水', color: '#5aa9e6' },
  hoa: { name: 'Hỏa', glyph: '火', color: '#ef6b3a' },
  tho: { name: 'Thổ', glyph: '土', color: '#c09a5b' },
  phong: { name: 'Phong', glyph: '風', color: '#9fe0c9' },
  loi: { name: 'Lôi', glyph: '雷', color: '#b38cff' },
  bang: { name: 'Băng', glyph: '冰', color: '#a8e6ff' },
};

/**
 * Tương khắc: key khắc (counters) each element in the list.
 * Ngũ hành cổ điển + ba linh căn biến dị (Phong, Lôi, Băng) được gắn vào vòng khắc.
 */
export const COUNTERS: Record<Element, readonly Element[]> = {
  none: [],
  kim: ['moc'],
  moc: ['tho'],
  tho: ['thuy', 'loi'],
  thuy: ['hoa'],
  hoa: ['kim', 'bang'],
  phong: ['tho'],
  loi: ['thuy', 'phong'],
  bang: ['moc'],
};

/** Tương sinh (generating cycle) — used by the Ngũ Hành puzzle in Táng Tiên Cốc. */
export const GENERATES: Partial<Record<Element, Element>> = {
  kim: 'thuy',
  thuy: 'moc',
  moc: 'hoa',
  hoa: 'tho',
  tho: 'kim',
};

export const COUNTER_BONUS = 1.3;
export const COUNTERED_PENALTY = 0.8;

export function elementMultiplier(attack: Element, defend: Element): number {
  if (attack === 'none' || defend === 'none') return 1;
  if (COUNTERS[attack].includes(defend)) return COUNTER_BONUS;
  if (COUNTERS[defend].includes(attack)) return COUNTERED_PENALTY;
  if (attack === defend) return 0.9;
  return 1;
}
