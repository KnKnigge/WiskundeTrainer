/**
 * Explanation mode for Pythagoras, method "formula" (3 Havo):
 * rhz² + rhz² = lz², no table (decision of the teacher).
 * 1. tap the two rhz, then the lz;  2. which side is unknown?;
 * 3. fill in the numbers in the formula;  4. work out the squares and solve
 *    (lz² = 100, or rhz² = 49 − 9 = 40);  5. square root and round.
 * Every result is an input; the calculation is only shown as a hint after
 * a wrong answer. Texts: texts.pythagoras.formulaExplain.
 */
import { formatNumber, parseNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import {
  createExplainScreen, el, fmt2 as fmt, markWrong, numberInput, roleName, rootTip, stepTapSides, stepWhichSide,
} from './explain-common';
import { explainModel, type TableRow } from './explain-model';
import type { PythagorasProblem } from './types';

type Part = string | HTMLInputElement;

export function renderPythagorasFormulaExplanation(
  problem: PythagorasProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: (doneButtonText: string) => HTMLButtonElement,
): void {
  const tx = texts.pythagoras.formulaExplain;
  const model = explainModel(problem);
  const screen = createExplainScreen(problem, texts, tx, container, intro, onDone);
  const { board, setStep, tip, checkForm } = screen;
  const [leg1, leg2, hyp] = model.rows;
  const name = (row: TableRow) => roleName(tx, row.role);
  const askedName = roleName(tx, model.askedRole);
  const add = model.operation === 'add';

  // The formula lines; each step adds one (or two) below the previous.
  const rule = line([tx.formula]);
  rule.classList.add('rule');
  board.append(rule);

  stepTapSides(screen, problem, model, tx, () => stepWhichSide(screen, model, tx, stepNumbers));

  // --- Step 3: fill in the numbers ----------------------------------------
  // "[ ]² + [ ]² = lz²", or with a rhz asked e.g. "[ ]² + rhz² = [ ]²".
  function stepNumbers(): void {
    setStep(3, tx.fillFormula);
    board.hidden = false;
    const inputs = model.rows.map((row) => (row.length === null ? null : numberInput(tx.lengthOf(name(row)))));
    const slot = (i: number): Part[] => {
      const input = inputs[i];
      return input ? [input, '²'] : [`${name(model.rows[i])}²`];
    };
    const numbers = line([...slot(0), '+', ...slot(1), '=', ...slot(2)]);
    board.append(numbers);
    checkForm(() => {
      inputs.forEach((input) => input?.classList.remove('wrong'));
      const values = inputs.map((input) => (input ? parseNumber(input.value) : null));
      const ok = (i: number, expected: number) => values[i] !== null && nearlyEqual(values[i]!, expected, 1e-6);
      let correct: boolean;
      if (add) {
        // The two rhz may be filled in either order.
        correct = (ok(0, leg1.length!) && ok(1, leg2.length!)) || (ok(0, leg2.length!) && ok(1, leg1.length!));
      } else {
        correct = model.rows.every((row, i) => row.length === null || ok(i, row.length));
      }
      if (!correct) {
        inputs.forEach((input, i) => {
          if (input && !(add ? correct : ok(i, model.rows[i].length!))) input.classList.add('wrong');
        });
        const first = inputs.find((input) => input?.classList.contains('wrong')) ?? inputs.find(Boolean);
        first?.select();
        tip(tx.wrongNumber);
        return;
      }
      numbers.replaceChildren(text(lengthSlot(leg1), '+', lengthSlot(leg2), '=', lengthSlot(hyp)));
      stepSquares();
    });
    inputs.find(Boolean)?.focus();
  }

  // --- Step 4: work out the squares and solve -----------------------------
  // "[ ] + [ ] = lz²" and "lz² = [ ]"  (rhz asked: "[ ] + rhz² = [ ]", "rhz² = [ ]").
  function stepSquares(): void {
    setStep(4, add ? tx.addSquares : tx.subtractSquares);
    const squareInputs = model.rows.map((row) =>
      row.square === null ? null : numberInput(tx.squareOf(formatNumber(row.length!))),
    );
    squareInputs.forEach((input) => input?.classList.add('long'));
    const slot = (i: number): Part => squareInputs[i] ?? `${name(model.rows[i])}²`;
    const squares = line([slot(0), '+', slot(1), '=', slot(2)]);
    const result = numberInput(tx.sumResult);
    result.classList.add('long');
    const solve = line([`${askedName}²`, '=', result]);
    board.append(squares, solve);
    checkForm(() => {
      for (const [i, input] of squareInputs.entries()) {
        if (!input) continue;
        const row = model.rows[i];
        const value = parseNumber(input.value);
        if (value === null || !nearlyEqual(value, row.square!, 1e-6)) {
          markWrong(input);
          tip(tx.wrongSquare(formatNumber(row.length!)));
          return;
        }
        input.classList.remove('wrong');
      }
      const value = parseNumber(result.value);
      if (value === null || !nearlyEqual(value, model.result, 1e-6)) {
        markWrong(result);
        tip(tx.sumHint(fmt(model.terms[0]), add ? '+' : '−', fmt(model.terms[1])));
        return;
      }
      squares.replaceChildren(text(squareSlot(leg1), '+', squareSlot(leg2), '=', squareSlot(hyp)));
      solve.replaceChildren(
        add
          ? text(`${askedName}²`, '=', fmt(model.result))
          : text(`${askedName}²`, '=', fmt(model.terms[0]), '−', fmt(model.terms[1]), '=', fmt(model.result)),
      );
      stepRoot();
    });
    squareInputs.find(Boolean)?.focus();
  }

  // --- Step 5: square root and rounding -----------------------------------
  function stepRoot(): void {
    setStep(5, tx.rootAndRound);
    const sign = model.exactRoot ? '=' : '≈';
    const input = numberInput(tx.askedSide(askedName));
    const root = line([askedName, '=', input]);
    board.append(root);
    checkForm(() => {
      const value = parseNumber(input.value);
      if (value !== null && nearlyEqual(value, problem.answer)) {
        const answer = formatNumber(problem.answer);
        root.replaceChildren(text(askedName, '=', `√${fmt(model.result)}`, sign, `${answer} ${problem.unit}`));
        root.classList.add('filled');
        screen.finish(`${askedName}\n${answer} ${problem.unit}`);
        return;
      }
      markWrong(input);
      tip(rootTip(problem, model, value, texts.pythagoras.formulaTips, tx.rootHint));
    });
    input.focus();
  }

  /** "8²", or "rhz²" for the unknown side. */
  function lengthSlot(row: TableRow): string {
    return row.length === null ? `${name(row)}²` : `${formatNumber(row.length)}²`;
  }

  /** "64", or "rhz²" for the unknown side. */
  function squareSlot(row: TableRow): string {
    return row.square === null ? `${name(row)}²` : fmt(row.square);
  }
}

/** One line of the formula, made of text and inputs. */
function line(parts: Part[]): HTMLParagraphElement {
  const p = el('p', 'formula-line');
  p.append(...parts.map((part) => (typeof part === 'string' ? el('span', part === '²' ? 'sq' : '', part) : part)));
  return p;
}

/** The text of a finished line, e.g. "8² + 6² = lz²". */
function text(...parts: string[]): string {
  return parts.join(' ').replace(/ ²/g, '²');
}
