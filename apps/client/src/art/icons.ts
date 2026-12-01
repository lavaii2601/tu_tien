import type { IconSpec } from '@tmvd/shared';
import { alpha, circle, ellipse, glow, line, linear, makeCanvas, poly, radial, shade, type Ctx } from './canvas';

const CJK = "'KaiTi','STKaiti','Kaiti SC','BiauKai','SimSun','Songti SC','Noto Serif CJK SC',serif";
const cache = new Map<string, string>();

/** Item / skill icons for the DOM UI, rendered once and cached as data URLs. */
export function iconUrl(spec: IconSpec, size = 48): string {
  const key = `${spec.shape}|${spec.color}|${spec.color2 ?? ''}|${spec.glyph ?? ''}|${size}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const { c, g } = makeCanvas(48, 48, size / 48 * 2);
  drawIcon(g, spec);
  const url = c.toDataURL('image/png');
  cache.set(key, url);
  return url;
}

function drawIcon(g: Ctx, s: IconSpec): void {
  const c1 = s.color;
  const c2 = s.color2 ?? shade(c1, -0.35);
  const metal = (x0: number, x1: number) => linear(g, x0, 0, x1, 0, [[0, shade(c1, 0.35)], [0.5, c1], [1, shade(c1, -0.4)]]);
  switch (s.shape) {
    case 'sword':
      glow(g, 24, 24, 20, c2, 0.25);
      g.save(); g.translate(24, 24); g.rotate(-Math.PI / 4);
      poly(g, [[-2.6, -18], [2.6, -18], [2.6, 10], [0, 15], [-2.6, 10]], metal(-3, 3), shade(c1, -0.6), 0.6);
      poly(g, [[-8, -18], [8, -18], [7, -21], [-7, -21]], '#c9a45c');
      line(g, 0, -21, 0, -29, '#3a2a2a', 3);
      circle(g, 0, -30, 2, '#c9a45c');
      g.restore();
      break;
    case 'saber':
      g.save(); g.translate(24, 24); g.rotate(-Math.PI / 4);
      poly(g, [[-3, -16], [3, -16], [6, 10], [-1, 16], [-3, 8]], metal(-3, 6), shade(c1, -0.6), 0.6);
      line(g, -7, -16, 7, -16, '#5a4a3a', 3);
      line(g, 0, -16, 0, -26, '#3a2a2a', 3.4);
      g.restore();
      if (s.color2) glow(g, 30, 18, 12, s.color2, 0.35);
      break;
    case 'fist':
      ellipse(g, 24, 26, 13, 11, metal(11, 37), shade(c1, -0.6), 0.8);
      for (let i = 0; i < 4; i++) line(g, 15 + i * 6, 17, 15 + i * 6, 23, shade(c1, -0.5), 1.4);
      for (let i = 0; i < 3; i++) poly(g, [[16 + i * 7, 15], [18 + i * 7, 6], [20 + i * 7, 15]], c2);
      break;
    case 'fan':
      g.fillStyle = linear(g, 6, 0, 42, 0, [[0, shade(c1, 0.2)], [1, shade(c1, -0.2)]]);
      g.beginPath(); g.moveTo(24, 40); g.arc(24, 40, 30, -Math.PI * 0.85, -Math.PI * 0.15); g.closePath(); g.fill();
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.85 + (i / 6) * Math.PI * 0.7;
        line(g, 24, 40, 24 + Math.cos(a) * 30, 40 + Math.sin(a) * 30, alpha(c2, 0.8), 1);
      }
      break;
    case 'staff':
      g.save(); g.translate(24, 24); g.rotate(-Math.PI / 4);
      line(g, 0, -20, 0, 20, c1, 3.4);
      circle(g, 0, -21, 4, s.color2 ?? shade(c1, 0.2));
      if (s.color2) glow(g, 0, -21, 10, s.color2, 0.5);
      g.restore();
      break;
    case 'robe':
      poly(g, [[14, 8], [34, 8], [42, 18], [36, 22], [36, 42], [12, 42], [12, 22], [6, 18]], linear(g, 6, 0, 42, 0, [[0, shade(c1, 0.15)], [1, shade(c1, -0.3)]]), shade(c1, -0.6), 0.8);
      poly(g, [[19, 8], [24, 22], [29, 8]], c2);
      line(g, 12, 30, 36, 30, c2, 3);
      break;
    case 'crown':
      ellipse(g, 24, 30, 14, 7, c1, shade(c1, -0.5), 0.8);
      poly(g, [[12, 28], [14, 14], [20, 22], [24, 10], [28, 22], [34, 14], [36, 28]], linear(g, 0, 10, 0, 30, [[0, shade(c1, 0.3)], [1, c1]]), shade(c1, -0.5), 0.8);
      if (s.color2) circle(g, 24, 22, 3, s.color2);
      break;
    case 'boots':
      poly(g, [[14, 8], [26, 8], [26, 30], [38, 34], [38, 40], [12, 40]], linear(g, 12, 0, 38, 0, [[0, shade(c1, 0.15)], [1, shade(c1, -0.3)]]), shade(c1, -0.6), 0.8);
      line(g, 14, 14, 26, 14, c2, 2);
      break;
    case 'pendant':
      line(g, 14, 6, 24, 18, '#c9a45c', 1.2);
      line(g, 34, 6, 24, 18, '#c9a45c', 1.2);
      circle(g, 24, 28, 11, radial(g, 20, 24, 14, [[0, shade(c1, 0.4)], [1, shade(c1, -0.3)]]), shade(c1, -0.5), 0.8);
      circle(g, 24, 28, 4, alpha('#ffffff', 0.25));
      if (s.color2) glow(g, 24, 28, 14, s.color2, 0.3);
      break;
    case 'fang':
      poly(g, [[16, 10], [30, 10], [27, 26], [22, 40], [19, 26]], linear(g, 16, 0, 30, 0, [[0, '#ffffff'], [1, shade(c1, -0.2)]]), shade(c1, -0.5), 0.8);
      if (s.color2) line(g, 12, 10, 34, 10, s.color2, 3);
      break;
    case 'pelt':
      poly(g, [[10, 14], [20, 8], [30, 10], [40, 16], [36, 34], [24, 40], [12, 32]], linear(g, 10, 0, 40, 0, [[0, shade(c1, 0.2)], [1, shade(c1, -0.3)]]), shade(c1, -0.5), 0.8);
      break;
    case 'core':
      glow(g, 24, 24, 20, c2, 0.6);
      circle(g, 24, 24, 10, radial(g, 21, 21, 12, [[0, '#ffffff'], [0.4, c2], [1, c1]]));
      break;
    case 'pill':
      glow(g, 24, 26, 18, c1, 0.4);
      circle(g, 24, 26, 10, radial(g, 20, 22, 13, [[0, shade(c1, 0.6)], [0.6, c1], [1, shade(c1, -0.4)]]));
      if (s.color2) ellipse(g, 24, 26, 10, 3, undefined, alpha(s.color2, 0.7), 1.4);
      circle(g, 20, 21, 2.4, alpha('#ffffff', 0.55));
      break;
    case 'herb':
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.4;
        g.fillStyle = i % 2 ? c1 : shade(c1, 0.2);
        g.beginPath();
        g.moveTo(24, 40);
        g.quadraticCurveTo(24 + Math.cos(a) * 12 - 4, 40 + Math.sin(a) * 16, 24 + Math.cos(a) * 18, 40 + Math.sin(a) * 28);
        g.quadraticCurveTo(24 + Math.cos(a) * 12 + 4, 40 + Math.sin(a) * 12, 24, 40);
        g.fill();
      }
      if (s.color2) circle(g, 24, 14, 3.4, s.color2);
      break;
    case 'ore':
      poly(g, [[8, 34], [12, 18], [24, 8], [38, 16], [40, 32], [28, 40]], linear(g, 8, 8, 40, 40, [[0, shade(c1, 0.35)], [1, shade(c1, -0.35)]]), shade(c1, -0.6), 0.8);
      if (s.color2) { glow(g, 24, 22, 10, s.color2, 0.5); poly(g, [[20, 22], [24, 16], [28, 22], [24, 28]], s.color2); }
      break;
    case 'scroll':
      poly(g, [[10, 12], [38, 12], [38, 36], [10, 36]], linear(g, 0, 12, 0, 36, [[0, shade(c1, 0.2)], [1, c1]]), shade(c1, -0.5), 0.8);
      ellipse(g, 10, 24, 3, 12, c2);
      ellipse(g, 38, 24, 3, 12, c2);
      for (let i = 0; i < 4; i++) line(g, 16, 17 + i * 5, 32, 17 + i * 5, alpha(c2, 0.6), 1);
      break;
    case 'token':
    case 'relic':
      if (s.shape === 'relic') glow(g, 24, 24, 20, c1, 0.4);
      poly(g, [[14, 6], [34, 6], [38, 12], [38, 40], [10, 40], [10, 12]], linear(g, 10, 0, 38, 0, [[0, shade(c1, 0.25)], [1, shade(c1, -0.3)]]), c2, 1.4);
      glyph(g, s.glyph ?? '令', c2, 18, 24, 25);
      break;
    case 'letter':
      poly(g, [[8, 12], [40, 12], [40, 36], [8, 36]], c1, shade(c1, -0.5), 0.8);
      line(g, 8, 12, 24, 26, shade(c1, -0.4), 1);
      line(g, 40, 12, 24, 26, shade(c1, -0.4), 1);
      if (s.color2) circle(g, 24, 26, 4, s.color2);
      break;
    case 'book':
      poly(g, [[10, 8], [36, 8], [38, 40], [12, 40]], linear(g, 10, 0, 38, 0, [[0, shade(c1, 0.15)], [1, shade(c1, -0.3)]]), shade(c1, -0.6), 0.8);
      poly(g, [[12, 8], [16, 8], [18, 40], [14, 40]], c2);
      if (s.glyph) glyph(g, s.glyph, c2, 16, 26, 25);
      break;
    case 'crate':
      poly(g, [[8, 16], [24, 8], [40, 16], [40, 34], [24, 42], [8, 34]], shade(c1, -0.1), shade(c1, -0.6), 0.8);
      poly(g, [[8, 16], [24, 24], [40, 16], [24, 8]], shade(c1, 0.2));
      line(g, 24, 24, 24, 42, shade(c1, -0.5), 1);
      if (s.color2) line(g, 12, 22, 20, 26, s.color2, 2);
      break;
    case 'incense':
      for (const dx of [-6, 0, 6]) {
        line(g, 24 + dx, 42, 24 + dx * 0.6, 12, c1, 2.4);
        glow(g, 24 + dx * 0.6, 12, 5, c2, 0.8);
      }
      break;
    case 'purse':
      poly(g, [[14, 18], [34, 18], [38, 38], [10, 38]], linear(g, 10, 0, 38, 0, [[0, shade(c1, 0.2)], [1, shade(c1, -0.3)]]), shade(c1, -0.6), 0.8);
      line(g, 16, 16, 32, 16, c2, 2.4);
      circle(g, 24, 28, 3, c2);
      break;
    case 'mirror':
      circle(g, 24, 22, 14, linear(g, 10, 8, 38, 36, [[0, shade(c1, 0.3)], [1, shade(c1, -0.3)]]), shade(c1, -0.6), 1);
      circle(g, 24, 22, 10, radial(g, 20, 18, 12, [[0, '#ffffff'], [1, c2]]));
      line(g, 24, 36, 24, 44, shade(c1, -0.2), 3);
      break;
    case 'bell':
      glow(g, 24, 26, 18, c1, 0.4);
      poly(g, [[14, 34], [16, 14], [24, 8], [32, 14], [34, 34]], linear(g, 14, 0, 34, 0, [[0, shade(c1, 0.35)], [1, shade(c1, -0.35)]]), shade(c1, -0.6), 0.8);
      ellipse(g, 24, 34, 11, 3, shade(c1, -0.3));
      circle(g, 24, 38, 2.6, c1);
      break;
    case 'gourd':
      circle(g, 24, 32, 11, linear(g, 13, 0, 35, 0, [[0, shade(c1, 0.3)], [1, shade(c1, -0.35)]]));
      circle(g, 24, 16, 7, linear(g, 17, 0, 31, 0, [[0, shade(c1, 0.3)], [1, shade(c1, -0.35)]]));
      line(g, 24, 9, 24, 5, '#5a4030', 3);
      if (s.color2) glow(g, 24, 8, 8, s.color2, 0.6);
      break;
    case 'rope':
      g.strokeStyle = c1;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(24, 24, 12, 0.3, Math.PI * 2 - 0.3);
      g.stroke();
      line(g, 34, 20, 42, 36, c1, 4);
      if (s.color2) glow(g, 24, 24, 16, s.color2, 0.3);
      break;
    case 'pagoda':
      for (let i = 0; i < 4; i++) {
        const w = 16 - i * 3;
        const y = 40 - i * 8;
        poly(g, [[24 - w, y], [24 + w, y], [24 + w - 3, y - 5], [24 - w + 3, y - 5]], shade(c1, -0.1 * i), shade(c1, -0.6), 0.6);
      }
      line(g, 24, 8, 24, 2, c1, 2);
      if (s.color2) glow(g, 24, 20, 18, s.color2, 0.3);
      break;
    case 'skill':
      circle(g, 24, 24, 22, radial(g, 24, 20, 26, [[0, shade(c1, -0.45)], [1, '#0e0c0b']]), alpha(c1, 0.9), 1.4);
      glow(g, 24, 24, 20, c1, 0.35);
      glyph(g, s.glyph ?? '術', c1, 24, 24, 26);
      break;
  }
}

function glyph(g: Ctx, text: string, color: string, x: number, y: number, size: number): void {
  g.save();
  g.font = `bold ${size}px ${CJK}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = alpha('#000000', 0.5);
  g.fillText(text, x + 1, y + 1.5);
  g.fillStyle = color;
  g.fillText(text, x, y);
  g.restore();
}
