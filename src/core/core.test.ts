import { describe, expect, it } from 'vitest';
import { createRng } from './random';
import { distanceToRoundingBoundary, isExactAt, roundTo } from './rounding';
import { countDecimals, formatNumber, parseNumber } from './parse-number';

describe('createRng', () => {
  it('is reproducible for the same seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    for (let i = 0; i < 100; i++) expect(a.next()).toBe(b.next());
  });

  it('int() stays within bounds', () => {
    const rng = createRng(1);
    for (let i = 0; i < 1000; i++) {
      const n = rng.int(3, 7);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(7);
    }
  });
});

describe('rounding', () => {
  it('rounds half up', () => {
    expect(roundTo(6.45, 1)).toBe(6.5);
    expect(roundTo(6.449, 1)).toBe(6.4);
    expect(roundTo(Math.sqrt(42), 1)).toBe(6.5);
  });

  it('detects exact values', () => {
    expect(isExactAt(6.5, 1)).toBe(true);
    expect(isExactAt(0.1 + 0.2, 1)).toBe(true);
    expect(isExactAt(6.48, 1)).toBe(false);
  });

  it('measures distance to a rounding boundary', () => {
    expect(distanceToRoundingBoundary(7.05, 1)).toBeCloseTo(0);
    expect(distanceToRoundingBoundary(7.0, 1)).toBeCloseTo(0.5);
  });
});

describe('parseNumber', () => {
  it.each([
    ['6,5', 6.5],
    ['6.5', 6.5],
    [' 6,5 ', 6.5],
    ['6,5 cm', 6.5],
    ['6.5cm', 6.5],
    ['PR = 6,5', 6.5],
    ['10', 10],
    ['1 0', 10],
    ['37°', 37],
    ['37 °', 37],
    ['37 graden', 37],
    ['∠A = 37', 37],
    ['∠A=37°', 37],
    ['= 5', 5],
    ['≈ 6,5', 6.5],
    ['x ≈ −3,6', -3.6],
    ['+5', 5],
    ['x = +5', 5],
  ])('reads %j as %d', (input, expected) => {
    expect(parseNumber(input)).toBe(expected);
  });

  it.each(['', 'abc', '6,5,1', '6..5', '=', '+', '3 + 5', '5 - 3'])('rejects %j', (input) => {
    expect(parseNumber(input)).toBeNull();
  });
});

describe('countDecimals', () => {
  it.each([['6,48 cm', 2], ['37', 0], ['6.5', 1], ['∠A = 36,87°', 2]])('%j has %d decimals', (input, n) => {
    expect(countDecimals(input)).toBe(n);
  });
});

describe('formatNumber', () => {
  it('uses a decimal comma', () => {
    expect(formatNumber(6.5)).toBe('6,5');
    expect(formatNumber(10)).toBe('10');
  });
});
