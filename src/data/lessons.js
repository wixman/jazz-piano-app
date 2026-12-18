// --- INTERNAL THEORY ENGINE ---
const CHROMATIC = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const CIRCLE_OF_FIFTHS = ["C", "G", "D", "A", "E", "B", "Gb", "Db", "Ab", "Eb", "Bb", "F"];

// DUO-STYLE SOFT TASTEFUL PALETTE
const COLORS = {
  MINT:   { bg: "#58cc02", shadow: "#46a302" },
  BLUE:   { bg: "#1cb0f6", shadow: "#1899d6" },
  PURPLE: { bg: "#ce82ff", shadow: "#af69e0" },
  CORAL:  { bg: "#ff5252", shadow: "#e54949" },
  GOLD:   { bg: "#ffc800", shadow: "#e5a400" },
  SLATE:  { bg: "#777777", shadow: "#555555" }
};

const toSharp = (note) => {
  const map = { "Db": "C#", "Eb": "D#", "Gb": "F#", "Ab": "G#", "Bb": "A#", "Cb": "B", "Fb": "E", "E#": "F", "B#": "C" };
  return map[note] || note;
};

const buildScale = (root, formula) => {
  const rootIdx = CHROMATIC.indexOf(toSharp(root));
  return formula.map(semi => CHROMATIC[(rootIdx + semi) % 12]);
};

const FORMULAS = {
  MAJOR: [0, 2, 4, 5, 7, 9, 11, 12], NAT_MINOR: [0, 2, 3, 5, 7, 8, 10, 12], HARM_MINOR: [0, 2, 3, 5, 7, 8, 11, 12],
  MEL_MINOR_UP: [0, 2, 3, 5, 7, 9, 11, 12], MEL_MINOR_DN: [10, 8, 7, 5, 3, 2, 0],
  IONIAN: [0, 2, 4, 5, 7, 9, 11, 12], DORIAN: [0, 2, 3, 5, 7, 9, 10, 12], PHRYGIAN: [0, 1, 3, 5, 7, 8, 10, 12],
  LYDIAN: [0, 2, 4, 6, 7, 9, 11, 12], MIXOLYDIAN: [0, 2, 4, 5, 7, 9, 10, 12], AEOLIAN: [0, 2, 3, 5, 7, 8, 10, 12],
  LOCRIAN: [0, 1, 3, 5, 6, 8, 10, 12], TRIAD_MAJ: [0, 4, 7], TRIAD_MIN: [0, 3, 7],
  MAJ_7: [0, 4, 7, 11], MIN_7: [0, 3, 7, 10], DOM_7: [0, 4, 7, 10], MIN_7B5: [0, 3, 6, 10],
};

const HINTS = {
  MAJOR: "1 2 3 4 5 6 7 8", NAT_MINOR: "1 2 b3 4 5 b6 b7 8", HARM_MINOR: "1 2 b3 4 5 b6 7 8",
  MEL_MINOR_UP: "1 2 b3 4 5 6 7 8", IONIAN: "1 2 3 4 5 6 7 8", DORIAN: "1 2 b3 4 5 6 b7 8",
  PHRYGIAN: "1 b2 b3 4 5 b6 b7 8", LYDIAN: "1 2 3 #4 5 6 7 8", MIXOLYDIAN: "1 2 3 4 5 6 b7 8",
  AEOLIAN: "1 2 b3 4 5 b6 b7 8", LOCRIAN: "1 b2 b3 4 b5 b6 b7 8", TRIAD_MAJ: "1 3 5",
  TRIAD_MIN: "1 b3 5", MAJ_7: "1 3 5 7", MIN_7: "1 b3 5 b7", DOM_7: "1 3 5 b7", MIN_7B5: "1 b3 b5 b7"
};

// --- QUIZ GENERATORS ---
export const generateRelativeQuiz = (type) => {
  return CIRCLE_OF_FIFTHS.map(key => {
    const rootIdx = CHROMATIC.indexOf(toSharp(key));
    const targetIdx = type === 'MINOR' ? (rootIdx + 9) % 12 : (rootIdx + 3) % 12;
    return {
      name: `RELATIVE ${type}\nOF ${key.replace('A#', 'Bb')}`,
      answer: [CHROMATIC[targetIdx]], // Array format for multi-note support
      hint: type === 'MINOR' ? "THE VI DEGREE" : "THE III DEGREE"
    };
  });
};

export const generateChordQuiz = (formulaKey) => {
  return CIRCLE_OF_FIFTHS.map(key => ({
    name: `NOTES IN\n${key} ${formulaKey.replace('TRIAD_', '').replace('_', ' ')}`,
    answer: buildScale(key, FORMULAS[formulaKey]),
    hint: HINTS[formulaKey]
  }));
};

// --- IMPROVED INVERSION GENERATOR ---
export const generateInversions = (type = 'TRIAD') => {
  const qualities = type === 'TRIAD' ? ['TRIAD_MAJ', 'TRIAD_MIN'] : ['MAJ_7', 'MIN_7', 'DOM_7', 'MIN_7B5'];
  const pool = [];
  const invNames = ["ROOT", "1ST", "2ND", "3RD"];
  const triadHints = { TRIAD_MAJ: ["1 3 5", "3 5 1", "5 1 3"], TRIAD_MIN: ["1 b3 5", "b3 5 1", "5 1 b3"] };
  const sevenHints = {
    MAJ_7: ["1 3 5 7", "3 5 7 1", "5 7 1 3", "7 1 3 5"],
    MIN_7: ["1 b3 5 b7", "b3 5 b7 1", "5 b7 1 b3", "b7 1 b3 5"],
    DOM_7: ["1 3 5 b7", "3 5 b7 1", "5 b7 1 3", "b7 1 3 5"],
    MIN_7B5: ["1 b3 b5 b7", "b3 b5 b7 1", "b5 b7 1 b3", "b7 1 b3 5"]
  };

  for (let i = 0; i < 24; i++) {
    const root = CIRCLE_OF_FIFTHS[Math.floor(Math.random() * CIRCLE_OF_FIFTHS.length)];
    const quality = qualities[Math.floor(Math.random() * qualities.length)];
    const notes = buildScale(root, FORMULAS[quality]);
    const invIdx = Math.floor(Math.random() * notes.length);
    const invertedNotes = [...notes.slice(invIdx), ...notes.slice(0, invIdx)];
    let dynamicHint = type === 'TRIAD' ? triadHints[quality][invIdx] : sevenHints[quality][invIdx];

    pool.push({
      name: `${root} ${quality.replace('TRIAD_', '').replace('_', ' ')}\n${invNames[invIdx]} INV`,
      notes: invertedNotes,
      answer: invertedNotes, // Added for QuizGame compatibility
      hint: dynamicHint, 
      startNote: `${invertedNotes[0]}3` 
    });
  }
  return pool;
};

const levelFactory = (id, label, colors, formulaKey, isMelodic = false) => {
  const isScale = id.includes('scale') || id.includes('minor') || id.includes('mode');
  return {
    id, label, color: colors.bg, shadowColor: colors.shadow, gameType: "PIANO", isSequential: isScale, isMelodicMinor: isMelodic,
    formula: HINTS[formulaKey] || "",
    chords: CIRCLE_OF_FIFTHS.map(key => ({
      name: `${key}\n${label.split(' ')[0]}`,
      notes: buildScale(key, FORMULAS[formulaKey] || [0]),
      descendingNotes: isMelodic ? buildScale(key, FORMULAS.MEL_MINOR_DN) : [],
      startNote: `${key}${["G", "A", "B", "F"].includes(key) ? '2' : '3'}`
    }))
  };
};

export const roadmap = [
  {
    id: "unit_0",
    title: "FOUNDATIONS",
    levels: [
      { id: "note_blitz", label: "NOTE BLITZ", color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow, isRandomBlitz: true, chords: [] },
      { id: "interval_blitz", label: "INTERVAL BLITZ", color: COLORS.BLUE.bg, shadowColor: COLORS.BLUE.shadow, isIntervalBlitz: true, chords: [] },
      levelFactory("major_scales", "MAJOR SCALE", COLORS.CORAL, "MAJOR"),
      { id: "rel_minor_quiz", label: "REL MINOR QUIZ", color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow, isQuiz: true, quizType: 'MINOR', chords: [] },
      { id: "rel_major_quiz", label: "REL MAJOR QUIZ", color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow, isQuiz: true, quizType: 'MAJOR', chords: [] },
      levelFactory("natural_minor", "NAT MINOR SCALE", COLORS.BLUE, "NAT_MINOR"),
      levelFactory("harmonic_minor", "HARM MINOR SCALE", COLORS.GOLD, "HARM_MINOR"),
      levelFactory("melodic_minor", "MEL MINOR SCALE", COLORS.PURPLE, "MEL_MINOR_UP", true)
    ]
  },
  {
    id: "unit_1",
    title: "TRIADS",
    levels: [
      levelFactory("triads_maj", "MAJOR TRIADS", COLORS.MINT, "TRIAD_MAJ"),
      { id: "triads_maj_quiz", label: "MAJ TRIAD QUIZ", color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow, isQuiz: true, formula: 'TRIAD_MAJ', chords: [] },
      levelFactory("triads_min", "MINOR TRIADS", COLORS.BLUE, "TRIAD_MIN"),
      { id: "triads_min_quiz", label: "MIN TRIAD QUIZ", color: COLORS.BLUE.bg, shadowColor: COLORS.BLUE.shadow, isQuiz: true, formula: 'TRIAD_MIN', chords: [] },
      { id: "triad_inversions", label: "INVERSIONS", color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow, isInversion: true, type: 'TRIAD', chords: [] },
      { id: "triad_inv_quiz", label: "INV QUIZ", color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow, isQuiz: true, isInversion: true, type: 'TRIAD', chords: [] }
    ]
  },
  {
    id: "unit_2",
    title: "7TH CHORDS",
    levels: [
      levelFactory("maj_7th", "MAJOR 7THS", COLORS.CORAL, "MAJ_7"),
      { id: "maj_7th_quiz", label: "MAJ7 QUIZ", color: COLORS.CORAL.bg, shadowColor: COLORS.CORAL.shadow, isQuiz: true, formula: 'MAJ_7', chords: [] },
      levelFactory("min_7th", "MINOR 7THS", COLORS.BLUE, "MIN_7"),
      { id: "min_7th_quiz", label: "MIN7 QUIZ", color: COLORS.BLUE.bg, shadowColor: COLORS.BLUE.shadow, isQuiz: true, formula: 'MIN_7', chords: [] },
      levelFactory("dom_7th", "DOMINANT 7THS", COLORS.GOLD, "DOM_7"),
      { id: "dom_7th_quiz", label: "DOM7 QUIZ", color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow, isQuiz: true, formula: 'DOM_7', chords: [] },
      levelFactory("min7b5", "HALF DIM", COLORS.MINT, "MIN_7B5"),
      { id: "min7b5_quiz", label: "m7b5 QUIZ", color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow, isQuiz: true, formula: 'MIN_7B5', chords: [] },
      { id: "7th_inversions", label: "7TH INV", color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow, isInversion: true, type: '7TH', chords: [] },
      { id: "7th_inv_quiz", label: "7TH INV QUIZ", color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow, isQuiz: true, isInversion: true, type: '7TH', chords: [] }
    ]
  },
  {
    id: "unit_3",
    title: "MODES",
    levels: [
      levelFactory("mode_ionian", "IONIAN", COLORS.CORAL, "IONIAN"),
      levelFactory("mode_dorian", "DORIAN", COLORS.BLUE, "DORIAN"),
      levelFactory("mode_phrygian", "PHRYGIAN", COLORS.GOLD, "PHRYGIAN"),
      levelFactory("mode_lydian", "LYDIAN", COLORS.PURPLE, "LYDIAN"),
      levelFactory("mode_mixo", "MIXOLYDIAN", COLORS.CORAL, "MIXOLYDIAN"),
      levelFactory("mode_aeolian", "AEOLIAN", COLORS.BLUE, "AEOLIAN"),
      levelFactory("mode_locrian", "LOCRIAN", COLORS.MINT, "LOCRIAN")
    ]
  }
];