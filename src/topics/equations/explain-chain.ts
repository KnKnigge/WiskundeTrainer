/**
 * Explanation mode of the arrow chain, written like the book (photos of the
 * teacher). The operations stand above long arrows.
 * 1. Make the chain:        x —× 5→ … —+ 15→ 80
 * 2. Calculate back, from the right, one box at a time:
 *                          13 ←: 5— 65 ←− 15— 80
 *    then "De oplossing van de vergelijking is x = 13".
 * 3. Check: 13 × 5 + 15 = 65 + 15 = 80, klopt.
 * Texts: texts.equations.explain.chain.
 */
import { parseNumber } from '../../core/parse-number';
import type { Texts } from '../../i18n/nl';
import { el, markWrong, numberInput } from '../shared/explain-dom';
import { explainFrame, parts, readOperation, type ExplainFrame } from './explain-frame';
import { apply, INVERSE, num, stepText } from './math';
import type { ChainProblem, ChainStep } from './types';

const TOTAL_STEPS = 3;

export function renderChainExplanation(
  p: ChainProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: (buttonText: string) => HTMLButtonElement,
): void {
  const tx = texts.equations.explain.chain;
  const frame = explainFrame(p, texts, container, intro, TOTAL_STEPS, onDone);
  const { board } = frame;
  const x = p.letter;
  const result = num(p.result);
  const [first, second] = p.steps;
  const back: [ChainStep, ChainStep] = [
    { op: INVERSE[first.op], n: first.n },
    { op: INVERSE[second.op], n: second.n },
  ];
  const between = apply(back[1].op, back[1].n, p.result);

  const { cell, arrow, opInput, valueInput, same, checkOne, isNumber } = chainTools(frame, texts);

  stepMake();

  // --- 1. Make the chain --------------------------------------------------
  function stepMake(): void {
    frame.setStep(1, tx.make);
    cell(1, 1, 'chain-nr', '1');
    cell(1, 2, 'chain-val', x);
    const inputs = [opInput(1), opInput(2)];
    const ops = [arrow(1, 3, 'right', inputs[0]), arrow(1, 5, 'right', inputs[1])];
    cell(1, 4, 'chain-val', '…');
    cell(1, 6, 'chain-val', result);
    frame.checkForm(() => {
      const unreadable = inputs.filter((i) => readOperation(i.value) === null);
      if (unreadable.length > 0) {
        unreadable.forEach((i) => i.classList.add('wrong'));
        markWrong(unreadable[0]);
        frame.tip(tx.unreadableStep);
        return;
      }
      const wrong = inputs.filter((input, i) => !same(input.value, p.steps[i]));
      if (wrong.length > 0) {
        wrong.forEach((i) => i.classList.add('wrong'));
        markWrong(wrong[0]);
        const swapped = same(inputs[0].value, second) && same(inputs[1].value, first);
        frame.tip(p.brackets && swapped ? tx.wrongBrackets : tx.wrongMake);
        return;
      }
      ops[0].replaceChildren(stepText(first));
      ops[1].replaceChildren(stepText(second));
      stepBack();
    });
  }

  // --- 2. Calculate back, from the right ------------------------------------
  function stepBack(): void {
    cell(2, 1, 'chain-nr', '2');
    cell(2, 6, 'chain-val', result);
    // a) the last operation back
    frame.setStep(2, tx.reverseStart(result));
    const op2 = opInput(2);
    arrow(2, 5, 'left', op2);
    const wrongOp = (input: HTMLInputElement) => () => (readOperation(input.value) === null ? tx.unreadableStep : tx.wrongReverse);
    checkOne(op2, (v) => same(v, back[1]), stepText(back[1]), wrongOp(op2), () => {
      // b) the number in between
      frame.setStep(2, tx.between);
      const mid = valueInput();
      cell(2, 4, 'chain-val', mid);
      checkOne(mid, isNumber(between), num(between), () => tx.calcHint(`${result} ${stepText(back[1])}`), () => {
        // c) the first operation back
        frame.setStep(2, tx.reverseNext);
        const op1 = opInput(1);
        arrow(2, 3, 'left', op1);
        checkOne(op1, (v) => same(v, back[0]), stepText(back[0]), wrongOp(op1), () => {
          // d) the answer, in the place of x
          frame.setStep(2, tx.outcomeX(x));
          const answer = valueInput();
          cell(2, 2, 'chain-val', answer);
          checkOne(answer, isNumber(p.answer), num(p.answer), () => tx.calcHint(`${num(between)} ${stepText(back[0])}`), stepSolution);
        });
      });
    });
  }

  function stepSolution(): void {
    frame.setStep(2, tx.solution);
    const input = valueInput();
    const line = el('p', 'chain-wide formula-line');
    const answer = el('span', 'nowrap');
    answer.append(`${x} = `, input);
    line.append(...parts([tx.solutionLine, answer]));
    board.append(line);
    checkOne(input, isNumber(p.answer), num(p.answer), () => `${tx.solutionLine} ${x} = …`, stepControl);
  }

  // --- 3. Check: fill in the answer -----------------------------------------
  function stepControl(): void {
    const X = num(p.answer);
    frame.setStep(3, tx.control(x, X));
    const v1 = apply(first.op, first.n, p.answer);
    let written: string;
    let firstSum: string;
    if (!p.brackets) {
      firstSum = first.op === '×' ? `${first.n} × ${X}` : `${X} ÷ ${first.n}`;
      written = `${firstSum} ${second.op} ${second.n} =`;
    } else {
      firstSum = `${X} ${first.op} ${first.n}`;
      written = second.op === '×' ? `${second.n} × (${firstSum}) =` : `(${firstSum}) ÷ ${second.n} =`;
    }
    const v1Input = valueInput();
    const resultInput = valueInput();
    const secondLine: (Node | string)[] =
      p.brackets && second.op === '×'
        ? [`${second.n} ×`, v1Input, '=', resultInput]
        : [v1Input, `${second.op} ${second.n}`, '=', resultInput];
    const control = el('div', 'chain-wide control');
    const lineA = el('p', 'formula-line', written);
    const lineB = el('p', 'formula-line');
    lineB.append(...parts(secondLine));
    control.append(lineA, lineB);
    board.append(control);
    frame.checkForm(() => {
      if (parseNumber(v1Input.value) !== v1) {
        markWrong(v1Input);
        frame.tip(tx.calcHint(firstSum));
        return;
      }
      if (parseNumber(resultInput.value) !== p.result) {
        markWrong(resultInput);
        const sum = p.brackets && second.op === '×' ? `${second.n} × ${num(v1)}` : `${num(v1)} ${second.op} ${second.n}`;
        frame.tip(tx.calcHint(sum));
        return;
      }
      v1Input.replaceWith(num(v1));
      resultInput.replaceWith(num(p.result));
      lineB.append(el('span', 'fits', tx.fits));
      frame.finish();
    });
  }
}

/** The boxes and arrows of an arrow chain; also used for quadratic equations. */
export function chainTools(frame: ExplainFrame, texts: Texts) {
  const tx = texts.equations.explain.chain;
  const { board } = frame;
  board.classList.add('chain-grid');

  /** A cell of the grid: row 1 is the chain, row 2 the way back. Columns: nr, value, arrow, value, arrow, value. */
  const cell = (row: number, column: number, className: string, content?: Node | string) => {
    const node = el('span', className);
    if (content !== undefined) node.append(content);
    node.style.gridRow = String(row);
    node.style.gridColumn = String(column);
    board.append(node);
    return node;
  };
  /** A long arrow with the operation (text or input) above it. */
  const arrow = (row: number, column: number, dir: 'right' | 'left', content: Node | string) => {
    const node = cell(row, column, `chain-arrow ${dir}`);
    const op = el('span', 'chain-op');
    op.append(content);
    node.append(op, el('span', 'chain-line'));
    return op;
  };
  const opInput = (n: number) => {
    const input = numberInput(tx.stepLabel(n), 'text');
    input.classList.add('op');
    return input;
  };
  const valueInput = () => numberInput(tx.numberLabel);
  const same = (typed: string, step: ChainStep) => {
    const read = readOperation(typed);
    return read !== null && !read.letter && read.op === step.op && read.n === step.n;
  };
  /** Check one input; on success it becomes text and `next` runs. */
  const checkOne = (input: HTMLInputElement, ok: (value: string) => boolean, shown: string, wrongTip: () => string, next: () => void) => {
    frame.checkForm(() => {
      if (!ok(input.value)) {
        markWrong(input);
        frame.tip(wrongTip());
        return;
      }
      input.replaceWith(shown);
      next();
    });
  };
  const isNumber = (expected: number) => (value: string) => parseNumber(value) === expected;

  return { cell, arrow, opInput, valueInput, same, checkOne, isNumber };
}
