/**
 * Levels the student can choose. The visible label lives in the language
 * file (i18n), keyed by the level id. Add new levels here.
 */
export const LEVELS = [
  '1-kader', '2-kader', '3-kader', '4-kader',
  '1-mavo', '2-mavo', '3-mavo', '4-mavo',
  '1-havo', '2-havo', '3-havo', '4-havo', '5-havo',
] as const;

export type LevelId = (typeof LEVELS)[number];

/** School types (the buttons on the start screen); each has a choice of years. */
export const TRACKS = ['kader', 'mavo', 'havo'] as const;
export type Track = (typeof TRACKS)[number];

/** "3-mavo" -> "mavo". */
export function trackOf(level: LevelId): Track {
  return level.split('-')[1] as Track;
}

/** "3-mavo" -> 3. */
export function yearOf(level: LevelId): number {
  return Number(level.split('-')[0]);
}
