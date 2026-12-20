/**
 * Start screen: font, level choice (stored locally) and topic buttons.
 */
import '@fontsource-variable/bricolage-grotesque';
import { LEVELS, type LevelId } from './core/levels';
import { nl } from './i18n/nl';

const LEVEL_KEY = 'wiskunde-niveau';

const levelButtons = document.querySelectorAll<HTMLButtonElement>('.levels button');

function setLevel(level: LevelId): void {
  levelButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.level === level)));
}

function storedLevel(): LevelId {
  try {
    const value = localStorage.getItem(LEVEL_KEY);
    // Older versions stored "makkelijk" etc.; fall back to the first level.
    if (value && (LEVELS as readonly string[]).includes(value)) return value as LevelId;
  } catch {
    // localStorage can be unavailable (private mode); ignore.
  }
  return LEVELS[0];
}

setLevel(storedLevel());
levelButtons.forEach((b) => {
  b.addEventListener('click', () => {
    const level = b.dataset.level as LevelId;
    setLevel(level);
    try {
      localStorage.setItem(LEVEL_KEY, level);
    } catch {
      // ignore
    }
  });
});

// Topics are not playable yet: show a short message.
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
