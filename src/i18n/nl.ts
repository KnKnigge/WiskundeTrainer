/**
 * All texts a student sees, in Dutch. Other languages (English, simplified
 * Dutch for NT2) can be added as separate files with the same shape.
 */
import type { LevelId } from '../core/levels';
import type { MistakeCode } from '../topics/pythagoras/types';

export const nl = {
  appName: 'Wiskunde Trainer',

  levels: {
    '3-mavo': '3 Mavo',
  } satisfies Record<LevelId, string>,

  home: {
    notYetAvailable: (topic: string) =>
      `${topic} is nog niet beschikbaar. Deze oefening bouwen we in de volgende stap.`,
  },

  pythagoras: {
    title: 'Stelling van Pythagoras',

    /** "In driehoek PQR is ∠Q = 90°." */
    rightAngle: (triangle: string, vertex: string) =>
      `In driehoek ${triangle} is ∠${vertex} = 90°.`,

    /** "PQ = 6 cm en QR = 8 cm." */
    givenSides: (side1: string, length1: string, side2: string, length2: string, unit: string) =>
      `${side1} = ${length1} ${unit} en ${side2} = ${length2} ${unit}.`,

    /** "Bereken PR. Rond zo nodig af op één decimaal." */
    question: (side: string) => `Bereken ${side}. Rond zo nodig af op één decimaal.`,

    /**
     * Short names of the common mistakes, e.g. for the evaluation after 10
     * exercises. The actual tips (feedback texts) still come from the teacher.
     */
    mistakeNames: {
      PYT_ADDED_INSTEAD_OF_SUBTRACTED: 'Opgeteld in plaats van afgetrokken',
      PYT_FORGOT_ROOT: 'Wortel vergeten',
      PYT_NOT_SQUARED: 'Niet gekwadrateerd',
      PYT_SQUARE_AS_DOUBLE: 'Kwadraat als ×2 gerekend',
    } satisfies Record<MistakeCode, string>,
  },
} as const;

export type Texts = typeof nl;
