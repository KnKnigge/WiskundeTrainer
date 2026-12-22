import type { LevelId } from '../../core/levels';
import type { Topic, TopicMethod, TopicOption } from '../../core/topic';
import { checkEquation } from './check';
import { renderBalanceExplanation } from './explain-balance';
import { renderChainExplanation } from './explain-chain';
import { renderClampExplanation, renderDoubleExplanation, renderRootExplanation } from './explain-clamp';
import { renderQuadraticExplanation } from './explain-quadratic';
import { equationFeedback } from './feedback';
import { CHAIN_LEVELS, generateEquation, PART_LEVELS, PART_ROUND, partsOf } from './generator';
import { clampGraph, doubleGraph } from './graph';
import { doubleFormulas, equationAnswerText, equationPrompt, equationText } from './text';
import type { EqMistakeCode, EqProblem } from './types';

/** 3rd and 4th year: practise one part, or everything mixed (default). */
const partOption = (level: LevelId): TopicOption => ({
  id: 'part',
  label: (t) => t.equations.options.part,
  choices: (['all', ...partsOf(level)] as const).map((id) => ({ id, label: (t) => t.equations.options[id] })),
});
const hasParts = (level: LevelId) => PART_LEVELS.includes(level);

/** Explanation that fits the kind of exercise. */
const explain: TopicMethod<EqProblem, EqMistakeCode>['explain'] = (problem, texts, container, intro, onDone) => {
  if (problem.kind === 'chain') renderChainExplanation(problem, texts, container, intro, onDone);
  else if (problem.kind === 'quadratic') renderQuadraticExplanation(problem, texts, container, intro, onDone);
  else if (problem.kind === 'clamp') renderClampExplanation(problem, texts, container, intro, onDone);
  else if (problem.kind === 'double') renderDoubleExplanation(problem, texts, container, intro, onDone);
  else if (problem.kind === 'root') renderRootExplanation(problem, texts, container, intro, onDone);
  else renderBalanceExplanation(problem, texts, container, intro, onDone);
};

/** 1 Kader and 1 Mavo: the arrow chain (pijlenketting). */
const arrowChain: TopicMethod<EqProblem, EqMistakeCode> = {
  id: 'arrow-chain',
  name: (texts) => texts.equations.methods['arrow-chain'],
  check: (problem, input) => checkEquation(problem, input),
  feedback: equationFeedback,
  explain,
};

/**
 * 2nd to 4th year Kader and Mavo: the balance method, also for the
 * break-even point. The explanation of a quadratic equation uses the arrow
 * chain (Kader) or lets the student choose (Mavo), see explain-quadratic.
 */
const balance: TopicMethod<EqProblem, EqMistakeCode> = {
  id: 'balance',
  name: (texts) => texts.equations.methods.balance,
  check: (problem, input) => checkEquation(problem, input),
  feedback: equationFeedback,
  explain,
};

export const equationsTopic: Topic<EqProblem, EqMistakeCode> = {
  id: 'vergelijkingen',
  title: (texts) => texts.equations.title,
  summary: (texts, level) => {
    if (CHAIN_LEVELS.includes(level)) return texts.equations.summaryChain;
    return hasParts(level) ? texts.equations.summaryThirdYear : texts.equations.summaryBalance;
  },
  generate: generateEquation,
  options: (level) => (hasParts(level) ? [partOption(level)] : []),
  // One part chosen: shorter rounds (decision of the teacher).
  roundLength: (level, choices) => (hasParts(level) && choices.part !== undefined && choices.part !== 'all' ? PART_ROUND : null),
  prompt: equationPrompt,
  // A solution of the balance method may be negative: keyboard with a minus sign.
  // A point has brackets and a comma.
  keyboard: (problem) => ((problem.kind === 'breakEven' && problem.bothCoordinates) || ['balance', 'quadratic', 'clamp', 'double'].includes(problem.kind) ? 'text' : 'decimal'),
  answerFields: (problem, texts) => {
    if (!hasParts(problem.level)) return null;
    const t = texts.equations;
    if (problem.kind === 'breakEven') return { kind: 'point', unreadable: t.unreadablePoint };
    // Inklemmen asks for one solution, and says so.
    if (problem.kind === 'clamp' || problem.kind === 'double' || problem.kind === 'root') return null;
    return { kind: 'more', button: t.addSolution, label: t.extraAnswerLabel };
  },
  answerText: equationAnswerText,
  mistakeName: (code, texts) => texts.equations.mistakeNames[code],
  figure: (problem, texts) => {
    const tx = texts.equations.explain.clamp;
    if (problem.kind === 'clamp' && problem.side) return clampGraph(problem, tx.graphLabel(equationText(problem).split(' = ')[0])).svg;
    if (problem.kind === 'double') {
      const names = doubleFormulas(problem);
      return doubleGraph(problem, names, tx.graphsLabel(...names)).svg;
    }
    return null;
  },
  methods: [arrowChain, balance],
  // Kader and Mavo. Havo follows later.
  defaultMethod: {
    '1-kader': arrowChain.id,
    '2-kader': balance.id,
    '3-kader': balance.id,
    '4-kader': balance.id,
    '1-mavo': arrowChain.id,
    '2-mavo': balance.id,
    '3-mavo': balance.id,
    '4-mavo': balance.id,
    '1-havo': null,
    '2-havo': null,
    '3-havo': null,
    '4-havo': null,
    '5-havo': null,
  },
};
