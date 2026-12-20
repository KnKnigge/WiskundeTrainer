/**
 * Explanation mode for Pythagoras (squares-table method), 5 steps:
 * 1. tap the two RHZ, then the LZ;  2. which side is unknown?;
 * 3. fill in the squares;  4. add or subtract;  5. square root and round.
 * In steps 4 and 5 the student types the result into the empty spot of the
 * table; the calculation is only shown as a hint after a wrong answer.
 * Texts: texts.pythagoras.explain (approved by the teacher).
 */
import { formatNumber, parseNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import { diagnose } from './diagnose';
import { explainModel, type Role } from './explain-model';
import { makeSidesTappable, markSide, pythagorasFigure, setSideLabel, sideLengthLabel } from './figure';
import { pythagorasPrompt } from './text';
import type { PythagorasProblem } from './types';

const TOTAL_STEPS = 5;

export function renderPythagorasExplanation(
  problem: PythagorasProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: (doneButtonText: string) => HTMLButtonElement,
): void {
  const tx = texts.pythagoras.explain;
  const model = explainModel(problem);
  const hypotenuse = model.rows[2].side;
  const fmt = (n: number) => formatNumber(n, 2);

  // --- Static parts -------------------------------------------------------
  const card = el('div', 'card explain');
  const figure = pythagorasFigure(problem, `Driehoek ${problem.vertices.join('')}`);
  const prompt = el('p', 'prompt');
  for (const line of pythagorasPrompt(problem, texts)) prompt.append(el('span', '', line));
  const stepLabel = el('p', 'step-label');
  const instruction = el('p', 'instruction');
  const work = el('div', 'work');
  const feedback = el('div', 'feedback');
  feedback.setAttribute('role', 'status');
  const tableBox = el('div', 'table-box');
  tableBox.hidden = true;

  card.append(el('p', 'intro', intro), figure, prompt, stepLabel, instruction, tableBox, work, feedback);
  container.replaceChildren(card);

  const setStep = (n: number, text: string) => {
    stepLabel.textContent = tx.step(n, TOTAL_STEPS);
    instruction.textContent = text;
    work.replaceChildren();
    clearFeedback();
  };
  const tip = (text: string) => {
    feedback.className = 'feedback tip';
    feedback.textContent = text;
  };
  const clearFeedback = () => {
    feedback.className = 'feedback';
    feedback.textContent = '';
  };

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
  tableBox.append(table, sumLine, rootLine);

  // --- Step 1: tap the sides ----------------------------------------------
  const roles = new Map<string, Role>();
  setStep(1, tx.tapRhz);
  const removeTaps = makeSidesTappable(figure, (side) => tx.sideLabel(side), (side) => {
    const phase: Role = roles.size < 2 ? 'RHZ' : 'LZ';
    const isLz = side === hypotenuse;
    if ((phase === 'RHZ' && isLz) || (phase === 'LZ' && !isLz)) {
      if (!roles.has(side)) tip(tx.wrongSide);
      return;
    }
    if (roles.has(side)) return;
    roles.set(side, phase);
    markSide(figure, side, phase === 'RHZ' ? 'rhz' : 'lz');
    setSideLabel(figure, side, `${phase}\n${sideLengthLabel(problem, side)}`);
    clearFeedback();
    if (roles.size === 2) instruction.textContent = tx.tapLz;
    if (roles.size === 3) {
      removeTaps();
      stepWhich();
    }
  });

  // --- Step 2: which side is unknown? -------------------------------------
  function stepWhich(): void {
    setStep(2, tx.whichSide);
    const row = el('div', 'choice');
    for (const role of ['RHZ', 'LZ'] as Role[]) {
      const button = el('button', 'btn', role === 'RHZ' ? tx.rhz : tx.lz);
      button.type = 'button';
      button.addEventListener('click', () => {
        if (role === model.askedRole) stepSquares();
        else tip(tx.wrongWhich);
      });
      row.append(button);
    }
    work.append(row);
    (row.firstElementChild as HTMLElement).focus();
  }

  // --- Step 3: fill in the squares ----------------------------------------
  function stepSquares(): void {
    setStep(3, tx.fillTable);
    tableBox.hidden = false;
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
    inputs[0].input.focus();

    checkForm(() => {
      for (const { input, index } of inputs) {
        const value = parseNumber(input.value);
        const row = model.rows[index];
        if (value === null || !nearlyEqual(value, row.square!, 1e-6)) {
          input.classList.add('wrong');
          input.select();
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
        input.classList.add('wrong');
        input.select();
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
        cell.textContent = `${model.askedRole} = ${formatNumber(problem.answer)}`;
        cell.classList.add('filled');
        rootLine.textContent = `${model.askedRole} = √${fmt(model.result)} ${sign} ${formatNumber(problem.answer)} ${problem.unit}`;
        setSideLabel(figure, problem.asked, `${model.askedRole}\n${formatNumber(problem.answer)} ${problem.unit}`);
        work.replaceChildren();
        stepLabel.textContent = '';
        instruction.textContent = '';
        feedback.className = 'feedback good';
        feedback.textContent = texts.practice.explanationDone;
        const next = onDone(texts.practice.next);
        card.append(next);
        next.focus();
        return;
      }
      input.classList.add('wrong');
      input.select();
      if (value !== null && nearlyEqual(value, model.result, 1e-6)) tip(texts.pythagoras.tips.forgotRoot);
      else if (value !== null && diagnose(problem, value) === 'PYT_ROUNDING') tip(texts.pythagoras.tips.rounding);
      else tip(tx.rootHint(fmt(model.result), sign));
    });
    input.focus();
  }

  // --- Helpers ------------------------------------------------------------
  /** Wrap the current work area in a form with a "Controleer" button. */
  function checkForm(onCheck: () => void): void {
    const form = el('form', 'check-form');
    form.noValidate = true;
    form.append(...Array.from(work.childNodes));
    const button = el('button', 'btn primary', tx.check);
    button.type = 'submit';
    form.append(button);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      onCheck();
    });
    work.replaceChildren(form);
    // Inputs inside the table must submit too: link them to the form.
    form.id = `check-${Math.random().toString(36).slice(2)}`;
    tableBox.querySelectorAll('input').forEach((i) => i.setAttribute('form', form.id));
  }
}

function numberInput(ariaLabel: string): HTMLInputElement {
  const input = el('input', 'num');
  Object.assign(input, { type: 'text', inputMode: 'decimal', autocomplete: 'off' });
  input.setAttribute('aria-label', ariaLabel);
  input.setAttribute('enterkeyhint', 'done');
  input.spellcheck = false;
  return input;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
