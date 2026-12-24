import { COLORS } from './constants';

export const roadmap = [
  {
    id: 'unit-harmony-games',
    title: 'HARMONY GAMES',
    levels: [
      { id: 'game-transpose', type: 'THEORY_GAME', gameKind: 'TRANSPOSE', label: 'TRANSPOSE THE PROGRESSION', color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow },
      { id: 'game-substitution', type: 'THEORY_GAME', gameKind: 'SUBSTITUTION', label: 'SUBSTITUTION DRILL', color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow },
      { id: 'game-colour', type: 'THEORY_GAME', gameKind: 'COLOUR', label: 'ALTERED & COLOUR TONES', color: COLORS.CORAL.bg, shadowColor: COLORS.CORAL.shadow },
      { id: 'game-altered', type: 'THEORY_GAME', gameKind: 'ALTERED', label: 'ALTERED DOMINANTS', color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow },
      { id: 'game-alt', type: 'THEORY_GAME', gameKind: 'ALT', label: '7ALT · ALTERED DOMINANT', color: COLORS.CORAL.bg, shadowColor: COLORS.CORAL.shadow },
      { id: 'game-extensions', type: 'THEORY_GAME', gameKind: 'EXTENSIONS', label: '9s ON DOMINANTS AND MINORS', color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow },
      { id: 'shell-m7', type: 'PIANO', isShellDrill: true, shellQuality: 'm7', label: 'SHELL VOICINGS · m7', color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow },
      { id: 'shell-7', type: 'PIANO', isShellDrill: true, shellQuality: '7', label: 'SHELL VOICINGS · 7', color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow },
      { id: 'shell-maj7', type: 'PIANO', isShellDrill: true, shellQuality: 'maj7', label: 'SHELL VOICINGS · maj7', color: COLORS.COOL_BLUE.bg, shadowColor: COLORS.COOL_BLUE.shadow },
      { id: 'shell-mixed', type: 'PIANO', isShellDrill: true, shellQuality: 'mixed', label: 'SHELL VOICINGS · MIXED', color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow },
      { id: 'shell-95-m7', type: 'PIANO', isShellDrill: true, shellQuality: 'm7', shellPairs: ['9-5', '5-9'], label: 'SHELL 9-5 · m7', color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow },
      { id: 'shell-95-7', type: 'PIANO', isShellDrill: true, shellQuality: '7', shellPairs: ['9-5', '5-9'], label: 'SHELL 9-5 · 7', color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow },
      { id: 'shell-95-maj7', type: 'PIANO', isShellDrill: true, shellQuality: 'maj7', shellPairs: ['9-5', '5-9'], label: 'SHELL 9-5 · maj7', color: COLORS.COOL_BLUE.bg, shadowColor: COLORS.COOL_BLUE.shadow }
    ]
  },
  {
    id: "unit_0",
    title: "FOUNDATIONS",
    levels: [
      { id: "note_blitz", label: "NOTE BLITZ", color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow, type: "PIANO", isRandomBlitz: true },
      { id: "interval_blitz", label: "INTERVAL BLITZ", color: COLORS.BLUE.bg, shadowColor: COLORS.BLUE.shadow, type: "PIANO", isIntervalBlitz: true },
      { id: "rel_minor_quiz", label: "REL MINOR QUIZ", color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow, type: "QUIZ", quizType: 'MINOR' },
      { id: "rel_major_quiz", label: "REL MAJOR QUIZ", color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow, type: "QUIZ", quizType: 'MAJOR' },
    ]
  },
  {
    id: 'unit-ear',
    title: 'EAR TRAINING',
    levels: [
      { id: 'ear-intervals', type: 'EAR', earType: 'INTERVAL', label: 'INTERVAL RECOGNITION', color: COLORS.MINT.bg },
      { id: 'ear-chords', type: 'EAR', earType: 'CHORD', label: 'CHORD QUALITY', color: COLORS.GOLD.bg },
      { id: 'ear-progressions', type: 'EAR', earType: 'PROGRESSION', label: 'PROGRESSION ID', color: COLORS.PURPLE.bg },
      { break: true },
      { id: 'ear-modes', type: 'EAR', earType: 'MODE', label: 'GUESS THE MODE', color: COLORS.COOL_BLUE.bg },
      { id: 'ear-scales', type: 'EAR', earType: 'SCALE', label: 'GUESS THE SCALE', color: COLORS.CORAL.bg }
    ]
  },
  {
    id: 'unit-call-response',
    title: 'CALL & RESPONSE',
    levels: [
      { id: 'lick-basic', type: 'CALL_RESPONSE', lickMode: 'BASIC', label: 'BLUES LICKS (BY EAR)', color: COLORS.GOLD.bg },
      { id: 'lick-transpose', type: 'CALL_RESPONSE', lickMode: 'TRANSPOSE', label: 'BLUES LICKS (TRANSPOSE)', color: COLORS.CORAL.bg, difficulty: 'HARD' }
    ]
  },
  {
    id: "unit_scales",
    title: "SCALES",
    levels: [
      { id: "major_scales", label: "MAJOR SCALE QUIZ", type: "PIANO", formulaKey: "MAJOR", color: COLORS.CORAL.bg },
      { id: "natural_minor_scale", label: "NATURAL MINOR SCALE", type: "PIANO", formulaKey: "NAT_MINOR", color: COLORS.BLUE.bg },
      { id: "harmonic_minor_scale", label: "HARMONIC MINOR SCALE", type: "PIANO", formulaKey: "HARM_MINOR", color: COLORS.GOLD.bg },
      { id: "melodic_minor_scale", label: "MELODIC MINOR SCALE", type: "PIANO", formulaKey: "MEL_MINOR_UP", isMelodic: true, color: COLORS.PURPLE.bg },
      { break: true },
      { id: "penta_maj_scale", label: "MAJOR PENTATONIC SCALE", type: "PIANO", formulaKey: "PENTA_MAJ", color: COLORS.MINT.bg },
      { id: "penta_min_scale", label: "MINOR PENTATONIC SCALE", type: "PIANO", formulaKey: "PENTA_MIN", color: COLORS.BLUE.bg },
      { break: true },
      { id: "blues_maj_scale", label: "MAJOR BLUES SCALE", type: "PIANO", formulaKey: "BLUES_MAJ", color: COLORS.GOLD.bg },
      { id: "blues_min_scale", label: "MINOR BLUES SCALE", type: "PIANO", formulaKey: "BLUES_MIN", color: COLORS.PURPLE.bg }
    ]
  },
  {
    id: "unit_1",
    title: "TRIADS",
    levels: [
      { id: "triads_maj", label: "MAJOR TRIADS", color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow, type: "PIANO", formulaKey: "TRIAD_MAJ" },
      { id: "triads_maj_quiz", label: "MAJ TRIAD QUIZ", color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow, type: "QUIZ", formulaKey: 'TRIAD_MAJ' },
      { id: "triads_min", label: "MINOR TRIADS", color: COLORS.BLUE.bg, shadowColor: COLORS.BLUE.shadow, type: "PIANO", formulaKey: "TRIAD_MIN" },
      { id: "triads_min_quiz", label: "MIN TRIAD QUIZ", color: COLORS.BLUE.bg, shadowColor: COLORS.BLUE.shadow, type: "QUIZ", formulaKey: 'TRIAD_MIN' },
      { id: "triad_inversions", label: "INVERSIONS", color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow, type: "PIANO", isInversion: true, invType: 'TRIAD' },
      { id: "triad_inv_quiz", label: "INV QUIZ", color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow, type: "QUIZ", isInversion: true, invType: 'TRIAD' },
      { id: "triad_name", label: "NAME THE TRIAD", color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow, type: "CHORD_ID", recogSet: 'TRIAD', askInversion: false }
    ]
  },
  {
    id: "unit_2",
    title: "7TH CHORDS",
    levels: [
      { id: "maj_7th", label: "MAJOR 7THS", color: COLORS.CORAL.bg, shadowColor: COLORS.CORAL.shadow, type: "PIANO", formulaKey: "MAJ_7" },
      { id: "maj_7th_quiz", label: "MAJ7 QUIZ", color: COLORS.CORAL.bg, shadowColor: COLORS.CORAL.shadow, type: "QUIZ", formulaKey: 'MAJ_7' },
      { id: "min_7th", label: "MINOR 7THS", color: COLORS.BLUE.bg, shadowColor: COLORS.BLUE.shadow, type: "PIANO", formulaKey: "MIN_7" },
      { id: "min_7th_quiz", label: "MIN7 QUIZ", color: COLORS.BLUE.bg, shadowColor: COLORS.BLUE.shadow, type: "QUIZ", formulaKey: 'MIN_7' },
      { id: "dom_7th", label: "DOMINANT 7THS", color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow, type: "PIANO", formulaKey: "DOM_7" },
      { id: "dom_7th_quiz", label: "DOM7 QUIZ", color: COLORS.GOLD.bg, shadowColor: COLORS.GOLD.shadow, type: "QUIZ", formulaKey: 'DOM_7' },
      { id: "min7b5", label: "HALF DIMINISHED", color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow, type: "PIANO", formulaKey: "MIN_7B5" },
      { id: "min7b5_quiz", label: "HALF DIMINISHED QUIZ", color: COLORS.MINT.bg, shadowColor: COLORS.MINT.shadow, type: "QUIZ", formulaKey: 'MIN_7B5' },
      { break: true },
      { id: "7th_inversions", label: "7TH INV", color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow, type: "PIANO", isInversion: true, invType: '7TH' },
      { id: "7th_inv_quiz", label: "7TH INV QUIZ", color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow, type: "QUIZ", isInversion: true, invType: '7TH' },
      { id: 'seventh_name', label: 'NAME THE 7TH', type: 'CHORD_ID', recogSet: 'SEVENTH', askInversion: false, color: '#a855f7', shadowColor: '#7e22ce' },
      { id: 'inversion-id-1', label: '7TH SHAPE + INVERSION', type: 'INVERSION_RECOGNITION', recogSet: 'SEVENTH', askInversion: true, symbol: 'inv', color: '#a855f7', shadowColor: '#7e22ce', difficulty: 'HARD' }
    ]
  },
  {
    id: 'unit-dim7',
    title: 'DIMINISHED 7THS',
    levels: [
      { id: 'dim7_piano', label: 'DIMINISHED 7THS', type: 'PIANO', formulaKey: 'DIM_7', color: COLORS.DARK_RED.bg, shadowColor: COLORS.DARK_RED.shadow },
      { id: 'dim7_quiz', label: 'DIM7 QUIZ', type: 'QUIZ', formulaKey: 'DIM_7', color: COLORS.DARK_RED.bg, shadowColor: COLORS.DARK_RED.shadow },
      { id: 'dim7_inv', label: 'DIM7 INVERSIONS', type: 'PIANO', isInversion: true, invType: 'DIM7', color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow }
    ]
  },
  {
    id: 'unit-shells',
    title: 'SHELL VOICINGS',
    levels: [
      { id: 'shell-blitz', type: 'PIANO', label: 'RANDOM SHELL BLITZ', isShellBlitz: true },
      { id: 'degreg-a', type: 'PIANO', label: 'PATTERN A (1-7, 1-3, 1-7)', isDeGregA: true, voiceLeading: true },
      { id: 'degreg-b', type: 'PIANO', label: 'PATTERN B (1-3, 1-7, 1-3)', isDeGregB: true, voiceLeading: true }
    ]
  },
  {
    id: 'unit-voicing-lab',
    title: 'VOICING LAB',
    levels: [
      { id: 'guide-tones-251', type: 'PIANO', label: 'GUIDE TONES 2-5-1 (3-7)', isGuideTones: 'A', voiceLeading: true, color: COLORS.MINT.bg },
      { id: 'guide-tones-251-b', type: 'PIANO', label: 'GUIDE TONES 2-5-1 (7-3)', isGuideTones: 'B', voiceLeading: true, color: COLORS.MINT.bg },
      { id: 'guide-tone-blitz', type: 'PIANO', label: 'GUIDE TONE BLITZ', isGuideToneBlitz: true, color: COLORS.GOLD.bg },
      { break: true },
      { id: 'guide-tones-min-251', type: 'PIANO', label: 'MINOR GUIDES 2-5-1 (3-7)', isMinorGuideTones: 'A', voiceLeading: true, color: COLORS.PURPLE.bg },
      { id: 'guide-tones-min-251-b', type: 'PIANO', label: 'MINOR GUIDES 2-5-1 (7-3)', isMinorGuideTones: 'B', voiceLeading: true, color: COLORS.PURPLE.bg },
      { break: true },
      { id: 'guide-tones-9', type: 'PIANO', label: 'GUIDE TONES + 9 (2-5-1)', isGuideTones9: 'A', voiceLeading: true, color: COLORS.COOL_BLUE.bg },
      { id: 'diatonic-guides', type: 'PIANO', label: 'DIATONIC GUIDE TONES', isDiatonicGuides: 'A', voiceLeading: true, groupSize: 7, color: COLORS.COOL_BLUE.bg },
      { break: true },
      { id: 'rootless-251', type: 'PIANO', label: 'ROOTLESS 2-5-1', isRootless251: true, voiceLeading: true, color: COLORS.GOLD.bg },
      { id: 'turnaround', type: 'PIANO', label: 'TURNAROUND (I-vi-ii-V)', isTurnaround: true, voiceLeading: true, groupSize: 4, color: COLORS.CORAL.bg }
    ]
  },
  {
    id: 'unit-ch2-voicings',
    title: 'GUIDE TONE WORKOUT',
    levels: [
      { id: 'ch2-maj7-a', type: 'PIANO', label: 'MAJ7 CYCLE (3-7)', bookDrill: 0, anyOrder: true, color: COLORS.MINT.bg },
      { id: 'ch2-maj7-b', type: 'PIANO', label: 'MAJ7 CYCLE (7-3)', bookDrill: 1, anyOrder: true, color: COLORS.MINT.bg },
      { break: true },
      { id: 'ch2-m7-a', type: 'PIANO', label: 'M7 CYCLE (3-7)', bookDrill: 2, anyOrder: true, color: COLORS.BLUE.bg },
      { id: 'ch2-m7-b', type: 'PIANO', label: 'M7 CYCLE (7-3)', bookDrill: 3, anyOrder: true, color: COLORS.BLUE.bg },
      { break: true },
      { id: 'ch2-dom7-a', type: 'PIANO', label: 'DOM7 CYCLE (3-7)', bookDrill: 4, anyOrder: true, color: COLORS.GOLD.bg },
      { id: 'ch2-dom7-b', type: 'PIANO', label: 'DOM7 CYCLE (7-3)', bookDrill: 5, anyOrder: true, color: COLORS.GOLD.bg },
      { break: true },
      { id: 'ch2-iiv-a', type: 'PIANO', label: 'ii-V GUIDES (3-7)', bookDrill: 6, anyOrder: true, color: COLORS.PURPLE.bg },
      { id: 'ch2-iiv-b', type: 'PIANO', label: 'ii-V GUIDES (7-3)', bookDrill: 7, anyOrder: true, color: COLORS.PURPLE.bg },
      { break: true },
      { id: 'ch2-iivi-a', type: 'PIANO', label: 'ii-V-I GUIDES (3-7)', bookDrill: 8, anyOrder: true, color: COLORS.CORAL.bg },
      { id: 'ch2-iivi-b', type: 'PIANO', label: 'ii-V-I GUIDES (7-3)', bookDrill: 9, anyOrder: true, color: COLORS.CORAL.bg }
    ]
  },
  {
    id: 'unit-diatonic',
    title: 'HARMONIZE THE KEY',
    levels: [
      { id: 'diatonic-7ths', type: 'PIANO', label: 'DIATONIC 7THS', isDiatonic7ths: true, color: COLORS.MINT.bg },
      { id: 'diatonic-challenge', type: 'PIANO', label: 'PLAY THE NUMERAL', isDiatonicChallenge: true, color: COLORS.GOLD.bg }
    ]
  },
  {
    id: 'unit-improv-scales',
    title: 'IMPROV SCALES',
    levels: [
      { id: 'bebop_dom_scale', label: 'DOMINANT BEBOP', type: 'PIANO', formulaKey: 'BEBOP_DOM', color: COLORS.GOLD.bg },
      { id: 'bebop_maj_scale', label: 'MAJOR BEBOP', type: 'PIANO', formulaKey: 'BEBOP_MAJ', color: COLORS.MINT.bg },
      { break: true },
      { id: 'altered_scale', label: 'ALTERED SCALE', type: 'PIANO', formulaKey: 'ALTERED', color: COLORS.CORAL.bg },
      { id: 'dim_hw_scale', label: 'DIMINISHED (H-W)', type: 'PIANO', formulaKey: 'DIM_HW', color: COLORS.PURPLE.bg },
      { id: 'whole_tone_scale', label: 'WHOLE TONE', type: 'PIANO', formulaKey: 'WHOLE_TONE', color: COLORS.BLUE.bg }
    ]
  },
  {
    id: 'unit-extended-voicings',
    title: 'EXTENDED VOICINGS',
    levels: [
      { id: 'ninth-blitz', type: 'PIANO', label: '9TH VOICING BLITZ', isNinthBlitz: true, color: COLORS.MINT.bg },
      { id: 'color-blitz', type: 'PIANO', label: 'UPPER EXTENSION BLITZ', isColorBlitz: true, color: COLORS.GOLD.bg }
    ]
  },
  {
    id: "unit-modes",
    title: "MODES",
    levels: [
      { id: "mode_ionian", label: "IONIAN MODE", color: COLORS.CORAL.bg, shadowColor: COLORS.CORAL.shadow, type: "PIANO", formulaKey: "IONIAN" },
      { id: "mode_dorian", label: "DORIAN MODE", color: COLORS.COOL_BLUE.bg, shadowColor: COLORS.COOL_BLUE.shadow, type: "PIANO", formulaKey: "DORIAN" },
      { id: "mode_phrygian", label: "PHRYGIAN MODE", color: COLORS.PURPLE.bg, shadowColor: COLORS.PURPLE.shadow, type: "PIANO", formulaKey: "PHRYGIAN" },
      { id: "mode_lydian", label: "LYDIAN MODE", color: COLORS.YELLOW.bg, shadowColor: COLORS.YELLOW.shadow, type: "PIANO", formulaKey: "LYDIAN" },
      { id: "mode_mixolydian", label: "MIXOLYDIAN MODE", color: COLORS.ORANGE.bg, shadowColor: COLORS.ORANGE.shadow, type: "PIANO", formulaKey: "MIXOLYDIAN" },
      { id: "mode_aeolian", label: "AEOLIAN MODE", color: COLORS.BLUE.bg, shadowColor: COLORS.BLUE.shadow, type: "PIANO", formulaKey: "AEOLIAN" },
      { id: "mode_locrian", label: "LOCRIAN MODE", color: COLORS.DARK_RED.bg, shadowColor: COLORS.DARK_RED.shadow, type: "PIANO", formulaKey: "LOCRIAN" }
    ]
  },
  {
    id: "unit_progressions",
    title: "PROGRESSIONS",
    levels: [
      {
        id: "251_major",
        label: "MAJ 2-5-1 BUILDER",
        type: "PROGRESSION_QUIZ",
        isMinor: false,
        color: COLORS.MINT.bg,
        shadowColor: COLORS.MINT.shadow
      },
      {
        id: "251_minor",
        label: "MIN 2-5-1 BUILDER",
        type: "PROGRESSION_QUIZ",
        isMinor: true,
        color: COLORS.PURPLE.bg,
        shadowColor: COLORS.PURPLE.shadow
      }
    ]
  },
  {
    id: 'harmony-fundamentals',
    title: 'ROMAN NUMERALS',
    description: 'Master the relationships between chords and keys.',
    levels: [
      {
        id: 'roman-id-direct',
        label: 'KEY FROM CHORD',
        type: 'ROMAN_QUIZ',
        difficulty: 'MED',
        color: COLORS.PURPLE.bg,
        shadowColor: COLORS.PURPLE.shadow,
        description: 'Key to Chord'
      },
      {
        id: 'roman-id-reverse',
        label: 'CHORD FROM KEY',
        type: 'ROMAN_QUIZ',
        difficulty: 'HARD',
        color: COLORS.MINT.bg,
        shadowColor: COLORS.MINT.shadow,
        description: 'Chord to Key'
      }
    ]
  }
];
