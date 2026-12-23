import type { Texts } from '../../i18n/nl';
import { term } from './math';
import { equationText, givenFormulas, numberStyle } from './text';
import type { EqMistakeCode, EqProblem } from './types';

/** The tip after a (recognised or unrecognised) wrong answer. */
export function equationFeedback(p: EqProblem, mistake: EqMistakeCode | null, texts: Texts): string {
  const tips = texts.equations.tips;
  const fmt = numberStyle(p);
  /** Exercises with a·x + b = c·x + d. */
  const lines = p.kind === 'balance' || p.kind === 'breakEven' || p.kind === 'intersection' || p.kind === 'rewrite' || p.kind === 'inequality' ? p : null;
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
      const b = lines?.b ?? 0;
      return tips.sign(fmt(b), b < 0 ? `+ ${fmt(-b)}` : `− ${fmt(b)}`);
    }
    case 'EQ_ADDED_X':
      if (lines && lines.c < 0) return tips.addedNegative(term(lines.c, p.letter, fmt), term(-lines.c, p.letter, fmt));
      return tips.addedX(p.letter);
    case 'EQ_DIVIDE':
      return tips.divide(p.letter);
    case 'EQ_SECOND_COORD':
      return p.kind === 'inequality' ? tips.secondCoordInequality(p.letter) : tips.secondCoord(p.letter);
    case 'EQ_SWAPPED':
      return tips.swapped;
    case 'EQ_SECOND_WRONG':
      return tips.secondWrong(p.letter);
    case 'EQ_POINT_NOTATION':
      return tips.pointNotation;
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
    case 'EQ_WRONG_SIDE':
      return tips.wrongSide;
    case 'EQ_STRICT':
      return tips.strict;
    case 'EQ_MINUS_Y': {
      // The formula in which it can go wrong.
      const index = p.kind === 'rewrite' && p.sources![0]?.q !== undefined && p.sources![0].q < 0 ? 0 : 1;
      const source = p.kind === 'rewrite' ? p.sources![index] : null;
      return p.kind === 'rewrite' && source ? tips.minusY(givenFormulas(p)[index], term(source.q, p.output, fmt), fmt(source.q)) : tips.unknownBalance;
    }
    case 'EQ_PARTLY_DIVIDED':
      return tips.partlyDivided;
    case null:
      if (p.kind === 'clamp' || p.kind === 'double' || p.kind === 'root') return tips.unknownClamp;
      return p.kind === 'chain' ? tips.unknownChain : tips.unknownBalance;
  }
}
