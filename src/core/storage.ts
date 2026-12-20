/**
 * Local storage on the device only (no accounts, no server).
 */
import { LEVELS, type LevelId } from './levels';

const LEVEL_KEY = 'wiskunde-niveau';

/** The level the student chose; falls back to the first level. */
export function loadLevel(): LevelId {
  try {
    const value = localStorage.getItem(LEVEL_KEY);
    // Older versions stored "makkelijk" etc.; those fall back to the first level.
    if (value && (LEVELS as readonly string[]).includes(value)) return value as LevelId;
  } catch {
    // localStorage can be unavailable (e.g. private mode).
  }
  return LEVELS[0];
}

export function saveLevel(level: LevelId): void {
  try {
    localStorage.setItem(LEVEL_KEY, level);
  } catch {
    // ignore
  }
}
