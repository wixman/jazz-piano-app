// Renders key-relative drill templates into a real key.
// Templates are written as if the key were C. Chord names and note names go in braces,
// e.g. '{G7}', '{Db}', and the word '{key}' becomes the key's name. Rendering a template
// with a key k (0 = C, 1 = Db ... 11 = B) moves every braced name up by k semitones.

const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export const KEY_NAMES = FLAT_NAMES;

// Move a root-and-quality ASCII symbol ('Db7', 'G7b9', 'C#dim7') up by k semitones.
// A sharp root stays sharp; a natural or flat root is respelt with flats.
export const transposeSymbol = (sym, k) => {
  const m = /^([A-G])(#|b)?(.*)$/.exec(sym);
  if (!m) throw new Error(`Bad chord symbol: ${sym}`);
  const [, letter, acc = '', rest] = m;
  const pc = (((LETTER_PC[letter] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + k) % 12) + 12) % 12;
  const name = acc === '#' ? SHARP_NAMES[pc] : FLAT_NAMES[pc];
  return name + rest;
};

// Unicode display form for the screen: ♯ and ♭ in place of # and b.
export const displaySymbol = sym => sym
  .replace(/^([A-G])b/, '$1♭')
  .replace(/b(\d)/g, '♭$1')
  .replace(/#/g, '♯');

// Text shown to the player: braced names are transposed and shown with ♯/♭.
export const renderText = (text, k) =>
  text
    .replace(/\{key\}/g, KEY_NAMES[k])
    .replace(/\{([^}]+)\}/g, (_, sym) => displaySymbol(transposeSymbol(sym, k)));

// Chord symbol for the audio and voice-leading code: plain ASCII, transposed.
export const renderChord = (token, k) => transposeSymbol(token.replace(/[{}]/g, ''), k);

// A whole question, in key k. Options and answer are rendered the same way as the
// question text so that the answer can be matched by string equality on screen.
export const renderQuestion = (q, k) => ({
  q: renderText(q.q, k),
  options: q.options.map(o => renderText(o, k)),
  answer: renderText(q.answer, k),
  why: renderText(q.why, k),
  concept: {
    title: q.concept.title,
    blurb: renderText(q.concept.blurb, k),
    when: renderText(q.concept.when, k),
    examples: q.concept.examples.map(ex => ({
      label: renderText(ex.label, k),
      chords: ex.chords.map(c => renderChord(c, k)),
      ...(ex.plain ? {
        plain: ex.plain.map(c => renderChord(c, k)),
        plainLabel: renderText(ex.plainLabel, k),
      } : {}),
    })),
  },
});

export const randomKey = () => Math.floor(Math.random() * 12);
