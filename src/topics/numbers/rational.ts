/** Exact arithmetic with fractions, so nothing is lost in decimals. */
import { JOIN, SLASH } from '../shared/math-text';

/** A number as a simplified fraction; whole numbers have d = 1. */
export interface Rational {
  n: number;
  d: number;
}

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}
export const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

export function ratio(n: number, d = 1): Rational {
  const g = gcd(n, d) * Math.sign(d);
  return { n: n / g || 0, d: d / g };
}
/** From a decimal number with at most 6 decimals. */
export const fromDecimal = (value: number) => ratio(Math.round(value * 1e6), 1e6);

export const add = (a: Rational, b: Rational) => ratio(a.n * b.d + b.n * a.d, a.d * b.d);
export const subtract = (a: Rational, b: Rational) => ratio(a.n * b.d - b.n * a.d, a.d * b.d);
export const multiply = (a: Rational, b: Rational) => ratio(a.n * b.n, a.d * b.d);
export const divide = (a: Rational, b: Rational) => ratio(a.n * b.d, a.d * b.n);
export const power = (a: Rational, exponent: number) => ratio(a.n ** exponent, a.d ** exponent);
export const toNumber = (a: Rational) => a.n / a.d;
export const same = (a: Rational, b: Rational) => a.n === b.n && a.d === b.d;

/** Wholes and the rest: 15/14 is 1 and 1/14. */
export function mixed(a: Rational): { whole: number; n: number; d: number } {
  const whole = Math.floor(a.n / a.d);
  return { whole, n: a.n - whole * a.d, d: a.d };
}

/** "2 7/20" as text that is shown with the numerator on top; no part that is 0. */
export function mixedText(whole: number, n: number | string, d: number | string): string {
  return `${whole ? whole + JOIN : ''}${n}${SLASH}${d}`;
}

export function fractionText(a: Rational): string {
  const { whole, n, d } = mixed(a);
  return n === 0 ? String(whole) : mixedText(whole, n, d);
}

/** With a decimal comma and a real minus sign. */
export function decimalText(value: number): string {
  return String(Math.round(value * 1e6) / 1e6).replace('-', '−').replace('.', ',');
}
