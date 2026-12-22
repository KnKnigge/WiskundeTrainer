/**
 * Local storage on the device only (no accounts, no server).
 */
import { LEVELS, type LevelId } from './levels';

/**
 * The level in the address ("?niveau=3-mavo"): used when the browser blocks
 * local storage, for example on a strictly managed school device.
 */
export function levelFromAddress(search: string): LevelId | null {
  const value = new URLSearchParams(search).get('niveau');
  return value && (LEVELS as readonly string[]).includes(value) ? (value as LevelId) : null;
}

const LEVEL_KEY = 'wiskunde-niveau';

/** The level the student chose, or null when there is none yet (new student). */
export function loadLevel(): LevelId | null {
  try {
    const value = localStorage.getItem(LEVEL_KEY);
    // Older versions stored "makkelijk" etc.; those count as no choice.
    if (value && (LEVELS as readonly string[]).includes(value)) return value as LevelId;
  } catch {
    // localStorage can be unavailable (e.g. private mode).
  }
  return null;
}

export function saveLevel(level: LevelId): void {
  try {
    localStorage.setItem(LEVEL_KEY, level);
  } catch {
    // ignore
  }
}

const choicesKey = (topicId: string, level: LevelId) => `wiskunde-keuzes:${topicId}:${level}`;

/** The choices the student made last time for a topic and level (may be incomplete). */
export function loadChoices(topicId: string, level: LevelId): Record<string, string> {
  try {
    const value = JSON.parse(localStorage.getItem(choicesKey(topicId, level)) ?? '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

export function saveChoices(topicId: string, level: LevelId, choices: Record<string, string>): void {
  try {
    localStorage.setItem(choicesKey(topicId, level), JSON.stringify(choices));
  } catch {
    // ignore
  }
}
