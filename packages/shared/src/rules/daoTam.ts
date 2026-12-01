/** Hệ thống Đạo Tâm — không chọn phe; hành động định hình con đường. */

export type DaoTamAxis = 'chinhDao' | 'hacDao' | 'satNghiep' | 'danhVong' | 'nhanQua' | 'maKhi';

export const DAO_TAM_AXES: readonly DaoTamAxis[] = ['chinhDao', 'hacDao', 'satNghiep', 'danhVong', 'nhanQua', 'maKhi'];

export interface DaoTamAxisInfo {
  name: string;
  desc: string;
  color: string;
  /** Axis is hidden in the UI until this flag is set (e.g. revealed by Thiên Thư). */
  hiddenUntilFlag?: string;
}

export const DAO_TAM_INFO: Record<DaoTamAxis, DaoTamAxisInfo> = {
  chinhDao: { name: 'Chính Đạo', desc: 'Trật tự, danh dự, bảo vệ kẻ yếu.', color: '#e8d9a8' },
  hacDao: { name: 'Hắc Đạo', desc: 'Sức mạnh, tự do, lợi ích của bản thân.', color: '#9a7bd6' },
  satNghiep: { name: 'Sát Nghiệp', desc: 'Máu của kẻ không đáng chết sẽ đeo bám ngươi.', color: '#d0453b' },
  danhVong: { name: 'Danh Vọng', desc: 'Thiên hạ biết đến ngươi bao nhiêu.', color: '#e6b85c' },
  nhanQua: {
    name: 'Nhân Quả', desc: 'Mọi duyên ngươi gieo đều sẽ quay về — Thiên Thư ghi lại tất cả.',
    color: '#7fd1c3', hiddenUntilFlag: 'codex.nhanQua',
  },
  maKhi: { name: 'Ma Khí', desc: 'Ma công ăn mòn linh căn, nhưng ban cho sức mạnh.', color: '#b0305a' },
};

export type FactionId =
  | 'thanhHa' | 'thanhVan' | 'vongNguyet' | 'hacPhongTrai'
  | 'yeuToc' | 'thienCo' | 'duocVuong' | 'huyetMa';

export interface FactionInfo {
  name: string;
  desc: string;
  hidden?: boolean;
}

export const FACTIONS: Record<FactionId, FactionInfo> = {
  thanhHa: { name: 'Thanh Hà Thôn', desc: 'Ngôi làng ven sông nơi ngươi lớn lên.' },
  thanhVan: { name: 'Thanh Vân Kiếm Tông', desc: 'Đại tông Chính đạo trấn giữ vùng Thanh Hà.' },
  vongNguyet: { name: 'Vọng Nguyệt Thành', desc: 'Thành trì thương mại sầm uất phía nam.' },
  hacPhongTrai: { name: 'Hắc Phong Trại', desc: 'Sơn tặc chiếm cứ Hắc Phong Sơn.' },
  yeuToc: { name: 'Yêu Tộc', desc: 'Những sinh linh khai mở linh trí trong rừng sâu.' },
  thienCo: { name: 'Thiên Cơ Các', desc: 'Bán tin tức, đoán thiên cơ — không đứng về phe nào.' },
  duocVuong: { name: 'Dược Vương Cốc', desc: 'Y đạo thế gia, cứu người không hỏi chính tà.' },
  huyetMa: { name: 'Huyết Ma Tông', desc: 'Hắc đạo đại tông — tên tuổi khiến trẻ con nín khóc.', hidden: true },
};

export const FACTION_IDS = Object.keys(FACTIONS) as FactionId[];

export function favorTier(v: number): { name: string; color: string } {
  if (v <= -50) return { name: 'Thù Địch', color: '#d0453b' };
  if (v < 0) return { name: 'Lạnh Nhạt', color: '#c98a5a' };
  if (v < 30) return { name: 'Trung Lập', color: '#c9c1ae' };
  if (v < 60) return { name: 'Thân Thiện', color: '#8fcf8a' };
  if (v < 90) return { name: 'Kính Trọng', color: '#6fc3e0' };
  return { name: 'Sùng Bái', color: '#e6b85c' };
}

export function daoTamTitle(d: Record<DaoTamAxis, number>): { title: string; desc: string } {
  const { chinhDao: c, hacDao: h, satNghiep: s, maKhi: m } = d;
  if (s >= 50) return { title: 'Sát Tinh', desc: 'Tay nhuốm quá nhiều máu — người đời tránh xa.' };
  if (m >= 30) return { title: 'Ma Đạo Tân Tú', desc: 'Ma khí quấn thân, chính đạo coi là dị loại.' };
  if (c >= 20 && h >= 20 && Math.abs(c - h) < Math.max(c, h) * 0.5) {
    return { title: 'Bán Chính Bán Tà', desc: 'Không ai đoán được ngươi sẽ rút kiếm vì điều gì.' };
  }
  if (c >= 60 && c > h * 2) return { title: 'Chính Đạo Hiệp Khách', desc: 'Danh hiệp vang xa, kẻ yếu tìm đến nương nhờ.' };
  if (c >= 15 && c > h * 1.5) return { title: 'Thiếu Hiệp', desc: 'Lòng mang chính khí, hành sự quang minh.' };
  if (h >= 60 && h > c * 2) return { title: 'Hắc Đạo Kiêu Hùng', desc: 'Không tin quy tắc, chỉ tin vào nắm đấm của mình.' };
  if (h >= 15 && h > c * 1.5) return { title: 'Tà Khách', desc: 'Hành sự tùy tâm, lợi ích đặt lên đầu.' };
  return { title: 'Vô Danh Tán Nhân', desc: 'Con đường của ngươi vẫn chưa thành hình.' };
}
