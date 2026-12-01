import type { BasicAttackDef, SkillDef, WeaponKind } from './types.js';

const LIST: SkillDef[] = [
  /* Vô Danh Dẫn Khí Thuật — từ Vô Tự Thiên Thư */
  {
    id: 'linhKhiDan', name: 'Linh Khí Đạn', element: 'none', cost: 6, cooldown: 0.9, castTime: 0, scaling: 1.3,
    desc: 'Ngưng tụ linh khí thành đạn bắn về phía con trỏ.',
    icon: { shape: 'skill', color: '#bfe8ff', glyph: '氣' },
    behavior: { kind: 'projectile', speed: 11, range: 8, radius: 0.3, visual: 'qiBolt' },
  },
  /* Thanh Vân Kiếm Quyết */
  {
    id: 'thanhVanTram', name: 'Thanh Vân Trảm', element: 'kim', cost: 12, cooldown: 4, castTime: 0.12, scaling: 1.8,
    desc: 'Vung kiếm phóng ra đạo kiếm khí hình trăng khuyết xuyên thấu mọi kẻ địch trên đường.',
    icon: { shape: 'skill', color: '#cfe3f2', glyph: '斬' },
    behavior: { kind: 'projectile', speed: 12, range: 7, radius: 0.65, pierce: 99, knockback: 0.6, visual: 'swordWave' },
    status: { id: 'bleed', chance: 0.3, duration: 3, power: 0.12 },
  },
  {
    id: 'nguKiemThuat', name: 'Ngự Kiếm Thuật', element: 'kim', cost: 22, cooldown: 16, castTime: 0.2, scaling: 0.75,
    desc: 'Triệu hồi ba thanh phi kiếm bay quanh thân, tự động công kích kẻ địch gần đó trong 10 giây.',
    icon: { shape: 'skill', color: '#9fd7ff', glyph: '御' },
    behavior: { kind: 'summon', count: 3, duration: 10, strikeRange: 4.5, strikeInterval: 0.8, visual: 'flyingSword' },
  },
  {
    id: 'kiemAnhThiem', name: 'Kiếm Ảnh Thiểm', element: 'phong', cost: 18, cooldown: 7, castTime: 0, scaling: 2.4,
    desc: 'Hóa thành kiếm ảnh lướt xuyên qua kẻ địch, miễn thương trong lúc lướt.',
    icon: { shape: 'skill', color: '#9fe0c9', glyph: '閃' },
    behavior: { kind: 'dash', distance: 5, width: 0.9, duration: 0.18, visual: 'swordDash' },
  },
  /* Kim Cương Bất Hoại Thể */
  {
    id: 'bangSonQuyen', name: 'Băng Sơn Quyền', element: 'tho', cost: 12, cooldown: 5, castTime: 0.18, scaling: 2.6,
    desc: 'Một quyền chấn núi — sóng xung kích hình nón hất văng kẻ địch.',
    icon: { shape: 'skill', color: '#e0b070', glyph: '崩' },
    behavior: { kind: 'melee', range: 2.6, angle: 80, knockback: 2.5, visual: 'fistWave' },
    status: { id: 'stun', chance: 0.35, duration: 0.7 },
  },
  {
    id: 'kimCuongHoThe', name: 'Kim Cương Hộ Thể', element: 'kim', cost: 18, cooldown: 18, castTime: 0, scaling: 0,
    desc: 'Kim thân bao phủ: hộ thuẫn bằng 25% khí huyết tối đa và giảm 20% sát thương trong 6 giây.',
    icon: { shape: 'skill', color: '#e8c872', glyph: '剛' },
    behavior: { kind: 'buff', duration: 6, shield: 0.25, status: 'defUp', power: 0.2, visual: 'goldenBody' },
  },
  {
    id: 'chanDiaBo', name: 'Chấn Địa Bộ', element: 'tho', cost: 20, cooldown: 12, castTime: 0, scaling: 2.2,
    desc: 'Nhảy vọt tới vị trí chỉ định, giáng xuống làm choáng mọi kẻ trong vùng.',
    icon: { shape: 'skill', color: '#c09a5b', glyph: '震' },
    behavior: { kind: 'leap', range: 6, radius: 2.2, duration: 0.45, visual: 'quake' },
    status: { id: 'stun', chance: 1, duration: 1 },
  },
  /* Liệt Hỏa Quyết */
  {
    id: 'hoaCauThuat', name: 'Hỏa Cầu Thuật', element: 'hoa', cost: 14, cooldown: 3.5, castTime: 0.15, scaling: 2.2,
    desc: 'Cầu lửa nổ tung khi trúng đích, thiêu đốt kẻ địch xung quanh.',
    icon: { shape: 'skill', color: '#ef6b3a', glyph: '炎' },
    behavior: { kind: 'projectile', speed: 9, range: 8, radius: 0.4, explode: 1.8, visual: 'fireball' },
    status: { id: 'burn', chance: 0.8, duration: 3, power: 0.18 },
  },
  {
    id: 'lietDiemTran', name: 'Liệt Diễm Trận', element: 'hoa', cost: 24, cooldown: 14, castTime: 0.3, scaling: 0.45,
    desc: 'Khắc hỏa trận tại vị trí chỉ định, thiêu đốt mọi thứ bên trong trong 5 giây.',
    icon: { shape: 'skill', color: '#ff9a3a', glyph: '陣' },
    behavior: { kind: 'field', range: 7, radius: 2.6, duration: 5, tick: 0.5, visual: 'fireFormation' },
    status: { id: 'burn', chance: 0.5, duration: 2, power: 0.12 },
  },
  /* Huyền Băng Quyết */
  {
    id: 'hanBangTien', name: 'Hàn Băng Tiễn', element: 'bang', cost: 12, cooldown: 3, castTime: 0.1, scaling: 1.0,
    desc: 'Ba mũi băng tiễn tỏa hình quạt, làm chậm kẻ trúng.',
    icon: { shape: 'skill', color: '#a8e6ff', glyph: '箭' },
    behavior: { kind: 'projectile', speed: 13, range: 8, radius: 0.28, count: 3, spread: 22, visual: 'iceShard' },
    status: { id: 'slow', chance: 1, duration: 2, power: 0.35 },
  },
  {
    id: 'bangPhongHoan', name: 'Băng Phong Hoàn', element: 'bang', cost: 20, cooldown: 12, castTime: 0.15, scaling: 1.6,
    desc: 'Hàn khí bùng ra quanh thân, đóng băng kẻ địch.',
    icon: { shape: 'skill', color: '#dff6ff', glyph: '凍' },
    behavior: { kind: 'aoe', range: 0, radius: 3.2, delay: 0.1, atSelf: true, visual: 'frostNova' },
    status: { id: 'freeze', chance: 0.85, duration: 1.6 },
  },
  /* Lôi Đình Quyết */
  {
    id: 'chuongTamLoi', name: 'Chưởng Tâm Lôi', element: 'loi', cost: 15, cooldown: 4, castTime: 0.1, scaling: 1.7,
    desc: 'Lôi điện từ lòng bàn tay nhảy qua tối đa 4 mục tiêu.',
    icon: { shape: 'skill', color: '#b38cff', glyph: '雷' },
    behavior: { kind: 'chain', range: 7, jumps: 4, jumpRange: 4, visual: 'lightning' },
    status: { id: 'stun', chance: 0.25, duration: 0.5 },
  },
  {
    id: 'loiAnhBo', name: 'Lôi Ảnh Bộ', element: 'loi', cost: 14, cooldown: 6, castTime: 0, scaling: 1.8,
    desc: 'Hóa lôi quang dịch chuyển tới vị trí con trỏ, lôi điện để lại trên đường đi.',
    icon: { shape: 'skill', color: '#d9c2ff', glyph: '影' },
    behavior: { kind: 'blink', distance: 6, trailWidth: 1, visual: 'thunderStep' },
  },
  /* Thanh Mộc Trường Sinh Quyết */
  {
    id: 'hoiXuanThuat', name: 'Hồi Xuân Thuật', element: 'moc', cost: 20, cooldown: 12, castTime: 0.2, scaling: 0,
    desc: 'Hồi ngay 18% khí huyết, sau đó hồi thêm 3%/giây trong 6 giây và giải trừ hiệu ứng xấu.',
    icon: { shape: 'skill', color: '#7fe08a', glyph: '春' },
    behavior: { kind: 'heal', amount: 0.18, hot: 0.03, duration: 6, cleanse: true, visual: 'springHeal' },
  },
  {
    id: 'dangManTrien', name: 'Đằng Mạn Triền', element: 'moc', cost: 16, cooldown: 10, castTime: 0.15, scaling: 1.2,
    desc: 'Dây leo trồi lên tại vị trí chỉ định, trói chặt kẻ địch 2.2 giây.',
    icon: { shape: 'skill', color: '#6fbf73', glyph: '藤' },
    behavior: { kind: 'aoe', range: 7, radius: 2.4, delay: 0.35, visual: 'vines' },
    status: { id: 'root', chance: 1, duration: 2.2 },
  },
  /* Huyết Sát Ma Công */
  {
    id: 'huyetAnhTrao', name: 'Huyết Ảnh Trảo', element: 'none', cost: 10, cooldown: 4, castTime: 0.08, scaling: 2.0, lifesteal: 0.35, ma: true,
    desc: 'Huyết trảo xé toạc phía trước, hút 35% sát thương thành khí huyết.',
    icon: { shape: 'skill', color: '#e0304a', glyph: '爪' },
    behavior: { kind: 'melee', range: 2.6, angle: 100, visual: 'bloodClaw' },
    status: { id: 'bleed', chance: 0.6, duration: 3, power: 0.15 },
  },
  {
    id: 'huyetTeThuat', name: 'Huyết Tế Thuật', element: 'none', cost: 0, cooldown: 20, castTime: 0, scaling: 0, ma: true,
    desc: 'Hiến tế 15% khí huyết: công kích +40% và hút huyết +10% trong 8 giây.',
    icon: { shape: 'skill', color: '#8a1a2a', glyph: '祭' },
    behavior: { kind: 'buff', duration: 8, status: 'bloodRage', power: 0.4, selfDamage: 0.15, visual: 'bloodAura' },
  },
  /* Cửu Cung Trận Quyết — Trận Tu */
  {
    id: 'khonLinhTran', name: 'Khốn Linh Trận', element: 'tho', cost: 20, cooldown: 12, castTime: 0.3, scaling: 0.35,
    desc: 'Cắm trận kỳ tại vị trí chỉ định: kết giới ngọc lam trong 5 giây, bào mòn và làm chậm kẻ địch bên trong.',
    icon: { shape: 'skill', color: '#86f2e4', glyph: '困' },
    behavior: { kind: 'field', range: 7, radius: 2.8, duration: 5, tick: 0.5, visual: 'jadeArray' },
    status: { id: 'slow', chance: 1, duration: 1, power: 0.35 },
  },
  {
    id: 'ngocBichKetGioi', name: 'Ngọc Bích Kết Giới', element: 'thuy', cost: 18, cooldown: 18, castTime: 0, scaling: 0,
    desc: 'Kết giới ngọc lam bao quanh thân: hộ thuẫn bằng 22% khí huyết tối đa và giảm 15% sát thương trong 6 giây.',
    icon: { shape: 'skill', color: '#5fd6c4', glyph: '界' },
    behavior: { kind: 'buff', duration: 6, shield: 0.22, status: 'defUp', power: 0.15, visual: 'jadeBarrier' },
  },
  {
    id: 'thatSatPhuTran', name: 'Thất Sát Phù Trận', element: 'tho', cost: 26, cooldown: 11, castTime: 0.25, scaling: 0.9,
    desc: 'Phù văn khắc xuống đất rồi nổ liên hoàn ba lần, mỗi lần đẩy lùi kẻ địch.',
    icon: { shape: 'skill', color: '#7ad8c8', glyph: '符' },
    behavior: { kind: 'aoe', range: 7, radius: 2.6, delay: 0.6, hits: 3, interval: 0.35, knockback: 1, visual: 'runeBurst' },
  },
  /* Vạn Linh Ngự Thú Quyết — Ngự Thú */
  {
    id: 'linhThuTrieuHoi', name: 'Linh Thú Triệu Hồi', element: 'moc', cost: 22, cooldown: 16, castTime: 0.25, scaling: 0.6,
    desc: 'Thổi tiêu triệu hồi hai linh thú lam bay quanh thân, tự lao vào kẻ địch gần đó trong 12 giây.',
    icon: { shape: 'skill', color: '#9ddbec', glyph: '召' },
    behavior: { kind: 'summon', count: 2, duration: 12, strikeRange: 5, strikeInterval: 0.9, visual: 'spiritBeast' },
  },
  {
    id: 'thanhLinhTieu', name: 'Thanh Linh Tiêu Âm', element: 'phong', cost: 16, cooldown: 9, castTime: 0.15, scaling: 1.3,
    desc: 'Tiếng tiêu hóa sóng âm quanh thân, đẩy lùi và làm chậm kẻ địch áp sát.',
    icon: { shape: 'skill', color: '#b8e8f2', glyph: '簫' },
    behavior: { kind: 'aoe', range: 0, radius: 3, delay: 0, atSelf: true, knockback: 2.2, visual: 'flute' },
    status: { id: 'slow', chance: 1, duration: 2, power: 0.3 },
  },
  {
    id: 'thuHonPhuThe', name: 'Thú Hồn Phụ Thể', element: 'phong', cost: 20, cooldown: 20, castTime: 0, scaling: 0,
    desc: 'Thú hồn nhập thân: công kích +25% trong 8 giây.',
    icon: { shape: 'skill', color: '#7cc8e0', glyph: '魂' },
    behavior: { kind: 'buff', duration: 8, status: 'atkUp', power: 0.25, visual: 'beastSpirit' },
  },

  /* ── Pháp bảo ── */
  {
    id: 'art_kinh', name: 'Cổ Kính Hộ Thân', element: 'none', cost: 0, cooldown: 16, castTime: 0, scaling: 0,
    desc: 'Hộ thuẫn 15% khí huyết trong 3 giây, phản lại mọi pháp đạn.',
    icon: { shape: 'mirror', color: '#b08a4a', color2: '#d9e6ff' },
    behavior: { kind: 'buff', duration: 3, shield: 0.15, status: 'reflect', visual: 'mirrorShield' },
  },
  {
    id: 'art_chung', name: 'Kim Chung Chấn', element: 'kim', cost: 0, cooldown: 14, castTime: 0.1, scaling: 1.4,
    desc: 'Tiếng chuông vàng chấn văng và làm choáng kẻ địch xung quanh.',
    icon: { shape: 'bell', color: '#e8c872' },
    behavior: { kind: 'aoe', range: 0, radius: 3, delay: 0.05, atSelf: true, knockback: 3, visual: 'bellRing' },
    status: { id: 'stun', chance: 1, duration: 1 },
  },
  {
    id: 'art_holo', name: 'Hồ Lô Phún Hỏa', element: 'hoa', cost: 0, cooldown: 12, castTime: 0, scaling: 0.55,
    desc: 'Phun địa hỏa thành hình nón 6 lần liên tiếp.',
    icon: { shape: 'gourd', color: '#c0402a' },
    behavior: { kind: 'melee', range: 4.5, angle: 50, hits: 6, interval: 0.2, visual: 'flameBreath' },
    status: { id: 'burn', chance: 0.4, duration: 2, power: 0.12 },
  },
  {
    id: 'art_thang', name: 'Phược Yêu Tác', element: 'moc', cost: 0, cooldown: 12, castTime: 0, scaling: 0.6,
    desc: 'Ném dây trói xuyên qua 3 kẻ địch, trói chặt 2.5 giây.',
    icon: { shape: 'rope', color: '#d9b45a' },
    behavior: { kind: 'projectile', speed: 14, range: 8, radius: 0.4, pierce: 3, visual: 'rope' },
    status: { id: 'root', chance: 1, duration: 2.5 },
    bane: { tags: ['yeu'], mul: 1.5 },
  },
  {
    id: 'art_thap', name: 'Bảo Tháp Trấn Ma', element: 'kim', cost: 0, cooldown: 20, castTime: 0.2, scaling: 0.35,
    desc: 'Thả Trấn Ma Tháp tạo kết giới 6 giây làm chậm và sát thương; gấp đôi với quỷ vật, ma vật.',
    icon: { shape: 'pagoda', color: '#c9a45c' },
    behavior: { kind: 'field', range: 7, radius: 3, duration: 6, tick: 0.5, visual: 'pagoda' },
    status: { id: 'slow', chance: 1, duration: 1, power: 0.4 },
    bane: { tags: ['quy', 'ma'], mul: 2 },
  },
];

export const SKILLS: Record<string, SkillDef> = Object.fromEntries(LIST.map((s) => [s.id, s]));

export function getSkill(id: string): SkillDef {
  const s = SKILLS[id];
  if (!s) throw new Error(`Unknown skill ${id}`);
  return s;
}

/** Basic attack combos per weapon kind (left mouse). */
export const BASIC_ATTACKS: Record<WeaponKind, BasicAttackDef> = {
  kiem: {
    kind: 'kiem', name: 'Kiếm pháp', reset: 0.9,
    combo: [
      { range: 1.9, angle: 110, scaling: 1.0, delay: 0.3, visual: 'slash' },
      { range: 1.9, angle: 110, scaling: 1.05, delay: 0.3, visual: 'slash2' },
      { range: 2.3, angle: 150, scaling: 1.5, delay: 0.5, knockback: 1.2, visual: 'slashBig' },
    ],
  },
  dao: {
    kind: 'dao', name: 'Đao pháp', reset: 1.1,
    combo: [
      { range: 2.1, angle: 140, scaling: 1.45, delay: 0.46, visual: 'heavySlash' },
      { range: 2.4, angle: 180, scaling: 2.1, delay: 0.7, knockback: 2, visual: 'heavySlash2' },
    ],
  },
  quyen: {
    kind: 'quyen', name: 'Quyền pháp', reset: 0.7,
    combo: [
      { range: 1.4, angle: 70, scaling: 0.6, delay: 0.17, visual: 'punch' },
      { range: 1.4, angle: 70, scaling: 0.6, delay: 0.17, visual: 'punch' },
      { range: 1.4, angle: 70, scaling: 0.7, delay: 0.19, visual: 'punch' },
      { range: 1.9, angle: 90, scaling: 1.35, delay: 0.42, knockback: 1.6, visual: 'punchBig' },
    ],
  },
  phien: {
    kind: 'phien', name: 'Phiến pháp', reset: 1,
    combo: [
      { range: 6, angle: 0, scaling: 0.85, delay: 0.34, visual: 'windBlade', projectile: { speed: 12, range: 6.5, radius: 0.35 } },
      { range: 6, angle: 0, scaling: 0.85, delay: 0.34, visual: 'windBlade', projectile: { speed: 12, range: 6.5, radius: 0.35 } },
      { range: 6, angle: 0, scaling: 0.6, delay: 0.55, visual: 'windBlade', projectile: { speed: 12, range: 6.5, radius: 0.35, count: 3, spread: 24 } },
    ],
  },
  truong: {
    kind: 'truong', name: 'Côn pháp', reset: 0.9,
    combo: [
      { range: 2.0, angle: 130, scaling: 0.9, delay: 0.34, visual: 'sweep' },
      { range: 2.0, angle: 130, scaling: 0.95, delay: 0.34, visual: 'sweep' },
      { range: 2.2, angle: 360, scaling: 1.25, delay: 0.55, knockback: 1.4, visual: 'spin' },
    ],
  },
};

export const DODGE = {
  distance: 3.2,
  duration: 0.22,
  charges: 2,
  recharge: 1.4,
  /** Invulnerability window (seconds) from the start of the dodge. */
  iframes: 0.26,
};
