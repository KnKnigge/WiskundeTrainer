import { formatNumber } from '../../core/parse-number';
import type { Texts } from '../../i18n/nl';
import type { MistakeCode, PythagorasProblem } from './types';

/** The tip for a (recognised or unrecognised) wrong answer. */
export function pythagorasFeedback(
  problem: PythagorasProblem,
  mistake: MistakeCode | null,
  texts: Texts,
): string {
  const tips = texts.pythagoras.tips;
  switch (mistake) {
    case 'PYT_ADDED_INSTEAD_OF_SUBTRACTED':
      return tips.addedInsteadOfSubtracted;
    case 'PYT_FORGOT_ROOT':
      return tips.forgotRoot;
    case 'PYT_NOT_SQUARED':
      return problem.askedIsHypotenuse ? tips.notSquaredLz : tips.notSquaredRhz;
    case 'PYT_SQUARE_AS_DOUBLE':
      return tips.squareAsDouble(formatNumber(exampleSide(problem)));
    case 'PYT_ROUNDING':
      return tips.rounding;
    case null:
      return tips.unknown;
  }
}

/** A given side to use as example in a tip; a whole number reads easiest. */
function exampleSide(problem: PythagorasProblem): number {
  const whole = problem.given.find((g) => Number.isInteger(g.length));
  return (whole ?? problem.given[0]).length;
}
