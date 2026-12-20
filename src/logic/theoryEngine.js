const CHROMATIC = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const ENHARMONIC_MAP = {
  1: ["C#", "Db"],
  3: ["D#", "Eb"],
  6: ["F#", "Gb"],
  8: ["G#", "Ab"],
  10: ["A#", "Bb"]
};

// Keys that traditionally use flats
const FLAT_KEYS = ["F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"];

// Fisher-Yates shuffle (used to pick a short random subset of keys per drill).
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const toSharp = (note) => {
  const map = { "Db": "C#", "Eb": "D#", "Gb": "F#", "Ab": "G#", "Bb": "A#", "Cb": "B", "Fb": "E", "E#": "F", "B#": "C" };
  return map[note] || note;
};

// --- CORE UTILS ---

export const spellNote = (index, keyContext) => {
  const idx = (index < 0 ? index + 12 : index) % 12;
  const note = CHROMATIC[idx];
  if (ENHARMONIC_MAP[idx]) {
    const [sharp, flat] = ENHARMONIC_MAP[idx];
    return FLAT_KEYS.includes(keyContext) ? flat : sharp;
  }
  return note;
};

export const buildScale = (root, formula) => {
  const rootIdx = CHROMATIC.indexOf(toSharp(root));
  return formula.map(semi => CHROMATIC[(rootIdx + semi) % 12]);
};

// --- DATA & FORMULAS ---

export const FORMULAS = {
  MAJOR: [0, 2, 4, 5, 7, 9, 11, 12],
  NAT_MINOR: [0, 2, 3, 5, 7, 8, 10, 12],
  HARM_MINOR: [0, 2, 3, 5, 7, 8, 11, 12],
  MEL_MINOR_UP: [0, 2, 3, 5, 7, 9, 11, 12],
  MEL_MINOR_DN: [10, 8, 7, 5, 3, 2, 0],
  IONIAN: [0, 2, 4, 5, 7, 9, 11, 12],
  DORIAN: [0, 2, 3, 5, 7, 9, 10, 12],
  PHRYGIAN: [0, 1, 3, 5, 7, 8, 10, 12],
  LYDIAN: [0, 2, 4, 6, 7, 9, 11, 12],
  MIXOLYDIAN: [0, 2, 4, 5, 7, 9, 10, 12],
  AEOLIAN: [0, 2, 3, 5, 7, 8, 10, 12],
  LOCRIAN: [0, 1, 3, 5, 6, 8, 10, 12],
  TRIAD_MAJ: [0, 4, 7],
  TRIAD_MIN: [0, 3, 7],
  DOM_7: [0, 4, 7, 10],
  MAJ_7: [0, 4, 7, 11],
  MIN_7: [0, 3, 7, 10],
  MIN_7B5: [0, 3, 6, 10],
  SUS2: [0, 2, 7],
  SUS4: [0, 5, 7],
  DOM_7_SUS4: [0, 5, 7, 10],
  PENTA_MAJ: [0, 2, 4, 7, 9, 12],
  PENTA_MIN: [0, 3, 5, 7, 10, 12],
  BLUES_MIN: [0, 3, 5, 6, 7, 10, 12],
  BLUES_MAJ: [0, 2, 3, 4, 7, 9, 12],
  BEBOP_DOM: [0, 2, 4, 5, 7, 9, 10, 11, 12],
  BEBOP_MAJ: [0, 2, 4, 5, 7, 8, 9, 11, 12],
  ALTERED: [0, 1, 3, 4, 6, 8, 10, 12],
  DIM_HW: [0, 1, 3, 4, 6, 7, 9, 10, 12],
  WHOLE_TONE: [0, 2, 4, 6, 8, 10, 12],
  // Chord shapes for the sandbox chord plotter
  DIM_TRIAD: [0, 3, 6],
  AUG_TRIAD: [0, 4, 8],
  DIM_7: [0, 3, 6, 9],
  MAJ_6: [0, 4, 7, 9],
  MIN_6: [0, 3, 7, 9],
  MAJ_9: [0, 4, 7, 11, 14],
  MIN_9: [0, 3, 7, 10, 14],
  DOM_9: [0, 4, 7, 10, 14]
};

export const HINTS = {
  MAJOR: "1 2 3 4 5 6 7 8",
  NAT_MINOR: "1 2 b3 4 5 b6 b7 8",
  HARM_MINOR: "1 2 b3 4 5 b6 7 8",
  MEL_MINOR_UP: "1 2 b3 4 5 6 7 8",
  IONIAN: "1 2 3 4 5 6 7 8",
  DORIAN: "1 2 b3 4 5 6 b7 8",
  PHRYGIAN: "1 b2 b3 4 5 b6 b7 8",
  LYDIAN: "1 2 3 #4 5 6 7 8",
  MIXOLYDIAN: "1 2 3 4 5 6 b7 8",
  AEOLIAN: "1 2 b3 4 5 b6 b7 8",
  LOCRIAN: "1 b2 b3 4 b5 b6 b7 8",
  TRIAD_MAJ: "1 3 5",
  TRIAD_MIN: "1 b3 5",
  MAJ_7: "1 3 5 7",
  MIN_7: "1 b3 5 b7",
  DOM_7: "1 3 5 b7",
  MIN_7B5: "1 b3 b5 b7",
  DIM_7: "1 b3 b5 bb7",
  SUS2: "1 2 5",
  SUS4: "1 4 5",
  DOM_7_SUS4: "1 4 5 b7",
  BEBOP_DOM: "1 2 3 4 5 6 b7 7 8",
  BEBOP_MAJ: "1 2 3 4 5 #5 6 7 8",
  ALTERED: "1 b9 #9 3 b5 #5 b7 8",
  DIM_HW: "1 b9 #9 3 #11 5 13 b7 8",
  WHOLE_TONE: "1 2 3 #4 #5 b7 8"
};

export const CIRCLE_OF_FIFTHS = ["C", "G", "D", "A", "E", "B", "Gb", "Db", "Ab", "Eb", "Bb", "F"];

export const DIATONIC_MAJOR = [
  { numeral: "Imaj7",  interval: 0, formula: "MAJ_7" },
  { numeral: "ii7",    interval: 2, formula: "MIN_7" },
  { numeral: "iii7",   interval: 4, formula: "MIN_7" },
  { numeral: "IVmaj7", interval: 5, formula: "MAJ_7" },
  { numeral: "V7",     interval: 7, formula: "DOM_7" },
  { numeral: "vi7",    interval: 9, formula: "MIN_7" },
  { numeral: "viiø7",  interval: 11, formula: "MIN_7B5" },
];

// --- ADVANCED INVERSION & ROTATION ---

export const buildInversion = (root, formulaKey, inversion = 0) => {
  const formula = FORMULAS[formulaKey];
  let notes = buildScale(root, formula);
  
  // Rotate based on inversion count
  for (let i = 0; i < inversion; i++) {
    const bottom = notes.shift();
    notes.push(bottom);
  }

  // Map to MIDI-style strings with smart octave jumping
  let currentOctave = 3;
  return notes.map((note, idx) => {
    const noteName = toSharp(note);
    if (idx > 0) {
      const prevIdx = CHROMATIC.indexOf(toSharp(notes[idx - 1]));
      const currIdx = CHROMATIC.indexOf(noteName);
      if (currIdx <= prevIdx) currentOctave++;
    }
    return `${noteName}${currentOctave}`;
  });
};

// --- QUIZ GENERATORS ---

export const generateInversionRecognitionQuiz = () => {
  const root = CIRCLE_OF_FIFTHS[Math.floor(Math.random() * CIRCLE_OF_FIFTHS.length)];
  const qualities = [
    { label: 'maj7', val: 'MAJ_7' },
    { label: 'm7', val: 'MIN_7' },
    { label: '7', val: 'DOM_7' },
    { label: 'm7b5', val: 'MIN_7B5' }
  ];
  const quality = qualities[Math.floor(Math.random() * qualities.length)];
  const inv = Math.floor(Math.random() * 4);

  return {
    type: 'INVERSION_RECOGNITION',
    question: "IDENTIFY THIS SHAPE",
    displayNotes: buildInversion(root, quality.val, inv),
    answer: {
      root: root,
      quality: quality.label,
      inversion: inv
    }
  };
};

// Chord recognition: highlight a chord (any inversion) and name it (root + quality).
// set = 'TRIAD' or 'SEVENTH'. Returns the quality choices too so the UI can
// offer every chord type (no multiple-choice guessing).
const RECOG_TRIADS = [
  { label: 'maj', val: 'TRIAD_MAJ' }, { label: 'min', val: 'TRIAD_MIN' }
];
const RECOG_SEVENTHS = [
  { label: 'maj7', val: 'MAJ_7' }, { label: 'm7', val: 'MIN_7' },
  { label: '7', val: 'DOM_7' }, { label: 'm7b5', val: 'MIN_7B5' }
];

export const generateChordRecognition = (set = 'SEVENTH') => {
  const qs = set === 'TRIAD' ? RECOG_TRIADS : RECOG_SEVENTHS;
  const root = pick(CIRCLE_OF_FIFTHS);
  const q = pick(qs);
  const inv = Math.floor(Math.random() * (set === 'TRIAD' ? 3 : 4));
  return {
    displayNotes: buildInversion(root, q.val, inv),
    answer: { root, quality: q.label, inversion: inv },
    qualities: qs.map(x => x.label)
  };
};

export const generateRomanDirectQuiz = () => {
  return CIRCLE_OF_FIFTHS.map(key => {
    const chordInfo = DIATONIC_MAJOR[Math.floor(Math.random() * DIATONIC_MAJOR.length)];
    const rootIdx = CHROMATIC.indexOf(toSharp(key));
    const chordRoot = spellNote(rootIdx + chordInfo.interval, key);
    return {
      type: 'ROMAN_DIRECT',
      question: `WHAT IS THE ${chordInfo.numeral}\nIN ${key}?`,
      answer: `${chordRoot}${getQualitySuffix(chordInfo.formula)}`,
      data: { key, chordInfo }
    };
  });
};

export const generateRomanReverseQuiz = () => {
  return CIRCLE_OF_FIFTHS.map(key => {
    const chordInfo = DIATONIC_MAJOR[Math.floor(Math.random() * DIATONIC_MAJOR.length)];
    const rootIdx = CHROMATIC.indexOf(toSharp(key));
    const chordRoot = spellNote(rootIdx + chordInfo.interval, key);
    const chordName = `${chordRoot}${getQualitySuffix(chordInfo.formula)}`;
    return {
      type: 'ROMAN_REVERSE',
      question: `${chordName} IS THE\n${chordInfo.numeral} OF...`,
      answer: key
    };
  });
};

export const generateRelativeQuiz = (type) => {
  return shuffle(CIRCLE_OF_FIFTHS).slice(0, 10).map(key => {
    const rootIdx = CHROMATIC.indexOf(toSharp(key));
    const targetIdx = type === 'MINOR' ? (rootIdx + 9) % 12 : (rootIdx + 3) % 12;
    return {
      name: `RELATIVE ${type}\nOF ${key.replace('A#', 'Bb')}`,
      answer: [CHROMATIC[targetIdx]],
      hint: type === 'MINOR' ? "THE VI DEGREE" : "THE III DEGREE"
    };
  });
};

export const generateChordQuiz = (formulaKey) => {
  return shuffle(CIRCLE_OF_FIFTHS).slice(0, 10).map(key => ({
    name: `NOTES IN\n${key} ${formulaKey.replace('TRIAD_', '').replace('_', ' ')}`,
    answer: buildScale(key, FORMULAS[formulaKey]),
    hint: HINTS[formulaKey]
  }));
};

export const get251Sequence = (key, isMinor = false) => {
  const scale = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  const idx = scale.indexOf(key);
  
  if (isMinor) {
    return [
      { root: scale[(idx + 2) % 12], quality: "m7b5" },
      { root: scale[(idx + 7) % 12], quality: "dom7" },
      { root: scale[(idx + 0) % 12], quality: "min7" }
    ];
  }

  return [
    { root: scale[(idx + 2) % 12], quality: "min7" },
    { root: scale[(idx + 7) % 12], quality: "dom7" },
    { root: scale[(idx + 0) % 12], quality: "maj7" }
  ];
};

export const generateInversions = (type = 'TRIAD') => {
  const qualities = type === 'TRIAD' ? ['TRIAD_MAJ', 'TRIAD_MIN']
    : type === 'DIM7' ? ['DIM_7']
    : ['MAJ_7', 'MIN_7', 'DOM_7', 'MIN_7B5'];
  const pool = [];
  const invNames = ["ROOT", "1ST", "2ND", "3RD"];
  const triadHints = { TRIAD_MAJ: ["1 3 5", "3 5 1", "5 1 3"], TRIAD_MIN: ["1 b3 5", "b3 5 1", "5 1 b3"] };
  const sevenHints = {
    MAJ_7: ["1 3 5 7", "3 5 7 1", "5 7 1 3", "7 1 3 5"],
    MIN_7: ["1 b3 5 b7", "b3 5 b7 1", "5 b7 1 b3", "b7 1 b3 5"],
    DOM_7: ["1 3 5 b7", "3 5 b7 1", "5 b7 1 3", "b7 1 3 5"],
    MIN_7B5: ["1 b3 b5 b7", "b3 b5 b7 1", "b5 b7 1 b3", "b7 1 b3 b5"],
    DIM_7: ["1 b3 b5 bb7", "b3 b5 bb7 1", "b5 bb7 1 b3", "bb7 1 b3 b5"]
  };

  for (let i = 0; i < 10; i++) {
    const root = CIRCLE_OF_FIFTHS[Math.floor(Math.random() * CIRCLE_OF_FIFTHS.length)];
    const quality = qualities[Math.floor(Math.random() * qualities.length)];
    const notes = buildScale(root, FORMULAS[quality]);
    const invIdx = Math.floor(Math.random() * notes.length);
    const invertedNotes = [...notes.slice(invIdx), ...notes.slice(0, invIdx)];
    let dynamicHint = type === 'TRIAD' ? triadHints[quality][invIdx] : sevenHints[quality][invIdx];

    pool.push({
      name: `${root} ${quality.replace('TRIAD_', '').replace('_', ' ')}\n${invNames[invIdx]} INV`,
      notes: invertedNotes,
      answer: invertedNotes,
      hint: dynamicHint,
      startNote: `${invertedNotes[0]}3`
    });
  }
  return pool;
};

// Helper for display names
const getQualitySuffix = (formula) => {
  const map = { MAJ_7: "maj7", MIN_7: "m7", DOM_7: "7", MIN_7B5: "ø7" };
  return map[formula] || "";
};

// --- DEGREG SHELL VOICING GENERATORS ---
const BASE_NOTES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

const getIntervalNote = (root, semitones) => {
  let idx = BASE_NOTES.indexOf(root);
  if (idx === -1) {
    const enharmonics = {"C#":"Db", "D#":"Eb", "F#":"Gb", "G#":"Ab", "A#":"Bb"};
    idx = BASE_NOTES.indexOf(enharmonics[root]);
  }
  return BASE_NOTES[(idx + semitones) % 12];
};

// This tells the PianoGame exactly which octave to center the screen on!
const getOctave = (root) => ["G", "Ab", "A", "Bb", "B"].includes(root) ? '2' : '3';

export const generateShellBlitz = () => {
  const types = [
    { label: 'maj7\n(1-7 Shell)', semi: 11 }, { label: 'maj7\n(1-3 Shell)', semi: 4 },
    { label: 'm7\n(1-7 Shell)', semi: 10 }, { label: 'm7\n(1-3 Shell)', semi: 3 },
    { label: '7\n(1-7 Shell)', semi: 10 }, { label: '7\n(1-3 Shell)', semi: 4 }
  ];

  return Array.from({ length: 15 }, () => {
    const root = BASE_NOTES[Math.floor(Math.random() * BASE_NOTES.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    
    return {
      name: `${root}${type.label}`,
      notes: [root, getIntervalNote(root, type.semi)],
      // NEW: This sends the centering data to the Piano!
      startNote: `${root}${getOctave(root)}` 
    };
  });
};

// Shell drill: a chord name and a pair ("3-7", "7-3", "9-5", "5-9"). The piano game
// checks the two notes in pair order, so the pair's notes are the chord's notes.
const SHELL_DRILL_QUALITIES = {
  m7: { symbol: 'm7', third: 3, seventh: 10 },
  '7': { symbol: '7', third: 4, seventh: 10 },
  maj7: { symbol: 'maj7', third: 4, seventh: 11 },
};
export const generateShellDrill = (quality = 'mixed', n = 10) => {
  const keys = Object.keys(SHELL_DRILL_QUALITIES);
  const pairs = ['3-7', '7-3', '9-5', '5-9'];
  let lastRoot = null;
  return Array.from({ length: n }, () => {
    let root;
    do { root = BASE_NOTES[Math.floor(Math.random() * 12)]; } while (root === lastRoot);
    lastRoot = root;
    const q = SHELL_DRILL_QUALITIES[quality === 'mixed' ? keys[Math.floor(Math.random() * keys.length)] : quality];
    const pair = pairs[Math.floor(Math.random() * pairs.length)];
    const semis = { 3: q.third, 7: q.seventh, 5: 7, 9: 2 };
    const [x, y] = pair.split('-').map(Number);
    const notes = [getIntervalNote(root, semis[x]), getIntervalNote(root, semis[y])];
    // Left-hand pairs (3, 7) sit around C3, right-hand pairs (9, 5) around C4.
    const octave = x === 3 || x === 7 ? '3' : '4';
    return { name: `${root}${q.symbol}`, notes, startNote: `${notes[0]}${octave}`, hint: pair };
  });
};

// --- VOICING LAB GENERATORS ---

const CYCLE_OF_FOURTHS = ["C", "F", "Bb", "Eb", "Ab", "Db", "Gb", "B", "E", "A", "D", "G"];

const buildVoicingNotes = (root, intervals) => intervals.map(semi => getIntervalNote(root, semi));

// Guide tones (3rds & 7ths only) through 2-5-1s in all 12 keys.
// Pattern A starts with the 3rd on the bottom (3-7); B is the reverse (7-3).
export const generateGuideTones = (pattern = 'A') => {
  const seq = [];
  shuffle(CYCLE_OF_FOURTHS).slice(0, 6).forEach(key => {
    const ii = getIntervalNote(key, 2);
    const v = getIntervalNote(key, 7);
    // Forms ALTERNATE through the progression so the line voice-leads:
    // A: Dm7(F C) -> G7(F B) -> Cmaj7(E B) — each note steps down or stays
    const forms = pattern === 'A'
      ? [
          { root: ii, suffix: 'm7', ints: [3, 10], hint: 'b3 & b7' },
          { root: v, suffix: '7', ints: [10, 16], hint: 'b7 & 3' },
          { root: key, suffix: 'maj7', ints: [4, 11], hint: '3 & 7' }
        ]
      : [
          { root: ii, suffix: 'm7', ints: [10, 15], hint: 'b7 & b3' },
          { root: v, suffix: '7', ints: [4, 10], hint: '3 & b7' },
          { root: key, suffix: 'maj7', ints: [11, 16], hint: '7 & 3' }
        ];
    forms.forEach(f => seq.push({
      name: `${f.root}${f.suffix}\n(GUIDES)`,
      notes: buildVoicingNotes(f.root, f.ints),
      hint: `${f.hint} — NO ROOT`,
      startNote: `${f.root}${getOctave(f.root)}`
    }));
  });
  return seq;
};

// Minor 2-5-1 guide tones: iiø7 -> V7 -> im7, patterns A (3-7) and B (7-3)
export const generateMinorGuideTones = (pattern = 'A') => {
  const seq = [];
  shuffle(CYCLE_OF_FOURTHS).slice(0, 6).forEach(key => {
    const ii = getIntervalNote(key, 2);
    const v = getIntervalNote(key, 7);
    // Forms alternate for smooth voice leading, same as the major version
    const forms = pattern === 'A'
      ? [
          { root: ii, suffix: 'ø7', ints: [3, 10], hint: 'b3 & b7' },
          { root: v, suffix: '7', ints: [10, 16], hint: 'b7 & 3' },
          { root: key, suffix: 'm7', ints: [3, 10], hint: 'b3 & b7' }
        ]
      : [
          { root: ii, suffix: 'ø7', ints: [10, 15], hint: 'b7 & b3' },
          { root: v, suffix: '7', ints: [4, 10], hint: '3 & b7' },
          { root: key, suffix: 'm7', ints: [10, 15], hint: 'b7 & b3' }
        ];
    forms.forEach(f => seq.push({
      name: `${f.root}${f.suffix}\n(GUIDES)`,
      notes: buildVoicingNotes(f.root, f.ints),
      hint: `${f.hint} — NO ROOT`,
      startNote: `${f.root}${getOctave(f.root)}`
    }));
  });
  return seq;
};

// Guide tones + the 9 — a 3-note voicing built on the guide tones, voice-led
// through a 2-5-1. Rings with the root on success (bass set by buildVoicingLesson).
export const generateGuideTones9 = (pattern = 'A') => {
  const seq = [];
  shuffle(CYCLE_OF_FOURTHS).slice(0, 6).forEach(key => {
    const ii = getIntervalNote(key, 2);
    const v = getIntervalNote(key, 7);
    const forms = pattern === 'A'
      ? [
          [ii, 'min', ['3', '7', '9'], 'm9', 'ii'],
          [v, 'dom', ['7', '9', '3'], '9', 'V'],
          [key, 'maj', ['3', '7', '9'], 'maj9', 'I']
        ]
      : [
          [ii, 'min', ['7', '9', '3'], 'm9', 'ii'],
          [v, 'dom', ['3', '7', '9'], '9', 'V'],
          [key, 'maj', ['7', '9', '3'], 'maj9', 'I']
        ];
    forms.forEach(f => seq.push(buildVoicingLesson(...f)));
  });
  return seq;
};

// Guide tones (3 & 7) for ALL SEVEN diatonic 7th chords in a key — the guide
// tone lines as you move up the harmonized scale. Board holds for the whole key.
export const generateDiatonicGuideTones = (pattern = 'A') => {
  const qualityOf = { MAJ_7: 'maj', MIN_7: 'min', DOM_7: 'dom', MIN_7B5: 'min' };
  const order = pattern === 'A' ? ['3', '7'] : ['7', '3'];
  const seq = [];
  shuffle(CIRCLE_OF_FIFTHS).slice(0, 2).forEach(key => {
    const rootIdx = CHROMATIC.indexOf(toSharp(key));
    DIATONIC_MAJOR.forEach(ch => {
      const chordRoot = spellNote(rootIdx + ch.interval, key);
      seq.push(buildVoicingLesson(chordRoot, qualityOf[ch.formula], order, getQualitySuffix(ch.formula), `${ch.numeral} · ${key}`));
    });
  });
  return seq;
};

// Random chords, guide tones only — no cycle to lean on
export const generateGuideToneBlitz = () => {
  const forms = [
    { suffix: 'maj7', ints: [4, 11], hint: '3 & 7' },
    { suffix: 'm7', ints: [3, 10], hint: 'b3 & b7' },
    { suffix: '7', ints: [4, 10], hint: '3 & b7' }
  ];
  return Array.from({ length: 15 }, () => {
    const root = BASE_NOTES[Math.floor(Math.random() * BASE_NOTES.length)];
    const form = forms[Math.floor(Math.random() * forms.length)];
    return {
      name: `${root}${form.suffix}\n(GUIDES)`,
      notes: buildVoicingNotes(root, form.ints),
      hint: `${form.hint} — NO ROOT`,
      startNote: `${root}${getOctave(root)}`
    };
  });
};

// --- EXTENDED CHORD VOICINGS ---
// The prompt shows a chord (e.g. Cmaj9) and a degree formula (e.g. 3-5-7-9).
// You build those chord tones bottom-to-top. On success the app rings the whole
// voicing with the root in the bass, so rootless voicings are heard in context.
// Each chord quality maps a scale degree (incl. alterations) to its semitone
// offset from the root.
const DEGREE_SEMI = {
  maj: { '1': 0, '3': 4, '5': 7, '7': 11, '9': 14, '11': 17, '#11': 18, '13': 21 },
  dom: { '1': 0, '3': 4, '5': 7, '7': 10, 'b9': 13, '9': 14, '#9': 15, '11': 17, '#11': 18, 'b13': 20, '13': 21 },
  min: { '1': 0, '3': 3, 'b3': 3, '5': 7, '7': 10, '9': 14, '11': 17, '13': 21 }
};

// Force a list of semitone offsets to ascend, adding octaves as needed, so a
// formula like 7-9-3-5 stacks as 7, 9, 3(+8ve), 5(+8ve) — a compact voicing.
const stackAscending = (semis) => {
  const out = [semis[0]];
  for (let i = 1; i < semis.length; i++) {
    let s = semis[i];
    while (s <= out[out.length - 1]) s += 12;
    out.push(s);
  }
  return out;
};

const buildVoicingLesson = (root, quality, degrees, suffix, sub) => {
  const semis = stackAscending(degrees.map(d => DEGREE_SEMI[quality][d]));
  const notes = semis.map(s => getIntervalNote(root, s % 12));
  const bottom = notes[0];
  return {
    name: `${root}${suffix}\n${sub || degrees.join('-')}`,
    notes,
    hint: `VOICING: ${degrees.join(' ')} — LOW → HIGH`,
    startNote: `${bottom}${getOctave(bottom)}`,
    bass: root
  };
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Core 9th voicings: rootless A (3-5-7-9), rootless B (7-9-3-5), shell (1-3-7-9)
// across maj9 / dom9 / m9, random key each rep.
const NINTH_FORMS = [
  { q: 'maj', suffix: 'maj9', degs: ['3', '5', '7', '9'] },
  { q: 'maj', suffix: 'maj9', degs: ['7', '9', '3', '5'] },
  { q: 'maj', suffix: 'maj9', degs: ['1', '3', '7', '9'] },
  { q: 'dom', suffix: '9', degs: ['3', '5', '7', '9'] },
  { q: 'dom', suffix: '9', degs: ['7', '9', '3', '5'] },
  { q: 'dom', suffix: '9', degs: ['1', '3', '7', '9'] },
  { q: 'min', suffix: 'm9', degs: ['3', '5', '7', '9'] },
  { q: 'min', suffix: 'm9', degs: ['7', '9', '3', '5'] },
  { q: 'min', suffix: 'm9', degs: ['1', '3', '7', '9'] }
];

export const generateNinthBlitz = () =>
  Array.from({ length: 15 }, () => {
    const form = pick(NINTH_FORMS);
    return buildVoicingLesson(pick(BASE_NOTES), form.q, form.degs, form.suffix);
  });

// Richer color voicings: 13ths, altered dominants, m11, lydian maj.
const COLOR_FORMS = [
  { q: 'dom', suffix: '13', degs: ['7', '9', '3', '13'] },
  { q: 'dom', suffix: '7b9', degs: ['3', '5', '7', 'b9'] },
  { q: 'dom', suffix: '7#9', degs: ['3', '5', '7', '#9'] },
  { q: 'maj', suffix: 'maj9#11', degs: ['3', '7', '9', '#11'] },
  { q: 'min', suffix: 'm11', degs: ['7', '9', '3', '11'] }
];

export const generateColorBlitz = () =>
  Array.from({ length: 15 }, () => {
    const form = pick(COLOR_FORMS);
    return buildVoicingLesson(pick(BASE_NOTES), form.q, form.degs, form.suffix);
  });

export const generateDeGregShells = (patternType) => {
  const cycle = ["C", "F", "Bb", "Eb", "Ab", "Db", "Gb", "B", "E", "A", "D", "G"];
  let gameSequence = [];

  shuffle(cycle).slice(0, 6).forEach(key => {
     const iiRoot = getIntervalNote(key, 2); 
     const vRoot = getIntervalNote(key, 7);  
     const iRoot = key;

     if (patternType === 'A') {
         gameSequence.push({ name: `${iiRoot}m7\n(1-7 Shell)`, notes: [iiRoot, getIntervalNote(iiRoot, 10)], startNote: `${iiRoot}${getOctave(iiRoot)}` });
         gameSequence.push({ name: `${vRoot}7\n(1-3 Shell)`, notes: [vRoot, getIntervalNote(vRoot, 4)], startNote: `${vRoot}${getOctave(vRoot)}` });
         gameSequence.push({ name: `${iRoot}maj7\n(1-7 Shell)`, notes: [iRoot, getIntervalNote(iRoot, 11)], startNote: `${iRoot}${getOctave(iRoot)}` });
     } else {
         gameSequence.push({ name: `${iiRoot}m7\n(1-3 Shell)`, notes: [iiRoot, getIntervalNote(iiRoot, 3)], startNote: `${iiRoot}${getOctave(iiRoot)}` });
         gameSequence.push({ name: `${vRoot}7\n(1-7 Shell)`, notes: [vRoot, getIntervalNote(vRoot, 10)], startNote: `${vRoot}${getOctave(vRoot)}` });
         gameSequence.push({ name: `${iRoot}maj7\n(1-3 Shell)`, notes: [iRoot, getIntervalNote(iRoot, 4)], startNote: `${iRoot}${getOctave(iRoot)}` });
     }
  });

  return gameSequence;
};

// --- DIATONIC 7THS, VOICE-LED 2-5-1s, TURNAROUNDS ---

// Harmonize a key: play all 7 diatonic 7th chords (root position) up the scale.
// A couple of random keys per run keeps it to ~2 minutes.
export const generateDiatonic7ths = () => {
  const seq = [];
  shuffle(CIRCLE_OF_FIFTHS).slice(0, 2).forEach(key => {
    const rootIdx = CHROMATIC.indexOf(toSharp(key));
    DIATONIC_MAJOR.forEach(ch => {
      const chordRoot = spellNote(rootIdx + ch.interval, key);
      seq.push({
        name: `${chordRoot}${getQualitySuffix(ch.formula)}\n${ch.numeral} of ${key}`,
        notes: buildScale(chordRoot, FORMULAS[ch.formula]),
        hint: `${ch.numeral} — ROOT POSITION`,
        startNote: `${chordRoot}${getOctave(chordRoot)}`
      });
    });
  });
  return seq;
};

// Voice-led rootless 2-5-1: ii = A form (3-5-7-9), V = compact 13th (7-9-3-13),
// I = A form. Notes barely move between chords. ~8 random keys keeps it short.
export const generateRootless251 = () => {
  const seq = [];
  shuffle(CYCLE_OF_FOURTHS).slice(0, 4).forEach(key => {
    const ii = getIntervalNote(key, 2);
    const v = getIntervalNote(key, 7);
    seq.push(buildVoicingLesson(ii, 'min', ['3', '5', '7', '9'], 'm9', 'ii'));
    seq.push(buildVoicingLesson(v, 'dom', ['7', '9', '3', '13'], '13', 'V'));
    seq.push(buildVoicingLesson(key, 'maj', ['3', '5', '7', '9'], 'maj9', 'I'));
  });
  return seq;
};

// Turnaround I-vi-ii-V drilled with guide tones (3 & 7 only) — 2 notes each,
// alternating 3-7 / 7-3 so the line voice-leads tightly. Super compact.
export const generateTurnaround = () => {
  const steps = [
    { deg: 0, q: 'maj', suf: 'maj7', order: ['3', '7'], num: 'I' },
    { deg: 9, q: 'min', suf: 'm7', order: ['7', '3'], num: 'vi' },
    { deg: 2, q: 'min', suf: 'm7', order: ['3', '7'], num: 'ii' },
    { deg: 7, q: 'dom', suf: '7', order: ['7', '3'], num: 'V' }
  ];
  const seq = [];
  shuffle(CYCLE_OF_FOURTHS).slice(0, 5).forEach(key => {
    steps.forEach(s => {
      const root = getIntervalNote(key, s.deg);
      seq.push(buildVoicingLesson(root, s.q, s.order, s.suf, s.num));
    });
  });
  return seq;
};

// --- EAR TRAINING ---
// Each question returns a `sequence` of note-groups to play in order, plus
// multiple-choice options. The component plays them and grades your answer.

const noteAt = (idx, octave) => `${CHROMATIC[((idx % 12) + 12) % 12]}${octave + Math.floor(idx / 12)}`;

// Build `count` shuffled option labels including the answer.
const buildOptions = (answer, pool, count) => {
  const others = shuffle(pool.filter(x => x.label !== answer.label)).slice(0, Math.max(0, count - 1));
  return shuffle([answer, ...others]).map(x => x.label);
};

const EAR_INTERVALS = [
  { label: 'Minor 2nd', s: 1 }, { label: 'Major 2nd', s: 2 }, { label: 'Minor 3rd', s: 3 },
  { label: 'Major 3rd', s: 4 }, { label: 'Perfect 4th', s: 5 }, { label: 'Tritone', s: 6 },
  { label: 'Perfect 5th', s: 7 }, { label: 'Minor 6th', s: 8 }, { label: 'Major 6th', s: 9 },
  { label: 'Minor 7th', s: 10 }, { label: 'Major 7th', s: 11 }, { label: 'Octave', s: 12 }
];

export const generateEarInterval = () => {
  const root = Math.floor(Math.random() * 12);
  const oct = pick([3, 4]);
  const iv = pick(EAR_INTERVALS);
  const dir = pick([1, -1]); // ascending or descending
  const n1 = noteAt(root, oct);
  const n2 = noteAt(root + dir * iv.s, oct);
  return { prompt: 'NAME THE INTERVAL', sequence: [[n1], [n2], [n1, n2]], gap: 480, answer: iv.label, options: buildOptions(iv, EAR_INTERVALS, 6) };
};

const EAR_CHORDS = [
  { label: 'Major 7', ints: [0, 4, 7, 11] },
  { label: 'Minor 7', ints: [0, 3, 7, 10] },
  { label: 'Dominant 7', ints: [0, 4, 7, 10] },
  { label: 'Half-Dim (m7b5)', ints: [0, 3, 6, 10] },
  { label: 'Diminished 7', ints: [0, 3, 6, 9] }
];

export const generateEarChord = () => {
  const root = Math.floor(Math.random() * 12);
  const oct = pick([3, 4]);
  const q = pick(EAR_CHORDS);
  // Random inversion: move the lowest `inv` chord tones up an octave, then re-sort.
  const inv = Math.floor(Math.random() * q.ints.length);
  const shifted = q.ints.map((v, i) => (i < inv ? v + 12 : v)).sort((a, b) => a - b);
  const notes = shifted.map(s => noteAt(root + s, oct));
  const seq = [...notes.map(n => [n]), notes]; // arpeggiate up, then block
  return { prompt: 'NAME THE CHORD QUALITY', sequence: seq, gap: 300, answer: q.label, options: buildOptions(q, EAR_CHORDS, 5) };
};

const EAR_PROGS = [
  { label: 'ii-V-I (major)', chords: [[2, [0, 3, 7, 10]], [7, [0, 4, 7, 10]], [0, [0, 4, 7, 11]]] },
  { label: 'ii-V-i (minor)', chords: [[2, [0, 3, 6, 10]], [7, [0, 4, 7, 10]], [0, [0, 3, 7, 10]]] },
  { label: 'I-vi-ii-V (turnaround)', chords: [[0, [0, 4, 7, 11]], [9, [0, 3, 7, 10]], [2, [0, 3, 7, 10]], [7, [0, 4, 7, 10]]] },
  { label: 'I-IV (plagal)', chords: [[0, [0, 4, 7, 11]], [5, [0, 4, 7, 11]]] },
  { label: 'I-IV-V', chords: [[0, [0, 4, 7, 11]], [5, [0, 4, 7, 11]], [7, [0, 4, 7, 10]]] },
  { label: 'i-iv-V (minor)', chords: [[0, [0, 3, 7, 10]], [5, [0, 3, 7, 10]], [7, [0, 4, 7, 10]]] },
  { label: 'I-V-vi-IV (pop)', chords: [[0, [0, 4, 7, 11]], [7, [0, 4, 7, 10]], [9, [0, 3, 7, 10]], [5, [0, 4, 7, 11]]] }
];

export const generateEarProgression = () => {
  const key = Math.floor(Math.random() * 12);
  const p = pick(EAR_PROGS);
  const sequence = p.chords.map(([deg, ints]) => ints.map(s => noteAt(key + deg + s, 3)));
  return { prompt: 'NAME THE PROGRESSION', sequence, gap: 780, answer: p.label, options: buildOptions(p, EAR_PROGS, 5) };
};

// Play a scale/mode ascending (one note at a time), identify by ear.
const earScaleQuestion = (prompt, list, optCount = 6) => {
  const root = Math.floor(Math.random() * 12);
  const oct = pick([3, 4]);
  const choice = pick(list);
  const sequence = FORMULAS[choice.f].map(s => [noteAt(root + s, oct)]);
  return { prompt, sequence, gap: 260, answer: choice.label, options: buildOptions(choice, list, optCount) };
};

const EAR_MODES = [
  { label: 'Ionian (Major)', f: 'IONIAN' }, { label: 'Dorian', f: 'DORIAN' },
  { label: 'Phrygian', f: 'PHRYGIAN' }, { label: 'Lydian', f: 'LYDIAN' },
  { label: 'Mixolydian', f: 'MIXOLYDIAN' }, { label: 'Aeolian (Minor)', f: 'AEOLIAN' },
  { label: 'Locrian', f: 'LOCRIAN' }
];

export const generateEarMode = () => earScaleQuestion('NAME THE MODE', EAR_MODES);

const EAR_SCALES = [
  { label: 'Major', f: 'MAJOR' }, { label: 'Natural Minor', f: 'NAT_MINOR' },
  { label: 'Harmonic Minor', f: 'HARM_MINOR' }, { label: 'Melodic Minor', f: 'MEL_MINOR_UP' },
  { label: 'Major Pentatonic', f: 'PENTA_MAJ' }, { label: 'Minor Pentatonic', f: 'PENTA_MIN' },
  { label: 'Blues', f: 'BLUES_MIN' }, { label: 'Whole Tone', f: 'WHOLE_TONE' },
  { label: 'Diminished (H-W)', f: 'DIM_HW' }
];

export const generateEarScale = () => earScaleQuestion('NAME THE SCALE', EAR_SCALES);

// --- SANDBOX CHORD IDENTIFICATION ---
// Given a set of played note names (e.g. ["C3","E3","G4"]), return the chord
// name, trying each note as the potential root so inversions still match.
export const SANDBOX_QUALITIES = [
  { label: 'Major', formula: 'TRIAD_MAJ' }, { label: 'Minor', formula: 'TRIAD_MIN' },
  { label: 'Dim', formula: 'DIM_TRIAD' }, { label: 'Aug', formula: 'AUG_TRIAD' },
  { label: 'Sus4', formula: 'SUS4' }, { label: 'Sus2', formula: 'SUS2' },
  { label: 'Maj7', formula: 'MAJ_7' }, { label: 'Min7', formula: 'MIN_7' },
  { label: 'Dom7', formula: 'DOM_7' }, { label: 'm7b5', formula: 'MIN_7B5' },
  { label: 'Dim7', formula: 'DIM_7' }, { label: '6', formula: 'MAJ_6' },
  { label: 'm6', formula: 'MIN_6' }, { label: 'Maj9', formula: 'MAJ_9' },
  { label: 'Min9', formula: 'MIN_9' }, { label: 'Dom9', formula: 'DOM_9' }
];

const CHORD_SIGNATURES = [
  { suf: 'maj7', pcs: [0, 4, 7, 11] }, { suf: 'm7', pcs: [0, 3, 7, 10] },
  { suf: '7', pcs: [0, 4, 7, 10] }, { suf: 'm7b5', pcs: [0, 3, 6, 10] },
  { suf: 'dim7', pcs: [0, 3, 6, 9] }, { suf: 'mMaj7', pcs: [0, 3, 7, 11] },
  { suf: '6', pcs: [0, 4, 7, 9] }, { suf: 'm6', pcs: [0, 3, 7, 9] },
  { suf: 'maj9', pcs: [0, 2, 4, 7, 11] }, { suf: 'm9', pcs: [0, 2, 3, 7, 10] },
  { suf: '9', pcs: [0, 2, 4, 7, 10] },
  { suf: '', pcs: [0, 4, 7] }, { suf: 'm', pcs: [0, 3, 7] },
  { suf: 'dim', pcs: [0, 3, 6] }, { suf: 'aug', pcs: [0, 4, 8] },
  { suf: 'sus4', pcs: [0, 5, 7] }, { suf: 'sus2', pcs: [0, 2, 7] }
];

export const identifyChord = (noteNames) => {
  const pcs = [...new Set(noteNames.map(n => CHROMATIC.indexOf(toSharp(n.replace(/\d+/g, '')))))].filter(x => x >= 0);
  if (pcs.length < 3) return '';
  for (const root of pcs) {
    const rel = [...new Set(pcs.map(p => ((p - root) % 12 + 12) % 12))].sort((a, b) => a - b);
    for (const sig of CHORD_SIGNATURES) {
      const sigSet = [...new Set(sig.pcs.map(i => i % 12))].sort((a, b) => a - b);
      if (rel.length === sigSet.length && rel.every((v, i) => v === sigSet[i])) {
        return `${CHROMATIC[root]}${sig.suf}`;
      }
    }
  }
  return '';
};

// "Play the VII in C" — prompt a bare numeral + key; you play the diatonic 7th
// chord on that degree (root position). Board centers on the chord root; the
// challenge is recalling the quality (e.g. VII of C = half-diminished) & spelling.
const BARE_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export const generateDiatonicChallenge = () =>
  Array.from({ length: 14 }, () => {
    const key = pick(CIRCLE_OF_FIFTHS);
    const di = Math.floor(Math.random() * 7);
    const ch = DIATONIC_MAJOR[di];
    const rootIdx = CHROMATIC.indexOf(toSharp(key));
    const chordRoot = spellNote(rootIdx + ch.interval, key);
    return {
      name: `${BARE_NUMERALS[di]}\nin ${key}`,
      notes: buildScale(chordRoot, FORMULAS[ch.formula]),
      hint: 'PLAY THE DIATONIC 7TH',
      startNote: `${chordRoot}${getOctave(chordRoot)}`
    };
  });

// --- CALL & RESPONSE (minor blues licks) ---
// Licks are semitone offsets from the tonic (minor blues context), so they
// transpose to any key. Kept within ~an octave for a phone keyboard.
const BLUES_LICKS = [
  { name: 'Descending', degs: [10, 7, 6, 5, 3, 0] },       // b7 5 b5 4 b3 1
  { name: 'Ascending', degs: [0, 3, 5, 6, 7, 10] },        // 1 b3 4 b5 5 b7
  { name: 'The Curl', degs: [0, 3, 5, 6, 5, 3, 0] },       // 1 b3 4 b5 4 b3 1
  { name: 'Box Shape', degs: [7, 10, 12, 10, 7] },         // 5 b7 8 b7 5
  { name: 'Call Phrase', degs: [12, 10, 7, 6, 5, 3] },     // 8 b7 5 b5 4 b3
  { name: 'The Roll', degs: [0, 3, 0, 3, 5, 3, 0] }        // 1 b3 1 b3 4 b3 1
];

const lickNote = (rootIdx, deg) => `${CHROMATIC[(rootIdx + deg) % 12]}${3 + Math.floor((rootIdx + deg) / 12)}`;

// mode: 'BASIC' (respond in same key) or 'TRANSPOSE' (respond in a target key)
export const generateLickChallenge = (mode = 'BASIC') => {
  return Array.from({ length: 6 }, () => {
    const lick = pick(BLUES_LICKS);
    const sourceKey = pick(CIRCLE_OF_FIFTHS);
    const answerKey = mode === 'TRANSPOSE' ? getIntervalNote(sourceKey, pick([2, 3, 5, 7])) : sourceKey;
    const srcIdx = CHROMATIC.indexOf(toSharp(sourceKey));
    const ansIdx = CHROMATIC.indexOf(toSharp(answerKey));
    return {
      lickName: lick.name,
      sourceKey,
      answerKey,
      callNotes: lick.degs.map(d => lickNote(srcIdx, d)),   // what you hear
      targetNotes: lick.degs.map(d => lickNote(ansIdx, d))  // what you must play
    };
  });
};