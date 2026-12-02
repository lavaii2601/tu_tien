import { z } from 'zod';

/**
 * Ma Tu hand-painted paper doll ("Tùy tạo dung mạo" for the Ma Tu class).
 * Indices point into the parts atlas built by tools/paperdoll/build_ma_tu.py
 * (hair.N, eye.N, top.N … are 1-based like the atlas; palettes are 0-based).
 */
export const DOLL_COUNTS = { hair: 8, hairColor: 11, skin: 6, eyes: 6, brows: 8, mouth: 8, outfit: 6 } as const;
export const DOLL_HEAD = ['crown', 'tiara'] as const;
export const DOLL_ORNAMENT = ['lily', 'pin', 'lily2'] as const;
export const DOLL_BACK = ['cape', 'scarf'] as const;
export const DOLL_WAIST = ['gourd', 'tassel', 'tassel2', 'bag'] as const;
export const DOLL_HELD = ['sword', 'blade', 'fan', 'scroll', 'lantern', 'talisman'] as const;

const idx = (max: number) => z.number().int().min(1).max(max);
const col = (n: number) => z.number().int().min(0).max(n - 1);

export const DollSchema = z.object({
  hair: idx(DOLL_COUNTS.hair),
  hairColor: col(DOLL_COUNTS.hairColor),
  skin: col(DOLL_COUNTS.skin),
  eyes: idx(DOLL_COUNTS.eyes),
  brows: idx(DOLL_COUNTS.brows),
  mouth: idx(DOLL_COUNTS.mouth),
  top: idx(DOLL_COUNTS.outfit),
  skirt: idx(DOLL_COUNTS.outfit),
  /** 0 = no belt. */
  belt: z.number().int().min(0).max(DOLL_COUNTS.outfit),
  boots: idx(DOLL_COUNTS.outfit),
  head: z.enum(DOLL_HEAD).nullable(),
  ornament: z.enum(DOLL_ORNAMENT).nullable(),
  back: z.enum(DOLL_BACK).nullable(),
  waist: z.enum(DOLL_WAIST).nullable(),
  held: z.enum(DOLL_HELD).nullable(),
});
export type DollData = z.infer<typeof DollSchema>;

/** Close to the Ma Tu key art: long dark hair, red eyes, outfit 1, fur cape, sword. */
export const DEFAULT_DOLL: DollData = {
  hair: 3, hairColor: 0, skin: 1, eyes: 1, brows: 1, mouth: 1,
  top: 1, skirt: 1, belt: 1, boots: 1,
  head: null, ornament: null, back: 'cape', waist: null, held: 'sword',
};
