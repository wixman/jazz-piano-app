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

// Altered dominants: the ♭5, ♯5 and ♯11 on a dominant 7.
export const ALTERED_DOMINANTS = [
  {
    q: 'The flat 5 of {G7} in the key of {key} is…', options: ['{Db}', '{D}', '{Eb}', '{E}'], answer: '{Db}',
    why: 'The flat 5 is a half step below the perfect 5th ({D}), so it sounds as {Db}.',
    concept: {
      title: 'Flat 5 on the dominant',
      blurb: 'Lowering the 5th of a dominant to {Db} removes the stable 5th and adds tension. It is one of the altered tones in a dominant chord, and it sits well with the 9 and ♭9.',
      when: 'On a V7 that moves to I or to a minor chord when you want an unstable, pulling sound, as in altered dominants.',
      examples: [
        { label: '{Dm7} → {G7b5} → {Cmaj7}', chords: ['{Dm7}', '{G7b5}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: '{G7b5} → {Cmaj7}', chords: ['{G7b5}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'The sharp 5 of {G7} in the key of {key} is…', options: ['{Eb}', '{E}', '{D}', '{Db}'], answer: '{Eb}',
    why: 'The sharp 5 is a half step above the perfect 5th ({D}), so it sounds as {Eb}.',
    concept: {
      title: 'Sharp 5 (augmented dominant)',
      blurb: 'Raising the 5th of a dominant to {Eb} gives an augmented sound, which pushes the chord strongly toward its resolution. It is the altered 5th most often used before a major chord.',
      when: 'On a dominant that resolves to a major I, for a bright, strong pull, and in altered runs.',
      examples: [
        { label: '{Dm7} → {G7#5} → {Cmaj7}', chords: ['{Dm7}', '{G7#5}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: '{G7#5} → {Cmaj7}', chords: ['{G7#5}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'The sharp 11 of {G7} (the lydian dominant) in the key of {key} is…', options: ['{C}', '{C#}', '{D}', '{Eb}'], answer: '{C#}',
    why: 'The ♯11 sits a sharp fourth above {G}: {C#}. It is the same note as the ♯11 on a major chord, and it avoids the clash a natural 11 makes.',
    concept: {
      title: 'Sharp 11 on the dominant (lydian dominant)',
      blurb: 'On a dominant, the ♯11 gives the lydian dominant sound: a bright, floating colour that keeps the dominant pull. The natural 11 would clash with the 3rd, so the sharp 11 is used instead.',
      when: 'On a V7 that resolves to a major chord, for a bright dominant sound, as in a lydian dominant or a major-key V7.',
      examples: [
        { label: '{Dm7} → {G7#11} → {Cmaj7}', chords: ['{Dm7}', '{G7#11}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: '{G7#11} → {Cmaj7}', chords: ['{G7#11}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
];

// Natural 9s: the 9th as a colour tone on dominants and minor chords.
export const EXTENSIONS = [
  {
    q: 'The 9th of {G7} in the key of {key} is…', options: ['{A}', '{Ab}', '{Bb}', '{B}'], answer: '{A}',
    why: 'The 9th is a ninth above the root, a whole step above the octave: {G} up to {A}.',
    concept: {
      title: 'The natural 9 on the dominant',
      blurb: 'The 9th of a dominant is a whole step above the root, so {G7} gets {A} as its 9th. It is a soft colour that fits most dominants, and it does not clash with the rest of the chord.',
      when: 'On dominants and minor chords when you want colour without tension, for example in a ii–V–I played with a 9 on the V.',
      examples: [
        { label: '{Dm7} → {G9} → {Cmaj7}', chords: ['{Dm7}', '{G9}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: '{G9} → {Cmaj7}', chords: ['{G9}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'The 9th of {Dm7} in the key of {key} is…', options: ['{E}', '{F}', '{G}', '{Eb}'], answer: '{E}',
    why: 'The 9th of {Dm7} is a whole step above {D}: {E}. The minor chord takes it easily.',
    concept: {
      title: 'The natural 9 on minor chords',
      blurb: 'On a minor 7 chord the 9th is a whole step above the root, so {Dm7} gets {E} as its 9th. It brightens the chord and works well in ii chords.',
      when: 'On ii and vi chords in ii–V–I and other minor chords, when you want a rich sound without extra tension.',
      examples: [
        { label: '{Dm9} → {G7} → {Cmaj7}', chords: ['{Dm9}', '{G7}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: '{Am9} → {D7} → {Gmaj7}', chords: ['{Am9}', '{D7}', '{Gmaj7}'], plain: ['{Am7}', '{D7}', '{Gmaj7}'], plainLabel: 'Plain: {Am7} → {D7} → {Gmaj7}' },
      ],
    },
  },
];

// 7alt: the altered dominant as it is written on lead sheets. Voiced as 7♭9♯9 (see voiceLeading).
export const ALT_CHORD = [
  {
    q: 'In the key of {key}, which note is the ♭9 of {G7alt}?', options: ['{A}', '{Ab}', '{Bb}', '{D}'], answer: '{Ab}',
    why: 'The 9th of {G7} is {A}. Lowering it a half step gives the ♭9, {Ab}.',
    concept: {
      title: '7alt (the altered dominant)',
      blurb: 'On a lead sheet, 7alt tells you to alter the dominant. The usual choice is ♭9 and ♯9 on top of the dominant 7, which is voiced here as 1 3 ♭7 ♭9 ♯9. The 5th is left out, so the chord stays clear and the altered tones stand out.',
      when: 'On a dominant that resolves to a tonic, and especially on the V of a ii–V–I, whenever the chart says 7alt.',
      examples: [
        { label: '{Dm7} → {G7alt} → {Cmaj7}', chords: ['{Dm7}', '{G7alt}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: '{Dm7b5} → {G7alt} → {Cm7}', chords: ['{Dm7b5}', '{G7alt}', '{Cm7}'], plain: ['{Dm7b5}', '{G7}', '{Cm7}'], plainLabel: 'Plain: {Dm7♭5} → {G7} → {Cm7}' },
        { label: '{G7alt} → {Cmaj7}', chords: ['{G7alt}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'In the key of {key}, which note is the ♯9 of {G7alt}?', options: ['{A}', '{Ab}', '{Bb}', '{D}'], answer: '{Bb}',
    why: 'The ♯9 is the 9th raised a half step: {A} up to {Bb}.',
    concept: {
      title: '7alt (the altered dominant)',
      blurb: 'On a lead sheet, 7alt tells you to alter the dominant. The usual choice is ♭9 and ♯9 on top of the dominant 7, which is voiced here as 1 3 ♭7 ♭9 ♯9. The 5th is left out, so the chord stays clear and the altered tones stand out.',
      when: 'On a dominant that resolves to a tonic, and especially on the V of a ii–V–I, whenever the chart says 7alt.',
      examples: [
        { label: '{Dm7} → {G7alt} → {Cmaj7}', chords: ['{Dm7}', '{G7alt}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: '{Dm7b5} → {G7alt} → {Cm7}', chords: ['{Dm7b5}', '{G7alt}', '{Cm7}'], plain: ['{Dm7b5}', '{G7}', '{Cm7}'], plainLabel: 'Plain: {Dm7♭5} → {G7} → {Cm7}' },
        { label: '{G7alt} → {Cmaj7}', chords: ['{G7alt}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'In the key of {key}, which of these is NOT a tone of {G7alt}?', options: ['{Ab}', '{Bb}', '{C}', '{B}'], answer: '{C}',
    why: 'The 7alt uses the 3rd ({B}), the ♭7 ({F}), the ♭9 ({Ab}) and the ♯9 ({Bb}). {C} is a 4th above {G}, which is not an altered tone, so it does not belong here.',
    concept: {
      title: '7alt (the altered dominant)',
      blurb: 'On a lead sheet, 7alt tells you to alter the dominant. The usual choice is ♭9 and ♯9 on top of the dominant 7, which is voiced here as 1 3 ♭7 ♭9 ♯9. The 5th is left out, so the chord stays clear and the altered tones stand out.',
      when: 'On a dominant that resolves to a tonic, and especially on the V of a ii–V–I, whenever the chart says 7alt.',
      examples: [
        { label: '{Dm7} → {G7alt} → {Cmaj7}', chords: ['{Dm7}', '{G7alt}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: '{Dm7b5} → {G7alt} → {Cm7}', chords: ['{Dm7b5}', '{G7alt}', '{Cm7}'], plain: ['{Dm7b5}', '{G7}', '{Cm7}'], plainLabel: 'Plain: {Dm7♭5} → {G7} → {Cm7}' },
        { label: '{G7alt} → {Cmaj7}', chords: ['{G7alt}', '{Cmaj7}'], plain: ['{G7}', '{Cmaj7}'], plainLabel: 'Plain: {G7} → {Cmaj7}' },
      ],
    },
  },
];
