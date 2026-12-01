/** Global client constants. */

export const TILE_W = 64;
export const TILE_H = 32;
export const HALF_W = TILE_W / 2;
export const HALF_H = TILE_H / 2;
/** Screen pixels per world unit of height (jumps, projectiles in the air). */
export const Z_PX = 30;
/** Sprites & props are drawn at 2× resolution and displayed at 0.5 for crisp zoomed rendering. */
export const ART_RES = 2;

export const API_BASE: string = (import.meta.env.VITE_API_BASE as string | undefined) ?? '/api';

export const DEBUG = new URLSearchParams(location.search).has('debug');

/** Phaser key names. Skills use Q/E/F + right mouse because W is movement (see README). */
export const KEYS = {
  up: 'W', down: 'S', left: 'A', right: 'D',
  dodge: 'SPACE',
  skill1: 'Q', skill2: 'E', skill3: 'F',
  artifact: 'R',
  meditate: 'T',
  interact: 'G',
  quick1: 'ONE', quick2: 'TWO', quick3: 'THREE',
} as const;

export const SKILL_KEY_LABELS = ['Q', 'E', 'F', 'Chuột phải'] as const;

/** Key bindings shown in the help panel. */
export const CONTROLS_HELP: [string, string][] = [
  ['W A S D', 'Di chuyển'],
  ['Chuột trái', 'Đánh thường về phía con trỏ · Bấm NPC/vật thể để tương tác'],
  ['Q · E · F · Chuột phải', 'Thi triển kỹ năng (gắn trong bảng Công Pháp)'],
  ['Space', 'Né tránh (miễn thương trong chớp mắt)'],
  ['R', 'Kích hoạt pháp bảo'],
  ['1 · 2 · 3', 'Dùng đan dược ở ô nhanh'],
  ['G', 'Tương tác / nói chuyện với đối tượng gần nhất'],
  ['T', 'Tọa thiền tu luyện'],
  ['C', 'Nhân vật · Tu luyện · Đạo Tâm'],
  ['I', 'Hành trang & trang bị'],
  ['K', 'Công pháp & kỹ năng'],
  ['J', 'Nhiệm vụ'],
  ['B', 'Vô Tự Thiên Thư'],
  ['Esc', 'Menu · Lưu game · Tài khoản'],
  ['Cuộn chuột', 'Phóng to / thu nhỏ'],
];
