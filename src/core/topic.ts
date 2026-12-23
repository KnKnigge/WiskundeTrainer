/**
 * What every topic (Pythagoras, goniometry, ...) provides to the practice
 * screen. A new topic implements this interface and is added to the registry.
 *
 * Levels and methods are two separate choices (CLAUDE.md, paragraph 3):
 * - the level decides which exercises are generated (`generate`);
 * - the method decides the tips and the explanation mode (`TopicMethod`).
 * Every level has a default method per topic. The student cannot pick another
 * one yet; `pickMethod` is ready for it.
 *
 * A topic can be missing at a level (default method null): its card is then
 * hidden on the start screen. A topic can also offer choices that change the
 * exercises (e.g. "only angles"); the student makes them before starting.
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

/** A choice the student makes before practising, e.g. "what do you want to calculate?". */
export interface TopicOption {
  /** Id in English, e.g. "target". */
  id: string;
  label(texts: Texts): string;
  /** The possible answers; the first one is the default. */
  choices: { id: string; label(texts: Texts): string }[];
}

/**
 * Extra answer fields. The page joins the values with a new line for `check`.
 * - "more": one field and a button that adds a second one ("Nog een oplossing");
 * - "compare": buttons with the signs of an inequality and one field; joined as "x < 8";
 * - "fraction": one field for a fraction, with an example of how to type it;
 * - "point": one field for a whole point, "(2, 32)", with its own hint when it cannot be read.
 */
export type AnswerFields =
  | { kind: 'more'; button: string; label: string }
  | { kind: 'compare'; letter: string; signs: string[]; label: string; names: Record<string, string>; unreadable: string }
  | { kind: 'fraction'; example: string; unreadable: string }
  | { kind: 'point'; unreadable: string };

/** The student's choices: option id -> choice id. */
export type TopicChoices = Record<string, string>;

export interface Topic<Problem, Code extends string = string> {
  id: string;
  /** Name of the topic; it may differ per level (e.g. "Tangens" in the 3rd year). */
  title(texts: Texts, level?: LevelId): string;
  /** Short description on the start screen, when it differs per level. */
  summary?(texts: Texts, level: LevelId): string;
  /** Make a new exercise for this level, with the student's choices. */
  generate(level: LevelId, rng: Rng, choices: TopicChoices): Problem;
  /** Choices before practising at this level (none: start right away). */
  options?(level: LevelId): TopicOption[];
  /** Exercises before the evaluation; null or missing: the usual 10. */
  roundLength?(level: LevelId, choices: TopicChoices): number | null;
  /** Exercise text, one string per sentence/line. */
  prompt(problem: Problem, texts: Texts): string[];
  /**
   * Keyboard for the answer on a phone. Default "decimal" (digits and comma);
   * "text" when a minus sign may be needed ("decimal" has none on every phone).
   */
  keyboard?(problem: Problem): 'decimal' | 'text';
  /** More than one answer field; null or missing: a single field. */
  answerFields?(problem: Problem, texts: Texts): AnswerFields | null;
  /** The correct answer as shown to the student, e.g. "PR = 6,5 cm". */
  answerText(problem: Problem, texts: Texts): string;
  mistakeName(code: Code, texts: Texts): string;
  /** Drawing of the exercise, or null when there is none. */
  figure(problem: Problem, texts: Texts): SVGSVGElement | null;
  /** All methods of this topic (start with one; more can be added later). */
  methods: TopicMethod<Problem, Code>[];
  /** The default method id for every level; null: the topic is not offered at that level. */
  defaultMethod: Record<LevelId, string | null>;
}

/** True when the topic is offered at this level. */
export function isAvailable(topic: Topic<any, any>, level: LevelId): boolean {
  return topic.defaultMethod[level] !== null;
}

/**
 * The student's choices, completed with the default (first) choice for
 * options that are missing or no longer valid.
 */
export function completeChoices(options: TopicOption[], stored: TopicChoices): TopicChoices {
  const result: TopicChoices = {};
  for (const option of options) {
    const valid = option.choices.some((c) => c.id === stored[option.id]);
    result[option.id] = valid ? stored[option.id] : option.choices[0].id;
  }
  return result;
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
