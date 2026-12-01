import { C } from '../logic/conditions.js';
import type { ShopDef } from './types.js';

const LIST: ShopDef[] = [
  {
    id: 'tapHoa', name: 'Tạp Hóa Lão Phúc', currency: 'linhThach', faction: 'thanhHa', buys: true,
    items: [{ id: 'hoiKhiDan' }, { id: 'hoiLinhDan' }, { id: 'giaiDocDan' }, { id: 'khanVai' }, { id: 'mocTram' }, { id: 'giayDa' }],
  },
  {
    id: 'duocBa', name: 'Dược Lư Tần Dược Bà', currency: 'linhThach', faction: 'thanhHa', buys: true,
    items: [{ id: 'hoiKhiDan', price: 13 }, { id: 'hoiLinhDan', price: 13 }, { id: 'giaiDocDan' }, { id: 'tuKhiDan', req: [C.minLevel(1)] }],
  },
  {
    id: 'thoRen', name: 'Lò Rèn Vương Đại Chùy', currency: 'linhThach', faction: 'thanhHa', buys: true,
    items: [{ id: 'kiemSat' }, { id: 'daoSat' }, { id: 'thuBiGiap' }, { id: 'giayDa' }, { id: 'tungMocTruong', req: [C.minLevel(2)], lockedText: 'Cần Luyện Khí Trung Kỳ' }],
  },
  {
    id: 'tangKinhCac', name: 'Tàng Kinh Các', currency: 'contribution', faction: 'thanhVan', buys: false,
    items: [
      { id: 'bk_thanhVan', price: 120 }, { id: 'bk_kimCuong', price: 120 }, { id: 'bk_lietHoa', price: 120 }, { id: 'bk_huyenBang', price: 120 },
      { id: 'kimLinhChung', price: 220, req: [C.minLevel(3)], lockedText: 'Cần Luyện Khí Hậu Kỳ' },
      { id: 'thanhVanKiem', price: 260, req: [C.minLevel(3)], lockedText: 'Cần Luyện Khí Hậu Kỳ' },
      { id: 'ngocQuan', price: 240, req: [C.member(1)], lockedText: 'Chỉ dành cho Nội môn đệ tử' },
      { id: 'truyPhongHai', price: 220, req: [C.member(1)], lockedText: 'Chỉ dành cho Nội môn đệ tử' },
    ],
  },
  {
    id: 'danPhong', name: 'Đan Phòng Thanh Vân', currency: 'contribution', faction: 'thanhVan', buys: false,
    items: [
      { id: 'hoiKhiDan', price: 5 }, { id: 'hoiLinhDan', price: 5 }, { id: 'daiHoanDan', price: 35 }, { id: 'tuKhiDan', price: 25 },
      { id: 'hoMachDan', price: 35 }, { id: 'thanhTamDan', price: 70 },
      { id: 'trucCoDan', price: 380, req: [C.minLevel(4)], lockedText: 'Cần Luyện Khí Viên Mãn' },
    ],
  },
  {
    id: 'bachBaoLau', name: 'Bách Bảo Lâu', currency: 'linhThach', faction: 'vongNguyet', buys: true,
    items: [
      { id: 'hoiKhiDan' }, { id: 'hoiLinhDan' }, { id: 'daiHoanDan' }, { id: 'giaiDocDan' }, { id: 'tuKhiDan' }, { id: 'hoMachDan' },
      { id: 'thanhDongKinh' }, { id: 'thanhNgocBoi' }, { id: 'mocTram' },
      { id: 'hoTamPhu', req: [C.minLevel(3)], lockedText: 'Cần Luyện Khí Hậu Kỳ' },
      { id: 'truyPhongHai', req: [C.minLevel(3)], lockedText: 'Cần Luyện Khí Hậu Kỳ' },
    ],
  },
  {
    id: 'thietTuong', name: 'Thiết Tượng Phô', currency: 'linhThach', faction: 'vongNguyet', buys: true,
    items: [
      { id: 'kiemSat' }, { id: 'daoSat' }, { id: 'hoTrao' }, { id: 'trucPhien' }, { id: 'tungMocTruong' }, { id: 'thuBiGiap' }, { id: 'giayDa' },
      { id: 'huyenGiap', req: [C.minLevel(4)], lockedText: 'Cần Luyện Khí Viên Mãn' },
      { id: 'lietHoaPhien', req: [C.minLevel(4)], lockedText: 'Cần Luyện Khí Viên Mãn' },
    ],
  },
  {
    id: 'duocPhong', name: 'Dược Phòng Dược Vương Cốc', currency: 'linhThach', faction: 'duocVuong', buys: true,
    items: [
      { id: 'hoiKhiDan' }, { id: 'hoiLinhDan' }, { id: 'daiHoanDan' }, { id: 'giaiDocDan' }, { id: 'thanhTamDan' },
      { id: 'tinhNguyenDan', req: [C.favor('duocVuong', '>=', 10)], lockedText: 'Cần thân thiện với Dược Vương Cốc' },
    ],
  },
  {
    id: 'thienCoCac', name: 'Thiên Cơ Các', currency: 'linhThach', faction: 'thienCo', buys: false,
    items: [
      { id: 'hoTamPhu' }, { id: 'tinhNguyenDan' },
      { id: 'bk_loiDinh', req: [C.minLevel(2)], lockedText: 'Cần Luyện Khí Trung Kỳ' },
      { id: 'ngoDaoQua', price: 800, req: [C.dao('danhVong', '>=', 20)], lockedText: 'Cần Danh Vọng ≥ 20' },
    ],
  },
  {
    id: 'hacThi', name: 'Chợ Đen', currency: 'linhThach', buys: true,
    items: [
      { id: 'daiHoanDan', price: 80 }, { id: 'tinhNguyenDan', price: 220 }, { id: 'xichHoaHoLo' },
      { id: 'bk_huyetSat', price: 700 }, { id: 'trucCoDan', price: 900, req: [C.minLevel(3)], lockedText: 'Cần Luyện Khí Hậu Kỳ' },
    ],
  },
];

export const SHOPS: Record<string, ShopDef> = Object.fromEntries(LIST.map((s) => [s.id, s]));

export function getShop(id: string): ShopDef {
  const s = SHOPS[id];
  if (!s) throw new Error(`Unknown shop ${id}`);
  return s;
}
