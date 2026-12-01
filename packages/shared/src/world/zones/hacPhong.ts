import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import { GROUND as G, type ZoneDef } from '../types.js';

/** Hắc Phong Sơn — rừng núi u ám, yêu thú, sơn tặc và một cổ môn bị phong ấn. */
export const hacPhong: ZoneDef = {
  id: 'hacPhong',
  name: 'Hắc Phong Sơn',
  subtitle: 'Phàm Giới · Rừng yêu thú',
  width: 64,
  height: 64,
  qiDensity: 1,
  safe: false,
  ambient: { particles: ['ash', 'mist'], dayNight: true, tint: 0xcfc6dc, bgColor: 0x121016, fog: 0.15 },
  build: (b) => {
    b.fill(G.grassDark);
    b.patches(G.forest, 6, 0.5);
    b.patches(G.darkSoil, 8, 0.62);
    b.patches(G.rock, 5, 0.7);
    b.patches(G.moss, 4, 0.72);

    // Hang sói (đấu trường Lang Vương)
    b.disc(20, 9, 6.5, G.dirt, 1);
    b.disc(20, 9, 3, G.darkSoil, 0.8);
    // Khoáng mạch
    b.rect(47, 5, 61, 19, G.rock);
    b.patches(G.darkSoil, 3, 0.6, [47, 5, 61, 19], { over: [G.rock] });
    // Đầm lầy
    b.disc(14, 54, 9, G.swamp, 2);
    b.disc(10, 56.5, 1.6, G.water, 0.4);
    b.disc(18.5, 51.5, 1.3, G.water, 0.3);
    b.disc(16, 59, 1.1, G.water, 0.3);
    // Bãi tha ma
    b.disc(36, 57, 4.2, G.dirt, 0.8);
    // Đồng hoa ong độc
    b.disc(11, 40, 4, G.grassFlower, 1.2);
    // Hắc Phong Trại
    b.rect(40, 38, 57, 55, G.dirt);
    b.patches(G.darkSoil, 3, 0.62, [41, 39, 56, 54]);
    // Cổ môn
    b.rect(55, 25, 62, 35, G.ancient);
    b.patches(G.moss, 2, 0.55, [55, 25, 62, 35], { over: [G.ancient] });

    // Đường mòn
    const trail = (pts: [number, number][], w = 2) => b.line(pts, w, G.dirt, 0.35);
    trail([[0, 32], [8, 31], [16, 33], [24, 32]]);
    trail([[24, 32], [22, 24], [20, 16], [20, 12]]);
    trail([[24, 32], [32, 28], [42, 24], [50, 18], [54, 13]]);
    trail([[24, 32], [30, 38], [36, 44], [41, 46]]);
    trail([[24, 32], [26, 42], [30, 52], [32, 64]]);
    trail([[42, 24], [50, 28], [58, 30]], 2.2);
    trail([[16, 33], [13.5, 29]], 1.4);
    trail([[30, 52], [34, 56]], 1.4);
    trail([[26, 42], [18, 47]], 1.4);
    b.reserveGround([G.dirt]);

    // Hắc Phong Trại — hàng rào và lều
    const gateGap = (x: number, y: number) => x === 40 && y >= 45 && y <= 47;
    b.wall('palisade', 'palisadeY', 40, 38, 56, 38);
    b.wall('palisade', 'palisadeY', 40, 54, 56, 54);
    b.wall('palisade', 'palisadeY', 40, 39, 40, 53, gateGap);
    b.wall('palisade', 'palisadeY', 56, 39, 56, 53);
    b.prop('tent', 44.5, 41.5);
    b.prop('tent', 44.5, 51);
    b.prop('tent', 52.5, 41.5, { flip: true });
    b.prop('watchtower', 42.5, 40.5);
    b.prop('watchtower', 53.8, 51.8);
    b.prop('campfire', 48, 46.5);
    b.prop('crates', 54.6, 44.6);
    b.prop('barrel', 53.6, 46.4);
    b.prop('barrel', 54.4, 47.4);
    for (const [x, y] of [[39.2, 44.2], [39.2, 48.8], [47, 39.4], [50, 52.8]] as const) b.prop('banner', x, y);
    b.reserve(41, 39, 56, 54);

    // Nhà thợ săn
    b.prop('house', 12, 26);
    b.prop('haystack', 9.6, 28.6);
    b.prop('signpost', 23.4, 34);

    // Trang trí theo khu
    b.scatter(['bones'], 10, [14, 3, 27, 15], { spacing: 1 });
    b.scatter(['rock', 'rockBig', 'boulder'], 10, [12, 1, 28, 17], { spacing: 2 });
    b.scatter(['stalagmite', 'rock', 'rockBig', 'crystal'], 22, [47, 5, 61, 19], { spacing: 1.5 });
    b.scatter(['reeds', 'reeds', 'mushroom'], 40, [5, 45, 24, 63], { onlyOn: [G.swamp], spacing: 1 });
    b.scatter(['lotus'], 6, [5, 45, 24, 63], { onlyOn: [G.water], spacing: 1 });
    b.scatter(['deadTree', 'willow'], 12, [5, 45, 24, 63], { onlyOn: [G.swamp, G.grassDark], spacing: 2.5 });
    b.scatter(['grave'], 9, [32, 53, 40, 61], { spacing: 1.5 });
    b.scatter(['ruinPillar', 'stele'], 3, [55, 25, 62, 35], { spacing: 3 });
    b.scatter(['ruinPillar'], 3, [32, 10, 39, 16], { spacing: 3 });
    b.scatter(['flowers'], 14, [7, 36, 15, 44], { spacing: 1 });
    b.scatter(['darkPine', 'darkPine', 'deadTree', 'pine'], 150, [2, 2, 62, 62], { spacing: 2, avoid: [G.swamp, G.rock] });
    b.scatter(['bush', 'tallGrass', 'mushroom', 'rock'], 90, [2, 2, 62, 62], { spacing: 1 });
    b.border(2, ['darkPine', 'darkPine', 'deadTree', 'rockBig'], [[0, 29, 3, 36], [29, 61, 36, 64]], 0.65);

    b.gate('arch', 59.2, 30, true);
    b.prop('brazier', 58, 27.4);
    b.prop('brazier', 58, 32.6);

    b.point('fromVillage', 2.6, 32);
    b.point('fromCity', 32.5, 61);
    b.point('fromSecret', 56.5, 30);
    b.point('cabin', 14.2, 28.8);
    b.point('den', 20, 13.5);
    b.point('camp', 37.5, 45.8);
    b.point('swamp', 21, 47.5);

    b.portal({ id: 'hp_w', x: 0, y: 29, w: 1.2, h: 6, to: 'thanhHa', spawn: 'fromEast', label: 'Thanh Hà Thôn' });
    b.portal({ id: 'hp_s', x: 29.5, y: 62.8, w: 6, h: 1.2, to: 'vongNguyet', spawn: 'fromEast', label: 'Vọng Nguyệt Thành' });
    b.portal({
      id: 'hp_secret', x: 60, y: 28.6, w: 1.6, h: 2.8, to: 'tangTien', spawn: 'entry', label: 'Táng Tiên Cốc',
      when: [C.flag('tt.open')], locked: 'Cổ môn bị phong ấn bởi trận văn cổ xưa. Linh khí bên trong dao động… như đang chờ.',
    });

    b.qi({ x: 55, y: 8, r: 2.2, mul: 1.8, label: 'Linh Khoáng Mạch' });

    // Quái vật
    b.spawn({ id: 'hp_wolves1', monster: 'daLang', x: 13, y: 19, r: 4, count: 4, respawn: 45 });
    b.spawn({ id: 'hp_wolves2', monster: 'hacPhongLang', x: 27, y: 15, r: 4, count: 3, respawn: 50 });
    b.spawn({ id: 'hp_wolves3', monster: 'daLang', x: 7, y: 25, r: 3, count: 3, respawn: 45 });
    b.spawn({ id: 'hp_wolves4', monster: 'hacPhongLang', x: 31, y: 21, r: 3, count: 2, respawn: 50 });
    b.spawn({ id: 'hp_boars', monster: 'thietBiTru', x: 36, y: 25, r: 4, count: 3, respawn: 50 });
    b.spawn({ id: 'hp_boars2', monster: 'thietBiTru', x: 30, y: 46.5, r: 3, count: 2, respawn: 50 });
    b.spawn({ id: 'hp_wasps', monster: 'docPhong', x: 11, y: 40, r: 3, count: 4, respawn: 40 });
    b.spawn({ id: 'hp_treants', monster: 'thuTinh', x: 44, y: 31, r: 3, count: 2, respawn: 70 });
    b.spawn({ id: 'hp_bats', monster: 'huyetBienBuc', x: 54, y: 11, r: 3, count: 4, respawn: 45 });
    b.spawn({ id: 'hp_tatu', monster: 'taTu', x: 36, y: 13, r: 3, count: 3, respawn: 60 });
    b.spawn({ id: 'hp_snakes', monster: 'thanhLanXa', x: 17, y: 49.5, r: 4, count: 4, respawn: 50 });
    b.spawn({ id: 'hp_snakes2', monster: 'thanhLanXa', x: 7, y: 59, r: 3, count: 2, respawn: 50 });
    b.spawn({ id: 'hp_ghosts', monster: 'amHon', x: 36, y: 57, r: 3, count: 3, respawn: 60, night: true });
    b.spawn({ id: 'hp_bandits0', monster: 'sonTac', x: 36.5, y: 43.5, r: 2.5, count: 2, respawn: 60, when: [C.noFlag('boss.traiChu')] });
    b.spawn({ id: 'hp_bandits1', monster: 'sonTac', x: 46, y: 44.5, r: 3, count: 3, respawn: 60, when: [C.noFlag('boss.traiChu')] });
    b.spawn({ id: 'hp_bandits2', monster: 'sonTac', x: 50, y: 50, r: 2.5, count: 2, respawn: 60, when: [C.noFlag('boss.traiChu')] });
    b.spawn({ id: 'hp_archer1', monster: 'sonTacCung', x: 43.8, y: 42.6, r: 0.8, count: 1, respawn: 70, when: [C.noFlag('boss.traiChu')] });
    b.spawn({ id: 'hp_archer2', monster: 'sonTacCung', x: 52, y: 49.8, r: 0.8, count: 1, respawn: 70, when: [C.noFlag('boss.traiChu')] });

    // Boss
    b.spawn({ id: 'hp_langVuong', monster: 'langVuong', x: 20, y: 8.5, r: 0, count: 1, respawn: 0, when: [C.noFlag('boss.langVuong')] });
    b.spawn({ id: 'hp_traiChu', monster: 'traiChu', x: 51, y: 46.5, r: 0, count: 1, respawn: 0, when: [C.noFlag('boss.traiChu'), C.active('mq10')] });
    b.spawn({ id: 'hp_mangVuong', monster: 'mangVuong', x: 13, y: 55.5, r: 0, count: 1, respawn: 0, when: [C.noFlag('boss.mangVuong')] });

    // Thu thập
    const herbs: [number, number][] = [[6, 34.5], [18.5, 37.5], [28.5, 35.5], [33.5, 31.5], [9.5, 15.5], [24.5, 22.5], [44.5, 21.5]];
    herbs.forEach(([x, y], i) => b.interact({ id: `hp_herb${i + 1}`, kind: 'herb', x, y, label: 'Linh Thảo', visual: 'herbNode', item: { id: 'linhThao', qty: 1 }, respawn: 120, channel: 0.8 }));
    const calm: [number, number][] = [[22.5, 46.5], [6.5, 47.5], [25.5, 56.5]];
    calm.forEach(([x, y], i) => b.interact({ id: `hp_ttt${i + 1}`, kind: 'herb', x, y, label: 'Thanh Tâm Thảo', visual: 'herbNode', item: { id: 'thanhTamThao', qty: 1 }, respawn: 150, channel: 1 }));
    const sam: [number, number][] = [[8.5, 50.5], [20.5, 58.5], [12.5, 60.6]];
    sam.forEach(([x, y], i) => b.interact({ id: `hp_sam${i + 1}`, kind: 'herb', x, y, label: 'Huyết Sâm', visual: 'herbNode', item: { id: 'huyetSam', qty: 1 }, respawn: 240, channel: 1.2 }));
    const ores: [number, number][] = [[49.5, 8.5], [52.5, 15.5], [57.5, 13.5], [59.5, 7.5], [50.5, 12.5]];
    ores.forEach(([x, y], i) => b.interact({ id: `hp_ore${i + 1}`, kind: 'ore', x, y, label: 'Thiết Khoáng', visual: 'oreNode', item: { id: 'thietQuang', qty: 1 }, respawn: 120, channel: 1.2 }));
    const dark: [number, number][] = [[56.5, 16.5], [60.2, 11.5]];
    dark.forEach(([x, y], i) => b.interact({ id: `hp_huyen${i + 1}`, kind: 'ore', x, y, label: 'Huyền Thiết', visual: 'oreNode', item: { id: 'huyenThiet', qty: 1 }, respawn: 180, channel: 1.5 }));

    b.interact({
      id: 'hp_ambush', kind: 'object', x: 21.2, y: 39.4, label: 'Xe hàng đổ nát', visual: 'cart',
      when: [C.active('mq09')], once: true,
      actions: [A.item('lenhBaiMau'), A.flag('mq09.token'), A.say('Giữa vũng máu khô có một lệnh bài Thanh Vân…', 'quest')],
    });
    const crates: [number, number][] = [[28.6, 44.4], [31.4, 49.2], [26.6, 50.6]];
    crates.forEach(([x, y], i) => b.interact({
      id: `hp_crate${i + 1}`, kind: 'crate', x, y, label: 'Hàng thương đội', visual: 'crate',
      when: [C.active('sq25')], once: true, item: { id: 'thuongHang', qty: 1 }, channel: 0.6,
    }));
    b.interact({
      id: 'hp_secretChest', kind: 'chest', x: 54.6, y: 39.6, label: 'Mật thất của Trại chủ', visual: 'chest',
      when: [C.flag('boss.traiChu')], once: true,
      actions: [A.item('bk_huyetSat'), A.stones(80), A.say('Dưới đáy rương là một cuốn bí tịch bọc da người…', 'dao')],
    });
    b.interact({
      id: 'hp_page', kind: 'object', x: 38.6, y: 59.4, label: 'Mộ không tên', visual: 'grave',
      when: [C.active('sq13')], once: true,
      actions: [A.item('tanQuyen'), A.say('Trong khe bia mộ kẹp một trang sách cổ.', 'quest')],
    });
    b.interact({ id: 'hp_archStele', kind: 'stele', x: 57.2, y: 33.4, label: 'Bia đá cổ', visual: 'stele', dialogue: 'hp_archStele', block: true });
  },
};
