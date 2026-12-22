/**
 * Start screen: font, level choice (stored locally) and topic buttons.
 */
import '@fontsource-variable/bricolage-grotesque';
import './styles/base.css';
import { LEVELS, TRACKS, trackOf, yearOf, type LevelId } from './core/levels';
import { levelFromAddress, loadLevel, saveLevel } from './core/storage';
import { isAvailable } from './core/topic';
import { nl } from './i18n/nl';
import { TOPICS } from './topics/registry';
import { registerServiceWorker } from './pwa/register';

registerServiceWorker();

// One button per school type (Kader, Mavo, Havo). A tap opens a small menu
// below it with a button per year (made from LEVELS and the language file);
// no pop-up of the phone. The button of the chosen level shows that level
// ("3 Mavo") and is highlighted. A new student has no level yet.
const levelGroup = document.querySelector<HTMLElement>('.levels')!;
const picks = TRACKS.map((track) => {
  const wrap = document.createElement('div');
  wrap.className = 'level-pick';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'track';
  button.setAttribute('aria-expanded', 'false');
  const menu = document.createElement('div');
  menu.className = 'year-menu';
  menu.id = `years-${track}`;
  menu.hidden = true;
  menu.setAttribute('role', 'group');
  menu.setAttribute('aria-label', nl.home.yearsOf(nl.tracks[track]));
  button.setAttribute('aria-controls', menu.id);
  const years = LEVELS.filter((l) => trackOf(l) === track).map((level) => {
    const year = document.createElement('button');
    year.type = 'button';
    year.dataset.level = level;
    year.textContent = nl.levels[level];
    year.addEventListener('click', () => {
      closeMenus();
      setLevel(level);
      saveLevel(level);
      button.focus();
    });
    menu.append(year);
    return year;
  });
  button.addEventListener('click', () => {
    const open = menu.hidden;
    closeMenus();
    if (open) {
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      (years.find((y) => y.getAttribute('aria-pressed') === 'true') ?? years[0]).focus();
    }
  });
  wrap.append(button, menu);
  levelGroup.append(wrap);
  return { track, wrap, button, menu, years };
});

function closeMenus(): void {
  for (const p of picks) {
    p.menu.hidden = true;
    p.button.setAttribute('aria-expanded', 'false');
  }
}
// Close the menu with a tap elsewhere or the Escape key.
document.addEventListener('click', (event) => {
  if (!(event.target as Element).closest('.level-pick')) closeMenus();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  // Back to the button of the menu that was open.
  picks.find((p) => !p.menu.hidden)?.button.focus();
  closeMenus();
});

// Topic cards are hidden at levels where the topic is not offered: playable
// topics (links with data-topic-id) by the topic itself, coming topics by
// school type (data-tracks) and first year (data-min-year), and not where
// the playable version is offered (data-replaced-by). Without a level
// only the message "Kies eerst jouw niveau" is shown.
const topicLinks = document.querySelectorAll<HTMLAnchorElement>('a.row[data-topic-id]');
const comingTopics = document.querySelectorAll<HTMLElement>('button.row');
const moreRow = document.getElementById('more')!;
const chooseFirst = document.getElementById('choose-first')!;
chooseFirst.querySelector('strong')!.textContent = nl.home.chooseLevelFirst;
chooseFirst.querySelector('.txt > span')!.textContent = nl.home.chooseLevelHint;

function setLevel(level: LevelId | null): void {
  for (const p of picks) {
    const mine = level !== null && p.track === trackOf(level);
    p.button.textContent = mine ? nl.levels[level] : nl.tracks[p.track];
    p.wrap.classList.toggle('chosen', mine);
    p.years.forEach((y) => y.setAttribute('aria-pressed', String(y.dataset.level === level)));
  }
  chooseFirst.hidden = level !== null;
  moreRow.hidden = level === null;
  topicLinks.forEach((link) => {
    const topic = TOPICS[link.dataset.topicId!];
    link.hidden = !level || !topic || !isAvailable(topic, level);
    // The level goes along in the address, for browsers that block local storage.
    if (level) link.search = new URLSearchParams({ onderwerp: link.dataset.topicId!, niveau: level }).toString();
    if (!link.hidden && topic.summary) {
      link.querySelector('.txt strong')!.textContent = topic.title(nl, level!);
      link.querySelector('.txt > span')!.textContent = topic.summary(nl, level!);
    }
  });
  comingTopics.forEach((row) => {
    const tracks = row.dataset.tracks?.split(' ') ?? TRACKS;
    const minYear = Number(row.dataset.minYear ?? 1);
    // "Binnenkort" disappears where the topic can already be practised.
    const playable = TOPICS[row.dataset.replacedBy ?? ''];
    row.hidden =
      !level || !tracks.includes(trackOf(level)) || yearOf(level) < minYear || (!!playable && isAvailable(playable, level));
  });
}

setLevel(loadLevel() ?? levelFromAddress(location.search));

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
