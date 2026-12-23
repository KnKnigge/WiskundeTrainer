/**
 * Expressions such as 12 − 18 ÷ (2 + 4) and 20² − 2 × (1 + 4)³: writing them,
 * calculating them (also in a wrong order, for the common mistakes) and
 * finding which operation comes first.
 */
import { add, decimalText, divide, fractionText, multiply, power, subtract, type Rational } from './rational';

export type Op = '+' | '−' | '×' | '÷';
export interface Num {
  type: 'num';
  value: Rational;
}
export interface Bin {
  type: 'bin';
  op: Op;
  left: Expr;
  right: Expr;
  /** Between brackets. */
  brackets?: boolean;
}
export interface Pow {
  type: 'pow';
  base: Expr;
  exponent: number;
}
export type Expr = Num | Bin | Pow;
export type Operation = Bin | Pow;
export type WriteNumber = (value: Rational) => string;

export const num = (value: Rational): Num => ({ type: 'num', value });
export const bin = (left: Expr, op: Op, right: Expr): Bin => ({ type: 'bin', op, left, right });
export const inBrackets = (e: Bin): Bin => ({ ...e, brackets: true });
export const pow = (base: Expr, exponent: number): Pow => ({ type: 'pow', base, exponent });

/** One piece of the written expression, and the part of the expression it belongs to. */
export type Token =
  | { kind: 'num'; text: string; node: Num }
  | { kind: 'op'; text: Op; node: Bin }
  | { kind: 'open' | 'close'; text: string; node: Expr }
  | { kind: 'pow'; text: string; node: Pow };

export const writeDecimal: WriteNumber = (v) => decimalText(v.n / v.d);
export const writeFraction: WriteNumber = fractionText;
export const superscript = (n: number) => String(n).replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]);

export function tokens(e: Expr, write: WriteNumber = writeDecimal): Token[] {
  if (e.type === 'num') return [{ kind: 'num', text: write(e.value), node: e }];
  if (e.type === 'pow') {
    const base = tokens(e.base, write);
    // (¾)²: a fraction as base needs brackets.
    const wrapped: Token[] = e.base.type === 'num' && e.base.value.d !== 1 && write === writeFraction
      ? [{ kind: 'open', text: '(', node: e.base }, ...base, { kind: 'close', text: ')', node: e.base }]
      : base;
    return [...wrapped, { kind: 'pow', text: superscript(e.exponent), node: e }];
  }
  const inner: Token[] = [...tokens(e.left, write), { kind: 'op', text: e.op, node: e }, ...tokens(e.right, write)];
  return e.brackets ? [{ kind: 'open', text: '(', node: e }, ...inner, { kind: 'close', text: ')', node: e }] : inner;
}

export function expressionText(e: Expr, write: WriteNumber = writeDecimal): string {
  return tokens(e, write).map((t) => (t.kind === 'op' ? ` ${t.text} ` : t.text)).join('');
}

const APPLY: Record<Op, (a: Rational, b: Rational) => Rational> = { '+': add, '−': subtract, '×': multiply, '÷': divide };

export function valueOf(e: Expr): Rational {
  if (e.type === 'num') return e.value;
  if (e.type === 'pow') return power(valueOf(e.base), e.exponent);
  return APPLY[e.op](valueOf(e.left), valueOf(e.right));
}

export function operations(e: Expr): Operation[] {
  if (e.type === 'num') return [];
  if (e.type === 'pow') return [...operations(e.base), e];
  return [...operations(e.left), e, ...operations(e.right)];
}

/** A wrong way of calculating, for the common mistakes. */
export interface WrongWay {
  /** From left to right, × and ÷ not before + and −. */
  leftToRight?: boolean;
  /** As if there are no brackets. */
  ignoreBrackets?: boolean;
  /** × before ÷, instead of from left to right. */
  timesFirst?: boolean;
  /** 5³ as 5 × 3. */
  powerAsTimes?: boolean;
}

/** The outcome when calculated in a wrong way; null when it cannot be calculated (÷ 0). */
export function wrongValue(e: Expr, way: WrongWay): number | null {
  let list = tokens(e);
  if (way.ignoreBrackets) list = list.filter((t) => t.kind !== 'open' && t.kind !== 'close');
  let at = 0;
  const strength = (op: Op) => (way.leftToRight ? 1 : op === '+' || op === '−' ? 1 : op === '×' && way.timesFirst ? 3 : 2);
  const atom = (): number => {
    const token = list[at++];
    let value: number;
    if (token.kind === 'open') {
      value = level(1);
      at++;
    } else value = (token.node as Num).value.n / (token.node as Num).value.d;
    for (let next = list[at]; next?.kind === 'pow'; next = list[++at]) {
      value = way.powerAsTimes ? value * next.node.exponent : value ** next.node.exponent;
    }
    return value;
  };
  const level = (minimum: number): number => {
    let value = atom();
    for (let next = list[at]; next?.kind === 'op' && strength(next.text) >= minimum; next = list[at]) {
      at++;
      const right = level(strength(next.text) + 1);
      value = next.text === '+' ? value + right : next.text === '−' ? value - right : next.text === '×' ? value * right : value / right;
    }
    return value;
  };
  const result = level(1);
  return Number.isFinite(result) ? result : null;
}

// --- Which operation comes first --------------------------------------------

export type OrderMistake = 'brackets' | 'powers' | 'timesFirst' | 'leftToRight';

const rank = (o: Operation) => (o.type === 'pow' ? 3 : o.op === '×' || o.op === '÷' ? 2 : 1);
const isReady = (o: Operation) => (o.type === 'pow' ? o.base.type === 'num' : o.left.type === 'num' && o.right.type === 'num');

/** Every operation with the brackets it stands in (null: none). */
function groups(e: Expr, group: Bin | null = null): { node: Operation; group: Bin | null }[] {
  if (e.type === 'num') return [];
  if (e.type === 'pow') return [...groups(e.base, group), { node: e, group }];
  const own = e.brackets ? e : group;
  return [...groups(e.left, own), { node: e, group: own }, ...groups(e.right, own)];
}

/**
 * Fixed order (decision of the teacher): brackets, powers, × and ÷ from left to
 * right, + and − from left to right. Null: this operation may be done now.
 */
export function orderMistake(root: Expr, node: Operation): OrderMistake | null {
  const all = groups(root);
  const own = all.find((g) => g.node === node)!;
  if (own.group === null && all.some((g) => g.group !== null)) return 'brackets';
  const highest = Math.max(...all.filter((g) => g.group === own.group).map((g) => rank(g.node)));
  if (rank(node) < highest) return highest === 3 ? 'powers' : 'timesFirst';
  return isReady(node) ? null : 'leftToRight';
}

/** Replace an operation by its outcome, in the expression itself. */
export function settle(node: Operation, value: Rational): void {
  const target = node as unknown as Record<string, unknown>;
  for (const key of Object.keys(target)) delete target[key];
  Object.assign(target, num(value));
}
