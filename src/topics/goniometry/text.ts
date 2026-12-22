import { formatNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import type { GonioProblem } from './types';

/** The exercise text as the student sees it. */
export function goniometryPrompt(p: GonioProblem, texts: Texts): string[] {
  const t = texts.goniometry;
  const len = (role: 'O' | 'A' | 'L') => formatNumber(p.lengths[role]);
  const lines = [t.rightAngle(p.vertices.join(''), p.rightAngleAt)];
  if (p.asked) {
    const known = p.given[0];
    lines.push(t.givenAngleAndSide(p.angleAt, formatNumber(p.angle, 0), p.sides[known], len(known), p.unit));
    lines.push(t.questionSide(p.sides[p.asked]));
  } else {
    // Given sides in alphabetical order, so the order does not give away the ratio.
    const [s1, s2] = [...p.given].sort((a, b) => p.sides[a].localeCompare(p.sides[b]));
    lines.push(t.givenSides(p.sides[s1], len(s1), p.sides[s2], len(s2), p.unit));
    lines.push(t.questionAngle(p.angleAt));
  }
  return lines;
}

/** The correct answer as shown to the student: "AC ≈ 7,3 cm" or "∠A ≈ 37°". */
export function goniometryAnswerText(p: GonioProblem): string {
  const sign = nearlyEqual(p.exactAnswer, p.answer) ? '=' : '≈';
  return p.asked
    ? `${p.sides[p.asked]} ${sign} ${formatNumber(p.answer)} ${p.unit}`
    : `∠${p.angleAt} ${sign} ${formatNumber(p.answer, 0)}°`;
}
