import type { Topic, TopicMethod } from '../../core/topic';
import { formatNumber } from '../../core/parse-number';
import { checkPythagoras } from './check';
import { renderPythagorasExplanation } from './explain';
import { pythagorasFeedback } from './feedback';
import { pythagorasFigure } from './figure';
import { generatePythagoras } from './generator';
import { pythagorasPrompt } from './text';
import type { MistakeCode, PythagorasProblem } from './types';

/**
 * Method "squares table" (kwadratenschema), default for 3 Mavo.
 * A second method (e.g. the formula a² + b² = c² for 3 Havo) gets its own
 * object like this one, with its own tips and explanation mode.
 */
const squaresTable: TopicMethod<PythagorasProblem, MistakeCode> = {
  id: 'squares-table',
  name: (texts) => texts.pythagoras.methods['squares-table'],
  check: (problem, input) => {
    const result = checkPythagoras(problem, input);
    if (result.status === 'incorrect') return { status: 'incorrect', mistake: result.mistake };
    return { status: result.status };
  },
  feedback: pythagorasFeedback,
  explain: renderPythagorasExplanation,
};

export const pythagorasTopic: Topic<PythagorasProblem, MistakeCode> = {
  id: 'pythagoras',
  title: (texts) => texts.pythagoras.title,
  generate: generatePythagoras,
  prompt: pythagorasPrompt,
  answerText: (p) => `${p.asked} = ${formatNumber(p.answer)} ${p.unit}`,
  mistakeName: (code, texts) => texts.pythagoras.mistakeNames[code],
  figure: (p) => pythagorasFigure(p, `Driehoek ${p.vertices.join('')}`),
  methods: [squaresTable],
  defaultMethod: {
    '3-mavo': squaresTable.id,
  },
};
