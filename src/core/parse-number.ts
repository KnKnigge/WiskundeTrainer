/**
 * Read a numeric answer typed by a student.
 *
 * Accepted: comma or point as decimal separator, surrounding spaces,
 * a unit after the number ("6,5 cm", "6.5cm", "37°", "37 graden") and an
 * optional label or plus sign in front ("PR = 6,5", "∠A = 37", "= 5", "+5"). Returns null when no
 * single number can be read.
 */
export function parseNumber(input: string): number | null {
  // A typed minus sign may be the real "−" (U+2212) or a dash.
  let text = input.trim().replace(/[−–]/g, '-');

  // Optional label like "PR =", "x ≈", "∠A =" or only "=" in front of the number.
  text = text.replace(/^(∠?\s*[a-z]{1,3})?\s*[=≈]\s*/i, '').replace(/^\+\s*(?=[\d.,])/, '');

  // Optional unit after the number (letters, possibly with ² or ³, or °).
  text = text.replace(/\s*(°|[a-z]+[²³]?\.?)$/i, '');

  text = text.replace(/\s+/g, '');
  if (!/^-?\d+([.,]\d+)?$/.test(text) && !/^-?[.,]\d+$/.test(text)) return null;

  const value = Number(text.replace(',', '.'));
  return Number.isFinite(value) ? value : null;
}

/** Format a number the Dutch way: comma as decimal separator. */
export function formatNumber(value: number, maxDecimals = 1): string {
  const factor = 10 ** maxDecimals;
  const rounded = Math.round(value * factor) / factor;
  return String(rounded).replace('.', ',');
}

/** Number of decimals the student typed ("6,48 cm" -> 2, "37" -> 0). */
export function countDecimals(input: string): number {
  const match = input.match(/\d[.,](\d+)/);
  return match ? match[1].length : 0;
}
