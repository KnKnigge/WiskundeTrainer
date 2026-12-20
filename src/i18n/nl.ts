/**
 * All texts a student sees, in Dutch. Other languages (English, simplified
 * Dutch for NT2) can be added as separate files with the same shape.
 */
import type { LevelId } from '../core/levels';
import type { MistakeCode } from '../topics/pythagoras/types';

export const nl = {
  appName: 'Wiskunde Trainer',

  levels: {
    '2-mavo': '2 Mavo',
    '2-havo': '2 Havo',
    '3-mavo': '3 Mavo',
    '3-havo': '3 Havo',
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
    explain: 'Uitleg bekijken',
    explainThis: 'Uitleg bij deze opgave',
    next: 'Volgende opgave',
    unreadable: 'Vul een getal in, bijvoorbeeld 6,5.',
    correct: 'Goed zo!',
    correctOnRetry: 'Goed, nu klopt het!',
    tryAgain: 'Je mag het nog één keer proberen.',
    wrongAgain: (answer: string) => `Helaas, nog niet goed. Het goede antwoord is ${answer}.`,
    explanationTitle: 'Uitleg',
    explanationIntro: 'We lossen deze opgave samen stap voor stap op.',
    explanationAuto: 'Dit was lastig. Laten wij er samen één doen. Stap voor stap.',
    explanationDone: 'Goed gedaan! Nu een nieuwe opgave.',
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
    /** Names of the methods (CLAUDE.md, paragraph 3). */
    methods: {
      'squares-table': 'Kwadratenschema',
      formula: 'Formule rhz² + rhz² = lz²',
    },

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
        'Let op: je haalt niet de zijden van elkaar af, maar de kwadraten. Vul de kolom kwadraat in je schema in.',
      squareAsDouble: (n: string) =>
        `Pas op: ${n}² is niet ${n} × 2, maar ${n} × ${n}. Reken je kwadraten nog eens na.`,
      rounding: 'Je zit er heel dicht bij! Rond af op één decimaal.',
      unknown: 'Helaas, dat klopt niet. Controleer je schema en probeer het nog een keer.',
    },

    /** Tips for the formula method (3 Havo), approved by the teacher. */
    formulaTips: {
      addedInsteadOfSubtracted:
        'Zorg ervoor dat je formule klopt: rhz² + rhz² = lz². Jij zoekt een rhz, niet de lz.',
      forgotRoot: 'Je formule klopt! Maar dit is het kwadraat van de zijde. Neem nog de wortel.',
      notSquaredLz: 'Let op: in de formule staan de kwadraten, niet de zijden.',
      notSquaredRhz: 'Let op: in de formule staan de kwadraten, niet de zijden.',
      squareAsDouble: (n: string) =>
        `Pas op: ${n}² is niet ${n} × 2, maar ${n} × ${n}. Reken je kwadraten nog eens na.`,
      rounding: 'Je zit er heel dicht bij! Rond af op één decimaal.',
      unknown: 'Helaas, dat klopt niet. Controleer je formule en probeer het nog een keer.',
    },

    /** Explanation mode of the formula method (3 Havo). */
    formulaExplain: {
      step: (n: number, total: number) => `Stap ${n} van ${total}`,
      tapRhz: 'Tik de twee rechthoekszijden (rhz) aan.',
      tapLz: 'Tik de langste zijde (lz) aan.',
      wrongSide: 'Die niet. De lz ligt tegenover de rechte hoek.',
      sideLabel: (side: string) => `Zijde ${side}`,
      whichSide: 'Welke zijde moet je uitrekenen?',
      wrongWhich: 'Kijk waar het vraagteken staat.',
      rhz: 'rhz',
      lz: 'lz',
      formula: 'rhz² + rhz² = lz²',
      fillFormula: 'Vul de getallen in de formule in.',
      wrongNumber: 'Kijk nog eens in de figuur: welke getallen horen bij de rhz en welke bij de lz?',
      lengthOf: (role: string) => `Lengte van een ${role}`,
      addSquares: 'Reken de kwadraten uit en tel ze op.',
      subtractSquares: 'Reken de kwadraten uit en haal ze van elkaar af.',
      squareOf: (n: string) => `Kwadraat van ${n}`,
      wrongSquare: (n: string) => `Reken dit kwadraat nog eens na: ${n}² = ${n} × ${n}.`,
      sumHint: (a: string, op: string, b: string) => `Reken het nog eens na: ${a} ${op} ${b} = …`,
      sumResult: 'Uitkomst',
      rootAndRound: 'Neem de wortel en rond af op één decimaal.',
      rootHint: (n: string, sign: string) => `Reken het nog eens na: √${n} ${sign} …`,
      askedSide: (role: string) => `Lengte van de ${role}`,
      check: 'Controleer',
    },

    /** Explanation mode (texts approved by the teacher, see CLAUDE.md). */
    explain: {
      step: (n: number, total: number) => `Stap ${n} van ${total}`,
      tapRhz: 'Tik de twee rechthoekszijden (RHZ) aan.',
      tapLz: 'Tik de langste zijde (LZ) aan.',
      wrongSide: 'Die niet. De LZ ligt tegenover de rechte hoek.',
      sideLabel: (side: string) => `Zijde ${side}`,
      whichSide: 'Welke zijde moet je uitrekenen?',
      wrongWhich: 'Kijk waar het vraagteken staat.',
      rhz: 'RHZ',
      lz: 'LZ',
      fillTable: 'Vul het schema in.',
      tableSide: 'zijde',
      tableSquare: 'kwadraat',
      squareOf: (n: string) => `Kwadraat van ${n}`,
      wrongSquare: (n: string) => `Reken dit kwadraat nog eens na: ${n}² = ${n} × ${n}.`,
      addSquares: 'Tel de kwadraten op.',
      subtractSquares: 'Haal de kwadraten van elkaar af.',
      /** Hint after a wrong sum: how to tackle it, e.g. "64 + 36 = …". */
      sumHint: (a: string, op: string, b: string) => `Reken het nog eens na: ${a} ${op} ${b} = …`,
      sumResult: 'Uitkomst',
      rootAndRound: 'Neem de wortel en rond af op één decimaal.',
      /** Hint after a wrong side length, e.g. "√40 ≈ …". */
      rootHint: (n: string, sign: string) => `Reken het nog eens na: √${n} ${sign} …`,
      askedSide: (role: string) => `Lengte van de ${role}`,
      check: 'Controleer',
    },
  },
} as const;

export type Texts = typeof nl;
