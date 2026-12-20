/**
 * What every topic (Pythagoras, goniometry, ...) provides to the practice
 * screen. A new topic implements this interface and is added to the registry.
 *
 * Levels and methods are two separate choices (CLAUDE.md, paragraph 3):
 * - the level decides which exercises are generated (`generate`);
 * - the method decides the tips and the explanation mode (`TopicMethod`).
 * Every level has a default method per topic; later the student may pick
 * another one (stored with saveMethod).
 */
import type { Texts } from '../i18n/nl';
import type { LevelId } from './levels';
import type { Rng } from './random';

export type TopicCheckResult<Code extends string = string> =
  | { status: 'correct' }
  | { status: 'incorrect'; mistake: Code | null }
  | { status: 'unreadable' };

/** One way of solving the exercises of a topic, with its own tips and explanation. */
export interface TopicMethod<Problem, Code extends string = string> {
  /** Id in English, e.g. "squares-table". The visible name lives in the language file. */
  id: string;
  name(texts: Texts): string;
  /** Check the answer and recognise common mistakes. */
  check(problem: Problem, input: string): TopicCheckResult<Code>;
  /** Tip after a wrong answer; `mistake` is null when it was not recognised. */
  feedback(problem: Problem, mistake: Code | null, texts: Texts): string;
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

export interface Topic<Problem, Code extends string = string> {
  id: string;
  title(texts: Texts): string;
  /** Make a new exercise for this level. */
  generate(level: LevelId, rng: Rng): Problem;
  /** Exercise text, one string per sentence/line. */
  prompt(problem: Problem, texts: Texts): string[];
  /** The correct answer as shown to the student, e.g. "PR = 6,5 cm". */
  answerText(problem: Problem, texts: Texts): string;
  mistakeName(code: Code, texts: Texts): string;
  /** Drawing of the exercise, or null when there is none. */
  figure(problem: Problem, texts: Texts): SVGSVGElement | null;
  /** All methods of this topic (start with one; more can be added later). */
  methods: TopicMethod<Problem, Code>[];
  /** The default method id for every level. */
  defaultMethod: Record<LevelId, string>;
}

/**
 * The method to use: the student's own choice when it is valid for this
 * topic, otherwise the default method of the level.
 */
export function pickMethod<P, C extends string>(
  topic: Topic<P, C>,
  level: LevelId,
  chosen: string | null = null,
): TopicMethod<P, C> {
  const byId = (id: string | null) => topic.methods.find((m) => m.id === id);
  const method = byId(chosen) ?? byId(topic.defaultMethod[level]);
  if (!method) throw new Error(`Topic ${topic.id} has no method for level ${level}`);
  return method;
}
