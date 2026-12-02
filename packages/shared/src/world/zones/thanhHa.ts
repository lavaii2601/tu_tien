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

    // Dòng Thanh Hà ôm lấy sườn bắc của làng. Khúc quanh và bãi cạn tạo cảm giác
    // một làng ven sông thực sự thay vì một dải nước thẳng cắt ngang bản đồ.
    b.river([[-1, 11.5], [7, 12.5], [15, 14.8], [22, 16.2], [27, 16.5], [35, 15.6], [44, 17.1], [53, 18.5]], 3.4, G.water, G.shallow);
    b.disc(6.5, 14.8, 2.7, G.shallow, 0.55);
    b.disc(45.8, 19.2, 2.8, G.shallow, 0.45);

    // Ba thửa ruộng nhỏ theo sườn đông: dễ đọc hơn một mảng ruộng lớn và bám sát nhịp bố cục
    // của làng ven sông trong ảnh gợi ý. Các lối bờ ruộng đều quay về đường chính.
    const farmPlots = [
      [35, 22, 48, 29],
      [37, 39, 48, 43],
      [36, 44, 48, 49],
    ] as const;
    for (const [x0, y0, x1, y1] of farmPlots) {
      b.rect(x0, y0, x1, y1, G.farm);
      b.line([[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]], 0.5, G.dirt);
    }

    // Rừng trúc phía tây & đất miếu cổ
    b.patches(G.forest, 3, 0.45, [2, 19, 13, 33]);
    b.disc(8, 45, 6, G.grassDark, 1.5);
    b.patches(G.moss, 3, 0.55, [2, 39, 14, 50]);

    // Sân đất trước từng cụm nhà giúp công trình không bị "thả" trực tiếp lên thảm cỏ.
    for (const [x, y, r] of [
      [18, 23.5, 3.1], [15, 29.5, 2.6], [12.8, 34, 2.8], [20, 43, 2.7],
      [31.5, 24.5, 3], [33, 36.5, 3.1], [31.5, 44.5, 2.8],
    ] as const) b.disc(x, y, r, G.dirt, 0.22);

    // Đường làng: một trục bắc–nam mạnh, các nhánh ngắn dẫn thẳng tới nhà, ruộng và miếu.
    b.line([[26, 0], [26, 14]], 2.2, G.dirt, 0.3);
    b.line([[26, 20], [25.5, 27], [25, 32]], 2.2, G.dirt, 0.3);
    b.line([[25, 35], [25, 42], [26, 52]], 2.2, G.dirt, 0.3);
    b.line([[29, 32], [37, 32], [45, 32], [52, 32]], 2.2, G.dirt, 0.3);
    b.line([[22, 32], [16, 34], [12, 38], [11, 44]], 1.7, G.dirt, 0.2);
    b.line([[23, 29], [20.5, 25]], 1.5, G.dirt, 0.1);
    b.line([[31, 29], [34, 26]], 1.35, G.dirt, 0.1);
    b.line([[31, 36], [34, 38], [36, 42]], 1.35, G.dirt, 0.1);
    b.line([[25.5, 24.5], [21, 23.5], [18, 23.5]], 1.25, G.dirt, 0.12);
    b.line([[24, 35], [20, 39], [20, 43]], 1.2, G.dirt, 0.1);
    b.line([[34, 32], [38, 28], [41, 27]], 1.15, G.dirt, 0.1);
    b.line([[34, 37], [37, 41], [41, 41]], 1.1, G.dirt, 0.08);
    b.line([[33, 44], [38, 46], [41, 46]], 1.1, G.dirt, 0.08);
    b.disc(25, 32, 5, G.path, 0.45);
    b.disc(25, 32, 3.25, G.plaza, 0.12);

    // Cầu gỗ
    b.rect(25, 13, 27, 21, G.wood);
    for (let y = 14; y <= 19; y++) {
      b.prop('fenceY', 24.5, y + 0.5);
      b.prop('fenceY', 27.5, y + 0.5);
    }
    b.reserveGround([G.dirt, G.path, G.plaza, G.wood]);
    b.reserve(20, 27, 32, 37);
    // Giữ sạch mọi vị trí NPC/quest cố định; các mảng trang trí sinh ngẫu nhiên không được
    // che khuất hội thoại hoặc điểm dẫn đường của save/quest cũ.
    for (const [x, y] of [
      [21.8, 32.2], [30.6, 27.2], [30.4, 37.4], [23.4, 38.2],
      [27.4, 34.6], [27.6, 30.2], [33, 39.6], [16.6, 28.6],
      [15.2, 34.8], [16.4, 36.6], [12.6, 42.6], [7, 27],
    ] as const) b.reserve(x - 1.2, y - 1.2, x + 1.2, y + 1.2);

    // Nhà cửa
    b.prop('house', 18, 22.5); // nhà của nhân vật chính
    b.prop('houseTile', 18.5, 30); // nhà trưởng thôn
    b.prop('house', 31.5, 24); // nhà Dược Bà
    b.prop('house', 33, 36); // lò rèn
    b.prop('anvil', 30.6, 35.2);
    b.prop('stall', 21.5, 37);
    b.prop('house', 12.5, 32.5); // nhà góa phụ Liễu
    b.prop('house', 15, 26.2);
    b.prop('houseTile', 31.5, 44.5);
    b.prop('house', 20, 44);
    b.prop('banyan', 22, 27); // cây đa đầu làng, án ngữ góc tây bắc quảng trường
    b.prop('well', 28.5, 33.5);
    for (const [x, y] of [[23, 28.4], [29.6, 28.6], [21.8, 31.7], [30.8, 31.7], [22.6, 34.2], [30.2, 34.4]] as const) b.prop('lanternPole', x, y);
    b.prop('haystack', 33.5, 26.6);
    b.prop('haystack', 48.4, 38.7);
    b.prop('haystack', 49.2, 40.1);
    b.prop('cart', 35.5, 33.6);
    b.prop('barrel', 29.8, 37.6);
    b.prop('crates', 20.2, 38.6);
    b.prop('signpost', 31, 29.6);
    // Hàng rào từng thửa có lối mở quay về đường làng; khoảng hở phía nam dùng cho xe kéo.
    for (const [x0, y0, x1, y1] of farmPlots) {
      const mid = Math.floor((x0 + x1) / 2);
      b.wall('fence', 'fenceY', x0 - 1, y0 - 1, x1, y0 - 1, (x) => x === mid || x === mid + 1);
      b.wall('fence', 'fenceY', x0 - 1, y1, x1, y1, (x) => x === x0 - 1 || x === x0);
      b.wall('fence', 'fenceY', x0 - 1, y0, x0 - 1, y1 - 1, (_x, y) => y === Math.floor((y0 + y1) / 2));
      b.wall('fence', 'fenceY', x1, y0, x1, y1 - 1);
    }

    // Miếu cổ Sơn Thần
    b.prop('shrine', 7, 45);
    b.prop('lantern', 10.6, 43);
    b.prop('lantern', 10.6, 47.6);
    b.prop('grave', 4.6, 40.2);
    b.prop('grave', 3.4, 41.2, { variant: 1 });

    // Cây cối
    b.scatter(['bamboo'], 46, [2, 19, 13, 33], { spacing: 1 });
    // Liễu lớn đặt có chủ ý ở các khúc sông; số cây rải ngẫu nhiên giảm để bờ sông thoáng và có nhịp.
    for (const [x, y, flip] of [[7.5, 10.2, false], [17, 12.4, true], [37.5, 12.5, false], [46, 14.6, true]] as const) {
      b.prop('willow', x, y, { flip, scale: 1.12 });
    }
    b.scatter(['willow'], 7, [0, 8, 52, 25], { onlyOn: [G.grass, G.grassDark, G.grassFlower], spacing: 3 });
    b.scatter(['peach'], 9, [12, 19, 40, 47], { onlyOn: [G.grass, G.grassFlower, G.grassDark], spacing: 3 });
    b.scatter(['pine', 'pine', 'maple'], 22, [2, 2, 22, 10], { spacing: 2 });
    b.scatter(['pine', 'willow'], 14, [40, 42, 50, 50], { spacing: 2 });
    b.scatter(['pine', 'deadTree'], 8, [2, 38, 14, 50], { spacing: 2 });
    b.scatter(['bush', 'flowers', 'tallGrass'], 70, [2, 2, 50, 50], { spacing: 1, avoid: [G.farm, G.water, G.shallow] });
    b.scatter(['reeds', 'reeds', 'lotus'], 26, [0, 8, 52, 25], { onlyOn: [G.shallow], spacing: 1 });
    b.scatter(['rock'], 10, [2, 2, 50, 50], { spacing: 3 });
    // Ba cổng làng cho người chơi đọc hướng di chuyển ngay từ hình khối bản đồ.
    b.gate('gate', 26, 2.5);
    b.gate('gate', 49.2, 32, true);
    b.gate('gate', 26, 49.2);
    for (const [x, y] of [[23.8, 12.7], [28.2, 13.6], [23.8, 20.5], [28.2, 20.5]] as const) {
      b.prop('lanternPole', x, y);
    }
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
