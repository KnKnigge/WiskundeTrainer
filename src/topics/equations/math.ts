/** Arithmetic and notation of the equations (minus sign "−", no "+ −"). */
import { roundTo } from '../../core/rounding';
import type { ChainStep, ClampProblem, DoubleProblem, Op } from './types';

type Parabola = Pick<ClampProblem, 'a' | 'b' | 'c'>;

/** The outcome of a·x² + b·x, without floating-point noise. */
export function clampValue(p: Pick<Parabola, 'a' | 'b'>, x: number): number {
  return roundTo(p.a * x * x + p.b * x, 6);
}

/** Both exact solutions of a·x² + b·x = c (c > 0), the left one first. */
export function clampRoots(p: Parabola): [number, number] {
  const d = Math.sqrt(p.b ** 2 + 4 * p.a * p.c);
  return [(-p.b - d) / (2 * p.a), (-p.b + d) / (2 * p.a)];
}

/** The outcomes of both formulas of a double table; null: root of a negative number. */
export function doubleValues(p: Pick<DoubleProblem, 'shape' | 'a' | 'b' | 'm' | 'n'>, x: number): [number | null, number] {
  const line = roundTo(p.m * x + p.n, 6);
  if (p.shape === 'cubic') return [roundTo(p.a * x ** 3, 6), line];
  if (p.shape === 'root') return [x + p.a < 0 ? null : Math.sqrt(x + p.a), line];
  return [clampValue(p, x), line];
}

/** Both solutions to one decimal, the left one first. */
export function clampSolutions(p: Parabola): [number, number] {
  const [left, right] = clampRoots(p);
  return [roundTo(left, 1), roundTo(right, 1)];
}

export const INVERSE: Record<Op, Op> = { '+': '−', '−': '+', '×': '÷', '÷': '×' };

export function apply(op: Op, n: number, value: number): number {
  switch (op) {
    case '+':
      return value + n;
    case '−':
      return value - n;
    case '×':
      return value * n;
    case '÷':
      return value / n;
  }
}

/** Undo the steps from the result back to x, last step first (the right way). */
export function solveChain(steps: ChainStep[], result: number): number {
  return [...steps].reverse().reduce((v, s) => apply(INVERSE[s.op], s.n, v), result);
}

/** A number with a real minus sign and a decimal comma: −4, 6,3. */
export function num(n: number): string {
  return (n < 0 ? `−${-n}` : String(n)).replace('.', ',');
}

/** How numbers are written: 1,5 (num) or 1½ (fractionNum). */
export type NumberStyle = (n: number) => string;

/** A term with a letter: 3a, a, −a, −2p. */
export function term(coef: number, letter: string, style: NumberStyle = num): string {
  if (coef === 1) return letter;
  if (coef === -1) return `−${letter}`;
  return `${style(coef)}${letter}`;
}

/** " + 50" or " − 12" after a term; nothing for 0. */
export function plusConstant(n: number, style: NumberStyle = num): string {
  if (n === 0) return '';
  return n < 0 ? ` − ${style(-n)}` : ` + ${style(n)}`;
}

/** a·x + b written out: "3a + 50", "−2p − 12", "x". */
export function linear(coef: number, constant: number, letter: string, style: NumberStyle = num): string {
  return term(coef, letter, style) + plusConstant(constant, style);
}

/** An action on both sides, e.g. "− 9a", "+ 2p", "− 50", "÷ −6". */
export function action(op: '+' | '−' | '÷', n: number, letter = '', style: NumberStyle = num): string {
  const amount = letter ? term(n, letter, style) : style(n);
  return `${op} ${amount}`;
}

/** The step of a chain as shown in a box: "× 3", "÷ 4", "+ 5". */
export function stepText(step: ChainStep): string {
  return `${step.op} ${step.n}`;
}

/** The equation of an arrow chain, e.g. "3x + 5 = 20", "(x − 2) ÷ 4 = 3". */
export function chainEquation(steps: [ChainStep, ChainStep], brackets: boolean, result: number, x: string): string {
  const [first, second] = steps;
  let left: string;
  if (!brackets) {
    const start = first.op === '×' ? `${first.n}${x}` : `${x} ÷ ${first.n}`;
    left = `${start} ${second.op} ${second.n}`;
  } else {
    const inner = `${x} ${first.op} ${first.n}`;
    left = second.op === '×' ? `${second.n}(${inner})` : `(${inner}) ÷ ${second.n}`;
  }
  return `${left} = ${result}`;
}
