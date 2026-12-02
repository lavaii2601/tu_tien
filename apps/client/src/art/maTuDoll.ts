import type { DollData, SaveData } from '@tmvd/shared';
import atlasUrl from './assets/maTu-doll.png';
import meta from './assets/maTu-doll.json';
import { CLASS_FRAME, CLASS_POSES } from './classArt';

/**
 * Ma Tu paper doll: hand-painted parts (tools/paperdoll/build_ma_tu.py → maTu-doll.png/.json)
 * layered on a bare body, with hair and skin recoloured from the sheet's own palettes.
 * Coordinates below are in the body part's frame (96×264 px, feet at y=264, chin ≈ y=88);
 * they were tuned against the art, so change them by looking at the result.
 */

interface Frame { x: number; y: number; w: number; h: number; sx: number; sy: number }
const FRAMES = meta.frames as Record<string, Frame>;
export const DOLL_PALETTES = meta.palettes as { skin: string[]; hair: string[] };

type View = 'front' | 'back';
/** anchor = point of the part (fraction of its size) that lands on `at`, drawn at `scale`. */
interface Place { anchor: [number, number]; at: [number, number]; scale: number }
const P = (ax: number, ay: number, x: number, y: number, scale: number): Place => ({ anchor: [ax, ay], at: [x, y], scale });

const LAYOUT = {
  /** Hair front pieces carry a blank face: its chin goes here. */
  chin: [48, 90] as [number, number],
  eyeL: P(0.5, 0.55, 34, 71, 0.4), eyeR: P(0.5, 0.55, 62, 71, 0.4),
  browL: P(0.5, 0.5, 34, 60, 0.4), browR: P(0.5, 0.5, 62, 60, 0.4),
  mouth: P(0.5, 0.5, 48, 84, 0.36),
  top: P(0.5, 0.04, 48, 95, 0.85),
  skirt: P(0.5, 0.03, 48, 150, 0.85),
  belt: P(0.5, 0.1, 48, 140, 0.72),
  bootL: P(0.5, 1, 32, 266, 0.7), bootR: P(0.5, 1, 64, 266, 0.7),
  hairBack: P(0.5, 0, 48, -7, 1),
  back: { cape: P(0.5, 0.03, 48, 100, 0.9), scarf: P(0.5, 0.05, 48, 95, 0.8) },
  backOver: { cape: P(0.5, 0.02, 48, 98, 0.85), scarf: P(0.5, 0.05, 48, 95, 0.8) },
  head: { crown: P(0.5, 0.75, 48, 6, 0.62), tiara: P(0.5, 0.75, 48, 8, 0.55) },
  ornament: { lily: P(0.5, 0.15, 80, 20, 0.55), pin: P(0.5, 0.2, 80, 22, 0.55), lily2: P(0.5, 0.3, 80, 20, 0.55) },
  waist: { gourd: P(0.5, 0.1, 80, 150, 0.5), tassel: P(0.5, 0.05, 80, 148, 0.55), tassel2: P(0.5, 0.05, 80, 148, 0.55), bag: P(0.5, 0.2, 82, 160, 0.5) },
  held: {
    sword: P(0.5, 0.2, 6, 162, 0.55), blade: P(0.5, 0.15, 6, 162, 0.55), fan: P(0.55, 0.85, 6, 166, 0.55),
    scroll: P(0.5, 0.5, 4, 166, 0.5), lantern: P(0.5, 0.06, 4, 160, 0.5), talisman: P(0.5, 0.3, 4, 164, 0.5),
  },
};

/** Logical canvas of one view; the body frame's (0,0) sits at ORIGIN. */
const CANVAS = { w: 220, h: 330 };
const ORIGIN = { x: 62, y: 46 };
/** Hair-coloured skull cap under the hair (covers bald gaps) — rows of the body above this y. */
const CAP_ROWS: Record<View, number> = { front: 62, back: 82 };

// ------------------------------------------------------------------ loading

let atlas: HTMLImageElement | null = null;
let atlasData: ImageData | null = null;
let loading: Promise<void> | null = null;

/** Loads the parts atlas once (≈1.7 MB). Rendering functions need it. */
export function loadDoll(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      atlas = img;
      resolve();
    };
    img.onerror = () => {
      loading = null;
      reject(new Error('Không tải được bộ phận ngoại hình Ma Tu.'));
    };
    img.src = atlasUrl;
  });
  return loading;
}

export const dollReady = (): boolean => atlas !== null;

/** The doll a save should be drawn with, or null (other classes / class illustration). */
export function playerDoll(save: Pick<SaveData, 'character'>): DollData | null {
  const c = save.character;
  return c.classId === 'maTu' && c.look === 'custom' && c.doll ? c.doll : null;
}

function pixels(): ImageData {
  if (!atlasData) {
    const c = document.createElement('canvas');
    c.width = atlas!.naturalWidth;
    c.height = atlas!.naturalHeight;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(atlas!, 0, 0);
    atlasData = g.getImageData(0, 0, c.width, c.height);
  }
  return atlasData;
}

// ---------------------------------------------------------------- recolour

const hex = (s: string): [number, number, number] => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const luma = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;
const HAIR_BASE = luma(...hex(DOLL_PALETTES.hair[0]!));
const SKIN_BASE = luma(...hex(DOLL_PALETTES.skin[1]!));

const isSkin = (r: number, g: number, b: number) => r > 200 && g > 160 && b > 128 && r >= g && r - b >= 15 && r - b <= 100;

/** Saturated reds (dyed tips, ribbons) and golds (ornaments) keep their colour. */
function keepsColour(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max < 40) return false;
  const sat = (max - min) / max;
  if (sat < 0.42) return false;
  const hue = max === r ? ((g - b) / (max - min) + 6) % 6 : max === g ? (b - r) / (max - min) + 2 : (r - g) / (max - min) + 4;
  return hue < 0.4 || hue > 5.5 || (hue > 0.45 && hue < 1.05 && max > 120);
}

/** Pixel-shade a target colour by the source luminance (keeps the painted shading). */
function shade(d: Uint8ClampedArray, i: number, target: [number, number, number], base: number): void {
  const k = luma(d[i]!, d[i + 1]!, d[i + 2]!) / base;
  d[i] = Math.min(255, target[0] * k);
  d[i + 1] = Math.min(255, target[1] * k);
  d[i + 2] = Math.min(255, target[2] * k);
}

const partCache = new Map<string, HTMLCanvasElement>();

/**
 * One part as a canvas. `hair` recolours hair strands (not skin/red/gold), `skin` recolours
 * skin pixels. Index -1 / undefined = keep the painted colour.
 */
export function partCanvas(name: string, hair?: number, skin?: number): HTMLCanvasElement {
  const key = `${name}|${hair ?? '-'}|${skin ?? '-'}`;
  let c = partCache.get(key);
  if (c) return c;
  const f = FRAMES[name];
  c = document.createElement('canvas');
  if (!f) return c;
  c.width = f.w;
  c.height = f.h;
  const src = pixels();
  const out = new ImageData(f.w, f.h);
  const d = out.data;
  for (let y = 0; y < f.h; y++) {
    const from = ((f.y + y) * src.width + f.x) * 4;
    d.set(src.data.subarray(from, from + f.w * 4), y * f.w * 4);
  }
  const hairT = hair !== undefined && hair > 0 ? hex(DOLL_PALETTES.hair[hair]!) : null;
  const skinT = skin !== undefined && skin !== 1 ? hex(DOLL_PALETTES.skin[skin]!) : null;
  if (hairT || skinT) {
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const r = d[i]!, g = d[i + 1]!, b = d[i + 2]!;
      if (isSkin(r, g, b)) {
        if (skinT) shade(d, i, skinT, SKIN_BASE);
      } else if (hairT && !keepsColour(r, g, b)) shade(d, i, hairT, HAIR_BASE);
    }
  }
  c.getContext('2d')!.putImageData(out, 0, 0);
  partCache.set(key, c);
  return c;
}

/** Face centre and chin of a hair front piece (its painted blank face), in part pixels. */
const faceCache = new Map<string, [number, number]>();
function faceAnchor(name: string): [number, number] {
  let a = faceCache.get(name);
  if (a) return a;
  const f = FRAMES[name]!;
  const d = pixels();
  let sx = 0, n = 0, chin = 0;
  for (let y = 0; y < f.h; y++) {
    for (let x = 0; x < f.w; x++) {
      const i = ((f.y + y) * d.width + f.x + x) * 4;
      if (d.data[i + 3]! > 200 && isSkin(d.data[i]!, d.data[i + 1]!, d.data[i + 2]!)) {
        sx += x;
        n++;
        chin = Math.max(chin, y);
      }
    }
  }
  a = n ? [sx / n, chin] : [f.w / 2, f.h * 0.9];
  faceCache.set(name, a);
  return a;
}

/** Hair-coloured silhouette of the skull top (under the hair piece). */
function capCanvas(view: View, hairColor: number): HTMLCanvasElement {
  const key = `cap|${view}|${hairColor}`;
  let c = partCache.get(key);
  if (c) return c;
  const body = partCanvas(view === 'front' ? 'body.front' : 'body.back');
  c = document.createElement('canvas');
  c.width = body.width;
  c.height = body.height;
  const g = c.getContext('2d')!;
  g.drawImage(body, 0, 0);
  g.globalCompositeOperation = 'source-in';
  const [r, gg, b] = hex(DOLL_PALETTES.hair[hairColor] ?? DOLL_PALETTES.hair[0]!);
  const rows = CAP_ROWS[view];
  const grad = g.createLinearGradient(0, 0, 0, rows);
  grad.addColorStop(0, `rgb(${r * 0.75},${gg * 0.75},${b * 0.75})`);
  grad.addColorStop(1, `rgb(${Math.min(255, r * 1.1)},${Math.min(255, gg * 1.1)},${Math.min(255, b * 1.1)})`);
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, rows);
  g.globalCompositeOperation = 'destination-in';
  g.fillRect(0, 0, c.width, rows); // keep only the skull rows
  partCache.set(key, c);
  return c;
}

// ---------------------------------------------------------------- compose

function draw(g: CanvasRenderingContext2D, part: HTMLCanvasElement, place: Place, flipAnchor?: [number, number]): void {
  const s = place.scale;
  const [ax, ay] = flipAnchor ?? [place.anchor[0] * part.width, place.anchor[1] * part.height];
  g.drawImage(part, ORIGIN.x + place.at[0] - ax * s, ORIGIN.y + place.at[1] - ay * s, part.width * s, part.height * s);
}

const viewCache = new Map<string, HTMLCanvasElement>();

/** One view of the doll on a CANVAS-sized logical canvas, rendered at `scale` device pixels per unit. */
export function renderDoll(d: DollData, view: View, scale = 1): HTMLCanvasElement {
  const key = `${JSON.stringify(d)}|${view}|${scale}`;
  const hit = viewCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = Math.round(CANVAS.w * scale);
  c.height = Math.round(CANVAS.h * scale);
  if (!atlas) return c;
  const g = c.getContext('2d')!;
  g.scale(scale, scale);
  g.imageSmoothingQuality = 'high';
  const L = LAYOUT;
  const at0 = P(0, 0, 0, 0, 1);
  const skin = (name: string) => partCanvas(name, undefined, d.skin);
  const hair = (name: string) => partCanvas(name, d.hairColor, d.skin);
  const plain = (name: string) => partCanvas(name);

  if (view === 'front') {
    if (d.back) draw(g, plain(`back.${d.back}`), L.back[d.back]);
    draw(g, skin('body.front'), at0);
    draw(g, capCanvas('front', d.hairColor), at0);
    draw(g, plain(`boot.${d.boots}.l`), L.bootL);
    draw(g, plain(`boot.${d.boots}.r`), L.bootR);
    draw(g, plain(`skirt.${d.skirt}`), L.skirt);
    draw(g, plain(`top.${d.top}`), L.top);
    if (d.belt > 0) draw(g, plain(`belt.${d.belt}`), L.belt);
    if (d.waist) draw(g, plain(`waist.${d.waist}`), L.waist[d.waist]);
    const hn = `hair.${d.hair}.front`;
    draw(g, hair(hn), P(0, 0, L.chin[0], L.chin[1], 1), faceAnchor(hn));
    draw(g, plain(`eye.${d.eyes}.l`), L.eyeL);
    draw(g, plain(`eye.${d.eyes}.r`), L.eyeR);
    draw(g, plain(`brow.${d.brows}.l`), L.browL);
    draw(g, plain(`brow.${d.brows}.r`), L.browR);
    draw(g, plain(`mouth.${d.mouth}`), L.mouth);
    if (d.ornament) draw(g, plain(`orn.${d.ornament}`), L.ornament[d.ornament]);
    if (d.head) draw(g, plain(`head.${d.head}`), L.head[d.head]);
    if (d.held) draw(g, plain(`held.${d.held}`), L.held[d.held]);
  } else {
    if (d.held) draw(g, plain(`held.${d.held}`), { ...L.held[d.held], at: [96 - L.held[d.held].at[0], L.held[d.held].at[1]] });
    draw(g, skin('body.back'), at0);
    draw(g, capCanvas('back', d.hairColor), at0);
    draw(g, plain(`boot.${d.boots}.r`), L.bootL);
    draw(g, plain(`boot.${d.boots}.l`), L.bootR);
    draw(g, plain(`skirt.${d.skirt}`), L.skirt);
    draw(g, plain(`top.${d.top}`), L.top);
    if (d.back) draw(g, plain(`back.${d.back}`), L.backOver[d.back]);
    draw(g, hair(`hair.${d.hair}.back`), L.hairBack);
    if (d.head) draw(g, plain(`head.${d.head}`), L.head[d.head]);
  }
  viewCache.set(key, c);
  if (viewCache.size > 60) viewCache.delete(viewCache.keys().next().value!);
  return c;
}

const portraitCache = new Map<string, string>();

/** Head-and-shoulders portrait (data URL, 180×180) for HUD, dialogue and character lists. */
export function dollPortrait(d: DollData): string | null {
  if (!atlas) return null;
  const key = JSON.stringify(d);
  const hit = portraitCache.get(key);
  if (hit) return hit;
  const scale = 1.5;
  const view = renderDoll(d, 'front', scale);
  const out = document.createElement('canvas');
  out.width = out.height = 180;
  const size = 124 * scale; // logical head box: 124 units wide, from 22 above the body frame
  out.getContext('2d')!.drawImage(view, (ORIGIN.x + 48 - 62) * scale, (ORIGIN.y - 22) * scale, size, size, 0, 0, 180, 180);
  const url = out.toDataURL('image/png');
  portraitCache.set(key, url);
  return url;
}

/**
 * Sprite sheet in the class-art frame format (CLASS_FRAME cells, feet at footY): front image in
 * cell 0, back image in cell 1, so the Player's 'player-art' code (poses, flip, walk bob) works.
 */
export function dollSheet(d: DollData): { canvas: HTMLCanvasElement; frames: Record<string, number> } {
  const { width, height, footY } = CLASS_FRAME;
  // Character height in a class cell is ~167 px; the doll is ~279 units from hair top to feet.
  const k = 0.6;
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height;
  const g = canvas.getContext('2d')!;
  (['front', 'back'] as const).forEach((view, cell) => {
    const img = renderDoll(d, view, k * 2); // 2× then downscale: smoother edges
    const feetX = (ORIGIN.x + 48) * k;
    const feetY = (ORIGIN.y + 264) * k;
    g.drawImage(img, cell * width + width / 2 - feetX, footY - feetY, img.width / 2, img.height / 2);
  });
  const frames: Record<string, number> = {};
  for (const pose of CLASS_POSES) frames[pose] = pose === 'back' || pose === 'back-diagonal' ? 1 : 0;
  return { canvas, frames };
}

export const dollKey = (d: DollData): string => `doll_${JSON.stringify(d).replace(/[^a-z0-9]/gi, '')}`;
