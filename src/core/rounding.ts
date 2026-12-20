/** Small tolerance to absorb floating-point noise (e.g. 0.1 + 0.2). */
export const EPSILON = 1e-9;

/** Round half away from zero to the given number of decimals. */
export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  const shifted = value * factor;
  const rounded = Math.sign(shifted) * Math.round(Math.abs(shifted) + EPSILON);
  return rounded / factor;
}

/** True if the value already has at most `decimals` decimals (no rounding needed). */
export function isExactAt(value: number, decimals: number): boolean {
  const shifted = value * 10 ** decimals;
  return Math.abs(shifted - Math.round(shifted)) < 1e-6;
}

/**
 * Distance (in units of the first dropped decimal) from the nearest rounding
 * boundary. 0 means exactly on a ...5 boundary, 0.5 means as far as possible.
 * Used to reject answers like 7.0500 or 7.0499 where rounding is ambiguous
 * or depends on calculator display.
 */
export function distanceToRoundingBoundary(value: number, decimals: number): number {
  const shifted = Math.abs(value) * 10 ** decimals;
  const frac = shifted - Math.floor(shifted);
  return Math.abs(frac - 0.5);
}

/** Compare two numbers for equality within a margin (plus float tolerance). */
export function nearlyEqual(a: number, b: number, margin = 0): boolean {
  return Math.abs(a - b) <= margin + EPSILON;
}
