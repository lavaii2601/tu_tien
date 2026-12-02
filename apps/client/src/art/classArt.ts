import neutral from './assets/swordsman-neutral.webp';
import combat from './assets/swordsman-combat.webp';
import hurt from './assets/swordsman-hurt.webp';
import focus from './assets/swordsman-focus.webp';
import sheet from './assets/swordsman-sprites.webp';
import phapSprites from './assets/phapTu-sprites.webp';
import phapPortrait from './assets/phapTu-portrait.webp';
import theSprites from './assets/theTu-sprites.webp';
import thePortrait from './assets/theTu-portrait.webp';
import ySprites from './assets/yTu-sprites.webp';
import yPortrait from './assets/yTu-portrait.webp';
import tranSprites from './assets/tranTu-sprites.webp';
import tranPortrait from './assets/tranTu-portrait.webp';
import nguSprites from './assets/nguThu-sprites.webp';
import nguPortrait from './assets/nguThu-portrait.webp';
import maSprites from './assets/maTu-sprites.webp';
import maPortrait from './assets/maTu-portrait.webp';
import maKeyArt from './assets/maTu-keyart.png';
import loiSprites from './assets/loiTu-sprites.webp';
import loiPortrait from './assets/loiTu-portrait.webp';
import ghostSprites from './assets/honLinh-sprites.webp';
import ghostPortrait from './assets/honLinh-portrait.webp';
import foxSprites from './assets/hoLy-sprites.webp';
import foxPortrait from './assets/hoLy-portrait.webp';
import { TECHNIQUES, type ClassAppearanceId, type SaveData } from '@tmvd/shared';

export const CLASS_FRAME = { width: 240, height: 224, footY: 192, columns: 5 };
export const CLASS_POSES = [
  'f_idle0', 'front-diagonal', 'side', 'back', 'back-diagonal',
  'focus', 'windup', 'slash', 'guard', 'cast',
  'command', 'dash', 'land', 'meditate',
] as const;
export type ClassPose = typeof CLASS_POSES[number];
export type PortraitMood = 'neutral' | 'combat' | 'hurt' | 'focus';
interface ClassArt {
  name: string;
  detail: string;
  accent: string;
  texture: string;
  atlas: string;
  portrait: string;
  expressions?: Partial<Record<PortraitMood, string>>;
  keyArt?: string;
  epithet?: string;
  quote?: string;
  tags?: readonly string[];
  signature?: { name: string; detail: string };
}

export const CLASS_ART: Record<ClassAppearanceId, ClassArt> = {
  kiemTu: { name: 'Kiếm Tu', detail: 'Kiếm lam và luồng kiếm khí xoáy.', accent: '#a8c9ff', texture: 'player-swordsman', atlas: sheet, portrait: neutral, expressions: { combat, hurt, focus } },
  phapTu: { name: 'Pháp Tu', detail: 'Quyển trục, phù chú và pháp ấn lam.', accent: '#b9b8ff', texture: 'player-phapTu', atlas: phapSprites, portrait: phapPortrait },
  theTu: { name: 'Thể Tu', detail: 'Quyền giáp vàng và thế đánh áp sát.', accent: '#f5c975', texture: 'player-theTu', atlas: theSprites, portrait: thePortrait },
  yTu: { name: 'Y Tu', detail: 'Dược nang, lò đan và linh lực sen xanh.', accent: '#acf0bb', texture: 'player-yTu', atlas: ySprites, portrait: yPortrait },
  tranTu: { name: 'Trận Tu', detail: 'Trận kỳ, phù văn và kết giới ngọc lam.', accent: '#86f2e4', texture: 'player-tranTu', atlas: tranSprites, portrait: tranPortrait },
  nguThu: { name: 'Ngự Thú', detail: 'Linh tiêu, chuông triệu hồi và linh thú lam.', accent: '#9ddbec', texture: 'player-nguThu', atlas: nguSprites, portrait: nguPortrait },
  maTu: {
    name: 'Ma Tu',
    detail: 'Dẫn ma khí nhập kiếm, đổi sinh lực lấy sát thương bùng nổ và khống chế chiến trường.',
    accent: '#c789ff',
    texture: 'player-maTu',
    atlas: maSprites,
    portrait: maPortrait,
    keyArt: maKeyArt,
    epithet: 'Tử Viêm Kiếm Chủ',
    quote: 'Một niệm thành ma — vạn pháp cúi đầu.',
    tags: ['Cận chiến', 'Bạo phát', 'Hút sinh lực'],
    signature: {
      name: 'Ma Diễm Phệ Hồn',
      detail: 'Đòn đánh tích Ma Ý. Khi đầy, kỹ năng kế tiếp thiêu đốt sinh lực để cường hóa sát thương và hồi phục theo mục tiêu trúng đòn.',
    },
  },
  loiTu: { name: 'Lôi Tu', detail: 'Pháp y lam tím và lôi ấn sắc tử điện.', accent: '#cfabff', texture: 'player-loiTu', atlas: loiSprites, portrait: loiPortrait },
  honLinh: { name: 'Hồn Linh', detail: 'Tóc bạch kim, pháp y tím và linh hỏa lơ lửng.', accent: '#d6c2ff', texture: 'player-honLinh', atlas: ghostSprites, portrait: ghostPortrait },
  hoLy: { name: 'Hồ Ly', detail: 'Tai cáo, đuôi bạc và hồ hỏa tím.', accent: '#c5a9fd', texture: 'player-hoLy', atlas: foxSprites, portrait: foxPortrait },
};

const SCHOOL_APPEARANCE: ReadonlyMap<string, ClassAppearanceId> =
  new Map(Object.entries(CLASS_ART).map(([id, art]) => [art.name, id as ClassAppearanceId]));

export function mainClassAppearance(technique: string | null): ClassAppearanceId {
  const school = technique ? TECHNIQUES[technique]?.school : undefined;
  return SCHOOL_APPEARANCE.get(school ?? '') ?? 'kiemTu';
}

export type AppearanceFields = Pick<SaveData['character'], 'gender' | 'hairColor' | 'classAppearance' | 'look'> & { mainTechnique: string | null };

/** Class illustration to show, or null for the drawn (custom) look. Works from a save or a save summary. */
export function resolveClassAppearance(a: AppearanceFields): ClassAppearanceId | null {
  if (a.look === 'custom') return null;
  if (a.classAppearance) return a.classAppearance;
  return a.gender === 'nam' && a.hairColor === 0 ? mainClassAppearance(a.mainTechnique) : null;
}

export function activeClassAppearance(save: SaveData): ClassAppearanceId | null {
  const { gender, hairColor, classAppearance, look } = save.character;
  return resolveClassAppearance({ gender, hairColor, classAppearance, look, mainTechnique: save.techniques.main });
}

export function classPortrait(id: ClassAppearanceId, mood: PortraitMood = 'neutral'): string {
  const art = CLASS_ART[id];
  return art.expressions?.[mood] ?? art.portrait;
}
