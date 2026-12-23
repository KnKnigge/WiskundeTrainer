import type { LevelId } from '../../core/levels';
import type { Topic, TopicMethod, TopicOption } from '../../core/topic';
import { asksFraction, checkNumbers } from './check';
import { renderNumbersExplanation } from './explain';
import { generateNumbers, PART_ROUND, partsOf } from './generator';
import { numbersAnswerText, numbersFeedback, numbersPrompt } from './text';
import type { NumMistakeCode, NumProblem } from './types';

const steps: TopicMethod<NumProblem, NumMistakeCode> = {
  id: 'steps',
  name: (texts) => texts.numbers.methods.steps,
  check: checkNumbers,
  feedback: numbersFeedback,
  explain: renderNumbersExplanation,
};

const partOption = (level: LevelId): TopicOption => ({
  id: 'part',
  label: (t) => t.numbers.options.label,
  choices: (['all', ...partsOf(level)] as const).map((id) => ({ id, label: (t) => t.numbers.options[id] })),
});

/** Rekenen met getallen: 1 Kader, 1 Mavo (the same) and 1 Havo (decisions of the teacher, 23 Dec 2026). */
export const numbersTopic: Topic<NumProblem, NumMistakeCode> = {
  id: 'getallen',
  title: (texts) => texts.numbers.title,
  summary: (texts, level) => (level === '1-havo' ? texts.numbers.summaryHavo : texts.numbers.summary),
  generate: generateNumbers,
  options: (level) => (partsOf(level).length > 0 ? [partOption(level)] : []),
  roundLength: (_level, choices) => (choices.part !== undefined && choices.part !== 'all' ? PART_ROUND : null),
  prompt: numbersPrompt,
  // A fraction needs a slash and a space.
  keyboard: (problem) => (asksFraction(problem) ? 'text' : 'decimal'),
  answerFields: (problem, texts) =>
    asksFraction(problem) ? { kind: 'fraction', example: texts.numbers.fractionExample, unreadable: texts.numbers.unreadableFraction } : null,
  answerText: numbersAnswerText,
  mistakeName: (code, texts) => texts.numbers.mistakeNames[code],
  figure: () => null,
  methods: [steps],
  defaultMethod: {
    '1-kader': steps.id,
    '2-kader': null,
    '3-kader': null,
    '4-kader': null,
    '1-mavo': steps.id,
    '2-mavo': null,
    '3-mavo': null,
    '4-mavo': null,
    '1-havo': steps.id,
    '2-havo': null,
    '3-havo': null,
    '4-havo': null,
    '5-havo': null,
  },
};
