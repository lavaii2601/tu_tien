import { GROUND as G, type ZoneDef } from '../types.js';

export const TRIBULATION_RADIUS = 9.4;

/** Độ Kiếp Đài — đài đá trôi giữa tầng mây kiếp, nơi Thiên Kiếp giáng xuống. */
export const doKiep: ZoneDef = {
  id: 'doKiep',
  name: 'Độ Kiếp Đài',
  subtitle: 'Thiên Kiếp · Trúc Cơ Chi Kiếp',
  width: 26,
  height: 26,
  qiDensity: 0,
  safe: false,
  ambient: { particles: ['ash', 'motes'], dayNight: false, darkness: 0.22, tint: 0xc6b7ef, bgColor: 0x0e0c23 },
  build: (b) => {
    b.fill(G.abyss);
    b.disc(13, 13, TRIBULATION_RADIUS, G.ancient);
    b.disc(13, 13, 3.2, G.plaza);
    b.prop('ruinPillar', 6.7, 17.7, { scale: 0.9 });
    b.prop('ruinPillar', 7.5, 7.5);
    b.prop('ruinPillar', 17.7, 6.7, { scale: 0.9 });
    b.point('center', 13, 13);
    b.point('entry', 18, 18);
  },
};
