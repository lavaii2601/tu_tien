import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import { GROUND as G, type ZoneDef } from '../types.js';

/** Thanh Vân Kiếm Tông — tông môn trên đỉnh núi giữa biển mây. */
export const thanhVan: ZoneDef = {
  id: 'thanhVan',
  name: 'Thanh Vân Tông',
  subtitle: 'Chính Đạo · Thanh Vân Kiếm Tông',
  width: 56,
  height: 60,
  qiDensity: 1.3,
  safe: true,
  ambient: { particles: ['qi', 'petals'], dayNight: true, bgColor: 0x8ea3b6 },
  build: (b) => {
    b.fill(G.cloud);
    b.disc(28, 30, 21, G.grass, 2.5);
    b.disc(40, 44, 7.5, G.grass, 1.5);
    b.disc(28, 50, 5.5, G.grass, 1);
    b.disc(13, 41, 6, G.grass, 1);
    b.patches(G.rock, 4, 0.68, undefined, { over: [G.grass] });
    b.patches(G.grassFlower, 4, 0.72, undefined, { over: [G.grass] });
    b.patches(G.moss, 5, 0.7, undefined, { over: [G.grass] });

    // Thiên thê — bậc đá trên biển mây
    b.line([[28, 60], [28, 46]], 3, G.plaza);
    // Quảng trường
    b.rect(21, 31, 35, 42, G.plaza);
    b.line([[28, 31], [28, 26.6]], 3, G.plaza);
    b.line([[28, 42], [28, 48]], 3, G.plaza);
    b.line([[21, 35], [18, 33.5]], 2, G.path);
    b.line([[35, 35], [38, 34]], 2, G.path);
    b.line([[33, 41], [39, 44.5]], 2, G.path);
    b.line([[22, 40], [16, 41]], 2, G.path);
    b.line([[33, 32], [39, 22.5]], 1.6, G.path);
    b.line([[22, 33], [17, 25]], 1.6, G.path);
    // Khảo hạch đài
    b.disc(12, 41, 4.4, G.plaza);
    // Luyện võ trường
    b.rect(12, 20, 20, 27, G.dirt);
    // Linh Mạch Tuyền
    b.disc(43.5, 16, 3.2, G.shallow);
    b.disc(43.5, 16, 2.1, G.water);
    b.reserveGround([G.plaza, G.path, G.dirt]);

    // Kiến trúc
    b.prop('hall', 28, 24);
    b.prop('pagoda', 15, 32);
    b.prop('houseTile', 41, 32);
    b.prop('houseTile', 23, 45.5);
    b.prop('houseTile', 40, 46.5);
    b.prop('houseTile', 44.5, 41.5);
    b.prop('pavilion', 39, 19);
    b.prop('swordStatue', 28, 36.5);
    b.prop('incense', 25, 39.5);
    b.prop('incense', 31, 39.5);
    b.gate('gate', 28, 49.5);
    for (const [x, y] of [[25.4, 44.5], [30.6, 44.5], [25.4, 28], [30.6, 28], [20.6, 31.4], [35.4, 31.4]] as const) b.prop('lantern', x, y);
    for (const [x, y] of [[8.6, 37.6], [15.4, 37.6], [8.6, 44.4], [15.4, 44.4]] as const) b.prop('banner', x, y);
    b.prop('rockBig', 46.6, 18.6);
    b.prop('stall', 36.6, 36.8);

    b.scatter(['maple', 'maple', 'pine'], 34, [6, 8, 50, 52], { spacing: 2.5, onlyOn: [G.grass, G.grassFlower, G.moss, G.rock] });
    b.scatter(['peach'], 8, [36, 10, 50, 24], { spacing: 2.5, onlyOn: [G.grass, G.grassFlower] });
    b.scatter(['bush', 'flowers', 'tallGrass', 'rock'], 46, [4, 6, 52, 54], { spacing: 1, onlyOn: [G.grass, G.grassFlower, G.moss, G.rock] });
    b.scatter(['lotus'], 5, [40, 13, 47, 19], { onlyOn: [G.shallow], spacing: 1 });

    b.point('fromVillage', 28, 56.5);
    b.point('plaza', 28, 40.5);
    b.point('trial', 12, 41);
    b.point('lingMach', 40.5, 22);
    b.point('hall', 28, 28.2);
    b.point('dorm', 38.5, 44);

    b.portal({ id: 'tv_s', x: 26, y: 58.8, w: 4, h: 1.2, to: 'thanhHa', spawn: 'fromSect', label: 'Thanh Hà Thôn' });

    b.qi({ x: 40.5, y: 21.6, r: 2.6, mul: 2.5, label: 'Linh Mạch Tuyền' });
    b.qi({ x: 28, y: 28.6, r: 2.4, mul: 1.5, label: 'Thanh Vân Điện' });

    b.spawn({ id: 'tv_dummies', monster: 'moNhan', x: 16, y: 23.5, r: 2.5, count: 4, respawn: 4 });

    b.interact({
      id: 'tv_hanPhongChest', kind: 'chest', x: 42.4, y: 47.6, label: 'Rương đồ của Hàn Phong', visual: 'chest',
      when: [C.active('mq08')], once: true,
      actions: [A.item('thuHanPhong'), A.flag('mq08.letter'), A.say('Trong rương có một lá thư viết dở…', 'quest')],
    });
    b.interact({
      id: 'tv_page', kind: 'object', x: 12.4, y: 35.2, label: 'Kệ sách bỏ hoang', visual: 'crate',
      when: [C.active('sq13')], once: true,
      actions: [A.item('tanQuyen'), A.say('Một trang sách cổ kẹp giữa đống sách mục.', 'quest')],
    });
    b.interact({ id: 'tv_stele', kind: 'stele', x: 19.4, y: 21, label: 'Bia Tổ Huấn', visual: 'stele', dialogue: 'tv_stele', block: true });
  },
};
