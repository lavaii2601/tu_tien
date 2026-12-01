import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import { GROUND as G, type ZoneDef } from '../types.js';

export const TANG_TIEN_CHAMBERS = [
  { name: 'Lối vào', y: 7.5, until: 14.5, color: 0xdfb97d, radius: 3.7 },
  { name: 'Khôi Lỗi Điện', y: 22.5, until: 31.5, color: 0xa8a7d4, radius: 2.6 },
  { name: 'Ngũ Hành Trận', y: 41, until: 50.5, color: 0xadacdf, radius: 3.4 },
  { name: 'Kiếm Trủng', y: 59, until: 67.6, color: 0xadb9d9, radius: 4.3 },
  { name: 'Huyết Trận', y: 76.5, until: 86.6, color: 0xed666b, radius: 5.3 },
  { name: 'Thiên Môn Điện', y: 96, until: 106, color: 0x73d9f8, radius: 5.3 },
] as const;

export function tangTienChamberAt(y: number) {
  return TANG_TIEN_CHAMBERS.find(room => y < room.until) ?? TANG_TIEN_CHAMBERS[5];
}

/** Táng Tiên Cốc — bí cảnh thượng cổ, nơi Thiên Môn từng mở. */
export const tangTien: ZoneDef = {
  id: 'tangTien',
  name: 'Táng Tiên Cốc',
  subtitle: 'Bí Cảnh · Nơi chôn tiên nhân',
  width: 40,
  height: 106,
  qiDensity: 1.6,
  safe: false,
  ambient: { particles: ['motes', 'mist'], dayNight: false, darkness: 0.24, tint: 0xbbbee9, bgColor: 0x080b17 },
  build: (b) => {
    b.fill(G.abyss);
    const corridor = (y0: number, y1: number) => b.line([[20, y0], [20, y1]], 3.2, G.rock, 0.3);

    // Phòng 1 — Lối vào
    corridor(0, 4);
    b.disc(20, 7.5, 5.5, G.ancient, 0.8);
    corridor(12, 17);
    // Phòng 2 — Khôi Lỗi Điện
    b.rect(13, 16, 27, 29, G.ancient);
    b.patches(G.moss, 3, 0.55, [13, 16, 27, 29], { over: [G.ancient] });
    corridor(28, 35);
    // Phòng 3 — Ngũ Hành Trận
    b.rect(12, 34, 28, 47, G.ancient);
    b.disc(20, 40.5, 3.2, G.plaza);
    corridor(46, 53);
    // Phòng 4 — Kiếm Trủng
    b.rect(11, 52, 29, 66, G.rock);
    b.patches(G.ancient, 3, 0.5, [11, 52, 29, 66]);
    corridor(65, 69);
    // Phòng 5 — Huyết Trận
    b.disc(20, 76, 8.5, G.bloodStone, 0.6);
    b.patches(G.ancient, 3, 0.62, [11, 67, 29, 85], { over: [G.bloodStone] });
    corridor(84, 89);
    // Phòng 6 — Thiên Môn
    b.disc(20, 95.5, 8.2, G.ancient, 0.5);
    b.disc(20, 95.5, 3, G.plaza);
    b.reserveGround([G.rock, G.plaza]);

    // Trang trí
    for (const [x, y] of [[16.6, 4.6], [23.4, 4.6], [16.6, 10.4], [23.4, 10.4]] as const) b.prop('brazier', x, y, { variant: 1 });
    for (const [x, y] of [[14, 17], [26, 17], [14, 28], [26, 28]] as const) b.prop('ruinPillar', x, y);
    for (const [x, y] of [[13, 35], [27, 35], [13, 46], [27, 46]] as const) b.prop('ruinPillar', x, y);
    for (const x of [14.8, 25.2]) b.prop('swordStatue', x, 19.2, { scale: 0.72 });
    for (const x of [13.5, 26.5]) {
      b.prop('brazier', x, 41, { variant: 1 });
      b.prop('ruinPillar', x, 54.2);
      b.prop('ruinPillar', x, 64.2);
    }
    b.prop('swordStatue', 22.2, 59.4, { scale: 1.12 });
    b.reserve(18.2, 52, 21.8, 67);
    b.scatter(['brokenSword'], 34, [11.5, 52.5, 28.5, 65.5], { spacing: 1 });
    b.scatter(['bones', 'rock'], 10, [11.5, 52.5, 28.5, 65.5], { spacing: 1 });
    b.scatter(['crystal', 'stalagmite'], 10, [13, 16, 27, 29], { spacing: 2 });
    b.scatter(['bones'], 8, [12, 68, 28, 84], { spacing: 1.5 });
    for (const x of [15.2, 24.8]) {
      b.prop('banner', x, 71.8);
      b.prop('brazier', x, 74, { variant: 1 });
      b.prop('brazier', x, 80.5, { variant: 1 });
      b.prop('brazier', x, 91.4);
      b.prop('brazier', x, 100.3);
    }
    for (const x of [13.5, 26.5]) b.prop('ruinPillar', x, 96.4, { scale: 1.12 });
    for (const [x, y] of [[23.8, 5.8], [14.4, 22.2], [25.9, 24.6], [13.8, 58], [26.7, 63.3], [14.8, 98.4], [25.7, 98.6]] as const) {
      b.prop('crystal', x, y, { noBlock: true, scale: 1.38 });
    }
    b.gate('arch', 20, 87.4);
    b.gate('arch', 20, 49.6);

    b.point('entry', 20, 4.2);
    b.point('puzzle', 20, 41);
    b.point('tomb', 20, 58);
    b.point('blood', 20, 71);
    b.point('macSpawn', 20, 77);
    b.point('sanctum', 20, 91.5);
    b.point('kiemLinhSpawn', 20, 96);
    b.point('stele', 20, 101.5);

    b.portal({ id: 'tt_out', x: 18.5, y: 0, w: 3, h: 1.2, to: 'hacPhong', spawn: 'fromSecret', label: 'Hắc Phong Sơn' });

    // Quái
    b.spawn({ id: 'tt_r2a', monster: 'khoiLoi', x: 17, y: 22, r: 2, count: 2, respawn: 240 });
    b.spawn({ id: 'tt_r2b', monster: 'kiemHon', x: 23, y: 24, r: 2, count: 2, respawn: 240 });
    b.spawn({ id: 'tt_r2c', monster: 'amBinh', x: 20, y: 19, r: 1.5, count: 1, respawn: 240 });
    b.spawn({ id: 'tt_r4a', monster: 'kiemHon', x: 16, y: 57, r: 3, count: 3, respawn: 240 });
    b.spawn({ id: 'tt_r4b', monster: 'kiemHon', x: 24, y: 60, r: 3, count: 2, respawn: 240 });
    b.spawn({ id: 'tt_r4c', monster: 'thachTuong', x: 20, y: 63, r: 0.5, count: 1, respawn: 300 });
    b.spawn({ id: 'tt_r4d', monster: 'hoaLinh', x: 25, y: 55, r: 2, count: 2, respawn: 240 });
    b.spawn({ id: 'tt_r4e', monster: 'amBinh', x: 14, y: 61, r: 1.5, count: 2, respawn: 240 });
    b.spawn({ id: 'tt_r1fox', monster: 'bangHo', x: 24, y: 9, r: 1, count: 1, respawn: 0, night: true });

    // Ngũ Hành trụ — thứ tự tương sinh: Kim → Thủy → Mộc → Hỏa → Thổ
    const pillars: [string, string, number, number][] = [
      ['kim', 'Trụ Kim', 20, 36.2], ['thuy', 'Trụ Thủy', 24.4, 39.2], ['moc', 'Trụ Mộc', 22.8, 44.2],
      ['hoa', 'Trụ Hỏa', 17.2, 44.2], ['tho', 'Trụ Thổ', 15.6, 39.2],
    ];
    for (const [el, label, x, y] of pillars) {
      b.interact({ id: `tt_p_${el}`, kind: 'pillar', x, y, label, visual: 'formationPillar', block: true, actions: [A.event('pillar', el)] });
    }
    b.interact({ id: 'tt_hint', kind: 'stele', x: 20, y: 41.2, label: 'Bia trận pháp', visual: 'stele', dialogue: 'tt_hint', block: true });
    b.interact({
      id: 'tt_gate1', kind: 'door', x: 20, y: 49.6, label: 'Kết giới Ngũ Hành', visual: 'arch',
      when: [C.noFlag('tt.puzzle')], blockRect: [18, 49, 23, 50],
      dialogue: 'tt_gateLocked',
    });
    b.interact({
      id: 'tt_gate2', kind: 'door', x: 20, y: 87.4, label: 'Huyết sắc kết giới', visual: 'arch',
      when: [C.noFlag('boss.macHuyen')], blockRect: [18, 87, 23, 88],
      dialogue: 'tt_gate2Locked',
    });
    b.interact({ id: 'tt_entryStele', kind: 'stele', x: 23.6, y: 6.2, label: 'Bia lối vào', visual: 'stele', dialogue: 'tt_entryStele', block: true });
    b.interact({
      id: 'tt_relic1', kind: 'chest', x: 14.6, y: 27.4, label: 'Hộp ngọc cổ', visual: 'chest', once: true,
      item: { id: 'diVat', qty: 1 }, actions: [A.codex('cv_diVat')],
    });
    b.interact({ id: 'tt_relic2', kind: 'chest', x: 27.4, y: 53.4, label: 'Hộp ngọc cổ', visual: 'chest', once: true, item: { id: 'diVat', qty: 1 } });
    b.interact({ id: 'tt_relic3', kind: 'chest', x: 26.2, y: 97.6, label: 'Hộp ngọc cổ', visual: 'chest', once: true, item: { id: 'diVat', qty: 1 } });
    b.interact({
      id: 'tt_stele', kind: 'stele', x: 20, y: 101.6, label: 'Thiên Môn Bia', visual: 'stele', block: true,
      requires: [C.flag('boss.kiemLinh')], failText: 'Kiếm khí cuồn cuộn bao phủ tấm bia — không thể lại gần.',
      actions: [A.event('chapterEnd')],
    });

    b.trigger({ id: 'tt_macTrigger', x: 16, y: 68.5, w: 8, h: 2, when: [C.active('mq16'), C.noFlag('boss.macHuyen'), C.noFlag('tt.macIntro')], once: false, actions: [A.event('macReveal')] });
    b.trigger({ id: 'tt_klTrigger', x: 16, y: 89.5, w: 8, h: 2, when: [C.active('mq17'), C.noFlag('boss.kiemLinh'), C.noFlag('tt.klIntro')], once: false, actions: [A.event('kiemLinhAwaken')] });
    b.trigger({ id: 'tt_tombTrigger', x: 16, y: 52.5, w: 8, h: 2, once: true, actions: [A.codex('bc_kiemTrung')] });
  },
};
