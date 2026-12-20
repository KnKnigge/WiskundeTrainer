import { nearlyEqual, roundTo } from '../../core/rounding';
import { inverseDeg, inverseRad, ratioDeg, ratioRad } from './math';
import { RATIO_PARTS, type GonioMistake, type GonioMistakeCode, type GonioProblem, type Ratio, type RatioSet, type SideRole, type Target } from './types';

const RATIOS: Ratio[] = ['sin', 'cos', 'tan'];

export interface MistakeInput {
  target: Target;
  ratio: Ratio;
  ratioSet: RatioSet;
  /** Exact angle in degrees. */
  angle: number;
  lengths: Record<SideRole, number>;
  /** Asked side (side question). */
  asked: SideRole | null;
  exactAnswer: number;
  answer: number;
}

/**
 * The answers that belong to the common mistakes, in order of priority (the
 * first match decides the tip). Values are exact; impossible calculations
 * (calculator error) are left out.
 */
export function computeMistakes(p: MistakeInput): GonioMistake[] {
  const raw: [GonioMistakeCode, number][] = [];
  const [top, bottom] = RATIO_PARTS[p.ratio];

  // Rounding: rounded to a whole number / cut off instead of rounded.
  if (p.target === 'side') {
    raw.push(['GON_ROUNDING', roundTo(p.exactAnswer, 0)]);
    raw.push(['GON_ROUNDING', Math.trunc(p.exactAnswer * 10 + 1e-9) / 10]);
  } else {
    raw.push(['GON_ROUNDING', Math.trunc(p.exactAnswer + 1e-9)]);
  }

  if (p.target === 'side') {
    const unknownOnTop = p.asked === top;
    const known = p.lengths[unknownOnTop ? bottom : top];
    // The asked side is r × known (on top) or known : r (below the line).
    const solve = (r: number) => (unknownOnTop ? r * known : known / r);
    const r = ratioDeg(p.ratio, p.angle);
    raw.push(['GON_INVERSE_SWAP', solve(inverseDeg(p.ratio, p.angle))]);
    raw.push(['GON_FLIPPED_DIVISION', r / known]);
    raw.push(['GON_TIMES_DIVIDE', unknownOnTop ? known / r : r * known]);
    if (p.ratioSet === 'all') {
      for (const other of RATIOS) if (other !== p.ratio) raw.push(['GON_WRONG_RATIO', solve(ratioDeg(other, p.angle))]);
    }
    raw.push(['GON_RADIANS', solve(ratioRad(p.ratio, p.angle))]);
  } else {
    const q = p.lengths[top] / p.lengths[bottom];
    const complement = 90 - p.exactAnswer;
    raw.push(['GON_INVERSE_SWAP', ratioDeg(p.ratio, q)]);
    // O and A swapped (also: the division the wrong way round with tan,
    // or cos⁻¹ instead of sin⁻¹): 90° minus the angle.
    raw.push(['GON_SWAPPED_OA', complement]);
    if (p.ratioSet === 'all') {
      for (const other of RATIOS) {
        const value = inverseDeg(other, q);
        if (other !== p.ratio && !nearlyEqual(value, complement, 1e-6)) raw.push(['GON_WRONG_RATIO', value]);
      }
    }
    raw.push(['GON_RADIANS', inverseRad(p.ratio, q)]);
  }

  const result: GonioMistake[] = [];
  const decimals = p.target === 'side' ? 1 : 0;
  for (const [code, value] of raw) {
    if (!Number.isFinite(value)) continue;
    if (code === 'GON_ROUNDING' && nearlyEqual(roundTo(value, decimals), p.answer)) continue;
    if (result.some((m) => m.code === code && nearlyEqual(m.value, value, 1e-9))) continue;
    result.push({ code, value });
  }
  return result;
}

/** Value cut off (not rounded) to d decimals, like reading a calculator. */
function cutTo(value: number, d: number): number {
  return Math.trunc(value * 10 ** d + Math.sign(value) * 1e-9) / 10 ** d;
}

/**
 * True when the mistakes can be told apart: none gives the correct answer,
 * and different mistakes give different answers (to 2 decimals, rounded or
 * cut off, the way a student may copy them).
 */
export function mistakesDistinct(mistakes: GonioMistake[], answer: number, decimals: number): boolean {
  const forms = (v: number) => [roundTo(v, 2), cutTo(v, 2)];
  for (let i = 0; i < mistakes.length; i++) {
    const own = [mistakes[i].value, ...forms(mistakes[i].value)];
    if (own.some((v) => nearlyEqual(roundTo(v, decimals), answer))) return false;
    for (let j = i + 1; j < mistakes.length; j++) {
      if (mistakes[i].code === mistakes[j].code) continue;
      const a = forms(mistakes[i].value);
      const b = forms(mistakes[j].value);
      if (a.some((x) => b.some((y) => nearlyEqual(x, y)))) return false;
    }
  }
  return true;
}

/**
 * Which common mistake (if any) explains the student's answer? A mistake
 * value matches when it equals the student's answer after rounding (or
 * cutting off) to as many decimals as the student typed.
 */
export function diagnose(problem: GonioProblem, value: number, typedDecimals: number): GonioMistakeCode | null {
  // More decimals than asked, but correct after rounding (e.g. 36,9° for 37°).
  if (nearlyEqual(roundTo(value, problem.decimals), problem.answer)) return 'GON_ROUNDING';
  const d = Math.min(typedDecimals, 6);
  const match = problem.mistakes.find((m) => nearlyEqual(roundTo(m.value, d), value) || nearlyEqual(cutTo(m.value, d), value));
  return match ? match.code : null;
}
