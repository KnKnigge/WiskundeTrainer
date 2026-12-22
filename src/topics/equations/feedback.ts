import type { Texts } from '../../i18n/nl';
import { num, term } from './math';
import { equationText } from './text';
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
      const b = p.kind === 'balance' || p.kind === 'breakEven' ? p.b : 0;
      return tips.sign(num(b), b < 0 ? `+ ${-b}` : `− ${b}`);
    }
    case 'EQ_ADDED_X':
      if ((p.kind === 'balance' || p.kind === 'breakEven') && p.c < 0) return tips.addedNegative(term(p.c, p.letter), term(-p.c, p.letter));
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
    case 'EQ_TENTH':
      if (p.kind === 'double') return tips.tenthBoth(p.letter, p.output);
      return tips.tenth(equationText(p).split(' = ')[1]);
    case 'EQ_WHOLE':
      return tips.whole;
    case 'EQ_OTHER_SIDE':
      return tips.otherSide(texts.equations.sides[(p.kind === 'clamp' || p.kind === 'double') && p.side === 'left' ? 'left' : 'right']);
    case 'EQ_ROOT_AGAIN':
      return tips.rootAgain;
    case null:
      if (p.kind === 'clamp' || p.kind === 'double' || p.kind === 'root') return tips.unknownClamp;
      return p.kind === 'chain' ? tips.unknownChain : tips.unknownBalance;
  }
}
