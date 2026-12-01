import type { HumanoidLook } from '@tmvd/shared';
import { ART_RES } from '../config';
import { drawHumanoidSheet, HFH, HFW } from './humanoid';

const bustCache = new Map<string, string>();

/**
 * Head-and-shoulders portrait (data URL) of a drawn look, centred on the head. The crop is
 * measured from the rendered figure's pixels, so it stays framed if the character art changes.
 */
export function drawnBust(look: HumanoidLook, size = 160): string {
  const key = `${size}:${JSON.stringify(look)}`;
  const hit = bustCache.get(key);
  if (hit) return hit;
  const { canvas: sheet } = drawHumanoidSheet(look);
  const fw = HFW * ART_RES;
  const fh = HFH * ART_RES;
  const frame = document.createElement('canvas');
  frame.width = fw;
  frame.height = fh;
  const fg = frame.getContext('2d', { willReadFrequently: true })!;
  fg.drawImage(sheet, 0, 0, fw, fh, 0, 0, fw, fh);
  const px = fg.getImageData(0, 0, fw, fh).data;
  let top = -1;
  let bottom = fh - 1;
  for (let y = 0; y < fh && top < 0; y++) {
    for (let x = 0; x < fw; x++) if (px[(y * fw + x) * 4 + 3]! > 40) { top = y; break; }
  }
  for (let y = fh - 1; y > top; y--) {
    let solid = false;
    for (let x = 0; x < fw && !solid; x++) solid = px[(y * fw + x) * 4 + 3]! > 40;
    if (solid) { bottom = y; break; }
  }
  if (top < 0) top = 0;
  // Chibi proportions: head + shoulders ≈ the top 60% of the figure.
  const crop = Math.max(24, Math.round((bottom - top) * 0.6));
  const sy = Math.max(0, top - Math.round(crop * 0.08));
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  out.getContext('2d')!.drawImage(frame, Math.round(fw / 2 - crop / 2), sy, crop, crop, 0, 0, size, size);
  const url = out.toDataURL('image/png');
  bustCache.set(key, url);
  return url;
}

/** Front and back idle frames of a drawn (custom) look, side by side, for DOM previews. */
export function drawnFigure(look: HumanoidLook, scale = 2.2): HTMLCanvasElement {
  const { canvas: sheet } = drawHumanoidSheet(look);
  const out = document.createElement('canvas');
  out.width = Math.round(HFW * scale * 2);
  out.height = Math.round(HFH * scale);
  const g = out.getContext('2d')!;
  for (let row = 0; row < 2; row++) {
    g.drawImage(sheet, 0, row * HFH * ART_RES, HFW * ART_RES, HFH * ART_RES, row * HFW * scale, 0, HFW * scale, HFH * scale);
  }
  out.className = 'custom-figure';
  out.setAttribute('role', 'img');
  out.setAttribute('aria-label', 'Hình nhân vật tùy chỉnh: mặt trước và sau lưng');
  return out;
}
