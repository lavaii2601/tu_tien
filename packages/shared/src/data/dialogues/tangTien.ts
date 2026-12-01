import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import type { DialogueDef } from '../types.js';

export const TANG_TIEN_DIALOGUES: DialogueDef[] = [
  {
    id: 'mq15_mac', npc: 'macChapSu',
    nodes: [
      { t: 'Ngươi cũng tới à. Tốt, tốt.' },
      { t: 'Bí cảnh mở ra không lâu. Các ngươi chia nhau thám hiểm, thu thập linh dược và cổ vật. Lão phu ở lại giữ lối vào.' },
      { t: 'Còn ngươi — tư chất không tệ. Đi sâu vào trong đi. Nghe nói ở tầng sâu nhất có đại cơ duyên.' },
      { s: 'n', t: 'Ông ta mỉm cười. Sau lưng ông, Lăng Sương khẽ lắc đầu với ngươi. Hàn Thạch thì đã hăm hở chạy vào trước.' },
    ],
  },
  {
    id: 'tt_entryStele',
    nodes: [
      { if: [C.active('sq26'), C.item('diVat', 3)], t: '', go: 'place' },
      { if: [C.done('sq26')], s: 'n', t: 'Tấm bia đã im lặng.', go: 'end' },
      { s: 'n', t: 'Tấm bia khắc chữ triện. Vô Tự Thiên Thư nóng lên, dòng chữ hiện ra:' },
      { s: 'n', t: '「Ba mảnh phù — một cánh cửa. Kẻ đến sau, hãy gom chúng lại.」' },
      { s: 'p', t: '…', c: [{ t: 'Ghi nhớ lời trên bia.', if: [C.fresh('sq26')], a: [A.start('sq26')], go: 'end' }, { t: 'Rời đi.', go: 'end' }] },
      { id: 'place', s: 'n', t: 'Ngươi đặt ba mảnh ngọc phù vào ba khe trên bia. Chúng ghép lại thành chữ 「門」 rồi tan thành ánh sáng.' },
      { s: 'n', t: 'Một tòa bảo tháp nhỏ bằng ngọc hiện ra trong lòng bia.', a: [A.take('diVat', 3), A.flag('sq26.placed')] },
    ],
  },
  {
    id: 'tt_hint',
    nodes: [
      { s: 'n', t: 'Bia trận pháp: 「Kim sinh Thủy, Thủy sinh Mộc, Mộc sinh Hỏa, Hỏa sinh Thổ.」' },
      { s: 'n', t: '「Thuận theo sinh — cửa tự mở. Nghịch theo khắc — thân tự diệt.」', a: [A.codex('bc_nguHanhTran')] },
    ],
  },
  {
    id: 'tt_gateLocked',
    nodes: [{ s: 'n', t: 'Kết giới ngũ sắc chắn lối. Trên mặt kết giới, năm ký hiệu ngũ hành chậm rãi xoay tròn.' }],
  },
  {
    id: 'tt_gate2Locked',
    nodes: [{ s: 'n', t: 'Kết giới đỏ thẫm như máu chắn lối. Phía sau, có tiếng kiếm ngân rất khẽ.' }],
  },
  {
    id: 'vongHon_main', npc: 'vongHon',
    nodes: [
      { if: [C.active('sq27'), C.noFlag('boss.macHuyen')], t: 'Huyết trận… vẫn còn… ta không đi được…', go: 'end' },
      { s: 'n', t: 'Một bóng người mờ ảo ngồi giữa đống kiếm gãy. Áo ngoại môn Thanh Vân, ngực thủng một lỗ.' },
      { t: 'Ngươi… mặc áo Thanh Vân… Hàn Thạch… đệ đệ ta… nó có khỏe không?' },
      { s: 'p', t: 'Hàn Phong? Hàn Thạch vẫn đang tìm ngươi.' },
      { t: 'Mạc… Mạc Huyền… hắn dẫn bọn ta tới đây, rồi lấy máu bọn ta nuôi huyết trận. Hồn bọn ta bị trận pháp giữ lại… không siêu thoát được…' },
      { t: 'Phá huyết trận đi… rồi mang lệnh bài của ta về cho Hàn Thạch… nói với nó… ca ca xin lỗi…' },
      { s: 'p', t: '…', c: [{ t: 'Ta hứa.', if: [C.fresh('sq27')], a: [A.start('sq27'), A.dao('nhanQua', 3)] }, { t: '…', if: [C.not(C.fresh('sq27'))] }] },
    ],
  },
  {
    id: 'sq27_free', npc: 'vongHon',
    nodes: [
      { t: 'Huyết trận… tan rồi… ta thấy ánh sáng…' },
      { t: 'Cảm ơn ngươi… nhớ… lệnh bài…', a: [A.flag('sq27.freed')] },
      { s: 'n', t: 'Bóng hình Hàn Phong tan thành những đốm sáng, bay lên qua khe đá.' },
    ],
  },
  {
    id: 'sq27_end', npc: 'hanThach',
    nodes: [
      { t: 'Đây là… lệnh bài của ca ca…' },
      { s: 'n', t: 'Hàn Thạch im lặng rất lâu.' },
      { t: 'Huynh ấy… còn nói gì không?' },
      { s: 'p', t: 'Huynh ấy nói: ca ca xin lỗi.' },
      { t: 'Đồ ngốc… ai cần huynh xin lỗi chứ…' },
      { t: 'Cảm ơn ngươi. Mạng này của Hàn Thạch — từ nay là của ngươi.' },
    ],
  },
  {
    id: 'ev_macReveal', npc: 'macChapSu',
    nodes: [
      { s: 'n', t: 'Huyết trận đỏ rực dưới chân. Ở giữa trận, Hàn Thạch bị trói, sinh khí đang bị rút cạn từng chút một.' },
      { t: 'Ngươi tới nhanh hơn lão phu nghĩ.' },
      { s: 'p', t: '…', c: [{ t: 'Mạc Huyền! Thả Hàn Thạch ra!' }, { t: 'Vậy ra những đệ tử mất tích…' }] },
      { t: 'Bảy đứa. Không — tám, tính cả thằng nhóc này. Máu tu sĩ Luyện Khí là thứ duy nhất làm tan được phong ấn Thiên Môn.' },
      { t: 'Ngươi biết lão phu sống bao lâu rồi không? Hai trăm ba mươi năm. Thọ nguyên Trúc Cơ chỉ có ba trăm. Kim Đan thì lão phu không chạm tới được nữa — linh khí Phàm Giới quá mỏng.' },
      { t: 'Sau cánh cửa kia là Linh Giới. Ở đó, lão phu có thể sống thêm một ngàn năm.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Đổi tám mạng người lấy một ngàn năm của ngươi?', tag: 'chinh', go: 'fight' },
          { t: '…Ta hiểu. Nhưng Hàn Thạch là bằng hữu của ta.', go: 'fight' },
          { t: 'Chia cho ta một nửa cơ duyên, ta giúp ngươi.', tag: 'ma', if: [C.dao('maKhi', '>=', 30)], go: 'betray' },
        ],
      },
      { id: 'betray', t: 'Ha… ha ha ha! Ma khí trên người ngươi còn nặng hơn lão phu. Nhưng lão phu không chia cơ duyên với ai cả!' },
      { id: 'fight', t: 'Nếu đã không hiểu — vậy thì dùng máu của ngươi mở cửa!', a: [A.flag('tt.macIntro'), A.event('spawnBoss', 'macHuyen')] },
    ],
  },
  {
    id: 'mq16_choice', npc: 'macChapSu',
    nodes: [
      { s: 'n', t: 'Mạc Huyền quỳ gục giữa huyết trận đã vỡ. Mái tóc ông ta bạc trắng trong khoảnh khắc — huyết trận phản phệ, thọ nguyên cạn kiệt.' },
      { t: 'Khụ… khụ… Ngươi nghĩ… lão phu làm chuyện này một mình sao?' },
      { t: 'Dẫn Hồn Hương… đi qua tay ai? Bí mật Táng Tiên Cốc… ai nói cho lão phu? Thanh Vân Tông… cao hơn ngươi tưởng nhiều lắm…' },
      {
        s: 'p', t: '…', c: [
          { t: 'Một kiếm kết liễu — vì tám đệ tử.', tag: 'chinh', go: 'kill', a: [A.flag('mac.dead'), A.flag('mq16.choice', 'kill'), A.dao('chinhDao', 5), A.dao('satNghiep', 2)] },
          { t: 'Ta sẽ giải ngươi về tông môn chịu xét xử.', tag: 'chinh', go: 'captive', a: [A.flag('mac.captive'), A.flag('mq16.choice', 'captive'), A.dao('chinhDao', 8), A.dao('danhVong', 10)] },
          { t: 'Nói ra kẻ đứng sau, ta tha cho ngươi.', tag: 'info', go: 'name', a: [A.flag('mq16.choice', 'free'), A.dao('hacDao', 4), A.dao('nhanQua', 8)] },
          {
            t: 'Huyết khí hai trăm năm của ngươi… để ta hấp thu.', tag: 'ma', go: 'absorb', if: [C.dao('maKhi', '>=', 30)],
            a: [A.flag('mac.absorbed'), A.flag('mq16.choice', 'absorb'), A.dao('maKhi', 15), A.dao('satNghiep', 8), A.tuVi(500)],
          },
        ],
      },
      { id: 'kill', s: 'n', t: 'Kiếm quang lóe lên. Huyết trận tắt hẳn. Những tàn hồn bị giam cầm, cuối cùng cũng được giải thoát.', go: 'after' },
      { id: 'captive', t: 'Xét xử? Ha… rồi ngươi sẽ thấy… ai mới là kẻ bị xét xử…', go: 'after' },
      { id: 'name', t: 'Là… Thái Thượng… ngh—' },
      { s: 'n', t: 'Một ấn ký huyết liên bùng cháy trên ngực Mạc Huyền. Ông ta tắt thở trước khi kịp nói hết câu.', a: [A.flag('mac.dead'), A.codex('nv_thaiThuong')], go: 'after' },
      { id: 'absorb', s: 'n', t: 'Ngươi vận Huyết Sát Ma Công. Tinh huyết hai trăm năm tu vi cuồn cuộn đổ vào kinh mạch.' },
      { s: 'n', t: 'Lăng Sương đứng ở cửa huyết trận, nhìn ngươi như nhìn một người xa lạ.', a: [A.favor('thanhVan', -15)], go: 'after' },
      { id: 'after', s: 'n', t: 'Hàn Thạch tỉnh lại, yếu ớt nhưng còn sống. Phía sau huyết trận, kết giới cuối cùng đã tan.', a: [A.codex('bc_huyetTran')] },
    ],
  },
  {
    id: 'ev_kiemLinh',
    nodes: [
      { s: 'n', t: 'Thiên Môn Điện. Giữa điện là một tấm bia đá khổng lồ, xung quanh cắm hàng vạn thanh kiếm gãy.' },
      { s: 'n', t: 'Khi ngươi bước tới, tất cả các thanh kiếm đồng loạt rung lên. Một bóng kiếm khổng lồ ngưng tụ trước tấm bia.' },
      { s: '#Vô Danh Kiếm Linh', t: '…Vạn năm rồi. Ngươi… không phải người ấy.' },
      { s: '#Vô Danh Kiếm Linh', t: 'Người ấy dặn: kẻ nào muốn đọc bia — phải thắng được kiếm của người ấy.', a: [A.flag('tt.klIntro'), A.event('spawnBoss', 'kiemLinh')] },
    ],
  },
  {
    id: 'ev_vanTam',
    nodes: [
      { s: 'n', t: 'Lôi kiếp tạm ngưng. Trong tĩnh lặng tuyệt đối, một giọng nói vang lên — không từ trời, không từ đất, mà từ chính đan điền ngươi.' },
      { s: '#Thiên Đạo', t: 'Kẻ nghịch thiên. Ngươi tu đạo — vì điều gì?' },
      {
        s: 'p', t: '…', c: [
          { t: 'Để bảo vệ những người ta trân trọng.', tag: 'chinh', go: 'ok', a: [A.flag('vow', 'hoVe'), A.dao('chinhDao', 5)] },
          { t: 'Để không ai có thể trói buộc ta.', tag: 'hac', go: 'ok', a: [A.flag('vow', 'tuDo'), A.dao('hacDao', 5)] },
          { t: 'Để biết chân tướng của trời đất.', tag: 'info', go: 'ok', a: [A.flag('vow', 'chanTuong'), A.dao('nhanQua', 5)] },
          { t: 'Để trường sinh bất tử.', go: 'ok', a: [A.flag('vow', 'truongSinh')] },
          { t: 'Ta… không biết.', go: 'ok', a: [A.flag('vow', 'voDanh'), A.dao('nhanQua', 3)] },
        ],
      },
      { id: 'ok', s: '#Thiên Đạo', t: '…Được. Vậy hãy dùng đạo của ngươi mà đón đạo lôi cuối cùng.' },
    ],
  },
];
