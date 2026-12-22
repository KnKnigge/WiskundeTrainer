/** The frame of an equations explanation: the shared screen, plus choices between buttons. */
import type { Texts } from '../../i18n/nl';
import { el } from '../shared/explain-dom';
import { createExplainScreen, type ExplainScreen } from '../shared/explain-screen';
import { withoutFractions } from './fractions';
import { equationPrompt } from './text';
import type { EqProblem } from './types';

export type Part = string | Node;

export interface ExplainFrame extends Omit<ExplainScreen, 'setStep' | 'work'> {
  setStep(n: number, instruction: string): void;
  /** Buttons to choose from; a wrong choice shows its tip, the right one runs `next`. */
  choose(options: { label: string; tip?: string }[], next: (index: number) => void): void;
}

export function explainFrame(
  p: EqProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  totalSteps: number,
  onDone: (buttonText: string) => HTMLButtonElement,
): ExplainFrame {
  const tx = texts.equations.explain;
  const screen = createExplainScreen({ texts, container, intro, prompt: equationPrompt(p, texts), boardClass: 'eq-board', onDone });
  return {
    ...screen,
    setStep: (n, text) => screen.setStep(n, tx.step(n, totalSteps), text),
    choose(options, next) {
      const group = el('div', 'choice eq-choice');
      options.forEach((option, index) => {
        const button = el('button', 'btn', option.label);
        button.type = 'button';
        button.addEventListener('click', () => {
          if (option.tip === undefined) {
            next(index);
            return;
          }
          button.disabled = true;
          screen.tip(option.tip);
        });
        group.append(button);
      });
      screen.work.replaceChildren(group);
      group.querySelector('button')?.focus();
    },
  };
}

/** Turn parts (text or nodes) into nodes. */
export function parts(items: Part[]): Node[] {
  return items.map((item) => (typeof item === 'string' ? el('span', '', item) : item));
}

/**
 * Read an operation typed by a student: "× 3", "x3", "*3", ": 4", "/4", "÷ 4",
 * "+ 5", "−5", "-9a", ": −6", "− ½x", "÷ 1,5". Returns null when it cannot be read.
 */
export function readOperation(input: string, letter = ''): { op: '+' | '−' | '×' | '÷'; n: number; letter: string } | null {
  const text = withoutFractions(input).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.').toLowerCase();
  const match = text.match(/^([+\-×x*:/÷])(-?\d*(?:\.\d+)?)([a-z]?)$/);
  if (!match) return null;
  const [, sign, digits, typedLetter] = match;
  // "x3" means times 3, unless x is the letter of the equation ("-x").
  if (sign === 'x' && letter === 'x' && !digits) return null;
  const op = sign === '+' ? '+' : sign === '-' ? '−' : sign === ':' || sign === '/' || sign === '÷' ? '÷' : '×';
  if (digits === '' || digits === '-') {
    if (!typedLetter) return null;
    return { op, n: digits === '-' ? -1 : 1, letter: typedLetter };
  }
  return { op, n: Number(digits), letter: typedLetter };
}
