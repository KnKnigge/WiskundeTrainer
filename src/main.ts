/**
 * Start screen: font, level choice (stored locally) and topic buttons.
 */
import '@fontsource-variable/bricolage-grotesque';
import './styles/base.css';
import { LEVELS, TRACKS, trackOf, type LevelId } from './core/levels';
import { loadLevel, saveLevel } from './core/storage';
import { isAvailable } from './core/topic';
import { nl } from './i18n/nl';
import { TOPICS } from './topics/registry';
import { registerServiceWorker } from './pwa/register';

registerServiceWorker();

// One button per school type (Kader, Mavo, Havo), each a drop-down list of
// its years, made from the list of levels and the language file. The button
// of the chosen level shows that level ("3 Mavo") and is highlighted.
const levelGroup = document.querySelector<HTMLElement>('.levels')!;
const selects = TRACKS.map((track) => {
  const wrap = document.createElement('label');
  wrap.className = 'level-pick';
  const select = document.createElement('select');
  select.dataset.track = track;
  select.setAttribute('aria-label', nl.tracks[track]);
  const placeholder = new Option(nl.tracks[track], '');
  placeholder.hidden = true;
  select.append(placeholder);
  for (const level of LEVELS.filter((l) => trackOf(l) === track)) select.append(new Option(nl.levels[level], level));
  wrap.append(select);
  levelGroup.append(wrap);
  return select;
});

// Topic cards are hidden at levels where the topic is not offered: playable
// topics (links with data-topic-id) by the topic itself, coming topics
// (buttons with data-tracks) by school type.
const topicLinks = document.querySelectorAll<HTMLAnchorElement>('a.row[data-topic-id]');
const comingTopics = document.querySelectorAll<HTMLElement>('.row[data-tracks]');

function setLevel(level: LevelId): void {
  for (const select of selects) {
    const mine = select.dataset.track === trackOf(level);
    select.value = mine ? level : '';
    select.parentElement!.classList.toggle('chosen', mine);
  }
  topicLinks.forEach((link) => {
    const topic = TOPICS[link.dataset.topicId!];
    link.hidden = !topic || !isAvailable(topic, level);
  });
  comingTopics.forEach((row) => {
    row.hidden = !row.dataset.tracks!.split(' ').includes(trackOf(level));
  });
}

setLevel(loadLevel());
selects.forEach((select) => {
  select.addEventListener('change', () => {
    const level = select.value as LevelId;
    setLevel(level);
    saveLevel(level);
  });
});

// Topics that are not playable yet (buttons) show a short message;
// playable topics are links to the practice screen.
const toast = document.getElementById('toast')!;
let toastTimer: number | undefined;
document.querySelectorAll<HTMLButtonElement>('button.row').forEach((row) => {
  row.addEventListener('click', () => {
    toast.textContent = nl.home.notYetAvailable(row.dataset.topic ?? '');
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3500);
  });
});
