/**
 * Practice screen: one topic, an endless stream of exercises.
 * Address: oefenen.html?onderwerp=<topic id>
 */
import '@fontsource-variable/bricolage-grotesque';
import '../styles/base.css';
import '../styles/practice.css';
import type { LevelId } from '../core/levels';
import { createRng } from '../core/random';
import { levelFromAddress, loadChoices, loadLevel, saveChoices } from '../core/storage';
import { completeChoices, isAvailable, pickMethod, type Topic, type TopicChoices } from '../core/topic';
import { nl } from '../i18n/nl';
import { TOPICS } from '../topics/registry';
import { PracticeSession } from './session';
import { registerServiceWorker } from '../pwa/register';

registerServiceWorker();

const t = nl.practice;

const topicId = new URLSearchParams(location.search).get('onderwerp') ?? '';
const topic = TOPICS[topicId];
const storedLevel = loadLevel();
const startLevel = storedLevel ?? levelFromAddress(location.search);
/** Back to the start screen; the level goes along when it could not be stored. */
const home = storedLevel || !startLevel ? './' : `./?niveau=${startLevel}`;
if (!topic || !startLevel || !isAvailable(topic, startLevel)) {
  location.replace('./');
} else {
  setup(topic, startLevel);
}

/** Choices before practising (if the topic has any at this level), then start. */
function setup<P, C extends string>(topic: Topic<P, C>, startLevel: LevelId): void {
  const title = topic.title(nl, startLevel);
  document.getElementById('title')!.textContent = title;
  const back = document.getElementById('back') as HTMLAnchorElement;
  back.textContent = t.back;
  back.href = home;
  document.title = `${title} · ${nl.appName}`;

  const options = topic.options?.(startLevel) ?? [];
  const choices = completeChoices(options, loadChoices(topic.id, startLevel));
  if (options.length === 0) {
    start(topic, startLevel, choices, false);
    return;
  }

  // While practising, "Terug" (and the back button of the browser) first goes
  // to this screen, so another part can be chosen.
  let practising = false;
  back.addEventListener('click', (event) => {
    if (!practising) return;
    event.preventDefault();
    history.back();
  });
  window.addEventListener('popstate', () => {
    practising = false;
    document.getElementById('counter')!.textContent = '';
    document.getElementById('view')!.replaceChildren(card);
    window.scrollTo({ top: 0 });
  });

  const card = el('div', 'card setup');
  for (const option of options) {
    const group = el('div', 'option');
    const heading = el('h2', '', option.label(nl));
    heading.id = `option-${option.id}`;
    const buttons = el('div', 'option-choices');
    buttons.setAttribute('role', 'group');
    buttons.setAttribute('aria-labelledby', heading.id);
    const all = option.choices.map((choice) => {
      const button = el('button', 'btn option-choice', choice.label(nl));
      button.type = 'button';
      button.addEventListener('click', () => {
        choices[option.id] = choice.id;
        all.forEach((b, i) => b.setAttribute('aria-pressed', String(option.choices[i].id === choice.id)));
      });
      button.setAttribute('aria-pressed', String(choices[option.id] === choice.id));
      buttons.append(button);
      return button;
    });
    group.append(heading, buttons);
    card.append(group);
  }
  const go = el('button', 'btn primary', t.start);
  go.type = 'button';
  go.addEventListener('click', () => {
    saveChoices(topic.id, startLevel, choices);
    practising = true;
    history.pushState(null, '');
    start(topic, startLevel, { ...choices }, true);
  });
  card.append(go);
  document.getElementById('view')!.replaceChildren(card);
}

function start<P, C extends string>(topic: Topic<P, C>, level: LevelId, choices: TopicChoices, focus: boolean): void {
  const method = pickMethod(topic, level);
  const session = new PracticeSession(topic, method, level, createRng(), choices);
  const view = document.getElementById('view')!;
  const counter = document.getElementById('counter')!;

  renderExercise(focus);

  function renderExercise(focus: boolean): void {
    counter.textContent = t.exerciseNumber(session.exerciseNumber, session.roundLength);
    const problem = session.current;

    const card = el('div', 'card');
    const figure = topic.figure(problem, nl);
    if (figure) card.append(figure);

    const prompt = el('p', 'prompt');
    for (const line of topic.prompt(problem, nl)) prompt.append(el('span', '', line));
    card.append(prompt);

    const form = el('form', 'answer-form');
    form.noValidate = true;
    const label = el('label', '', t.answerLabel);
    label.htmlFor = 'answer';
    const answerInput = (id: string, ariaLabel = '') => {
      const field = el('input');
      Object.assign(field, { id, type: 'text', inputMode: topic.keyboard?.(problem) ?? 'decimal', autocomplete: 'off' });
      field.setAttribute('enterkeyhint', 'done');
      if (ariaLabel) field.setAttribute('aria-label', ariaLabel);
      field.spellcheck = false;
      return field;
    };
    const fields = topic.answerFields?.(problem, nl) ?? null;
    const input = answerInput('answer');
    const inputs = [input];
    const checkButton = el('button', 'btn primary', t.check);
    checkButton.type = 'submit';
    const row = el('div', 'answer-row');
    row.append(input, checkButton);
    form.append(label);
    // Inequality: choose the sign with a button (hard to find on a phone).
    let sign = '';
    const signButtons: HTMLButtonElement[] = [];
    if (fields?.kind === 'compare') {
      const signs = el('div', 'sign-row');
      signs.setAttribute('role', 'group');
      signs.setAttribute('aria-label', fields.label);
      signs.append(el('span', 'sign-letter', fields.letter));
      for (const value of fields.signs) {
        const button = el('button', 'btn sign', value);
        button.type = 'button';
        button.setAttribute('aria-label', fields.names[value]);
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => {
          sign = value;
          signButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
          input.focus();
        });
        signButtons.push(button);
        signs.append(button);
      }
      form.append(signs);
    }
    form.append(row);
    // "Nog een oplossing": always offered, so it does not give away how many there are.
    let addButton: HTMLButtonElement | null = null;
    if (fields?.kind === 'more') {
      addButton = el('button', 'btn add-answer', `+ ${fields.button}`);
      addButton.type = 'button';
      addButton.addEventListener('click', () => {
        const second = answerInput('answer-2', fields.label);
        inputs.push(second);
        const extraRow = el('div', 'answer-row extra');
        // An invisible copy of the button keeps both fields equally wide.
        const spacer = el('span', 'btn primary spacer', t.check);
        spacer.setAttribute('aria-hidden', 'true');
        extraRow.append(second, spacer);
        addButton!.replaceWith(extraRow);
        second.focus();
      });
      form.append(addButton);
    }
    card.append(form);

    const feedback = el('div', 'feedback');
    feedback.setAttribute('role', 'status');
    card.append(feedback);

    const actions = el('div', 'actions');
    const explainButton = el('button', 'btn', t.explain);
    explainButton.type = 'button';
    const nextButton = el('button', 'btn primary', t.next);
    nextButton.type = 'button';
    nextButton.hidden = true;
    actions.append(nextButton, explainButton);
    card.append(actions);

    view.replaceChildren(card);
    if (focus) input.focus();

    const answer = () => topic.answerText(problem, nl);

    const show = (kind: 'good' | 'tip', strong: string, rest = '') => {
      feedback.className = `feedback ${kind}`;
      feedback.replaceChildren(el('strong', '', strong));
      if (rest) feedback.append(el('span', '', rest));
    };

    /** End of the exercise. Offer the explanation only after a wrong answer. */
    const finish = (offerExplanation: boolean) => {
      inputs.forEach((i) => (i.disabled = true));
      if (addButton) addButton.hidden = true;
      signButtons.forEach((b) => (b.disabled = true));
      checkButton.disabled = true;
      explainButton.hidden = !offerExplanation;
      explainButton.textContent = t.explainThis;
      nextButton.hidden = false;
      nextButton.focus();
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (session.done) return;
      const typed = inputs.map((i) => i.value).join('\n');
      // A sign typed in the field itself ("x < 8") is fine too.
      const outcome = session.submit(fields?.kind === 'compare' && !/[<>≤≥]/.test(typed) ? `${fields.letter} ${sign} ${typed}` : typed);
      switch (outcome.kind) {
        case 'unreadable':
          show('tip', fields && 'unreadable' in fields ? fields.unreadable : t.unreadable);
          input.focus();
          break;
        case 'correct':
          show('good', outcome.onRetry ? t.correctOnRetry : t.correct);
          finish(false);
          break;
        case 'retry':
          show('tip', method.feedback(problem, outcome.mistake, nl), t.tryAgain);
          input.select();
          break;
        case 'same':
          // The tip stays; the student has to change the answer.
          input.select();
          break;
        case 'wrong-final':
          show('tip', method.feedback(problem, outcome.mistake, nl), t.wrongAgain(answer()));
          finish(true);
          break;
      }
    });

    // Explanation of this exercise. Before the exercise is over this ends it
    // as wrong (only the first attempt counts).
    explainButton.addEventListener('click', () => {
      session.reveal();
      session.explanationShown();
      renderExplanation(problem, t.explanationIntro);
    });

    nextButton.addEventListener('click', proceed);
  }

  /** After an exercise (or explanation): explanation, evaluation or next exercise. */
  function proceed(): void {
    if (session.explanationDue) {
      session.explanationShown();
      renderExplanation(session.extraProblem(), t.explanationAuto);
    } else if (session.evaluationDue) {
      renderEvaluation();
    } else {
      session.next();
      renderExercise(true);
    }
  }

  function renderExplanation(problem: P, intro: string): void {
    counter.textContent = t.explanationTitle;
    method.explain(problem, nl, view, intro, (buttonText) => {
      const next = el('button', 'btn primary next-after-explain', buttonText);
      next.type = 'button';
      next.addEventListener('click', proceed);
      return next;
    });
    window.scrollTo({ top: 0 });
  }

  function renderEvaluation(): void {
    const e = session.evaluation();
    const ev = t.evaluation;
    const card = el('div', 'card eval');
    card.append(el('h2', '', ev.title), el('p', '', ev.score(e.good, e.total)));
    if (e.mistakes.length > 0) {
      card.append(el('p', '', ev.mistakesTitle));
      const list = el('ul');
      for (const m of e.mistakes) {
        list.append(el('li', '', `${topic.mistakeName(m.code, nl)}: ${ev.mistakeCount(m.count)}`));
      }
      card.append(list);
    } else {
      card.append(el('p', '', ev.noMistakes));
    }
    const actions = el('div', 'actions');
    const go = el('button', 'btn primary', ev.continue);
    go.type = 'button';
    const stop = el('a', 'btn', ev.stop);
    stop.href = home;
    actions.append(go, stop);
    card.append(actions);
    view.replaceChildren(card);
    go.focus();

    go.addEventListener('click', () => {
      session.next();
      renderExercise(true);
    });
  }
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
