/**
 * Explanation mode for Pythagoras, method "squares table" (kwadratenschema):
 * 1. tap the two RHZ, then the LZ;  2. which side is unknown?;
 * 3. fill in the squares;  4. add or subtract;  5. square root and round.
 * In steps 4 and 5 the student types the result into the empty spot of the
 * table; the calculation is only shown as a hint after a wrong answer.
 * Texts: texts.pythagoras.explain (approved by the teacher).
 */
import { formatNumber, parseNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import {
  createExplainScreen, el, fmt2 as fmt, markWrong, numberInput, rootTip, stepTapSides, stepWhichSide,
} from './explain-common';
import { explainModel } from './explain-model';
import type { PythagorasProblem } from './types';

export function renderPythagorasExplanation(
  problem: PythagorasProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: (doneButtonText: string) => HTMLButtonElement,
): void {
  const tx = texts.pythagoras.explain;
  const model = explainModel(problem);
  const screen = createExplainScreen(problem, texts, tx, container, intro);
  const { board, setStep, tip, checkForm } = screen;

  // --- The squares table --------------------------------------------------
  const table = el('table', 'schema');
  const head = el('tr');
  head.append(el('th', '', tx.tableSide), el('th', '', tx.tableSquare));
  table.append(head);
  const squareCells: HTMLTableCellElement[] = [];
  const sideCells: HTMLTableCellElement[] = [];
  model.rows.forEach((row, i) => {
    const tr = el('tr');
    const sideCell = el('td', 'side', `${row.role} = ${row.length === null ? '?' : formatNumber(row.length)}`);
    const squareCell = el('td', 'square');
    if (i === 1) squareCell.classList.add('plus');
    tr.append(sideCell, squareCell);
    table.append(tr);
    squareCells.push(squareCell);
    sideCells.push(sideCell);
  });
  const sumLine = el('p', 'root-line');
  const rootLine = el('p', 'root-line');
  board.append(table, sumLine, rootLine);

  // --- Steps 1 and 2 (shared with the formula method) ---------------------
  stepTapSides(screen, problem, model, tx, () => stepWhichSide(screen, model, tx, stepSquares));

  // --- Step 3: fill in the squares ----------------------------------------
  function stepSquares(): void {
    setStep(3, tx.fillTable);
    board.hidden = false;
    const inputs: { input: HTMLInputElement; index: number }[] = [];
    model.rows.forEach((row, i) => {
      if (row.length === null) {
        squareCells[i].textContent = '…';
        return;
      }
      const input = numberInput(tx.squareOf(formatNumber(row.length)));
      squareCells[i].replaceChildren(input);
      inputs.push({ input, index: i });
    });
    checkForm(() => {
      for (const { input, index } of inputs) {
        const value = parseNumber(input.value);
        const row = model.rows[index];
        if (value === null || !nearlyEqual(value, row.square!, 1e-6)) {
          markWrong(input);
          tip(tx.wrongSquare(formatNumber(row.length!)));
          return;
        }
        input.classList.remove('wrong');
      }
      model.rows.forEach((row, i) => {
        if (row.square !== null) squareCells[i].textContent = fmt(row.square);
      });
      stepSum();
    });
    inputs[0].input.focus();
  }

  // --- Step 4: add or subtract --------------------------------------------
  // The empty spot ("…") in the squares column becomes an input: under the
  // line when the LZ is asked, the empty RHZ spot when a RHZ is asked.
  function stepSum(): void {
    const add = model.operation === 'add';
    const op = add ? '+' : '−';
    setStep(4, add ? tx.addSquares : tx.subtractSquares);
    const askedIndex = model.rows.findIndex((row) => row.length === null);
    const target = squareCells[askedIndex];
    const input = numberInput(tx.sumResult);
    target.replaceChildren(input);
    checkForm(() => {
      const value = parseNumber(input.value);
      if (value === null || !nearlyEqual(value, model.result, 1e-6)) {
        markWrong(input);
        tip(tx.sumHint(fmt(model.terms[0]), op, fmt(model.terms[1])));
        return;
      }
      target.textContent = fmt(model.result);
      target.classList.add('filled');
      if (!add) sumLine.textContent = `${fmt(model.terms[0])} − ${fmt(model.terms[1])} = ${fmt(model.result)}`;
      stepRoot(askedIndex);
    });
    input.focus();
  }

  // --- Step 5: square root and rounding -----------------------------------
  // The "?" of the unknown side in the table becomes an input.
  function stepRoot(askedIndex: number): void {
    setStep(5, tx.rootAndRound);
    const sign = model.exactRoot ? '=' : '≈';
    const cell = sideCells[askedIndex];
    const input = numberInput(tx.askedSide(model.askedRole));
    cell.replaceChildren(`${model.askedRole} = `, input);
    checkForm(() => {
      const value = parseNumber(input.value);
      if (value !== null && nearlyEqual(value, problem.answer)) {
        const answer = formatNumber(problem.answer);
        cell.textContent = `${model.askedRole} = ${answer}`;
        cell.classList.add('filled');
        rootLine.textContent = `${model.askedRole} = √${fmt(model.result)} ${sign} ${answer} ${problem.unit}`;
        screen.finish(`${model.askedRole}\n${answer} ${problem.unit}`, onDone);
        return;
      }
      markWrong(input);
      tip(rootTip(problem, model, value, texts.pythagoras.tips, tx.rootHint));
    });
    input.focus();
  }
}
