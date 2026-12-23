import type { Texts } from '../../i18n/nl';
import { fractionNum } from './fractions';
import { solutionRelation } from './linear';
import { chainEquation, clampSolutions, linear, num, plusConstant, term, type NumberStyle } from './math';
import type { BalanceProblem, DoubleProblem, EqProblem, LinearProblem, QuadraticProblem } from './types';

/** True when the solutions are rounded, so "≈" instead of "=". */
export function isRounded(p: QuadraticProblem): boolean {
  return p.answer * p.answer !== p.square;
}

/** Both formulas of a double table, e.g. "y = 0,5x³" and "y = 0,5x − 2". */
export function doubleFormulas(p: DoubleProblem): [string, string] {
  const x = p.letter;
  const first = {
    cubic: () => term(p.a, `${x}³`),
    root: () => `√(${linear(1, p.a, x)})`,
    quadratic: () => `${term(p.a, `${x}²`)} ${p.b < 0 ? '−' : '+'} ${term(Math.abs(p.b), x)}`,
    story: () => `${x} × (${linear(p.a, p.b, x)})`,
  }[p.shape]();
  // Like the book: y = 3 − x.
  const second = p.shape === 'root' ? `${num(p.n)} − ${term(-p.m, x)}` : linear(p.m, p.n, x);
  return [`${p.output} = ${first}`, `${p.output} = ${second}`];
}

/** Fractions stay fractions, decimals stay decimals. */
export function numberStyle(p: EqProblem): NumberStyle {
  return 'fractions' in p && p.fractions ? fractionNum : num;
}

/** The formulas of a rewrite exercise as given: "5x − y = 10", "y = 18 − x". */
export function givenFormulas(p: LinearProblem): [string, string] {
  const style = numberStyle(p);
  const lines = [[p.a, p.b], [p.c, p.d]];
  const given = lines.map(([m, n], i) => {
    const s = p.sources?.[i];
    if (s) return `${term(s.p, p.letter, style)} ${s.q < 0 ? '−' : '+'} ${term(Math.abs(s.q), p.output, style)} = ${style(s.r)}`;
    // Like the book: y = 18 − x.
    if (p.kind === 'rewrite' && m < 0 && n > 0) return `${p.output} = ${style(n)} − ${term(-m, p.letter, style)}`;
    return `${p.output} = ${linear(m, n, p.letter, style)}`;
  });
  return [given[0], given[1]];
}

/** The solution of an inequality: "x < 8". */
export function solutionText(p: LinearProblem, style: NumberStyle = numberStyle(p)): string {
  return `${p.letter} ${solutionRelation(p)} ${style(p.answer)}`;
}

/** The equation of the exercise, e.g. "3a + 50 = 9a + 2". */
export function equationText(p: EqProblem): string {
  if (p.kind === 'chain') return chainEquation(p.steps, p.brackets, p.result, p.letter);
  if (p.kind === 'quadratic') return `${linear(p.a, p.b, `${p.letter}²`)} = ${num(p.c)}`;
  if (p.kind === 'clamp') return `${term(p.a, `${p.letter}²`)} ${p.b < 0 ? '−' : '+'} ${term(Math.abs(p.b), p.letter)} = ${num(p.c)}`;
  if (p.kind === 'double') return doubleFormulas(p).map((f) => f.slice(`${p.output} = `.length)).join(' = ');
  if (p.kind === 'root') return `√(${p.letter}${plusConstant(p.a)}) = ${num(p.b)}`;
  const style = numberStyle(p);
  const sign = p.kind === 'inequality' ? p.relation : '=';
  return `${linear(p.a, p.b, p.letter, style)} ${sign} ${linear(p.c, p.d, p.letter, style)}`;
}

/** The two formulas of a break-even exercise, e.g. "K = 4t + 10". */
export function formulas(p: BalanceProblem | LinearProblem): [string, string] {
  const style = numberStyle(p);
  return [`${p.output} = ${linear(p.a, p.b, p.letter, style)}`, `${p.output} = ${linear(p.c, p.d, p.letter, style)}`];
}

/** The point: "(8, 74)"; with a decimal comma "(1,5 ; −2,5)". */
export function pointText(p: BalanceProblem | LinearProblem): string {
  const [x, y] = [p.answer, p.secondCoordinate].map(numberStyle(p));
  return `${x}${y}`.includes(',') ? `(${x} ; ${y})` : `(${x}, ${y})`;
}

export function equationPrompt(p: EqProblem, texts: Texts): string[] {
  const t = texts.equations;
  if (p.kind === 'quadratic') return [t.solve(equationText(p)), t.roundIfNeeded];
  if (p.kind === 'clamp') {
    // Non-breaking spaces: the equation stays on one line.
    const equation = equationText(p).replace(/ /g, '\u00A0');
    const question = p.side ? [t.clampGraph(equation.split('\u00A0=')[0]), t.clampSolve(equation), t.clampSide(t.sides[p.side])] : [t.clampSolve(equation), t.clampAny];
    return [...question, t.roundOneDecimal];
  }
  if (p.kind === 'double') {
    const [first, second] = doubleFormulas(p).map((f) => f.replace(/ /g, '\u00A0'));
    const question = p.side ? t.doubleSide(t.sides[p.side]) : t.doubleQuestion;
    const given = p.story
      ? [t.stories[p.story].intro, t.revenue(first), t.costs(second), t.stories[p.story].legend]
      : [t.doubleGraph, first, second];
    return [...given, question, t.roundOneDecimal];
  }
  if (p.kind === 'root') return [t.clampSolve(equationText(p).replace(/ /g, '\u00A0'))];
  if (p.kind === 'intersection') return [t.givenFormulas, ...givenFormulas(p), t.askIntersection];
  if (p.kind === 'rewrite') return [t.givenFormulas, ...givenFormulas(p), t.askRewrite];
  if (p.kind === 'inequality') return [t.solve(equationText(p).replace(/ /g, '\u00A0'))];
  if (p.kind !== 'breakEven' || !p.context) return [t.solve(equationText(p))];
  const ctx = t.contexts[p.context];
  const [fa, fb] = formulas(p);
  return [ctx.intro, t.formula(ctx.nameA, fa), t.formula(ctx.nameB, fb), ctx.legend, ...(p.bothCoordinates ? [t.bothCoordinates] : [ctx.question, t.firstCoordinate])];
}

export function equationAnswerText(p: EqProblem, texts: Texts): string {
  if (p.kind === 'quadratic') return texts.equations.twoSolutions(p.letter, isRounded(p) ? '≈' : '=', num(p.answer), num(-p.answer));
  if (p.kind === 'clamp') {
    const [left, right] = clampSolutions(p);
    const one = (value: number) => texts.equations.approx(p.letter, num(value));
    return p.side ? one(p.answer) : texts.equations.eitherSolution(one(right), one(left));
  }
  if (p.kind === 'double') return texts.equations.approx(p.letter, num(p.answer));
  if (p.kind === 'inequality') return solutionText(p);
  if (p.kind === 'intersection' || p.kind === 'rewrite') return pointText(p);
  if (p.kind === 'breakEven' && p.bothCoordinates) return pointText(p);
  const answer = texts.equations.answer(p.letter, num(p.answer));
  if (p.kind === 'breakEven' && p.context) return `${answer} ${texts.equations.contexts[p.context].unit}`;
  return answer;
}
