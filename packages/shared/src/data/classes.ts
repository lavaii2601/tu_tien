import { createNewSave, type ClassId, type SaveData } from '../save/schema.js';
import type { DollData } from '../save/doll.js';
import { TECHNIQUES } from './techniques.js';

/**
 * Trường phái chọn lúc tạo nhân vật. Mỗi phái tặng một công pháp khởi đầu (tầng 1, kỹ năng đầu
 * gắn sẵn vào ô Q) và quyết định ngoại hình minh họa nếu người chơi không chọn "Tùy chỉnh".
 * Phần hình ảnh (sprite, chân dung, màu nhấn) nằm ở client: apps/client/src/art/classArt.ts.
 */
export interface ClassDef {
  id: ClassId;
  name: string;
  /** Starting technique id (TECHNIQUES). */
  technique: string;
  tagline: string;
  desc: string;
  /** Short play-style labels shown as chips. */
  roles: string[];
  /** 1 = dễ chơi … 3 = khó. */
  difficulty: 1 | 2 | 3;
  /** Extra warning shown before confirming (e.g. Ma Khí). */
  note?: string;
}

const LIST: ClassDef[] = [
  {
    id: 'kiemTu', name: 'Kiếm Tu', technique: 'thanhVanKiemQuyet',
    tagline: 'Một kiếm phá vạn pháp.',
    desc: 'Áp sát bằng kiếm khí, triệu phi kiếm hộ thân rồi lướt qua đội hình địch. Cân bằng giữa công và thủ.',
    roles: ['Cận chiến', 'Phi kiếm', 'Cơ động'], difficulty: 2,
  },
  {
    id: 'phapTu', name: 'Pháp Tu', technique: 'huyenBangQuyet',
    tagline: 'Phù chú trong tay, băng hàn dưới chân.',
    desc: 'Đứng xa bắn hàn băng tiễn, làm chậm và đóng băng kẻ địch. Mỏng manh nếu bị áp sát.',
    roles: ['Tầm xa', 'Khống chế', 'Băng · Thủy'], difficulty: 2,
  },
  {
    id: 'theTu', name: 'Thể Tu', technique: 'kimCuongThe',
    tagline: 'Thân này chính là pháp bảo.',
    desc: 'Quyền giáp nặng, đánh tay đôi và chịu đòn thay đồng đội. Dễ làm quen nhất.',
    roles: ['Cận chiến', 'Chống chịu', 'Hộ thuẫn'], difficulty: 1,
  },
  {
    id: 'yTu', name: 'Y Tu', technique: 'thanhMocQuyet',
    tagline: 'Cứu người cũng là tu đạo.',
    desc: 'Hồi phục bản thân, trói chân kẻ địch bằng dây leo. Tu luyện nhanh nhờ sinh cơ của Mộc.',
    roles: ['Hồi phục', 'Khống chế', 'Mộc'], difficulty: 2,
  },
  {
    id: 'tranTu', name: 'Trận Tu', technique: 'cuuCungTranQuyet',
    tagline: 'Kẻ địch bước vào đúng chỗ là đủ.',
    desc: 'Cắm trận kỳ, dựng kết giới làm chậm và bào mòn kẻ địch, phù trận nổ liên hoàn. Cần tính trước vị trí.',
    roles: ['Khống chế vùng', 'Kết giới', 'Thổ · Thủy'], difficulty: 3,
  },
  {
    id: 'nguThu', name: 'Ngự Thú', technique: 'vanLinhNguThuQuyet',
    tagline: 'Kẻ ngự thú không bao giờ đánh một mình.',
    desc: 'Thổi tiêu triệu hồi linh thú lam tự động tấn công, sóng âm đẩy lùi kẻ địch áp sát.',
    roles: ['Triệu hồi', 'Đẩy lùi', 'Mộc · Phong'], difficulty: 2,
  },
  {
    id: 'maTu', name: 'Ma Tu', technique: 'huyetSatMaCong',
    tagline: 'Lấy máu nuôi máu.',
    desc: 'Song nhận hút máu, đốt khí huyết đổi lấy sức mạnh. Tu luyện cực nhanh nhưng bị chính đạo dè chừng.',
    roles: ['Cận chiến', 'Hút máu', 'Liều lĩnh'], difficulty: 3,
    note: 'Khởi đầu với 15 Ma Khí và 5 Hắc Đạo — tăng công và hút máu, nhưng giảm hồi linh lực và khiến chính đạo nghi ngờ.',
  },
  {
    id: 'loiTu', name: 'Lôi Tu', technique: 'loiDinhQuyet',
    tagline: 'Mượn thiên uy, đánh một đòn là đủ.',
    desc: 'Chưởng tâm lôi lan qua nhiều mục tiêu, lôi ảnh bộ lướt đi như chớp. Sát thương bộc phát, chí mạng cao.',
    roles: ['Bộc phát', 'Sát thương lan', 'Lôi'], difficulty: 3,
  },
];

export const CLASSES: Record<ClassId, ClassDef> = Object.fromEntries(LIST.map((c) => [c.id, c])) as Record<ClassId, ClassDef>;
export const CLASS_LIST: readonly ClassDef[] = LIST;

export interface NewCharacterOptions {
  name: string;
  classId: ClassId;
  /** 'class' = illustrated class look; 'custom' = drawn look from gender + hair colour. */
  look: 'class' | 'custom';
  gender: 'nam' | 'nu';
  hairColor: number;
  hairStyle?: 'bun' | 'long' | 'tail' | 'twin' | 'crown' | 'short';
  skinTone?: number;
  eyeColor?: number;
  /** Ma Tu custom look: the hand-painted paper doll. */
  doll?: DollData;
}

/**
 * A fresh save for a character created with a class: the class technique is learned at tier 1
 * (an intentional exception to its realm requirement), set as main, and its first skill is slotted.
 */
export function newCharacter(o: NewCharacterOptions): SaveData {
  const save = createNewSave(o.name, o.gender, o.hairColor);
  const cls = CLASSES[o.classId];
  const tech = TECHNIQUES[cls.technique];
  const c = save.character;
  c.classId = cls.id;
  c.look = o.look;
  if (o.look === 'class') c.classAppearance = cls.id;
  else {
    c.hairStyle = o.hairStyle ?? (o.gender === 'nam' ? 'crown' : 'long');
    c.skinTone = o.skinTone ?? 2;
    c.eyeColor = o.eyeColor ?? 0;
    if (o.doll && cls.id === 'maTu') c.doll = { ...o.doll };
  }
  if (tech) {
    save.techniques.learned[tech.id] = 1;
    save.techniques.main = tech.id;
    const first = tech.skills.filter((s) => s.at <= 1).map((s) => s.id);
    first.slice(0, 4).forEach((id, i) => { save.skillSlots[i] = id; });
    save.codex.push(`cp.${tech.id}`);
    // onLearn side effects that are pure numbers can be applied without the game's action runner.
    for (const a of tech.onLearn ?? []) {
      if (a.type === 'daoTam') save.daoTam[a.axis] = (save.daoTam[a.axis] ?? 0) + a.delta;
    }
  }
  return save;
}
