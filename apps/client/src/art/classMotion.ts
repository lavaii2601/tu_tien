import type { ClassAppearanceId, WeaponKind } from '@tmvd/shared';
import swordImage from './assets/swordsman-motion.webp';
import swordAtlas from './assets/swordsman-motion.json';
import demonImage from './assets/maTu-motion.webp';
import demonAtlas from './assets/maTu-motion.json';
import ghostImage from './assets/honLinh-motion.webp';
import ghostAtlas from './assets/honLinh-motion.json';
import foxImage from './assets/hoLy-motion.webp';
import foxAtlas from './assets/hoLy-motion.json';

type BaseClip = 'idle-front' | 'walk-front' | 'walk-back' | 'walk-side' | 'quick-side' | 'light' | 'cast' | 'ultimate';
type ExtraClip = 'walk-left' | 'quick-front' | 'quick-back' | 'quick-left' | 'draw' | 'heavy' | 'recover';
export type MotionClipName = BaseClip | ExtraClip;
type Clip = { frames: number; impact?: number };

export interface ClassMotion {
  key: string;
  url: string;
  atlas: {
    frames: object;
    meta: { clips: Record<BaseClip, Clip> & Partial<Record<ExtraClip, Clip>> };
  };
  weapon?: WeaponKind;
  skillClips?: Record<string, MotionClipName>;
}

export const CLASS_MOTION: Partial<Record<ClassAppearanceId, ClassMotion>> = {
  kiemTu: {
    key: 'player-swordsman-motion', url: swordImage, atlas: swordAtlas, weapon: 'kiem',
    skillClips: { thanhVanTram: 'heavy', nguKiemThuat: 'ultimate' },
  },
  maTu: {
    key: 'player-maTu-motion', url: demonImage, atlas: demonAtlas,
    skillClips: { huyetAnhTrao: 'light', huyetTeThuat: 'ultimate' },
  },
  honLinh: { key: 'player-honLinh-motion', url: ghostImage, atlas: ghostAtlas },
  hoLy: {
    key: 'player-hoLy-motion', url: foxImage, atlas: foxAtlas,
    skillClips: { thuHonPhuThe: 'ultimate' },
  },
};

export function motionFrame(count: number, progress: number): number {
  return Math.max(0, Math.min(count - 1, Math.floor(progress * count)));
}

/** The first frame of the release phase is the frame that lands the strike. */
export function motionActionFrame(clip: Clip, progress: number, released: boolean): number {
  const impact = clip.impact ?? Math.floor(clip.frames / 2);
  return released ? impact + motionFrame(clip.frames - impact, progress) : motionFrame(impact, progress);
}
