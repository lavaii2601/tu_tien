import { getMonster } from '@tmvd/shared';
import type { Routine } from '../../core/coroutine';
import type { WorldScene } from '../WorldScene';
import { shadowVisual } from './StoryEvents';

/**
 * Thiên Kiếp — a gameplay event, not an upgrade button:
 *   1. Lôi kiếp: three waves of telegraphed lightning
 *   2. Tâm Ma: a dark mirror that uses your own skills
 *   3. Vấn Tâm: a question that shapes your path (permanent vow bonus)
 *   4. The last bolt: survive with enough HP
 */
export function* tribulationRoutine(w: WorldScene): Routine {
  const s = w.session;
  const p = w.player;
  const center = w.zone.points.center ?? { x: 13, y: 13 };
  s.bus.emit('ui:zoneTitle', { name: 'Trúc Cơ Chi Kiếp', subtitle: 'Thiên Kiếp giáng lâm — sống sót để Trúc Cơ' });
  w.zoneView.setTribulationCharge(0.38);
  yield 2.5;
  const loiRoot = s.state.character.spiritRoot === 'loi';
  const pct = loiRoot ? 0.13 : 0.1;
  for (let wave = 0; wave < 3; wave++) {
    w.zoneView.setTribulationCharge(0.5 + wave * 0.22);
    s.bus.emit('ui:tribulation', { open: true, text: `Lôi Kiếp · đạo thứ ${wave + 1}/3` });
    const n = 7 + wave * 3;
    for (let i = 0; i < n; i++) {
      const onPlayer = Math.random() < 0.5;
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * 7.5;
      const pt = onPlayer ? { x: p.x, y: p.y } : { x: center.x + Math.cos(a) * d, y: center.y + Math.sin(a) * d };
      w.telegraphs.circle(pt.x, pt.y, 1.4, 1.05 - wave * 0.12, 0xffaf92, () => {
        w.fx.skyBolt(pt.x, pt.y);
        w.combat.hitCircle('enemy', pt.x, pt.y, 1.4, { attacker: null, scaling: 0, element: 'loi', trueDamage: pct, percent: true, status: { id: 'stun', chance: 0.2, duration: 0.35 } });
        w.fx.shake(0.005, 140);
      });
      yield 0.34 - wave * 0.06;
      if (!p.alive) return;
    }
    yield 2.4;
    if (!p.alive) return;
  }

  s.bus.emit('ui:tribulation', { open: true, text: 'Tâm Ma' });
  w.zoneView.setTribulationCharge(0.63, 0xb373df);
  const calm = s.inventory.has('thanhTamDan');
  if (calm) {
    s.inventory.remove('thanhTamDan');
    s.toast('Thanh Tâm Đan tan trong miệng — tâm trí thanh minh, Tâm Ma suy yếu.', 'good');
  }
  const tm = w.spawnMonster(getMonster('tamMa'), center.x, center.y - 3, { level: p.level, visual: shadowVisual(p.look()), name: 'Tâm Ma' });
  if (calm) tm.hp = Math.round(tm.hp * 0.7);
  const d = s.state.daoTam;
  const taunt = (d.satNghiep ?? 0) >= 20 ? 'Máu trên tay ngươi… chưa bao giờ khô.'
    : (d.maKhi ?? 0) >= 20 ? 'Ma khí trong người ngươi — chính là ta.'
      : (d.hacDao ?? 0) > (d.chinhDao ?? 0) + 10 ? 'Ngươi gọi đó là tự do. Ta gọi đó là trốn chạy.'
        : (d.chinhDao ?? 0) >= 20 ? 'Kẻ đạo đức giả. Ngươi cứu người chỉ vì muốn được ca tụng.'
          : 'Ngươi là ai? Ngay cả ngươi cũng không biết.';
  w.dmgText.say(tm.x, tm.y, taunt, '#d8b0ff', 3.4);
  tm.boss?.start();
  yield () => !tm.alive || !p.alive;
  if (!p.alive) return;

  s.bus.emit('ui:tribulation', { open: true, text: 'Vấn Tâm' });
  w.zoneView.setTribulationCharge(0.3, 0xc4b6ff);
  yield 1.2;
  s.dialogue.start('ev_vanTam');
  yield () => !s.dialogue.active;
  s.state.character.vow = String(s.state.flags.vow ?? 'voDanh');
  s.stats.invalidate();

  s.bus.emit('ui:tribulation', { open: true, text: 'Đạo lôi cuối cùng — giữ đủ khí huyết!' });
  w.zoneView.setTribulationCharge(1, 0xffdf96);
  w.telegraphs.circle(p.x, p.y, 2.2, 2.4, 0xfff0a0);
  yield 2.4;
  w.fx.skyBolt(p.x, p.y, 0xfff0a0);
  w.fx.flash(0xffffff, 450);
  w.fx.shake(0.016, 700);
  w.combat.apply(p, { attacker: null, scaling: 0, element: 'loi', trueDamage: 0.38, percent: true, ignoreInvuln: true });
  if (!p.alive) return;
  yield 1.2;

  s.bus.emit('ui:tribulation', { open: false });
  w.zoneView.setTribulationCharge(0.7, 0xffdf96);
  s.cultivation.completeMajor('trucCo');
  s.setFlag('trib.active', false);
  w.fx.beam(p.x, p.y, 0xffe08a, 2800, 2.4);
  w.fx.formation(p.x, p.y, 3.4, 0xffe08a, 3.5, 1);
  w.fx.burst(p.x, p.y, 1, 0xffe08a, 60);
  p.hp = p.stats().maxHp;
  p.mp = p.stats().maxMp;
  s.bus.emit('ui:zoneTitle', { name: 'Trúc Cơ Thành', subtitle: 'Đạo cơ đã thành — thọ nguyên tăng thêm hai trăm năm' });
  yield 4;
  w.returnFromTribulation();
}
