/**
 * Explanation of calculating with fractions (methods chosen by the teacher):
 * - + and −: same denominator (any that fits), then wholes and fractions apart;
 *   when there is too little to subtract from, one whole is exchanged;
 * - ×: wholes into the fraction, numerator × numerator and denominator ×
 *   denominator, simplify afterwards, take out the wholes.
 * With more operations the student first taps the one that comes first.
 */
import { el, markWrong } from '../shared/explain-dom';
import type { NumbersFrame } from './explain-frame';
import { expressionText, operations, orderMistake, settle, tokens, valueOf, writeFraction, type Expr, type Operation } from './expression';
import { fractionText, gcd, lcm, mixed, mixedText, ratio, type Rational } from './rational';
import type { FractionProblem } from './types';

export function explainFractions(p: FractionProblem, frame: NumbersFrame): void {
  const { tx } = frame;
  const root: Expr = structuredClone(p.expression);
  const several = operations(root).length > 1;
  let step = 0;
  const setStep = (question: string) => frame.setStep(++step, question);
  nextOperation();

  function nextOperation(): void {
    const left = operations(root);
    if (left.length === 0) {
      frame.finish();
      return;
    }
    if (left.length === 1) {
      // × starts with this line itself.
      if (several && left[0].type === 'bin' && left[0].op !== '×') frame.line(expressionText(root, writeFraction), '=').classList.add('new');
      calculate(left[0]);
      return;
    }
    setStep(tx.tapFirst);
    const row = frame.line();
    row.classList.add('new', 'tap-line');
    for (const t of tokens(root, writeFraction)) {
      if (t.kind !== 'op' && t.kind !== 'pow') {
        row.append(el('span', t.kind, t.text));
        continue;
      }
      const node = t.node;
      const button = el('button', `tap ${t.kind}`, t.text);
      button.type = 'button';
      button.setAttribute('aria-label', tx.tapLabel(expressionText(node, writeFraction)));
      button.addEventListener('click', () => {
        const mistake = orderMistake(root, node);
        if (mistake) {
          frame.tip(tx.orderTips[mistake]);
          return;
        }
        // The chosen operation in colour, the rest as plain text.
        const own = new Set(tokens(node, writeFraction).map((o) => o.node));
        row.replaceChildren(...tokens(root, writeFraction).map((o) => el('span', `${o.kind}${own.has(o.node) ? ' chosen' : ''}`, o.text)), el('span', '', '='));
        row.classList.remove('tap-line');
        calculate(node);
      });
      row.append(button);
    }
    row.querySelector('button')?.focus();
  }

  function calculate(node: Operation): void {
    const done = (value: Rational) => {
      settle(node, value);
      nextOperation();
    };
    if (node.type === 'pow') {
      const base = valueOf(node.base);
      frame.line(expressionText(node, writeFraction), '=', Array(node.exponent).fill(fractionText(base)).join(' × '));
      times(base, base, done);
      return;
    }
    const [a, b] = [valueOf(node.left), valueOf(node.right)];
    if (node.op === '×') times(a, b, done);
    else plusMinus(a, node.op === '+' ? 1 : -1, b, done);
  }

  // --- + and − ---------------------------------------------------------------------
  function plusMinus(first: Rational, sign: 1 | -1, second: Rational, done: (value: Rational) => void): void {
    const [a, b] = [mixed(first), mixed(second)];
    const op = sign === 1 ? '+' : '−';
    if (a.d === b.d) {
      total(a.whole, a.n, a.d);
      return;
    }
    const smallest = lcm(a.d, b.d);
    setStep(tx.commonDenominator(a.d, b.d));
    const input = frame.numInput(tx.denominator);
    frame.line(tx.newDenominator, input);
    frame.checkForm(() => {
      const d = frame.read(input);
      if (d === null || !(d > 0) || d % smallest !== 0 || d > 10000) {
        markWrong(input);
        frame.tip(tx.wrongDenominator(a.d, b.d));
        return;
      }
      input.replaceWith(String(d));
      numerators(d);
    });

    function numerators(d: number): void {
      setStep(tx.newNumerators);
      const [n1, n2] = [(a.n * d) / a.d, (b.n * d) / b.d];
      const [i1, i2] = [frame.numInput(tx.numerator), frame.numInput(tx.numerator)];
      frame.line(`${fractionText(first)} ${op} ${fractionText(second)}`, '=', a.whole ? String(a.whole) : '', frame.stacked(i1, String(d)), op, b.whole ? String(b.whole) : '', frame.stacked(i2, String(d)));
      frame.require(
        [[i1, n1], [i2, n2]],
        (wrong) => (wrong === i1 ? tx.wrongNumerator(a.d, d, a.n) : tx.wrongNumerator(b.d, d, b.n)),
        () => (sign === -1 && n1 < n2 ? exchange(n1, n2, d) : total(a.whole, n1, d)),
      );
    }

    /** 7 4/22 − 11/22: 7 4/22 is 6 26/22. */
    function exchange(n1: number, n2: number, d: number): void {
      setStep(tx.exchange(mixedText(0, n1, d), mixedText(0, n2, d)));
      const [whole, top] = [frame.numInput(tx.wholes), frame.numInput(tx.numerator)];
      frame.line(mixedText(a.whole, n1, d), '=', whole, frame.stacked(top, String(d)));
      frame.require([[whole, a.whole - 1], [top, n1 + d]], () => tx.wrongExchange(d), () => total(a.whole - 1, n1 + d, d));
    }

    function total(whole1: number, n1: number, d: number): void {
      const n2 = (b.n * d) / b.d;
      const [whole, n] = [whole1 + sign * b.whole, n1 + sign * n2];
      setStep(a.whole || b.whole ? (sign === 1 ? tx.addApart : tx.subtractApart) : sign === 1 ? tx.addTops : tx.subtractTops);
      const wholeInput = frame.numInput(tx.wholes);
      const [top, bottom] = [frame.numInput(tx.numerator), frame.numInput(tx.denominator)];
      frame.line(`${mixedText(whole1, n1, d)} ${op} ${mixedText(b.whole, n2, d)}`, '=', whole > 0 ? wholeInput : '', frame.stacked(top, bottom));
      frame.require(
        [...(whole > 0 ? [[wholeInput, whole] as [HTMLInputElement, number]] : []), [top, n], [bottom, d]],
        (wrong) => (wrong === bottom ? tx.sameDenominator : wrong === top ? tx.calcHint(`${n1} ${op} ${n2}`) : tx.calcHint(`${whole1} ${op} ${b.whole}`)),
        () => finishFraction(whole, n, d, done),
      );
    }
  }

  // --- × --------------------------------------------------------------------------------
  function times(a: Rational, b: Rational, done: (value: Rational) => void): void {
    const isMixed = (v: Rational) => v.d !== 1 && v.n > v.d;
    const written = `${fractionText(a)} × ${fractionText(b)}`;
    if (!isMixed(a) && !isMixed(b)) {
      if (a.d === 1 || b.d === 1) frame.line(written, '=', `${mixedText(0, a.n, a.d)} × ${mixedText(0, b.n, b.d)}`);
      multiply();
      return;
    }
    setStep(tx.wholesIn);
    const fields: [HTMLInputElement, number][] = [];
    const factor = (v: Rational) => {
      if (!isMixed(v)) return el('span', '', mixedText(0, v.n, v.d));
      const [top, bottom] = [frame.numInput(tx.numerator), frame.numInput(tx.denominator)];
      fields.push([top, v.n], [bottom, v.d]);
      return frame.stacked(top, bottom);
    };
    frame.line(written, '=', factor(a), '×', factor(b));
    frame.require(
      fields,
      (wrong) => {
        const v = isMixed(a) && fields.slice(0, 2).some(([input]) => input === wrong) ? a : b;
        const { whole, n, d } = mixed(v);
        return tx.wrongWholesIn(fractionText(v), whole, n, d);
      },
      multiply,
    );

    function multiply(): void {
      setStep(tx.multiply);
      const [top, bottom] = [frame.numInput(tx.numerator), frame.numInput(tx.denominator)];
      frame.line(`${mixedText(0, a.n, a.d)} × ${mixedText(0, b.n, b.d)}`, '=', frame.stacked(top, bottom));
      frame.require(
        [[top, a.n * b.n], [bottom, a.d * b.d]],
        (wrong) => tx.calcHint(wrong === top ? `${a.n} × ${b.n}` : `${a.d} × ${b.d}`),
        () => finishFraction(0, a.n * b.n, a.d * b.d, done),
      );
    }
  }

  // --- Simplify and take out the wholes ----------------------------------------------------
  function finishFraction(whole: number, n: number, d: number, done: (value: Rational) => void): void {
    const value = ratio(whole * d + n, d);
    const simplest = gcd(n, d) === 1;
    frame.simplify(whole, n, d, step + 1, undefined, (n, d) => {
      if (!simplest) step++;
      if (n < d) {
        done(value);
        return;
      }
      const result = mixed(value);
      setStep(tx.wholesOut);
      const [wholeInput, top] = [frame.numInput(tx.wholes), frame.numInput(tx.numerator)];
      frame.line(mixedText(whole, n, d), '=', wholeInput, frame.stacked(top, String(d)));
      frame.require([[wholeInput, result.whole], [top, result.n]], () => tx.wrongWholesOut(n, d), () => done(value));
    });
  }
}
