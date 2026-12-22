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
import type { Texts } from '../../i18n/nl';
import { el, markWrong, numberInput } from '../shared/explain-dom';
import { explainFrame, parts, readOperation, type ExplainFrame, type Part } from './explain-frame';
import { action, linear, num, plusConstant, term } from './math';
import { pointText } from './text';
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
  const { board } = frame;
  const { a, b, c, d, letter } = p;
  const k = a - c;
  const r = d - b;
  const x = p.answer;
  const { gridRow, numInput, readValue, actionRow, fillIn } = balanceTools(frame, letter, texts);

  let currentStep = 1;
  if (equate) stepEquate();
  else {
    gridRow('', [linear(a, b, letter)], '=', [linear(c, d, letter)]);
    stepLetterRight();
  }

  // --- 0. Break-even point: set the formulas equal ------------------------
  function stepEquate(): void {
    frame.setStep(1, tx.equate);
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
      stepLetterRight();
    });
  }

  // --- 1. The letter on the right to 0 ----------------------------------------
  function stepLetterRight(): void {
    currentStep = 1 + offset;
    frame.setStep(currentStep, tx.letterRight(letter));
    const op = c > 0 ? '−' : '+';
    actionRow(1, { op, n: Math.abs(c), letter }, tx.wrongLetterRight(term(c, letter), letter), () =>
      fillIn(
        (slot) => [[slot(k), `${letter}${plusConstant(b)}`], [num(d)]],
        [tx.calcHint(`${term(a, letter)} ${op} ${term(Math.abs(c), letter)}`)],
        stepNumberLeft,
      ),
    );
  }

  // --- 2. The number on the left to 0 -----------------------------------------
  function stepNumberLeft(): void {
    currentStep = 2 + offset;
    frame.setStep(currentStep, tx.numberLeft);
    const op = b > 0 ? '−' : '+';
    actionRow(2, { op, n: Math.abs(b), letter: '' }, tx.wrongNumberLeft(num(b)), () =>
      fillIn((slot) => [[term(k, letter)], [slot(r)]], [tx.calcHint(`${num(d)} ${op} ${Math.abs(b)}`)], stepDivide),
    );
  }

  // --- 3. Divide by the number in front of the letter ------------------------
  function stepDivide(): void {
    currentStep = 3 + offset;
    frame.setStep(currentStep, tx.divide(letter));
    actionRow(3, { op: ':', n: k, letter: '' }, tx.wrongDivide(term(k, letter), letter), () =>
      fillIn((slot) => [[letter], [slot(x)]], [tx.calcHint(`${num(r)} : ${num(k)}`)], () => {
        board.append(el('p', 'solution', tx.solution(letter, num(x))));
        stepControl();
      }),
    );
  }

  // --- 4. Check: the solution on the left and the right ----------------------
  function stepControl(): void {
    currentStep = 4 + offset;
    frame.setStep(currentStep, tx.control(letter, num(x)));
    const value = a * x + b;
    const sum = (coef: number, constant: number) => `${num(coef)} × ${num(x)}${plusConstant(constant)}`;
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
    board.append(control);
    frame.checkForm(() => {
      const wrong = lines.filter((l) => readValue(l.input) !== value);
      if (wrong.length > 0) {
        wrong.forEach((l) => l.input.classList.add('wrong'));
        markWrong(wrong[0].input);
        frame.tip(tx.calcHint(wrong[0].sum));
        return;
      }
      for (const line of lines) line.input.replaceWith(num(value));
      const fits = el('span', 'fits', tx.fits);
      control.lastElementChild!.append(fits);
      if (p.bothCoordinates) stepPoint();
      else frame.finish();
    });
  }

  // --- 5. 3rd year: write down the break-even point -------------------------
  function stepPoint(): void {
    frame.setStep(5 + offset, tx.point);
    const inputs = texts.equations.pointLabels.map((label) => numInput(label));
    const point = el('span', 'nowrap');
    point.append('(', inputs[0], ',', inputs[1], ')');
    const line = el('p', 'formula-line solution');
    line.append(...parts([tx.pointLine, point]));
    board.append(line);
    frame.checkForm(() => {
      const values = [x, p.secondCoordinate];
      const wrong = inputs.filter((input, i) => readValue(input) !== values[i]);
      if (wrong.length > 0) {
        wrong.forEach((input) => input.classList.add('wrong'));
        markWrong(wrong[0]);
        frame.tip(tx.wrongPoint(num(x), num(p.secondCoordinate)));
        return;
      }
      point.replaceChildren(pointText(p));
      frame.finish();
    });
  }
}

/** The lines of the balance method; also used for quadratic equations. */
export function balanceTools(frame: ExplainFrame, letter: string, texts: Texts) {
  const tx = texts.equations.explain.balance;
  const { board } = frame;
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
  const readValue = (input: HTMLInputElement) => parseNumber(input.value);

  /**
   * An action row: the same operation on both sides, with an arrow down.
   * When it is right, the inputs become text and `next` runs.
   */
  function actionRow(n: number, expected: { op: '+' | '−' | ':'; n: number; letter: string }, wrongTip: string, next: () => void): void {
    const inputs = [actionInput(tx.left), actionInput(tx.right)];
    const [, left, , right] = gridRow(String(n), [inputs[0], '↓'], '', [inputs[1], '↓'], 'eq-action');
    frame.checkForm(() => {
      const read = inputs.map((i) => readOperation(i.value, letter));
      const ok = read.map((o) => o !== null && o.op === expected.op && o.n === expected.n && o.letter === (expected.letter || ''));
      if (ok.every(Boolean)) {
        const text = action(expected.op, expected.n, expected.letter);
        left.replaceChildren(...parts([text, '↓']));
        right.replaceChildren(...parts([text, '↓']));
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
    gridRow('', left, '=', right);
    frame.checkForm(() => {
      const wrong = slots.filter((s) => readValue(s.input) !== s.value);
      if (wrong.length > 0) {
        wrong.forEach((s) => s.input.classList.add('wrong'));
        markWrong(wrong[0].input);
        frame.tip(wrong[0].hint);
        return;
      }
      // The filled-in numbers become plain text: "2b + 13", not "2 b + 13".
      const cells = new Set(slots.map((s) => s.input.parentElement!));
      for (const s of slots) s.input.replaceWith(num(s.value));
      cells.forEach((cell) => (cell.textContent = cell.textContent));
      next();
    });
  }

  return { gridRow, numInput, readValue, actionRow, fillIn };
}
