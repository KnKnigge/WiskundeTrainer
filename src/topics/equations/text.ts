import type { Texts } from '../../i18n/nl';
import { chainEquation, clampSolutions, linear, num, plusConstant, term } from './math';
import { roundTo } from '../../core/rounding';
import type { BalanceProblem, DoubleProblem, EqProblem, QuadraticProblem } from './types';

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

/** The equation of the exercise, e.g. "3a + 50 = 9a + 2". */
export function equationText(p: EqProblem): string {
  if (p.kind === 'chain') return chainEquation(p.steps, p.brackets, p.result, p.letter);
  if (p.kind === 'quadratic') return `${linear(p.a, p.b, `${p.letter}²`)} = ${num(p.c)}`;
  if (p.kind === 'clamp') return `${term(p.a, `${p.letter}²`)} ${p.b < 0 ? '−' : '+'} ${term(Math.abs(p.b), p.letter)} = ${num(p.c)}`;
  if (p.kind === 'double') return doubleFormulas(p).map((f) => f.slice(`${p.output} = `.length)).join(' = ');
  if (p.kind === 'root') return `√(${p.letter}${plusConstant(p.a)}) = ${num(p.b)}`;
  return `${linear(p.a, p.b, p.letter)} = ${linear(p.c, p.d, p.letter)}`;
}

/** The two formulas of a break-even exercise, e.g. "K = 4t + 10". */
export function formulas(p: BalanceProblem): [string, string] {
  return [`${p.output} = ${linear(p.a, p.b, p.letter)}`, `${p.output} = ${linear(p.c, p.d, p.letter)}`];
}

/** The break-even point: "(8, 74)". */
export function pointText(p: BalanceProblem): string {
  return `(${num(p.answer)}, ${num(p.secondCoordinate)})`;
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
    const question = p.roots.length === 1 ? t.doubleQuestion : p.side ? t.doubleSide(t.sides[p.side]) : t.doubleAny;
    const given = p.story
      ? [t.stories[p.story].intro, t.revenue(first), t.costs(second), t.stories[p.story].legend]
      : [p.graph ? t.doubleGraph : t.doubleGiven, first, second];
    return [...given, question, t.roundOneDecimal];
  }
  if (p.kind === 'root') return [t.clampSolve(equationText(p).replace(/ /g, '\u00A0'))];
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
  if (p.kind === 'double') {
    const [right, left] = (p.side || p.roots.length === 1 ? [p.root] : [...p.roots].reverse())
      .map((r) => texts.equations.approx(p.letter, num(roundTo(r, 1))));
    return left ? texts.equations.eitherSolution(right, left) : right;
  }
  if (p.kind === 'breakEven' && p.bothCoordinates) return pointText(p);
  const answer = texts.equations.answer(p.letter, num(p.answer));
  if (p.kind === 'breakEven' && p.context) return `${answer} ${texts.equations.contexts[p.context].unit}`;
  return answer;
}
