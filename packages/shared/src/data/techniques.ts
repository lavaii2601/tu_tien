import type { TechniqueDef } from './types.js';

const LIST: TechniqueDef[] = [
  {
    id: 'voDanhQuyet', name: 'Vô Danh Dẫn Khí Thuật', school: 'Thiên Thư', elements: ['none'], rarity: 'thien', glyph: '無', color: '#efe6d0',
    desc: 'Dòng chữ đầu tiên hiện lên trong Vô Tự Thiên Thư — phương pháp dẫn khí nhập thể giản dị đến kỳ lạ, như thể nó có trước mọi công pháp.',
    maxLevel: 3, levelReq: [1, 3, 5], insightCost: [0, 1, 2],
    passive: { maxMp: 10, mpRegen: 0.2, cultivation: 0.04 },
    skills: [{ id: 'linhKhiDan', at: 1 }],
    cultivationMul: 1.05, source: 'Vô Tự Thiên Thư',
  },
  {
    id: 'thanhVanKiemQuyet', name: 'Thanh Vân Kiếm Quyết', school: 'Kiếm Tu', elements: ['kim', 'phong'], rarity: 'huyen', glyph: '劍', color: '#cfe3f2',
    desc: 'Trấn tông kiếm quyết của Thanh Vân. Kiếm khí như mây, tụ tán vô thường.',
    maxLevel: 5, levelReq: [1, 2, 3, 5, 6], insightCost: [0, 1, 1, 2, 2],
    passive: { atk: 3, critRate: 0.008 },
    skills: [{ id: 'thanhVanTram', at: 1 }, { id: 'nguKiemThuat', at: 2 }, { id: 'kiemAnhThiem', at: 4 }],
    cultivationMul: 1.1, source: 'Tàng Kinh Các — Thanh Vân Tông',
  },
  {
    id: 'kimCuongThe', name: 'Kim Cương Bất Hoại Thể', school: 'Thể Tu', elements: ['tho', 'kim'], rarity: 'huyen', glyph: '剛', color: '#e8c872',
    desc: 'Luyện thân như luyện thép. Thân thể chính là pháp bảo mạnh nhất.',
    maxLevel: 5, levelReq: [1, 2, 3, 5, 6], insightCost: [0, 1, 1, 2, 2],
    passive: { maxHp: 30, def: 3 },
    skills: [{ id: 'bangSonQuyen', at: 1 }, { id: 'kimCuongHoThe', at: 2 }, { id: 'chanDiaBo', at: 4 }],
    cultivationMul: 1.0, source: 'Tàng Kinh Các — Thanh Vân Tông',
  },
  {
    id: 'lietHoaQuyet', name: 'Liệt Hỏa Quyết', school: 'Pháp Tu', elements: ['hoa'], rarity: 'huyen', glyph: '火', color: '#ef6b3a',
    desc: 'Dẫn hỏa linh khí vào kinh mạch, thiêu đốt kẻ địch thành tro.',
    maxLevel: 5, levelReq: [1, 2, 3, 5, 6], insightCost: [0, 1, 1, 2, 2],
    passive: { atk: 2, skillDmg: 0.02, dmgHoa: 0.03 },
    skills: [{ id: 'hoaCauThuat', at: 1 }, { id: 'lietDiemTran', at: 3 }],
    cultivationMul: 1.05, source: 'Tàng Kinh Các — Thanh Vân Tông',
  },
  {
    id: 'huyenBangQuyet', name: 'Huyền Băng Quyết', school: 'Pháp Tu', elements: ['bang', 'thuy'], rarity: 'huyen', glyph: '冰', color: '#a8e6ff',
    desc: 'Lấy nhu thắng cương, lấy hàn khóa động.',
    maxLevel: 5, levelReq: [1, 2, 3, 5, 6], insightCost: [0, 1, 1, 2, 2],
    passive: { maxMp: 15, dmgBang: 0.03, statusPower: 0.03 },
    skills: [{ id: 'hanBangTien', at: 1 }, { id: 'bangPhongHoan', at: 3 }],
    cultivationMul: 1.05, source: 'Tàng Kinh Các — Thanh Vân Tông',
  },
  {
    id: 'loiDinhQuyet', name: 'Lôi Đình Quyết', school: 'Lôi Tu', elements: ['loi'], rarity: 'dia', glyph: '雷', color: '#b38cff',
    desc: 'Mượn thiên uy luyện thân. Tương truyền người tạo ra nó chết dưới thiên kiếp của chính mình.',
    maxLevel: 5, levelReq: [2, 3, 4, 5, 7], insightCost: [0, 1, 2, 2, 3],
    passive: { critRate: 0.01, dmgLoi: 0.04 },
    skills: [{ id: 'chuongTamLoi', at: 1 }, { id: 'loiAnhBo', at: 3 }],
    cultivationMul: 1.0, source: 'Thiên Cơ Các — Vọng Nguyệt Thành',
  },
  {
    id: 'thanhMocQuyet', name: 'Thanh Mộc Trường Sinh Quyết', school: 'Y Tu', elements: ['moc'], rarity: 'huyen', glyph: '木', color: '#6fbf73',
    desc: 'Tâm pháp Dược Vương Cốc. Người tu luyện mang sinh cơ của rừng xuân.',
    maxLevel: 5, levelReq: [1, 2, 3, 5, 6], insightCost: [0, 1, 1, 2, 2],
    passive: { maxHp: 20, hpRegen: 0.3, healPower: 0.04 },
    skills: [{ id: 'hoiXuanThuat', at: 1 }, { id: 'dangManTrien', at: 2 }],
    cultivationMul: 1.15, source: 'Dược Vương Cốc',
  },
  {
    id: 'huyetSatMaCong', name: 'Huyết Sát Ma Công', school: 'Ma Tu', elements: ['none'], rarity: 'dia', glyph: '血', color: '#e0304a',
    desc: 'Ma công Huyết Ma Tông. Tu luyện cực nhanh, lấy máu nuôi máu. Mỗi tầng tăng thêm Ma Khí.',
    maxLevel: 5, levelReq: [1, 2, 3, 5, 6], insightCost: [0, 1, 1, 2, 2],
    passive: { atk: 4, lifesteal: 0.01 },
    skills: [{ id: 'huyetAnhTrao', at: 1 }, { id: 'huyetTeThuat', at: 2 }],
    cultivationMul: 1.25, ma: true,
    onLearn: [{ type: 'daoTam', axis: 'maKhi', delta: 15 }, { type: 'daoTam', axis: 'hacDao', delta: 5 }],
    source: 'Mật thất Hắc Phong Trại',
  },
  {
    id: 'cuuCungTranQuyet', name: 'Cửu Cung Trận Quyết', school: 'Trận Tu', elements: ['tho', 'thuy'], rarity: 'huyen', glyph: '陣', color: '#86f2e4',
    desc: 'Lấy cửu cung làm gốc, cắm trận kỳ là thành kết giới. Người tu trận không cần nhanh — chỉ cần kẻ địch bước vào đúng chỗ.',
    maxLevel: 5, levelReq: [1, 2, 3, 5, 6], insightCost: [0, 1, 1, 2, 2],
    passive: { maxMp: 15, def: 2, statusPower: 0.03 },
    skills: [{ id: 'khonLinhTran', at: 1 }, { id: 'ngocBichKetGioi', at: 2 }, { id: 'thatSatPhuTran', at: 4 }],
    cultivationMul: 1.05, source: 'Truyền thừa Trận Tu',
  },
  {
    id: 'vanLinhNguThuQuyet', name: 'Vạn Linh Ngự Thú Quyết', school: 'Ngự Thú', elements: ['moc', 'phong'], rarity: 'huyen', glyph: '獸', color: '#9ddbec',
    desc: 'Dùng tiếng tiêu thông linh, lấy tâm hồn mình kết khế với linh thú. Kẻ ngự thú không bao giờ đánh một mình.',
    maxLevel: 5, levelReq: [1, 2, 3, 5, 6], insightCost: [0, 1, 1, 2, 2],
    passive: { maxHp: 15, hpRegen: 0.2, moveSpeed: 0.15 },
    skills: [{ id: 'linhThuTrieuHoi', at: 1 }, { id: 'thanhLinhTieu', at: 2 }, { id: 'thuHonPhuThe', at: 4 }],
    cultivationMul: 1.05, source: 'Truyền thừa Ngự Thú',
  },
];

export const TECHNIQUES: Record<string, TechniqueDef> = Object.fromEntries(LIST.map((t) => [t.id, t]));

export function getTechnique(id: string): TechniqueDef {
  const t = TECHNIQUES[id];
  if (!t) throw new Error(`Unknown technique ${id}`);
  return t;
}

/** Techniques the sect library offers on joining (one is free). */
export const SECT_STARTER_TECHNIQUES = ['thanhVanKiemQuyet', 'kimCuongThe', 'lietHoaQuyet', 'huyenBangQuyet'];
