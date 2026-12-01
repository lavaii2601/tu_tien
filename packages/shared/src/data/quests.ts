import { A } from '../logic/actions.js';
import { C } from '../logic/conditions.js';
import type { QuestDef } from './types.js';

/**
 * Chương I — Thanh Hà Khởi Duyên.
 * Main quests (mq) chain through `next`; side quests (sq) are offered by NPCs.
 */
const MAIN: QuestDef[] = [
  {
    id: 'mq01', name: 'Thanh Hà Sơ Tỉnh', kind: 'main', chapter: 1, giver: 'truongThon',
    desc: 'Một buổi sáng bình thường ở Thanh Hà Thôn. Trưởng thôn Lý lão nhắn ngươi tới quảng trường.',
    steps: [{ text: 'Gặp Trưởng thôn Lý lão ở quảng trường làng', obj: [{ type: 'talk', npc: 'truongThon', dialogue: 'mq01_talk' }], hint: { zone: 'thanhHa', x: 22, y: 32 } }],
    rewards: [A.stones(10)], next: 'mq02',
  },
  {
    id: 'mq02', name: 'Linh Thảo Cho Dược Bà', kind: 'main', chapter: 1, giver: 'duocBa',
    desc: 'Tần Dược Bà cần linh thảo để bào chế thuốc trị thương cho dân làng.',
    steps: [
      { text: 'Hái 3 Linh Thảo trong rừng trúc phía tây', obj: [{ type: 'collect', item: 'linhThao', count: 3 }], hint: { zone: 'thanhHa', x: 7, y: 27 } },
      { text: 'Mang Linh Thảo về cho Tần Dược Bà', obj: [{ type: 'deliver', item: 'linhThao', count: 3, npc: 'duocBa', dialogue: 'mq02_turnin' }], hint: { zone: 'thanhHa', x: 30.6, y: 27.2 } },
    ],
    rewards: [A.item('hoiKhiDan', 3), A.favor('thanhHa', 5)], next: 'mq03',
  },
  {
    id: 'mq03', name: 'Đêm Lang Tập', kind: 'main', chapter: 1,
    desc: 'Đêm xuống, bầy sói từ Hắc Phong Sơn tràn vào làng. Chưa từng có chuyện như vậy.',
    steps: [
      { text: 'Đánh đuổi bầy sói trong làng (dùng chuột trái để đánh, Space để né)', obj: [{ type: 'kill', target: 'daLang', count: 4 }], hint: { zone: 'thanhHa', x: 26, y: 31 } },
      { text: 'Chạy tới Miếu Sơn Thần phía tây nam làng', obj: [{ type: 'reach', zone: 'thanhHa', x: 11.6, y: 44.6, r: 3 }], hint: { zone: 'thanhHa', x: 11.6, y: 44.6 } },
    ],
    rewards: [A.dao('chinhDao', 3)], next: 'mq04',
  },
  {
    id: 'mq04', name: 'Vô Tự Thiên Thư', kind: 'main', chapter: 1,
    desc: 'Trong miếu cổ, có thứ gì đó đang phát sáng dưới lớp bụi thần án.',
    steps: [
      { text: 'Xem xét thần án trong Miếu Sơn Thần', obj: [{ type: 'interact', target: 'th_altar' }], hint: { zone: 'thanhHa', x: 10.4, y: 45.2 } },
      { text: 'Dẫn khí nhập thể: nhấn T để tọa thiền, cảm nhận linh khí', obj: [{ type: 'flag', key: 'tut.meditate' }], onDone: [A.event('spawnPackLeader')] },
      { text: 'Đánh bại Lang Đầu Đàn (Q: Linh Khí Đạn)', obj: [{ type: 'kill', target: 'langDauDan', count: 1 }] },
    ],
    rewards: [A.tuVi(30), A.event('langSuongArrives')], next: 'mq05',
  },
  {
    id: 'mq05', name: 'Tiên Duyên', kind: 'main', chapter: 1,
    desc: 'Một nữ tu sĩ áo trắng ngự kiếm từ trời cao đáp xuống.',
    steps: [
      { text: 'Nói chuyện với nữ tu sĩ áo trắng', obj: [{ type: 'talk', npc: 'langSuong', dialogue: 'mq05_langSuong' }] },
      { text: 'Báo bình an cho Trưởng thôn', obj: [{ type: 'talk', npc: 'truongThon', dialogue: 'mq05_chief' }], hint: { zone: 'thanhHa', x: 22, y: 32 } },
      { text: 'Lên Thanh Vân Tông (lối ra phía bắc làng, qua cầu)', obj: [{ type: 'reach', zone: 'thanhVan' }], hint: { zone: 'thanhHa', x: 26, y: 1 } },
    ],
    rewards: [A.favor('thanhVan', 5)], next: 'mq06',
  },
  {
    id: 'mq06', name: 'Khảo Hạch Nhập Môn', kind: 'main', chapter: 1,
    desc: 'Thanh Vân Tông mở khảo hạch thu nhận đệ tử. Linh căn của ngươi sẽ được trắc nghiệm.',
    steps: [
      { text: 'Gặp Ôn trưởng lão ở Khảo Hạch Đài (phía tây quảng trường)', obj: [{ type: 'talk', npc: 'onTruongLao', dialogue: 'mq06_on1' }], hint: { zone: 'thanhVan', x: 15.6, y: 39.4 } },
      { text: 'Trắc nghiệm linh căn', obj: [{ type: 'flag', key: 'sect.root' }], onDone: [A.event('sectTrial')] },
      { text: 'Đánh bại 3 Khảo Hạch Khôi Lỗi trên đài', obj: [{ type: 'kill', target: 'khoiLoiThu', count: 3 }], hint: { zone: 'thanhVan', x: 12, y: 41 } },
      { text: 'Báo cáo với Ôn trưởng lão', obj: [{ type: 'talk', npc: 'onTruongLao', dialogue: 'mq06_on2' }] },
    ],
    rewards: [A.sect('thanhVan', 'member', 0), A.item('thanhVanLenh'), A.item('ngoaiMonBao'), A.stones(30), A.favor('thanhVan', 10), A.flag('sect.joined'), A.respawn('thanhVan', 'plaza')],
    next: 'mq07',
  },
  {
    id: 'mq07', name: 'Ngoại Môn Đệ Tử', kind: 'main', chapter: 1,
    desc: 'Đệ tử mới được tới Tàng Kinh Các chọn một bộ công pháp nhập môn.',
    steps: [
      { text: 'Tới Tàng Kinh Các gặp Cố lão, chọn công pháp nhập môn', obj: [{ type: 'flag', key: 'sect.freeTech' }], hint: { zone: 'thanhVan', x: 18.6, y: 34.6 } },
      { text: 'Ghi danh ở Nhiệm Vụ Đường (Trần chấp sự)', obj: [{ type: 'talk', npc: 'tranChapSu', dialogue: 'mq07_tran' }], hint: { zone: 'thanhVan', x: 25.2, y: 43.6 } },
    ],
    rewards: [A.contrib(20), A.insight(1)], next: 'mq08',
  },
  {
    id: 'mq08', name: 'Những Người Không Trở Về', kind: 'main', chapter: 1,
    desc: 'Mấy tháng nay, nhiều ngoại môn đệ tử đi làm nhiệm vụ rồi không bao giờ trở lại.',
    steps: [
      { text: 'Hàn Thạch ở khu ký túc ngoại môn muốn gặp ngươi', obj: [{ type: 'talk', npc: 'hanThach', dialogue: 'mq08_han1' }], hint: { zone: 'thanhVan', x: 38.2, y: 42.8 } },
      { text: 'Lục rương đồ của Hàn Phong cạnh ký túc', obj: [{ type: 'flag', key: 'mq08.letter' }], hint: { zone: 'thanhVan', x: 42.4, y: 47.6 } },
      { text: 'Hỏi Mạc chấp sự về nhiệm vụ cuối cùng của Hàn Phong', obj: [{ type: 'talk', npc: 'macChapSu', dialogue: 'mq08_mac' }], hint: { zone: 'thanhVan', x: 33.4, y: 43.4 } },
      { text: 'Kể lại cho Hàn Thạch', obj: [{ type: 'talk', npc: 'hanThach', dialogue: 'mq08_han2' }] },
    ],
    rewards: [A.contrib(20), A.tuVi(40)], next: 'mq09',
  },
  {
    id: 'mq09', name: 'Bóng Tối Hắc Phong', kind: 'main', chapter: 1,
    desc: 'Hàn Phong mất tích ở Hắc Phong Sơn. Lão thợ săn sống trong núi có thể đã thấy điều gì đó.',
    steps: [
      { text: 'Tìm thợ săn Lão Mộc ở Hắc Phong Sơn', obj: [{ type: 'talk', npc: 'thoSan', dialogue: 'mq09_hunter' }], hint: { zone: 'hacPhong', x: 14.4, y: 29.2 } },
      { text: 'Điều tra chiếc xe đổ phía nam ngã ba', obj: [{ type: 'flag', key: 'mq09.token' }], hint: { zone: 'hacPhong', x: 21.2, y: 39.4 } },
      { text: 'Lần theo dấu vết tới Hắc Phong Trại — hạ 6 sơn tặc', obj: [{ type: 'kill', target: ['sonTac', 'sonTacCung'], count: 6, label: 'Sơn tặc' }], hint: { zone: 'hacPhong', x: 38, y: 45 } },
    ],
    rewards: [A.tuVi(60), A.stones(40)], next: 'mq10',
  },
  {
    id: 'mq10', name: 'Trại Chủ Hắc Phong', kind: 'main', chapter: 1,
    desc: 'Kẻ đứng sau những vụ bắt cóc đang ở trong Hắc Phong Trại.',
    steps: [
      { text: 'Đánh bại Trại chủ Đồ Cương', obj: [{ type: 'kill', target: 'traiChu', count: 1 }], hint: { zone: 'hacPhong', x: 50, y: 46.5 } },
      { text: 'Quyết định số phận Đồ Cương', obj: [{ type: 'flag', key: 'mq10.choice' }] },
    ],
    rewards: [A.tuVi(120), A.dao('danhVong', 10)], next: 'mq11',
  },
  {
    id: 'mq11', name: 'Mật Thư Huyết Liên', kind: 'main', chapter: 1,
    desc: 'Mật thư đóng ấn huyết liên. Trong tông có người không đáng tin — chỉ có thể nhờ Cố lão.',
    steps: [{ text: 'Đem mật thư tới Cố lão ở Tàng Kinh Các', obj: [{ type: 'talk', npc: 'coLao', dialogue: 'mq11_coLao' }], hint: { zone: 'thanhVan', x: 18.6, y: 34.6 } }],
    rewards: [A.codex('td_huyetLien'), A.insight(1)], next: 'mq12',
  },
  {
    id: 'mq12', name: 'Vọng Nguyệt Thành', kind: 'main', chapter: 1,
    desc: 'Thiên Cơ Các biết mọi chuyện ở Vọng Nguyệt Thành — với một cái giá.',
    steps: [{ text: 'Tìm Mặc Vấn của Thiên Cơ Các ở Vọng Nguyệt Thành', obj: [{ type: 'flag', key: 'mq12.info' }], hint: { zone: 'vongNguyet', x: 31, y: 17 } }],
    rewards: [A.codex('bc_tangTien')], next: 'mq13',
  },
  {
    id: 'mq13', name: 'Hương Dẫn Hồn', kind: 'main', chapter: 1,
    desc: 'Dẫn Hồn Hương được bán ra từ Dược Phòng. Sổ sách sẽ cho biết ai là người mua.',
    steps: [
      { text: 'Lấy sổ sách của Dược Phòng (Tô Vãn Tình)', obj: [{ type: 'collect', item: 'soSach', count: 1 }], hint: { zone: 'vongNguyet', x: 25.2, y: 16.6 } },
      { text: 'Đem sổ sách về cho Cố lão', obj: [{ type: 'talk', npc: 'coLao', dialogue: 'mq13_coLao' }], hint: { zone: 'thanhVan', x: 18.6, y: 34.6 } },
    ],
    rewards: [A.tuVi(150), A.insight(1)], next: 'mq14',
  },
  {
    id: 'mq14', name: 'Trúc Cơ Chi Kiếp', kind: 'main', chapter: 1,
    desc: 'Táng Tiên Cốc sắp mở. Không đạt Trúc Cơ, ngươi chỉ là con kiến trước Mạc Huyền.',
    steps: [
      { text: 'Tu luyện tới Luyện Khí Viên Mãn', obj: [{ type: 'level', value: 4 }] },
      { text: 'Có được Trúc Cơ Đan (Lăng Sương, Đan Phòng hoặc chợ đen)', obj: [{ type: 'collect', item: 'trucCoDan', count: 1 }] },
      { text: 'Đột phá Trúc Cơ: tích đầy tu vi, mở bảng Tu Luyện (phím C) và vượt Thiên Kiếp', obj: [{ type: 'level', value: 5 }] },
    ],
    rewards: [A.insight(2), A.dao('danhVong', 10)], next: 'mq15',
  },
  {
    id: 'mq15', name: 'Táng Tiên Cốc Khai Mở', kind: 'main', chapter: 1,
    desc: 'Cổ môn ở Hắc Phong Sơn đã mở. Mạc Huyền xin dẫn đoàn đệ tử vào bí cảnh.',
    steps: [
      { text: 'Trở về Thanh Vân Tông gặp Lăng Sương', obj: [{ type: 'talk', npc: 'langSuong', dialogue: 'mq15_ls' }], hint: { zone: 'thanhVan', x: 30.2, y: 34.2 } },
      { text: 'Vào Táng Tiên Cốc qua cổ môn phía đông Hắc Phong Sơn', obj: [{ type: 'reach', zone: 'tangTien' }], hint: { zone: 'hacPhong', x: 59, y: 30 } },
      { text: 'Gặp đoàn đệ tử ở lối vào bí cảnh', obj: [{ type: 'talk', npc: 'macChapSu', dialogue: 'mq15_mac' }] },
      { text: 'Giải Ngũ Hành Trận — kích hoạt các trụ theo đúng thứ tự', obj: [{ type: 'flag', key: 'tt.puzzle' }], hint: { zone: 'tangTien', x: 20, y: 41 } },
    ],
    rewards: [A.tuVi(200)], next: 'mq16',
  },
  {
    id: 'mq16', name: 'Huyết Trận', kind: 'main', chapter: 1,
    desc: 'Mùi máu từ tầng sâu nhất của cốc. Những đệ tử mất tích… đã ở đây từ đầu.',
    steps: [
      { text: 'Tiến vào Kiếm Trủng', obj: [{ type: 'reach', zone: 'tangTien', x: 20, y: 58, r: 4 }], hint: { zone: 'tangTien', x: 20, y: 58 } },
      { text: 'Tìm và đánh bại Mạc Huyền ở Huyết Trận', obj: [{ type: 'kill', target: 'macHuyen', count: 1 }], hint: { zone: 'tangTien', x: 20, y: 72 } },
      { text: 'Quyết định số phận Mạc Huyền', obj: [{ type: 'flag', key: 'mq16.choice' }] },
    ],
    rewards: [A.tuVi(300), A.insight(1)], next: 'mq17',
  },
  {
    id: 'mq17', name: 'Thiên Môn Không Tự Đóng', kind: 'main', chapter: 1,
    desc: 'Sau huyết trận là một cánh cửa vạn năm chưa ai bước qua.',
    steps: [
      { text: 'Tiến vào Thiên Môn Điện', obj: [{ type: 'reach', zone: 'tangTien', x: 20, y: 92, r: 4 }], hint: { zone: 'tangTien', x: 20, y: 92 } },
      { text: 'Đánh bại Vô Danh Kiếm Linh', obj: [{ type: 'kill', target: 'kiemLinh', count: 1 }] },
      { text: 'Đọc tấm bia cổ', obj: [{ type: 'flag', key: 'chapter2' }], hint: { zone: 'tangTien', x: 20, y: 101 } },
    ],
    rewards: [A.insight(2)],
  },
];

const SIDE: QuestDef[] = [
  /* Thanh Hà Thôn */
  {
    id: 'sq01', name: 'Quặng Cho Thợ Rèn', kind: 'side', chapter: 1, giver: 'thoRen', offer: 'sq01_offer', req: [C.flag('pro.done')],
    desc: 'Vương Đại Chùy cần quặng sắt để rèn binh khí phòng thân cho dân làng.',
    steps: [
      { text: 'Đào 5 Thiết Khoáng ở khoáng mạch Hắc Phong Sơn', obj: [{ type: 'collect', item: 'thietQuang', count: 5 }], hint: { zone: 'hacPhong', x: 52, y: 12 } },
      { text: 'Giao quặng cho Vương Đại Chùy', obj: [{ type: 'deliver', item: 'thietQuang', count: 5, npc: 'thoRen', dialogue: 'sq01_turnin' }] },
    ],
    rewards: [A.favor('thanhHa', 5), A.stones(20)],
  },
  {
    id: 'sq02', name: 'Tiểu Bạch Đi Lạc', kind: 'side', chapter: 1, giver: 'aNhi', offer: 'sq02_offer', req: [C.flag('pro.done')],
    desc: 'Con mèo trắng của Bé Nhị chạy vào rừng trúc từ đêm sói tập kích.',
    steps: [
      { text: 'Tìm Tiểu Bạch trong rừng trúc phía tây', obj: [{ type: 'flag', key: 'sq02.found' }], hint: { zone: 'thanhHa', x: 4.6, y: 21.4 } },
      { text: 'Trở lại gặp Bé Nhị', obj: [{ type: 'talk', npc: 'aNhi', dialogue: 'sq02_end' }] },
    ],
    rewards: [A.favor('thanhHa', 3)],
  },
  {
    id: 'sq03', name: 'Món Nợ Của Liễu Thị', kind: 'side', chapter: 1, giver: 'quaPhu', offer: 'sq03_offer', req: [C.flag('pro.done')],
    desc: 'Cường Ba đòi Liễu thị trả món nợ cờ bạc của người chồng quá cố.',
    steps: [
      { text: 'Giải quyết chuyện với Cường Ba', obj: [{ type: 'flag', key: 'sq03.resolved' }], hint: { zone: 'thanhHa', x: 16.4, y: 36.6 } },
      { text: 'Báo lại với Liễu thị', obj: [{ type: 'talk', npc: 'quaPhu', dialogue: 'sq03_end' }] },
    ],
    rewards: [A.favor('thanhHa', 6), A.item('hoiKhiDan', 2)],
  },
  {
    id: 'sq04', name: 'Lang Hoạn', kind: 'side', chapter: 1, giver: 'truongThon', offer: 'sq04_offer', req: [C.flag('pro.done')],
    desc: 'Bầy sói vẫn lảng vảng quanh Hắc Phong Sơn. Lý lão muốn chúng không dám bén mảng về làng nữa.',
    steps: [
      { text: 'Diệt 8 con sói ở Hắc Phong Sơn', obj: [{ type: 'kill', target: ['daLang', 'hacPhongLang'], count: 8, label: 'Sói' }], hint: { zone: 'hacPhong', x: 13, y: 19 } },
      { text: 'Báo với Lý lão', obj: [{ type: 'talk', npc: 'truongThon', dialogue: 'sq04_end' }] },
    ],
    rewards: [A.stones(60), A.favor('thanhHa', 8), A.tuVi(40)],
  },
  {
    id: 'sq05', name: 'Huyết Nhãn Lang Vương', kind: 'side', chapter: 1, giver: 'thoSan', offer: 'sq05_offer', req: [C.minLevel(2)],
    desc: 'Con sói chúa mắt đỏ chính là kẻ đã lùa bầy sói xuống Thanh Hà Thôn.',
    steps: [
      { text: 'Hạ Huyết Nhãn Lang Vương trong hang sói phía bắc', obj: [{ type: 'kill', target: 'langVuong', count: 1 }], hint: { zone: 'hacPhong', x: 20, y: 10 } },
      { text: 'Báo với Lão Mộc', obj: [{ type: 'talk', npc: 'thoSan', dialogue: 'sq05_end' }] },
    ],
    rewards: [A.stones(120), A.dao('danhVong', 8), A.favor('thanhHa', 10), A.item('langNhaSao')],
  },
  /* Thanh Vân Tông */
  {
    id: 'sq07', name: 'Tông Vụ: Thanh Trừ Yêu Lang', kind: 'sect', chapter: 1, giver: 'tranChapSu', offer: 'sq07_offer', req: [C.member()],
    desc: 'Nhiệm Vụ Đường treo thưởng diệt Hắc Phong Lang quấy nhiễu thương lộ.',
    steps: [
      { text: 'Diệt 6 Hắc Phong Lang', obj: [{ type: 'kill', target: 'hacPhongLang', count: 6 }], hint: { zone: 'hacPhong', x: 27, y: 15 } },
      { text: 'Báo cáo Trần chấp sự', obj: [{ type: 'talk', npc: 'tranChapSu', dialogue: 'sect_turnin' }] },
    ],
    rewards: [A.contrib(60), A.tuVi(50)],
  },
  {
    id: 'sq08', name: 'Tông Vụ: Thu Hái Linh Thảo', kind: 'sect', chapter: 1, giver: 'tranChapSu', offer: 'sq08_offer', req: [C.member()],
    desc: 'Đan Phòng thiếu linh thảo cấp thấp.',
    steps: [{ text: 'Nộp 6 Linh Thảo cho Trần chấp sự', obj: [{ type: 'deliver', item: 'linhThao', count: 6, npc: 'tranChapSu', dialogue: 'sect_turnin' }] }],
    rewards: [A.contrib(50)],
  },
  {
    id: 'sq09', name: 'Tông Vụ: Huyền Thiết', kind: 'sect', chapter: 1, giver: 'tranChapSu', offer: 'sq09_offer', req: [C.member(), C.minLevel(2)],
    desc: 'Luyện Khí Phòng cần huyền thiết để rèn phi kiếm cho đệ tử.',
    steps: [{ text: 'Nộp 3 Huyền Thiết (khoáng mạch Hắc Phong Sơn)', obj: [{ type: 'deliver', item: 'huyenThiet', count: 3, npc: 'tranChapSu', dialogue: 'sect_turnin' }], hint: { zone: 'hacPhong', x: 57, y: 14 } }],
    rewards: [A.contrib(80)],
  },
  {
    id: 'sq10', name: 'Kiếm Đài Luận Võ', kind: 'side', chapter: 1, giver: 'trieuPhongNpc', offer: 'sq10_offer', req: [C.member()],
    desc: 'Triệu Phong coi thường đệ tử xuất thân sơn thôn. Chỉ có kiếm mới khiến hắn im miệng.',
    steps: [
      { text: 'Đánh bại Triệu Phong trên Khảo Hạch Đài', obj: [{ type: 'kill', target: 'trieuPhong', count: 1 }], hint: { zone: 'thanhVan', x: 12, y: 41 } },
      { text: 'Nói chuyện với Triệu Phong', obj: [{ type: 'talk', npc: 'trieuPhongNpc', dialogue: 'sq10_end' }] },
    ],
    rewards: [A.dao('danhVong', 10), A.contrib(40), A.item('thanhNgocBoi')],
  },
  {
    id: 'sq11', name: 'Đan Phòng Tạp Dịch', kind: 'sect', chapter: 1, giver: 'danPhong', offer: 'sq11_offer', req: [C.member()],
    desc: 'Phương Dược sư huynh cần nguyên liệu luyện Thanh Tâm Đan.',
    steps: [
      {
        text: 'Mang 3 Thanh Tâm Thảo và 2 Xà Đảm (đầm lầy Hắc Phong Sơn) cho Phương Dược',
        obj: [
          { type: 'deliver', item: 'thanhTamThao', count: 3, npc: 'danPhong', dialogue: 'sq11_end' },
          { type: 'deliver', item: 'xaDam', count: 2, npc: 'danPhong', dialogue: 'sq11_end' },
        ],
        hint: { zone: 'hacPhong', x: 18, y: 50 },
      },
    ],
    rewards: [A.item('thanhTamDan'), A.item('hoiLinhDan', 3), A.contrib(40)],
  },
  {
    id: 'sq12', name: 'Thư Gửi Vọng Nguyệt', kind: 'side', chapter: 1, giver: 'langSuong', offer: 'sq12_offer', req: [C.done('mq07')],
    desc: 'Lăng Sương nhờ ngươi gửi một phong thư cho cố nhân ở Dược Vương Cốc.',
    steps: [{ text: 'Giao thư cho Tô Vãn Tình ở Dược Phòng Vọng Nguyệt Thành', obj: [{ type: 'deliver', item: 'thuLangSuong', count: 1, npc: 'toDuocSu', dialogue: 'sq12_end' }], hint: { zone: 'vongNguyet', x: 25.2, y: 16.6 } }],
    rewards: [A.item('hoiKhiDan', 5), A.favor('duocVuong', 10), A.favor('thanhVan', 3)],
  },
  {
    id: 'sq13', name: 'Tàn Quyển Thượng Cổ', kind: 'side', chapter: 1, giver: 'coLao', offer: 'sq13_offer', req: [C.done('mq11')],
    desc: 'Ba trang sách cổ thất lạc — một ở Tàng Kinh Các, một nơi mộ hoang Hắc Phong Sơn, một ở chợ đen Vọng Nguyệt.',
    steps: [
      { text: 'Tìm 3 Tàn Quyển (kệ sách sau Tàng Kinh Các, mộ không tên ở Hắc Phong Sơn, chợ đen Vọng Nguyệt)', obj: [{ type: 'collect', item: 'tanQuyen', count: 3 }] },
      { text: 'Đem Tàn Quyển cho Cố lão', obj: [{ type: 'deliver', item: 'tanQuyen', count: 3, npc: 'coLao', dialogue: 'sq13_end' }] },
    ],
    rewards: [A.insight(1), A.codex('td_phongAn')],
  },
  {
    id: 'sq14', name: 'Thăng Nội Môn', kind: 'sect', chapter: 1, giver: 'tranChapSu', offer: 'sq14_offer', req: [C.member(), C.minLevel(3)],
    desc: 'Đạt Luyện Khí Hậu Kỳ và cống hiến đủ, ngươi có thể thăng làm Nội môn đệ tử.',
    steps: [{ text: 'Nộp 150 điểm cống hiến cho Trần chấp sự để thăng Nội Môn', obj: [{ type: 'flag', key: 'sect.noiMon' }], hint: { zone: 'thanhVan', x: 25.2, y: 43.6 } }],
    rewards: [A.sect('thanhVan', 'member', 1), A.item('noiMonBao'), A.dao('danhVong', 5)],
  },
  /* Hắc Phong Sơn */
  {
    id: 'sq15', name: 'Thuốc Cho Lão Mộc', kind: 'side', chapter: 1, giver: 'thoSan', offer: 'sq15_offer', req: [C.done('mq09')],
    desc: 'Chân Lão Mộc bị sói vồ trọng thương, vết thương mưng mủ.',
    steps: [{ text: 'Mang 2 Hồi Khí Đan cho Lão Mộc', obj: [{ type: 'deliver', item: 'hoiKhiDan', count: 2, npc: 'thoSan', dialogue: 'sq15_end' }] }],
    rewards: [A.stones(40), A.favor('thanhHa', 5), A.dao('chinhDao', 3)],
  },
  {
    id: 'sq16', name: 'Bạch Hồ Cầu Cứu', kind: 'side', chapter: 1, giver: 'bachHo',
    desc: 'Một con hồ ly trắng đã khai linh trí bị tà tu săn đuổi để lấy yêu đan.',
    steps: [
      { text: 'Đánh đuổi 3 Tà Tu quanh tàn tích phía bắc', obj: [{ type: 'kill', target: 'taTu', count: 3 }], hint: { zone: 'hacPhong', x: 36, y: 13 } },
      { text: 'Trở lại gặp Bạch Hồ', obj: [{ type: 'talk', npc: 'bachHo', dialogue: 'sq16_end' }] },
    ],
    rewards: [A.item('phuocYeuThang'), A.favor('yeuToc', 20), A.dao('nhanQua', 5), A.dao('chinhDao', 4)],
  },
  {
    id: 'sq17', name: 'Huyết Sâm Đầm Độc', kind: 'side', chapter: 1, giver: 'toDuocSu', offer: 'sq17_offer', req: [C.minLevel(2)],
    desc: 'Tô Vãn Tình cần Huyết Sâm mọc trong đầm độc Hắc Phong Sơn — nơi Mãng Vương ngủ say.',
    steps: [
      { text: 'Hái 2 Huyết Sâm trong đầm lầy tây nam Hắc Phong Sơn', obj: [{ type: 'collect', item: 'huyetSam', count: 2 }], hint: { zone: 'hacPhong', x: 12, y: 54 } },
      { text: 'Giao Huyết Sâm cho Tô Vãn Tình', obj: [{ type: 'deliver', item: 'huyetSam', count: 2, npc: 'toDuocSu', dialogue: 'sq17_end' }] },
    ],
    rewards: [A.item('bk_thanhMoc'), A.favor('duocVuong', 15)],
  },
  {
    id: 'sq18', name: 'Thanh Lân Mãng Vương', kind: 'side', chapter: 1, giver: 'thoSan', offer: 'sq18_offer', req: [C.minLevel(4)],
    desc: 'Mãng xà ngàn năm dưới đầm độc đã nuốt mấy người đi rừng.',
    steps: [
      { text: 'Hạ Thanh Lân Mãng Vương', obj: [{ type: 'kill', target: 'mangVuong', count: 1 }], hint: { zone: 'hacPhong', x: 13, y: 55 } },
      { text: 'Báo với Lão Mộc', obj: [{ type: 'talk', npc: 'thoSan', dialogue: 'sq18_end' }] },
    ],
    rewards: [A.stones(150), A.dao('danhVong', 10), A.item('giaiDocDan', 3)],
  },
  /* Vọng Nguyệt Thành */
  {
    id: 'sq20', name: 'Truy Nã Tà Tu', kind: 'side', chapter: 1, giver: 'tieuDoi', offer: 'sq20_offer',
    desc: 'Tà tu luyện hắc viêm bằng tinh huyết lữ khách trên đường núi.',
    steps: [
      { text: 'Hạ 5 Tà Tu ở Hắc Phong Sơn', obj: [{ type: 'kill', target: 'taTu', count: 5 }], hint: { zone: 'hacPhong', x: 36, y: 13 } },
      { text: 'Báo với đội trưởng Tiêu Liệt', obj: [{ type: 'talk', npc: 'tieuDoi', dialogue: 'sq20_end' }] },
    ],
    rewards: [A.stones(100), A.favor('vongNguyet', 10), A.dao('chinhDao', 3)],
  },
  {
    id: 'sq21', name: 'Viên Ngọc Bị Trộm', kind: 'side', chapter: 1, giver: 'kimChuongQuy', offer: 'sq21_offer',
    desc: 'Một đứa trẻ đường phố trộm ngọc bội ở Bách Bảo Lâu.',
    steps: [
      { text: 'Tìm đứa trẻ móc túi quanh quảng trường', obj: [{ type: 'flag', key: 'sq21.resolved' }], hint: { zone: 'vongNguyet', x: 32.4, y: 27 } },
      { text: 'Trở lại gặp Kim chưởng quỹ', obj: [{ type: 'talk', npc: 'kimChuongQuy', dialogue: 'sq21_end' }] },
    ],
    rewards: [A.stones(30), A.favor('vongNguyet', 5)],
  },
  {
    id: 'sq22', name: 'Kiện Hàng Không Tên', kind: 'side', chapter: 1, giver: 'laoQuy', offer: 'sq22_offer',
    desc: 'Lão Quỷ cần người chuyển một kiện hàng tới Thanh Hà Thôn. Không hỏi, không mở.',
    steps: [{ text: 'Đưa kiện hàng cho Lão Phúc ở Thanh Hà Thôn', obj: [{ type: 'flag', key: 'sq22.done' }], hint: { zone: 'thanhHa', x: 23.4, y: 38.2 } }],
    rewards: [A.stones(60)],
  },
  {
    id: 'sq23', name: 'Đấu Trường Ngầm', kind: 'side', chapter: 1, giver: 'hacHo', offer: 'sq23_offer', req: [C.minLevel(2)],
    desc: 'Ba trận, không luật lệ. Thắng thì có tiền và danh tiếng.',
    steps: [
      { text: 'Chiến thắng 3 lượt giao đấu trong đấu trường', obj: [{ type: 'flag', key: 'arena.won' }], hint: { zone: 'vongNguyet', x: 44, y: 45 } },
      { text: 'Nhận thưởng từ Hắc Hổ', obj: [{ type: 'talk', npc: 'hacHo', dialogue: 'sq23_end' }] },
    ],
    rewards: [A.stones(150), A.dao('danhVong', 8), A.dao('hacDao', 2)],
  },
  {
    id: 'sq25', name: 'Thương Đội Gặp Nạn', kind: 'side', chapter: 1, giver: 'trieuTai', offer: 'sq25_offer',
    desc: 'Đoàn xe Triệu thị bị lợn rừng tấn công trên đường núi, hàng hóa vương vãi.',
    steps: [
      { text: 'Tìm 3 kiện hàng thương đội ở Hắc Phong Sơn (phía nam ngã ba)', obj: [{ type: 'collect', item: 'thuongHang', count: 3 }], hint: { zone: 'hacPhong', x: 29, y: 47 } },
      { text: 'Gặp Triệu Tài', obj: [{ type: 'talk', npc: 'trieuTai', dialogue: 'sq25_end' }] },
    ],
    rewards: [A.favor('vongNguyet', 5)],
  },
  /* Táng Tiên Cốc */
  {
    id: 'sq26', name: 'Di Vật Tiền Nhân', kind: 'side', chapter: 1,
    desc: 'Tấm bia ở lối vào khắc: "Ba mảnh phù — một cánh cửa."',
    steps: [
      { text: 'Tìm 3 Di Vật Tiền Nhân trong Táng Tiên Cốc', obj: [{ type: 'collect', item: 'diVat', count: 3 }] },
      { text: 'Đặt di vật lên bia ở lối vào', obj: [{ type: 'flag', key: 'sq26.placed' }], hint: { zone: 'tangTien', x: 23.6, y: 6.2 } },
    ],
    rewards: [A.item('tranMaThap'), A.insight(1), A.codex('cv_thienMonPhu')],
  },
  {
    id: 'sq27', name: 'Vong Hồn Hàn Phong', kind: 'side', chapter: 1, giver: 'vongHon',
    desc: 'Hồn phách Hàn Phong bị huyết trận giam giữ.',
    steps: [
      { text: 'Phá hủy huyết trận — đánh bại Mạc Huyền', obj: [{ type: 'flag', key: 'boss.macHuyen' }] },
      { text: 'Trở lại gặp vong hồn Hàn Phong', obj: [{ type: 'talk', npc: 'vongHon', dialogue: 'sq27_free' }], hint: { zone: 'tangTien', x: 13.6, y: 63 } },
      { text: 'Đem lệnh bài về cho Hàn Thạch', obj: [{ type: 'deliver', item: 'lenhBaiMau', count: 1, npc: 'hanThach', dialogue: 'sq27_end' }], hint: { zone: 'thanhVan', x: 38.2, y: 42.8 } },
    ],
    rewards: [A.dao('nhanQua', 15), A.favor('thanhVan', 5), A.insight(1)],
  },
];

export const QUESTS: Record<string, QuestDef> = Object.fromEntries([...MAIN, ...SIDE].map((q) => [q.id, q]));

export function getQuest(id: string): QuestDef {
  const q = QUESTS[id];
  if (!q) throw new Error(`Unknown quest ${id}`);
  return q;
}
