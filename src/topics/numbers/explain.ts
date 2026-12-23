/**
 * Explanation mode of "Rekenen met getallen", one renderer per kind of exercise:
 * - tussenstapjes (photo of the teacher): tap the operation that comes first,
 *   a brace appears below it, fill in the outcome; the rest is copied;
 * - rounding: tap the digit that decides, then fill in only the last decimal;
 * - part of an amount: ÷ denominator, × numerator;
 * - decimals and percentages: with 10, 100 or 1000 below the line, then simplify;
 * - calculating with fractions: see explain-fractions.
 * Texts: texts.numbers.explain.
 */
import type { Texts } from '../../i18n/nl';
import { el, markWrong } from '../shared/explain-dom';
import { SLASH } from '../shared/math-text';
import { explainFractions } from './explain-fractions';
import { numbersFrame, type NumbersFrame } from './explain-frame';
import { decimalText, gcd, mixed, toNumber } from './rational';
import { expressionText, operations, orderMistake, settle, tokens, valueOf, writeDecimal, type Expr, type Operation, type Token } from './expression';
import { roundedText, roundNumber } from './text';
import type { CompleteProblem, NumProblem, PartProblem, PercentProblem, RoundProblem, StepsProblem, ToDecimalProblem, ToFractionProblem } from './types';

export function renderNumbersExplanation(
  p: NumProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: (buttonText: string) => HTMLButtonElement,
): void {
  const frame = numbersFrame(p, texts, container, intro, onDone);
  switch (p.kind) {
    case 'steps':
      return explainSteps(p, frame);
    case 'fractions':
      return explainFractions(p, frame);
    case 'round':
      return explainRound(p, frame);
    case 'part':
      return explainPart(p, frame);
    case 'toDecimal':
      return explainToDecimal(p, frame);
    case 'complete':
      return explainComplete(p, frame);
    case 'toFraction':
      return explainToFraction(p, frame);
    case 'percent':
      return explainPercent(p, frame);
  }
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** The brace below an operation, as wide as the columns it stands in. */
function brace(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 12');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'brace');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M1 1Q1 6 9 6H42Q50 6 50 11Q50 6 58 6H91Q99 6 99 1');
  svg.append(path);
  return svg;
}

// --- Tussenstapjes ----------------------------------------------------------------

function explainSteps(p: StepsProblem, frame: NumbersFrame): void {
  const { board, tx } = frame;
  const root: Expr = structuredClone(p.expression);
  board.classList.add('steps-grid');

  // Every piece keeps its own column(s), so the rows stand neatly below each other.
  const columns = new Map<string, [number, number]>();
  const nodes = new Map<Expr, number>();
  const key = (t: Token) => {
    if (!nodes.has(t.node)) nodes.set(t.node, nodes.size);
    return `${nodes.get(t.node)} ${t.kind}`;
  };
  const first = tokens(root);
  first.forEach((t, i) => columns.set(key(t), [i + 2, i + 3]));
  const equalsColumn = first.length + 2;
  let row = -1;

  const cell = (from: number, to: number, content: string | Node, className = '') => {
    const node = el('span', className);
    node.append(content);
    node.style.gridColumn = `${from} / ${to}`;
    node.style.gridRow = String(row);
    board.append(node);
    return node;
  };
  const spanOf = (list: Token[]): [number, number] => [
    Math.min(...list.map((t) => columns.get(key(t))![0])),
    Math.max(...list.map((t) => columns.get(key(t))![1])),
  ];
  /** Write a row; `skip` is left out (the operation being calculated). */
  const writeRow = (skip: Token[] = [], onTap?: (node: Operation) => void) => {
    const cells: HTMLElement[] = [];
    cells.push(cell(1, 2, String((row + 1) / 2), 'steps-nr'));
    const skipped = new Set(skip.map(key));
    const list = tokens(root);
    for (const [i, t] of list.entries()) {
      if (skipped.has(key(t))) continue;
      const [from, to] = columns.get(key(t))!;
      if (onTap && (t.kind === 'op' || t.kind === 'pow')) {
        const button = el('button', `tap ${t.kind}`, t.text);
        button.type = 'button';
        button.setAttribute('aria-label', tx.tapLabel(expressionText(t.node)));
        button.addEventListener('click', () => onTap(t.node));
        cells.push(cell(from, to, button, t.kind));
      } else cells.push(cell(from, to, t.text, list[i + 1]?.kind === 'pow' ? `${t.kind} base` : t.kind));
    }
    cells.push(cell(equalsColumn, equalsColumn + 1, '=', 'op'));
    return cells;
  };

  let step = 0;
  const total = operations(root).length * 2 - 1;
  nextOperation();

  function nextOperation(): void {
    row += 2;
    const left = operations(root);
    if (left.length === 1) {
      calculateLast(left[0]);
      return;
    }
    frame.setStep(++step, tx.tapFirst, total);
    const cells = writeRow([], (node) => {
      const mistake = orderMistake(root, node);
      if (mistake) {
        frame.tip(tx.orderTips[mistake]);
        return;
      }
      cells.forEach((c) => c.remove());
      writeRow();
      calculate(node);
    });
    cells.find((c) => c.querySelector('button'))?.querySelector('button')?.focus();
  }

  /** The brace, and below it a field for the outcome; the rest is copied. */
  function calculate(node: Operation): void {
    const own = tokens(node);
    const [from, to] = spanOf(own);
    row += 1;
    cell(from, to, brace(), 'steps-brace');
    row += 1;
    frame.setStep(++step, tx.calculate(expressionText({ ...node, brackets: false } as Expr)), total);
    const input = frame.numInput(tx.outcome);
    const cells = [...writeRow(own), cell(from, to, input, 'num')];
    check(input, node, () => {
      const value = valueOf(node);
      cells.forEach((c) => c.remove());
      settle(node, value);
      columns.set(key(tokens(node)[0]), [from, to]);
      row -= 2;
      nextOperation();
    });
  }

  function calculateLast(node: Operation): void {
    frame.setStep(++step, tx.calculate(expressionText({ ...node, brackets: false } as Expr)), total);
    writeRow();
    const input = frame.numInput(tx.outcome);
    const result = cell(equalsColumn + 1, equalsColumn + 2, input, 'num result');
    check(input, node, () => {
      result.replaceChildren(writeDecimal(valueOf(node)));
      frame.finish();
    });
  }

  function check(input: HTMLInputElement, node: Operation, next: () => void): void {
    const value = toNumber(valueOf(node));
    /** Outcomes of more than one operation at once. */
    const further = operations(root).filter((o) => o !== node && operations(o).includes(node)).map((o) => toNumber(valueOf(o)));
    frame.checkForm(() => {
      const typed = frame.read(input);
      if (typed !== null && frame.isValue(input, value)) {
        next();
        return;
      }
      markWrong(input);
      if (typed !== null && further.some((v) => frame.isValue(input, v))) frame.tip(tx.oneAtATime);
      else if (node.type === 'pow') {
        const base = writeDecimal(valueOf(node.base));
        frame.tip(tx.powerHint(expressionText(node), Array(node.exponent).fill(base).join(' × ')));
      } else frame.tip(tx.calcHint(expressionText({ ...node, brackets: false } as Expr)));
    });
  }
}

// --- Afronden -----------------------------------------------------------------------

function explainRound(p: RoundProblem, frame: NumbersFrame): void {
  const { board, tx } = frame;
  const digits = [...p.digits];

  frame.setStep(1, tx.tapDigit(p.decimals), 2);
  const line = el('p', 'round-digits');
  line.append(el('span', '', `${p.whole},`));
  const buttons = digits.map((digit, i) => {
    const button = el('button', 'tap digit', digit);
    button.type = 'button';
    button.setAttribute('aria-label', tx.digitLabel(i + 1, digit));
    button.addEventListener('click', () => {
      if (i !== p.decimals) {
        frame.tip(tx.wrongDigit(p.decimals));
        return;
      }
      buttons.forEach((b, j) => b.replaceWith(el('span', j === i ? 'digit decides' : 'digit', digits[j])));
      fillIn();
    });
    line.append(button);
    return button;
  });
  board.append(line);

  function fillIn(): void {
    const answer = roundedText(p);
    const cut = `${p.whole},${p.digits.slice(0, p.decimals)}`;
    // The digits that stay the same are given; only the last decimal is filled
    // in, or a bit more when a 9 becomes 10 (2,396: 2,…).
    let same = answer.length - 1;
    if (answer.length !== cut.length) same = 0;
    else while (same > 0 && answer.slice(0, same) !== cut.slice(0, same)) same--;
    // Not only the comma or what is behind it.
    if (answer[same] === ',') same = 0;
    frame.setStep(2, tx.roundFill(p.decimals), 2);
    const input = frame.numInput(tx.numberLabel);
    if (answer.length - same < 2) input.classList.add('short');
    const row = frame.line(`${roundNumber(p)} ≈ `);
    const result = el('span', 'keep', answer.slice(0, same));
    result.append(input);
    row.append(result);
    frame.checkForm(() => {
      // The whole number typed in the field is fine too.
      const typed = input.value.trim().replace('.', ',');
      if (typed === answer.slice(same) || typed === answer) {
        result.replaceChildren(answer);
        frame.finish();
        return;
      }
      markWrong(input);
      frame.tip(tx.roundRule(p.decimals + 1, digits[p.decimals]));
    });
  }
}

// --- Deel van een hoeveelheid ----------------------------------------------------------

function explainPart(p: PartProblem, frame: NumbersFrame): void {
  const { tx } = frame;
  const share = p.amount / p.d;
  frame.setStep(1, tx.partFill, 3);
  const divisor = frame.numInput(tx.denominator);
  const factor = frame.numInput(tx.numerator);
  const row = frame.line(`${p.n}${SLASH}${p.d}`, tx.partOf(String(p.amount)), '=', String(p.amount), '÷', divisor, '×', factor);
  frame.require([[divisor, p.d], [factor, p.n]], () => tx.partHint, () => {
    row.append(el('span', '', '='));
    frame.setStep(2, tx.calculate(`${p.amount} ÷ ${p.d}`), 3);
    const between = frame.numInput(tx.outcome);
    frame.line(`${p.amount} ÷ ${p.d}`, '=', between);
    frame.require([[between, share]], () => tx.calcHint(`${p.amount} ÷ ${p.d}`), () => {
      frame.setStep(3, tx.calculate(`${share} × ${p.n}`), 3);
      const result = frame.numInput(tx.outcome);
      frame.line(`${share} × ${p.n}`, '=', result);
      frame.require([[result, share * p.n]], () => tx.calcHint(`${share} × ${p.n}`), () => {
        row.append(el('span', '', String(share * p.n)));
        frame.finish();
      });
    });
  });
}

// --- Breuken en decimale getallen ----------------------------------------------------------

function explainToDecimal(p: ToDecimalProblem, frame: NumbersFrame): void {
  const { tx } = frame;
  const bottom = 10 ** p.zeros;
  frame.setStep(1, tx.countZeros(String(bottom)), 2);
  const zeros = frame.numInput(tx.numberLabel);
  frame.line(tx.zerosLine(String(bottom)), zeros);
  frame.require([[zeros, p.zeros]], () => tx.wrongZeros(String(bottom)), () => {
    frame.setStep(2, tx.decimalPlaces(p.zeros), 2);
    const input = frame.numInput(tx.outcome);
    frame.line(`${p.n}${SLASH}${bottom}`, '=', input);
    frame.require([[input, toNumber(p.answer)]], () => tx.wrongPlaces(p.zeros), () => frame.finish());
  });
}

function explainComplete(p: CompleteProblem, frame: NumbersFrame): void {
  const { tx } = frame;
  const times = p.target / p.d;
  frame.setStep(1, tx.timesHowMuch(p.d, p.target), 2);
  const factor = frame.numInput(tx.numberLabel);
  frame.line(`${p.d} ×`, factor, `= ${p.target}`);
  frame.require([[factor, times]], () => tx.calcHint(`${p.target} ÷ ${p.d}`), () => {
    frame.setStep(2, tx.sameTimes(times), 2);
    const top = frame.numInput(tx.numerator);
    frame.line(`${p.n}${SLASH}${p.d}`, '=', frame.stacked(top, String(p.target)));
    frame.require([[top, p.n * times]], () => tx.calcHint(`${p.n} × ${times}`), () => frame.finish());
  });
}

function explainToFraction(p: ToFractionProblem, frame: NumbersFrame): void {
  const { tx } = frame;
  const { whole } = mixed(p.answer);
  const given = decimalText(toNumber(p.answer));
  const scale = 10 ** p.decimals;
  const n = Math.round((toNumber(p.answer) - whole) * scale);
  const simplify = gcd(n, scale) > 1;
  frame.setStep(1, tx.overTen(p.decimals), simplify ? 2 : 1);
  const [top, bottom] = [frame.numInput(tx.numerator), frame.numInput(tx.denominator)];
  frame.line(given, '=', whole ? String(whole) : '', frame.stacked(top, bottom));
  frame.require([[top, n], [bottom, scale]], () => tx.wrongOverTen(p.decimals, String(scale)), () =>
    frame.simplify(whole, n, scale, 2, 2, () => frame.finish()));
}

function explainPercent(p: PercentProblem, frame: NumbersFrame): void {
  const { tx } = frame;
  const hundred = `${p.percent}${SLASH}100`;
  const steps = p.as === 'decimal' || gcd(p.percent, 100) > 1 ? 2 : 1;
  frame.setStep(1, tx.percentMeans, steps);
  const [top, bottom] = [frame.numInput(tx.numerator), frame.numInput(tx.denominator)];
  frame.line(`${p.percent}%`, '=', frame.stacked(top, bottom));
  frame.require([[top, p.percent], [bottom, 100]], () => tx.wrongPercent, () => {
    if (p.as === 'fraction') {
      frame.simplify(0, p.percent, 100, 2, 2, () => frame.finish());
      return;
    }
    frame.setStep(2, tx.decimalPlaces(2), 2);
    const input = frame.numInput(tx.outcome);
    frame.line(hundred, '=', input);
    frame.require([[input, p.percent / 100]], () => tx.wrongPlaces(2), () => frame.finish());
  });
}

