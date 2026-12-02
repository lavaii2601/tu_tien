import { describe, expect, it } from 'vitest';
import {
  A, C, computeDamage, createNewSave, evalAll, getZone, levelOf, parseSave, realmFromLevel,
  realmSuppression, SAVE_VERSION, tuViRequired, validateGameData, ZONE_DEFS,
} from './index.js';

describe('game data', () => {
  it('has no broken references', () => {
    expect(validateGameData()).toEqual([]);
  });

  it('builds every zone deterministically', () => {
    for (const id of Object.keys(ZONE_DEFS)) {
      const z = getZone(id);
      expect(z.ground.length).toBe(z.width * z.height);
      expect(Object.keys(z.points).length).toBeGreaterThan(0);
    }
  });
});

describe('realms', () => {
  it('maps realm/stage to a linear level and back', () => {
    expect(levelOf('phamNhan', 0)).toBe(0);
    expect(levelOf('luyenKhi', 0)).toBe(1);
    expect(levelOf('luyenKhi', 3)).toBe(4);
    expect(levelOf('trucCo', 0)).toBe(5);
    expect(realmFromLevel(6)).toEqual({ realm: 'trucCo', stage: 1 });
    expect(tuViRequired(1)).toBeGreaterThan(0);
  });

  it('suppresses damage across major realms', () => {
    expect(realmSuppression(4, 5)).toBeLessThan(0.7);
    expect(realmSuppression(5, 4)).toBeGreaterThan(1.1);
    expect(realmSuppression(2, 3)).toBeCloseTo(0.97, 2);
  });
});

describe('combat formula', () => {
  it('is deterministic for a fixed rng and respects element counters', () => {
    const base = {
      atk: 50, scaling: 1, def: 10, attackerLevel: 3, defenderLevel: 3, critRate: 0, critDmg: 1.5,
      bonusPct: 0, dmgReduce: 0, rng: () => 0.5,
    };
    const neutral = computeDamage({ ...base, element: 'none', defenderElement: 'moc' });
    const counter = computeDamage({ ...base, element: 'kim', defenderElement: 'moc' });
    expect(counter.amount).toBeGreaterThan(neutral.amount);
    expect(counter.elementMul).toBeCloseTo(1.3);
  });
});

describe('save contract', () => {
  it('round-trips a new save through the schema', () => {
    const s = createNewSave('Vô Danh', 'nam');
    const parsed = parseSave(JSON.parse(JSON.stringify(s)));
    expect(parsed.ok).toBe(true);
  });

  it('keeps v1 saves automatic and persists a selected class appearance', () => {
    const old = { ...createNewSave('Vô Danh', 'nam'), version: 1 };
    const migrated = parseSave(old);
    expect(migrated).toEqual({ ok: true, save: { ...old, version: SAVE_VERSION } });
    if (!migrated.ok) throw Error(migrated.error);
    migrated.save.character.classAppearance = 'tranTu';
    const restored = parseSave(JSON.parse(JSON.stringify(migrated.save)));
    expect(restored).toEqual(migrated);
  });

  it('rejects garbage', () => {
    expect(parseSave({ hello: 'world' }).ok).toBe(false);
    expect(parseSave(null).ok).toBe(false);
  });
});

describe('conditions & actions helpers', () => {
  it('evaluates flags, quests and Đạo Tâm', () => {
    const s = createNewSave('A', 'nu');
    s.flags['pro.done'] = true;
    s.daoTam.chinhDao = 30;
    s.quests.active.mq05 = { step: 1, progress: {} };
    const ctx = { save: s };
    expect(evalAll([C.flag('pro.done'), C.dao('chinhDao', '>=', 25), C.active('mq05')], ctx)).toBe(true);
    expect(evalAll([C.step('mq05', '>=', 2)], ctx)).toBe(false);
    expect(evalAll([C.not(C.flag('missing'))], ctx)).toBe(true);
    expect(A.item('hoiKhiDan', 2)).toEqual({ type: 'giveItem', id: 'hoiKhiDan', qty: 2 });
  });
});

describe('character classes', () => {
  it('every class creates a valid save with its starting technique slotted', async () => {
    const { CLASS_LIST, TECHNIQUES, SKILLS, newCharacter } = await import('./index.js');
    expect(CLASS_LIST).toHaveLength(8);
    for (const cls of CLASS_LIST) {
      const save = newCharacter({ name: 'Thử', classId: cls.id, look: 'class', gender: 'nam', hairColor: 0 });
      const tech = TECHNIQUES[cls.technique];
      expect(tech, cls.id).toBeDefined();
      expect(save.techniques.main).toBe(cls.technique);
      expect(save.techniques.learned[cls.technique]).toBe(1);
      expect(save.skillSlots[0] && SKILLS[save.skillSlots[0]]).toBeTruthy();
      expect(save.character.classId).toBe(cls.id);
      expect(save.character.classAppearance).toBe(cls.id);
      expect(parseSave(JSON.parse(JSON.stringify(save))).ok).toBe(true);
    }
  });

  it('custom look keeps gender/hair and no class illustration; Ma Tu starts with Ma Khí', async () => {
    const { newCharacter } = await import('./index.js');
    const custom = newCharacter({
      name: 'Nữ Hiệp', classId: 'yTu', look: 'custom', gender: 'nu', hairColor: 10,
      hairStyle: 'twin', skinTone: 3, eyeColor: 4,
    });
    expect(custom.character.look).toBe('custom');
    expect(custom.character.classAppearance).toBeUndefined();
    expect(custom.character.gender).toBe('nu');
    expect(custom.character.hairColor).toBe(10);
    expect(custom.character.hairStyle).toBe('twin');
    expect(custom.character.skinTone).toBe(3);
    expect(custom.character.eyeColor).toBe(4);
    expect(parseSave(JSON.parse(JSON.stringify(custom))).ok).toBe(true);
    const ma = newCharacter({ name: 'Huyết', classId: 'maTu', look: 'class', gender: 'nam', hairColor: 0 });
    expect(ma.daoTam.maKhi).toBe(15);
    expect(ma.daoTam.hacDao).toBe(5);
  });
});

describe('Ma Tu paper doll', () => {
  it('is saved for Ma Tu custom looks only and validated by the schema', async () => {
    const { newCharacter, DEFAULT_DOLL } = await import('./index.js');
    const doll = { ...DEFAULT_DOLL, hair: 7, hairColor: 9, head: 'crown' as const, held: 'fan' as const };
    const ma = newCharacter({ name: 'Huyết Ảnh', classId: 'maTu', look: 'custom', gender: 'nu', hairColor: 0, doll });
    expect(ma.character.doll).toEqual(doll);
    expect(parseSave(JSON.parse(JSON.stringify(ma))).ok).toBe(true);
    const kiem = newCharacter({ name: 'Kiếm', classId: 'kiemTu', look: 'custom', gender: 'nam', hairColor: 0, doll });
    expect(kiem.character.doll).toBeUndefined();
    const bad = JSON.parse(JSON.stringify(ma));
    bad.character.doll.hair = 99;
    expect(parseSave(bad).ok).toBe(false);
  });
});
