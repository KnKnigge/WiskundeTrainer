import type { LevelId } from '../../core/levels';
import type { Topic, TopicMethod, TopicOption } from '../../core/topic';
import { checkEquation } from './check';
import { renderBalanceExplanation } from './explain-balance';
import { renderChainExplanation } from './explain-chain';
import { renderClampExplanation, renderRootExplanation } from './explain-clamp';
import { renderQuadraticExplanation } from './explain-quadratic';
import { equationFeedback } from './feedback';
import { CHAIN_LEVELS, generateEquation, PART_ROUND, PARTS, THIRD_YEAR_LEVELS } from './generator';
import { clampGraph } from './graph';
import { equationAnswerText, equationPrompt, equationText } from './text';
import type { EqMistakeCode, EqProblem } from './types';

/** 3rd year: practise one part, or everything mixed (default). */
const partOption: TopicOption = {
  id: 'part',
  label: (t) => t.equations.options.part,
  choices: (['all', ...PARTS] as const).map((id) => ({ id, label: (t) => t.equations.options[id] })),
};
const isThirdYear = (level: LevelId) => THIRD_YEAR_LEVELS.includes(level);

/** Explanation that fits the kind of exercise. */
const explain: TopicMethod<EqProblem, EqMistakeCode>['explain'] = (problem, texts, container, intro, onDone) => {
  if (problem.kind === 'chain') renderChainExplanation(problem, texts, container, intro, onDone);
  else if (problem.kind === 'quadratic') renderQuadraticExplanation(problem, texts, container, intro, onDone);
  else if (problem.kind === 'clamp') renderClampExplanation(problem, texts, container, intro, onDone);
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
 * 2nd and 3rd year Kader and Mavo: the balance method, also for the
 * break-even point. The explanation of a quadratic equation uses the arrow
 * chain (3 Kader) or lets the student choose (3 Mavo), see explain-quadratic.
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
    return isThirdYear(level) ? texts.equations.summaryThirdYear : texts.equations.summaryBalance;
  },
  generate: generateEquation,
  options: (level) => (isThirdYear(level) ? [partOption] : []),
  // One part chosen: shorter rounds (decision of the teacher).
  roundLength: (level, choices) => (isThirdYear(level) && choices.part !== undefined && choices.part !== 'all' ? PART_ROUND : null),
  prompt: equationPrompt,
  // A solution of the balance method may be negative: keyboard with a minus sign.
  keyboard: (problem) => (['balance', 'quadratic', 'clamp'].includes(problem.kind) ? 'text' : 'decimal'),
  answerFields: (problem, texts) => {
    if (!isThirdYear(problem.level)) return null;
    const t = texts.equations;
    if (problem.kind === 'breakEven') return { kind: 'point', labels: t.pointLabels, unreadable: t.unreadablePoint };
    // Inklemmen asks for one solution, and says so.
    if (problem.kind === 'clamp' || problem.kind === 'root') return null;
    return { kind: 'more', button: t.addSolution, label: t.extraAnswerLabel };
  },
  answerText: equationAnswerText,
  mistakeName: (code, texts) => texts.equations.mistakeNames[code],
  figure: (problem, texts) =>
    problem.kind === 'clamp' && problem.side
      ? clampGraph(problem, texts.equations.explain.clamp.graphLabel(equationText(problem).split(' = ')[0])).svg
      : null,
  methods: [arrowChain, balance],
  // 1st to 3rd year Kader and Mavo. 4th year and Havo follow later.
  defaultMethod: {
    '1-kader': arrowChain.id,
    '2-kader': balance.id,
    '3-kader': balance.id,
    '4-kader': null,
    '1-mavo': arrowChain.id,
    '2-mavo': balance.id,
    '3-mavo': balance.id,
    '4-mavo': null,
    '1-havo': null,
    '2-havo': null,
    '3-havo': null,
    '4-havo': null,
    '5-havo': null,
  },
};
