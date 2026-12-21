/**
 * Explanation mode of the arrow chain (approved by the teacher):
 * 1. make the chain:       x → [× 3] → [+ 5] → 20
 * 2. turn it around:       x ← [: 3] ← … ← [− 5] ← 20
 * 3. calculate back:       x ← : 3 ← [15] ← − 5 ← 20
 * 4. the answer:           x = [5]
 * The student fills in every box. Texts: texts.equations.explain.chain.
 */
import { parseNumber } from '../../core/parse-number';
import type { Texts } from '../../i18n/nl';
import { el, markWrong, numberInput } from '../shared/explain-dom';
import { explainFrame, parts, readOperation, type Part } from './explain-frame';
import { apply, INVERSE, num, stepText } from './math';
import type { ChainProblem, ChainStep } from './types';

const TOTAL_STEPS = 4;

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

  const box = (content: Part, className = 'chain-box') => {
    const node = el('span', className);
    node.append(content);
    return node;
  };
  const value = (text: string) => box(text, 'chain-val');
  const arrow = (dir: '→' | '←') => el('span', 'chain-arrow', dir);
  const row = (items: Node[]) => {
    const node = el('p', 'chain');
    node.append(...items);
    return node;
  };
  const opInput = (n: number) => {
    const input = numberInput(tx.stepLabel(n), 'text');
    input.classList.add('op');
    return input;
  };
  const same = (typed: string, step: ChainStep) => {
    const read = readOperation(typed);
    return read !== null && !read.letter && read.op === step.op && read.n === step.n;
  };

  stepMake();

  // --- 1. Make the chain ----------------------------------------------------
  function stepMake(): void {
    frame.setStep(1, tx.make);
    const inputs = [opInput(1), opInput(2)];
    const forward = row([value(x), arrow('→'), box(inputs[0]), arrow('→'), box(inputs[1]), arrow('→'), value(result)]);
    board.append(forward);
    frame.checkForm(() => {
      if (inputs.some((i) => readOperation(i.value) === null)) {
        inputs.filter((i) => readOperation(i.value) === null).forEach((i) => i.classList.add('wrong'));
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
      forward.replaceChildren(value(x), arrow('→'), box(stepText(first)), arrow('→'), box(stepText(second)), arrow('→'), value(result));
      stepReverse();
    });
  }

  // --- 2. Turn the chain around --------------------------------------------
  function stepReverse(): void {
    frame.setStep(2, tx.reverse);
    const inputs = [opInput(1), opInput(2)];
    const middle = value('…');
    const reverse = row([value(x), arrow('←'), box(inputs[0]), arrow('←'), middle, arrow('←'), box(inputs[1]), arrow('←'), value(result)]);
    board.append(reverse);
    frame.checkForm(() => {
      const wrong = inputs.filter((input, i) => !same(input.value, back[i]));
      if (wrong.length > 0) {
        wrong.forEach((i) => i.classList.add('wrong'));
        markWrong(wrong[0]);
        frame.tip(inputs.some((i) => readOperation(i.value) === null) ? tx.unreadableStep : tx.wrongReverse);
        return;
      }
      inputs[0].replaceWith(stepText(back[0]));
      inputs[1].replaceWith(stepText(back[1]));
      stepBack(middle);
    });
  }

  // --- 3. Calculate back ------------------------------------------------------
  function stepBack(middle: HTMLElement): void {
    frame.setStep(3, tx.back(result));
    const input = numberInput(tx.between);
    middle.replaceChildren(input);
    middle.classList.add('open');
    frame.checkForm(() => {
      if (parseNumber(input.value) !== between) {
        markWrong(input);
        frame.tip(tx.calcHint(`${result} ${stepText(back[1])}`));
        return;
      }
      middle.replaceChildren(num(between));
      middle.classList.remove('open');
      stepAnswer();
    });
  }

  // --- 4. The answer -----------------------------------------------------------
  function stepAnswer(): void {
    frame.setStep(4, tx.answer);
    const input = numberInput(texts.equations.answer(x, '…'));
    const line = el('p', 'formula-line');
    line.append(...parts([x, '=', input]));
    board.append(line);
    frame.checkForm(() => {
      if (parseNumber(input.value) !== p.answer) {
        markWrong(input);
        frame.tip(tx.calcHint(`${num(between)} ${stepText(back[0])}`));
        return;
      }
      line.replaceChildren(...parts([x, '=', num(p.answer)]));
      line.classList.add('filled');
      frame.finish();
    });
  }
}
