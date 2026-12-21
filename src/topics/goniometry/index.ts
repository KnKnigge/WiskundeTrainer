import type { LevelId } from '../../core/levels';
import type { Topic, TopicMethod, TopicOption } from '../../core/topic';
import { checkGoniometry } from './check';
import { renderGoniometryExplanation } from './explain';
import { goniometryFeedback } from './feedback';
import { goniometryFigure } from './figure';
import { generateGoniometry, TAN_ONLY_LEVELS } from './generator';
import { goniometryAnswerText, goniometryPrompt } from './text';
import type { GonioMistakeCode, GonioProblem } from './types';

/** SOL CAL TOA with the explanation steps FIRMA: 3 and 4 Kader, 3 and 4 Mavo. */
const solCalToa: TopicMethod<GonioProblem, GonioMistakeCode> = {
  id: 'sol-cal-toa',
  name: (texts) => texts.goniometry.methods['sol-cal-toa'],
  check: (problem, input) => checkGoniometry(problem, input),
  feedback: goniometryFeedback,
  explain: renderGoniometryExplanation,
};

/** "Sine, cosine and tangent mixed" or "only tangent": 4th year only (3rd year does only tangent). */
const ratiosOption: TopicOption = {
  id: 'ratios',
  label: (t) => t.goniometry.options.ratios,
  choices: [
    { id: 'all', label: (t) => t.goniometry.options.ratiosAll },
    { id: 'tan', label: (t) => t.goniometry.options.ratiosTan },
  ],
};

/** Angles and sides mixed (default), only angles, only sides. */
const targetOption: TopicOption = {
  id: 'target',
  label: (t) => t.goniometry.options.target,
  choices: [
    { id: 'both', label: (t) => t.goniometry.options.targetBoth },
    { id: 'angle', label: (t) => t.goniometry.options.targetAngle },
    { id: 'side', label: (t) => t.goniometry.options.targetSide },
  ],
};

const OPTIONS: Partial<Record<LevelId, TopicOption[]>> = {
  '3-kader': [targetOption],
  '4-kader': [ratiosOption, targetOption],
  '3-mavo': [targetOption],
  '4-mavo': [ratiosOption, targetOption],
};

export const goniometryTopic: Topic<GonioProblem, GonioMistakeCode> = {
  id: 'goniometrie',
  // 3rd year: only tangent, so the topic is called "Tangens" (decision of the teacher).
  title: (texts, level) => (level && TAN_ONLY_LEVELS.includes(level) ? texts.goniometry.titleTan : texts.goniometry.title),
  summary: (texts, level) => (TAN_ONLY_LEVELS.includes(level) ? texts.goniometry.summaryTan : texts.goniometry.summary),
  generate: generateGoniometry,
  options: (level) => OPTIONS[level] ?? [],
  prompt: goniometryPrompt,
  answerText: goniometryAnswerText,
  mistakeName: (code, texts) => texts.goniometry.mistakeNames[code],
  figure: goniometryFigure,
  methods: [solCalToa],
  // 3 Kader and 3 Mavo: tangent; 4 Kader and 4 Mavo: all three. Havo follows later.
  defaultMethod: {
    '1-kader': null,
    '2-kader': null,
    '3-kader': solCalToa.id,
    '4-kader': solCalToa.id,
    '1-mavo': null,
    '2-mavo': null,
    '3-mavo': solCalToa.id,
    '4-mavo': solCalToa.id,
    '1-havo': null,
    '2-havo': null,
    '3-havo': null,
    '4-havo': null,
    '5-havo': null,
  },
};
