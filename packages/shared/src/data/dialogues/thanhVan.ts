import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import type { DialogueDef } from '../types.js';

export const THANH_VAN_DIALOGUES: DialogueDef[] = [
  {
    id: 'deTuGac_main', npc: 'deTuGac',
    nodes: [
      { if: [C.member()], t: 'Sư {{huynh|tỷ}} xuống núi cẩn thận. Gần đây Hắc Phong Sơn không yên ổn.', go: 'end' },
      { t: 'Thanh Vân Tông. Người tới khảo hạch thì đi về phía tây quảng trường — Khảo Hạch Đài ở đó.' },
    ],
  },
  {
    id: 'mq06_on1', npc: 'onTruongLao',
    nodes: [
      { t: 'Hửm, lại một đứa trẻ từ dưới núi. Lăng Sương đã nói với lão về ngươi.' },
      { t: 'Khảo hạch Thanh Vân có hai phần. Thứ nhất — trắc linh căn. Đặt tay lên Trắc Linh Thạch, để linh khí trong người ngươi tự tìm về cội nguồn.' },
      { t: 'Nhớ kỹ: linh căn không quyết định ngươi mạnh hay yếu. Nó chỉ quyết định con đường ngươi sẽ đi.' },
      { s: 'n', t: 'Ngươi đặt tay lên phiến đá xanh. Linh khí trong kinh mạch cuộn lên, phiến đá bắt đầu phát sáng…', a: [A.event('spiritRootTest')] },
    ],
  },
  {
    id: 'mq06_on2', npc: 'onTruongLao',
    nodes: [
      { s: 'n', t: 'Ôn trưởng lão vuốt râu, khẽ gật đầu.' },
      { t: 'Không tệ. Ra tay dứt khoát, thân pháp linh hoạt.' },
      { if: [C.any(C.root('phong'), C.root('loi'), C.root('bang'))], t: 'Linh căn biến dị… hiếm thấy. Con đường của ngươi sẽ khó hơn người khác — nhưng đi được tới cuối thì không ai sánh bằng.' },
      { t: 'Từ hôm nay, ngươi là ngoại môn đệ tử Thanh Vân Tông. Đây là lệnh bài và đạo bào.' },
      { t: 'Tới Tàng Kinh Các gặp Cố lão chọn công pháp, rồi tới Nhiệm Vụ Đường ghi danh.' },
      { s: 'n', t: 'Ông hạ giọng.' },
      { t: 'Còn nữa… gần đây ngoại môn không yên ổn. Ra ngoài làm nhiệm vụ thì nhớ cẩn thận.' },
    ],
  },
  {
    id: 'onTruongLao_main', npc: 'onTruongLao',
    nodes: [
      { t: 'Tu đạo như chèo thuyền ngược nước — không tiến ắt lùi.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Xin trưởng lão giảng về cảnh giới.', go: 'realm', tag: 'info' },
          { t: 'Xin trưởng lão giảng về linh căn.', go: 'root', tag: 'info' },
          { t: 'Đệ tử cáo lui.', go: 'end' },
        ],
      },
      { id: 'realm', t: 'Phàm Nhân, Luyện Khí, Trúc Cơ, Kim Đan, Nguyên Anh… mỗi đại cảnh giới chia Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Viên Mãn.' },
      { t: 'Tiểu cảnh giới thì tích đủ tu vi là đột phá được. Đại cảnh giới — phải vượt Thiên Kiếp. Trời không cho không ai thứ gì.' },
      { t: 'Kẻ cảnh giới thấp đánh kẻ cảnh giới cao, sát thương bị áp chế rất nặng. Đừng liều.', a: [A.codex('td_canhGioi')], go: 'end' },
      { id: 'root', t: 'Kim, Mộc, Thủy, Hỏa, Thổ là ngũ hành chính. Phong, Lôi, Băng là biến dị — mạnh ở một mặt, nhưng tu luyện chậm và kén công pháp.' },
      { t: 'Ngũ hành tương khắc: Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim. Dùng đúng hệ, sát thương tăng ba phần.', a: [A.codex('td_nguHanh')] },
    ],
  },
  {
    id: 'coLao_main', npc: 'coLao',
    nodes: [
      { if: [C.active('mq07'), C.noFlag('sect.freeTech')], t: '', go: 'free' },
      { t: 'Tàng Kinh Các không phải nơi nói chuyện phiếm. Muốn đổi bí tịch thì dùng điểm cống hiến.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Đổi công pháp, pháp bảo.', a: [A.shop('tangKinhCac')], tag: 'trade', go: 'end' },
          { t: 'Cố lão có biết gì về cuốn sách này?', if: [C.item('thienThu'), C.noFlag('coLao.book')], go: 'book', tag: 'info' },
          { t: 'Cố lão có biết về Thiên Môn?', if: [C.done('mq13')], go: 'thienMon', tag: 'info' },
          { t: 'Đệ tử cáo lui.', go: 'end' },
        ],
      },
      { id: 'free', t: 'Đệ tử mới à. Theo môn quy, được chọn một bộ công pháp nhập môn miễn phí. Chọn kỹ vào — học thì dễ, bỏ thì khó.' },
      {
        s: 'p', t: '…', c: [
          // A technique already learned (e.g. the class's starting one) is not offered again.
          { t: 'Thanh Vân Kiếm Quyết — Kiếm Tu · Kim/Phong', if: [C.not(C.tech('thanhVanKiemQuyet'))], go: 'chosen', a: [A.learn('thanhVanKiemQuyet'), A.flag('sect.freeTech')] },
          { t: 'Kim Cương Bất Hoại Thể — Thể Tu · Thổ/Kim', if: [C.not(C.tech('kimCuongThe'))], go: 'chosen', a: [A.learn('kimCuongThe'), A.flag('sect.freeTech')] },
          { t: 'Liệt Hỏa Quyết — Pháp Tu · Hỏa', if: [C.not(C.tech('lietHoaQuyet'))], go: 'chosen', a: [A.learn('lietHoaQuyet'), A.flag('sect.freeTech')] },
          { t: 'Huyền Băng Quyết — Pháp Tu · Băng/Thủy', if: [C.not(C.tech('huyenBangQuyet'))], go: 'chosen', a: [A.learn('huyenBangQuyet'), A.flag('sect.freeTech')] },
          { t: 'Để đệ tử suy nghĩ thêm.', go: 'end' },
        ],
      },
      { id: 'chosen', t: 'Công pháp chỉ là con đường. Đi thế nào là chuyện của ngươi.' },
      { s: 'n', t: '(Mở bảng Công Pháp bằng phím K để xem kỹ năng và gắn vào ô Q / E / F / Chuột phải.)', go: 'end' },
      { id: 'book', s: 'n', t: 'Cố lão nheo mắt nhìn cuốn sách trong tay ngươi rất lâu.' },
      { t: '…Sách trắng à. Lão đọc sách cả đời, chưa thấy cuốn sách trắng nào nặng như vậy.' },
      { t: 'Cất kỹ đi. Đừng cho ai xem — kể cả người trong tông.', a: [A.flag('coLao.book'), A.dao('nhanQua', 2)], go: 'end' },
      { id: 'thienMon', t: 'Thiên Môn… Tổ huấn Thanh Vân có ba chữ "thủ thiên môn" — giữ cửa trời. Nhưng chẳng ai nhớ cửa trời ở đâu, và giữ nó khỏi ai.' },
      { t: 'Hoặc là… có người nhớ, nhưng không muốn ai khác nhớ.' },
    ],
  },
  {
    id: 'mq07_tran', npc: 'tranChapSu',
    nodes: [
      { t: 'Tên? {name}. Ngoại môn. Ghi xong rồi.' },
      { t: 'Nhiệm Vụ Đường phát nhiệm vụ tông môn — làm xong được điểm cống hiến, dùng đổi công pháp ở Tàng Kinh Các, đổi đan dược ở Đan Phòng.' },
      { t: 'Còn nữa: đệ tử ra ngoài làm nhiệm vụ nhớ về báo danh.' },
      { s: 'n', t: 'Trần chấp sự lật cuốn sổ dày cộp. Rất nhiều cái tên không có dấu gạch.' },
      { t: 'Gần đây… sổ sách có nhiều cái tên không ai gạch đi.' },
    ],
  },
  {
    id: 'tranChapSu_main', npc: 'tranChapSu',
    nodes: [
      { if: [C.active('sq14'), C.noFlag('sect.noiMon')], t: '', go: 'noimon' },
      { t: 'Có việc gì? Nhiệm vụ tông môn treo trên bảng cả đấy.' },
      { s: 'p', t: '…', c: [{ t: 'Đệ tử cáo lui.' }], go: 'end' },
      { id: 'noimon', t: 'Muốn thăng Nội Môn? Luyện Khí Hậu Kỳ — đủ rồi. Theo lệ, nộp 150 điểm cống hiến.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Nộp 150 điểm cống hiến.', if: [C.contrib(150)], locked: 'Chưa đủ điểm cống hiến', a: [A.contrib(-150), A.flag('sect.noiMon')], go: 'ok' },
          { t: 'Để sau.', go: 'end' },
        ],
      },
      { id: 'ok', t: 'Tốt. Từ nay ngươi là Nội môn đệ tử Thanh Vân. Đừng làm mất mặt tông môn.' },
    ],
  },
  {
    id: 'sq07_offer', npc: 'tranChapSu',
    nodes: [
      { t: 'Hắc Phong Lang quấy nhiễu thương lộ, tông môn treo thưởng sáu con. Sáu mươi điểm cống hiến.' },
      { s: 'p', t: '…', c: [{ t: 'Đệ tử nhận.', a: [A.start('sq07')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq08_offer', npc: 'tranChapSu',
    nodes: [
      { t: 'Đan Phòng thiếu linh thảo. Nộp sáu cây được năm mươi điểm cống hiến.' },
      { s: 'p', t: '…', c: [{ t: 'Đệ tử nhận.', a: [A.start('sq08')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq09_offer', npc: 'tranChapSu',
    nodes: [
      { t: 'Luyện Khí Phòng cần ba khối Huyền Thiết để rèn phi kiếm. Ở khoáng mạch Hắc Phong Sơn có. Tám mươi điểm.' },
      { s: 'p', t: '…', c: [{ t: 'Đệ tử nhận.', a: [A.start('sq09')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq14_offer', npc: 'tranChapSu',
    nodes: [
      { t: 'Ngươi đã tới Luyện Khí Hậu Kỳ rồi? Nhanh đấy. Có muốn thăng Nội Môn không? Nội môn được mặc đạo bào tốt hơn, đổi được bí tịch quý hơn.' },
      { s: 'p', t: '…', c: [{ t: 'Đệ tử muốn thăng Nội Môn.', a: [A.start('sq14')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sect_turnin', npc: 'tranChapSu',
    nodes: [{ t: 'Làm tốt lắm. Điểm cống hiến đã ghi vào sổ.' }],
  },
  {
    id: 'danPhong_main', npc: 'danPhong',
    nodes: [
      { t: 'Đan Phòng. Đổi đan dược bằng điểm cống hiến. Trúc Cơ Đan thì phải Luyện Khí Viên Mãn mới được đổi.' },
      { s: 'p', t: '…', c: [{ t: 'Xem đan dược.', a: [A.shop('danPhong')], tag: 'trade' }, { t: 'Cáo từ.' }] },
    ],
  },
  {
    id: 'sq11_offer', npc: 'danPhong',
    nodes: [
      { t: 'Sư {{đệ|muội}} rảnh không? Ta cần ba cây Thanh Tâm Thảo và hai cái Xà Đảm để luyện Thanh Tâm Đan. Đầm lầy Hắc Phong Sơn có cả hai.' },
      { s: 'p', t: '…', c: [{ t: 'Để đệ tử đi.', a: [A.start('sq11')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq11_end', npc: 'danPhong',
    nodes: [
      { t: 'Đủ cả! Viên Thanh Tâm Đan này — giữ lại khi đột phá đại cảnh giới. Tâm Ma sẽ yếu đi nhiều.' },
    ],
  },
  {
    id: 'trieuPhong_main', npc: 'trieuPhongNpc',
    nodes: [
      {
        if: [C.active('sq10'), C.step('sq10', '==', 0), C.noFlag('duel.active')], t: 'Sao? Thua một lần chưa đủ, muốn lên đài nữa à?',
        c: [{ t: 'Lên đài!', a: [A.event('duelTrieuPhong')], go: 'end' }, { t: 'Để ta tu luyện thêm.', go: 'end' }],
      },
      { if: [C.flag('trieu.respect')], t: 'Hừ… luyện kiếm thì cứ ra Luyện Võ Trường. Ta… có thể chỉ điểm vài chiêu.', go: 'end' },
      { if: [C.flag('trieu.hostile')], t: 'Còn đứng đó làm gì? Cút!', go: 'end' },
      { t: 'Hừ. Nhìn cái gì?' },
    ],
  },
  {
    id: 'sq10_offer', npc: 'trieuPhongNpc',
    nodes: [
      { t: 'Ngươi là đứa nhà quê được Lăng Sương sư tỷ dẫn về đấy à? Hừ, linh căn tạp nham thế kia mà cũng vào được Thanh Vân.' },
      { t: 'Dám lên Khảo Hạch Đài đấu với ta một trận không? Thua thì cút về làng chăn trâu.' },
      { s: 'p', t: '…', c: [{ t: 'Lên đài!', a: [A.start('sq10'), A.event('duelTrieuPhong')] }, { t: 'Không rảnh.' }] },
    ],
  },
  {
    id: 'sq10_end', npc: 'trieuPhongNpc',
    nodes: [
      { s: 'n', t: 'Triệu Phong thở hồng hộc, mặt đỏ bừng.' },
      { t: 'Ngươi… chỉ may mắn thôi!' },
      {
        s: 'p', t: '…', c: [
          { t: 'Đa tạ sư huynh chỉ giáo.', tag: 'chinh', go: 'polite', a: [A.dao('chinhDao', 3), A.favor('thanhVan', 5), A.flag('trieu.respect')] },
          { t: 'Linh căn tạp nham vừa đánh bại ngươi đấy.', tag: 'hac', go: 'rude', a: [A.dao('hacDao', 2), A.dao('danhVong', 5), A.flag('trieu.hostile')] },
        ],
      },
      { id: 'polite', t: '…Hừ. Lần sau ta sẽ không nương tay đâu.' },
      { s: 'n', t: 'Hắn quay mặt đi, vành tai hơi đỏ.', go: 'end' },
      { id: 'rude', t: 'Ngươi…! Được lắm. Ta nhớ mặt ngươi rồi!' },
    ],
  },
  {
    id: 'hanThach_main', npc: 'hanThach',
    nodes: [
      { if: [C.done('sq27')], t: 'Mạng này của Hàn Thạch — từ nay là của ngươi. Có việc gì cứ gọi.', go: 'end' },
      { if: [C.done('mq16')], t: 'Nếu hôm đó ngươi tới chậm một khắc… Ta nợ ngươi một mạng.', go: 'end' },
      { t: 'Ca ca ta mà về, nhất định sẽ đánh ngươi một trận ra trò — huynh ấy là đệ nhất đao pháp ngoại môn đấy.' },
    ],
  },
  {
    id: 'mq08_han1', npc: 'hanThach',
    nodes: [
      { t: 'Ngươi là đệ tử mới? Ta là Hàn Thạch. Ngươi… có thể giúp ta một việc không?' },
      { t: 'Ca ca ta, Hàn Phong, ba tháng trước nhận nhiệm vụ đi Hắc Phong Sơn rồi không về nữa. Tông môn nói huynh ấy bị yêu thú ăn thịt, xác cũng không tìm thấy.' },
      { t: 'Nhưng ca ca ta là Luyện Khí Hậu Kỳ! Mấy con sói ở Hắc Phong Sơn sao giết được huynh ấy? Mà không chỉ ca ca — ba tháng nay đã có bảy người như vậy.' },
      { t: 'Rương đồ của ca ca vẫn để cạnh ký túc. Ta… ta không dám mở. Ngươi xem giúp ta được không?' },
    ],
  },
  {
    id: 'mq08_mac', npc: 'macChapSu',
    nodes: [
      { t: 'Ồ, đệ tử mới. Có chuyện gì?' },
      { s: 'p', t: 'Đệ tử muốn hỏi về nhiệm vụ cuối cùng của Hàn Phong.' },
      { s: 'n', t: 'Một thoáng im lặng.' },
      { t: '…Hàn Phong. Đứa trẻ đáng thương. Lão phu giao cho nó nhiệm vụ diệt sói ở Hắc Phong Sơn — một nhiệm vụ bình thường thôi.' },
      { t: 'Có lẽ nó đã gặp Lang Vương. Con súc sinh đó ăn thịt không ít người. Lão phu rất đau lòng.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Trong thư, Hàn Phong viết ngài hứa cho huynh ấy vào nội môn…', if: [C.item('thuHanPhong')], go: 'press', tag: 'info' },
          { t: 'Đệ tử hiểu rồi.', go: 'leave' },
        ],
      },
      { id: 'press', s: 'n', t: 'Trong một khắc, ánh mắt Mạc chấp sự lạnh như băng. Rồi ông ta mỉm cười hiền hậu.' },
      { t: 'Đúng vậy. Lão phu thường hứa như thế để khích lệ bọn trẻ.' },
      { t: 'Ngươi cũng nên chuyên tâm tu luyện, đừng để những chuyện buồn này làm rối đạo tâm.', a: [A.flag('mac.suspicious')], go: 'end' },
      { id: 'leave', t: 'Đi đi. Chuyên tâm tu luyện.' },
    ],
  },
  {
    id: 'mq08_han2', npc: 'hanThach',
    nodes: [
      { if: [C.flag('mac.suspicious')], s: 'p', t: 'Mạc chấp sự nói Hàn Phong gặp Lang Vương. Nhưng khi ta nhắc tới lá thư… ánh mắt ông ta rất lạ.' },
      { if: [C.noFlag('mac.suspicious')], s: 'p', t: 'Mạc chấp sự nói Hàn Phong có lẽ đã gặp Lang Vương.' },
      { t: 'Lang Vương?! Không thể nào…' },
      { t: 'Ta không đi được — ta mới Luyện Khí Sơ Kỳ, ra Hắc Phong Sơn chỉ có chết. Ngươi giúp ta tìm hiểu được không?' },
      { t: 'Lão thợ săn Lão Mộc sống trong núi đã mấy chục năm. Nếu có ai thấy gì, thì là ông ấy.', a: [A.dao('nhanQua', 2)] },
    ],
  },
  {
    id: 'macChapSu_main', npc: 'macChapSu',
    nodes: [
      { if: [C.dao('maKhi', '>=', 15)], t: '…Trên người ngươi có mùi máu. Thú vị thật.', go: 'end' },
      { t: 'Chuyên tâm tu luyện. Chớ để ngoại vật làm loạn đạo tâm.' },
    ],
  },
  {
    id: 'langSuong_main', npc: 'langSuong',
    nodes: [
      { if: [C.active('mq14'), C.noFlag('ls.gaveDan'), C.not(C.item('trucCoDan')), C.any(C.dao('chinhDao', '>=', 20), C.favor('thanhVan', '>=', 30))], t: '', go: 'dan' },
      { if: [C.active('mq14'), C.noFlag('ls.gaveDan'), C.not(C.item('trucCoDan'))], t: '', go: 'danNo' },
      { if: [C.dao('maKhi', '>=', 20), C.noFlag('ls.maKhi')], t: '…Trên người ngươi có ma khí. Ngươi đã học thứ gì vậy?', a: [A.flag('ls.maKhi'), A.favor('thanhVan', -3)], go: 'end' },
      { if: [C.flag('chapter2')], t: '"Thiên Môn không tự đóng"… Ngươi định làm gì với điều đó?', go: 'end' },
      { t: 'Tu luyện có gì không hiểu thì cứ hỏi ta.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Sư tỷ nghĩ gì về những đệ tử mất tích?', if: [C.done('mq08')], go: 'missing', tag: 'info' },
          { t: 'Vì sao sư tỷ tu kiếm?', go: 'sword', tag: 'info' },
          { t: 'Không có gì.', go: 'end' },
        ],
      },
      { id: 'missing', t: 'Ta không tin chuyện yêu thú. Bảy đệ tử, cùng một người giao nhiệm vụ… Nhưng không có chứng cứ thì nói gì cũng vô ích.', go: 'end' },
      { id: 'sword', t: 'Sư phụ ta nói: kiếm là thứ duy nhất không biết nói dối.' },
      { t: 'Người đã chết mười năm trước. Ở Hắc Phong Sơn.', a: [A.dao('nhanQua', 1)], go: 'end' },
      { id: 'dan', t: 'Ngươi chuẩn bị đột phá Trúc Cơ?' },
      { t: 'Đây là viên Trúc Cơ Đan sư phụ để lại cho ta. Ta đã Trúc Cơ rồi, giữ cũng vô ích.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Đa tạ sư tỷ.', a: [A.item('trucCoDan'), A.flag('ls.gaveDan'), A.favor('thanhVan', 3)], go: 'end' },
          { t: 'Ta không thể nhận vật của sư phụ tỷ.', go: 'refuse' },
        ],
      },
      { id: 'refuse', t: 'Đừng khách sáo. Ngươi vào Táng Tiên Cốc mà chưa Trúc Cơ thì ta lại phải đi nhặt xác ngươi.', a: [A.item('trucCoDan'), A.flag('ls.gaveDan'), A.dao('nhanQua', 2)], go: 'end' },
      { id: 'danNo', t: 'Trúc Cơ Đan à… Đan Phòng đổi được bằng điểm cống hiến.' },
      { if: [C.dao('hacDao', '>=', 20)], t: 'Ta có một viên. Nhưng những chuyện ngươi làm dưới núi, ta đều nghe cả. Ta chưa đủ tin ngươi.', go: 'end' },
      { t: 'Ta có một viên — nhưng đó là di vật của sư phụ. Đợi khi ta hiểu ngươi hơn đã.' },
    ],
  },
  {
    id: 'sq12_offer', npc: 'langSuong',
    nodes: [
      { t: 'Ngươi sắp xuống núi à? Giúp ta gửi phong thư này cho Tô Vãn Tình ở Dược Phòng Vọng Nguyệt Thành.' },
      { t: 'Cô ấy là… bạn cũ.' },
      { s: 'p', t: '…', c: [{ t: 'Để ta đưa giúp.', a: [A.start('sq12'), A.item('thuLangSuong')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'mq11_coLao', npc: 'coLao',
    nodes: [
      { s: 'n', t: 'Cố lão trải phong thư lên bàn, soi dưới ánh nến rất lâu.' },
      { t: 'Mật ngữ của Huyết Ma Tông. Ấn huyết liên này… là lệnh thu mua. Người mua đặt "Dẫn Hồn Hương", nhận hàng ở Vọng Nguyệt Thành.' },
      { t: 'Dẫn Hồn Hương dùng để giữ hồn người chết không tan. Thứ này chỉ có một công dụng: nuôi trận pháp bằng hồn phách.' },
      { s: 'p', t: 'Người của Huyết Ma Tông đứng sau chuyện đệ tử mất tích?' },
      { t: 'Ma tông bán hương. Còn kẻ mua…' },
      { s: 'n', t: 'Cố lão liếc về phía cửa, hạ giọng.' },
      { t: 'Kẻ biết rõ đệ tử nào đi nhiệm vụ ở đâu, vào lúc nào — chỉ có thể là người trong tông.' },
      { t: 'Đừng nói với ai. Tới Vọng Nguyệt Thành tìm Thiên Cơ Các — bọn họ bán tin tức, kể cả tin về Ma tông.' },
    ],
  },
  {
    id: 'sq13_offer', npc: 'coLao',
    nodes: [
      { t: 'Ngươi có biết vì sao Tàng Kinh Các có một kệ sách trống không?' },
      { t: 'Ba trăm năm trước, một vị tổ sư đã xé ba trang trong cuốn "Thượng Cổ Kỷ" rồi giấu đi. Lão tìm cả đời mới lần ra dấu vết: một trang trong tông, một trang ở mộ hoang Hắc Phong Sơn, một trang trôi dạt ra chợ đen Vọng Nguyệt.' },
      { s: 'p', t: '…', c: [{ t: 'Để đệ tử tìm.', a: [A.start('sq13')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq13_end', npc: 'coLao',
    nodes: [
      { s: 'n', t: 'Cố lão ghép ba trang sách lại. Bàn tay già nua run lên.' },
      { t: '「…các giới vốn thông nhau. Tiên nhân hạ phàm, phàm nhân phi thăng, yêu ma qua lại như người đi chợ.」' },
      { t: '「Đến năm ấy, có kẻ đóng Thiên Môn. Từ đó phi thăng khó như lên trời, thọ nguyên tu sĩ chỉ còn một phần mười.」' },
      { t: '「Chư tông biết, nhưng không nói. Vì kẻ đóng cửa đã hứa…」' },
      { s: 'n', t: 'Trang cuối bị xé mất nửa dưới.' },
      { t: '…Hứa cái gì chứ. Hừ. Thì ra tổ sư xé nó đi vì thế.' },
      { s: 'n', t: 'Vô Tự Thiên Thư nóng lên. Trên một trang trắng, hai chữ hiện ra: 「Nhân Quả」. Từ nay, ngươi cảm nhận được sợi dây vô hình nối mọi việc mình làm.', a: [A.flag('codex.nhanQua'), A.codex('td_nhanQua')] },
    ],
  },
  {
    id: 'mq13_coLao', npc: 'coLao',
    nodes: [
      { s: 'n', t: 'Cố lão lật từng trang sổ sách, rồi dừng lại ở một dòng.' },
      { t: '"Dẫn Hồn Hương — ba mươi bó. Người nhận: Mạc." Kèm theo con dấu ngoại môn Thanh Vân.' },
      { s: 'p', t: 'Mạc chấp sự…!' },
      { t: 'Một cuốn sổ của tiệm thuốc, một con dấu có thể làm giả… không đủ để buộc tội một chấp sự trưởng lão. Hắn sẽ chối, và người trên kia sẽ tin hắn.' },
      { t: 'Thiên Cơ Các nói Táng Tiên Cốc sắp mở. Mạc Huyền đã xin tông chủ cho dẫn đoàn đệ tử vào thám hiểm.' },
      { t: 'Nếu hắn cần máu đệ tử để làm gì đó — thì nơi đó chính là chỗ hắn sẽ làm.' },
      { t: 'Ngươi phải mạnh lên. Luyện Khí đứng trước Trúc Cơ — không có cơ hội nào hết. Đột phá Trúc Cơ trước khi bí cảnh mở.' },
      { t: 'Trúc Cơ Đan thì Đan Phòng đổi được. Hoặc… con bé Lăng Sương có một viên.' },
    ],
  },
  {
    id: 'mq15_ls', npc: 'langSuong',
    nodes: [
      { t: 'Ngươi về rồi. Có chuyện lớn: cổ môn ở Hắc Phong Sơn đã mở — Táng Tiên Cốc xuất thế.' },
      { t: 'Mạc chấp sự xin tông chủ cho dẫn đoàn đệ tử ngoại môn vào thám hiểm. Hàn Thạch cũng có tên trong danh sách.' },
      { s: 'p', t: 'Sư tỷ, có chuyện này ta phải nói…' },
      { s: 'n', t: 'Ngươi kể về mật thư, Dẫn Hồn Hương, và cái tên trong sổ sách.' },
      { s: 'n', t: 'Bàn tay Lăng Sương siết chặt chuôi kiếm đến trắng bệch.' },
      { t: '…Ta đã ngờ ngợ từ lâu. Không có chứng cứ, tông môn sẽ không tin chúng ta. Ta sẽ đi cùng đoàn. Ngươi cũng vậy.' },
      { t: 'Lối vào ở tận cùng phía đông Hắc Phong Sơn, sau rừng cổ thụ. Cẩn thận.', a: [A.flag('tt.open')] },
    ],
  },
  {
    id: 'tv_stele',
    nodes: [
      { s: 'n', t: 'Bia Tổ Huấn: 「Thanh Vân chi đạo — hộ thương sinh, trảm yêu tà, thủ thiên môn.」' },
      { s: 'n', t: 'Ba chữ cuối cùng — "thủ thiên môn", giữ cửa trời — đã bị ai đó dùng kiếm cạo mờ đi.', a: [A.codex('td_toHuan')] },
    ],
  },
];
