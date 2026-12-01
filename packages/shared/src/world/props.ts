import type { PropKind } from './types.js';

/**
 * Collision footprint of each prop kind.
 *  - number: circle radius (tiles) around the anchor — blocks the anchor tile when ≥ 0.25
 *  - [w, h]: rectangular footprint centred on the anchor
 *  - 0: decorative, never blocks
 */
export const PROP_FOOTPRINT: Record<PropKind, number | [number, number]> = {
  pine: 0.35, darkPine: 0.35, willow: 0.35, bamboo: 0.4, peach: 0.3, maple: 0.35, banyan: [2, 2], deadTree: 0.3,
  bush: 0, tallGrass: 0, flowers: 0, reeds: 0, mushroom: 0, lotus: 0,
  rock: 0.35, rockBig: [1, 1], boulder: [2, 2], crystal: 0.35, stalagmite: 0.35,
  house: [3, 3], houseTile: [3, 3], well: [1, 1], haystack: [1, 1], fence: [1, 1], fenceY: [1, 1],
  lantern: 0.3, lanternPole: 0.25, shrine: [4, 4], stall: [2, 2], barrel: 0.3, crates: [1, 1],
  signpost: 0.25, grave: 0.3, anvil: 0.4, cart: [2, 1],
  hall: [6, 5], pagoda: [4, 4], gate: 0, pavilion: [3, 3], swordStatue: [2, 2], incense: [1, 1],
  tent: [2, 2], palisade: [1, 1], palisadeY: [1, 1], watchtower: [2, 2], campfire: 0.4, banner: 0.25,
  cityWall: [1, 1], cityWallY: [1, 1], shop: [4, 3], inn: [5, 4], tower: [4, 4],
  ruinPillar: [1, 1], brokenSword: 0.25, stele: [1, 1], formationPillar: [1, 1], altar: [2, 1], bones: 0, arch: 0,
  bloodPillar: [1, 1], brazier: 0.4, herbNode: 0, oreNode: 0.3, chest: 0.3, crate: 0.3, catSpot: 0,
};

/** Kinds that should fade when the player walks behind them. */
export const OCCLUDING_PROPS: ReadonlySet<PropKind> = new Set<PropKind>([
  'pine', 'darkPine', 'willow', 'bamboo', 'peach', 'maple', 'banyan', 'deadTree',
  'house', 'houseTile', 'shrine', 'hall', 'pagoda', 'gate', 'pavilion', 'swordStatue', 'tent', 'watchtower',
  'shop', 'inn', 'tower', 'arch', 'ruinPillar', 'stele', 'cityWall', 'cityWallY', 'boulder',
]);
