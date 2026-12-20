/**
 * Levels the student can choose. The visible label lives in the language
 * file (i18n), keyed by the level id. Add new levels here.
 */
export const LEVELS = ['3-mavo'] as const;

export type LevelId = (typeof LEVELS)[number];
