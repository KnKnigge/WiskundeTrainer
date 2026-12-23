/**
 * Explanation mode of the balance method, written like the book (photos of
 * the teacher): the equation, under it the same action on the left and the
 * right (input fields with an arrow down), and the new equation.
 * 1. "Hoe krijg je de rechter a op 0?"        3a + 50 = 9a + 2 → − 9a → −6a + 50 = 2
 * 2. "Hoe krijg je het losse getal links op 0?" → − 50 → −6a = −48
 * 3. Divide by the number in front of the letter → : −6 → a = 8
 * 4. Check: fill in the solution left and right.
 * Break-even point: first a step to set the two formulas equal.
 * 3rd year: at the end a step to write down both coordinates.
 * Texts: texts.equations.explain.balance.
 */
import { parseNumber } from '../../core/parse-number';
import { nearlyEqual, roundTo } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import { el, markWrong, numberInput } from '../shared/explain-dom';
import { explainFrame, parts, readOperation, type ExplainFrame, type Part } from './explain-frame';
import { withoutFractions } from './fractions';
import { linear, plusConstant, term } from './math';
import { createNotation, tidy, tidyNumber } from './notation';
import { readCoordinate, readPoint, unclearPoints } from './check';
import type { BalanceProblem } from './types';

export function renderBalanceExplanation(
  p: BalanceProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: (buttonText: string) => HTMLButtonElement,
): void {
  const tx = texts.equations.explain.balance;
  const equate = p.kind === 'breakEven';
  const offset = equate ? 1 : 0;
  const frame = explainFrame(p, texts, container, intro, 4 + offset + (p.bothCoordinates ? 1 : 0), onDone);
  const { a, b, c, d, letter } = p;
  const tools = balanceTools(frame, letter, texts);
  const { gridRow, numInput, readValue } = tools;
  let step = 0;
  const setStep = (question: string) => frame.setStep(++step, question);

  if (equate) stepEquate();
  else {
    gridRow('', [linear(a, b, letter)], '=', [linear(c, d, letter)]);
    solve();
  }

  function solve(): void {
    const equation = { a, b, c, d, letter, x: p.answer };
    solveSteps(frame, tools, equation, texts, setStep, () =>
      controlStep(frame, tools, equation, texts, setStep, () => {
        if (!p.bothCoordinates) frame.finish();
        else pointStep(frame, tools, { x: p.answer, y: p.secondCoordinate, question: tx.point, line: tx.pointLine }, texts, setStep, () => frame.finish());
      }),
    );
  }

  // --- 0. Break-even point: set the formulas equal ------------------------
  function stepEquate(): void {
    setStep(tx.equate);
    const slots = [numInput(tx.numberLabel), numInput(tx.numberLabel), numInput(tx.numberLabel), numInput(tx.numberLabel)];
    const values = [a, b, c, d];
    const cells = gridRow('', [slots[0], letter, '+', slots[1]], '=', [slots[2], letter, '+', slots[3]]);
    frame.checkForm(() => {
      const wrong = slots.filter((s, i) => readValue(s) !== values[i]);
      if (wrong.length > 0) {
        wrong.forEach((s) => s.classList.add('wrong'));
        markWrong(wrong[0]);
        frame.tip(tx.wrongEquate(p.output));
        return;
      }
      cells[1].replaceChildren(...parts([linear(a, b, letter)]));
      cells[3].replaceChildren(...parts([linear(c, d, letter)]));
      solve();
    });
  }

}

/** The equation a·x + b = c·x + d with its solution x. */
interface Equation {
  a: number;
  b: number;
  c: number;
  d: number;
  letter: string;
  x: number;
}
type Tools = ReturnType<typeof balanceTools>;
type SetStep = (question: string) => void;

/** Steps 1 to 3 of the balance method, below the equation that is on the board. */
export function solveSteps(frame: ExplainFrame, tools: Tools, equation: Equation, texts: Texts, setStep: SetStep, next: () => void): void {
  const tx = texts.equations.explain.balance;
  const { a, b, c, d, letter, x } = equation;
  const { actionRow, fillIn, fmt } = tools;
  const k = roundTo(a - c, 6);
  const r = roundTo(d - b, 6);
  stepLetterRight();

  // --- 1. The letter on the right to 0 ----------------------------------------
  function stepLetterRight(): void {
    setStep(tx.letterRight(letter));
    const op = c > 0 ? '−' : '+';
    actionRow('1', { op, n: Math.abs(c), letter }, tx.wrongLetterRight(term(c, letter, fmt), letter), () =>
      fillIn(
        (slot) => [[slot(k), `${letter}${plusConstant(b, fmt)}`], [fmt(d)]],
        [tx.calcHint(`${term(a, letter, fmt)} ${op} ${term(Math.abs(c), letter, fmt)}`)],
        stepNumberLeft,
      ),
    );
  }

  // --- 2. The number on the left to 0 -----------------------------------------
  function stepNumberLeft(): void {
    setStep(tx.numberLeft);
    const op = b > 0 ? '−' : '+';
    actionRow('2', { op, n: Math.abs(b), letter: '' }, tx.wrongNumberLeft(fmt(b)), () =>
      fillIn((slot) => [[term(k, letter, fmt)], [slot(r)]], [tx.calcHint(`${fmt(d)} ${op} ${fmt(Math.abs(b))}`)], k === 1 ? solved : stepDivide),
    );
  }

  // --- 3. Divide by the number in front of the letter ------------------------
  function stepDivide(): void {
    setStep(tx.divide(letter));
    actionRow('3', { op: '÷', n: k, letter: '' }, tx.wrongDivide(term(k, letter, fmt), letter), () =>
      fillIn((slot) => [[letter], [slot(x)]], [tx.calcHint(`${fmt(r)} ÷ ${fmt(k)}`)], solved),
    );
  }

  function solved(): void {
    frame.board.append(el('p', 'solution', tx.solution(letter, fmt(x))));
    next();
  }
}

/** Step 4 of the balance method: check by filling in the solution on both sides. */
export function controlStep(frame: ExplainFrame, tools: Tools, equation: Equation, texts: Texts, setStep: SetStep, next: () => void): void {
  const tx = texts.equations.explain.balance;
  const { a, b, c, d, letter, x } = equation;
  const { numInput, isValue, accept, fmt } = tools;
  setStep(tx.control(letter, fmt(x)));
  const value = roundTo(a * x + b, 6);
  const sum = (coef: number, constant: number) => `${fmt(coef)} × ${fmt(x)}${plusConstant(constant, fmt)}`;
  const control = el('div', 'control');
  const lines = [
    { label: tx.left, sum: sum(a, b), input: numInput(tx.left) },
    { label: tx.right, sum: sum(c, d), input: numInput(tx.right) },
  ];
  for (const line of lines) {
    const row = el('p', 'formula-line');
    row.append(...parts([`${line.label}:`, `${line.sum} =`, line.input]));
    control.append(row);
  }
  frame.board.append(control);
  frame.checkForm(() => {
    const wrong = lines.filter((l) => !isValue(l.input, value));
    if (wrong.length > 0) {
      wrong.forEach((l) => l.input.classList.add('wrong'));
      markWrong(wrong[0].input);
      frame.tip(tx.calcHint(wrong[0].sum));
      return;
    }
    for (const line of lines) line.input.replaceWith(el('span', '', accept(line.input)));
    control.lastElementChild!.append(el('span', 'fits', tx.fits));
    next();
  });
}

/** Write down the point: the solution and the outcome of the check. */
export function pointStep(
  frame: ExplainFrame,
  tools: Tools,
  answer: { x: number; y: number; question: string; line: string },
  texts: Texts,
  setStep: SetStep,
  next: () => void,
): void {
  const tx = texts.equations.explain.balance;
  const { numInput, notation, fmt } = tools;
  const t = texts.equations;
  setStep(answer.question);
  // One field: the student writes the whole point, brackets and separator included.
  const input = numInput(t.pointLabel);
  input.classList.add('point');
  const line = el('p', 'formula-line solution');
  line.append(...parts([answer.line, input]));
  frame.board.append(line);
  const isRight = ([x, y]: [string, string]) => nearlyEqual(readCoordinate(x)!, answer.x) && nearlyEqual(readCoordinate(y)!, answer.y);
  frame.checkForm(() => {
    const point = readPoint(input.value);
    if (!point || !isRight(point)) {
      markWrong(input);
      const unclear = point ? [] : unclearPoints(input.value);
      if (unclear.some(isRight)) frame.tip(t.tips.pointNotation);
      else frame.tip(point || unclear.length > 0 ? tx.wrongPoint(fmt(answer.x), fmt(answer.y)) : t.unreadablePointDecimal);
      return;
    }
    const [x, y] = point.map(tidyNumber);
    notation.remember(`${x} ${y}`);
    const separator = input.value.includes(';') || `${x}${y}`.includes(',') ? ' ; ' : ', ';
    input.replaceWith(el('span', 'keep', `(${x}${separator}${y})`));
    next();
  });
}

/** The lines of the balance method; also used for quadratic equations. */
export function balanceTools(frame: ExplainFrame, letter: string, texts: Texts, notation = createNotation()) {
  const tx = texts.equations.explain.balance;
  const { board } = frame;
  const fmt = notation.style;
  board.classList.add('balance');

  /** One line of the grid: number, left side, "=", right side. */
  const gridRow = (nr: string, left: Part[], middle: string, right: Part[], className = 'eq-row') => {
    const cells = [el('span', 'eq-nr', nr), el('span', 'eq-left'), el('span', 'eq-is', middle), el('span', 'eq-right')];
    cells[1].append(...parts(left));
    cells[2].textContent = middle;
    cells[3].append(...parts(right));
    for (const cell of cells) cell.classList.add(className);
    board.append(...cells);
    return cells;
  };
  const numInput = (label: string) => numberInput(label, 'text');
  const actionInput = (side: string) => {
    const input = numberInput(tx.actionLabel(side), 'text');
    input.classList.add('op');
    return input;
  };
  const readValue = (input: HTMLInputElement) => parseNumber(withoutFractions(input.value));
  const isValue = (input: HTMLInputElement, value: number) => {
    const read = readValue(input);
    return read !== null && nearlyEqual(read, value);
  };
  /** The right number as the student typed it; the next lines write it the same way. */
  const accept = (input: HTMLInputElement) => {
    const text = tidyNumber(input.value);
    notation.remember(text);
    return text;
  };

  /**
   * An action row: the same operation on both sides, with an arrow down.
   * When it is right, the inputs become text and `next` runs.
   */
  function actionRow(nr: string, expected: { op: '+' | '−' | '÷'; n: number; letter: string }, wrongTip: string, next: () => void): void {
    const inputs = [actionInput(tx.left), actionInput(tx.right)];
    const [, left, , right] = gridRow(nr, [inputs[0], '↓'], '', [inputs[1], '↓'], 'eq-action');
    frame.checkForm(() => {
      const read = inputs.map((i) => readOperation(i.value, letter));
      const ok = read.map((o) => o !== null && o.op === expected.op && nearlyEqual(o.n, expected.n) && o.letter === (expected.letter || ''));
      if (ok.every(Boolean)) {
        [left, right].forEach((cell, i) => {
          const text = tidy(inputs[i].value.trim().slice(1));
          notation.remember(text);
          cell.replaceChildren(...parts([`${expected.op} ${text}`, '↓']));
        });
        next();
        return;
      }
      inputs.forEach((input, i) => !ok[i] && input.classList.add('wrong'));
      markWrong(inputs[ok[0] ? 1 : 0]);
      if (read.some((o) => o === null)) frame.tip(tx.unreadableAction);
      else if (ok.some(Boolean)) frame.tip(tx.sameBothSides);
      else frame.tip(wrongTip);
    });
  }

  /** New equation with some numbers to fill in; when right, they become text. */
  function fillIn(cellsOf: (slot: (value: number, label?: string) => Part) => [Part[], Part[]], hints: string[], next: () => void): void {
    frame.ask(tx.newNumbers);
    const slots: { input: HTMLInputElement; value: number; hint: string }[] = [];
    const slot = (value: number, label: string = tx.numberLabel) => {
      const input = numInput(label);
      slots.push({ input, value, hint: hints[slots.length] ?? '' });
      return input;
    };
    const [left, right] = cellsOf(slot);
    const cells = gridRow('', left, '=', right);
    frame.checkForm(() => {
      const wrong = slots.filter((s) => !isValue(s.input, s.value));
      if (wrong.length > 0) {
        wrong.forEach((s) => s.input.classList.add('wrong'));
        markWrong(wrong[0].input);
        frame.tip(wrong[0].hint);
        return;
      }
      // The filled-in numbers become text, as typed: "2b + 13", not "2 b + 13".
      // And 1x is written as x.
      [left, right].forEach((cell, i) => {
        if (!cell.some((part) => part instanceof HTMLInputElement)) return;
        const text = cell.map((part) => (part instanceof HTMLInputElement ? accept(part) : part)).join('');
        cells[i === 0 ? 1 : 3].replaceChildren(...parts([text.replace(/^(−?)1(?=[a-z])/, '$1')]));
      });
      next();
    });
  }

  return { gridRow, numInput, readValue, isValue, accept, notation, fmt, actionRow, fillIn };
}
