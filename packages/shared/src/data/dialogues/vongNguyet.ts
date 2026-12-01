import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import type { DialogueDef } from '../types.js';

export const VONG_NGUYET_DIALOGUES: DialogueDef[] = [
  {
    id: 'tieuDoi_main', npc: 'tieuDoi',
    nodes: [
      { if: [C.flag('mq10.choice', 'spare'), C.noFlag('tieu.reward')], t: 'Ngươi giải được Đồ Cương về đây? Hắn bị truy nã mười năm nay! Đây là tiền thưởng của quan phủ.', a: [A.stones(150), A.flag('tieu.reward'), A.favor('vongNguyet', 10)], go: 'end' },
      { t: 'Vọng Nguyệt Thành có luật của Vọng Nguyệt Thành. Rút kiếm trong thành — vào ngục.' },
    ],
  },
  {
    id: 'sq20_offer', npc: 'tieuDoi',
    nodes: [
      { t: 'Tà tu trên Hắc Phong Sơn bắt lữ khách luyện hắc viêm bằng tinh huyết. Quan binh lên núi chỉ có đi không về.' },
      { t: 'Ngươi là tu sĩ — diệt năm tên, thành chủ trả trăm linh thạch.' },
      { s: 'p', t: '…', c: [{ t: 'Nhận.', a: [A.start('sq20')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq20_end', npc: 'tieuDoi',
    nodes: [{ t: 'Đường núi yên rồi, thương đội lại qua lại được. Đây là tiền thưởng.' }],
  },
  {
    id: 'kimChuongQuy_main', npc: 'kimChuongQuy',
    nodes: [
      { t: 'Bách Bảo Lâu — trên trời dưới đất, thứ gì cũng có, miễn là khách quan có linh thạch!' },
      { s: 'p', t: '…', c: [{ t: 'Xem hàng.', a: [A.shop('bachBaoLau')], tag: 'trade' }, { t: 'Tạm biệt.' }] },
    ],
  },
  {
    id: 'sq21_offer', npc: 'kimChuongQuy',
    nodes: [
      { t: 'Khách quan là tu sĩ phải không? Sáng nay một thằng nhóc trộm mất miếng ngọc bội trong tiệm.' },
      { t: 'Nó hay lảng vảng quanh quảng trường. Bắt được nó, ta hậu tạ.' },
      { s: 'p', t: '…', c: [{ t: 'Để ta.', a: [A.start('sq21')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq21_end', npc: 'kimChuongQuy',
    nodes: [
      { if: [C.flag('sq21.jail')], t: 'Tốt lắm! Bọn trộm vặt phải dạy dỗ cho chừa.', go: 'end' },
      { if: [C.flag('sq21.helped')], t: 'Ngài trả tiền thuốc cho nó? Hừm… người tu tiên như ngài, ta mới gặp lần đầu.', a: [A.dao('danhVong', 3)], go: 'end' },
      { t: 'Ngọc bội về là được. Những chuyện khác ta không hỏi.' },
    ],
  },
  {
    id: 'tieuLuc_main', npc: 'tieuLuc',
    nodes: [
      { if: [C.active('sq21'), C.noFlag('sq21.resolved')], t: '', go: 'thief' },
      { t: '{{Đại ca|Đại tỷ}} cho xin đồng linh thạch…' },
      { s: 'p', t: '…', c: [{ t: 'Cho nó 5 linh thạch.', if: [C.stones(5)], a: [A.stones(-5), A.dao('nhanQua', 1)] }, { t: 'Đi đi.' }], go: 'end' },
      { id: 'thief', s: 'n', t: 'Thằng bé thấy ngươi thì giật mình bỏ chạy — nhưng chân nó quá ngắn.' },
      { t: 'Đừng… đừng bắt em! Em lấy ngọc bội để bán lấy tiền mua thuốc cho em gái… nó sốt mấy ngày rồi…' },
      {
        s: 'p', t: '…', c: [
          { t: 'Trả ngọc bội, rồi theo ta tới gặp quan.', tag: 'chinh', go: 'jail', a: [A.flag('sq21.resolved'), A.flag('sq21.jail'), A.flag('sq21.done'), A.dao('chinhDao', 2), A.favor('vongNguyet', 3)] },
          {
            t: 'Đây là 40 linh thạch, mua thuốc cho em gái. Ngọc bội ta mang trả.', tag: 'chinh', go: 'help', if: [C.stones(40)], locked: 'Cần 40 linh thạch',
            a: [A.stones(-40), A.flag('sq21.resolved'), A.flag('sq21.helped'), A.dao('nhanQua', 6), A.dao('chinhDao', 4)],
          },
          { t: 'Đưa ngọc bội đây. Cả số tiền ngươi móc túi hôm nay nữa.', tag: 'hac', go: 'rob', a: [A.flag('sq21.resolved'), A.flag('sq21.robbed'), A.dao('hacDao', 4), A.stones(15)] },
        ],
      },
      { id: 'jail', t: '…Dạ.', go: 'end' },
      { id: 'help', s: 'n', t: 'Thằng bé òa khóc.', a: [A.flag('sq21.done')] },
      { t: 'Em… em sẽ nhớ ơn {{đại ca|đại tỷ}} cả đời!', go: 'end' },
      { id: 'rob', s: 'n', t: 'Thằng bé run rẩy đưa ra mấy đồng linh thạch cuối cùng.' },
    ],
  },
  {
    id: 'laoHong_main', npc: 'laoHong',
    nodes: [
      { t: 'Binh khí của Lão Hồng — chém sắt như chém bùn! Giáp của Lão Hồng — đao chém không thủng!' },
      { s: 'p', t: '…', c: [{ t: 'Xem hàng.', a: [A.shop('thietTuong')], tag: 'trade' }, { t: 'Tạm biệt.' }] },
    ],
  },
  {
    id: 'toDuocSu_main', npc: 'toDuocSu',
    nodes: [
      { if: [C.active('mq13'), C.not(C.item('soSach')), C.noFlag('mq13.steal')], t: '', go: 'ledger' },
      { t: 'Dược Vương Cốc chữa bệnh không hỏi chính tà.' },
      { s: 'p', t: '…', c: [{ t: 'Xem thuốc.', a: [A.shop('duocPhong')], tag: 'trade' }, { t: 'Tạm biệt.' }], go: 'end' },
      { id: 'ledger', s: 'p', t: 'Ta cần xem sổ sách của Dược Phòng — ai đã mua Dẫn Hồn Hương?' },
      { s: 'n', t: 'Nét mặt Tô Vãn Tình tối sầm lại.' },
      { t: 'Dẫn Hồn Hương không phải thứ Dược Vương Cốc bán. Nhưng chưởng quỹ cũ của tiệm này — trước khi ta tới tiếp quản — làm ăn với rất nhiều người không sạch sẽ.' },
      { t: 'Sổ sách là bí mật của khách hàng. Ta không thể đưa cho người lạ.' },
      {
        s: 'p', t: '…', c: [
          {
            t: 'Tám đệ tử Thanh Vân đã chết vì thứ hương đó.', tag: 'chinh', go: 'persuade',
            if: [C.any(C.dao('chinhDao', '>=', 25), C.favor('duocVuong', '>=', 20), C.done('sq12'))],
            locked: 'Cần Chính Đạo ≥ 25, hoặc được Dược Vương Cốc tin tưởng',
            a: [A.item('soSach'), A.flag('mq13.persuade')],
          },
          { t: '150 linh thạch cho một cuốn sổ cũ — đủ chưa?', tag: 'trade', go: 'bribe', if: [C.stones(150)], locked: 'Cần 150 linh thạch', a: [A.stones(-150), A.item('soSach')] },
          { t: '(Đêm nay ta sẽ tự lấy.)', tag: 'hac', go: 'steal', a: [A.flag('mq13.steal')] },
          { t: 'Để ta suy nghĩ.', go: 'end' },
        ],
      },
      { id: 'persuade', t: '…Tám người. Y giả cứu người, không phải giúp kẻ giết người. Cầm lấy.', go: 'end' },
      { id: 'bribe', t: '…Ngươi biết cách làm khó người khác đấy. Lấy đi.', go: 'end' },
      { id: 'steal', s: 'n', t: 'Cửa sau Dược Phòng nằm ở phía tây cửa hàng. Phải đợi đêm xuống — khách điếm có phòng nghỉ tới tối.' },
    ],
  },
  {
    id: 'sq12_end', npc: 'toDuocSu',
    nodes: [
      { t: 'Thư của Lăng Sương?' },
      { s: 'n', t: 'Nàng đọc thư, khóe môi khẽ cong lên.' },
      { t: 'Con bé đó vẫn cứng đầu như xưa. Cảm ơn ngươi — bạn của nó cũng là bạn của Dược Vương Cốc.' },
    ],
  },
  {
    id: 'sq17_offer', npc: 'toDuocSu',
    nodes: [
      { t: 'Ngươi hay lên Hắc Phong Sơn à? Ta cần hai cây Huyết Sâm mọc trong đầm độc phía tây nam để chữa dịch sốt ở xóm nam.' },
      { t: 'Có điều… dưới đầm đó có thứ rất lớn đang ngủ.' },
      { s: 'p', t: '…', c: [{ t: 'Để ta.', a: [A.start('sq17')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq17_end', npc: 'toDuocSu',
    nodes: [
      { t: 'Huyết Sâm tươi! Ngươi vừa cứu cả một xóm người.' },
      { t: 'Đây — Thanh Mộc Trường Sinh Quyết. Dược Vương Cốc không truyền ra ngoài, nhưng ngươi xứng đáng.' },
    ],
  },
  {
    id: 'macVan_main', npc: 'macVan',
    nodes: [
      { if: [C.active('mq12'), C.noFlag('mq12.info')], t: '', go: 'mq12' },
      { t: 'Thiên Cơ Các — biết điều thiên hạ không biết. Bán điều thiên hạ muốn biết.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Xem bảo vật.', a: [A.shop('thienCoCac')], tag: 'trade', go: 'end' },
          { t: 'Có tin tức gì mới?', go: 'news', tag: 'info' },
          { t: 'Tạm biệt.', go: 'end' },
        ],
      },
      { id: 'news', if: [C.flag('chapter2')], t: 'Tin mới nhất? Có kẻ đã đọc được tấm bia trong Táng Tiên Cốc. Thiên Cơ Các rất muốn biết trên đó viết gì… và rất nhiều người khác cũng vậy.', go: 'end' },
      { if: [C.done('mq12')], t: 'Huyết Ma Tông đang tuyển người. Dược Vương Cốc đóng cửa cốc. Thiên hạ sắp loạn — và ngươi đứng giữa tâm bão.', go: 'end' },
      { t: 'Thanh Vân Tông năm nay thu nhận nhiều đệ tử bất thường. Và cũng mất nhiều đệ tử bất thường.', go: 'end' },
      { id: 'mq12', t: 'Ngươi muốn hỏi về… Dẫn Hồn Hương.' },
      { s: 'n', t: 'Hắn mỉm cười sau tấm mặt nạ.' },
      { t: 'Đừng ngạc nhiên. Thiên Cơ Các biết ngươi sẽ tới từ ba ngày trước. Tin tức có giá — một trăm linh thạch.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Một trăm linh thạch.', tag: 'trade', go: 'info', if: [C.stones(100)], locked: 'Cần 100 linh thạch', a: [A.stones(-100), A.flag('mq12.info')] },
          { t: 'Ta là người đã dẹp Hắc Phong Trại.', tag: 'info', go: 'fame', if: [C.dao('danhVong', '>=', 15)], locked: 'Cần Danh Vọng ≥ 15', a: [A.flag('mq12.info'), A.favor('thienCo', 5)] },
          { t: 'Nói. Hoặc ta đập nát cái mặt nạ của ngươi.', tag: 'hac', go: 'threat', if: [C.dao('hacDao', '>=', 20)], locked: 'Cần Hắc Đạo ≥ 20', a: [A.flag('mq12.info'), A.favor('thienCo', -10)] },
          { t: 'Ta sẽ quay lại.', go: 'end' },
        ],
      },
      { id: 'fame', t: 'Danh tiếng cũng là một loại tiền. Được.', go: 'info' },
      { id: 'threat', t: 'Ha ha! Thiên Cơ Các không sợ dọa dẫm — nhưng thích người thú vị.', go: 'info' },
      { id: 'info', t: 'Dẫn Hồn Hương chế từ tro cốt người chết oan và huyết liên — thứ chỉ Huyết Ma Tông có. Ở Vọng Nguyệt Thành, nó đi qua Dược Phòng. Sổ sách của họ sẽ ghi tên người mua.' },
      { t: 'Thêm một tin miễn phí: trận văn trên cổ sói, Dẫn Hồn Hương, cổ môn phong ấn ở Hắc Phong Sơn — tất cả đều chỉ về một nơi. Táng Tiên Cốc. Nó sẽ mở vào đêm trăng tròn sắp tới.' },
      { t: 'Thiên Cơ Các không đứng về phe nào. Nhưng ta rất muốn xem ngươi sẽ đi tới đâu.' },
    ],
  },
  {
    id: 'laoQuy_main', npc: 'laoQuy',
    nodes: [
      { if: [C.flag('hacThi.ban')], t: 'Kẻ phá hàng như ngươi còn dám vác mặt tới đây? Cút.', go: 'end' },
      { if: [C.any(C.flag('hacThi.open'), C.dao('hacDao', '>=', 15))], t: '', go: 'open' },
      { t: '…Không mua thì đi đi. Ta không bán cho người lạ.', go: 'end' },
      { id: 'open', t: 'Hàng tốt, giá cao, không hỏi xuất xứ.' },
      { s: 'p', t: '…', c: [{ t: 'Xem hàng.', a: [A.shop('hacThi')], tag: 'trade' }, { t: 'Đi.' }] },
    ],
  },
  {
    id: 'sq22_offer', npc: 'laoQuy',
    nodes: [
      { t: 'Muốn mua hàng của ta? Ta không bán cho người lạ. Muốn làm người quen — giúp ta một việc.' },
      { t: 'Mang kiện hàng này tới Thanh Hà Thôn, giao cho lão bán tạp hóa. Không hỏi. Không mở.' },
      { s: 'p', t: '…', c: [{ t: 'Được.', tag: 'hac', a: [A.start('sq22'), A.item('hangLau')] }, { t: 'Không.' }] },
    ],
  },
  {
    id: 'thayBoi_main', npc: 'thayBoi',
    nodes: [
      { t: 'Xem một quẻ? Mười linh thạch. Lão mù, nhưng thiên cơ thì lão nghe được.' },
      { s: 'p', t: '…', c: [{ t: 'Xem một quẻ. (10 linh thạch)', if: [C.stones(10)], locked: 'Không đủ linh thạch', a: [A.stones(-10)], go: 'fortune' }, { t: 'Thôi.', go: 'end' }] },
      { id: 'fortune', if: [C.flag('chapter2')], t: 'Quẻ Địa Thiên Thái — trời đất giao hòa. Cánh cửa đã hé… và những kẻ giữ cửa đã ngửi thấy mùi ngươi.', go: 'end' },
      { if: [C.done('mq12')], t: 'Quẻ Thiên Địa Bĩ — trời đất không giao. Có kẻ đã đóng cửa giữa trời và đất. Và ngươi… đang cầm chìa khóa mà không biết.', a: [A.codex('td_boiToan')], go: 'end' },
      { t: 'Ngươi mang theo một cuốn sách. Ha… đừng hỏi sao lão biết. Lão không thấy nó, nhưng lão nghe thấy nó. Nó đang viết.', a: [A.dao('nhanQua', 1)] },
    ],
  },
  {
    id: 'hacHo_main', npc: 'hacHo',
    nodes: [
      { if: [C.done('sq23')], t: 'Muốn đánh tiếp? Mùa sau quay lại. Giờ không ai dám lên đài với ngươi nữa.', go: 'end' },
      { t: 'Đấu trường ngầm Vọng Nguyệt — vào thì dễ, ra thì khó!' },
    ],
  },
  {
    id: 'sq23_offer', npc: 'hacHo',
    nodes: [
      { t: 'Muốn kiếm tiền nhanh? Ba lượt — sói, sơn tặc, tà tu. Sống sót thì cầm 150 linh thạch.' },
      { s: 'p', t: '…', c: [{ t: 'Vào đấu trường!', a: [A.start('sq23'), A.event('arenaWaves')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq23_end', npc: 'hacHo',
    nodes: [{ t: 'Ha ha! Lâu lắm mới thấy kẻ đánh đẹp như vậy. Tiền đây, cầm lấy!' }],
  },
  {
    id: 'baChuHoa_main', npc: 'baChuHoa',
    nodes: [
      { t: 'Khách quan nghỉ chân? Một đêm mười linh thạch, có cơm nóng nước ấm!' },
      {
        s: 'p', t: '…', c: [
          { t: 'Nghỉ tới sáng. (10 linh thạch)', if: [C.stones(10)], locked: 'Không đủ linh thạch', a: [A.stones(-10), A.heal(), A.time(7), A.say('Ngươi ngủ một giấc ngon lành. Trời đã sáng.', 'good')], go: 'end' },
          { t: 'Nghỉ tới tối. (10 linh thạch)', if: [C.stones(10)], locked: 'Không đủ linh thạch', a: [A.stones(-10), A.heal(), A.time(21), A.say('Ngươi tỉnh dậy. Bên ngoài trời đã tối.', 'good')], go: 'end' },
          { t: 'Có tin đồn gì không?', go: 'rumor', tag: 'info' },
          { t: 'Thôi.', go: 'end' },
        ],
      },
      { id: 'rumor', if: [C.flag('chapter2')], t: 'Nghe nói trên Thanh Vân Tông vừa có biến lớn. Mấy vị trưởng lão đóng cửa bàn bạc ba ngày ba đêm.', go: 'end' },
      { t: 'Nghe đâu đêm trăng tròn, trên Hắc Phong Sơn có ánh sáng xanh. Khách đi đường còn kể gặp người mặc áo đỏ như máu ngoài cổng thành lúc nửa đêm…' },
    ],
  },
  {
    id: 'trieuTai_main', npc: 'trieuTai',
    nodes: [{ t: 'Triệu thị thương hội. Làm ăn dạo này khó khăn quá, yêu thú đầy đường…' }],
  },
  {
    id: 'sq25_offer', npc: 'trieuTai',
    nodes: [
      { t: 'Đoàn xe nhà ta bị lợn rừng tấn công ở Hắc Phong Sơn, ba kiện hàng rơi lại phía nam ngã ba. Tìm về giúp ta, ta trả hậu.' },
      { s: 'p', t: '…', c: [{ t: 'Để ta.', a: [A.start('sq25')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq25_end', npc: 'trieuTai',
    nodes: [
      { t: 'Ngươi tìm thấy hàng rồi?' },
      {
        s: 'p', t: '…', c: [
          { t: 'Đủ cả ba kiện.', tag: 'chinh', go: 'honest', a: [A.take('thuongHang', 3), A.stones(90), A.dao('danhVong', 5)] },
          { t: 'Chỉ tìm được hai kiện.', tag: 'hac', go: 'lie', a: [A.take('thuongHang', 3), A.stones(60), A.dao('hacDao', 4), A.item('huyenThiet', 2), A.item('tinhNguyenDan')] },
        ],
      },
      { id: 'honest', t: 'Tốt! Người tu tiên mà giữ chữ tín — hiếm lắm, hiếm lắm.', go: 'end' },
      { id: 'lie', s: 'n', t: 'Ngươi lặng lẽ giữ lại kiện hàng thứ ba.' },
      { t: 'Hai kiện… thôi, còn hơn không.' },
    ],
  },
  {
    id: 'vn_board',
    nodes: [
      { s: 'n', t: 'Bảng truy nã: 「Tà tu luyện huyết trên Hắc Phong Sơn — thưởng 100 linh thạch.」' },
      { s: 'n', t: '「Đồ Cương, trại chủ Hắc Phong Trại — sống hay chết, thưởng 150 linh thạch.」' },
    ],
  },
];
