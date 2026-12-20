import type { Topic } from '../../core/topic';
import { formatNumber } from '../../core/parse-number';
import { checkPythagoras } from './check';
import { renderPythagorasExplanation } from './explain';
import { pythagorasFeedback } from './feedback';
import { pythagorasFigure } from './figure';
import { generatePythagoras } from './generator';
import { pythagorasPrompt } from './text';
import type { MistakeCode, PythagorasProblem } from './types';

export const pythagorasTopic: Topic<PythagorasProblem, MistakeCode> = {
  id: 'pythagoras',
  title: (texts) => texts.pythagoras.title,
  generate: generatePythagoras,
  check: (problem, input) => {
    const result = checkPythagoras(problem, input);
    if (result.status === 'incorrect') return { status: 'incorrect', mistake: result.mistake };
    return { status: result.status };
  },
  feedback: pythagorasFeedback,
  prompt: pythagorasPrompt,
  answerText: (p) => `${p.asked} = ${formatNumber(p.answer)} ${p.unit}`,
  mistakeName: (code, texts) => texts.pythagoras.mistakeNames[code],
  figure: (p) => pythagorasFigure(p, `Driehoek ${p.vertices.join('')}`),
  explain: renderPythagorasExplanation,
};
