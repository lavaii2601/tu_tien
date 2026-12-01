import { A } from '../logic/actions.js';
import type { HumanoidLook, MonsterDef } from './types.js';

const bandit: HumanoidLook = { gender: 'nam', hair: '#1a1612', hairStyle: 'short', robe: '#5a4a3a', robe2: '#3a2e24', sash: '#8a2a2a', build: 'stout', held: 'dao', hat: 'headband' };
const archer: HumanoidLook = { gender: 'nam', hair: '#2a2018', hairStyle: 'tail', robe: '#4a5a3a', robe2: '#2e3a24', sash: '#6a4a2a', held: 'cung' };
const rogue: HumanoidLook = { gender: 'nam', hair: '#141010', hairStyle: 'long', robe: '#3a2a4a', robe2: '#7a3a8a', sash: '#c9a45c', build: 'slim', held: 'none' };

const LIST: MonsterDef[] = [
  /* ───────── Yêu thú Phàm Giới ───────── */
  {
    id: 'daLang', name: 'Dã Lang', level: 1, element: 'none', ai: 'melee', tags: ['yeu'],
    desc: 'Sói hoang vùng Thanh Hà. Đơn độc thì nhát, thành bầy thì liều mạng.',
    hpMul: 0.8, atkMul: 1, defMul: 0.8, speed: 3.6, radius: 0.42, aggro: 6.5, leash: 14,
    attacks: [
      { id: 'bite', kind: 'melee', range: 1.3, angle: 70, windup: 0.35, cooldown: 1.4, scaling: 1 },
      { id: 'lunge', kind: 'lunge', range: 3.6, distance: 2.8, windup: 0.55, cooldown: 4, scaling: 1.3, width: 0.8 },
    ],
    visual: { body: 'wolf', scale: 1, color: '#7d7468', color2: '#c8bba5', eye: '#f2c14e' },
    drops: [{ id: 'langBi', chance: 0.5 }, { id: 'langNha', chance: 0.3 }, { id: 'yeuDan', chance: 0.05 }], stones: [1, 3],
  },
  {
    id: 'hacPhongLang', name: 'Hắc Phong Lang', level: 2, element: 'phong', ai: 'melee', tags: ['yeu'],
    desc: 'Sói lông đen nhiễm khí độc của Hắc Phong Sơn, mắt đỏ như than hồng.',
    hpMul: 0.9, atkMul: 1.05, defMul: 0.9, speed: 3.8, radius: 0.45, aggro: 7, leash: 15,
    attacks: [
      { id: 'bite', kind: 'melee', range: 1.4, angle: 70, windup: 0.32, cooldown: 1.2, scaling: 1 },
      { id: 'lunge', kind: 'lunge', range: 4, distance: 3.2, windup: 0.5, cooldown: 3.5, scaling: 1.4, width: 0.8, status: { id: 'bleed', chance: 0.3, duration: 3, power: 0.1 } },
    ],
    visual: { body: 'wolf', scale: 1.1, color: '#2f2b33', color2: '#5a5360', eye: '#e04848' },
    drops: [{ id: 'langBi', chance: 0.5 }, { id: 'langNha', chance: 0.4 }, { id: 'yeuDan', chance: 0.08 }], stones: [2, 5],
  },
  {
    id: 'langDauDan', name: 'Lang Đầu Đàn', level: 1, element: 'none', ai: 'melee', tags: ['yeu', 'elite'],
    desc: 'Con sói đầu đàn dẫn bầy tràn vào Thanh Hà Thôn. Trên cổ có vết bỏng hình trận văn.',
    hpMul: 4.2, atkMul: 1.15, defMul: 1, speed: 3.7, radius: 0.6, aggro: 9, leash: 20, poise: 0.5,
    attacks: [
      { id: 'bite', kind: 'melee', range: 1.6, angle: 80, windup: 0.4, cooldown: 1.3, scaling: 1.1 },
      { id: 'lunge', kind: 'lunge', range: 5, distance: 4, windup: 0.65, cooldown: 3.2, scaling: 1.5, width: 1 },
      { id: 'howl', kind: 'summon', range: 8, windup: 0.9, cooldown: 14, scaling: 0, summon: { id: 'daLang', count: 2 } },
    ],
    visual: { body: 'wolf', scale: 1.35, color: '#4a4038', color2: '#8d7f6c', eye: '#ff5a3c' },
    drops: [{ id: 'langNha', chance: 1, min: 2, max: 2 }, { id: 'yeuDan', chance: 1 }], stones: [5, 10],
  },
  {
    id: 'thietBiTru', name: 'Thiết Bì Trư', level: 2, element: 'tho', ai: 'melee', tags: ['yeu'],
    desc: 'Lợn rừng da cứng như sắt. Khi cúi đầu cào đất — tránh xa đường thẳng trước mặt nó.',
    hpMul: 1.2, atkMul: 1.1, defMul: 1.3, speed: 2.6, radius: 0.55, aggro: 6, leash: 13, poise: 0.3,
    attacks: [
      { id: 'gore', kind: 'melee', range: 1.5, angle: 70, windup: 0.45, cooldown: 1.6, scaling: 1.1 },
      { id: 'charge', kind: 'charge', range: 7, distance: 7, speed: 10, width: 1.1, windup: 0.85, cooldown: 5, scaling: 1.8, status: { id: 'stun', chance: 1, duration: 0.6 } },
    ],
    visual: { body: 'boar', scale: 1.1, color: '#5a4a3e', color2: '#8a7a62', eye: '#ffd27a' },
    drops: [{ id: 'truNha', chance: 0.6 }, { id: 'yeuDan', chance: 0.08 }], stones: [2, 5],
  },
  {
    id: 'docPhong', name: 'Độc Phong', level: 2, element: 'moc', ai: 'flyer', tags: ['yeu'],
    desc: 'Ong núi to bằng nắm tay. Một nhát chích đủ khiến tay chân tê dại.',
    hpMul: 0.6, atkMul: 0.9, defMul: 0.6, speed: 3.2, radius: 0.35, aggro: 6, leash: 12,
    attacks: [{ id: 'sting', kind: 'melee', range: 1.2, angle: 60, windup: 0.25, cooldown: 1, scaling: 0.8, status: { id: 'poison', chance: 0.5, duration: 4, power: 0.08 } }],
    visual: { body: 'wasp', scale: 0.9, color: '#d9a53a', color2: '#2a2420', eye: '#ff3030' },
    drops: [{ id: 'phongCham', chance: 0.6 }, { id: 'docNang', chance: 0.25 }], stones: [1, 3],
  },
  {
    id: 'thanhLanXa', name: 'Thanh Lân Xà', level: 3, element: 'moc', ai: 'ranged', tags: ['yeu'],
    desc: 'Rắn vảy xanh phun nọc từ xa. Mật của nó là vị thuốc Dược Vương Cốc săn lùng.',
    hpMul: 0.9, atkMul: 1, defMul: 0.9, speed: 2.2, radius: 0.45, aggro: 7, leash: 13,
    attacks: [
      { id: 'spit', kind: 'projectile', range: 6.5, speed: 7, windup: 0.5, cooldown: 2.2, scaling: 1, visual: 'venom', status: { id: 'poison', chance: 0.6, duration: 4, power: 0.08 } },
      { id: 'bite', kind: 'melee', range: 1.2, angle: 60, windup: 0.3, cooldown: 1.4, scaling: 1 },
    ],
    visual: { body: 'snake', scale: 1, color: '#3f8a5a', color2: '#a6d48a', eye: '#ffe14a' },
    drops: [{ id: 'xaDam', chance: 0.35 }, { id: 'docNang', chance: 0.4 }, { id: 'yeuDan', chance: 0.06 }], stones: [2, 5],
  },
  {
    id: 'thuTinh', name: 'Thụ Tinh', level: 3, element: 'moc', ai: 'tank', tags: ['yeu'],
    desc: 'Cây cổ thụ hấp thụ linh khí mà thành tinh. Chậm chạp nhưng rễ của nó vươn rất xa.',
    hpMul: 1.9, atkMul: 1, defMul: 1.4, speed: 1.4, radius: 0.7, aggro: 6, leash: 10, poise: 0.7,
    attacks: [
      { id: 'slam', kind: 'nova', range: 2, radius: 2.2, windup: 1, cooldown: 4, scaling: 1.6 },
      { id: 'roots', kind: 'aoe', range: 7, radius: 1.4, windup: 1, cooldown: 7, scaling: 0.8, status: { id: 'root', chance: 1, duration: 1.5 }, visual: 'roots' },
    ],
    visual: { body: 'treant', scale: 1.3, color: '#5a4630', color2: '#4f7a3a', eye: '#b6ff6a' },
    drops: [{ id: 'thuTam', chance: 0.4 }, { id: 'linhThao', chance: 0.6 }], stones: [2, 6],
  },
  {
    id: 'huyetBienBuc', name: 'Huyết Biên Bức', level: 3, element: 'none', ai: 'flyer', tags: ['yeu'],
    desc: 'Dơi hút máu sống trong hang tối. Bay thành đàn, kêu chói tai.',
    hpMul: 0.55, atkMul: 0.85, defMul: 0.6, speed: 3.8, radius: 0.35, aggro: 7, leash: 12,
    attacks: [{ id: 'bite', kind: 'melee', range: 1.1, angle: 70, windup: 0.22, cooldown: 1.1, scaling: 0.75 }],
    visual: { body: 'bat', scale: 0.85, color: '#3a1f2a', color2: '#7a2a3a', eye: '#ff4a4a' },
    drops: [{ id: 'bienBucDuc', chance: 0.5 }], stones: [1, 3],
  },
  {
    id: 'bangHo', name: 'Băng Tinh Hồ', level: 5, element: 'bang', ai: 'ranged', tags: ['yeu', 'elite'],
    desc: 'Hồ ly băng ba đuôi hiếm gặp, chỉ xuất hiện nơi hàn khí ngưng tụ.',
    hpMul: 2.2, atkMul: 1.1, defMul: 1, speed: 3.8, radius: 0.5, aggro: 8, leash: 15,
    attacks: [
      { id: 'shards', kind: 'projectile', range: 7, speed: 11, count: 3, spread: 30, windup: 0.5, cooldown: 2.4, scaling: 1, visual: 'iceShard', status: { id: 'slow', chance: 1, duration: 2, power: 0.3 } },
      { id: 'nova', kind: 'nova', range: 2.2, radius: 2.5, windup: 1, cooldown: 7, scaling: 1.4, status: { id: 'freeze', chance: 0.6, duration: 1 } },
      { id: 'bite', kind: 'melee', range: 1.3, angle: 70, windup: 0.3, cooldown: 1.3, scaling: 1 },
    ],
    visual: { body: 'fox', scale: 1.1, color: '#e8f4ff', color2: '#a8d8ff', eye: '#5ad0ff', glow: '#bfeaff' },
    drops: [{ id: 'bangPhach', chance: 0.6 }, { id: 'bangTamNgoc', chance: 0.08 }, { id: 'yeuDan', chance: 0.4 }], stones: [10, 20],
  },

  /* ───────── Nhân loại ───────── */
  {
    id: 'sonTac', name: 'Sơn Tặc Hắc Phong', level: 2, element: 'none', ai: 'melee', tags: ['nhan'],
    desc: 'Lâu la của Hắc Phong Trại. Đa phần từng là nông dân mất ruộng.',
    hpMul: 1, atkMul: 1, defMul: 1, speed: 3, radius: 0.42, aggro: 7, leash: 14,
    attacks: [
      { id: 'slash', kind: 'melee', range: 1.6, angle: 100, windup: 0.45, cooldown: 1.5, scaling: 1.1 },
      { id: 'heavy', kind: 'melee', range: 2.1, angle: 60, windup: 0.85, cooldown: 5, scaling: 1.8 },
    ],
    visual: { body: 'humanoid', scale: 1, color: '#5a4a3a', color2: '#3a2e24', look: bandit },
    drops: [{ id: 'hoiKhiDan', chance: 0.15 }, { id: 'thietQuang', chance: 0.2 }], stones: [4, 10],
    onKill: [A.favor('hacPhongTrai', -1)],
  },
  {
    id: 'sonTacCung', name: 'Sơn Tặc Cung Thủ', level: 3, element: 'none', ai: 'ranged', tags: ['nhan'],
    desc: 'Cung thủ của Hắc Phong Trại, bắn tên từ trên chòi canh.',
    hpMul: 0.8, atkMul: 1, defMul: 0.8, speed: 2.8, radius: 0.4, aggro: 8.5, leash: 14,
    attacks: [
      { id: 'arrow', kind: 'projectile', range: 7.5, speed: 12, windup: 0.6, cooldown: 2, scaling: 1, visual: 'arrow' },
      { id: 'volley', kind: 'projectile', range: 7, speed: 11, count: 3, spread: 30, windup: 0.9, cooldown: 6, scaling: 0.8, visual: 'arrow' },
    ],
    visual: { body: 'humanoid', scale: 1, color: '#4a5a3a', color2: '#2e3a24', look: archer },
    drops: [{ id: 'hoiKhiDan', chance: 0.12 }], stones: [4, 10],
    onKill: [A.favor('hacPhongTrai', -1)],
  },
  {
    id: 'taTu', name: 'Tà Tu Tán Nhân', level: 3, element: 'hoa', ai: 'ranged', tags: ['nhan'],
    desc: 'Tán tu đi đường tà, luyện hắc viêm bằng tinh huyết người khác.',
    hpMul: 0.95, atkMul: 1.15, defMul: 0.85, speed: 2.6, radius: 0.42, aggro: 8, leash: 14,
    attacks: [
      { id: 'fireball', kind: 'projectile', range: 7, speed: 8, windup: 0.6, cooldown: 2.6, scaling: 1.2, visual: 'darkFire', status: { id: 'burn', chance: 0.5, duration: 2, power: 0.1 } },
      { id: 'hacViem', kind: 'aoe', range: 7, radius: 1.6, windup: 1.1, cooldown: 6, scaling: 1.6, visual: 'darkFlame' },
    ],
    visual: { body: 'humanoid', scale: 1, color: '#3a2a4a', color2: '#7a3a8a', look: rogue },
    drops: [{ id: 'hoiLinhDan', chance: 0.2 }, { id: 'tuKhiDan', chance: 0.08 }, { id: 'linhThao', chance: 0.3 }], stones: [6, 14],
  },

  /* ───────── Khôi lỗi, quỷ vật (Thanh Vân Tông & Táng Tiên Cốc) ───────── */
  {
    id: 'moNhan', name: 'Mộc Nhân Luyện Công', level: 0, element: 'none', ai: 'passive', tags: ['khoiLoi'],
    desc: 'Hình nhân gỗ cho đệ tử luyện chiêu. Không biết đau.',
    hpMul: 30, atkMul: 0, defMul: 0.5, speed: 0, radius: 0.45, aggro: 0, leash: 0, poise: 1,
    attacks: [], visual: { body: 'puppet', scale: 0.95, color: '#a8865a', color2: '#5e4a32', eye: '#5e4a32' }, drops: [],
  },
  {
    id: 'khoiLoiThu', name: 'Khảo Hạch Khôi Lỗi', level: 1, element: 'none', ai: 'melee', tags: ['khoiLoi'],
    desc: 'Khôi lỗi gỗ dùng trong khảo hạch nhập môn Thanh Vân Tông.',
    hpMul: 1.1, atkMul: 0.85, defMul: 1, speed: 2.2, radius: 0.45, aggro: 12, leash: 30,
    attacks: [{ id: 'punch', kind: 'melee', range: 1.4, angle: 70, windup: 0.55, cooldown: 1.6, scaling: 0.9 }],
    visual: { body: 'puppet', scale: 0.95, color: '#a8865a', color2: '#5e4a32', eye: '#ffd87a' }, drops: [],
  },
  {
    id: 'khoiLoi', name: 'Cổ Khôi Lỗi', level: 5, element: 'tho', ai: 'tank', tags: ['khoiLoi'],
    desc: 'Khôi lỗi thượng cổ canh giữ Táng Tiên Cốc. Trận văn trên ngực vẫn còn sáng.',
    hpMul: 1.7, atkMul: 1.05, defMul: 1.5, speed: 2, radius: 0.6, aggro: 7, leash: 14, poise: 0.6,
    attacks: [
      { id: 'punch', kind: 'melee', range: 1.6, angle: 80, windup: 0.5, cooldown: 1.8, scaling: 1.1 },
      { id: 'slam', kind: 'nova', range: 2.2, radius: 2.4, windup: 1.1, cooldown: 4.5, scaling: 1.7 },
    ],
    visual: { body: 'puppet', scale: 1.15, color: '#8a6a45', color2: '#4a3a28', eye: '#7ae0ff', glow: '#7ae0ff' },
    drops: [{ id: 'khoiLoiHach', chance: 0.3 }, { id: 'huyenThiet', chance: 0.4 }], stones: [8, 16],
  },
  {
    id: 'kiemHon', name: 'Kiếm Hồn', level: 5, element: 'kim', ai: 'flyer', tags: [],
    desc: 'Tàn hồn của kiếm tu ký thác vào thanh kiếm. Không còn nhớ chủ nhân là ai.',
    hpMul: 0.8, atkMul: 1.15, defMul: 1, speed: 3.4, radius: 0.4, aggro: 8, leash: 14,
    attacks: [
      { id: 'dash', kind: 'charge', range: 6, distance: 5, speed: 14, width: 0.6, windup: 0.6, cooldown: 3.5, scaling: 1.4 },
      { id: 'slash', kind: 'melee', range: 1.3, angle: 80, windup: 0.3, cooldown: 1.2, scaling: 0.9 },
    ],
    visual: { body: 'swordSpirit', scale: 0.9, color: '#c9d6e3', color2: '#6fb6ff', glow: '#9fd7ff' },
    drops: [{ id: 'kiemTinhThach', chance: 0.25 }], stones: [6, 14],
  },
  {
    id: 'thachTuong', name: 'Thạch Tượng Thủ Vệ', level: 6, element: 'tho', ai: 'tank', tags: ['khoiLoi', 'elite'],
    desc: 'Tượng đá thủ vệ cao gấp đôi người thường. Mỗi bước chân làm rung chuyển đất.',
    hpMul: 3.2, atkMul: 1.2, defMul: 1.8, speed: 1.5, radius: 0.85, aggro: 7, leash: 12, poise: 0.9,
    attacks: [
      { id: 'stomp', kind: 'nova', range: 2.6, radius: 3, windup: 1.3, cooldown: 5, scaling: 2, status: { id: 'stun', chance: 1, duration: 0.8 } },
      { id: 'smash', kind: 'line', range: 5, distance: 5, width: 1.4, windup: 1, cooldown: 6, scaling: 2.2 },
    ],
    visual: { body: 'golem', scale: 1.5, color: '#7a7a80', color2: '#55555c', eye: '#6fe3ff', glow: '#6fe3ff' },
    drops: [{ id: 'huyenThiet', chance: 0.6 }, { id: 'khoiLoiHach', chance: 0.3 }], stones: [10, 20],
  },
  {
    id: 'amHon', name: 'Âm Hồn', level: 4, element: 'none', ai: 'ranged', tags: ['quy'],
    desc: 'Oán hồn không siêu thoát, lang thang nơi người chết oan.',
    hpMul: 0.9, atkMul: 1, defMul: 0.7, speed: 2.2, radius: 0.42, aggro: 7, leash: 12,
    attacks: [
      { id: 'wail', kind: 'aoe', range: 6.5, radius: 1.8, windup: 1, cooldown: 4.5, scaling: 1.3, visual: 'wail', status: { id: 'slow', chance: 1, duration: 2, power: 0.35 } },
      { id: 'touch', kind: 'melee', range: 1.3, angle: 70, windup: 0.4, cooldown: 1.5, scaling: 1 },
    ],
    visual: { body: 'ghost', scale: 1, color: '#9fb6c9', color2: '#4a5a7a', alpha: 0.78, glow: '#9fd7ff', eye: '#dff6ff' },
    drops: [{ id: 'amHonTinh', chance: 0.45 }], stones: [3, 8],
  },
  {
    id: 'amBinh', name: 'Âm Binh', level: 6, element: 'none', ai: 'melee', tags: ['quy'],
    desc: 'Binh sĩ chết trận vạn năm trước, vẫn tuần tra lối vào Thiên Môn.',
    hpMul: 1.2, atkMul: 1.1, defMul: 1.1, speed: 2.4, radius: 0.45, aggro: 7.5, leash: 14,
    attacks: [
      { id: 'thrust', kind: 'line', range: 3.4, distance: 3.4, width: 0.8, windup: 0.55, cooldown: 1.8, scaling: 1.3 },
      { id: 'sweep', kind: 'melee', range: 2.1, angle: 140, windup: 0.7, cooldown: 4, scaling: 1.4 },
    ],
    visual: {
      body: 'humanoid', scale: 1.05, color: '#4a5a6a', color2: '#2a3440', alpha: 0.8, glow: '#8fc8ff',
      look: { gender: 'nam', hair: '#2a3040', hairStyle: 'short', robe: '#4a5a6a', robe2: '#2a3440', held: 'giao', hat: 'headband', skin: '#a8b8c8' },
    },
    drops: [{ id: 'amHonTinh', chance: 0.5 }], stones: [8, 16],
  },
  {
    id: 'hoaLinh', name: 'Hỏa Linh', level: 5, element: 'hoa', ai: 'exploder', tags: [],
    desc: 'Đốm lửa có linh trí, lao vào kẻ địch rồi tự bạo.',
    hpMul: 0.6, atkMul: 1.2, defMul: 0.6, speed: 3.2, radius: 0.38, aggro: 8, leash: 14,
    attacks: [{ id: 'explode', kind: 'explode', range: 1.6, radius: 2.2, windup: 0.9, cooldown: 99, scaling: 2.4, status: { id: 'burn', chance: 1, duration: 3, power: 0.12 } }],
    visual: { body: 'wisp', scale: 0.9, color: '#ff8a3a', color2: '#ffd27a', glow: '#ff6a2a' },
    drops: [{ id: 'hoaLinhTinh', chance: 0.35 }], stones: [5, 10],
  },
  {
    id: 'huyetKhoi', name: 'Huyết Khôi', level: 6, element: 'none', ai: 'melee', tags: ['khoiLoi', 'ma'],
    desc: 'Khôi lỗi luyện từ thân xác và tàn hồn đệ tử mất tích. Đôi khi nó gọi một cái tên.',
    hpMul: 1.1, atkMul: 1.1, defMul: 1, speed: 2.7, radius: 0.45, aggro: 9, leash: 20,
    attacks: [
      { id: 'claw', kind: 'melee', range: 1.5, angle: 80, windup: 0.4, cooldown: 1.4, scaling: 1.1, status: { id: 'bleed', chance: 0.4, duration: 3, power: 0.1 } },
      { id: 'lunge', kind: 'lunge', range: 4, distance: 3, windup: 0.6, cooldown: 4, scaling: 1.3, width: 0.8 },
    ],
    visual: { body: 'puppet', scale: 1.05, color: '#7a2a30', color2: '#3a1418', eye: '#ff4a4a', glow: '#ff3a4a' },
    drops: [{ id: 'amHonTinh', chance: 0.3 }], stones: [6, 12],
  },

  /* ───────────────────── Boss ───────────────────── */
  {
    id: 'langVuong', name: 'Huyết Nhãn Lang Vương', level: 3, element: 'phong', ai: 'boss', tags: ['yeu', 'boss'],
    desc: 'Vua sói Hắc Phong Sơn. Đôi mắt đỏ của nó được cho là do uống máu tu sĩ.',
    hpMul: 13, atkMul: 1.3, defMul: 1.2, speed: 3.8, radius: 1, aggro: 9, leash: 30, poise: 0.95,
    attacks: [],
    boss: {
      title: 'Vua Sói Hắc Phong', arena: 9,
      intro: 'Tiếng tru vang dội khắp núi rừng…',
      phases: [
        { at: 1, patterns: ['lv_bite', 'lv_lunge', 'lv_claws', 'lv_howl'] },
        { at: 0.5, name: 'Huyết Nguyệt Cuồng Bạo', patterns: ['lv_bite', 'lv_lunge3', 'lv_claws', 'lv_bloodMoon', 'lv_howl'], speedMul: 1.25, line: 'Đôi mắt Lang Vương đỏ rực như máu — nó bắt đầu cuồng bạo!' },
      ],
    },
    visual: { body: 'wolf', scale: 2.1, color: '#3b2526', color2: '#7a5050', eye: '#ff2a2a', glow: '#ff4040' },
    drops: [{ id: 'huyetLangNha', chance: 1 }, { id: 'langNha', chance: 1, min: 3, max: 5 }, { id: 'yeuDan', chance: 1, min: 2, max: 2 }, { id: 'tuKhiDan', chance: 1 }], stones: [60, 90],
  },
  {
    id: 'traiChu', name: 'Đồ Cương', level: 4, element: 'kim', ai: 'boss', tags: ['nhan', 'boss'],
    desc: 'Trại chủ Hắc Phong Trại. Từng là bộ đầu quan phủ trước khi lên núi làm cướp.',
    hpMul: 15, atkMul: 1.35, defMul: 1.3, speed: 3.1, radius: 0.75, aggro: 9, leash: 30, poise: 0.95,
    attacks: [],
    boss: {
      title: 'Trại Chủ Hắc Phong Trại', arena: 9,
      intro: '"Thanh Vân Tông lại phái chó săn tới à?"',
      phases: [
        { at: 1, patterns: ['tc_cleave', 'tc_spin', 'tc_bomb', 'tc_charge'] },
        { at: 0.55, name: 'Hắc Phong Phù', patterns: ['tc_cleave', 'tc_spin', 'tc_tornado', 'tc_bomb', 'tc_charge'], line: 'Đồ Cương xé nát một lá hắc phù — gió đen nổi lên cuồn cuộn!' },
      ],
    },
    visual: {
      body: 'humanoid', scale: 1.35, color: '#2a2a2e', color2: '#8a2a2a',
      look: { gender: 'nam', hair: '#141010', hairStyle: 'bald', robe: '#2a2a2e', robe2: '#8a2a2a', sash: '#c9a45c', build: 'big', held: 'dao', beard: true },
    },
    drops: [{ id: 'hacPhongDao', chance: 1 }, { id: 'hoiKhiDan', chance: 1, min: 3, max: 3 }], stones: [120, 160],
  },
  {
    id: 'mangVuong', name: 'Thanh Lân Mãng Vương', level: 5, element: 'moc', ai: 'boss', tags: ['yeu', 'boss'],
    desc: 'Mãng xà ngàn năm ngủ dưới đầm lầy. Độc khí của nó nhuộm xanh cả đầm.',
    hpMul: 16, atkMul: 1.3, defMul: 1.3, speed: 2.8, radius: 1.1, aggro: 9, leash: 30, poise: 1,
    attacks: [],
    boss: {
      title: 'Chúa Tể Đầm Độc', arena: 9,
      intro: 'Mặt đầm sủi bọt… một cái bóng khổng lồ trồi lên.',
      phases: [
        { at: 1, patterns: ['mv_tail', 'mv_spit', 'mv_burrow'] },
        { at: 0.5, name: 'Vạn Độc Phệ Tâm', patterns: ['mv_tail', 'mv_spit', 'mv_burrow', 'mv_poisonRing'], speedMul: 1.15, line: 'Mãng Vương phun ra màn độc vụ — vùng an toàn đang thu hẹp!' },
      ],
    },
    visual: { body: 'snake', scale: 2.4, color: '#2f6e4a', color2: '#8fd07a', eye: '#ffda3a', glow: '#7aff9a' },
    drops: [{ id: 'huyetSam', chance: 1, min: 2, max: 2 }, { id: 'xaDam', chance: 1, min: 3, max: 3 }, { id: 'giaiDocDan', chance: 1, min: 2, max: 2 }, { id: 'tinhNguyenDan', chance: 1 }], stones: [150, 200],
  },
  {
    id: 'macHuyen', name: 'Mạc Huyền', level: 6, element: 'none', ai: 'boss', tags: ['nhan', 'ma', 'boss'],
    desc: 'Chấp sự ngoại môn Thanh Vân Tông. Ba mươi năm hiền hòa, che giấu một huyết trận.',
    hpMul: 17, atkMul: 1.35, defMul: 1.2, speed: 3, radius: 0.55, aggro: 12, leash: 40, poise: 0.95,
    attacks: [],
    boss: {
      title: 'Huyết Y Chấp Sự', arena: 10,
      intro: '"Ngươi không hiểu đâu. Có những cánh cửa đáng giá hơn vài chục mạng người."',
      phases: [
        { at: 1, patterns: ['mh_bloodSpear', 'mh_bloodNova', 'mh_summon', 'mh_blink'] },
        { at: 0.6, name: 'Huyết Trận Khởi', patterns: ['mh_pillars'], line: 'Mạc Huyền rút sinh lực từ bốn trụ huyết trận — phá hủy các trụ!' },
        { at: 0.3, name: 'Huyết Hải Vô Biên', patterns: ['mh_bloodSpear', 'mh_bloodRain', 'mh_bloodNova', 'mh_blink'], speedMul: 1.2, line: '"Nếu đã vậy — cùng chôn thân ở đây đi!"' },
      ],
    },
    visual: {
      body: 'humanoid', scale: 1.15, color: '#5a1a22', color2: '#c9a45c', glow: '#ff3a4a',
      look: { gender: 'nam', hair: '#bdbdbd', hairStyle: 'crown', robe: '#5a1a22', robe2: '#c9a45c', sash: '#2a0a10', held: 'truong', beard: true },
    },
    drops: [{ id: 'huyetVanTruong', chance: 1 }, { id: 'daiHoanDan', chance: 1, min: 2, max: 2 }], stones: [250, 300],
  },
  {
    id: 'kiemLinh', name: 'Vô Danh Kiếm Linh', level: 7, element: 'kim', ai: 'boss', tags: ['boss'],
    desc: 'Kiếm linh canh giữ tấm bia cuối cùng của Táng Tiên Cốc. Nó chờ một người đã không bao giờ trở lại.',
    hpMul: 20, atkMul: 1.35, defMul: 1.3, speed: 3.2, radius: 0.9, aggro: 12, leash: 40, poise: 1,
    attacks: [],
    boss: {
      title: 'Kẻ Thủ Môn Vạn Năm', arena: 10,
      intro: 'Vạn thanh kiếm gãy đồng loạt rung lên.',
      phases: [
        { at: 1, patterns: ['kl_swordRain', 'kl_dash', 'kl_ring'] },
        { at: 0.66, name: 'Kiếm Trận', patterns: ['kl_swordRain', 'kl_beams', 'kl_ring', 'kl_dash'], line: 'Kiếm khí đan thành trận — tìm khe hở!' },
        { at: 0.33, name: 'Vạn Kiếm Quy Tông', patterns: ['kl_vanKiem', 'kl_beams', 'kl_dash', 'kl_ring'], speedMul: 1.15, line: 'Mọi thanh kiếm trong cốc bay lên trời…' },
      ],
    },
    visual: { body: 'swordSpirit', scale: 2.2, color: '#e6eef7', color2: '#7ac8ff', glow: '#bfe8ff' },
    drops: [{ id: 'tangTienKiem', chance: 1 }, { id: 'kiemTinhThach', chance: 1, min: 3, max: 3 }, { id: 'ngoDaoQua', chance: 1 }, { id: 'luuVanBao', chance: 1 }], stones: [400, 500],
  },
  {
    id: 'trieuPhong', name: 'Triệu Phong', level: 3, element: 'kim', ai: 'boss', tags: ['nhan'],
    desc: 'Nội môn đệ tử kiêu ngạo, cháu của một trưởng lão Thanh Vân.',
    hpMul: 6, atkMul: 1.1, defMul: 1.1, speed: 3.6, radius: 0.42, aggro: 12, leash: 30, poise: 0.7, nonLethal: true,
    attacks: [],
    boss: {
      title: 'Nội Môn Đệ Tử', arena: 8,
      phases: [
        { at: 1, patterns: ['tp_slash', 'tp_wave', 'tp_dash'] },
        { at: 0.5, name: 'Phi Kiếm', patterns: ['tp_slash', 'tp_wave', 'tp_dash', 'tp_swords'], line: '"Ngươi khá đấy — nhưng chỉ đến thế thôi!"' },
      ],
    },
    visual: {
      body: 'humanoid', scale: 1, color: '#eef2f6', color2: '#2f6fa0',
      look: { gender: 'nam', hair: '#141010', hairStyle: 'tail', robe: '#eef2f6', robe2: '#2f6fa0', sash: '#c9a45c', build: 'slim', held: 'kiem' },
    },
    drops: [],
  },
  {
    id: 'tamMa', name: 'Tâm Ma', level: 4, element: 'none', ai: 'boss', tags: ['ma', 'boss'],
    desc: 'Cái bóng của chính ngươi — mọi do dự, sợ hãi và dục vọng.',
    hpMul: 7, atkMul: 1, defMul: 1, speed: 3.8, radius: 0.42, aggro: 30, leash: 60, poise: 0.8,
    attacks: [],
    boss: {
      title: 'Thiên Kiếp — Vấn Tâm', arena: 9,
      phases: [
        { at: 1, patterns: ['tm_mirror', 'tm_dash', 'tm_bolts'] },
        { at: 0.5, name: 'Tâm Ma Phân Thân', patterns: ['tm_mirror', 'tm_clones', 'tm_bolts', 'tm_dash'], line: '"Ngươi không thể giết chính mình."' },
      ],
    },
    visual: { body: 'humanoid', scale: 1, color: '#1a1420', color2: '#5a2a6a', alpha: 0.88, glow: '#b06aff' },
    drops: [],
  },
];

export const MONSTERS: Record<string, MonsterDef> = Object.fromEntries(LIST.map((m) => [m.id, m]));

export function getMonster(id: string): MonsterDef {
  const m = MONSTERS[id];
  if (!m) throw new Error(`Unknown monster ${id}`);
  return m;
}
