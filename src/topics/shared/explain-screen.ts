/**
 * The screen of every explanation mode: intro, exercise, step label, question,
 * the board (the written work), the work area with "Controleer" or choices,
 * and the feedback.
 *
 * After two mistakes in the same step a text appears with where to find help,
 * and a button to skip the explanation (decision of the teacher). The student
 * can keep trying.
 */
import type { Texts } from '../../i18n/nl';
import { el } from './explain-dom';
import { fillText } from './math-text';

/** Mistakes in one step before the help and the skip button appear. */
export const HELP_AFTER_MISTAKES = 2;

export interface ExplainScreen {
  card: HTMLDivElement;
  /** The written work, growing line by line. */
  board: HTMLDivElement;
  work: HTMLDivElement;
  /** Start step n (or a new question in it). */
  setStep(n: number, label: string, question: string): void;
  /** A new question within the same step. */
  ask(question: string): void;
  /** Tip after a mistake. */
  tip(text: string): void;
  clearFeedback(): void;
  /** A "Controleer" button; Enter in any input on the board checks too. */
  checkForm(onCheck: () => void): void;
  /** Closing message and the button to the next exercise. */
  finish(): void;
}

export interface ExplainScreenOptions {
  texts: Texts;
  container: HTMLElement;
  intro: string;
  /** The exercise text, one string per line. */
  prompt: string[];
  /** Shown between the intro and the exercise text, e.g. the figure. */
  top?: Element[];
  boardClass?: string;
  /** Makes a button that goes on to the next exercise. */
  onDone(buttonText: string): HTMLButtonElement;
}

export function createExplainScreen(options: ExplainScreenOptions): ExplainScreen {
  const t = options.texts.practice;
  const card = el('div', 'card explain');
  const prompt = el('p', 'prompt');
  for (const line of options.prompt) prompt.append(el('span', '', line));
  const stepLabel = el('p', 'step-label');
  const instruction = el('p', 'instruction');
  const board = el('div', `board ${options.boardClass ?? ''}`.trim());
  const work = el('div', 'work');
  const feedback = el('div', 'feedback');
  feedback.setAttribute('role', 'status');
  const help = el('div', 'explain-help');
  help.setAttribute('role', 'status');
  card.append(el('p', 'intro', options.intro), ...(options.top ?? []), prompt, stepLabel, instruction, board, work, feedback, help);
  options.container.replaceChildren(card);

  let step = 0;
  let mistakes = 0;
  /** "Controleer" without anything filled in is no attempt. */
  let nothingFilledIn = false;

  const clearFeedback = () => {
    feedback.className = 'feedback';
    feedback.textContent = '';
  };
  const ask = (question: string) => {
    fillText(instruction, question);
    work.replaceChildren();
    clearFeedback();
  };
  const showHelp = () => {
    if (help.hasChildNodes()) return;
    const skip = options.onDone(t.explanationSkip);
    skip.className = 'btn';
    help.append(el('p', '', t.explanationHelp), skip);
  };

  return {
    card,
    board,
    work,
    setStep(n, label, question) {
      if (n !== step) {
        step = n;
        mistakes = 0;
        help.replaceChildren();
      }
      stepLabel.textContent = label;
      ask(question);
    },
    ask,
    tip(text) {
      feedback.className = 'feedback tip';
      fillText(feedback, text);
      if (nothingFilledIn) return;
      mistakes++;
      if (mistakes >= HELP_AFTER_MISTAKES) showHelp();
    },
    clearFeedback,
    checkForm(onCheck) {
      const form = el('form', 'check-form');
      form.noValidate = true;
      form.id = `check-${Math.random().toString(36).slice(2)}`;
      const button = el('button', 'btn primary', t.check);
      button.type = 'submit';
      form.append(button);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const inputs = [...board.querySelectorAll('input')];
        inputs.forEach((i) => i.classList.remove('wrong'));
        nothingFilledIn = inputs.every((i) => !i.value.trim());
        onCheck();
        nothingFilledIn = false;
      });
      work.replaceChildren(form);
      const inputs = board.querySelectorAll('input');
      inputs.forEach((i) => i.setAttribute('form', form.id));
      inputs[0]?.focus();
    },
    finish() {
      work.replaceChildren();
      help.replaceChildren();
      stepLabel.textContent = '';
      instruction.textContent = '';
      feedback.className = 'feedback good';
      feedback.textContent = t.explanationDone;
      const next = options.onDone(t.next);
      card.append(next);
      next.focus();
    },
  };
}
