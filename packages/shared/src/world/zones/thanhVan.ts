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
    // Quần thể tông môn gồm nhiều sân nổi nối bằng hành lang đá. Hình khối này
    // tách rõ chín phân khu như bản thiết kế thay vì một đảo tròn đồng nhất.
    b.disc(28, 33, 15, G.grass, 1.2); // quảng trường và trục chính
    b.disc(28, 22, 9, G.grass, 1); // Thanh Vân Điện
    b.disc(15.5, 23.5, 7.5, G.grass, 0.8); // Luyện Võ Trường
    b.disc(14.5, 33, 6, G.grass, 0.8); // Tháp Tàng Thư
    b.disc(12, 41, 7, G.grass, 0.8); // Khảo Hạch Đài
    b.disc(43, 17, 7, G.grass, 0.8); // Linh Mạch Tuyền
    b.disc(42, 32, 7, G.grass, 0.8); // Dược Các
    b.disc(41, 44, 9, G.grass, 1); // Khu Nội Viện
    b.disc(28, 52, 8.5, G.grass, 0.8); // Sơn môn
    b.patches(G.rock, 4, 0.68, undefined, { over: [G.grass] });
    b.patches(G.grassFlower, 4, 0.72, undefined, { over: [G.grass] });
    b.patches(G.moss, 5, 0.7, undefined, { over: [G.grass] });

    // Thiên thê và đại trục từ sơn môn lên chính điện.
    b.line([[28, 60], [28, 46], [28, 42]], 3.4, G.plaza);
    b.rect(21, 31, 35, 42, G.plaza);
    b.disc(28, 36.5, 6.2, G.plaza, 0.2);
    b.line([[28, 31], [28, 27]], 3.4, G.plaza);
    b.rect(23, 26, 33, 31, G.plaza);

    // Các đường nhánh đều xuất phát từ quảng trường, giúp đọc map ngay cả khi
    // không nhìn minimap và tạo đường dẫn nhiệm vụ rõ ràng.
    b.line([[22, 33], [18, 33], [15, 32]], 2.2, G.path);
    b.line([[22, 31], [19, 27], [17, 25]], 2, G.path);
    b.line([[22, 39], [17, 40], [12, 41]], 2.2, G.path);
    b.line([[34, 31], [38, 26], [41, 21]], 2, G.path);
    b.line([[35, 34], [39, 33], [42, 32]], 2.2, G.path);
    b.line([[34, 41], [38, 44], [43, 44]], 2.2, G.path);

    // Sân chức năng.
    b.disc(12, 41, 4.8, G.plaza, 0.12);
    b.rect(11, 19, 21, 28, G.dirt);
    b.disc(43.5, 16, 3.4, G.shallow, 0.2);
    b.disc(43.5, 16, 2.15, G.water, 0.1);
    b.reserveGround([G.plaza, G.path, G.dirt]);

    // Giữ sạch NPC, mục tiêu nhiệm vụ, điểm hồi sinh và hai đấu trường. Điều này
    // cũng sửa trường hợp Trần chấp sự bị decoration ngẫu nhiên chặn đường dẫn.
    for (const [x, y] of [
      [28, 56.5], [28, 40.5], [12, 41], [40.5, 22], [28, 28.2], [38.5, 44],
      [30.2, 34.2], [15.6, 39.4], [18.6, 34.6], [25.2, 43.6], [38.6, 35],
      [38.2, 42.8], [33.4, 43.4], [17.4, 43.8], [30.4, 51.2],
      [42.4, 47.6], [12.4, 35.2], [19.4, 21],
    ] as const) b.reserve(x - 1.25, y - 1.25, x + 1.25, y + 1.25);
    b.reserve(7, 36, 17.5, 46); // toàn bộ Khảo Hạch Đài cho story/boss
    b.reserve(12, 20, 20, 27); // vùng xuất hiện mộc nhân

    // Kiến trúc: mỗi landmark có một silhouette riêng để nhận biết từ xa.
    b.prop('hall', 28, 24);
    b.prop('pagoda', 15, 32);
    b.prop('houseTile', 41.5, 31.5);
    b.prop('houseTile', 40, 46.5);
    b.prop('houseTile', 45, 42);
    b.prop('pavilion', 39.5, 19);
    b.prop('swordStatue', 28, 36.5);
    b.prop('incense', 25, 39.5);
    b.prop('incense', 31, 39.5);
    b.prop('stall', 36.6, 36.8);
    b.prop('rockBig', 47, 18.8);
    b.gate('gate', 28, 50);
    b.gate('gate', 28, 29.2);
    b.gate('gate', 36.5, 43.5, true);

    // Luyện võ trường có hàng rào và một lối vào hướng về quảng trường.
    b.wall('fence', 'fenceY', 10, 18, 21, 18);
    b.wall('fence', 'fenceY', 10, 28, 21, 28, (x) => x === 16 || x === 17);
    b.wall('fence', 'fenceY', 10, 19, 10, 27);
    b.wall('fence', 'fenceY', 21, 19, 21, 27, (_x, y) => y === 24 || y === 25);

    for (const [x, y] of [
      [25.2, 45.5], [30.8, 45.5], [25.2, 27.8], [30.8, 27.8],
      [20.4, 31.4], [35.6, 31.4], [20.4, 40.8], [35.6, 40.8],
    ] as const) b.prop('lantern', x, y);
    for (const [x, y] of [
      [8.5, 37.5], [15.5, 37.5], [8.5, 44.5], [15.5, 44.5],
      [24.5, 48], [31.5, 48], [12, 18.5], [19.5, 18.5],
    ] as const) b.prop('banner', x, y);

    b.scatter(['maple', 'maple', 'pine'], 38, [5, 8, 51, 55], { spacing: 2.5, onlyOn: [G.grass, G.grassFlower, G.moss, G.rock] });
    b.scatter(['peach'], 12, [35, 9, 51, 26], { spacing: 2.4, onlyOn: [G.grass, G.grassFlower] });
    b.scatter(['bush', 'flowers', 'tallGrass', 'rock'], 58, [4, 6, 52, 57], { spacing: 1, onlyOn: [G.grass, G.grassFlower, G.moss, G.rock] });
    b.scatter(['lotus'], 7, [40, 13, 47, 19], { onlyOn: [G.shallow], spacing: 1 });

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
