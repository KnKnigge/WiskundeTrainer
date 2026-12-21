import type { Texts } from '../../i18n/nl';
import { chainEquation, linear, num } from './math';
import type { BalanceProblem, EqProblem } from './types';

/** The equation of the exercise, e.g. "3a + 50 = 9a + 2". */
export function equationText(p: EqProblem): string {
  if (p.kind === 'chain') return chainEquation(p.steps, p.brackets, p.result, p.letter);
  return `${linear(p.a, p.b, p.letter)} = ${linear(p.c, p.d, p.letter)}`;
}

/** The two formulas of a break-even exercise, e.g. "K = 4t + 10". */
export function formulas(p: BalanceProblem): [string, string] {
  return [`${p.output} = ${linear(p.a, p.b, p.letter)}`, `${p.output} = ${linear(p.c, p.d, p.letter)}`];
}

export function equationPrompt(p: EqProblem, texts: Texts): string[] {
  const t = texts.equations;
  if (p.kind !== 'breakEven' || !p.context) return [t.solve(equationText(p))];
  const ctx = t.contexts[p.context];
  const [fa, fb] = formulas(p);
  return [ctx.intro, t.formula(ctx.nameA, fa), t.formula(ctx.nameB, fb), ctx.legend, ctx.question, t.firstCoordinate];
}

export function equationAnswerText(p: EqProblem, texts: Texts): string {
  const answer = texts.equations.answer(p.letter, num(p.answer));
  if (p.kind === 'breakEven' && p.context) return `${answer} ${texts.equations.contexts[p.context].unit}`;
  return answer;
}
