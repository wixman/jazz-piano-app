// Star rating (1-5) for a completed drill, on one scale for every drill:
// par = a 45 second base plus 3 seconds per item. 5 stars = at or under par with
// ZERO mistakes. Each mistake docks a star, and each step over par drops a star.
const BASE_PAR_SECONDS = 45;
const SECONDS_PER_ITEM = 3;
export const computeStars = (time, mistakes, items) => {
  const par = BASE_PAR_SECONDS + Math.max(1, items) * SECONDS_PER_ITEM;
  let stars = 5;
  if (time > par) stars = 4;
  if (time > par * 1.4) stars = 3;
  if (time > par * 1.9) stars = 2;
  if (time > par * 2.6) stars = 1;
  return Math.max(1, stars - mistakes);
};

export const generateIntervalBlitz = () => {
  const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const intervals = [
    { label: "Maj 3rd", semitones: 4 },
    { label: "Min 3rd", semitones: 3 },
    { label: "Perf 5th", semitones: 7 }
  ];

  const blitzPool = [];
  for (let i = 0; i < 24; i++) {
    const rootIdx = Math.floor(Math.random() * notes.length);
    const interval = intervals[Math.floor(Math.random() * intervals.length)];
    const targetIdx = (rootIdx + interval.semitones) % notes.length;

    blitzPool.push({
      name: `${interval.label} of ${notes[rootIdx].replace("A#", "Bb").replace("D#", "Eb")}`,
      notes: [notes[targetIdx]], // User only plays the target note
      startNote: `${notes[rootIdx]}3`, // Window centers on the root note
      time: 3
    });
  }
  return blitzPool;
};