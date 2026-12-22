/**
 * Practice session logic, independent of the screen, so it can be tested.
 *
 * Rules (CLAUDE.md, paragraphs 5 and 13):
 * - One topic, an endless stream of exercises.
 * - After a wrong answer the student may try once more, with a tip.
 * - Opening the explanation ends the exercise; it counts as wrong.
 * - Only the first attempt counts: an exercise is correct only when the
 *   first attempt is correct.
 * - After every round (10 exercises, or fewer when the topic says so): a short evaluation.
 * - After 3 exercises in a row with a wrong first attempt: explanation mode.
 */
import type { LevelId } from '../core/levels';
import { createRng, type Rng } from '../core/random';
import type { Topic, TopicChoices, TopicMethod } from '../core/topic';

export const BLOCK_SIZE = 10;
export const EXPLAIN_AFTER_WRONG_IN_A_ROW = 3;

export interface ExerciseRecord<Code extends string = string> {
  firstAttemptCorrect: boolean;
  /** The recognised mistake of the first attempt (null: correct, unrecognised or revealed). */
  firstMistake: Code | null;
}

export type SubmitOutcome<Code extends string = string> =
  | { kind: 'unreadable' }
  | { kind: 'correct'; onRetry: boolean }
  /** Wrong first attempt: show the tip, the student may try once more. */
  | { kind: 'retry'; mistake: Code | null }
  /** The same wrong answer once more (a double click): does not use up the second attempt. */
  | { kind: 'same' }
  /** Wrong second attempt: the exercise is over, show the answer. */
  | { kind: 'wrong-final'; mistake: Code | null };

export interface Evaluation<Code extends string = string> {
  good: number;
  total: number;
  /** Recognised mistakes in this block, most frequent first. */
  mistakes: { code: Code; count: number }[];
}

export class PracticeSession<Problem, Code extends string = string> {
  readonly records: ExerciseRecord<Code>[] = [];
  current: Problem;
  /** 1 or 2: which attempt the student is on. */
  attempt: 1 | 2 = 1;
  /** True once the current exercise is over (correct, second wrong, or revealed). */
  done = false;
  /** Exercises in a row with a wrong first attempt. */
  wrongInARow = 0;

  /** Exercises before the evaluation. */
  readonly roundLength: number;
  /** Own generator, so extra exercises do not disturb the spread of variants in a round. */
  private readonly extraRng = createRng();

  private firstAttempt: ExerciseRecord<Code> | null = null;
  private firstInput = '';

  constructor(
    private readonly topic: Topic<Problem, Code>,
    private readonly method: TopicMethod<Problem, Code>,
    private readonly level: LevelId,
    private readonly rng: Rng,
    private readonly choices: TopicChoices = {},
  ) {
    this.roundLength = topic.roundLength?.(level, choices) ?? BLOCK_SIZE;
    this.current = topic.generate(level, rng, choices);
  }

  /** Number of the current exercise within the round, starting at 1. Read it before the exercise is finished. */
  get exerciseNumber(): number {
    return (this.records.length % this.roundLength) + 1;
  }

  submit(input: string): SubmitOutcome<Code> {
    if (this.done) throw new Error('Exercise is already finished');
    if (this.attempt === 2 && input.trim() === this.firstInput) return { kind: 'same' };
    const result = this.method.check(this.current, input);
    if (result.status === 'unreadable') return { kind: 'unreadable' };

    if (result.status === 'correct') {
      const onRetry = this.attempt === 2;
      if (!onRetry) this.firstAttempt = { firstAttemptCorrect: true, firstMistake: null };
      this.finish();
      return { kind: 'correct', onRetry };
    }

    if (this.attempt === 1) {
      this.firstAttempt = { firstAttemptCorrect: false, firstMistake: result.mistake };
      this.firstInput = input.trim();
      this.attempt = 2;
      return { kind: 'retry', mistake: result.mistake };
    }
    this.finish();
    return { kind: 'wrong-final', mistake: result.mistake };
  }

  /** End the exercise as wrong (the student opened the explanation). */
  reveal(): void {
    if (this.done) return;
    if (!this.firstAttempt) this.firstAttempt = { firstAttemptCorrect: false, firstMistake: null };
    this.finish();
  }

  /** True when an evaluation is due (after every round of finished exercises). */
  get evaluationDue(): boolean {
    return this.done && this.records.length > 0 && this.records.length % this.roundLength === 0;
  }

  /** True when the explanation mode should start. */
  get explanationDue(): boolean {
    return this.wrongInARow >= EXPLAIN_AFTER_WRONG_IN_A_ROW;
  }

  /** Call after the explanation mode has been shown. */
  explanationShown(): void {
    this.wrongInARow = 0;
  }

  /** Evaluation of the last block of exercises. */
  evaluation(): Evaluation<Code> {
    const block = this.records.slice(-this.roundLength);
    const counts = new Map<Code, number>();
    for (const r of block) {
      if (r.firstMistake) counts.set(r.firstMistake, (counts.get(r.firstMistake) ?? 0) + 1);
    }
    return {
      good: block.filter((r) => r.firstAttemptCorrect).length,
      total: block.length,
      mistakes: [...counts].map(([code, count]) => ({ code, count })).sort((a, b) => b.count - a.count),
    };
  }

  /**
   * A separate exercise for the automatic explanation mode; it does not
   * count and does not replace the current exercise.
   */
  extraProblem(): Problem {
    return this.topic.generate(this.level, this.extraRng, this.choices);
  }

  /** Move on to a new exercise. */
  next(): void {
    if (!this.done) this.reveal();
    this.current = this.topic.generate(this.level, this.rng, this.choices);
    this.attempt = 1;
    this.done = false;
    this.firstAttempt = null;
  }

  private finish(): void {
    const record = this.firstAttempt!;
    this.records.push(record);
    this.wrongInARow = record.firstAttemptCorrect ? 0 : this.wrongInARow + 1;
    this.done = true;
  }
}
