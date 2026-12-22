// Chord substitutions for the Substitution Drill. Written as key-relative templates: each
// braced name is transposed into a random key when the question is shown (see logic/keyTransposer).
// Each question has a concept page with listenable examples, played with voice leading
// (see logic/voiceLeading). `plain` (optional) is the un-substituted version of the same
// progression, so you can hear the difference: play the plain version, then the substitution.

export const SUBSTITUTIONS = [
  {
    q: 'A tritone substitution for {G7} in the key of {key} is…', options: ['{Db7}', '{Ab7}', '{D7}', '{Bb7}'], answer: '{Db7}',
    why: '{Db7} sits a tritone away from {G7} and shares its 3rd and 7th ({B} and {F}), just swapped.',
    concept: {
      title: 'Tritone substitution',
      blurb: 'Any dominant 7 can be swapped for the dominant a tritone away. {Db7} and {G7} share the same two core tones, the 3rd and 7th, with their roles swapped. The bass also slides down by a half step into the tonic: {Db} → {C} instead of {G} → {C}.',
      when: 'On any V7 that resolves to I, especially in ii–V–I and turnarounds, when you want a chromatic bass line and a bit more colour.',
      examples: [
        { label: 'ii–V–I: {Dm7} → {Db7} → {Cmaj7}', chords: ['{Dm7}', '{Db7}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: 'Turnaround: {Cmaj7} → {A7} → {Dm7} → {Db7} → {Cmaj7}', chords: ['{Cmaj7}', '{A7}', '{Dm7}', '{Db7}', '{Cmaj7}'], plain: ['{Cmaj7}', '{A7}', '{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: … {Dm7} → {G7} → {Cmaj7}' },
        { label: 'Minor ii–V–i: {Dm7b5} → {Db7} → {Cm7}', chords: ['{Dm7b5}', '{Db7}', '{Cm7}'], plain: ['{Dm7b5}', '{G7}', '{Cm7}'], plainLabel: 'Plain: {Dm7♭5} → {G7} → {Cm7}' },
      ],
    },
  },
  {
    q: 'Which chord works as a backdoor dominant resolving to {Cmaj7} in the key of {key}?', options: ['{Bb7}', '{Ab7}', '{Eb7}', '{F#7}'], answer: '{Bb7}',
    why: 'The backdoor approach uses the flat VII7 ({Bb7}) moving to I, as in {Fm7} → {Bb7} → {Cmaj7}.',
    concept: {
      title: 'Backdoor dominant',
      blurb: 'Instead of V7 → I, approach the tonic from the flat VII7, {Bb7}. {Bb7} moves to {C} by a whole step, and it leans on the minor iv chord ({Fm7}) that comes before it, so the arrival feels softer and more relaxed.',
      when: 'In ballads and bluesy tunes, to land on I without the sharp pull of a V7 (iv → ♭VII7 → I).',
      examples: [
        { label: '{Fm7} → {Bb7} → {Cmaj7}', chords: ['{Fm7}', '{Bb7}', '{Cmaj7}'] },
        { label: '{Cmaj7} → {Fm7} → {Bb7} → {Cmaj7}', chords: ['{Cmaj7}', '{Fm7}', '{Bb7}', '{Cmaj7}'] },
      ],
    },
  },
  {
    q: 'In {key}, which chord is the V7 of {Dm7} (a secondary dominant)?', options: ['{A7}', '{E7}', '{D7}', '{B7}'], answer: '{A7}',
    why: '{Dm7} is the ii chord of {key}, so its dominant is {A7}: the fifth of {D} is {A}.',
    concept: {
      title: 'Secondary dominant',
      blurb: 'A secondary dominant is the V7 of a chord that is not the tonic. {A7} is the dominant of {Dm7}: its {C#} leads up to the {D}, so for a moment {Dm7} feels like home before it resolves.',
      when: 'To make a diatonic chord feel like the tonic for a bar, in rhythm-changes style chains and in I–vi–ii–V.',
      examples: [
        { label: '{Cmaj7} → {A7} → {Dm7} → {G7} → {Cmaj7}', chords: ['{Cmaj7}', '{A7}', '{Dm7}', '{G7}', '{Cmaj7}'], plain: ['{Cmaj7}', '{Am7}', '{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Cmaj7} → {Am7} → {Dm7} → {G7}' },
        { label: 'Chain: {Cmaj7} → {E7} → {Am7} → {D7} → {G7} → {Cmaj7}', chords: ['{Cmaj7}', '{E7}', '{Am7}', '{D7}', '{G7}', '{Cmaj7}'], plain: ['{Cmaj7}', '{Am7}', '{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Cmaj7} → {Am7} → {Dm7} → {G7}' },
      ],
    },
  },
  {
    q: 'Which diminished chord passes chromatically from {C} up to {Dm7} in the key of {key}?', options: ['{C#dim7}', '{Bdim7}', '{Edim7}', '{Gdim7}'], answer: '{C#dim7}',
    why: '{C#dim7} sits a half step below {D}, so {C} → {C#dim7} → {Dm7} walks up by step.',
    concept: {
      title: 'Diminished passing chord',
      blurb: 'A diminished 7 built a half step below a chord root makes a chromatic bridge into it. {C#dim7} sits just under {D}, so the bass climbs {C} → {C#} → {D} one semitone at a time.',
      when: 'Between two diatonic chords a step apart, to add movement on a weak beat without changing the harmony much.',
      examples: [
        { label: '{Cmaj7} → {C#dim7} → {Dm7} → {G7} → {Cmaj7}', chords: ['{Cmaj7}', '{C#dim7}', '{Dm7}', '{G7}', '{Cmaj7}'], plain: ['{Cmaj7}', '{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Cmaj7} → {Dm7} → {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'Which dim7 chord can replace {G7b9} (the dominant with a flat 9) in the key of {key}?', options: ['{Bdim7}', '{C#dim7}', '{Edim7}', '{Gdim7}'], answer: '{Bdim7}',
    why: '{Bdim7} holds {B}, {D}, {F} and {Ab}, the four notes of {G7b9} without its root {G}.',
    concept: {
      title: 'Diminished dominant',
      blurb: '{G7b9} is {G}, {B}, {D}, {F} and {Ab}. A diminished 7 built on the leading tone, {Bdim7}, contains everything except the {G}, so the root can be left to the bass or implied. Resolving it to I gives the same pull, with a more symmetrical sound.',
      when: 'On a dominant you want to sound altered and tense, especially before a tonic chord, when the root is already in the bass.',
      examples: [
        { label: '{Dm7} → {Bdim7} → {Cmaj7}', chords: ['{Dm7}', '{Bdim7}', '{Cmaj7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
      ],
    },
  },
  {
    q: 'Which chord can substitute for the tonic {Cmaj7} in the key of {key}?', options: ['{Am7}', '{Fmaj7}', '{Gm7}', '{Bm7b5}'], answer: '{Am7}',
    why: '{Am7} (vi) shares {C}, {E} and {G} with {Cmaj7}, so it can stand in for the tonic.',
    concept: {
      title: 'The vi substitute',
      blurb: '{Am7} shares {C}, {E} and {G} with {Cmaj7}, so it can stand in for the tonic. Ending a ii–V on it instead of I gives the phrase a softer, more wistful colour.',
      when: 'To end a phrase without fully resolving, or as a common alternative to I in the last bar of a tune.',
      examples: [
        { label: '{Dm7} → {G7} → {Am7}', chords: ['{Dm7}', '{G7}', '{Am7}'], plain: ['{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: {Dm7} → {G7} → {Cmaj7}' },
        { label: '{Cmaj7} → {Dm7} → {G7} → {Am7} → {Dm7} → {G7} → {Cmaj7}', chords: ['{Cmaj7}', '{Dm7}', '{G7}', '{Am7}', '{Dm7}', '{G7}', '{Cmaj7}'], plain: ['{Cmaj7}', '{Dm7}', '{G7}', '{Cmaj7}', '{Dm7}', '{G7}', '{Cmaj7}'], plainLabel: 'Plain: two ii–V–I' },
      ],
    },
  },
];
