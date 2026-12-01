import { alpha, circle, ellipse, glow, line, linear, makeCanvas, poly, radial, type Ctx } from './canvas';

/** Effect & particle textures. Keys are referenced by the Fx system. */
export interface FxTexture {
  key: string;
  w: number;
  h: number;
  draw: (g: Ctx, w: number, h: number) => void;
}

const CJK = "'KaiTi','STKaiti','Kaiti SC','SimSun','Songti SC','Noto Serif CJK SC',serif";

export const FX_TEXTURES: FxTexture[] = [
  { key: 'fx_glow', w: 64, h: 64, draw: (g, w) => glow(g, w / 2, w / 2, w / 2, '#ffffff', 1) },
  { key: 'fx_mote', w: 12, h: 12, draw: (g) => { glow(g, 6, 6, 6, '#ffffff', 1); circle(g, 6, 6, 1.4, '#ffffff'); } },
  {
    key: 'fx_spark', w: 24, h: 24, draw: (g) => {
      glow(g, 12, 12, 10, '#ffffff', 0.7);
      poly(g, [[12, 1], [13.5, 10.5], [23, 12], [13.5, 13.5], [12, 23], [10.5, 13.5], [1, 12], [10.5, 10.5]], '#ffffff');
    },
  },
  { key: 'fx_leaf', w: 14, h: 10, draw: (g) => { ellipse(g, 7, 5, 6, 3, '#7fae58', '#4a7a3a', 0.6, 0.4); line(g, 2, 7, 12, 3, '#4a7a3a', 0.5); } },
  { key: 'fx_petal', w: 10, h: 8, draw: (g) => ellipse(g, 5, 4, 4, 2.4, '#f7c6d6', '#e090ac', 0.5, 0.6) },
  { key: 'fx_ash', w: 6, h: 6, draw: (g) => circle(g, 3, 3, 1.6, '#b8b0a8') },
  { key: 'fx_ember', w: 10, h: 10, draw: (g) => { glow(g, 5, 5, 5, '#ff9a3a', 1); circle(g, 5, 5, 1.4, '#fff0a0'); } },
  { key: 'fx_shadow', w: 64, h: 32, draw: (g) => { g.fillStyle = radial(g, 32, 16, 32, [[0, 'rgba(0,0,0,0.42)'], [0.6, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]); g.save(); g.scale(1, 0.5); g.beginPath(); g.arc(32, 32, 32, 0, Math.PI * 2); g.fill(); g.restore(); } },
  {
    key: 'fx_slash', w: 128, h: 128, draw: (g) => {
      // crescent opening to the right; centre of rotation at canvas centre
      g.beginPath();
      g.arc(64, 64, 58, -1.25, 1.25);
      g.arc(52, 64, 50, 1.15, -1.15, true);
      g.closePath();
      g.fillStyle = linear(g, 64, 0, 124, 0, [[0, 'rgba(255,255,255,0)'], [0.6, 'rgba(255,255,255,0.65)'], [1, 'rgba(255,255,255,1)']]);
      g.fill();
    },
  },
  {
    key: 'fx_slashWide', w: 160, h: 160, draw: (g) => {
      g.beginPath();
      g.arc(80, 80, 76, -1.7, 1.7);
      g.arc(64, 80, 66, 1.55, -1.55, true);
      g.closePath();
      g.fillStyle = linear(g, 70, 0, 156, 0, [[0, 'rgba(255,255,255,0)'], [0.55, 'rgba(255,255,255,0.6)'], [1, 'rgba(255,255,255,1)']]);
      g.fill();
    },
  },
  {
    key: 'fx_claw', w: 96, h: 96, draw: (g) => {
      for (let i = -1; i <= 1; i++) {
        g.strokeStyle = 'rgba(255,255,255,0.95)';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(30, 20 + i * 16);
        g.quadraticCurveTo(62, 44 + i * 14, 80, 76 + i * 8);
        g.stroke();
      }
    },
  },
  {
    key: 'fx_ring', w: 128, h: 128, draw: (g) => {
      g.strokeStyle = 'rgba(255,255,255,0.95)';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(64, 64, 58, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.35)';
      g.lineWidth = 10;
      g.beginPath();
      g.arc(64, 64, 52, 0, Math.PI * 2);
      g.stroke();
    },
  },
  {
    key: 'fx_formation', w: 256, h: 256, draw: (g) => {
      const c = 128;
      g.strokeStyle = 'rgba(255,255,255,0.95)';
      g.lineWidth = 2.4;
      for (const r of [122, 110, 70, 30]) {
        g.beginPath();
        g.arc(c, c, r, 0, Math.PI * 2);
        g.stroke();
      }
      // trigrams
      const tri = ['111', '011', '101', '001', '110', '010', '100', '000'];
      g.fillStyle = 'rgba(255,255,255,0.95)';
      tri.forEach((bits, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        g.save();
        g.translate(c + Math.cos(a) * 90, c + Math.sin(a) * 90);
        g.rotate(a + Math.PI / 2);
        for (let k = 0; k < 3; k++) {
          const y = -7 + k * 7;
          if (bits[k] === '1') g.fillRect(-11, y, 22, 4);
          else {
            g.fillStyle = 'rgba(255,255,255,0.95)';
            g.fillRect(-11, y, 9, 4);
            g.fillRect(2, y, 9, 4);
          }
          g.fillStyle = 'rgba(255,255,255,0.95)';
        }
        g.restore();
      });
      // rune ticks
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        line(g, c + Math.cos(a) * 112, c + Math.sin(a) * 112, c + Math.cos(a) * (i % 2 ? 118 : 121), c + Math.sin(a) * (i % 2 ? 118 : 121), 'rgba(255,255,255,0.9)', 1.6);
      }
      // star
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        const a = (i * 3 / 8) * Math.PI * 2 - Math.PI / 2;
        const x = c + Math.cos(a) * 68;
        const y = c + Math.sin(a) * 68;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.lineWidth = 1.6;
      g.stroke();
      glow(g, c, c, 40, '#ffffff', 0.35);
    },
  },
  {
    key: 'fx_crescent', w: 96, h: 72, draw: (g) => {
      glow(g, 56, 36, 34, '#ffffff', 0.35);
      g.beginPath();
      g.arc(36, 36, 34, -1.2, 1.2);
      g.arc(24, 36, 30, 1.05, -1.05, true);
      g.closePath();
      g.fillStyle = linear(g, 30, 0, 72, 0, [[0, 'rgba(255,255,255,0.2)'], [1, 'rgba(255,255,255,1)']]);
      g.fill();
    },
  },
  { key: 'fx_bolt', w: 40, h: 40, draw: (g) => { glow(g, 20, 20, 20, '#ffffff', 0.8); circle(g, 20, 20, 5, '#ffffff'); } },
  {
    key: 'fx_fireball', w: 56, h: 56, draw: (g) => {
      glow(g, 28, 28, 28, '#ff7a2a', 0.8);
      circle(g, 28, 28, 10, radial(g, 26, 26, 12, [[0, '#fffbe0'], [0.5, '#ffb040'], [1, '#e0401a']]));
    },
  },
  {
    key: 'fx_darkFire', w: 48, h: 48, draw: (g) => {
      glow(g, 24, 24, 24, '#9a3aff', 0.8);
      circle(g, 24, 24, 8, radial(g, 22, 22, 10, [[0, '#f0d0ff'], [0.5, '#a050ff'], [1, '#4a1a8a']]));
    },
  },
  {
    key: 'fx_iceShard', w: 48, h: 20, draw: (g) => {
      glow(g, 30, 10, 14, '#bfeaff', 0.6);
      poly(g, [[4, 10], [16, 5], [44, 10], [16, 15]], linear(g, 0, 5, 0, 15, [[0, '#ffffff'], [1, '#7fd6f0']]), '#3a8aaa', 0.8);
    },
  },
  {
    key: 'fx_arrow', w: 44, h: 12, draw: (g) => {
      line(g, 4, 6, 36, 6, '#8a6a44', 1.6);
      poly(g, [[36, 3], [43, 6], [36, 9]], '#c8d0d8');
      poly(g, [[4, 6], [0, 2], [8, 6], [0, 10]], '#e8e0d0');
    },
  },
  { key: 'fx_venom', w: 28, h: 28, draw: (g) => { glow(g, 14, 14, 14, '#9fe05a', 0.7); circle(g, 14, 14, 5, radial(g, 13, 13, 6, [[0, '#e8ffb0'], [1, '#5a9a2a']])); } },
  {
    key: 'fx_windBlade', w: 52, h: 36, draw: (g) => {
      g.beginPath();
      g.arc(20, 18, 18, -1.1, 1.1);
      g.arc(13, 18, 15, 0.95, -0.95, true);
      g.closePath();
      g.fillStyle = linear(g, 16, 0, 40, 0, [[0, 'rgba(255,255,255,0.1)'], [1, 'rgba(255,255,255,1)']]);
      g.fill();
    },
  },
  {
    key: 'fx_rope', w: 52, h: 16, draw: (g) => {
      glow(g, 40, 8, 10, '#ffe08a', 0.6);
      for (let i = 0; i < 10; i++) ellipse(g, 6 + i * 4.2, 8 + (i % 2 ? 1 : -1), 3, 2.2, i % 2 ? '#d9b45a' : '#b8903a');
    },
  },
  {
    key: 'fx_flyingSword', w: 60, h: 16, draw: (g) => {
      glow(g, 34, 8, 14, '#9fd7ff', 0.6);
      poly(g, [[14, 6.5], [50, 7], [58, 8], [50, 9], [14, 9.5]], linear(g, 0, 6, 0, 10, [[0, '#ffffff'], [1, '#8aaac8']]));
      poly(g, [[12, 3], [14, 3], [14, 13], [12, 13]], '#c9a45c');
      line(g, 2, 8, 12, 8, '#3a3040', 2.4);
    },
  },
  {
    key: 'fx_bloodSpear', w: 72, h: 16, draw: (g) => {
      glow(g, 50, 8, 16, '#ff2a3a', 0.7);
      poly(g, [[2, 7], [56, 6], [70, 8], [56, 10], [2, 9]], linear(g, 0, 6, 0, 10, [[0, '#ff9aa8'], [1, '#8a0a1a']]));
    },
  },
  {
    key: 'fx_cloud', w: 180, h: 90, draw: (g) => {
      for (const [x, y, r] of [[60, 52, 34], [96, 44, 40], [130, 54, 30], [80, 62, 30], [112, 64, 28]] as const) {
        g.fillStyle = radial(g, x, y, r, [[0, 'rgba(255,255,255,0.95)'], [0.6, 'rgba(240,246,252,0.7)'], [1, 'rgba(230,238,246,0)']]);
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
    },
  },
  {
    key: 'fx_barrier', w: 120, h: 110, draw: (g) => {
      g.fillStyle = linear(g, 0, 0, 0, 110, [[0, 'rgba(255,255,255,0)'], [0.3, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0.6)']]);
      g.fillRect(8, 0, 104, 110);
      g.strokeStyle = 'rgba(255,255,255,0.95)';
      g.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) {
        const x = 20 + i * 20;
        g.beginPath();
        g.moveTo(x, 100);
        g.lineTo(x, 20);
        g.stroke();
        g.font = `14px ${CJK}`;
        g.fillStyle = 'rgba(255,255,255,0.95)';
        g.textAlign = 'center';
        g.fillText(['封', '禁', '鎮', '天', '門'][i]!, x, 60 + (i % 2) * 18);
      }
    },
  },
  {
    key: 'fx_tornado', w: 72, h: 110, draw: (g) => {
      for (let i = 0; i < 9; i++) {
        const y = 100 - i * 11;
        const r = 8 + i * 3.4;
        ellipse(g, 36 + Math.sin(i) * 3, y, r, r * 0.3, undefined, `rgba(210,200,230,${0.85 - i * 0.05})`, 2.2);
      }
    },
  },
  {
    key: 'fx_beam', w: 48, h: 256, draw: (g) => {
      g.fillStyle = linear(g, 0, 0, 48, 0, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.95)'], [1, 'rgba(255,255,255,0)']]);
      g.fillRect(0, 0, 48, 256);
      g.globalCompositeOperation = 'destination-in';
      g.fillStyle = linear(g, 0, 0, 0, 256, [[0, 'rgba(0,0,0,0)'], [0.25, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,1)']]);
      g.fillRect(0, 0, 48, 256);
      g.globalCompositeOperation = 'source-over';
    },
  },
  {
    key: 'fx_vines', w: 48, h: 56, draw: (g) => {
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = i % 2 ? '#4f8a3a' : '#6fbf5a';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(14 + i * 5, 54);
        g.bezierCurveTo(6 + i * 6, 40, 30 + i * 2, 24, 18 + i * 4, 6 + i * 3);
        g.stroke();
      }
    },
  },
  { key: 'fx_rock', w: 24, h: 20, draw: (g) => poly(g, [[2, 14], [6, 4], [16, 2], [22, 10], [16, 18], [6, 18]], linear(g, 0, 0, 24, 20, [[0, '#a8a29a'], [1, '#55524c']])) },
  {
    key: 'fx_markerAvail', w: 28, h: 40, draw: (g) => {
      glow(g, 14, 18, 14, '#ffd86a', 0.6);
      poly(g, [[10, 4], [18, 4], [16, 24], [12, 24]], linear(g, 0, 4, 0, 24, [[0, '#fff3c0'], [1, '#e0a83a']]), '#6a4a10', 1);
      circle(g, 14, 31, 3.6, '#ffd86a', '#6a4a10', 1);
    },
  },
  {
    key: 'fx_markerTurnin', w: 28, h: 40, draw: (g) => {
      glow(g, 14, 18, 14, '#ffd86a', 0.6);
      g.strokeStyle = '#6a4a10';
      g.lineWidth = 7;
      g.beginPath();
      g.arc(14, 13, 7, Math.PI * 1.1, Math.PI * 0.35);
      g.lineTo(14, 24);
      g.stroke();
      g.strokeStyle = '#ffd86a';
      g.lineWidth = 4.4;
      g.stroke();
      circle(g, 14, 32, 3.4, '#ffd86a', '#6a4a10', 1);
    },
  },
  {
    key: 'fx_markerSide', w: 28, h: 40, draw: (g) => {
      glow(g, 14, 18, 12, '#9fd7ff', 0.5);
      poly(g, [[10, 4], [18, 4], [16, 24], [12, 24]], linear(g, 0, 4, 0, 24, [[0, '#e8f6ff'], [1, '#6fb6ff']]), '#1a3a5a', 1);
      circle(g, 14, 31, 3.6, '#9fd7ff', '#1a3a5a', 1);
    },
  },
];

export function drawFxTexture(t: FxTexture): HTMLCanvasElement {
  const { c, g } = makeCanvas(t.w, t.h);
  t.draw(g, t.w, t.h);
  return c;
}

export { alpha };
