import { A } from '../../logic/actions.js';
import { C } from '../../logic/conditions.js';
import type { DialogueDef } from '../types.js';

/** Thanh Hà Thôn & phần mở đầu. `{name}` = tên nhân vật, `{{nam|nữ}}` = xưng hô theo giới tính. */
export const THANH_HA_DIALOGUES: DialogueDef[] = [
  {
    id: 'mq01_talk', npc: 'truongThon',
    nodes: [
      { s: 'n', t: 'Nắng sớm rọi xuống quảng trường. Lý lão chống gậy đứng dưới gốc đa, mắt nhìn về phía rặng núi đen xa xa.' },
      { t: '{name} đấy à? Lại đây. Đêm qua con có nghe tiếng sói tru không?' },
      { s: 'p', t: '…', c: [{ t: 'Có. Tru suốt đêm.' }, { t: 'Con ngủ say, không nghe gì cả.' }] },
      { t: 'Ba mươi năm nay, sói Hắc Phong Sơn chưa từng xuống gần làng. Chim chóc cũng bỏ đi cả… Già này linh cảm chẳng lành.' },
      { t: 'Thôi, chuyện trời đất để trời đất lo. Tần Dược Bà đang cần linh thảo để bào chế thuốc, mà lưng bà ấy yếu rồi. Con chạy giúp một chuyến nhé?' },
      { s: 'p', t: '…', c: [{ t: 'Con đi ngay.', go: 'ok' }, { t: 'Sao lại là con?', go: 'why' }] },
      { id: 'why', t: 'Vì cả làng này chỉ có con chịu ngồi nghe bà ấy lải nhải về "linh khí" với "đạo pháp" mà không ngủ gật.' },
      { t: 'Cha mẹ con năm xưa cũng vậy… hay ra miếu Sơn Thần ngồi cả buổi. Thôi, đi đi.' },
      { id: 'ok', t: 'Ngoan. Nhà Dược Bà ở phía đông quảng trường, mái tranh có giàn mướp. Linh thảo thì mọc trong rừng trúc phía tây.' },
    ],
  },
  {
    id: 'mq02_turnin', npc: 'duocBa',
    nodes: [
      { t: 'Ba nhánh… mà nhánh nào cũng mập mạp thế này.' },
      { s: 'n', t: 'Bà đưa cọng linh thảo lên mũi ngửi, chân mày nhíu lại.' },
      { t: 'Lạ thật. Linh khí trong cỏ năm nay dày gấp mấy lần năm trước.' },
      { s: 'p', t: 'Linh khí? Bà lại nói chuyện tiên nhân rồi.' },
      { t: 'Hừ, con nít biết gì. Thanh Hà Thôn nằm dưới chân Thanh Vân Tông — tiên nhân thật sự ở trên núi kia kìa. Khi linh khí dâng lên bất thường, ắt có biến.' },
      { t: 'Cầm mấy viên Hồi Khí Đan bà luyện đây. Trời sắp tối rồi — về nhà đóng cửa cài then.' },
      { s: 'n', t: 'Mặt trời lặn nhanh hơn thường lệ. Từ phía Hắc Phong Sơn, tiếng tru vang lên — lần này rất gần.', a: [A.event('prologueNight')] },
    ],
  },
  {
    id: 'ev_awaken',
    nodes: [
      { s: 'n', t: 'Ngươi lao vào Miếu Sơn Thần, chèn chặt cửa. Bên ngoài, móng sói cào lên gỗ ken két.' },
      { s: 'n', t: 'Dưới lớp bụi dày trên thần án có thứ gì đó đang phát sáng mờ mờ.' },
      { s: 'n', t: 'Một cuốn sách. Bìa không chữ, trang không chữ. Nhưng khi tay ngươi chạm vào—' },
      { s: 'n', t: 'Những trang giấy tự lật. Một dòng chữ hiện lên, như được viết bởi một ngọn bút vô hình:' },
      { s: '#Vô Tự Thiên Thư', t: '「Thiên địa vô danh, vạn vật hữu khí. Dẫn khí nhập thể — là bước đầu tiên.」' },
      { s: 'n', t: 'Một dòng khí ấm áp chảy từ cuốn sách vào lòng bàn tay, men theo kinh mạch, tụ lại nơi đan điền.' },
      {
        s: 'n', t: 'Ngươi đã cảm nhận được linh khí. Từ khoảnh khắc này, ngươi không còn là phàm nhân.',
        a: [A.realm('luyenKhi', 0), A.item('thienThu'), A.learn('voDanhQuyet'), A.flag('pro.awakened'), A.codex('td_thienThu'), A.codex('td_canhGioi')],
      },
      { s: 'n', t: '(Nhấn T để tọa thiền hấp thu linh khí. Nhấn Q để thi triển Linh Khí Đạn về phía con trỏ chuột.)' },
    ],
  },
  {
    id: 'mq05_langSuong', npc: 'langSuong',
    nodes: [
      { s: 'n', t: 'Nữ tu áo trắng, lưng đeo trường kiếm. Thanh phi kiếm vừa chém tan bầy sói giờ đã nằm yên trong vỏ.' },
      { t: 'Ngươi không sao chứ?' },
      { t: 'Lạ thật. Một người trong làng nhỏ lại có linh khí lưu chuyển trong kinh mạch… Ngươi tu luyện từ bao giờ?' },
      {
        s: 'p', t: '…', c: [
          { t: 'Ta tìm thấy một cuốn sách trong miếu.', go: 'tell', tag: 'info', a: [A.flag('ls.knowsBook')] },
          { t: 'Ta cũng không biết. Lúc sợ quá thì tự nhiên có.', go: 'hide', a: [A.flag('ls.hidden')] },
        ],
      },
      { id: 'tell', t: 'Sách?' },
      { s: 'n', t: 'Ngươi đưa cuốn sách cho nàng. Trong tay nàng, mọi trang đều trắng tinh — kể cả trang đầu.' },
      { t: 'Chỉ là một quyển sách trắng. Có lẽ linh khí của Sơn Thần miếu đã thức tỉnh ngươi.' },
      { s: 'n', t: 'Cuốn sách trở về tay ngươi. Dòng chữ trên trang đầu vẫn ở đó — chỉ ngươi thấy được.', go: 'cont' },
      { id: 'hide', t: 'Tự nhiên có?' },
      { s: 'n', t: 'Nàng nhìn ngươi rất lâu.' },
      { t: '…Thiên hạ rộng lớn, kỳ duyên không thiếu. Ta không hỏi nữa.' },
      { id: 'cont', t: 'Ta là Lăng Sương, nội môn đệ tử Thanh Vân Kiếm Tông. Tông môn cảm ứng được yêu khí bất thường ở đây nên phái ta xuống núi.' },
      { t: 'Bầy sói này không tự xuống núi đâu. Trên cổ con đầu đàn có dấu ấn trận văn — có kẻ điều khiển chúng.' },
      { t: 'Thanh Vân Tông đang mở khảo hạch nhập môn. Với tư chất của ngươi — nên thử một lần.' },
      { s: 'p', t: '…', c: [{ t: 'Ta sẽ đến.', go: 'dawn' }, { t: 'Tu tiên để làm gì?', go: 'why' }] },
      { id: 'why', t: 'Để không phải đứng nhìn làng mình bị thiêu rụi mà bất lực.' },
      { t: '…Ít nhất, đó là lý do của ta.' },
      { id: 'dawn', s: 'n', t: 'Phương đông hửng sáng. Bầy sói đã tan, nhưng Thanh Hà Thôn ngổn ngang.', a: [A.event('dawn')] },
    ],
  },
  {
    id: 'mq05_chief', npc: 'truongThon',
    nodes: [
      { if: [C.flag('pro.saved')], t: 'Con về rồi! Tiểu Hổ kể con xông vào bầy sói cứu nó… Già này không biết nói sao cho phải.', a: [A.favor('thanhHa', 10), A.dao('danhVong', 3)] },
      { if: [C.noFlag('pro.saved')], t: 'Con về rồi… Tiểu Hổ bị sói cắn nát chân. Dược Bà nói sau này khó đi lại bình thường.' },
      { if: [C.noFlag('pro.saved')], t: 'Không phải lỗi của con. Đêm qua, ai cũng chỉ là người phàm.' },
      { t: 'Tiên tử Thanh Vân Tông đã kể với già. Con có tiên duyên.' },
      { s: 'n', t: 'Lý lão thở dài, ánh mắt xa xăm.' },
      { t: 'Đi đi. Thanh Hà Thôn nhỏ bé lắm, không giữ nổi con đâu. Lối lên Thanh Vân Tông ở phía bắc, qua cây cầu gỗ.', a: [A.stones(20)] },
      { t: 'Nhớ kỹ một điều: tiên nhân trên núi cũng là người. Có người tốt, có kẻ xấu. Đừng tin ai chỉ vì họ mặc áo trắng.' },
    ],
  },
  {
    id: 'truongThon_idle', npc: 'truongThon',
    nodes: [{ t: 'Đi giúp Dược Bà đi con. Trời tối là không được ra khỏi làng đâu đấy.' }],
  },
  {
    id: 'truongThon_after', npc: 'truongThon',
    nodes: [
      { t: 'Làng đang dần sửa sang lại. Có con trên núi, bà con cũng yên tâm hơn.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Hắc Phong Sơn là nơi thế nào?', go: 'hp', tag: 'info' },
          { t: 'Cha mẹ con năm xưa là người thế nào?', go: 'parents', tag: 'info' },
          { t: 'Con đi đây.', go: 'end' },
        ],
      },
      { id: 'hp', t: 'Núi phía đông. Xưa kia có người lên hái thuốc, săn thú. Từ khi bọn Hắc Phong Trại chiếm núi thì chẳng ai dám lên nữa. Nghe nói sâu trong núi có một cổ môn bằng đá, không ai mở được.', go: 'end' },
      { id: 'parents', t: 'Cha con là thợ săn, mẹ con biết chút y thuật. Mười năm trước họ lên Hắc Phong Sơn tìm một vị thuốc… rồi không về nữa.' },
      { t: 'Năm ấy cũng có tiếng sói tru như bây giờ.', a: [A.dao('nhanQua', 1)] },
    ],
  },
  {
    id: 'sq04_offer', npc: 'truongThon',
    nodes: [
      { t: 'Bầy sói vẫn rình rập quanh Hắc Phong Sơn, đêm nào chó trong làng cũng sủa. Con giờ là người tu tiên rồi… có thể giúp làng diệt bớt chúng không?' },
      { s: 'p', t: '…', c: [{ t: 'Để con lo.', a: [A.start('sq04')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq04_end', npc: 'truongThon',
    nodes: [{ t: 'Mấy đêm nay làng ngủ yên rồi. Đây là chút lòng thành của bà con — đừng từ chối.' }],
  },
  {
    id: 'duocBa_idle', npc: 'duocBa',
    nodes: [{ t: 'Linh thảo mọc trong rừng trúc phía tây làng. Nhớ hái phần lá, để lại gốc cho nó mọc lại.' }],
  },
  {
    id: 'duocBa_shop', npc: 'duocBa',
    nodes: [
      { t: 'Vết thương ngoài da thì bà lo được. Còn vết thương trong lòng… phải tự con thôi.' },
      { s: 'p', t: '…', c: [{ t: 'Cho con xem thuốc.', a: [A.shop('duocBa')], tag: 'trade' }, { t: 'Con đi đây.' }] },
    ],
  },
  {
    id: 'thoRen_main', npc: 'thoRen',
    nodes: [
      { t: 'Hửm? Muốn binh khí à? Thép của Vương Đại Chùy không đẹp, nhưng không bao giờ gãy.' },
      { s: 'p', t: '…', c: [{ t: 'Xem hàng.', a: [A.shop('thoRen')], tag: 'trade' }, { t: 'Đi đây.' }] },
    ],
  },
  {
    id: 'sq01_offer', npc: 'thoRen',
    nodes: [
      { t: 'Đêm sói tập kích, cả làng chỉ có ba cây đao cùn. Ta muốn rèn thêm binh khí cho bà con phòng thân, nhưng hết sạch quặng rồi.' },
      { t: 'Khoáng mạch ở phía đông bắc Hắc Phong Sơn có quặng sắt — có điều ở đó lắm dơi hút máu.' },
      { s: 'p', t: '…', c: [{ t: 'Để ta đi lấy.', a: [A.start('sq01')] }, { t: 'Để sau.' }] },
    ],
  },
  {
    id: 'sq01_turnin', npc: 'thoRen',
    nodes: [
      { t: 'Năm khối quặng tốt! Để đáp lễ, ta rèn tặng ngươi một món. Chọn đi:' },
      {
        s: 'p', t: '…', c: [
          { t: 'Thiết Kiếm.', a: [A.item('kiemSat')] },
          { t: 'Khảm Sơn Đao.', a: [A.item('daoSat')] },
          { t: 'Không cần — cứ rèn cho dân làng.', tag: 'chinh', a: [A.dao('chinhDao', 4), A.favor('thanhHa', 5)] },
        ],
      },
      { t: 'Ha! Đi đường cẩn thận.' },
    ],
  },
  {
    id: 'laoPhuc_main', npc: 'laoPhuc',
    nodes: [
      { if: [C.active('sq22'), C.item('hangLau')], t: '', go: 'sq22' },
      { t: 'Lão Phúc tạp hóa đây — kim chỉ, dầu đèn, thuốc men, cái gì cũng có!' },
      { s: 'p', t: '…', c: [{ t: 'Xem hàng.', a: [A.shop('tapHoa')], tag: 'trade' }, { t: 'Đi đây.' }], go: 'end' },
      { id: 'sq22', s: 'n', t: 'Lão Phúc liếc thấy kiện hàng bọc vải đen. Nụ cười trên mặt lão tắt ngấm.' },
      { t: '…Lão Quỷ gửi à? Đưa đây, đưa đây — khẽ thôi.' },
      {
        s: 'p', t: '…', c: [
          { t: 'Giao hàng.', tag: 'hac', go: 'deal', a: [A.take('hangLau'), A.dao('hacDao', 6), A.flag('sq22.done'), A.flag('hacThi.open')] },
          { t: 'Mở ra xem trước đã.', go: 'open' },
        ],
      },
      { id: 'deal', t: 'Khá lắm. Ở cái làng này… ai mà chẳng phải kiếm sống.' },
      { s: 'n', t: 'Từ nay, chợ đen Vọng Nguyệt Thành sẽ mở cửa với ngươi.', go: 'end' },
      { id: 'open', s: 'n', t: 'Bên trong là hàng chục bó hương màu tro, đóng dấu một đóa sen đỏ như máu.' },
      { t: 'Đừng nhìn ta như vậy! Ta chỉ là người trung chuyển. Hàng đi lên núi — ai mua thì ta không biết!' },
      { s: 'p', t: 'Lên núi?' },
      { t: 'Lên… lên Thanh Vân Tông! Có người trên đó trả giá rất cao. Ta thề chỉ biết có vậy!' },
      {
        s: 'p', t: '…', c: [
          { t: 'Vẫn giao. Không phải việc của ta.', tag: 'hac', go: 'end', a: [A.take('hangLau'), A.dao('hacDao', 10), A.flag('sq22.done'), A.flag('hacThi.open')] },
          {
            t: 'Số hương này ta tịch thu.', tag: 'chinh', go: 'seize',
            a: [A.take('hangLau'), A.item('danHonHuong'), A.dao('chinhDao', 6), A.dao('nhanQua', 3), A.favor('thanhHa', -3), A.flag('sq22.done'), A.flag('hacThi.ban')],
          },
        ],
      },
      { id: 'seize', t: 'Ngươi… ngươi sẽ hối hận! Bọn họ không phải người ngươi đụng vào được đâu!' },
    ],
  },
  {
    id: 'tieuHo_idle', npc: 'tieuHo',
    nodes: [{ t: '{{Huynh|Tỷ}} ơi, ông trưởng thôn bảo tối nay không được ra bờ sông. Nghe nói có sói!' }],
  },
  {
    id: 'tieuHo_after', npc: 'tieuHo',
    nodes: [
      { if: [C.flag('pro.saved')], t: '{{Huynh|Tỷ}} ơi! Hôm đó {{huynh|tỷ}} đánh sói ngầu quá! Lớn lên đệ cũng muốn tu tiên giống {{huynh|tỷ}}!', go: 'end' },
      { s: 'n', t: 'Tiểu Hổ khập khiễng bước tới, chân quấn đầy vải.' },
      { t: 'Chân đệ đau lắm… nhưng Dược Bà nói sẽ đỡ thôi. {{Huynh|Tỷ}} đừng buồn nha.' },
    ],
  },
  {
    id: 'aNhi_idle', npc: 'aNhi',
    nodes: [
      { if: [C.done('sq02'), C.flag('sq02.return')], t: 'Tiểu Bạch hôm nay ăn hết ba con cá! Mà sao cái đuôi thứ hai của nó cứ dài ra thế nhỉ?', go: 'end' },
      { if: [C.done('sq02')], t: 'Muội hay ra bìa rừng trúc. Đôi khi thấy một đốm trắng nhìn muội từ xa…', go: 'end' },
      { t: 'Tiểu Bạch ơi… Tiểu Bạch đâu rồi…' },
    ],
  },
  {
    id: 'sq02_offer', npc: 'aNhi',
    nodes: [
      { t: '{{Ca ca|Tỷ tỷ}}… Đêm sói tập kích, Tiểu Bạch sợ quá chạy vào rừng trúc rồi. Nó trắng muốt, mắt xanh như nước suối.' },
      { t: '{{Ca ca|Tỷ tỷ}} tìm giúp muội được không?' },
      { s: 'p', t: '…', c: [{ t: 'Để ta tìm.', a: [A.start('sq02')] }, { t: 'Để sau nhé.' }] },
    ],
  },
  {
    id: 'sq02_cat',
    nodes: [
      { s: 'n', t: 'Trong bụi trúc, một sinh vật nhỏ trắng muốt đang run rẩy. Không phải mèo — là một con hồ ly con.' },
      { s: 'n', t: 'Đôi mắt xanh biếc nhìn ngươi, và một giọng nói non nớt vang lên trong đầu:' },
      { s: '#Tiếng nói trong đầu', t: 'Đừng… đừng bắt ta về làm mèo nữa… Mẹ ta đang tìm ta…' },
      {
        s: 'p', t: '…', c: [
          { t: 'Ôm nó về cho Bé Nhị.', go: 'back', a: [A.flag('sq02.found'), A.flag('sq02.return')] },
          { t: 'Thả nó về với rừng.', tag: 'yeu', go: 'free', a: [A.flag('sq02.found'), A.flag('sq02.release'), A.favor('yeuToc', 10), A.dao('nhanQua', 5)] },
        ],
      },
      { id: 'back', s: 'n', t: 'Hồ ly con rên khẽ nhưng không chống cự.', go: 'end' },
      { id: 'free', s: 'n', t: 'Nó dụi đầu vào tay ngươi rồi biến mất vào rừng sâu. Từ xa, một tiếng hồ ly kêu dài đáp lại.' },
    ],
  },
  {
    id: 'sq02_end', npc: 'aNhi',
    nodes: [
      { if: [C.flag('sq02.return')], t: 'Tiểu Bạch! A… sao Tiểu Bạch lại có… hai cái đuôi?' },
      { if: [C.flag('sq02.return')], s: 'n', t: 'Bé Nhị ôm chầm lấy con hồ ly, chẳng hề bận tâm.', a: [A.dao('chinhDao', 2)] },
      { if: [C.flag('sq02.return')], t: 'Cảm ơn {{ca ca|tỷ tỷ}}!', go: 'end' },
      { s: 'p', t: 'Tiểu Bạch… tìm được mẹ rồi. Nó không phải mèo đâu.' },
      { s: 'n', t: 'Bé Nhị mím môi, mắt đỏ hoe.' },
      { t: '…Vậy là Tiểu Bạch được về nhà rồi. Muội không buồn đâu.', a: [A.dao('nhanQua', 2)] },
    ],
  },
  {
    id: 'quaPhu_idle', npc: 'quaPhu',
    nodes: [
      { if: [C.done('sq03')], t: 'Mẹ con tôi giờ sống yên ổn rồi. Ơn của ngài, tôi không quên.', go: 'end' },
      { s: 'n', t: 'Liễu thị ngồi khâu áo bên hiên, đôi mắt đỏ hoe.' },
    ],
  },
  {
    id: 'sq03_offer', npc: 'quaPhu',
    nodes: [
      { t: 'Chồng tôi mất mùa đông năm ngoái… để lại món nợ cờ bạc một trăm linh thạch.' },
      { t: 'Cường Ba ngày nào cũng tới đập cửa, nói không trả thì bắt con gái tôi đi gán nợ…' },
      { s: 'p', t: '…', c: [{ t: 'Để ta nói chuyện với hắn.', a: [A.start('sq03')] }, { t: 'Ta không giúp được.' }] },
    ],
  },
  {
    id: 'sq03_thug', npc: 'cuongBa',
    nodes: [
      { t: 'Nhìn cái gì? Nợ nần của nhà người ta, liên quan gì tới ngươi?' },
      {
        s: 'p', t: '…', c: [
          {
            t: 'Ta trả thay nàng. (100 linh thạch)', tag: 'chinh', go: 'paid', if: [C.stones(100)], locked: 'Không đủ 100 linh thạch',
            a: [A.stones(-100), A.dao('chinhDao', 6), A.dao('danhVong', 4), A.flag('sq03.resolved'), A.flag('sq03.paid')],
          },
          {
            t: 'Cút khỏi làng. Đừng để ta thấy mặt nữa.', tag: 'hac', go: 'scared', if: [C.minLevel(2)], locked: 'Cần Luyện Khí Trung Kỳ',
            a: [A.dao('hacDao', 4), A.flag('sq03.resolved'), A.flag('sq03.scared')],
          },
          { t: 'Đánh gãy chân hắn.', tag: 'hac', go: 'beaten', a: [A.dao('hacDao', 3), A.dao('satNghiep', 2), A.favor('thanhHa', -2), A.flag('sq03.resolved'), A.flag('sq03.beaten')] },
          { t: 'Giết hắn.', tag: 'sat', go: 'killed', a: [A.dao('satNghiep', 15), A.dao('hacDao', 5), A.favor('thanhHa', -15), A.flag('sq03.resolved'), A.flag('sq03.killed')] },
        ],
      },
      { id: 'paid', t: 'Hà… có người chịu chi thì tốt. Giấy nợ đây, coi như xong.', go: 'end' },
      { id: 'scared', s: 'n', t: 'Ngươi khẽ thả linh áp. Mặt Cường Ba tái mét, chân run lẩy bẩy.' },
      { t: 'Tiên… tiên nhân tha mạng! Tiểu nhân đi ngay, đi ngay!', go: 'end' },
      { id: 'beaten', s: 'n', t: 'Rắc. Cường Ba gào lên rồi lết đi. Dân làng nhìn ngươi bằng ánh mắt khác hẳn.', go: 'end' },
      { id: 'killed', s: 'n', t: 'Một chưởng. Cường Ba gục xuống, không bao giờ đứng dậy nữa. Hắn đáng ghét — nhưng hắn chỉ là một phàm nhân.' },
    ],
  },
  {
    id: 'sq03_end', npc: 'quaPhu',
    nodes: [
      { if: [C.flag('sq03.paid')], t: 'Ân nhân… món nợ này tôi khắc cốt ghi tâm.', go: 'end' },
      { if: [C.flag('sq03.scared')], t: 'Hắn bỏ đi thật rồi… Cảm ơn ngài.', go: 'end' },
      { if: [C.flag('sq03.beaten')], t: 'Hắn… bị thương nặng lắm à? Dù sao… cũng cảm ơn ngài.', go: 'end' },
      { s: 'n', t: 'Liễu thị run rẩy lùi lại một bước.' },
      { t: 'Ngài… giết hắn? Tôi chỉ muốn hắn để yên cho mẹ con tôi thôi mà…' },
    ],
  },
  {
    id: 'th_board',
    nodes: [
      { s: 'n', t: 'Bảng cáo thị: 「Thanh Vân Tông khai sơn môn, thu nhận đệ tử có linh căn từ mười hai đến hai mươi tuổi.」' },
      { s: 'n', t: 'Bên dưới, ai đó dùng than viết nguệch ngoạc: 「Năm nay lại thêm người không về.」' },
    ],
  },
  {
    id: 'th_grave',
    nodes: [
      { s: 'n', t: 'Hai nấm mộ nhỏ dưới gốc tùng. Hương đã tàn. Bia khắc: 「Song thân — con cháu phụng thờ.」' },
      {
        s: 'p', t: '…', c: [
          { t: 'Thắp một nén hương.', if: [C.noFlag('th.grave')], go: 'incense', a: [A.flag('th.grave'), A.dao('nhanQua', 1)] },
          { t: 'Lặng lẽ rời đi.', go: 'end' },
        ],
      },
      { id: 'incense', s: 'n', t: 'Khói hương bay thẳng lên trời. Gió lặng đi một khắc, như có ai đó đang lắng nghe.' },
    ],
  },
];
