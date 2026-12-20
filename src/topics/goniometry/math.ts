/** Sine, cosine and tangent in degrees and radians, like a calculator. */
import type { Ratio } from './types';

const DEG = Math.PI / 180;
const FN: Record<Ratio, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
const INV: Record<Ratio, (x: number) => number> = { sin: Math.asin, cos: Math.acos, tan: Math.atan };

/** sin/cos/tan of an angle in degrees. */
export const ratioDeg = (r: Ratio, degrees: number) => FN[r](degrees * DEG);
/** sin/cos/tan with the calculator in radians. */
export const ratioRad = (r: Ratio, x: number) => FN[r](x);
/** sin⁻¹/cos⁻¹/tan⁻¹ in degrees (NaN when the calculator gives an error). */
export const inverseDeg = (r: Ratio, q: number) => INV[r](q) / DEG;
/** sin⁻¹/cos⁻¹/tan⁻¹ with the calculator in radians. */
export const inverseRad = (r: Ratio, q: number) => INV[r](q);
