/**
 * All texts a student sees, in Dutch. Other languages (English, simplified
 * Dutch for NT2) can be added as separate files with the same shape.
 */
import type { LevelId, Track } from '../core/levels';
import type { GonioMistakeCode } from '../topics/goniometry/types';
import type { MistakeCode } from '../topics/pythagoras/types';

export const nl = {
  appName: 'Wiskunde Trainer',

  levels: {
    '1-kader': '1 Kader',
    '2-kader': '2 Kader',
    '3-kader': '3 Kader',
    '4-kader': '4 Kader',
    '1-mavo': '1 Mavo',
    '2-mavo': '2 Mavo',
    '3-mavo': '3 Mavo',
    '4-mavo': '4 Mavo',
    '1-havo': '1 Havo',
    '2-havo': '2 Havo',
    '3-havo': '3 Havo',
    '4-havo': '4 Havo',
    '5-havo': '5 Havo',
  } satisfies Record<LevelId, string>,

  /** Names of the school types on the level buttons. */
  tracks: {
    kader: 'Kader',
    mavo: 'Mavo',
    havo: 'Havo',
  } satisfies Record<Track, string>,

  home: {
    chooseLevelFirst: 'Kies eerst jouw niveau',
    chooseLevelHint: 'Tik hierboven op Kader, Mavo of Havo en kies je leerjaar.',
    /** Aria label of the year list, e.g. "Leerjaar Mavo". */
    yearsOf: (track: string) => `Leerjaar ${track}`,
    notYetAvailable: (topic: string) =>
      `${topic} is nog niet beschikbaar. Deze oefening bouwen we in de volgende stap.`,
  },

  /** The practice screen, the same for every topic. */
  practice: {
    back: 'Terug',
    start: 'Start',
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
  goniometry: {
    title: 'Sinus, cosinus, tangens',
    /** 3 Kader and 3 Mavo: only tangent. */
    titleTan: 'Tangens',
    summary: 'Bereken zijden en hoeken met SOL CAL TOA.',
    summaryTan: 'Bereken zijden en hoeken met TOA.',
    methods: {
      'sol-cal-toa': 'SOL CAL TOA met FIRMA',
    },

    /** Choices before practising. */
    options: {
      ratios: 'Welke formules?',
      ratiosAll: 'Sinus, cosinus en tangens door elkaar',
      ratiosTan: 'Alleen tangens (TOA)',
      target: 'Wat wil je berekenen?',
      targetBoth: 'Hoeken en zijden door elkaar',
      targetAngle: 'Alleen hoeken',
      targetSide: 'Alleen zijden',
    },

    rightAngle: (triangle: string, vertex: string) => `In driehoek ${triangle} is ∠${vertex} = 90°.`,
    givenAngleAndSide: (vertex: string, degrees: string, side: string, length: string, unit: string) =>
      `∠${vertex} = ${degrees}° en ${side} = ${length} ${unit}.`,
    givenSides: (side1: string, length1: string, side2: string, length2: string, unit: string) =>
      `${side1} = ${length1} ${unit} en ${side2} = ${length2} ${unit}.`,
    questionSide: (side: string) => `Bereken ${side}. Rond af op één decimaal.`,
    questionAngle: (vertex: string) => `Bereken ∠${vertex}. Rond af op hele graden.`,

    mistakeNames: {
      GON_INVERSE_SWAP: 'Wel of geen ⁻¹ (bijv. tan⁻¹) verwisseld',
      GON_FLIPPED_DIVISION: 'Deling omgedraaid',
      GON_TIMES_DIVIDE: 'Keer en gedeeld door verwisseld',
      GON_SWAPPED_OA: 'O en A verwisseld',
      GON_WRONG_RATIO: 'Verkeerde formule gekozen',
      GON_RADIANS: 'Rekenmachine op radialen',
      GON_ROUNDING: 'Niet goed afgerond',
    } satisfies Record<GonioMistakeCode, string>,

    /** Tips after a wrong answer. PROPOSALS, still to be approved by the teacher. */
    tips: {
      inverseAngle: (fn: string) => `Je zoekt een hoek. Dan gebruik je ${fn}⁻¹ (SHIFT ${fn}), niet ${fn}.`,
      inverseSide: (fn: string) => `Je zoekt een zijde. Dan gebruik je ${fn}, niet ${fn}⁻¹.`,
      flippedDivision: 'Pas op met de volgorde bij delen. Denk aan 3 = 6/2: 6 : 3 = 2, niet 3 : 6.',
      timesDivide: 'Moet je keer of gedeeld door doen? Denk aan 3 = 6/2: de 6 reken je uit met 3 × 2, de 2 met 6 : 3.',
      swappedOA: (vertex: string) =>
        `Kijk nog eens welke zijde de overstaande (O) en welke de aanliggende (A) is, gezien vanuit ∠${vertex}.`,
      wrongRatio: 'Kies je formule nog eens. Welke zijden heb je: O, A of L? Denk aan SOL CAL TOA.',
      radians: 'Staat je rekenmachine wel op graden? Je ziet dan een D of DEG bovenin het scherm.',
      roundingSide: 'Je zit er heel dicht bij! Rond af op één decimaal.',
      roundingAngle: 'Je zit er heel dicht bij! Rond af op hele graden.',
      unknown: 'Helaas, dat klopt niet. Controleer je formule en probeer het nog een keer.',
    },

    /** Explanation mode FIRMA. PROPOSALS, still to be approved by the teacher. */
    explain: {
      firma: [
        { letter: 'F', word: 'Formule' },
        { letter: 'I', word: 'Invullen' },
        { letter: 'RM', word: 'RekenMachine' },
        { letter: 'A', word: 'Antwoord' },
      ],
      step: (n: number, total: number, word: string) => `Stap ${n} van ${total}: ${word}`,
      tapO: (vertex: string) => `Tik de overstaande zijde (O) van ∠${vertex} aan.`,
      tapA: (vertex: string) => `Tik de aanliggende zijde (A) van ∠${vertex} aan.`,
      tapL: 'Tik de langste zijde (L) aan.',
      wrongO: (vertex: string) => `Die niet. De overstaande zijde ligt tegenover ∠${vertex}.`,
      wrongA: (vertex: string) =>
        `Die niet. De aanliggende zijde ligt tegen ∠${vertex} aan, maar is niet de langste zijde.`,
      wrongL: 'Die niet. De langste zijde ligt tegenover de rechte hoek.',
      sideLabel: (side: string) => `Zijde ${side}`,
      chooseFormula: 'Welke formule heb je nodig?',
      wrongFormula: (a: string, b: string) => `Je hebt ${a} en ${b}. Welke formule uit SOL CAL TOA gebruikt die twee?`,
      fillIn: 'Vul de getallen in de formule in.',
      wrongAngle: (vertex: string) => `Kijk in de figuur: hoe groot is ∠${vertex}?`,
      wrongNumbers: (a: string, b: string) => `Kijk nog eens in de figuur: welk getal hoort bij ${a} en welk bij ${b}?`,
      angleInput: 'Hoek in graden',
      lengthOf: (role: string) => `Lengte van ${role}`,
      calculator: 'Wat tik je in op je rekenmachine?',
      mnemonic: 'Ezelsbruggetje',
      unknownOnTop: 'Het onbekende staat boven de streep, net als de 6 in 3 = 6/2. De 6 reken je uit met 3 × 2.',
      unknownBelow:
        'Het onbekende staat onder de streep, net als de 2 in 3 = 6/2. De 2 reken je uit met 6 : 3, niet 3 : 6.',
      needInverse: (fn: string) => `Je zoekt een hoek. Dan gebruik je ${fn}⁻¹ (SHIFT ${fn}).`,
      sameOrder: 'Kijk naar je formule: wat staat boven de streep en wat eronder? Tik het in dezelfde volgorde in.',
      answerSide: 'Reken het uit en rond af op één decimaal.',
      answerAngle: 'Reken het uit en rond af op hele graden.',
      calcHint: (calc: string) => `Reken het nog eens na: ${calc} ≈ …`,
      askedSide: (side: string) => `Lengte van ${side}`,
      askedAngle: (vertex: string) => `Grootte van ∠${vertex}`,
      check: 'Controleer',
    },
  },
} as const;

export type Texts = typeof nl;
