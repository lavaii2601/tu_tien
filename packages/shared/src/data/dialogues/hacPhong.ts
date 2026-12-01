import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import type { DialogueDef } from '../types.js';

export const HAC_PHONG_DIALOGUES: DialogueDef[] = [
  {
    id: 'thoSan_main', npc: 'thoSan',
    nodes: [
      { t: 'Ở núi này mấy chục năm, chưa thấy năm nào yêu thú hung hăng như năm nay.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Hắc Phong Sơn có những nơi nào nguy hiểm?', go: 'map', tag: 'info' },
          { t: 'Tạm biệt.', go: 'end' },
        ],
      },
      { id: 'map', t: 'Phía bắc là hang sói. Đông bắc có khoáng mạch, lắm dơi hút máu. Đông nam là Hắc Phong Trại. Tây nam là đầm độc — đừng tới gần lúc chiều tối.' },
      { t: 'Còn tận cùng phía đông có một cổ môn bằng đá. Đêm trăng tròn, đôi khi ta thấy ánh sáng xanh lọt ra từ khe đá.', a: [A.codex('sl_hacPhong')] },
    ],
  },
  {
    id: 'mq09_hunter', npc: 'thoSan',
    nodes: [
      { t: 'Đệ tử Thanh Vân à? Lại tới tìm người mất tích?' },
      { t: 'Ba tháng trước, ta thấy một chiếc xe chạy qua ngã ba phía nam vào ban đêm. Trên xe có mấy người mặc áo trắng viền lam — bị trói.' },
      { t: 'Người đánh xe là bọn Hắc Phong Trại. Nhưng ngồi cạnh hắn là một kẻ mặc áo đỏ như máu, đeo mặt nạ.' },
      { t: 'Linh áp của kẻ đó… ta chỉ dám nằm im trong bụi cỏ, thở cũng không dám thở.' },
      { t: 'Chiếc xe lật ở dốc phía nam ngã ba. Mấy hôm sau ta quay lại thì chỉ còn xác xe. Ngươi đi xem thử.', a: [A.codex('nv_huyetY')] },
    ],
  },
  {
    id: 'sq05_offer', npc: 'thoSan',
    nodes: [
      { t: 'Con sói chúa mắt đỏ trong hang phía bắc — Huyết Nhãn Lang Vương. Chính nó lùa bầy sói xuống Thanh Hà Thôn.' },
      { t: 'Trên cổ nó cũng có dấu ấn trận văn, giống hệt con đầu đàn. Ta già rồi. Ngươi giết được nó thì cả vùng này yên ổn.' },
      { s: 'p', t: '…', c: [{ t: 'Để ta.', a: [A.start('sq05')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq05_end', npc: 'thoSan',
    nodes: [
      { t: 'Ngươi… thật sự giết được nó?' },
      { t: 'Cầm lấy đôi quyền sáo này. Ta làm từ răng con sói chúa đời trước — giờ ngươi xứng đáng với nó.' },
    ],
  },
  {
    id: 'sq15_offer', npc: 'thoSan',
    nodes: [
      { s: 'n', t: 'Lão Mộc kéo ống quần lên. Vết sói cắn trên bắp chân đã tím bầm, mưng mủ.' },
      { t: 'Ngươi có Hồi Khí Đan không? Hai viên là đủ.' },
      { s: 'p', t: '…', c: [{ t: 'Để ta tìm.', a: [A.start('sq15')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq15_end', npc: 'thoSan',
    nodes: [
      { t: 'Ơn này… ta không biết lấy gì trả. Đây, ít linh thạch ta tích cóp được.' },
      { t: 'Còn nữa: đêm xuống thì tránh xa bãi tha ma phía nam. Âm hồn ở đó không phải thứ dao kiếm thường chém được.' },
    ],
  },
  {
    id: 'sq18_offer', npc: 'thoSan',
    nodes: [
      { t: 'Đầm độc phía tây nam có một con mãng xà lớn như thân cây. Tuần trước nó nuốt hai người hái thuốc.' },
      { t: 'Ngươi giờ đủ mạnh rồi — giết nó đi.' },
      { s: 'p', t: '…', c: [{ t: 'Được.', a: [A.start('sq18')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq18_end', npc: 'thoSan',
    nodes: [{ t: 'Mãng Vương chết rồi? Ha! Đêm nay ta sẽ uống một bữa say!' }],
  },
  {
    id: 'bachHo_main', npc: 'bachHo',
    nodes: [
      { if: [C.active('sq16')], t: 'Chúng… vẫn còn ở tàn tích phía đông…', go: 'end' },
      { s: 'n', t: 'Một con hồ ly trắng nằm thoi thóp dưới gốc cây. Chân sau bị kẹp bởi một chiếc bẫy khắc phù văn.' },
      { t: 'Tu sĩ nhân loại… ngươi cũng tới lấy yêu đan của ta sao?' },
      { t: 'Ba tên tà tu đặt bẫy ở đây. Chúng sẽ quay lại trước khi trời tối.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Ta sẽ đuổi bọn chúng đi.', tag: 'yeu', go: 'help', a: [A.start('sq16'), A.dao('chinhDao', 1)] },
          {
            t: 'Yêu đan của ngươi chắc rất quý.', tag: 'sat', go: 'kill',
            a: [A.item('hoYeuDan'), A.dao('hacDao', 8), A.dao('satNghiep', 6), A.favor('yeuToc', -30), A.flag('sq16.gone'), A.flag('sq16.killed')],
          },
          { t: 'Không phải việc của ta.', go: 'end' },
        ],
      },
      { id: 'help', t: '…Đa tạ. Bọn chúng ở tàn tích phía đông, quanh mấy cột đá đổ.', go: 'end' },
      { id: 'kill', s: 'n', t: 'Hồ ly trắng nhắm mắt lại. Nó không van xin.' },
    ],
  },
  {
    id: 'sq16_end', npc: 'bachHo',
    nodes: [
      { t: 'Chúng đi rồi… Ta là con gái tộc trưởng Hồ tộc vùng này. Nhân loại cứu Yêu tộc — chuyện hiếm thấy đấy.' },
      { if: [C.flag('sq02.release')], t: 'Tiểu muội ta kể có một nhân loại thả nó về rừng… Là ngươi sao? Vậy Hồ tộc nợ ngươi hai lần.', a: [A.favor('yeuToc', 10)] },
      { t: 'Cầm lấy Phược Yêu Thằng. Nhân loại có thể dùng nó để trói yêu… hoặc để bảo vệ yêu.' },
      { t: 'Nếu một ngày ngươi tới Yêu Giới — hãy nói tên ta: Bạch Ngưng.', a: [A.flag('sq16.gone'), A.codex('nv_bachNgung')] },
      { s: 'n', t: 'Hồ ly trắng hóa thành một làn sương bạc, tan vào rừng sâu.' },
    ],
  },
  {
    id: 'mq10_choice', npc: 'traiChuNpc',
    nodes: [
      { s: 'n', t: 'Đồ Cương quỳ một gối, ho ra máu.' },
      { t: 'Khụ… Thanh Vân Tông… quả nhiên không tầm thường.' },
      { s: 'p', t: 'Các đệ tử Thanh Vân bị bắt đưa đi đâu?' },
      { t: 'Ta chỉ bắt người, giao hàng, nhận tiền. Người mua mặc huyết y, đeo mặt nạ. Mỗi lần giao người, hắn đưa một phong thư đóng dấu huyết liên để nhận tiền ở Vọng Nguyệt Thành.' },
      { t: 'Ta biết ta không sạch sẽ gì. Nhưng ngươi tưởng ta lên núi làm cướp vì thích à? Quan phủ cướp ruộng của bọn ta trước, ta chỉ cướp lại thôi.' },
      { s: 'n', t: 'Hắn ném cho ngươi một phong thư nhàu nát.', a: [A.item('matThu')] },
      {
        s: 'p', t: '…', c: [
          { t: 'Ngươi bán mạng người lấy tiền. Kết thúc ở đây.', tag: 'sat', go: 'kill', a: [A.flag('mq10.choice', 'kill'), A.dao('satNghiep', 4), A.favor('hacPhongTrai', -20)] },
          { t: 'Theo ta về Vọng Nguyệt Thành chịu tội.', tag: 'chinh', go: 'spare', a: [A.flag('mq10.choice', 'spare'), A.dao('chinhDao', 8), A.dao('danhVong', 5), A.favor('vongNguyet', 5)] },
          { t: 'Giao kho báu ra, rồi cút khỏi Hắc Phong Sơn.', tag: 'hac', go: 'free', a: [A.flag('mq10.choice', 'free'), A.dao('hacDao', 6), A.stones(100), A.favor('hacPhongTrai', 20)] },
        ],
      },
      { id: 'kill', s: 'n', t: 'Đồ Cương nhắm mắt. Hắn không né.', go: 'end' },
      { id: 'spare', t: '…Được. Ta đi. Dù sao cũng mệt rồi.', go: 'end' },
      { id: 'free', t: 'Ha! Người tu tiên mà biết làm ăn. Kho báu ở mật thất phía đông bắc trại. Sau này gặp lại — ta nợ ngươi một mạng.' },
    ],
  },
  {
    id: 'hp_archStele',
    nodes: [
      { s: 'n', t: 'Bia đá phủ rêu, chữ triện thượng cổ. Ngươi không đọc được — nhưng Vô Tự Thiên Thư trong ngực khẽ nóng lên.' },
      { s: 'n', t: 'Trên trang sách hiện ra: 「Táng tiên chi địa. Môn hậu hữu môn.」 — Đất chôn tiên. Sau cửa còn có cửa.', a: [A.codex('bc_coMon')] },
    ],
  },
];
