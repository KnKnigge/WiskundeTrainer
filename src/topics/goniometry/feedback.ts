import type { Texts } from '../../i18n/nl';
import type { GonioMistakeCode, GonioProblem } from './types';

/** The tip after a (recognised or unrecognised) wrong answer. */
export function goniometryFeedback(p: GonioProblem, mistake: GonioMistakeCode | null, texts: Texts): string {
  const tips = texts.goniometry.tips;
  switch (mistake) {
    case 'GON_INVERSE_SWAP':
      return p.target === 'angle' ? tips.inverseAngle(p.ratio) : tips.inverseSide(p.ratio);
    case 'GON_FLIPPED_DIVISION':
      return tips.flippedDivision;
    case 'GON_TIMES_DIVIDE':
      return tips.timesDivide;
    case 'GON_SWAPPED_OA':
      return tips.swappedOA(p.angleAt);
    case 'GON_WRONG_RATIO':
      return tips.wrongRatio;
    case 'GON_RADIANS':
      return tips.radians;
    case 'GON_ROUNDING':
      return p.target === 'angle' ? tips.roundingAngle : tips.roundingSide;
    case null:
      return tips.unknown;
  }
}
