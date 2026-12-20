import { describe, expect, it } from 'vitest';
import { LEVELS } from '../core/levels';
import { createRng } from '../core/random';
import { completeChoices, isAvailable, pickMethod } from '../core/topic';
import { nl } from '../i18n/nl';
import { TOPICS } from './registry';

// Every topic must work for every level where it is offered: a default
// method that exists, valid choices and exercises that can be generated
// (CLAUDE.md, paragraph 3).
describe('topics × levels', () => {
  for (const topic of Object.values(TOPICS)) {
    for (const level of LEVELS) {
      if (!isAvailable(topic, level)) {
        it(`${topic.id} / ${level} is not offered`, () => {
          expect(() => pickMethod(topic, level)).toThrow();
          expect(topic.options?.(level) ?? []).toEqual([]);
        });
        continue;
      }
      it(`${topic.id} / ${level}`, () => {
        const method = pickMethod(topic, level);
        expect(topic.methods).toContain(method);
        expect(method.name(nl)).toBeTruthy();
        expect(pickMethod(topic, level, 'does-not-exist')).toBe(method);

        const options = topic.options?.(level) ?? [];
        for (const option of options) {
          expect(option.label(nl)).toBeTruthy();
          for (const choice of option.choices) expect(choice.label(nl)).toBeTruthy();
        }
        const choices = completeChoices(options, { nonsense: 'x' });
        const problem = topic.generate(level, createRng(1), choices);
        expect(topic.prompt(problem, nl).length).toBeGreaterThan(0);
        expect(topic.answerText(problem, nl)).toBeTruthy();
      });
    }
  }
});
