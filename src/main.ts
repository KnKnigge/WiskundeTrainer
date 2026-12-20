/**
 * Start screen: font, level choice (stored locally) and topic buttons.
 */
import '@fontsource-variable/bricolage-grotesque';
import './styles/base.css';
import { LEVELS, type LevelId } from './core/levels';
import { loadLevel, saveLevel } from './core/storage';
import { isAvailable } from './core/topic';
import { nl } from './i18n/nl';
import { TOPICS } from './topics/registry';
import { registerServiceWorker } from './pwa/register';

registerServiceWorker();

// One button per level, made from the list of levels and the language file;
// one row per school year (the number in front of the level id).
const levelGroup = document.querySelector<HTMLElement>('.levels')!;
const rows = new Map<string, HTMLElement>();
const levelButtons = LEVELS.map((level) => {
  const year = level.split('-')[0];
  let row = rows.get(year);
  if (!row) {
    row = document.createElement('div');
    row.className = 'level-row';
    levelGroup.append(row);
    rows.set(year, row);
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.level = level;
  button.textContent = nl.levels[level];
  row.append(button);
  return button;
});

// Topic cards (links with data-topic-id) are hidden at levels where the
// topic is not offered.
const topicLinks = document.querySelectorAll<HTMLAnchorElement>('a.row[data-topic-id]');

function setLevel(level: LevelId): void {
  levelButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.level === level)));
  topicLinks.forEach((link) => {
    const topic = TOPICS[link.dataset.topicId!];
    link.hidden = !topic || !isAvailable(topic, level);
  });
}

setLevel(loadLevel());
levelButtons.forEach((b) => {
  b.addEventListener('click', () => {
    const level = b.dataset.level as LevelId;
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
