import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import { GROUND as G, type ZoneDef } from '../types.js';

/** Vọng Nguyệt Thành — thành trì thương mại, chợ đen, đấu trường ngầm. */
export const vongNguyet: ZoneDef = {
  id: 'vongNguyet',
  name: 'Vọng Nguyệt Thành',
  subtitle: 'Phàm Giới · Thành trì thương mại',
  width: 56,
  height: 56,
  qiDensity: 0.9,
  safe: true,
  ambient: { particles: ['petals', 'motes'], dayNight: true, bgColor: 0x1c211e },
  build: (b) => {
    b.fill(G.grass);
    b.patches(G.grassDark, 6, 0.62);
    b.rect(4, 4, 52, 52, G.grass);
    b.patches(G.grassFlower, 4, 0.75, [5, 5, 51, 51]);

    // Kênh đào
    b.line([[4, 20], [52, 20]], 2, G.water);
    // Phố chính
    b.line([[28, 0], [28, 24]], 4, G.path);
    b.line([[4, 29], [56, 29]], 3, G.path);
    b.line([[40, 9], [41, 29]], 2, G.path);
    b.line([[14, 10], [14, 29]], 2, G.path);
    b.rect(21, 24, 36, 37, G.brick);
    // Cầu qua kênh
    b.rect(26, 19, 30, 22, G.wood);
    b.rect(40, 19, 42, 22, G.wood);
    b.rect(13, 19, 15, 22, G.wood);
    // Hẻm chợ đen & đấu trường
    b.rect(6, 39, 17, 50, G.darkSoil);
    b.line([[14, 30], [11, 39]], 1.6, G.dirt);
    b.rect(38, 40, 51, 51, G.sand);
    b.line([[34, 37], [37, 45]], 1.6, G.path);
    b.reserveGround([G.path, G.brick, G.wood, G.dirt]);

    // Tường thành
    const northGate = (x: number) => x >= 26 && x <= 29;
    const eastGate = (y: number) => y >= 27 && y <= 30;
    b.wall('cityWall', 'cityWallY', 4, 4, 51, 4, (x) => northGate(x));
    b.wall('cityWall', 'cityWallY', 4, 51, 51, 51);
    b.wall('cityWall', 'cityWallY', 4, 5, 4, 50);
    b.wall('cityWall', 'cityWallY', 51, 5, 51, 50, (_x, y) => eastGate(y));
    b.blockRect(0, 0, 56, 3);
    b.blockRect(0, 0, 3, 56);
    b.blockRect(0, 53, 56, 56);
    b.blockRect(53, 0, 56, 26);
    b.blockRect(53, 31, 56, 56);
    b.rect(26, 0, 30, 4, G.path);
    b.rect(52, 27, 56, 31, G.path);

    // Phố buôn
    b.prop('shop', 22, 9);
    b.prop('shop', 34, 9, { variant: 1 });
    b.prop('shop', 22, 15, { variant: 2 });
    b.prop('pagoda', 34, 15, { variant: 1 });
    b.prop('shop', 45, 9, { variant: 1 });
    b.prop('anvil', 31.2, 7.6);
    b.prop('houseTile', 9.5, 8.5);
    b.prop('houseTile', 9.5, 14.5);
    b.prop('houseTile', 47, 15);
    b.prop('houseTile', 9, 25);
    b.prop('houseTile', 47, 24.5);
    b.prop('houseTile', 15.5, 34);
    b.prop('houseTile', 20, 45);
    b.prop('houseTile', 30, 45);
    b.prop('inn', 41, 33);
    b.prop('tower', 28, 31);
    b.prop('stall', 23, 35);
    b.prop('stall', 33.5, 35.2);
    b.prop('stall', 23.4, 25.6);
    for (const [x, y] of [[25.4, 6], [30.6, 6], [25.4, 12.6], [30.6, 12.6], [21.4, 24.6], [35.6, 24.6], [21.4, 36.4], [35.6, 36.4]] as const) b.prop('lanternPole', x, y);
    b.prop('banner', 25.6, 4.8);
    b.prop('banner', 30.4, 4.8);
    // Chợ đen
    b.prop('stall', 8.5, 42, { variant: 1 });
    b.prop('stall', 13.5, 47, { variant: 1 });
    b.prop('crates', 15.6, 41.4);
    b.prop('barrel', 6.8, 47.6);
    b.prop('barrel', 7.6, 48.6);
    b.prop('lantern', 11, 39.6);
    // Đấu trường ngầm
    const arenaGap = (x: number, y: number) => x === 38 && y >= 44 && y <= 46;
    b.wall('fence', 'fenceY', 38, 40, 50, 40);
    b.wall('fence', 'fenceY', 38, 50, 50, 50);
    b.wall('fence', 'fenceY', 38, 41, 38, 49, arenaGap);
    b.wall('fence', 'fenceY', 50, 41, 50, 49);
    b.prop('banner', 37.4, 43.4);
    b.prop('banner', 37.4, 47.6);
    b.reserve(39, 41, 50, 50);

    b.scatter(['willow'], 12, [5, 16, 51, 24], { onlyOn: [G.grass, G.grassFlower, G.grassDark], spacing: 2.5 });
    b.scatter(['peach', 'maple'], 12, [5, 5, 51, 51], { onlyOn: [G.grass, G.grassFlower], spacing: 3 });
    b.scatter(['bush', 'flowers', 'tallGrass'], 40, [5, 5, 51, 51], { onlyOn: [G.grass, G.grassFlower, G.grassDark], spacing: 1 });
    b.scatter(['lotus'], 8, [5, 19, 51, 22], { onlyOn: [G.water], spacing: 2 });

    b.point('fromVillage', 28, 6.5);
    b.point('fromEast', 49.6, 29);
    b.point('plaza', 28, 36.5);
    b.point('arena', 44, 45);
    b.point('arenaEntry', 39.6, 45);

    b.portal({ id: 'vn_n', x: 26, y: 0, w: 4, h: 1.4, to: 'thanhHa', spawn: 'fromSouth', label: 'Thanh Hà Thôn' });
    b.portal({ id: 'vn_e', x: 54.6, y: 27, w: 1.4, h: 4, to: 'hacPhong', spawn: 'fromCity', label: 'Hắc Phong Sơn' });

    b.interact({
      id: 'vn_ledger', kind: 'object', x: 19.4, y: 17.2, label: 'Cửa sau Dược Phòng', visual: 'crate',
      when: [C.active('mq13'), C.flag('mq13.steal'), C.noFlag('mq13.got')],
      requires: [C.night()], failText: 'Ban ngày người qua lại tấp nập — phải đợi đêm xuống.', once: true,
      actions: [A.item('soSach'), A.dao('hacDao', 8), A.flag('mq13.got'), A.say('Ngươi lẻn vào lấy được cuốn sổ sách.', 'dao')],
    });
    b.interact({
      id: 'vn_page', kind: 'object', x: 8.2, y: 48.6, label: 'Thùng sách cũ', visual: 'crate',
      when: [C.active('sq13')], once: true,
      actions: [A.item('tanQuyen'), A.say('Trong thùng hàng cũ có một trang sách cổ.', 'quest')],
    });
    b.interact({ id: 'vn_board', kind: 'board', x: 31.4, y: 26.4, label: 'Bảng truy nã', visual: 'signpost', dialogue: 'vn_board' });
  },
};
