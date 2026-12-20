import { describe, expect, it } from 'vitest';
import { LEVELS } from '../core/levels';
import { pickMethod } from '../core/topic';
import { nl } from '../i18n/nl';
import { TOPICS } from './registry';

// Every topic must work for every level: a default method that exists,
// and exercises that can be generated (CLAUDE.md, paragraph 3).
describe('topics × levels', () => {
  for (const topic of Object.values(TOPICS)) {
    for (const level of LEVELS) {
      it(`${topic.id} / ${level}`, () => {
        const method = pickMethod(topic, level);
        expect(topic.methods).toContain(method);
        expect(method.name(nl)).toBeTruthy();
        expect(pickMethod(topic, level, 'does-not-exist')).toBe(method);
      });
    }
  }
});
