/** The shared explanation screen, with the helpers for exercises with numbers and fractions. */
import { parseNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import { el, markWrong, numberInput } from '../shared/explain-dom';
import { createExplainScreen, type ExplainScreen } from '../shared/explain-screen';
import { gcd, mixedText } from './rational';
import { numbersPrompt } from './text';
import type { NumProblem } from './types';

export interface NumbersFrame extends Omit<ExplainScreen, 'setStep' | 'work' | 'card'> {
  tx: Texts['numbers']['explain'];
  /** Without a total ("Stap 2") when it is not known beforehand. */
  setStep(n: number, question: string, total?: number): void;
  numInput(label: string): HTMLInputElement;
  read(input: HTMLInputElement): number | null;
  isValue(input: HTMLInputElement, value: number): boolean;
  /** A line on the board, made of texts and fields. */
  line(...parts: (string | Node)[]): HTMLParagraphElement;
  /** A fraction with a field (or text) above and below the line. */
  stacked(top: string | Node, bottom: string | Node): HTMLSpanElement;
  /** Every field has to have its value; then the fields become text and `next` runs. */
  require(fields: [HTMLInputElement, number][], hint: (first: HTMLInputElement) => string, next: () => void): void;
  /**
   * Simplify whole + n/d as far as possible (in more than one go is fine too).
   * Skipped when there is nothing to simplify. `next` gets the last n and d.
   */
  simplify(whole: number, n: number, d: number, step: number, total: number | undefined, next: (n: number, d: number) => void): void;
}

export function numbersFrame(
  p: NumProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: (buttonText: string) => HTMLButtonElement,
): NumbersFrame {
  const tx = texts.numbers.explain;
  const screen = createExplainScreen({ texts, container, intro, prompt: numbersPrompt(p, texts), boardClass: 'num-board', onDone });
  const read = (input: HTMLInputElement) => parseNumber(input.value);

  const frame: NumbersFrame = {
    ...screen,
    tx,
    setStep: (n, question, total) => screen.setStep(n, tx.step(n, total), question),
    numInput: (label) => numberInput(label),
    read,
    isValue(input, value) {
      const typed = read(input);
      return typed !== null && nearlyEqual(typed, value);
    },
    line(...parts) {
      const row = el('p', 'formula-line');
      for (const part of parts) if (part !== '') row.append(typeof part === 'string' ? el('span', '', part) : part);
      screen.board.append(row);
      return row;
    },
    stacked(top, bottom) {
      const node = el('span', 'frac');
      [top, bottom].forEach((part, i) => {
        const line = el('span', i === 0 ? 'frac-top' : 'frac-bottom');
        line.append(part);
        node.append(line);
      });
      return node;
    },
    require(fields, hint, next) {
      screen.checkForm(() => {
        const wrong = fields.filter(([input, value]) => !frame.isValue(input, value));
        if (wrong.length > 0) {
          wrong.forEach(([input]) => input.classList.add('wrong'));
          markWrong(wrong[0][0]);
          screen.tip(hint(wrong[0][0]));
          return;
        }
        fields.forEach(([input]) => input.replaceWith(input.value.trim().replace('.', ',')));
        next();
      });
    },
    simplify(whole, n, d, step, total, next) {
      if (gcd(n, d) === 1) {
        next(n, d);
        return;
      }
      frame.setStep(step, tx.simplify, total);
      ask(n, d);

      function ask(n: number, d: number): void {
        const [top, bottom] = [frame.numInput(tx.numerator), frame.numInput(tx.denominator)];
        const text = mixedText(whole, n, d);
        frame.line(text, '=', whole ? String(whole) : '', frame.stacked(top, bottom));
        screen.checkForm(() => {
          const [newN, newD] = [read(top), read(bottom)];
          const right = newN !== null && newD !== null && Number.isInteger(newN) && Number.isInteger(newD) && newD > 0 && newN * d === n * newD;
          if (!right || newD >= d) {
            [top, bottom].forEach((i) => i.classList.add('wrong'));
            markWrong(top);
            screen.tip(right ? tx.notSmaller : tx.wrongSimplify(text));
            return;
          }
          top.replaceWith(String(newN));
          bottom.replaceWith(String(newD));
          if (gcd(newN, newD) === 1) next(newN, newD);
          else {
            // Right, but not there yet.
            screen.ask(tx.simplifyMore);
            ask(newN, newD);
          }
        });
      }
    },
  };
  return frame;
}
