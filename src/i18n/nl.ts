/**
 * All texts a student sees, in Dutch. Other languages (English, simplified
 * Dutch for NT2) can be added as separate files with the same shape.
 */
import type { LevelId, Track } from '../core/levels';
import type { ContextId, EqMistakeCode, StoryId } from '../topics/equations/types';
import type { GonioMistakeCode } from '../topics/goniometry/types';
import type { OrderMistake } from '../topics/numbers/expression';
import type { NumMistakeCode, NumProblem } from '../topics/numbers/types';
import type { MistakeCode } from '../topics/pythagoras/types';

export const nl = {
  appName: 'Wiskunde Trainer',

  /** Name and description of the pages (browser tab, search engines); filled in by vite.config.ts. */
  pages: {
    homeDescription:
      'Wiskunde Trainer: oefen zelfstandig met wiskunde, met steeds nieuwe opgaven en gerichte tips bij veelgemaakte fouten.',
    practiceTitle: 'Oefenen · Wiskunde Trainer',
    practiceDescription: 'Oefen met steeds nieuwe opgaven en krijg een gerichte tip bij veelgemaakte fouten.',
  },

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
    headline: 'Oefen tot je het',
    headlineMark: 'snapt',
    lead: 'Kies een onderwerp. Je krijgt steeds nieuwe opgaven, en bij veelgemaakte fouten een gerichte tip.',
    level: 'Niveau',
    topics: 'Onderwerpen',
    soon: 'Binnenkort',
    more: 'Meer volgt',
    moreHint: 'Er komen later nog meer onderwerpen bij.',
    version:
      'Versie 0.19. Rekenen met getallen, Pythagoras, goniometrie en vergelijkingen kun je al oefenen, de andere onderwerpen volgen.',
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
    exerciseNumber: (n: number, total: number) => `Opgave ${n} van ${total}`,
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
    /** Shown after two mistakes in the same step of the explanation (text of the teacher). */
    explanationHelp: 'Lees nog een keer de uitleg in jouw boek of vraag de docent om hulp. Maak eventueel een screenshot.',
    explanationSkip: 'Uitleg overslaan',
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
    summary: 'Bereken de ontbrekende zijde van een rechthoekige driehoek.',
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
      PYT_ADDED_INSTEAD_OF_SUBTRACTED: 'Kwadraten opgeteld in plaats van elkaar afgehaald',
      PYT_FORGOT_ROOT: 'Wortel vergeten',
      PYT_NOT_SQUARED: 'Niet gekwadrateerd',
      PYT_SQUARE_AS_DOUBLE: 'Kwadraat als × 2 gerekend',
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
      unknown: 'Helaas, dat klopt niet. Controleer je schema.',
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
      unknown: 'Helaas, dat klopt niet. Controleer je formule.',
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
      GON_SWAPPED_OA: 'o en a verwisseld',
      GON_WRONG_RATIO: 'Verkeerde formule gekozen',
      GON_RADIANS: 'Rekenmachine op radialen',
      GON_ROUNDING: 'Niet goed afgerond',
    } satisfies Record<GonioMistakeCode, string>,

    /** Tips after a wrong answer (approved by the teacher). */
    tips: {
      inverseAngle: (fn: string) => `Je zoekt een hoek. Dan gebruik je ${fn}⁻¹ (SHIFT ${fn}), niet ${fn}.`,
      inverseSide: (fn: string) => `Je zoekt een zijde. Dan gebruik je ${fn}, niet ${fn}⁻¹.`,
      flippedDivision: 'Pas op met de volgorde bij delen. Denk aan 3 = 6/2: 6 ÷ 3 = 2, niet 3 ÷ 6.',
      timesDivide: 'Moet je keer of gedeeld door doen? Denk aan 3 = 6/2: de 6 reken je uit met 3 × 2, de 2 met 6 ÷ 3.',
      swappedOA: (vertex: string) =>
        `Kijk nog eens welke zijde de overstaande (o) en welke de aanliggende (a) is, gezien vanuit ∠${vertex}.`,
      wrongRatio: 'Kies je formule nog eens. Welke zijden heb je: o, a of l? Denk aan SOL CAL TOA.',
      radians: 'Staat je rekenmachine wel op graden? Je ziet dan een D of DEG bovenin het scherm.',
      roundingSide: 'Je zit er heel dicht bij! Rond af op één decimaal.',
      roundingAngle: 'Je zit er heel dicht bij! Rond af op hele graden.',
      unknown: 'Helaas, dat klopt niet. Controleer je formule.',
    },

    /** Names of the sides: small letters, so they differ from the vertices A and L (decision of the teacher). */
    roles: { O: 'o', A: 'a', L: 'l' },

    /** Explanation mode FIRMA (approved by the teacher). */
    explain: {
      firma: [
        { letter: 'F', word: 'Formule' },
        { letter: 'I', word: 'Invullen' },
        { letter: 'RM', word: 'RekenMachine' },
        { letter: 'A', word: 'Antwoord' },
      ],
      step: (n: number, total: number, word: string) => `Stap ${n} van ${total}: ${word}`,
      tapO: (vertex: string) => `Tik de overstaande zijde (o) van ∠${vertex} aan.`,
      tapA: (vertex: string) => `Tik de aanliggende zijde (a) van ∠${vertex} aan.`,
      tapL: 'Tik de langste zijde (l) aan.',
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
        'Het onbekende staat onder de streep, net als de 2 in 3 = 6/2. De 2 reken je uit met 6 ÷ 3, niet 3 ÷ 6.',
      needInverse: (fn: string) => `Je zoekt een hoek. Dan gebruik je ${fn}⁻¹ (SHIFT ${fn}).`,
      sameOrder: 'Kijk naar je formule: wat staat boven de streep en wat eronder? Tik het in dezelfde volgorde in.',
      answerSide: 'Reken het uit en rond af op één decimaal.',
      answerAngle: 'Reken het uit en rond af op hele graden.',
      calcHint: (calc: string) => `Reken het nog eens na: ${calc} ≈ …`,
      askedSide: (side: string) => `Lengte van ${side}`,
      askedAngle: (vertex: string) => `Grootte van ∠${vertex}`,
    },
  },
  /** Not playable yet. */
  factoring: {
    title: 'Ontbinden in factoren',
    summary: 'Schrijf een som of kwadraat als product.',
  },
  /** Rekenen met getallen (1 Mavo and 1 Havo). Tips and explanation: PROPOSALS, steps chosen by the teacher. */
  numbers: {
    title: 'Rekenen met getallen',
    summary: 'Tussenstapjes, breuken, decimale getallen en afronden.',
    summaryHavo: 'Tussenstapjes, machten, breuken, procenten en afronden.',
    methods: { steps: 'Stap voor stap' },
    options: {
      label: 'Wat wil je oefenen?',
      all: 'Alles door elkaar',
      steps: 'Rekenen met tussenstapjes',
      decimals: 'Breuken en decimale getallen',
      rounding: 'Afronden',
      part: 'Deel van een hoeveelheid',
      addFractions: 'Rekenen met breuken: + en −',
      multiplyFractions: 'Rekenen met breuken: ×',
      percent: 'Procenten en breuken',
    },

    calculate: (expression: string) => `Bereken ${expression}.`,
    simplify: 'Vereenvoudig de breuk zo ver mogelijk en haal de helen eruit.',
    simplifyOnly: 'Vereenvoudig de breuk zo ver mogelijk.',
    asDecimal: (value: string) => `Schrijf ${value} als decimaal getal.`,
    asFraction: (value: string) => `Schrijf ${value} als breuk.`,
    complete: 'Vul het juiste getal in op de puntjes.',
    round: (value: string, decimals: number) => `Rond ${value} af op ${['', 'één decimaal', 'twee decimalen', 'drie decimalen'][decimals]}.`,
    part: (fraction: string, amount: string) => `Bereken ${fraction} deel van ${amount}.`,
    /** Behind "Jouw antwoord" when a fraction is asked. */
    fractionExample: '(typ een breuk zo: 3/4 of 1 3/4)',
    unreadableFraction: 'Vul een breuk in, bijvoorbeeld 3/4 of 1 3/4.',

    mistakeNames: {
      NUM_ORDER: 'Verkeerde volgorde van de bewerkingen',
      NUM_POWER: 'Macht als keersom gerekend',
      NUM_ROUNDING: 'Niet goed afgerond',
      NUM_DECIMALS: 'Verkeerd aantal decimalen',
      NUM_PART_HALF: 'Alleen gedeeld door de noemer',
      NUM_PART_SWAPPED: 'Teller en noemer omgewisseld',
      NUM_NOT_SIMPLE: 'Breuk niet helemaal vereenvoudigd',
      NUM_TOPS_BOTTOMS: 'Niet gelijknamig gemaakt',
      NUM_WHOLES: 'Helen en breuken los vermenigvuldigd',
      NUM_PLACE: 'Verkeerde plaats achter de komma',
    } satisfies Record<NumMistakeCode, string>,

    tips: {
      order: 'Let op de volgorde: eerst tussen haakjes, dan × en ÷ van links naar rechts, dan + en − van links naar rechts.',
      orderPowers: 'Let op de volgorde: eerst tussen haakjes, dan machten, dan × en ÷ van links naar rechts, dan + en − van links naar rechts.',
      power: (exponent: number) =>
        exponent === 3 ? 'Pas op: 5³ is niet 5 × 3, maar 5 × 5 × 5. Reken je machten nog eens na.' : 'Pas op: 5² is niet 5 × 2, maar 5 × 5. Reken je machten nog eens na.',
      rounding: (deciding: number) =>
        `Bijna! Kijk naar de ${['', 'eerste', 'tweede', 'derde', 'vierde'][deciding]} decimaal. Is die 5 of hoger, dan gaat het cijfer ervoor één omhoog. Anders blijft het gelijk.`,
      decimals: (decimals: number) => `Let op het aantal decimalen: er moeten precies ${decimals} ${decimals === 1 ? 'cijfer' : 'cijfers'} achter de komma staan.`,
      partHalf: 'Goed begin! Je hebt gedeeld door de noemer. Doe het nu nog keer de teller.',
      partSwapped: 'Je hebt de teller en de noemer omgewisseld. Deel door de noemer (onder de streep) en doe keer de teller (boven de streep).',
      notSimple: 'Bijna! De waarde klopt, maar het kan nog eenvoudiger. Deel teller en noemer door hetzelfde getal, en haal de helen eruit.',
      topsBottoms: 'Let op: je mag de noemers niet bij elkaar optellen of van elkaar afhalen. Maak de breuken eerst gelijknamig.',
      wholes: 'Pas op: je mag de helen en de breuken niet los vermenigvuldigen. Zet eerst de helen in de breuk.',
      place: 'Kijk nog eens naar de plaats achter de komma: tienden, honderdsten of duizendsten.',
      placePercent: 'Let op: procent betekent honderdsten. Dus 4% is 4 van de 100.',
      unknown: {
        steps: 'Helaas, dat klopt niet. Schrijf de tussenstapjes op en doe één bewerking per keer.',
        fractions: 'Helaas, dat klopt niet. Schrijf je tussenstappen op en reken ze na.',
        toDecimal: 'Helaas, dat klopt niet. Kijk hoeveel nullen de noemer heeft.',
        complete: 'Helaas, dat klopt niet. Doe de teller keer hetzelfde getal als de noemer.',
        toFraction: 'Helaas, dat klopt niet. Kijk hoeveel cijfers er achter de komma staan.',
        round: 'Helaas, dat klopt niet. Kijk één decimaal verder dan gevraagd.',
        part: 'Helaas, dat klopt niet. Deel door de noemer en doe keer de teller.',
        percent: 'Helaas, dat klopt niet. Procent betekent honderdsten.',
      } satisfies Record<NumProblem['kind'], string>,
    },

    explain: {
      step: (n: number, total?: number) => (total ? `Stap ${n} van ${total}` : `Stap ${n}`),
      numberLabel: 'Getal',
      outcome: 'Uitkomst',
      numerator: 'Teller',
      denominator: 'Noemer',
      wholes: 'Helen',
      calcHint: (sum: string) => `Reken het nog eens na: ${sum} = …`,

      tapFirst: 'Welke bewerking doe je nu als eerste? Tik erop.',
      tapLabel: (operation: string) => `Eerst ${operation}`,
      orderTips: {
        brackets: 'Kijk nog eens goed: wat tussen haakjes staat, gaat altijd voor.',
        powers: 'Machten gaan voor × en ÷ en voor + en −.',
        timesFirst: '× en ÷ gaan voor + en −.',
        leftToRight: 'Deze twee bewerkingen gaan van links naar rechts. Begin met de linker.',
      } satisfies Record<OrderMistake, string>,
      calculate: (operation: string) => `Reken uit: ${operation}.`,
      powerHint: (power: string, product: string) => `Reken het nog eens na: ${power} = ${product} = …`,
      oneAtATime: 'Je doet twee bewerkingen tegelijk. Doe er één per keer.',

      tapDigit: (decimals: number) => `Je rondt af op ${decimals} ${decimals === 1 ? 'decimaal' : 'decimalen'}. Naar welk cijfer moet je kijken? Tik erop.`,
      digitLabel: (place: number, digit: string) => `Decimaal ${place}: ${digit}`,
      wrongDigit: (decimals: number) => `Kijk één decimaal verder dan gevraagd. Je rondt af op ${decimals} ${decimals === 1 ? 'decimaal' : 'decimalen'}.`,
      roundFill: (decimals: number) => `Vul het afgeronde getal verder in, tot en met decimaal ${decimals}.`,
      roundRule: (place: number, digit: string) =>
        `De ${['', 'eerste', 'tweede', 'derde', 'vierde'][place]} decimaal is ${digit}. ${Number(digit) >= 5 ? 'Dat is 5 of hoger, dus het cijfer ervoor gaat één omhoog.' : 'Dat is lager dan 5, dus het cijfer ervoor blijft gelijk.'}`,

      partFill: 'Deel door de noemer en doe keer de teller. Vul in.',
      partOf: (amount: string) => `deel van ${amount}`,
      partHint: 'De noemer staat onder de streep, de teller erboven.',

      countZeros: (bottom: string) => `Hoeveel nullen heeft ${bottom}?`,
      zerosLine: (bottom: string) => `Nullen in ${bottom}:`,
      wrongZeros: (bottom: string) => `Tel de nullen in ${bottom}.`,
      decimalPlaces: (places: number) => `Er ${places === 1 ? 'komt 1 cijfer' : `komen ${places} cijfers`} achter de komma. Schrijf het decimale getal op.`,
      wrongPlaces: (places: number) => `Er ${places === 1 ? 'moet 1 cijfer' : `moeten ${places} cijfers`} achter de komma staan. Vul zo nodig nullen aan direct na de komma.`,
      timesHowMuch: (from: number, to: number) => `Keer hoeveel ga je van ${from} naar ${to}?`,
      sameTimes: (times: number) => `Doe de teller ook keer ${times}.`,
      overTen: (places: number) => `Er ${places === 1 ? 'staat 1 cijfer' : `staan ${places} cijfers`} achter de komma. Schrijf het als breuk met 10, 100 of 1000 onder de streep.`,
      wrongOverTen: (places: number, bottom: string) => `Bij ${places} ${places === 1 ? 'cijfer' : 'cijfers'} achter de komma komt er ${bottom} onder de streep. De cijfers achter de komma komen erboven.`,
      percentMeans: 'Procent betekent honderdsten. Schrijf het als breuk.',
      wrongPercent: 'Het percentage komt boven de streep en 100 eronder.',

      simplify: 'Vereenvoudig de breuk zo ver mogelijk.',
      simplifyMore: 'Goed! Maar de breuk kan nog eenvoudiger.',
      notSmaller: 'De waarde klopt, maar de breuk is niet eenvoudiger geworden. Deel teller en noemer door hetzelfde getal.',
      wrongSimplify: (fraction: string) => `Deel de teller en de noemer van ${fraction} door hetzelfde getal.`,

      commonDenominator: (a: number, b: number) => `Maak de breuken gelijknamig. Welke noemer past bij ${a} én bij ${b}?`,
      newDenominator: 'Nieuwe noemer:',
      wrongDenominator: (a: number, b: number) => `Zoek een getal dat in de tafel van ${a} én in de tafel van ${b} zit.`,
      newNumerators: 'Vul de nieuwe tellers in.',
      wrongNumerator: (from: number, to: number, top: number) => `Van ${from} naar ${to} is keer ${to / from}. Doe de teller ${top} ook keer ${to / from}.`,
      exchange: (first: string, second: string) => `${first} − ${second} kan niet. Wissel één hele in.`,
      wrongExchange: (d: number) => `Haal één hele weg. Die hele is ${d}\u2044${d}: tel ${d} op bij de teller.`,
      addApart: 'Tel de helen bij elkaar op en de tellers bij elkaar op. De noemer blijft gelijk.',
      subtractApart: 'Haal de helen van elkaar af en de tellers van elkaar af. De noemer blijft gelijk.',
      addTops: 'Tel de tellers bij elkaar op. De noemer blijft gelijk.',
      subtractTops: 'Haal de tellers van elkaar af. De noemer blijft gelijk.',
      sameDenominator: 'De noemer blijft gelijk: die tel je niet op en haal je niet af.',
      wholesIn: 'Zet eerst de helen in de breuk.',
      wrongWholesIn: (fraction: string, whole: number, n: number, d: number) => `Bij ${fraction}: de teller wordt ${whole} × ${d} + ${n}. De noemer blijft ${d}.`,
      multiply: 'Doe teller × teller en noemer × noemer.',
      wholesOut: 'Haal de helen eruit.',
      wrongWholesOut: (n: number, d: number) => `Hoe vaak past ${d} in ${n}? Dat zijn helen. Wat overblijft, is de teller.`,
    },
  },

  equations: {
    title: 'Vergelijkingen oplossen',
    /** Havo. */
    titleLinear: 'Lineaire vergelijkingen',
    summaryLinear: 'Balansmethode, snijpunten, ongelijkheden en formules herleiden.',
    summary: 'Los vergelijkingen op, stap voor stap.',
    summaryChain: 'Los vergelijkingen op met de pijlenketting.',
    summaryBalance: 'Los vergelijkingen op met de balansmethode.',
    summaryThirdYear: 'Kies zelf wat je oefent, van balansmethode tot inklemmen.',

    /** Choice before practising (3rd year). */
    options: {
      part: 'Wat wil je oefenen?',
      all: 'Alles door elkaar',
      balance: 'Balansmethode',
      breakEven: 'Omslagpunt berekenen',
      chain: 'Pijlenketting met haakjes',
      quadratic: 'Kwadratische vergelijkingen',
      clamp: 'Inklemmen',
      double: 'Inklemmen met dubbele tabel',
      intersection: 'Coördinaten van het snijpunt berekenen',
      inequality: 'Ongelijkheden oplossen',
      rewrite: 'Formules herleiden en snijpunt berekenen',
    },
    methods: {
      'arrow-chain': 'Pijlenketting',
      balance: 'Balansmethode',
    },

    solve: (equation: string) => `Los op: ${equation}.`,
    answer: (letter: string, value: string) => `${letter} = ${value}`,
    /** With non-breaking spaces, so "x ≈ −3,6" stays on one line. */
    twoSolutions: (letter: string, is: string, plus: string, minus: string) =>
      `${letter}\u00A0${is}\u00A0${plus} en ${letter}\u00A0${is}\u00A0${minus}`,
    roundIfNeeded: 'Rond zo nodig af op één decimaal.',
    roundOneDecimal: 'Rond af op één decimaal.',
    /** Inklemmen, with or without a graph. */
    clampSolve: (equation: string) => `Los op met inklemmen: ${equation}.`,
    clampGraph: (left: string) => `Dit is de grafiek van y = ${left}.`,
    clampSide: (side: string) => `Geef de oplossing bij het ${side} snijpunt.`,
    clampAny: 'Geef één oplossing. Welke, dat mag je zelf kiezen.',
    sides: { left: 'linker', right: 'rechter' },
    /** Inklemmen with two formulas (4th year). */
    doubleGraph: 'De grafieken horen bij de formules:',
    doubleQuestion: 'Bereken met inklemmen de eerste coördinaat van het snijpunt.',
    doubleSide: (side: string) => `Bereken met inklemmen de eerste coördinaat van het ${side} snijpunt.`,
    revenue: (formula: string) => `Opbrengst: ${formula}`,
    costs: (formula: string) => `Kosten: ${formula}`,
    stories: {
      candles: { intro: 'Noor verkoopt zelfgemaakte kaarsen.', legend: 'b is het bedrag in euro en p is het aantal kaarsen.' },
      bracelets: { intro: 'Sem verkoopt online armbandjes.', legend: 'b is het bedrag in euro en p is het aantal armbandjes.' },
      shirts: { intro: 'Een klas verkoopt bedrukte T-shirts.', legend: 'b is het bedrag in euro en p is het aantal T-shirts.' },
    } satisfies Record<StoryId, { intro: string; legend: string }>,
    approx: (letter: string, value: string) => `${letter}\u00A0≈\u00A0${value}`,
    eitherSolution: (first: string, second: string) => `${first} of ${second}`,
    addSolution: 'Nog een oplossing',
    extraAnswerLabel: 'Nog een oplossing',
    /** Havo: two lines. */
    givenFormulas: 'Gegeven zijn de formules:',
    askIntersection: 'Bereken de coördinaten van het snijpunt van de grafieken.',
    askRewrite: 'Druk y uit in x en bereken de coördinaten van het snijpunt van de grafieken.',
    signLabel: 'Kies het teken',
    signNames: { '<': 'is kleiner dan', '>': 'is groter dan', '≤': 'is kleiner dan of gelijk aan', '≥': 'is groter dan of gelijk aan' },
    unreadableInequality: 'Kies een teken en vul een getal in, bijvoorbeeld x < 3.',
    unreadablePointDecimal: 'Vul beide coördinaten in, bijvoorbeeld (3, 12) of (1,5 ; 4).',
    pointLabel: 'Beide coördinaten',
    unreadablePoint: 'Vul beide coördinaten in, bijvoorbeeld (3, 12).',

    /** Break-even stories: two formulas, the first coordinate is asked. */
    contexts: {
      bike: {
        intro: 'Je wilt een fiets huren. Twee bedrijven rekenen zo:',
        nameA: 'Fietsverhuur De Wielen',
        nameB: 'Fietsverhuur Trapper',
        legend: 'K is de prijs in euro en t is het aantal uur.',
        question: 'Bij hoeveel uur is de prijs bij beide bedrijven gelijk?',
        unit: 'uur',
      },
      gym: {
        intro: 'Twee sportscholen rekenen per maand zo:',
        nameA: 'Sportschool Fit',
        nameB: 'Sportschool Sterk',
        legend: 'K is de prijs in euro en b is het aantal keer dat je gaat.',
        question: 'Bij hoeveel keer per maand is de prijs bij beide sportscholen gelijk?',
        unit: 'keer',
      },
      taxi: {
        intro: 'Twee taxibedrijven rekenen zo:',
        nameA: 'Taxi Snel',
        nameB: 'Taxi Rap',
        legend: 'K is de prijs in euro en a is het aantal kilometer.',
        question: 'Bij hoeveel kilometer is de rit bij beide bedrijven even duur?',
        unit: 'km',
      },
      party: {
        intro: 'Je wilt een zaal huren voor een feest. Twee zalen rekenen zo:',
        nameA: 'Zaal De Kroon',
        nameB: 'Zaal Het Plein',
        legend: 'K is de prijs in euro en p is het aantal personen.',
        question: 'Bij hoeveel personen is de prijs bij beide zalen gelijk?',
        unit: 'personen',
      },
    } satisfies Record<ContextId, { intro: string; nameA: string; nameB: string; legend: string; question: string; unit: string }>,
    formula: (name: string, formula: string) => `${name}: ${formula}`,
    firstCoordinate: 'Dit is de eerste coördinaat van het omslagpunt.',
    bothCoordinates: 'Bereken het omslagpunt.',

    mistakeNames: {
      EQ_ORDER: 'Volgorde niet omgedraaid',
      EQ_NOT_INVERTED: 'Bewerking niet omgekeerd',
      EQ_BRACKETS: 'Haakjes niet gebruikt',
      EQ_FIRST_STEP: 'Maar één stap teruggerekend',
      EQ_SIGN: 'Tekenfout bij het getal',
      EQ_ADDED_X: 'Letters verkeerd weggewerkt',
      EQ_DIVIDE: 'Niet of verkeerd gedeeld',
      EQ_SECOND_COORD: 'Tweede coördinaat gegeven',
      EQ_SWAPPED: 'Coördinaten omgewisseld',
      EQ_SECOND_WRONG: 'Tweede coördinaat fout',
      EQ_POINT_NOTATION: 'Coördinaten niet duidelijk gescheiden',
      EQ_ONE_SOLUTION: 'De tweede oplossing (+ of −) vergeten',
      EQ_HALVED: 'Gehalveerd in plaats van de wortel',
      EQ_NO_ROOT: 'Wortel vergeten',
      EQ_ROUNDING: 'Niet goed afgerond',
      EQ_TENTH: 'Eén tiende ernaast',
      EQ_WHOLE: 'Alleen het hele getal gegeven',
      EQ_OTHER_SIDE: 'Het andere snijpunt gegeven',
      EQ_ROOT_AGAIN: 'Wortel in plaats van kwadraat',
      EQ_WRONG_SIDE: 'Verkeerde kant van het snijpunt',
      EQ_STRICT: '< en ≤ (of > en ≥) verwisseld',
      EQ_MINUS_Y: 'De min bij −y vergeten',
      EQ_PARTLY_DIVIDED: 'Niet alles gedeeld',
    } satisfies Record<EqMistakeCode, string>,

    /**
     * Tips after a wrong answer. Those of the quadratic equations and of both
     * coordinates are approved by the teacher; the others (1st and 2nd year,
     * and tenth to unknownClamp) are PROPOSALS.
     */
    tips: {
      order: 'Bijna! Bij het terugrekenen draai je de volgorde om: wat als laatste gebeurde, maak je als eerste ongedaan.',
      notInverted: 'Let op: terug doe je het omgekeerde. + wordt −, × wordt ÷ (en andersom).',
      brackets: 'Kijk naar de haakjes: wat tussen de haakjes staat, gebeurt eerst. Begin je pijlenketting daarmee.',
      firstStep: 'Goed begin! Maar je bent nog niet klaar: reken ook de tweede pijl terug.',
      sign: (number: string, undo: string) =>
        `Let op het teken. Het losse getal links is ${number}. Dat krijg je op 0 met ${undo}, links én rechts.`,
      addedX: (letter: string) =>
        `Let op: om de ${letter} rechts op 0 te krijgen, haal je aan beide kanten evenveel ${letter} weg. Je telt ze niet op.`,
      /** The letters on the right are negative, e.g. "−5p": then you do add. */
      addedNegative: (right: string, amount: string) =>
        `Let op: rechts staat ${right}. Dat krijg je op 0 door aan beide kanten ${amount} op te tellen.`,
      divide: (letter: string) =>
        `Bijna! Kijk naar je laatste stap: deel door het getal voor de ${letter}. Bij 3${letter} = 15 is ${letter} = 15 ÷ 3.`,
      secondCoord: (letter: string) =>
        `Bijna! Dit is de tweede coördinaat van het omslagpunt. Gevraagd is de eerste coördinaat: de waarde van ${letter}.`,
      swapped: 'Bijna! Je hebt de coördinaten omgewisseld. De eerste coördinaat komt vooraan.',
      secondWrong: (letter: string) =>
        `De eerste coördinaat klopt! Vul die in één van de formules in op de plek van ${letter}. Dan krijg je de tweede coördinaat.`,
      /** PROPOSAL. */
      pointNotation: 'De getallen kloppen, maar de schrijfwijze niet. Zet bij kommagetallen een ; tussen de coördinaten, bijvoorbeeld (1,5 ; 4).',
      oneSolution: 'Bijna! Deze oplossing klopt, maar er is er nog één. Denk aan de + en de − uitkomst.',
      halved: 'Pas op: het omgekeerde van kwadrateren is niet delen door 2, maar de wortel.',
      noRoot: (letter: string) => `Goed op weg! Maar dit is ${letter}². Neem nog de wortel.`,
      rounding: 'Je zit er heel dicht bij! Rond af op één decimaal.',
      unknownChain: 'Helaas, dat klopt niet. Maak de pijlenketting en reken terug.',
      unknownBalance: 'Helaas, dat klopt niet. Controleer je stappen.',
      tenth: (target: string) =>
        `Bijna! Je zit er één tiende naast. Reken ook de waarde ervoor en de waarde erna uit. Welke uitkomst ligt het dichtst bij ${target}?`,
      tenthBoth: (letter: string, output: string) =>
        `Bijna! Je zit er één tiende naast. Reken ook de waarde ervoor en de waarde erna uit. Bij welke ${letter} is het verschil tussen de ${output}-waarden het kleinst?`,
      whole: 'Goed begin! Maar een heel getal is niet precies genoeg. Klem verder in tot op één decimaal.',
      otherSide: (side: string) => `Bijna! Dit is de oplossing bij het andere snijpunt. Gevraagd is het ${side} snijpunt.`,
      rootAgain: 'Pas op: het omgekeerde van de wortel is het kwadraat, niet nog een keer de wortel.',
      /** Havo: PROPOSALS. */
      secondCoordInequality: (letter: string) =>
        `Let op: dit is de tweede coördinaat van het snijpunt. Voor de oplossing heb je de eerste coördinaat nodig: de waarde van ${letter}.`,
      wrongSide: 'Het getal klopt! Maar dit is de verkeerde kant van het snijpunt. Schets de grafieken en kijk welke grafiek waar lager ligt.',
      strict: 'Bijna! Kijk goed naar het teken in de opgave. Bij ≤ en ≥ hoort het snijpunt er ook bij, bij < en > niet.',
      minusY: (formula: string, left: string, divisor: string) =>
        `Let op het minteken bij ${formula}. Links blijft ${left} over. Deel daarna beide kanten door ${divisor}.`,
      partlyDivided: 'Let op: deel álles aan de andere kant, ook het losse getal. Bij 2y = 4x + 6 is y = 2x + 3.',
      unknownClamp: 'Helaas, dat klopt niet. Maak een tabel en klem het antwoord in.',
    },

    /** Explanation mode. Steps approved by the teacher; texts are PROPOSALS. */
    explain: {
      step: (n: number, total: number) => `Stap ${n} van ${total}`,
      chain: {
        make: 'Maak de pijlenketting: wat gebeurt er met x? Vul de pijlen in, bijvoorbeeld × 3 of + 5.',
        wrongMake: 'Kijk nog eens naar de vergelijking: wat gebeurt er eerst met x, en wat daarna?',
        wrongBrackets: 'Let op de haakjes: wat tussen de haakjes staat, gebeurt eerst.',
        unreadableStep: 'Vul een bewerking met een getal in, bijvoorbeeld × 3 of + 5. Voor ÷ mag je ook : of / typen.',
        reverseStart: (result: string) => `Reken terug. Begin rechts bij ${result}: welke bewerking doe je terug?`,
        reverseNext: 'Welke bewerking doe je daarna terug?',
        wrongReverse: 'Terug doe je het omgekeerde: + wordt −, × wordt ÷ (en andersom).',
        between: 'Wat komt eruit?',
        outcomeX: (x: string) => `Wat komt eruit? Dat is ${x}.`,
        solution: 'Schrijf de oplossing op.',
        solutionLine: 'De oplossing van de vergelijking is',
        control: (x: string, value: string) => `Controle: vul ${x} = ${value} in de vergelijking in.`,
        fits: 'klopt',
        calcHint: (sum: string) => `Reken het nog eens na: ${sum} = …`,
        stepLabel: (n: number) => `Bewerking ${n}`,
        numberLabel: 'Getal',
      },
      balance: {
        equate: 'Stel de twee formules aan elkaar gelijk: de ene kant van het =-teken is gelijk aan de andere.',
        wrongEquate: (output: string) => `Kijk naar de formules: wat achter ${output} = staat, komt links en rechts van het =-teken.`,
        letterRight: (letter: string) => `Hoe krijg je de rechter ${letter} op 0?`,
        wrongLetterRight: (right: string, letter: string) =>
          `Rechts staat ${right}. Wat moet je doen zodat er 0${letter} overblijft? Doe links precies hetzelfde.`,
        numberLeft: 'Hoe krijg je het losse getal links op 0?',
        wrongNumberLeft: (number: string) =>
          `Links staat nog ${number}. Wat moet je doen om dat op 0 te krijgen? Doe rechts precies hetzelfde.`,
        divide: (letter: string) => `Waardoor deel je, zodat er 1${letter} overblijft?`,
        wrongDivide: (left: string, letter: string) => `Je hebt nog ${left}. Deel beide kanten door het getal voor de ${letter}.`,
        sameBothSides: 'Doe links en rechts precies hetzelfde.',
        unreadableAction: 'Vul een bewerking in, bijvoorbeeld − 3x, + 5 of ÷ 2. Voor ÷ mag je ook : of / typen.',
        newNumbers: 'Vul de nieuwe vergelijking in.',
        calcHint: (sum: string) => `Reken het nog eens na: ${sum} = …`,
        solution: (letter: string, value: string) => `De oplossing is ${letter} = ${value}.`,
        control: (letter: string, value: string) => `Controle: vul ${letter} = ${value} links en rechts in.`,
        left: 'links',
        right: 'rechts',
        fits: 'klopt',
        point: 'Schrijf het omslagpunt op. De tweede coördinaat is de uitkomst van je controle.',
        pointLine: 'Het omslagpunt is',
        wrongPoint: (x: string, y: string) => `De eerste coördinaat is de oplossing (${x}), de tweede is de uitkomst (${y}).`,
        actionLabel: (side: string) => `Bewerking ${side}`,
        numberLabel: 'Getal',
      },
      quadratic: {
        chooseMethod: 'Hoe wil je deze vergelijking oplossen?',
        chain: 'Pijlenketting',
        balance: 'Balansmethode',
        firstArrow: 'Maak de pijlenketting. Wat gebeurt er als eerste met x?',
        square: 'kwadrateren',
        /** Label above a short arrow; the soft hyphen allows two lines. */
        squareArrow: 'kwadra\u00ADteren',
        timesTwo: '× 2',
        root: 'wortel',
        wrongFirstArrow: (equation: string) => `Kijk naar ${equation}. Wat betekent het kleine tweetje bij de x?`,
        otherArrow: 'Wat gebeurt er daarna? Vul in, bijvoorbeeld × 3 of + 5.',
        rootBack: 'Hoe ga je terug van kwadrateren?',
        rootBalance: (square: string) => `Er staat nu x² = ${square}. Hoe krijg je x?`,
        halve: '÷ 2',
        rootOnly: 'alleen √',
        rootBoth: '√ en −√',
        wrongHalve: 'Het omgekeerde van kwadrateren is niet delen door 2, maar de wortel.',
        wrongRootOnly: 'Bijna! Een negatief getal in het kwadraat is ook positief. Er zijn dus twee oplossingen.',
        outcomes: 'Reken beide uitkomsten uit. Rond zo nodig af op één decimaal.',
        solutions: (solutions: string) => `De oplossingen zijn ${solutions}.`,
      },
      /** Havo: two lines (PROPOSALS, steps like the book). */
      linear: {
        removeLetter: (output: string, left: string) => `Druk ${output} uit in x. Hoe krijg je links de ${left} op 0?`,
        wrongRemoveLetter: (left: string, letter: string) =>
          `Links staat ${left}. Wat moet je doen zodat er 0${letter} overblijft? Doe rechts precies hetzelfde.`,
        newFormula: 'Vul in wat er rechts komt te staan.',
        formulaLabel: 'Rechterkant van de formule',
        wrongRewrite: (right: string) => `Rechts krijg je nu ${right}. Schrijf eerst het deel met x op en daarna het losse getal.`,
        divideAll: (divisor: string) => `Deel alles rechts door ${divisor}: het getal voor de x én het losse getal.`,
        makeEquation: (relation: string) => `Maak van de ongelijkheid een vergelijking: schrijf = in plaats van ${relation}.`,
        wrongMakeEquation: 'Neem links en rechts precies over uit de opgave.',
        point: 'Schrijf de coördinaten van het snijpunt op. De tweede coördinaat is de uitkomst van je controle.',
        pointLine: 'Het snijpunt is',
        whichSide: (first: string, second: string, lower: boolean) =>
          `Kijk naar de grafieken. Waar ligt de grafiek van ${first} ${lower ? 'lager' : 'hoger'} dan de grafiek van ${second}?`,
        wrongSide: (first: string, lower: boolean) =>
          `Volg de lijn van ${first}. Aan welke kant van het snijpunt ligt die ${lower ? 'onder' : 'boven'} de andere lijn?`,
        leftOf: (letter: string, x: string) => `links van ${letter} = ${x}`,
        rightOf: (letter: string, x: string) => `rechts van ${letter} = ${x}`,
        sideLine: (side: string, first: string, second: string, lower: boolean) =>
          `${side[0].toUpperCase()}${side.slice(1)} ligt de grafiek van ${first} ${lower ? 'lager' : 'hoger'} dan de grafiek van ${second}.`,
        solution: (inequality: string) => `Wat is dus de oplossing van ${inequality}?`,
        wrongStrict: (relation: string) => `Kijk naar het teken in de opgave: ${relation}. Hoort het snijpunt er wel of niet bij?`,
        wrongDirection: (letter: string, x: string) => `Links van ${x} zijn de waarden van ${letter} kleiner dan ${x}, rechts zijn ze groter.`,
        solutionLine: (solution: string) => `De oplossing van de ongelijkheid is ${solution}.`,
      },
      /** Inklemmen, also used for root equations. */
      clamp: {
        graphLabel: (left: string) => `Grafiek van y = ${left}`,
        graphsLabel: (first: string, second: string) => `Grafieken van ${first} en ${second}`,
        drawLine: (target: string) => `Teken de lijn y = ${target}. Tik in de grafiek op de goede hoogte.`,
        wrongLine: (target: string) => `Zoek ${target} op de y-as en tik op die hoogte.`,
        sides: { left: 'linker', right: 'rechter' },
        read: (side: string) => `Lees de eerste coördinaat van het ${side} snijpunt af. Schatten mag.`,
        readOnly: 'Lees de eerste coördinaat van het snijpunt af. Schatten mag.',
        readAny: 'Kies een snijpunt en lees de eerste coördinaat af. Schatten mag.',
        wrongRead: (letter: string) => `Ga vanaf het snijpunt recht naar de ${letter}-as. Welk getal lees je daar af?`,
        firstOutcome: (x: string, left: string) => `Vul ${x} in. Wat is de uitkomst van ${left}?`,
        firstBoth: (x: string) => `Vul ${x} in beide formules in. Rond zo nodig af op twee decimalen.`,
        start: (left: string) => `Kies een heel getal voor x en reken ${left} uit. Rond zo nodig af op twee decimalen.`,
        closer: (target: string, letter: string) =>
          `De uitkomst moet ${target} zijn. Kies een nieuwe ${letter} waarmee je dichterbij komt.`,
        closerBoth: (letter: string, output: string) =>
          `Het verschil tussen de ${output}-waarden moet zo klein mogelijk zijn. Kies een nieuwe ${letter} waarmee je dichterbij komt.`,
        neighbours: (x: string) => `Je zit er heel dichtbij! Neem ook één waarde vóór ${x} en één waarde erna.`,
        wrongNeighbour: (x: string) => `Neem de waarden die precies één tiende van ${x} af liggen.`,
        choose: (target: string) => `Bij welke x ligt de uitkomst het dichtst bij ${target}?`,
        wrongChoose: (target: string) => `Kijk naar de uitkomsten in de tabel. Hoe ver liggen ze van ${target} af?`,
        chooseBoth: (letter: string, output: string) => `Bij welke ${letter} is het verschil tussen de ${output}-waarden het kleinst?`,
        wrongChooseBoth: (letter: string, output: string) => `Reken bij elke ${letter} het verschil tussen de twee ${output}-waarden uit.`,
        solution: (solution: string) => `De oplossing is ${solution}.`,
        exact: (target: string, solution: string) => `De uitkomst is precies ${target}. De oplossing is ${solution}.`,
        tooSmall: 'te klein',
        tooBig: 'te groot',
        fits: 'klopt',
        oneDecimal: 'Kies een getal met één decimaal, bijvoorbeeld 2,4.',
        whole: 'Kies een heel getal.',
        alreadyTried: 'Deze waarde staat al in de tabel. Kies een andere waarde.',
        negativeRoot: (letter: string) => `Onder de wortel staat nu een negatief getal. Dat kan niet. Kies een grotere ${letter}.`,
        wrongOutcome: (x: string, left: string) => `Reken het nog eens na: vul ${x} in bij ${left}.`,
        valueLabel: (letter: string) => `Waarde van ${letter}`,
        outcomeLabel: (name: string) => `Uitkomst van ${name}`,
      },
    },
  },
} as const;

export type Texts = typeof nl;
