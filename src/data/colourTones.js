// Altered dominants and colour tones, written as key-relative templates (see logic/keyTransposer).
// Like the substitution lessons, each concept has listenable examples; `plain` is the same
// progression without the colour, to compare by ear.

export const COLOUR_TONES = [
  {
    q: 'The flat 9 of {G7} in the key of {key} is…', options: ['{Ab}', '{A}', '{Bb}', '{F#}'], answer: '{Ab}',
    why: '{Ab} is a half step above the {G} root. Over a dominant it adds a dark, tense colour.',
    concept: {
      title: 'Flat 9 on the dominant',
      blurb: '{Ab} sits a half step above the root of {G7}. Over a dominant it sounds dark and tense, and it is the altered colour most often heard in minor keys.',
      when: 'On a V7 that resolves to a minor i chord, as in minor ii–V–i, or whenever a darker dominant is wanted. {Bdim7} gives the same flavour.',
      examples: [
        { label: 'Minor ii–V–i: {Dm7b5} → {G7b9} → {Cm7}', chords: ['{Dm7b5}', '{G7b9}', '{Cm7}'], plain: ['{Dm7b5}', '{G7}', '{Cm7}'], plainLabel: 'Plain: {Dm7♭5} → {G7} → {Cm7}' },
        { label: '{G7b9} → {Cmaj7}', chords: ['{G7b9}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'The sharp 9 of {G7} in the key of {key} is…', options: ['{A}', '{Bb}', '{B}', '{G#}'], answer: '{Bb}',
    why: 'The ♯9 is a minor third above the dominant root, sounding as {Bb} (A♯) against the {B}.',
    concept: {
      title: 'Sharp 9 (♯9)',
      blurb: 'The ♯9 sits a minor third above the dominant root, so {G7#9} holds both {B} and {Bb} a half step apart. That clash is deliberate: it gives the gritty, bluesy sound heard in blues and funk.',
      when: 'On dominants in blues and funk, usually the IV7 or the V7 in a blues, when you want a bite before the resolution.',
      examples: [
        { label: 'Blues: {C7} → {F7#9} → {C7}', chords: ['{C7}', '{F7#9}', '{C7}'], plain: ['{C7}', '{F7}', '{C7}'], plainLabel: 'Plain: {C7} → {F7} → {C7}' },
        { label: '{G7#9} → {Cmaj7}', chords: ['{G7#9}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'Which note is the ♯11 of {Cmaj7} in the key of {key}?', options: ['{F}', '{F#}', '{G}', '{Bb}'], answer: '{F#}',
    why: 'The ♯11 is a sharp fourth above the root: {F#}. The natural 11 ({F}) would rub against the major 3rd ({E}).',
    concept: {
      title: 'The ♯11 (Lydian colour)',
      blurb: 'On a major chord the natural 11, {F}, sits a half step under the major 3rd, {E}, and clashes. Raising it to {F#} gives the Lydian sound: bright, open and free of the clash.',
      when: 'On major 7 chords you want to sound open and floating, usually the I or IV chord of a major key.',
      examples: [
        { label: '{Cmaj7#11} → {Dm7}', chords: ['{Cmaj7#11}', '{Dm7}'], plain: ['{Cmaj7}', '{Dm7}'], plainLabel: 'Plain: {Cmaj7} → {Dm7}' },
        { label: '{Cmaj7#11} → {Dm7} → {G7} → {Cmaj7}', chords: ['{Cmaj7#11}', '{Dm7}', '{G7}', '{Cmaj7}'], plain: ['{Cmaj7}', '{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Cmaj7} → {Dm7} → {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'The flat 13 of {G7} in the key of {key} is…', options: ['{E}', '{Eb}', '{D}', '{Ab}'], answer: '{Eb}',
    why: 'The 13th of {G7} is {E}. Lowering it to {Eb} gives the mixolydian ♭6 colour, which resolves to a minor chord.',
    concept: {
      title: 'Flat 13 (♭13) on the dominant',
      blurb: 'The 13th of {G7} is {E}. Lowering it to {Eb} gives the mixolydian ♭6 sound, the dominant colour that belongs to minor-key harmony, so the chord leans towards a minor tonic.',
      when: 'On a V7 that resolves to a minor chord: a flat 13 on the dominant of a minor ii–V–i.',
      examples: [
        { label: 'Minor ii–V–i: {Dm7b5} → {G7b13} → {Cm7}', chords: ['{Dm7b5}', '{G7b13}', '{Cm7}'], plain: ['{Dm7b5}', '{G7}', '{Cm7}'], plainLabel: 'Plain: {Dm7♭5} → {G7} → {Cm7}' },
        { label: '{G7b13} → {Cmaj7}', chords: ['{G7b13}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'Which extension clashes with the major 3rd on {Cmaj7} in the key of {key}?', options: ['11 ({F})', '9 ({D})', '13 ({A})', '♯11 ({F#})'], answer: '11 ({F})',
    why: 'The natural 11 ({F}) sits a half step above the 3rd ({E}). Raising it to {F#}, the ♯11, removes the clash.',
    concept: {
      title: 'Colour tones and clashes',
      blurb: 'Colour tones are the extensions stacked above the 7th: 9 ({D}), 11 ({F}) and 13 ({A}). The 9 and 13 fit almost any chord. The natural 11 clashes with a major 3rd, so on major chords use the ♯11 instead.',
      when: 'When you add colour: 9 and 13 on dominants and minor chords, and the ♯11 on major chords. Leave the natural 11 out whenever the 3rd is in the chord.',
      examples: [
        { label: '{Dm7} → {G7} → {Cmaj7#11}', chords: ['{Dm7}', '{G7}', '{Cmaj7#11}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
      ],
    },
  },
];
