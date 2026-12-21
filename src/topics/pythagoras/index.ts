import type { Topic, TopicMethod } from '../../core/topic';
import { formatNumber } from '../../core/parse-number';
import { checkPythagoras } from './check';
import { renderPythagorasExplanation } from './explain';
import { renderPythagorasFormulaExplanation } from './explain-formula';
import { pythagorasFeedback } from './feedback';
import { pythagorasFigure } from './figure';
import { generatePythagoras } from './generator';
import { pythagorasPrompt } from './text';
import type { MistakeCode, PythagorasProblem } from './types';

/** Both methods recognise the same mistakes from the final answer. */
const check: TopicMethod<PythagorasProblem, MistakeCode>['check'] = (problem, input) => {
  const result = checkPythagoras(problem, input);
  if (result.status === 'incorrect') return { status: 'incorrect', mistake: result.mistake };
  return { status: result.status };
};

/** Method "squares table" (kwadratenschema): Kader, Mavo and 2 Havo. */
const squaresTable: TopicMethod<PythagorasProblem, MistakeCode> = {
  id: 'squares-table',
  name: (texts) => texts.pythagoras.methods['squares-table'],
  check,
  feedback: (problem, mistake, texts) => pythagorasFeedback(problem, mistake, texts.pythagoras.tips),
  explain: renderPythagorasExplanation,
};

/** Method "formula" rhz² + rhz² = lz², no table: 3, 4 and 5 Havo. */
const formula: TopicMethod<PythagorasProblem, MistakeCode> = {
  id: 'formula',
  name: (texts) => texts.pythagoras.methods.formula,
  check,
  feedback: (problem, mistake, texts) => pythagorasFeedback(problem, mistake, texts.pythagoras.formulaTips),
  explain: renderPythagorasFormulaExplanation,
};

export const pythagorasTopic: Topic<PythagorasProblem, MistakeCode> = {
  id: 'pythagoras',
  title: (texts) => texts.pythagoras.title,
  generate: generatePythagoras,
  prompt: pythagorasPrompt,
  answerText: (p) => `${p.asked} = ${formatNumber(p.answer)} ${p.unit}`,
  mistakeName: (code, texts) => texts.pythagoras.mistakeNames[code],
  figure: (p) => pythagorasFigure(p, `Driehoek ${p.vertices.join('')}`),
  methods: [squaresTable, formula],
  // Not in the first years (decision of the teacher).
  defaultMethod: {
    '1-kader': null,
    '2-kader': squaresTable.id,
    '3-kader': squaresTable.id,
    '4-kader': squaresTable.id,
    '1-mavo': null,
    '2-mavo': squaresTable.id,
    '3-mavo': squaresTable.id,
    '4-mavo': squaresTable.id,
    '1-havo': null,
    '2-havo': squaresTable.id,
    '3-havo': formula.id,
    '4-havo': formula.id,
    '5-havo': formula.id,
  },
};
