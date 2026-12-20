/**
 * Levels the student can choose. The visible label lives in the language
 * file (i18n), keyed by the level id. Add new levels here.
 */
export const LEVELS = ['2-kader', '2-mavo', '2-havo', '3-kader', '3-mavo', '3-havo', '4-mavo'] as const;

export type LevelId = (typeof LEVELS)[number];
