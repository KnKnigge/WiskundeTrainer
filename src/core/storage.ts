/**
 * Local storage on the device only (no accounts, no server).
 */
import { LEVELS, type LevelId } from './levels';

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

const methodKey = (topicId: string, level: LevelId) => `wiskunde-methode:${topicId}:${level}`;

/** The method the student chose for a topic and level, or null (use the default). */
export function loadMethod(topicId: string, level: LevelId): string | null {
  try {
    return localStorage.getItem(methodKey(topicId, level));
  } catch {
    return null;
  }
}

export function saveMethod(topicId: string, level: LevelId, methodId: string): void {
  try {
    localStorage.setItem(methodKey(topicId, level), methodId);
  } catch {
    // ignore
  }
}
