/** The frame of an equations explanation: step label, question, board, work area and feedback. */
import type { Texts } from '../../i18n/nl';
import { el } from '../shared/explain-dom';
import { equationPrompt } from './text';
import type { EqProblem } from './types';

export type Part = string | Node;

export interface ExplainFrame {
  card: HTMLElement;
  /** The written work, growing line by line. */
  board: HTMLElement;
  setStep(n: number, instruction: string): void;
  /** A new question within the same step. */
  ask(instruction: string): void;
  tip(text: string): void;
  clearFeedback(): void;
  /** A "Controleer" button; Enter in any input on the board checks too. */
  checkForm(onCheck: () => void): void;
  /** Buttons to choose from; a wrong choice shows its tip, the right one runs `next`. */
  choose(options: { label: string; tip?: string }[], next: (index: number) => void): void;
  finish(): void;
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
  const card = el('div', 'card explain');
  const prompt = el('p', 'prompt');
  for (const line of equationPrompt(p, texts)) prompt.append(el('span', '', line));
  const stepLabel = el('p', 'step-label');
  const instruction = el('p', 'instruction');
  const board = el('div', 'board eq-board');
  const work = el('div', 'work');
  const feedback = el('div', 'feedback');
  feedback.setAttribute('role', 'status');
  card.append(el('p', 'intro', intro), prompt, stepLabel, instruction, board, work, feedback);
  container.replaceChildren(card);

  const clearFeedback = () => {
    feedback.className = 'feedback';
    feedback.textContent = '';
  };
  return {
    card,
    board,
    setStep(n, text) {
      stepLabel.textContent = tx.step(n, totalSteps);
      instruction.textContent = text;
      work.replaceChildren();
      clearFeedback();
    },
    ask(text) {
      instruction.textContent = text;
      work.replaceChildren();
      clearFeedback();
    },
    tip(text) {
      feedback.className = 'feedback tip';
      feedback.textContent = text;
    },
    clearFeedback,
    checkForm(onCheck) {
      const form = el('form', 'check-form');
      form.noValidate = true;
      form.id = `check-${Math.random().toString(36).slice(2)}`;
      const button = el('button', 'btn primary', tx.check);
      button.type = 'submit';
      form.append(button);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        board.querySelectorAll('input').forEach((i) => i.classList.remove('wrong'));
        onCheck();
      });
      work.replaceChildren(form);
      board.querySelectorAll('input').forEach((i) => i.setAttribute('form', form.id));
      board.querySelector('input')?.focus();
    },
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
          feedback.className = 'feedback tip';
          feedback.textContent = option.tip;
        });
        group.append(button);
      });
      work.replaceChildren(group);
      group.querySelector('button')?.focus();
    },
    finish() {
      work.replaceChildren();
      stepLabel.textContent = '';
      instruction.textContent = '';
      feedback.className = 'feedback good';
      feedback.textContent = texts.practice.explanationDone;
      const next = onDone(texts.practice.next);
      card.append(next);
      next.focus();
    },
  };
}

/** Turn parts (text or nodes) into nodes. */
export function parts(items: Part[]): Node[] {
  return items.map((item) => (typeof item === 'string' ? el('span', '', item) : item));
}

/**
 * Read an operation typed by a student: "× 3", "x3", "*3", ": 4", "/4", "÷ 4",
 * "+ 5", "−5", "-9a", ": −6". Returns null when it cannot be read.
 */
export function readOperation(input: string, letter = ''): { op: '+' | '−' | '×' | '÷'; n: number; letter: string } | null {
  const text = input.replace(/\s+/g, '').replace(/[−–]/g, '-').toLowerCase();
  const match = text.match(/^([+\-×x*:/÷])(-?\d*)([a-z]?)$/);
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
