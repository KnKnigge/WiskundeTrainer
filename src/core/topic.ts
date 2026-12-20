/**
 * What every topic (Pythagoras, goniometry, ...) provides to the practice
 * screen. A new topic implements this interface and is added to the registry.
 */
import type { Texts } from '../i18n/nl';
import type { LevelId } from './levels';
import type { Rng } from './random';

export type TopicCheckResult<Code extends string = string> =
  | { status: 'correct' }
  | { status: 'incorrect'; mistake: Code | null }
  | { status: 'unreadable' };

export interface Topic<Problem, Code extends string = string> {
  id: string;
  title(texts: Texts): string;
  generate(level: LevelId, rng: Rng): Problem;
  check(problem: Problem, input: string): TopicCheckResult<Code>;
  /** Tip after a wrong answer; `mistake` is null when it was not recognised. */
  feedback(problem: Problem, mistake: Code | null, texts: Texts): string;
  /** Exercise text, one string per sentence/line. */
  prompt(problem: Problem, texts: Texts): string[];
  /** The correct answer as shown to the student, e.g. "PR = 6,5 cm". */
  answerText(problem: Problem, texts: Texts): string;
  mistakeName(code: Code, texts: Texts): string;
  /** Drawing of the exercise, or null when there is none. */
  figure(problem: Problem, texts: Texts): SVGSVGElement | null;
  /**
   * Explanation mode: render the step-by-step explanation of `problem` into
   * `container`. When the student is done, call `onDone`, which returns the
   * "next" button to place at the end.
   */
  explain(
    problem: Problem,
    texts: Texts,
    container: HTMLElement,
    intro: string,
    onDone: (buttonText: string) => HTMLButtonElement,
  ): void;
}
