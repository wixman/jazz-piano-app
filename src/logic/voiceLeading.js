// Voice leading for the substitution examples: each chord is voiced so its notes
// move as little as possible from the chord before (common tones stay put).

const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
// Intervals in semitones above the root. The altered and extended ones are 5-note chords.
const QUALITY = {
  maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '7': [0, 4, 7, 10], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9],
  '7b9': [0, 4, 7, 10, 1], '7#9': [0, 4, 7, 10, 3], '7#11': [0, 4, 7, 10, 6], '7b13': [0, 4, 7, 10, 8],
  'maj7#11': [0, 4, 7, 11, 6],
  '7b5': [0, 4, 6, 10], '7#5': [0, 4, 8, 10], '9': [0, 4, 7, 10, 2], 'm9': [0, 3, 7, 10, 2],
  // 7alt: the common voicing, 1 3 ♭7 ♭9 ♯9 (the 5th is left out so the chord stays five notes).
  '7alt': [0, 4, 10, 1, 3],
};

// 'Db7' -> pitch classes [1, 5, 8, 11]
export const chordPitchClasses = (symbol) => {
  const m = symbol.match(/^([A-G](?:#|b)?)(.*)$/);
  if (!m || !(m[2] in QUALITY)) throw new Error(`Unknown chord symbol: ${symbol}`);
  const root = PC[m[1]];
  return QUALITY[m[2]].map(i => (root + i) % 12);
};

// MIDI number -> 'C#3' style name for the sampler (C4 = 60).
export const noteName = (midi) => SHARP[midi % 12] + (Math.floor(midi / 12) - 1);
const letter = (midi) => SHARP[midi % 12];

// Every close-position voicing of the chord's four tones, bass between E2 and C4,
// with the whole stack no wider than an octave and a half.
const candidates = (pcs) => {
  const out = [];
  for (let r = 0; r < pcs.length; r++) {
    const order = [...pcs.slice(r), ...pcs.slice(0, r)]; // this rotation puts order[0] in the bass
    for (let bass = 40; bass <= 60; bass++) {
      if (bass % 12 !== order[0]) continue;
      const stack = [bass];
      for (let k = 1; k < order.length; k++) {
        let m = stack[stack.length - 1] + 1;
        while (m % 12 !== order[k]) m++;
        stack.push(m);
      }
      if (stack[stack.length - 1] - bass <= 19) out.push(stack);
    }
  }
  return out;
};

// How far the voices travel from one chord to the next: each note moves to its
// nearest note in the other chord. Works when the chords have different sizes.
const voiceDistance = (a, b) => {
  const near = (m, list) => Math.min(...list.map(x => Math.abs(x - m)));
  return a.reduce((sum, m) => sum + near(m, b), 0) + b.reduce((sum, m) => sum + near(m, a), 0);
};

// Voice a progression of chord symbols. Returns one array of MIDI notes per chord.
export const voiceLead = (symbols) => {
  const voicings = [];
  symbols.forEach((symbol, idx) => {
    const options = candidates(chordPitchClasses(symbol));
    let best;
    if (idx === 0) {
      // First chord: sit near G3 (MIDI 55) so the sound lands in the middle of the piano.
      best = options.reduce((b, c) => (Math.abs(c[0] - 55) < Math.abs(b[0] - 55) ? c : b));
    } else {
      const prev = voicings[idx - 1];
      best = options.reduce((b, c) => (voiceDistance(prev, c) < voiceDistance(prev, b) ? c : b));
    }
    voicings.push(best);
  });
  return voicings;
};

// A short caption for one step, e.g. "Dm7 → Db7: 1 common tone · A→G# · C→B".
// Common tones are the pitch classes both chords share; the other notes show where they move.
export const describeStep = (fromSymbol, toSymbol, fromVoicing, toVoicing) => {
  const fromPcs = new Set(fromVoicing.map(m => m % 12));
  const toPcs = new Set(toVoicing.map(m => m % 12));
  const common = [...fromPcs].filter(pc => toPcs.has(pc));
  // Each moving voice gets its own target: the nearest unused note of the new chord.
  const free = toVoicing.filter(m => !fromPcs.has(m % 12));
  const moves = fromVoicing
    .filter(m => !toPcs.has(m % 12))
    .map(m => {
      if (!free.length) return null;
      const i = free.reduce((best, t, k) => (Math.abs(t - m) < Math.abs(free[best] - m) ? k : best), 0);
      const target = free.splice(i, 1)[0];
      return `${letter(m)}→${letter(target)}`;
    })
    .filter(Boolean);
  const parts = [`${common.length} common tone${common.length === 1 ? '' : 's'}`];
  if (moves.length) parts.push(moves.join(' · '));
  return `${fromSymbol} → ${toSymbol}: ${parts.join(' · ')}`;
};
