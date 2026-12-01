import { A } from '../../logic/actions.js';
import type { DialogueDef } from '../types.js';

/** One-time, class-aware advice. NPC talk routing decides which case is shown. */
export const CLASS_GUIDE_DIALOGUES: DialogueDef[] = [
  {
    id: 'classGuide_kiemTu', npc: 'thoRen',
    nodes: [
      { t: 'Nhìn cách ngươi đặt tay lên chuôi kiếm là biết người đi Kiếm đạo. Kiếm Tu quý nhất là nhịp ra vào, không phải cứ có kiếm tốt là thắng.', a: [A.flag('classAdvice.kiemTu')] },
      { s: 'p', t: 'Ta nên rèn theo hướng nào?', c: [
        { t: 'Lấy công và thân pháp làm sở trường.', go: 'special', a: [A.flag('classBuild.kiemTu', 'special')] },
        { t: 'Bổ sung khí huyết để đánh ổn định.', go: 'safe', a: [A.flag('classBuild.kiemTu', 'safe')] },
      ] },
      { id: 'special', t: 'Vậy ưu tiên kiếm có công, bạo kích hoặc Kim/Phong. Nhưng nhớ chừa một nhịp né, đừng tham chiêu cuối.', go: 'end' },
      { id: 'safe', t: 'Áo và ngọc bội có khí huyết sẽ sửa điểm yếu của Kiếm Tu. Sống được mới có lần xuất kiếm thứ hai.', go: 'end' },
    ],
  },
  {
    id: 'classGuide_theTu', npc: 'thoRen',
    nodes: [
      { t: 'Khớp tay chai, bộ pháp nặng mà chắc. Thể Tu không cần lưỡi kiếm hào nhoáng; thân thể của ngươi mới là pháp bảo.', a: [A.flag('classAdvice.theTu')] },
      { s: 'p', t: 'Ta nên chú trọng điều gì?', c: [
        { t: 'Đứng tuyến trước bảo vệ đồng đội.', go: 'guard', a: [A.flag('classBuild.theTu', 'guard')] },
        { t: 'Áp sát và kết thúc địch thật nhanh.', go: 'break', a: [A.flag('classBuild.theTu', 'break')] },
      ] },
      { id: 'guard', t: 'Ưu tiên khí huyết, phòng ngự và giảm sát thương. Vào tổ đội, hãy kéo yêu thú khỏi Y Tu và Pháp Tu.', go: 'end' },
      { id: 'break', t: 'Tìm quyền sáo tăng công và xuyên giáp, nhưng vẫn phải giữ đủ phòng ngự để không gục giữa combo.', go: 'end' },
    ],
  },
  {
    id: 'classGuide_loiTu', npc: 'thoRen',
    nodes: [
      { t: 'Lôi khí quanh ngươi làm thanh sắt này rung lên. Lôi Tu bộc phát rất nhanh, nhưng linh lực cạn cũng nhanh chẳng kém.', a: [A.flag('classAdvice.loiTu')] },
      { s: 'p', t: 'Nên chọn pháp khí ra sao?', c: [
        { t: 'Tối đa hóa lôi lực bộc phát.', go: 'storm', a: [A.flag('classBuild.loiTu', 'storm')] },
        { t: 'Giảm hồi chiêu để đánh đều hơn.', go: 'flow', a: [A.flag('classBuild.loiTu', 'flow')] },
      ] },
      { id: 'storm', t: 'Chọn món tăng Lôi, công phép và bạo kích. Dồn lôi ấn đủ rồi mới giáng đòn lớn.', go: 'end' },
      { id: 'flow', t: 'Hồi chiêu và linh lực sẽ giúp ngươi duy trì áp lực. Trong tổ đội, dùng lôi pháp ngắt chiêu địch trước.', go: 'end' },
    ],
  },
  {
    id: 'classGuide_yTu', npc: 'duocBa',
    nodes: [
      { t: 'Mùi dược thảo trên tay con không giấu được lão bà này. Y Tu cứu người phải biết giữ mạng mình trước.', a: [A.flag('classAdvice.yTu')] },
      { s: 'p', t: 'Con nên chọn hướng tu nào?', c: [
        { t: 'Chuyên hồi phục và thanh tẩy.', go: 'heal', a: [A.flag('classBuild.yTu', 'heal')] },
        { t: 'Dùng độc thuật để tự chiến đấu.', go: 'poison', a: [A.flag('classBuild.yTu', 'poison')] },
      ] },
      { id: 'heal', t: 'Ưu tiên linh lực, hiệu quả hồi phục và Mộc/Thủy. Trong tổ đội đứng sau người chống chịu, đừng chạy lên cứu một kẻ đã lao quá sâu.', go: 'end' },
      { id: 'poison', t: 'Độc cần thời gian phát tác, nên con vẫn cần thân pháp và hồi chiêu. Khi đồng đội nguy cấp, chữa trị vẫn là việc trước tiên.', go: 'end' },
    ],
  },
  {
    id: 'classGuide_phapTu', npc: 'coLao',
    nodes: [
      { t: 'Pháp Tu mà chỉ đọc khẩu quyết thì sớm muộn cũng bị áp sát. Hiểu phạm vi và thời điểm thi pháp mới là học vấn thật sự.', a: [A.flag('classAdvice.phapTu')] },
      { s: 'p', t: 'Đệ tử nên chọn công pháp thế nào?', c: [
        { t: 'Theo đúng nguyên tố linh căn.', go: 'root', a: [A.flag('classBuild.phapTu', 'root')] },
        { t: 'Chọn khống chế để bù khả năng cận chiến.', go: 'control', a: [A.flag('classBuild.phapTu', 'control')] },
      ] },
      { id: 'root', t: 'Công pháp hợp linh căn tu nhanh và ổn định hơn. Ưu tiên linh lực, công phép, rồi mới nghĩ tới sát thương bạo phát.', go: 'end' },
      { id: 'control', t: 'Băng, Thủy và các hiệu ứng làm chậm sẽ cho ngươi khoảng cách. Tổ đội cũng luôn cần người gom và giữ địch.', go: 'end' },
    ],
  },
  {
    id: 'classGuide_tranTu', npc: 'coLao',
    nodes: [
      { t: 'Trận Tu thắng từ trước khi giao tranh bắt đầu. Đặt sai tâm trận thì pháp lực mạnh đến đâu cũng chỉ là vẽ bùa trên nước.', a: [A.flag('classAdvice.tranTu')] },
      { s: 'p', t: 'Đệ tử nên dựng trận theo hướng nào?', c: [
        { t: 'Khống chế khu vực và bảo vệ tổ đội.', go: 'ward', a: [A.flag('classBuild.tranTu', 'ward')] },
        { t: 'Dồn sát thương vào tâm trận.', go: 'burst', a: [A.flag('classBuild.tranTu', 'burst')] },
      ] },
      { id: 'ward', t: 'Ưu tiên hồi chiêu, phạm vi và hiệu lực kết giới. Hãy dựng trận nơi đồng đội thực sự sẽ chiến đấu.', go: 'end' },
      { id: 'burst', t: 'Dụ địch vào tâm rồi mới kích trận. Công phép quan trọng, nhưng trận không trúng thì mọi chỉ số đều vô nghĩa.', go: 'end' },
    ],
  },
  {
    id: 'classGuide_nguThu', npc: 'thoSan',
    nodes: [
      { t: 'Dã thú không phải binh khí. Ngự Thú muốn linh thú liều mạng cho mình thì trước hết phải hiểu tập tính và giữ nó sống.', a: [A.flag('classAdvice.nguThu')] },
      { s: 'p', t: 'Ta nên phối hợp với linh thú thế nào?', c: [
        { t: 'Để linh thú giữ địch ở tuyến trước.', go: 'front', a: [A.flag('classBuild.nguThu', 'front')] },
        { t: 'Cùng linh thú dồn sát thương một mục tiêu.', go: 'hunt', a: [A.flag('classBuild.nguThu', 'hunt')] },
      ] },
      { id: 'front', t: 'Tăng sức mạnh và thời lượng triệu hồi. Ngươi đứng đủ gần để hỗ trợ, nhưng đừng cùng nó nhận hết đòn.', go: 'end' },
      { id: 'hunt', t: 'Đánh dấu một con mồi rồi tập trung. Trong tổ đội, báo mục tiêu trước để cả nhóm không chia sát thương.', go: 'end' },
    ],
  },
  {
    id: 'classGuide_maTu', npc: 'deTuGac',
    nodes: [
      { t: 'Khoan đã... khí tức của ngươi khác người. Huyết pháp có thể đổi sinh lực lấy uy lực, nhưng ở Thanh Vân Tông không ai xem nhẹ ma khí.', a: [A.flag('classAdvice.maTu')] },
      { s: 'p', t: 'Ta nên hành xử thế nào?', c: [
        { t: 'Giữ kín công pháp, chỉ dùng khi cần.', go: 'hide', a: [A.flag('classBuild.maTu', 'hide')] },
        { t: 'Không che giấu, tự chịu hậu quả lựa chọn.', go: 'open', a: [A.flag('classBuild.maTu', 'open')] },
      ] },
      { id: 'hide', t: 'Vậy đừng để ma khí vượt kiểm soát. Trong chiến đấu phải chừa kỹ năng hút máu hoặc đường lui trước khi huyết tế.', go: 'end' },
      { id: 'open', t: 'Có gan. Nhưng NPC chính đạo sẽ nhớ cách ngươi dùng sức mạnh. Hãy cân nhắc đạo tâm, thanh danh và người đang đứng cạnh mình.', go: 'end' },
    ],
  },
];
