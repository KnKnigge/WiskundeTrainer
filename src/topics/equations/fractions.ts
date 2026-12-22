/** Simple fractions: reading what a student types, and writing ½, ¼ and ¾. */
import { num } from './math';

const GLYPHS: Record<string, number> = { '½': 1 / 2, '¼': 1 / 4, '¾': 3 / 4, '⅓': 1 / 3, '⅔': 2 / 3 };

/**
 * Replace every typed fraction by its decimal value, so the usual reading of
 * numbers works: "3/2", "1 1/2", "1½" and "½x" become 1.5, 1.5, 1.5 and 0.5x.
 */
export function withoutFractions(text: string): string {
  return text
    .replace(/(\d*)\s*([½¼¾⅓⅔])/g, (_m, whole: string, glyph: string) => String(Number(whole || 0) + GLYPHS[glyph]))
    .replace(/(?<![\d.,])(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)(?![\d.,])/g, (match, whole: string | undefined, top: string, bottom: string) =>
      Number(bottom) === 0 ? match : String(Number(whole ?? 0) + Number(top) / Number(bottom)),
    );
}

/** A number with a fraction where that is simple: 1½, −¾, 4; otherwise like num: 0,6. */
export function fractionNum(n: number): string {
  const size = Math.abs(n);
  const whole = Math.floor(size);
  const glyph = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[size - whole];
  return glyph ? `${n < 0 ? '−' : ''}${whole || ''}${glyph}` : num(n);
}

/**
 * Read a formula in one letter: "2x + 2", "18 − x", "½x + 3", "y = 0,6x − 3,4".
 * Null when it is not of the form a·x + b.
 */
export function readLinear(input: string, letter: string): { coef: number; constant: number } | null {
  const text = withoutFractions(input.toLowerCase())
    .replace(/^\s*[a-z]\s*=/, '')
    .replace(/[−–]/g, '-')
    .replace(/[\s*×·]/g, '')
    .replace(/,/g, '.');
  if (!text) return null;
  let coef = 0;
  let constant = 0;
  let rest = text;
  while (rest) {
    const match = rest.match(/^([+-]?)(\d+(?:\.\d+)?|\.\d+)?([a-z]?)/)!;
    const [whole, sign, digits, name] = match;
    if ((!digits && !name) || (name && name !== letter)) return null;
    // Every term after the first one needs a + or −.
    if (rest !== text && !sign) return null;
    const value = (sign === '-' ? -1 : 1) * (digits ? Number(digits) : 1);
    if (name) coef += value;
    else constant += value;
    rest = rest.slice(whole.length);
  }
  return { coef, constant };
}
