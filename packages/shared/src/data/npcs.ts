import { C } from '../logic/conditions.js';
import type { HumanoidLook, NpcDef } from './types.js';

const villager = (robe: string, robe2: string, extra: Partial<HumanoidLook> = {}): HumanoidLook => ({
  gender: 'nam', hair: '#2a2420', hairStyle: 'short', robe, robe2, ...extra,
});
const disciple = (extra: Partial<HumanoidLook> = {}): HumanoidLook => ({
  gender: 'nam', hair: '#161212', hairStyle: 'bun', robe: '#d6dbe0', robe2: '#4a7fa8', sash: '#4a7fa8', held: 'kiem', ...extra,
});

const afterPrologue = [C.flag('pro.done')];

const LIST: NpcDef[] = [
  /* ───────── Thanh Hà Thôn ───────── */
  {
    id: 'truongThon', name: 'Lý lão', title: 'Trưởng thôn', faction: 'thanhHa',
    look: villager('#6a5a46', '#3e342a', { hair: '#d8d4cc', hairStyle: 'granny', build: 'old', beard: true, held: 'truong' }),
    spawns: [{ zone: 'thanhHa', x: 21.8, y: 32.2 }],
    talk: [{ dialogue: 'truongThon_after', when: afterPrologue }, { dialogue: 'truongThon_idle' }],
    barks: ['Năm nay lúa trổ bông muộn…', 'Đứa nhỏ này, lại thức khuya đọc sách à?'],
  },
  {
    id: 'duocBa', name: 'Tần Dược Bà', title: 'Lang y', faction: 'thanhHa',
    look: { gender: 'nu', hair: '#cfcac0', hairStyle: 'granny', robe: '#5d6b4a', robe2: '#3a4430', build: 'old' },
    spawns: [{ zone: 'thanhHa', x: 30.6, y: 27.2 }],
    talk: [
      { dialogue: 'classGuide_yTu', when: [C.flag('pro.done'), C.class('yTu'), C.noFlag('classAdvice.yTu')] },
      { dialogue: 'duocBa_shop', when: afterPrologue },
      { dialogue: 'duocBa_idle' },
    ],
    barks: ['Linh thảo phải hái lúc sương chưa tan.'],
  },
  {
    id: 'thoRen', name: 'Vương Đại Chùy', title: 'Thợ rèn', faction: 'thanhHa',
    look: villager('#5a4636', '#2e241c', { build: 'big', hairStyle: 'bald', beard: true }),
    spawns: [{ zone: 'thanhHa', x: 30.4, y: 37.4 }],
    talk: [
      { dialogue: 'classGuide_kiemTu', when: [C.class('kiemTu'), C.noFlag('classAdvice.kiemTu')] },
      { dialogue: 'classGuide_theTu', when: [C.class('theTu'), C.noFlag('classAdvice.theTu')] },
      { dialogue: 'classGuide_loiTu', when: [C.class('loiTu'), C.noFlag('classAdvice.loiTu')] },
      { dialogue: 'thoRen_main' },
    ],
    barks: ['Keng! Keng!', 'Sắt tốt phải tôi ba lần nước.'],
  },
  {
    id: 'laoPhuc', name: 'Lão Phúc', title: 'Tạp hóa', faction: 'thanhHa',
    look: villager('#7a6a4a', '#4a3e2a', { hair: '#8a8478', build: 'stout', hat: 'straw' }),
    spawns: [{ zone: 'thanhHa', x: 23.4, y: 38.2 }],
    talk: [{ dialogue: 'laoPhuc_main' }],
  },
  {
    id: 'tieuHo', name: 'Tiểu Hổ', title: 'Đứa trẻ', faction: 'thanhHa',
    look: villager('#8a5a3a', '#5a3a24', { build: 'child', hairStyle: 'twin' }),
    spawns: [
      { zone: 'thanhHa', x: 27.4, y: 34.6, when: [C.not(C.flag('pro.night'))] },
      { zone: 'thanhHa', x: 27.6, y: 30.2, when: [C.flag('pro.done'), C.flag('pro.saved')] },
      { zone: 'thanhHa', x: 33, y: 39.6, when: [C.flag('pro.done'), C.noFlag('pro.saved')] },
    ],
    talk: [{ dialogue: 'tieuHo_after', when: afterPrologue }, { dialogue: 'tieuHo_idle' }],
    wander: 2,
    barks: ['Huynh ơi, chơi đánh trận giả không?', 'Mẹ bảo không được ra bờ sông một mình.'],
  },
  {
    id: 'aNhi', name: 'Bé Nhị', title: 'Đứa trẻ', faction: 'thanhHa',
    look: { gender: 'nu', hair: '#2a2420', hairStyle: 'twin', robe: '#c86a6a', robe2: '#8a3a3a', build: 'child' },
    spawns: [{ zone: 'thanhHa', x: 16.6, y: 28.6, when: afterPrologue }],
    talk: [{ dialogue: 'aNhi_idle' }],
  },
  {
    id: 'quaPhu', name: 'Liễu thị', title: 'Góa phụ', faction: 'thanhHa',
    look: { gender: 'nu', hair: '#1e1a18', hairStyle: 'granny', robe: '#7a7470', robe2: '#4a4644' },
    spawns: [{ zone: 'thanhHa', x: 15.2, y: 34.8, when: afterPrologue }],
    talk: [{ dialogue: 'quaPhu_idle' }],
  },
  {
    id: 'cuongBa', name: 'Cường Ba', title: 'Kẻ đòi nợ',
    look: villager('#3a3a3a', '#1a1a1a', { build: 'stout', hat: 'headband', held: 'truong' }),
    spawns: [{ zone: 'thanhHa', x: 16.4, y: 36.6, when: [C.flag('pro.done'), C.active('sq03'), C.noFlag('sq03.resolved')] }],
    talk: [{ dialogue: 'sq03_thug' }],
  },
  {
    id: 'langSuong', name: 'Lăng Sương', title: 'Thanh Vân Nội Môn', faction: 'thanhVan',
    look: { gender: 'nu', hair: '#141016', hairStyle: 'tail', robe: '#eef2f6', robe2: '#2f6fa0', sash: '#c9a45c', build: 'slim', held: 'kiem' },
    spawns: [
      { zone: 'thanhHa', x: 12.6, y: 42.6, when: [C.flag('pro.cleared'), C.noFlag('pro.done')] },
      { zone: 'thanhVan', x: 30.2, y: 34.2, when: [C.flag('pro.done'), C.notDone('mq15')] },
      { zone: 'tangTien', x: 17.6, y: 8.8, when: [C.active('mq15')] },
      { zone: 'tangTien', x: 22.2, y: 99, when: [C.flag('chapter2')] },
      { zone: 'thanhVan', x: 30.2, y: 34.2, when: [C.done('mq15'), C.noFlag('chapter2')] },
    ],
    talk: [{ dialogue: 'langSuong_main' }],
  },

  /* ───────── Thanh Vân Tông ───────── */
  {
    id: 'onTruongLao', name: 'Ôn Thanh Hòa', title: 'Trưởng lão khảo hạch', faction: 'thanhVan',
    look: { gender: 'nam', hair: '#e8e6e0', hairStyle: 'crown', robe: '#eef2f6', robe2: '#5a8aa8', sash: '#c9a45c', build: 'old', beard: true },
    spawns: [{ zone: 'thanhVan', x: 15.6, y: 39.4 }],
    talk: [{ dialogue: 'onTruongLao_main' }],
  },
  {
    id: 'coLao', name: 'Cố lão', title: 'Thủ các Tàng Kinh Các', faction: 'thanhVan',
    look: { gender: 'nam', hair: '#cfcac0', hairStyle: 'long', robe: '#4a4a52', robe2: '#2a2a30', build: 'old', beard: true, held: 'book' },
    spawns: [{ zone: 'thanhVan', x: 18.6, y: 34.6 }],
    talk: [
      { dialogue: 'coLao_main', when: [C.active('mq07')] },
      { dialogue: 'classGuide_phapTu', when: [C.class('phapTu'), C.noFlag('classAdvice.phapTu')] },
      { dialogue: 'classGuide_tranTu', when: [C.class('tranTu'), C.noFlag('classAdvice.tranTu')] },
      { dialogue: 'coLao_main' },
    ],
    barks: ['Sách không biết nói dối… người viết sách thì có.'],
  },
  {
    id: 'tranChapSu', name: 'Trần Mặc', title: 'Chấp sự Nhiệm Vụ Đường', faction: 'thanhVan',
    look: disciple({ hair: '#2a2420', hairStyle: 'crown', robe: '#cfd6dc', robe2: '#3a5f7a', build: 'stout', held: 'book' }),
    spawns: [{ zone: 'thanhVan', x: 25.2, y: 43.6 }],
    talk: [{ dialogue: 'tranChapSu_main' }],
  },
  {
    id: 'danPhong', name: 'Phương Dược', title: 'Sư huynh Đan Phòng', faction: 'thanhVan',
    look: disciple({ robe: '#e0d8c8', robe2: '#8a6a3a', held: 'none', hairStyle: 'bun' }),
    spawns: [{ zone: 'thanhVan', x: 38.6, y: 35 }],
    talk: [{ dialogue: 'danPhong_main' }],
  },
  {
    id: 'hanThach', name: 'Hàn Thạch', title: 'Ngoại môn đệ tử', faction: 'thanhVan',
    look: disciple({ hair: '#1a1410', hairStyle: 'short', build: 'stout', held: 'dao' }),
    spawns: [
      { zone: 'thanhVan', x: 38.2, y: 42.8, when: [C.notDone('mq15')] },
      { zone: 'tangTien', x: 22.6, y: 9.4, when: [C.active('mq15')] },
      { zone: 'thanhVan', x: 38.2, y: 42.8, when: [C.done('mq15')] },
    ],
    talk: [{ dialogue: 'hanThach_main' }],
    barks: ['Ca ca của ta nhất định còn sống…'],
  },
  {
    id: 'macChapSu', name: 'Mạc Huyền', title: 'Chấp sự trưởng lão ngoại môn', faction: 'thanhVan',
    look: { gender: 'nam', hair: '#bdbdbd', hairStyle: 'crown', robe: '#d6dbe0', robe2: '#5a1a22', sash: '#c9a45c', beard: true, held: 'truong' },
    spawns: [
      { zone: 'thanhVan', x: 33.4, y: 43.4, when: [C.notDone('mq15')] },
      { zone: 'tangTien', x: 20, y: 10.6, when: [C.active('mq15')] },
    ],
    talk: [{ dialogue: 'macChapSu_main' }],
    barks: ['Ngoại môn đệ tử phải chăm chỉ tu luyện.'],
  },
  {
    id: 'trieuPhongNpc', name: 'Triệu Phong', title: 'Nội môn đệ tử', faction: 'thanhVan',
    look: { gender: 'nam', hair: '#141010', hairStyle: 'tail', robe: '#eef2f6', robe2: '#2f6fa0', sash: '#c9a45c', build: 'slim', held: 'kiem' },
    spawns: [{ zone: 'thanhVan', x: 17.4, y: 43.8 }],
    talk: [{ dialogue: 'trieuPhong_main' }],
    barks: ['Hừ, lại thêm một tên nhà quê.'],
  },
  {
    id: 'deTuGac', name: 'Đệ tử gác cổng', title: 'Thanh Vân Tông', faction: 'thanhVan',
    look: disciple(),
    spawns: [{ zone: 'thanhVan', x: 30.4, y: 51.2 }],
    talk: [
      { dialogue: 'classGuide_maTu', when: [C.class('maTu'), C.noFlag('classAdvice.maTu')] },
      { dialogue: 'deTuGac_main' },
    ],
  },

  /* ───────── Hắc Phong Sơn ───────── */
  {
    id: 'thoSan', name: 'Lão Mộc', title: 'Thợ săn', faction: 'thanhHa',
    look: villager('#5a5a3a', '#3a3a24', { hair: '#6a6458', hairStyle: 'short', beard: true, held: 'cung', hat: 'straw' }),
    spawns: [{ zone: 'hacPhong', x: 14.4, y: 29.2 }],
    talk: [
      { dialogue: 'classGuide_nguThu', when: [C.class('nguThu'), C.noFlag('classAdvice.nguThu')] },
      { dialogue: 'thoSan_main' },
    ],
  },
  {
    id: 'bachHo', name: 'Bạch Hồ', title: 'Yêu tộc', faction: 'yeuToc',
    creature: { body: 'fox', scale: 0.9, color: '#f4f0ea', color2: '#d8cfc4', eye: '#7ad0ff', glow: '#dff6ff' },
    spawns: [{ zone: 'hacPhong', x: 33.4, y: 10.6, when: [C.noFlag('sq16.gone')] }],
    talk: [{ dialogue: 'bachHo_main' }],
  },
  {
    id: 'traiChuNpc', name: 'Đồ Cương', title: 'Trại chủ (bại trận)', faction: 'hacPhongTrai',
    look: { gender: 'nam', hair: '#141010', hairStyle: 'bald', robe: '#2a2a2e', robe2: '#8a2a2a', sash: '#c9a45c', build: 'big', beard: true },
    spawns: [{ zone: 'hacPhong', x: 50.6, y: 46.6, when: [C.flag('boss.traiChu'), C.noFlag('mq10.choice')] }],
    talk: [{ dialogue: 'mq10_choice' }],
  },

  /* ───────── Vọng Nguyệt Thành ───────── */
  {
    id: 'tieuDoi', name: 'Tiêu Liệt', title: 'Đội trưởng thành vệ', faction: 'vongNguyet',
    look: { gender: 'nam', hair: '#1a1612', hairStyle: 'bun', robe: '#6a3a2a', robe2: '#c9a45c', sash: '#2a2a2a', held: 'giao', hat: 'headband' },
    spawns: [{ zone: 'vongNguyet', x: 31, y: 6.6 }],
    talk: [{ dialogue: 'tieuDoi_main' }],
  },
  {
    id: 'kimChuongQuy', name: 'Kim chưởng quỹ', title: 'Bách Bảo Lâu', faction: 'vongNguyet',
    look: { gender: 'nam', hair: '#2a2420', hairStyle: 'crown', robe: '#8a6a2a', robe2: '#c9a45c', build: 'stout', hat: 'scholar' },
    spawns: [{ zone: 'vongNguyet', x: 25, y: 11 }],
    talk: [{ dialogue: 'kimChuongQuy_main' }],
  },
  {
    id: 'laoHong', name: 'Lão Hồng', title: 'Thiết Tượng Phô', faction: 'vongNguyet',
    look: villager('#4a3a2e', '#2a201a', { build: 'big', beard: true, hair: '#9a948a' }),
    spawns: [{ zone: 'vongNguyet', x: 31.4, y: 10.6 }],
    talk: [{ dialogue: 'laoHong_main' }],
  },
  {
    id: 'toDuocSu', name: 'Tô Vãn Tình', title: 'Dược Vương Cốc', faction: 'duocVuong',
    look: { gender: 'nu', hair: '#1a1410', hairStyle: 'long', robe: '#e6efe0', robe2: '#5a8a4a', sash: '#8a6a3a', build: 'slim', hat: 'veil' },
    spawns: [{ zone: 'vongNguyet', x: 25.2, y: 16.6 }],
    talk: [{ dialogue: 'toDuocSu_main' }],
  },
  {
    id: 'macVan', name: 'Mặc Vấn', title: 'Chấp sự Thiên Cơ Các', faction: 'thienCo',
    look: { gender: 'nam', hair: '#2a2a3a', hairStyle: 'long', robe: '#2a2a3a', robe2: '#8a8ad6', sash: '#c9a45c', build: 'slim', held: 'phien', mask: true },
    spawns: [{ zone: 'vongNguyet', x: 31, y: 17 }],
    talk: [{ dialogue: 'macVan_main' }],
    barks: ['Thiên cơ bất khả lộ… trừ khi ngươi trả đủ giá.'],
  },
  {
    id: 'laoQuy', name: 'Lão Quỷ', title: 'Chợ đen',
    look: { gender: 'nam', hair: '#5a5a5a', hairStyle: 'hood', robe: '#2a2624', robe2: '#4a3a2a', build: 'old', mask: true },
    spawns: [{ zone: 'vongNguyet', x: 10.4, y: 44.6 }],
    talk: [{ dialogue: 'laoQuy_main' }],
  },
  {
    id: 'thayBoi', name: 'Mù Lão Đạo', title: 'Thầy bói', faction: 'thienCo',
    look: { gender: 'nam', hair: '#e0ddd6', hairStyle: 'long', robe: '#6a6a74', robe2: '#3a3a44', build: 'old', beard: true, held: 'truong', hat: 'straw' },
    spawns: [{ zone: 'vongNguyet', x: 22.6, y: 27.6 }],
    talk: [{ dialogue: 'thayBoi_main' }],
  },
  {
    id: 'hacHo', name: 'Hắc Hổ', title: 'Chủ đấu trường ngầm',
    look: villager('#2a2a2a', '#8a2a2a', { build: 'big', hairStyle: 'bald', beard: true }),
    spawns: [{ zone: 'vongNguyet', x: 36.8, y: 45.4 }],
    talk: [{ dialogue: 'hacHo_main' }],
  },
  {
    id: 'tieuLuc', name: 'Tiểu Lục', title: 'Đứa trẻ đường phố',
    look: villager('#6a5a4a', '#3a3028', { build: 'child', hairStyle: 'short' }),
    spawns: [{ zone: 'vongNguyet', x: 32.4, y: 27, when: [C.noFlag('sq21.done')] }],
    talk: [{ dialogue: 'tieuLuc_main' }],
    wander: 2.5,
  },
  {
    id: 'baChuHoa', name: 'Hoa đại nương', title: 'Chủ khách điếm', faction: 'vongNguyet',
    look: { gender: 'nu', hair: '#2a1a18', hairStyle: 'bun', robe: '#a84a3a', robe2: '#e8c872', build: 'stout' },
    spawns: [{ zone: 'vongNguyet', x: 37.4, y: 35.8 }],
    talk: [{ dialogue: 'baChuHoa_main' }],
  },
  {
    id: 'trieuTai', name: 'Triệu Tài', title: 'Triệu thị thương hội', faction: 'vongNguyet',
    look: { gender: 'nam', hair: '#2a2420', hairStyle: 'crown', robe: '#3a5a4a', robe2: '#c9a45c', build: 'stout', hat: 'scholar' },
    spawns: [{ zone: 'vongNguyet', x: 45, y: 12.2 }],
    talk: [{ dialogue: 'trieuTai_main' }],
  },

  /* ───────── Táng Tiên Cốc ───────── */
  {
    id: 'vongHon', name: 'Hàn Phong', title: 'Vong hồn',
    look: { gender: 'nam', hair: '#2a3040', hairStyle: 'short', robe: '#b8c8d8', robe2: '#4a7fa8', skin: '#c8d8e8', build: 'stout' },
    spawns: [{ zone: 'tangTien', x: 13.6, y: 63, when: [C.noFlag('sq27.freed')] }],
    talk: [{ dialogue: 'vongHon_main' }],
  },
];

export const NPCS: Record<string, NpcDef> = Object.fromEntries(LIST.map((n) => [n.id, n]));

export function getNpc(id: string): NpcDef {
  const n = NPCS[id];
  if (!n) throw new Error(`Unknown npc ${id}`);
  return n;
}
