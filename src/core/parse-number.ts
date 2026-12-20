/**
 * Read a numeric answer typed by a student.
 *
 * Accepted: comma or point as decimal separator, surrounding spaces,
 * a unit after the number ("6,5 cm", "6.5cm") and an optional label in front
 * ("PR = 6,5"). Returns null when no single number can be read.
 */
export function parseNumber(input: string): number | null {
  let text = input.trim();

  // Optional label like "PR =" or "x=" in front of the number.
  text = text.replace(/^[a-z]{1,3}\s*=\s*/i, '');

  // Optional unit after the number (letters, possibly with ² or ³).
  text = text.replace(/\s*[a-z]+[²³]?\.?$/i, '');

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
