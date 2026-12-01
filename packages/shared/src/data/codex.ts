import type { CodexCategory, CodexEntry } from './types.js';

/**
 * Vô Tự Thiên Thư — "dần ghi lại quy luật của thế giới".
 * Mục `mon.<id>` (sinh linh) và `cp.<id>` (công pháp) được tạo tự động từ dữ liệu quái/công pháp.
 */
const LIST: CodexEntry[] = [
  { id: 'td_thienThu', cat: 'thienDia', title: 'Vô Tự Thiên Thư', text: 'Cuốn sách không chữ tìm thấy trong Miếu Sơn Thần. Người khác cầm thì chỉ thấy trang trắng. Với ngươi, mỗi khi hiểu thêm về thế giới, trang sách lại hiện thêm một dòng.' },
  { id: 'td_canhGioi', cat: 'thienDia', title: 'Cảnh Giới', text: 'Phàm Nhân → Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp → Phi Thăng. Sau Phi Thăng: Chân Tiên, Kim Tiên, Đại La, Tiên Vương, Tiên Đế. Mỗi cảnh giới chia Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Viên Mãn. Đại cảnh giới phải vượt Thiên Kiếp.' },
  { id: 'td_nguHanh', cat: 'thienDia', title: 'Ngũ Hành Tương Khắc', text: 'Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim. Lôi khắc Thủy và Phong, bị Thổ khắc. Băng khắc Mộc, bị Hỏa khắc. Phong khắc Thổ. Đánh đúng hệ khắc: sát thương ×1.3; đánh vào hệ khắc mình: ×0.8.' },
  { id: 'td_linhCan', cat: 'thienDia', title: 'Linh Căn', text: 'Linh căn quyết định tốc độ tu luyện, công pháp tương thích và uy lực nguyên tố. Linh căn biến dị (Phong, Lôi, Băng) mạnh hơn ở hệ của mình nhưng tu luyện chậm và kén công pháp — không linh căn nào mạnh tuyệt đối.' },
  { id: 'td_daoTam', cat: 'thienDia', title: 'Đạo Tâm', text: 'Không ai sinh ra là chính hay tà. Cứu người, cướp của, giết kẻ vô tội, giúp yêu tộc, tu ma công — mọi lựa chọn đều khắc vào đạo tâm, và thế giới sẽ đối xử với ngươi theo đó.' },
  { id: 'td_huyetLien', cat: 'thienDia', title: 'Huyết Liên Ấn', text: 'Ấn ký đóa sen máu — dấu hiệu giao dịch của Huyết Ma Tông. Thứ gì mang ấn này đều được trả bằng máu, sớm hay muộn.' },
  { id: 'td_toHuan', cat: 'thienDia', title: 'Tổ Huấn Thanh Vân', text: '"Hộ thương sinh, trảm yêu tà, thủ thiên môn." Ba chữ cuối đã bị cạo mờ trên bia. Không ai trong tông giải thích được vì sao.' },
  { id: 'td_phongAn', cat: 'thienDia', title: 'Thượng Cổ Kỷ — Trang Bị Xé', text: 'Các giới vốn thông nhau: tiên nhân hạ phàm, phàm nhân phi thăng, yêu ma qua lại. Rồi có kẻ đóng Thiên Môn. Thọ nguyên tu sĩ chỉ còn một phần mười. Chư tông biết, nhưng không nói — vì kẻ đóng cửa đã hứa với họ một điều.' },
  { id: 'td_nhanQua', cat: 'thienDia', title: 'Nhân Quả', text: 'Sợi dây vô hình nối mọi việc ngươi làm. Thiên Thư không phán xét thiện ác — nó chỉ ghi lại. Và mọi thứ được ghi lại, đều có ngày được đòi lại.' },
  { id: 'td_boiToan', cat: 'thienDia', title: 'Quẻ Thiên Địa Bĩ', text: '"Trời đất không giao, vạn vật không thông." Mù Lão Đạo nói ngươi đang cầm chìa khóa mà không biết.' },
  { id: 'td_thienMon', cat: 'thienDia', title: 'Thiên Môn Không Tự Đóng', text: 'Dòng chữ khắc bằng máu trên tấm bia cuối cùng của Táng Tiên Cốc. Các giới từng thông nhau. Có kẻ đã đóng cánh cửa ấy — và kẻ đó vẫn còn đây.' },
  { id: 'bc_tangTien', cat: 'biCanh', title: 'Táng Tiên Cốc', text: 'Bí cảnh thượng cổ sau cổ môn phía đông Hắc Phong Sơn. Chỉ mở vào đêm trăng tròn của những năm linh khí dâng cao. Tương truyền nơi đây chôn một vị tiên nhân đã cố giữ Thiên Môn mở.' },
  { id: 'bc_coMon', cat: 'biCanh', title: 'Cổ Môn Hắc Phong', text: '"Táng tiên chi địa. Môn hậu hữu môn." — Đất chôn tiên. Sau cửa còn có cửa.' },
  { id: 'bc_nguHanhTran', cat: 'biCanh', title: 'Ngũ Hành Trận', text: 'Trận pháp canh giữ tầng giữa Táng Tiên Cốc. Thuận theo vòng tương sinh — Kim, Thủy, Mộc, Hỏa, Thổ — thì cửa mở.' },
  { id: 'bc_kiemTrung', cat: 'biCanh', title: 'Kiếm Trủng', text: 'Hàng vạn thanh kiếm gãy cắm trên đất đá. Mỗi thanh từng thuộc về một kiếm tu đã chết khi giữ cửa. Kiếm hồn của họ vẫn chưa tan.' },
  { id: 'bc_huyetTran', cat: 'biCanh', title: 'Huyết Trận', text: 'Trận pháp nuôi bằng máu và hồn tu sĩ Luyện Khí, dùng để làm tan phong ấn Thiên Môn. Kẻ bày trận phải trả giá bằng thọ nguyên.' },
  { id: 'cv_diVat', cat: 'coVat', title: 'Di Vật Tiền Nhân', text: 'Mảnh ngọc phù khắc một nét của chữ "門". Ba mảnh ghép lại thành một chữ hoàn chỉnh.' },
  { id: 'cv_thienMonPhu', cat: 'coVat', title: 'Thiên Môn Phù', text: 'Ba mảnh phù ghép thành chữ 門 rồi tan biến, để lại Trấn Ma Tháp. Tiền nhân nói: "Kẻ đến sau, hãy gom chúng lại" — như thể họ biết sẽ có người đến.' },
  { id: 'nv_huyetY', cat: 'nhanVat', title: 'Huyết Y Nhân', text: 'Kẻ mặc áo đỏ như máu, đeo mặt nạ, đi cùng xe chở đệ tử Thanh Vân bị bắt. Linh áp khiến lão thợ săn không dám thở.' },
  { id: 'nv_bachNgung', cat: 'nhanVat', title: 'Bạch Ngưng', text: 'Con gái tộc trưởng Hồ tộc vùng Hắc Phong Sơn. Nàng nói: nếu ngươi tới Yêu Giới, hãy nhắc tên nàng.' },
  { id: 'nv_thaiThuong', cat: 'nhanVat', title: 'Thái Thượng…?', text: 'Lời cuối cùng của Mạc Huyền trước khi ấn huyết liên thiêu đốt tâm mạch hắn. Ở Thanh Vân Tông, chỉ có một người mang danh hiệu "Thái Thượng".' },
  { id: 'sl_hacPhong', cat: 'sinhLinh', title: 'Bản Đồ Săn Bắn Hắc Phong', text: 'Bắc: hang sói, Huyết Nhãn Lang Vương. Đông bắc: khoáng mạch, dơi hút máu. Đông nam: Hắc Phong Trại. Tây nam: đầm độc, Mãng Vương. Nam: bãi tha ma — đêm có âm hồn. Đông: cổ môn đá.' },
];

export const ZONE_LORE: Record<string, string> = {
  thanhHa: 'Ngôi làng ven dòng Thanh Hà dưới chân Thanh Vân Tông. Người làng sống bằng ruộng lúa và nghề săn. Cây đa đầu làng đã đứng đó lâu hơn cả trí nhớ của người già nhất.',
  thanhVan: 'Đại tông Chính đạo trên đỉnh núi giữa biển mây. Ba nghìn bậc Thiên Thê nối sơn môn với nhân gian. Kiếm khí Thanh Vân trấn giữ vùng này đã ngàn năm.',
  hacPhong: 'Núi rừng u ám phía đông Thanh Hà. Gió núi mang theo mùi lưu huỳnh. Yêu thú, sơn tặc, tà tu — và một cổ môn bằng đá không ai mở được.',
  vongNguyet: 'Thành trì thương mại phía nam. Vọng Nguyệt Lâu cao chín tầng, đêm rằm người ta lên đó ngắm trăng. Dưới ánh trăng ấy, chợ đen cũng mở cửa.',
  tangTien: 'Bí cảnh thượng cổ. Linh khí đậm đặc gấp mấy lần Phàm Giới, và mọi thứ ở đây đều đã chết từ vạn năm trước — chỉ là chúng chưa biết điều đó.',
  doKiep: 'Đài đá lơ lửng giữa tầng mây kiếp. Không ai biết mình đã tới đây bằng cách nào — chỉ biết phải sống sót để rời đi.',
};

export const CODEX: Record<string, CodexEntry> = Object.fromEntries(LIST.map((e) => [e.id, e]));

export const CODEX_CATEGORIES: Record<CodexCategory, string> = {
  thienDia: 'Thiên Địa',
  sinhLinh: 'Sinh Linh',
  congPhap: 'Công Pháp',
  biCanh: 'Bí Cảnh',
  coVat: 'Cổ Vật',
  nhanVat: 'Nhân Vật',
};
