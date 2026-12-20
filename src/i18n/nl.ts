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

  /** The practice screen, the same for every topic. */
  practice: {
    back: 'Terug',
    exerciseNumber: (n: number) => `Opgave ${n}`,
    answerLabel: 'Jouw antwoord',
    check: 'Controleer',
    showAnswer: 'Laat antwoord zien',
    next: 'Volgende opgave',
    unreadable: 'Vul een getal in, bijvoorbeeld 6,5.',
    correct: 'Goed zo!',
    correctOnRetry: 'Goed, nu klopt het!',
    tryAgain: 'Je mag het nog één keer proberen.',
    wrongAgain: (answer: string) => `Helaas, nog niet goed. Het goede antwoord is ${answer}.`,
    revealed: (answer: string) => `Het goede antwoord is ${answer}.`,
    evaluation: {
      title: 'Even tussendoor',
      score: (good: number, total: number) =>
        `Je had ${good} van de ${total} opgaven in één keer goed.`,
      mistakesTitle: 'Deze fouten kwamen het vaakst voor:',
      mistakeCount: (n: number) => (n === 1 ? '1 keer' : `${n} keer`),
      noMistakes: 'Er zaten geen veelgemaakte fouten tussen.',
      continue: 'Doorgaan',
      stop: 'Stoppen',
    },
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

    /** Short names of the common mistakes, for the evaluation after 10 exercises. */
    mistakeNames: {
      PYT_ADDED_INSTEAD_OF_SUBTRACTED: 'Opgeteld in plaats van afgetrokken',
      PYT_FORGOT_ROOT: 'Wortel vergeten',
      PYT_NOT_SQUARED: 'Niet gekwadrateerd',
      PYT_SQUARE_AS_DOUBLE: 'Kwadraat als ×2 gerekend',
      PYT_ROUNDING: 'Niet goed afgerond',
    } satisfies Record<MistakeCode, string>,

    /** Tips after a wrong answer (texts of the teacher, see CLAUDE.md). */
    tips: {
      addedInsteadOfSubtracted:
        'Zorg ervoor dat de optelling bij de kwadraten in het schema klopt. Hier geldt: RHZ + RHZ = LZ. Jij zoekt een RHZ, niet de LZ.',
      forgotRoot: 'Je schema klopt! Maar dit is het kwadraat van de zijde. Neem nog de wortel.',
      notSquaredLz:
        'Let op: je telt niet de zijden op, maar de kwadraten. Vul de kolom kwadraat in je schema in.',
      notSquaredRhz:
        'Let op: je trekt niet de zijden af, maar de kwadraten. Vul de kolom kwadraat in je schema in.',
      squareAsDouble: (n: string) =>
        `Pas op: ${n}² is niet ${n} × 2, maar ${n} × ${n}. Reken je kwadraten nog eens na.`,
      rounding: 'Je zit er heel dicht bij! Rond af op één decimaal.',
      unknown: 'Helaas, dat klopt niet. Controleer je schema en probeer het nog een keer.',
    },
  },
} as const;

export type Texts = typeof nl;
