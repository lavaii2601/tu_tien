import { CLASSES, type ClassId } from '@tmvd/shared';
import type { TutorialPayload } from '../../core/events';
import type { GameSession } from '../../session/GameSession';

interface ClassGuide {
  combat: string;
  party: string;
  choice: string;
}

const GUIDES: Record<ClassId, ClassGuide> = {
  kiemTu: {
    combat: 'Ưu tiên vũ khí kiếm, tấn công linh hoạt và né đúng nhịp; đừng đứng yên đổi sát thương.',
    party: 'Phù hợp vai trò sát thương cơ động, xử lý mục tiêu nguy hiểm ở tuyến sau.',
    choice: 'Ưu tiên lựa chọn tăng công, tốc đánh, bạo kích hoặc Kim/Phong.',
  },
  phapTu: {
    combat: 'Giữ khoảng cách, gom địch rồi tung kỹ năng diện rộng; luôn chừa linh lực để thoát thân.',
    party: 'Phù hợp sát thương phép diện rộng và khống chế từ tuyến sau.',
    choice: 'Ưu tiên linh lực, công phép, hồi chiêu và nguyên tố hợp linh căn.',
  },
  theTu: {
    combat: 'Áp sát, tận dụng chống chịu và đỡ đòn; chủ động kéo quái khỏi đồng đội mỏng manh.',
    party: 'Phù hợp tiên phong/chống chịu, mở giao tranh và giữ boss.',
    choice: 'Ưu tiên khí huyết, phòng ngự, giảm sát thương và Thổ/Kim.',
  },
  yTu: {
    combat: 'Giữ vị trí an toàn, hồi phục đúng lúc và dùng độc/dược khi đội không cần cứu chữa.',
    party: 'Phù hợp trị liệu, thanh tẩy và hỗ trợ duy trì giao tranh.',
    choice: 'Ưu tiên hồi phục, linh lực, hiệu quả dược và Mộc/Thủy.',
  },
  tranTu: {
    combat: 'Dựng trận trước khi địch áp sát, dụ mục tiêu vào tâm trận và tránh đánh khi trận chưa sẵn sàng.',
    party: 'Phù hợp khống chế khu vực, tạo kết giới và hỗ trợ chiến thuật.',
    choice: 'Ưu tiên hồi chiêu, linh lực, phạm vi và hiệu lực khống chế.',
  },
  nguThu: {
    combat: 'Để linh thú giữ nhịp giao tranh, bản thân duy trì khoảng cách và hỗ trợ triệu hồi.',
    party: 'Phù hợp gây áp lực liên tục, trinh sát và chia sẻ mục tiêu với linh thú.',
    choice: 'Ưu tiên sức mạnh triệu hồi, thời lượng, hồi chiêu và Mộc/Phong.',
  },
  maTu: {
    combat: 'Đổi máu lấy bộc phát có kiểm soát; luôn giữ một kỹ năng thoát hoặc hồi phục trước khi huyết tế.',
    party: 'Phù hợp sát thương bộc phát cao, nhưng cần đồng đội bảo hộ khi sinh lực thấp.',
    choice: 'Ưu tiên hút máu, công, bạo kích; cân nhắc hậu quả đạo tâm và phản ứng của NPC chính đạo.',
  },
  loiTu: {
    combat: 'Dồn lôi ấn rồi bùng nổ, di chuyển liên tục giữa các lần hồi kỹ năng.',
    party: 'Phù hợp sát thương nhanh và làm gián đoạn nhiều mục tiêu.',
    choice: 'Ưu tiên Lôi, công phép, hồi chiêu và hiệu ứng gây choáng.',
  },
};

/** First-use tutorials persisted in save.flags, including advice for the selected class. */
export class TutorialSystem {
  constructor(private readonly s: GameSession) {
    const bus = s.bus;
    bus.on('quest:started', () => this.showOnce('quest-guide', 'Dẫn đường nhiệm vụ',
      'Nhấp vào một nhiệm vụ ở góc phải hoặc trong bảng Nhiệm Vụ (J) để chọn mục tiêu đang dẫn đường.',
      ['Vòng sáng và đường chấm hiện khi mục tiêu ở cùng bản đồ.', 'Nếu mục tiêu ở bản đồ khác, chỉ dẫn sẽ nêu khu vực cần tới.']));
    bus.on('presence:connected', (e) => {
      if (e.online) this.showOnce('presence', 'Người chơi cùng bản đồ',
        'Những tu sĩ trực tuyến trong cùng khu vực sẽ xuất hiện trực tiếp trên bản đồ và tiểu bản đồ.',
        ['Nhấp vào tên một người chơi để mời tổ đội.', 'Presence chỉ hiển thị cùng map; thành viên party vẫn hiện khu vực đang đứng.']);
    });
    bus.on('party:updated', (e) => {
      if (e.party) this.showOnce('party', 'Tổ đội',
        'Tổ đội tối đa 4 người. Bảng bên trái cho biết class, cấp và khu vực của từng thành viên.',
        ['Phối hợp class để có chống chịu, sát thương và hồi phục.', this.guide().party]);
    });
    bus.on('ui:shop', () => this.showOnce('shop', 'Mua bán và trang bị',
      'Xem chỉ số, yêu cầu cảnh giới và độ phù hợp trước khi mua. Trang bị đắt chưa chắc phù hợp class.',
      ['So sánh với món đang dùng trong tooltip.', this.guide().choice]));
    bus.on('item:gained', () => this.showOnce('inventory', 'Hành trang và trang bị',
      'Mở Hành Trang bằng I. Nhấp vật phẩm để dùng, trang bị hoặc xem chỉ số chi tiết.',
      ['Ô nhanh 1 · 2 · 3 dùng đan dược trong chiến đấu.', this.guide().choice]));
    bus.on('technique:learned', () => this.showOnce('technique', 'Công pháp và kỹ năng',
      'Mở bảng Công Pháp bằng K để đặt chủ tu, nâng tầng và gắn kỹ năng vào Q · E · F · chuột phải.',
      [this.guide().combat, this.guide().choice]));
    bus.on('meditate:changed', (e) => {
      if (e.active) this.showOnce('cultivation', 'Tọa thiền tu luyện',
        'Tọa thiền giúp hấp thu tu vi nhưng khiến nhân vật dễ bị tấn công. Hãy chọn nơi an toàn.',
        ['Đầy tu vi thì vào bảng Nhân Vật (C) để đột phá.', this.guide().combat]);
    });
  }

  start(): void {
    this.showOnce('movement', 'Bắt đầu hành trình',
      'Dùng W A S D để di chuyển, G để tương tác và nhấp chuột trái để tấn công hoặc chọn đối tượng.',
      ['Nhấp nhiệm vụ ở góc phải để bật dẫn đường.', 'Nhấp tên người chơi khác để mời tổ đội.', this.guide().combat]);
  }

  showClassGuide(force = false): void {
    const classId = this.classId();
    const cls = CLASSES[classId];
    const g = this.guide();
    this.show({
      id: 'class-guide',
      title: `Gợi ý ${cls.name}`,
      body: cls.desc,
      tips: [g.combat, g.party, g.choice],
      classNote: `Độ khó: ${cls.difficulty}/3 · Vai trò: ${cls.roles.join(' · ')}`,
    }, force);
  }

  private classId(): ClassId {
    return this.s.state.character.classId ?? 'kiemTu';
  }

  private guide(): ClassGuide {
    return GUIDES[this.classId()];
  }

  private showOnce(id: string, title: string, body: string, tips: string[]): void {
    this.show({ id, title, body, tips, classNote: this.guide().choice });
  }

  private show(payload: TutorialPayload, force = false): void {
    const key = `tutorial.${payload.id}`;
    if (!force && this.s.state.flags[key]) return;
    if (!force) {
      this.s.state.flags[key] = true;
      this.s.requestAutosave();
    }
    this.s.bus.emit('ui:tutorial', payload);
  }
}
