import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import { GROUND as G, type ZoneDef } from '../types.js';

/** Thanh Hà Thôn — làng khởi đầu bên dòng Thanh Hà. */
export const thanhHa: ZoneDef = {
  id: 'thanhHa',
  name: 'Thanh Hà Thôn',
  subtitle: 'Phàm Giới · Làng ven sông',
  width: 52,
  height: 52,
  qiDensity: 0.8,
  safe: true,
  ambient: { particles: ['leaves', 'motes'], dayNight: true, bgColor: 0x1b261c },
  build: (b) => {
    b.fill(G.grass);
    b.patches(G.grassDark, 7, 0.6);
    b.patches(G.grassFlower, 4, 0.74, undefined, { over: [G.grass] });

    // Dòng Thanh Hà
    b.river([[-1, 11], [10, 13], [20, 16], [26, 17], [34, 16], [44, 18], [53, 21]], 2.6, G.water, G.shallow);

    // Ruộng lúa
    b.rect(34, 22, 46, 28, G.farm);
    b.rect(33, 41, 44, 49, G.farm);

    // Rừng trúc phía tây & đất miếu cổ
    b.patches(G.forest, 3, 0.45, [2, 19, 13, 33]);
    b.disc(8, 45, 6, G.grassDark, 1.5);
    b.patches(G.moss, 3, 0.55, [2, 39, 14, 50]);

    // Đường làng
    b.line([[26, 0], [26, 14]], 2.2, G.dirt, 0.3);
    b.line([[26, 20], [26, 29]], 2.2, G.dirt, 0.3);
    b.line([[26, 33], [25, 42], [26, 52]], 2.2, G.dirt, 0.3);
    b.line([[29, 31], [38, 31], [46, 32], [52, 32]], 2.2, G.dirt, 0.3);
    b.line([[23, 31], [16, 33], [12, 38], [11, 44]], 1.6, G.dirt, 0.2);
    b.line([[23, 29], [20.5, 25]], 1.4, G.dirt, 0.1);
    b.disc(26, 31, 4.2, G.path, 0.4);

    // Cầu gỗ
    b.rect(25, 13, 27, 21, G.wood);
    for (let y = 14; y <= 19; y++) {
      b.prop('fenceY', 24.5, y + 0.5);
      b.prop('fenceY', 27.5, y + 0.5);
    }
    b.reserveGround([G.dirt, G.path, G.wood]);
    b.reserve(22, 27, 31, 36);

    // Nhà cửa
    b.prop('house', 18, 22); // nhà của nhân vật chính
    b.prop('houseTile', 19, 30); // nhà trưởng thôn
    b.prop('house', 31, 24); // nhà Dược Bà
    b.prop('house', 33, 36); // lò rèn
    b.prop('anvil', 30.6, 35.2);
    b.prop('stall', 21.5, 37);
    b.prop('house', 12.5, 32.5); // nhà góa phụ Liễu
    b.prop('house', 15, 26.2);
    b.prop('houseTile', 36.5, 43);
    b.prop('house', 29.5, 44.5);
    b.prop('house', 20, 44);
    b.prop('banyan', 23, 26); // cây đa đầu làng
    b.prop('well', 28.5, 33.5);
    for (const [x, y] of [[23, 28.4], [29.6, 28.6], [22.6, 34.2], [30.2, 33.6]] as const) b.prop('lanternPole', x, y);
    b.prop('haystack', 33.5, 26.6);
    b.prop('haystack', 45, 39.5);
    b.prop('haystack', 46.5, 40.6);
    b.prop('cart', 35.5, 33.6);
    b.prop('barrel', 29.8, 37.6);
    b.prop('crates', 20.2, 38.6);
    b.prop('signpost', 31, 29.6);
    b.wall('fence', 'fenceY', 34, 21, 45, 21);
    b.wall('fence', 'fenceY', 33, 49, 43, 49);

    // Miếu cổ Sơn Thần
    b.prop('shrine', 7, 45);
    b.prop('lantern', 10.6, 43);
    b.prop('lantern', 10.6, 47.6);
    b.prop('grave', 4.6, 40.2);
    b.prop('grave', 3.4, 41.2, { variant: 1 });

    // Cây cối
    b.scatter(['bamboo'], 46, [2, 19, 13, 33], { spacing: 1 });
    b.scatter(['willow'], 14, [0, 8, 52, 25], { onlyOn: [G.grass, G.grassDark, G.grassFlower], spacing: 3 });
    b.scatter(['peach'], 9, [12, 19, 40, 47], { onlyOn: [G.grass, G.grassFlower, G.grassDark], spacing: 3 });
    b.scatter(['pine', 'pine', 'maple'], 22, [2, 2, 22, 10], { spacing: 2 });
    b.scatter(['pine', 'willow'], 14, [40, 42, 50, 50], { spacing: 2 });
    b.scatter(['pine', 'deadTree'], 8, [2, 38, 14, 50], { spacing: 2 });
    b.scatter(['bush', 'flowers', 'tallGrass'], 70, [2, 2, 50, 50], { spacing: 1, avoid: [G.farm, G.water, G.shallow] });
    b.scatter(['reeds', 'reeds', 'lotus'], 26, [0, 8, 52, 25], { onlyOn: [G.shallow], spacing: 1 });
    b.scatter(['rock'], 10, [2, 2, 50, 50], { spacing: 3 });
    b.border(2, ['pine', 'pine', 'willow', 'maple'], [[24, 0, 29, 3], [49, 30, 52, 35], [24, 49, 29, 52]], 0.6);

    // Điểm
    b.point('start', 20.5, 24.8);
    b.point('square', 26, 31);
    b.point('fromSect', 26, 3.2);
    b.point('fromEast', 48.5, 32);
    b.point('fromSouth', 26, 48.6);
    b.point('temple', 11.6, 44.6);

    // Cổng
    const leave = [C.flag('pro.done')];
    const locked = 'Thôn làng còn ngổn ngang — chưa phải lúc rời đi.';
    b.portal({ id: 'th_n', x: 24, y: 0, w: 5, h: 1.2, to: 'thanhVan', spawn: 'fromVillage', label: 'Thanh Vân Tông', when: leave, locked });
    b.portal({ id: 'th_e', x: 50.8, y: 30, w: 1.2, h: 5, to: 'hacPhong', spawn: 'fromVillage', label: 'Hắc Phong Sơn', when: leave, locked });
    b.portal({ id: 'th_s', x: 24, y: 50.8, w: 5, h: 1.2, to: 'vongNguyet', spawn: 'fromVillage', label: 'Vọng Nguyệt Thành', when: leave, locked });

    // Linh thảo rừng trúc
    const herbs: [number, number][] = [[5, 23.5], [8.5, 25.5], [4.5, 28.5], [10.5, 29.5], [7, 31.5], [11.5, 22.5]];
    herbs.forEach(([x, y], i) => b.interact({
      id: `th_herb${i + 1}`, kind: 'herb', x, y, label: 'Linh Thảo', visual: 'herbNode',
      item: { id: 'linhThao', qty: 1 }, respawn: 120, channel: 0.8,
    }));

    b.interact({
      id: 'th_altar', kind: 'altar', x: 10.4, y: 45.2, label: 'Thần án cổ', visual: 'altar',
      requires: [C.active('mq04')], failText: 'Thần án phủ đầy bụi, hương khói đã tắt từ lâu.', once: true,
      actions: [A.event('thienThuAwaken')],
    });
    b.interact({ id: 'th_board', kind: 'board', x: 24.2, y: 34.8, label: 'Bảng cáo thị', visual: 'signpost', dialogue: 'th_board' });
    b.interact({ id: 'th_grave', kind: 'object', x: 4.2, y: 42.6, label: 'Mộ phần song thân', visual: 'flowers', dialogue: 'th_grave' });
    b.interact({
      id: 'th_cat', kind: 'object', x: 4.6, y: 21.4, label: 'Tiếng kêu trong bụi trúc', visual: 'catSpot',
      when: [C.active('sq02'), C.noFlag('sq02.found')], dialogue: 'sq02_cat',
    });

    // Đêm yêu thú tập kích
    b.spawn({ id: 'pro_wolves', monster: 'daLang', x: 26, y: 31, r: 5, count: 5, respawn: 0, level: 0, when: [C.flag('pro.night'), C.noFlag('pro.awakened')] });
    b.spawn({ id: 'pro_wolves2', monster: 'daLang', x: 15, y: 36, r: 3, count: 2, respawn: 0, level: 0, when: [C.flag('pro.night'), C.noFlag('pro.awakened')] });
  },
};
