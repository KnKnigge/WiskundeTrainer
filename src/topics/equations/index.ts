import type { Topic, TopicMethod } from '../../core/topic';
import { checkEquation } from './check';
import { renderBalanceExplanation } from './explain-balance';
import { renderChainExplanation } from './explain-chain';
import { equationFeedback } from './feedback';
import { CHAIN_LEVELS, generateEquation } from './generator';
import { equationAnswerText, equationPrompt } from './text';
import type { EqMistakeCode, EqProblem } from './types';

/** Explanation that fits the kind of exercise (chain or balance). */
const explain: TopicMethod<EqProblem, EqMistakeCode>['explain'] = (problem, texts, container, intro, onDone) =>
  problem.kind === 'chain'
    ? renderChainExplanation(problem, texts, container, intro, onDone)
    : renderBalanceExplanation(problem, texts, container, intro, onDone);

/** 1 Kader and 1 Mavo: the arrow chain (pijlenketting). */
const arrowChain: TopicMethod<EqProblem, EqMistakeCode> = {
  id: 'arrow-chain',
  name: (texts) => texts.equations.methods['arrow-chain'],
  check: (problem, input) => checkEquation(problem, input),
  feedback: equationFeedback,
  explain,
};

/** 2 Kader and 2 Mavo: the balance method, also for the break-even point. */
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
  summary: (texts, level) => (CHAIN_LEVELS.includes(level) ? texts.equations.summaryChain : texts.equations.summaryBalance),
  generate: (level, rng) => generateEquation(level, rng),
  prompt: equationPrompt,
  // A solution of the balance method may be negative: keyboard with a minus sign.
  keyboard: (problem) => (problem.kind === 'balance' ? 'text' : 'decimal'),
  answerText: equationAnswerText,
  mistakeName: (code, texts) => texts.equations.mistakeNames[code],
  figure: () => null,
  methods: [arrowChain, balance],
  // First version: 1st and 2nd year Kader and Mavo. 3rd/4th year and Havo follow later.
  defaultMethod: {
    '1-kader': arrowChain.id,
    '2-kader': balance.id,
    '3-kader': null,
    '4-kader': null,
    '1-mavo': arrowChain.id,
    '2-mavo': balance.id,
    '3-mavo': null,
    '4-mavo': null,
    '1-havo': null,
    '2-havo': null,
    '3-havo': null,
    '4-havo': null,
    '5-havo': null,
  },
};
