/**
 * What a student typed stays the way it was typed (decision of the teacher):
 * 5,5 does not become 5½, and −3/5x does not become −0,6x. Only the spaces and
 * the minus sign are tidied, and a fraction gets its numerator on top.
 */
import { roundTo } from '../../core/rounding';
import { JOIN, SLASH } from '../shared/math-text';
import { withoutFractions } from './fractions';
import { num, type NumberStyle } from './math';

/** "-3/5 x+2,8" becomes "−3⁄5x + 2,8" (shown with 3 above 5). */
export function tidy(typed: string): string {
  return typed
    .trim()
    .toLowerCase()
    .replace(/[-–]/g, '−')
    .replace(/\*/g, '×')
    .replace(/(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)/g, (_m, whole: string | undefined, top: string, bottom: string) => `${whole ? whole + JOIN : ''}${top}${SLASH}${bottom}`)
    .replace(/\s+/g, '')
    .replace(/(?<=[^+−×÷=])([+−])/g, ' $1 ');
}

/** One number, without a label, a plus sign or a unit: "x = +5,5 cm" becomes "5,5". */
export function tidyNumber(typed: string): string {
  return tidy(typed.trim().replace(/^[a-z]?\s*[=≈]\s*/i, '').replace(/^\+\s*/, '').replace(/\s*[a-z]+[²³]?\.?$/i, ''));
}

/** The right side of a formula: "y = 2x+3" becomes "2x + 3". */
export function tidyFormula(typed: string): string {
  return tidy(typed.replace(/^\s*[a-z]\s*=/i, ''));
}

/** Decimals and fractions in a tidied text. */
const BROKEN = new RegExp(`(?:\\d+${JOIN})?\\d+${SLASH}\\d+|\\d*[½¼¾⅓⅔]|\\d*[.,]\\d+`, 'g');

export interface Notation {
  /** Write a number the way the student wrote it before; otherwise in the style of the exercise. */
  style: NumberStyle;
  /** Remember how the numbers in this (tidied) text are written. */
  remember(text: string): void;
}

export function createNotation(base: NumberStyle = num): Notation {
  const written = new Map<number, string>();
  const key = (n: number) => roundTo(Math.abs(n), 6);
  return {
    style(n) {
      const own = written.get(key(n));
      return own === undefined ? base(n) : `${n < 0 ? '−' : ''}${own}`;
    },
    remember(text) {
      for (const [token] of text.matchAll(BROKEN)) {
        const value = Number(withoutFractions(token.replaceAll(JOIN, ' ').replaceAll(SLASH, '/')).replace(',', '.'));
        // Whole numbers stay whole: 6/3 is not repeated in the next lines.
        if (Number.isFinite(value) && !Number.isInteger(value)) written.set(key(value), token);
      }
    },
  };
}
