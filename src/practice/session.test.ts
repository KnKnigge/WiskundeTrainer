import { describe, expect, it } from 'vitest';
import { equationsTopic } from '../topics/equations';
import { formatNumber } from '../core/parse-number';
import { createRng } from '../core/random';
import { pythagorasTopic } from '../topics/pythagoras';
import { pickMethod } from '../core/topic';
import { PracticeSession } from './session';

function newSession() {
  return new PracticeSession(pythagorasTopic, pickMethod(pythagorasTopic, '3-mavo'), '3-mavo', createRng(7));
}
const correct = (s: ReturnType<typeof newSession>) => formatNumber(s.current.answer);
const wrong = (s: ReturnType<typeof newSession>) => formatNumber(s.current.answer + 1000);

describe('PracticeSession', () => {
  it('a correct first attempt counts as correct', () => {
    const s = newSession();
    expect(s.submit(correct(s))).toEqual({ kind: 'correct', onRetry: false });
    expect(s.records).toEqual([{ firstAttemptCorrect: true, firstMistake: null }]);
    expect(s.wrongInARow).toBe(0);
  });

  it('unreadable input does not use up an attempt', () => {
    const s = newSession();
    expect(s.submit('geen idee')).toEqual({ kind: 'unreadable' });
    expect(s.attempt).toBe(1);
  });

  it('allows exactly one retry; correct on retry still counts as wrong', () => {
    const s = newSession();
    expect(s.submit(wrong(s)).kind).toBe('retry');
    expect(s.attempt).toBe(2);
    expect(s.submit(correct(s))).toEqual({ kind: 'correct', onRetry: true });
    expect(s.records[0].firstAttemptCorrect).toBe(false);
    expect(s.wrongInARow).toBe(1);
  });

  it('a second wrong answer ends the exercise', () => {
    const s = newSession();
    s.submit(wrong(s));
    expect(s.submit('9999').kind).toBe('wrong-final');
    expect(s.done).toBe(true);
  });

  it('the same wrong answer again (double click) does not use up the second attempt', () => {
    const s = newSession();
    const answer = wrong(s);
    s.submit(answer);
    expect(s.submit(` ${answer} `)).toEqual({ kind: 'same' });
    expect(s.done).toBe(false);
    expect(s.submit(correct(s))).toEqual({ kind: 'correct', onRetry: true });
    // The memory belongs to one exercise only.
    s.next();
    expect(s.submit('9999').kind).toBe('retry');
  });

  it('the extra explanation exercise is not the first exercise again', () => {
    let same = 0;
    for (let i = 0; i < 50; i++) {
      const s = new PracticeSession(pythagorasTopic, pickMethod(pythagorasTopic, '3-mavo'), '3-mavo', createRng());
      if (JSON.stringify(s.current) === JSON.stringify(s.extraProblem())) same++;
    }
    expect(same).toBe(0);
  });

  it('remembers the recognised mistake of the first attempt', () => {
    const s = newSession();
    const mistake = s.current.mistakes[0];
    expect(s.submit(formatNumber(mistake.value))).toEqual({ kind: 'retry', mistake: mistake.code });
    s.submit(correct(s));
    expect(s.records[0].firstMistake).toBe(mistake.code);
  });

  it('showing the answer counts as wrong', () => {
    const s = newSession();
    s.reveal();
    expect(s.records[0]).toEqual({ firstAttemptCorrect: false, firstMistake: null });
  });

  it('asks for the explanation after 3 wrong first attempts in a row', () => {
    const s = newSession();
    for (let i = 0; i < 3; i++) {
      expect(s.explanationDue).toBe(false);
      s.submit(wrong(s));
      s.submit(correct(s));
      if (i < 2) s.next();
    }
    expect(s.explanationDue).toBe(true);
    s.explanationShown();
    expect(s.explanationDue).toBe(false);
  });

  it('a correct first attempt resets the wrong-in-a-row count', () => {
    const s = newSession();
    s.reveal();
    s.next();
    s.reveal();
    s.next();
    s.submit(correct(s));
    expect(s.wrongInARow).toBe(0);
  });

  it('gives an evaluation after every 10 exercises', () => {
    const s = newSession();
    for (let i = 0; i < 10; i++) {
      if (i < 7) s.submit(correct(s));
      else s.submit(formatNumber(s.current.mistakes[0].value));
      if (!s.done) s.reveal();
      if (i < 9) {
        expect(s.evaluationDue).toBe(false);
        s.next();
      }
    }
    expect(s.evaluationDue).toBe(true);
    const e = s.evaluation();
    expect(e.good).toBe(7);
    expect(e.total).toBe(10);
    expect(e.mistakes.reduce((n, m) => n + m.count, 0)).toBe(3);
    expect(s.exerciseNumber).toBe(1);
  });
});

describe('Round length', () => {
  const evaluationAfter = (choices: Record<string, string>) => {
    const s = new PracticeSession(equationsTopic, pickMethod(equationsTopic, '3-mavo'), '3-mavo', createRng(3), choices);
    let n = 0;
    while (!s.evaluationDue) {
      if (n > 0) s.next();
      expect(s.exerciseNumber).toBe(++n);
      s.reveal();
    }
    expect(s.evaluation().total).toBe(n);
    s.next();
    expect(s.exerciseNumber).toBe(1);
    return n;
  };

  it('is 5 for one part of the equations and 10 for everything mixed', () => {
    expect(evaluationAfter({ part: 'clamp' })).toBe(5);
    expect(evaluationAfter({ part: 'all' })).toBe(10);
  });
});
