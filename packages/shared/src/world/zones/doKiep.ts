import { GROUND as G, type ZoneDef } from '../types.js';

/** Độ Kiếp Đài — đài đá trôi giữa tầng mây kiếp, nơi Thiên Kiếp giáng xuống. */
export const doKiep: ZoneDef = {
  id: 'doKiep',
  name: 'Độ Kiếp Đài',
  subtitle: 'Thiên Kiếp · Trúc Cơ Chi Kiếp',
  width: 26,
  height: 26,
  qiDensity: 0,
  safe: false,
  ambient: { particles: ['ash', 'motes'], dayNight: false, darkness: 0.4, tint: 0xb0a8d0, bgColor: 0x0a0912 },
  build: (b) => {
    b.fill(G.abyss);
    b.disc(13, 13, 9.4, G.ancient, 0.3);
    b.disc(13, 13, 3.2, G.plaza);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.prop('ruinPillar', 13 + Math.cos(a) * 8.2, 13 + Math.sin(a) * 8.2);
    }
    b.point('center', 13, 13);
    b.point('entry', 13, 16.5);
  },
};
