import type { StatusDef, StatusId } from './types.js';

export const STATUSES: Record<StatusId, StatusDef> = {
  burn: { id: 'burn', name: 'Thiêu Đốt', kind: 'dot', color: '#ff7a3a', desc: 'Mất khí huyết liên tục.', maxStacks: 1, tick: 0.5 },
  poison: { id: 'poison', name: 'Trúng Độc', kind: 'dot', color: '#8fd14f', desc: 'Độc tố cộng dồn tối đa 5 tầng.', maxStacks: 5, tick: 1 },
  bleed: { id: 'bleed', name: 'Xuất Huyết', kind: 'dot', color: '#d0453b', desc: 'Vết thương rỉ máu.', maxStacks: 3, tick: 0.5 },
  slow: { id: 'slow', name: 'Trì Hoãn', kind: 'debuff', color: '#8ccfff', desc: 'Giảm tốc độ di chuyển.', maxStacks: 1 },
  freeze: { id: 'freeze', name: 'Đóng Băng', kind: 'cc', color: '#bfeaff', desc: 'Không thể hành động, nhận thêm 20% sát thương.', maxStacks: 1 },
  stun: { id: 'stun', name: 'Choáng', kind: 'cc', color: '#ffe36a', desc: 'Không thể hành động.', maxStacks: 1 },
  root: { id: 'root', name: 'Trói Buộc', kind: 'cc', color: '#7fcf6a', desc: 'Không thể di chuyển.', maxStacks: 1 },
  shield: { id: 'shield', name: 'Hộ Thuẫn', kind: 'buff', color: '#ffd86a', desc: 'Hấp thụ sát thương.', maxStacks: 1 },
  atkUp: { id: 'atkUp', name: 'Chiến Ý', kind: 'buff', color: '#ff9a5a', desc: 'Tăng công kích.', maxStacks: 1 },
  defUp: { id: 'defUp', name: 'Kim Cương', kind: 'buff', color: '#e8c872', desc: 'Giảm sát thương nhận vào.', maxStacks: 1 },
  regen: { id: 'regen', name: 'Hồi Xuân', kind: 'buff', color: '#7fe08a', desc: 'Hồi khí huyết theo thời gian.', maxStacks: 1, tick: 1 },
  haste: { id: 'haste', name: 'Phong Hành', kind: 'buff', color: '#9fe0c9', desc: 'Tăng thân pháp.', maxStacks: 1 },
  bloodRage: { id: 'bloodRage', name: 'Huyết Tế', kind: 'buff', color: '#e0304a', desc: 'Công kích tăng mạnh, hút huyết.', maxStacks: 1 },
  heavyInjury: { id: 'heavyInjury', name: 'Trọng Thương', kind: 'debuff', color: '#a05050', desc: 'Kinh mạch tổn thương: −20% công/thủ.', maxStacks: 1 },
  vulnerable: { id: 'vulnerable', name: 'Phá Giáp', kind: 'debuff', color: '#ff6a6a', desc: 'Nhận thêm sát thương.', maxStacks: 1 },
  poisonImmune: { id: 'poisonImmune', name: 'Bách Độc Bất Xâm', kind: 'buff', color: '#b6f07a', desc: 'Miễn nhiễm độc.', maxStacks: 1 },
  invuln: { id: 'invuln', name: 'Bất Hoại', kind: 'buff', color: '#ffffff', desc: 'Miễn nhiễm sát thương.', maxStacks: 1 },
  reflect: { id: 'reflect', name: 'Kính Phản', kind: 'buff', color: '#d9e6ff', desc: 'Phản lại pháp đạn.', maxStacks: 1 },
};
