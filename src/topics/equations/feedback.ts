import type { Texts } from '../../i18n/nl';
import { num } from './math';
import type { EqMistakeCode, EqProblem } from './types';

/** The tip after a (recognised or unrecognised) wrong answer. */
export function equationFeedback(p: EqProblem, mistake: EqMistakeCode | null, texts: Texts): string {
  const tips = texts.equations.tips;
  switch (mistake) {
    case 'EQ_ORDER':
      return tips.order;
    case 'EQ_NOT_INVERTED':
      return tips.notInverted;
    case 'EQ_BRACKETS':
      return tips.brackets;
    case 'EQ_FIRST_STEP':
      return tips.firstStep;
    case 'EQ_SIGN': {
      const b = p.kind === 'chain' ? 0 : p.b;
      return tips.sign(num(b), b < 0 ? `+ ${-b}` : `− ${b}`);
    }
    case 'EQ_ADDED_X':
      return tips.addedX(p.letter);
    case 'EQ_DIVIDE':
      return tips.divide(p.letter);
    case 'EQ_SECOND_COORD':
      return tips.secondCoord(p.letter);
    case 'EQ_SWAPPED':
      return tips.swapped;
    case 'EQ_SECOND_WRONG':
      return tips.secondWrong(p.letter);
    case 'EQ_ONE_SOLUTION':
      return tips.oneSolution;
    case 'EQ_HALVED':
      return tips.halved;
    case 'EQ_NO_ROOT':
      return tips.noRoot(p.letter);
    case 'EQ_ROUNDING':
      return tips.rounding;
    case null:
      return p.kind === 'chain' ? tips.unknownChain : tips.unknownBalance;
  }
}
