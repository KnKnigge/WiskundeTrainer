import { formatNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import type { PythagorasProblem } from './types';

/** The exercise text as the student sees it, in the given language. */
export function pythagorasPrompt(problem: PythagorasProblem, texts: Texts): string[] {
  const t = texts.pythagoras;
  const [g1, g2] = problem.given;
  return [
    t.rightAngle(problem.vertices.join(''), problem.rightAngleAt),
    t.givenSides(g1.side, formatNumber(g1.length), g2.side, formatNumber(g2.length), problem.unit),
    t.question(problem.asked),
  ];
}

/** The correct answer as shown to the student: "PR = 10 cm", or "PR ≈ 6,5 cm" when it is rounded. */
export function pythagorasAnswerText(problem: PythagorasProblem): string {
  const sign = nearlyEqual(problem.exactAnswer, problem.answer) ? '=' : '≈';
  return `${problem.asked} ${sign} ${formatNumber(problem.answer)} ${problem.unit}`;
}
