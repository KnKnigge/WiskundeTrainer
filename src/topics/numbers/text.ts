import type { Texts } from '../../i18n/nl';
import { SLASH } from '../shared/math-text';
import { asksFraction } from './check';
import { expressionText, operations, writeDecimal, writeFraction } from './expression';
import { decimalText, fractionText, toNumber } from './rational';
import type { NumMistakeCode, NumProblem, RoundProblem } from './types';

/** "0,2627" */
export const roundNumber = (p: RoundProblem) => `${p.whole},${p.digits}`;
/** The rounded number with all its decimals: "2,40". */
export const roundedText = (p: RoundProblem) => toNumber(p.answer).toFixed(p.decimals).replace('.', ',');

export function numbersPrompt(p: NumProblem, texts: Texts): string[] {
  const t = texts.numbers;
  switch (p.kind) {
    case 'steps':
      return [t.calculate(expressionText(p.expression, writeDecimal))];
    case 'fractions':
      return [t.calculate(expressionText(p.expression, writeFraction)), t.simplify];
    case 'toDecimal':
      return [t.asDecimal(`${p.n}${SLASH}${10 ** p.zeros}`)];
    case 'complete':
      return [t.complete, `${p.n}${SLASH}${p.d} = …${SLASH}${p.target}`];
    case 'toFraction':
      return [t.asFraction(decimalText(toNumber(p.answer))), t.simplify];
    case 'round':
      return [t.round(roundNumber(p), p.decimals)];
    case 'part':
      return [t.part(`${p.n}${SLASH}${p.d}`, String(p.amount))];
    case 'percent':
      return p.as === 'decimal' ? [t.asDecimal(`${p.percent}%`)] : [t.asFraction(`${p.percent}%`), t.simplifyOnly];
  }
}

export function numbersAnswerText(p: NumProblem): string {
  if (p.kind === 'round') return roundedText(p);
  return asksFraction(p) ? fractionText(p.answer) : decimalText(toNumber(p.answer));
}

export function numbersFeedback(p: NumProblem, mistake: NumMistakeCode | null, texts: Texts): string {
  const tips = texts.numbers.tips;
  switch (mistake) {
    case 'NUM_ORDER':
      return p.level === '1-havo' ? tips.orderPowers : tips.order;
    case 'NUM_POWER': {
      const powers = p.kind === 'steps' ? operations(p.expression).flatMap((o) => (o.type === 'pow' ? [o.exponent] : [])) : [];
      return tips.power(Math.max(2, ...powers));
    }
    case 'NUM_ROUNDING':
      return tips.rounding(p.kind === 'round' ? p.decimals + 1 : 1);
    case 'NUM_DECIMALS':
      return tips.decimals(p.kind === 'round' ? p.decimals : 1);
    case 'NUM_PART_HALF':
      return tips.partHalf;
    case 'NUM_PART_SWAPPED':
      return tips.partSwapped;
    case 'NUM_NOT_SIMPLE':
      return tips.notSimple;
    case 'NUM_TOPS_BOTTOMS':
      return tips.topsBottoms;
    case 'NUM_WHOLES':
      return tips.wholes;
    case 'NUM_PLACE':
      return p.kind === 'percent' ? tips.placePercent : tips.place;
    case null:
      return tips.unknown[p.kind];
  }
}
