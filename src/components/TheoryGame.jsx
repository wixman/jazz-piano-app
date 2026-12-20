import React, { useState, useEffect } from 'react';
import * as Tone from 'tone';
import { computeStars } from '../utils/helpers';
import ReviewToggle from './ReviewToggle';
import PianoBoard from './PianoBoard';
import { usePianoAudio } from '../hooks/usePianoAudio';

const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const coolBlue = '#38bdf8';
const ROUNDS = 6;
const SHELL_ROUNDS = 10;

// Chords written as roman numerals in the home key, with the semitone offset of
// each root from the tonic and the chord quality.
const PROGRESSIONS = [
  { title: 'ii–V–I', minor: false, chords: [
    { roman: 'ii7', off: 2, q: 'm7' }, { roman: 'V7', off: 7, q: '7' }, { roman: 'Imaj7', off: 0, q: 'maj7' }] },
  { title: 'I–vi–ii–V', minor: false, chords: [
    { roman: 'Imaj7', off: 0, q: 'maj7' }, { roman: 'vi7', off: 9, q: 'm7' }, { roman: 'ii7', off: 2, q: 'm7' }, { roman: 'V7', off: 7, q: '7' }] },
  { title: 'I–VI7–ii–V (turnaround)', minor: false, chords: [
    { roman: 'Imaj7', off: 0, q: 'maj7' }, { roman: 'VI7', off: 9, q: '7' }, { roman: 'ii7', off: 2, q: 'm7' }, { roman: 'V7', off: 7, q: '7' }] },
  { title: 'Minor ii–V–i', minor: true, chords: [
    { roman: 'iiø7', off: 2, q: 'm7b5' }, { roman: 'V7', off: 7, q: '7' }, { roman: 'i7', off: 0, q: 'm7' }] },
  { title: 'Rhythm changes (A section)', minor: false, chords: [
    { roman: 'Imaj7', off: 0, q: 'maj7' }, { roman: 'vi7', off: 9, q: 'm7' }, { roman: 'ii7', off: 2, q: 'm7' }, { roman: 'V7', off: 7, q: '7' },
    { roman: 'iii7', off: 4, q: 'm7' }, { roman: 'VI7', off: 9, q: '7' }, { roman: 'ii7', off: 2, q: 'm7' }, { roman: 'V7', off: 7, q: '7' }] },
  { title: 'Blues in C (first 4 bars)', minor: false, chords: [
    { roman: 'I7', off: 0, q: '7' }, { roman: 'IV7', off: 5, q: '7' }, { roman: 'I7', off: 0, q: '7' }, { roman: 'I7', off: 0, q: '7' }] },
];

const SUBSTITUTIONS = [
  { q: 'A tritone substitution for G7 in the key of C is…', options: ['Db7', 'Ab7', 'D7', 'Bb7'], answer: 'Db7',
    why: 'Db7 sits a tritone away from G7 and shares its 3rd and 7th (B and F), just swapped.',
    concept: { title: 'Tritone substitution',
      blurb: 'Any dominant chord can be swapped for the dominant a tritone away. Db7 and G7 share the same two core tones, the 3rd and 7th, with their roles reversed, so the pull towards C stays just as strong.',
      examples: [{ label: 'G7 → Cmaj7', chords: ['G7', 'Cmaj7'] }, { label: 'Db7 → Cmaj7', chords: ['Db7', 'Cmaj7'] }] } },
  { q: 'Which chord works as a backdoor dominant resolving to Cmaj7?', options: ['Bb7', 'Ab7', 'Eb7', 'F#7'], answer: 'Bb7',
    why: 'The backdoor approach uses bVII7 (Bb7) moving to I, as in F–Bb7–C.',
    concept: { title: 'Backdoor dominant',
      blurb: 'Instead of the usual V7 to I, you can approach the tonic from a flat VII7, Bb7. It shares F and Ab with Fm7 and resolves to C by a single whole step, so it slides in softly from a minor ii chord.',
      examples: [{ label: 'Fm7 → Bb7 → Cmaj7', chords: ['Fm7', 'Bb7', 'Cmaj7'] }] } },
  { q: 'In C, which chord is the V7 of Dm7 (a secondary dominant)?', options: ['A7', 'E7', 'D7', 'B7'], answer: 'A7',
    why: 'Dm7 is the ii chord, so its dominant is A7: the fifth of D is A.',
    concept: { title: 'Secondary dominant',
      blurb: 'A secondary dominant is the V7 of a chord that isn\'t the tonic. A7 is the dominant of Dm7, so for a moment it makes the ii chord feel like home before it resolves.',
      examples: [{ label: 'A7 → Dm7', chords: ['A7', 'Dm7'] }, { label: 'Cmaj7 → A7 → Dm7 → G7 → Cmaj7', chords: ['Cmaj7', 'A7', 'Dm7', 'G7', 'Cmaj7'] }] } },
  { q: 'Which diminished chord passes chromatically from C up to Dm7?', options: ['C#dim7', 'Bdim7', 'Edim7', 'Gdim7'], answer: 'C#dim7',
    why: 'C#dim7 sits a half step below D, so C → C#dim7 → Dm7 walks up by step.',
    concept: { title: 'Diminished passing chord',
      blurb: 'A diminished 7th built a half step below a chord root makes a chromatic bridge into it. C#dim7 sits just under D, so C → C#dim7 → Dm7 climbs one semitone at a time.',
      examples: [{ label: 'Cmaj7 → C#dim7 → Dm7', chords: ['Cmaj7', 'C#dim7', 'Dm7'] }] } },
  { q: 'Which chord can substitute for the tonic Cmaj7?', options: ['Am7', 'Fmaj7', 'Gm7', 'Bm7♭5'], answer: 'Am7',
    why: 'Am7 (vi) shares C, E and G with Cmaj7, so it can stand in for the tonic.',
    concept: { title: 'The vi substitute',
      blurb: 'Am7 shares C, E and G with Cmaj7, so it can stand in for the tonic. Ending a ii–V on it instead of I gives the phrase a softer, more wistful colour.',
      examples: [{ label: 'Dm7 → G7 → Cmaj7', chords: ['Dm7', 'G7', 'Cmaj7'] }, { label: 'Dm7 → G7 → Am7', chords: ['Dm7', 'G7', 'Am7'] }] } },
];

// Voicings used in the concept examples (octave 2-3 sits well on the piano).
const CHORDS = {
  G7: ['G2', 'B2', 'D3', 'F3'],
  Db7: ['Db3', 'F3', 'Ab3', 'B3'],
  Cmaj7: ['C3', 'E3', 'G3', 'B3'],
  Fm7: ['F2', 'Ab2', 'C3', 'Eb3'],
  Bb7: ['Bb2', 'D3', 'F3', 'Ab3'],
  A7: ['A2', 'C#3', 'E3', 'G3'],
  Dm7: ['D3', 'F3', 'A3', 'C4'],
  'C#dim7': ['C#3', 'E3', 'G3', 'Bb3'],
  Am7: ['A2', 'C3', 'E3', 'G3'],
};

const SHELL_QUALITIES = {
  m7: { symbol: 'm7', third: 3, seventh: 10 },
  '7': { symbol: '7', third: 4, seventh: 10 },
  maj7: { symbol: 'maj7', third: 4, seventh: 11 },
};

const GREEN_BG = '#064e3b';
const RED_BG = '#450a0a';
const BASE_BG = '#0d0d0d';
const SHAKE_CSS = `
  @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
  .shake-anim { animation: shake 0.2s ease-in-out 0s 2; }
`;

const suffix = q => ({ maj7: 'maj7', m7: 'm7', '7': '7', m7b5: 'm7♭5' }[q]);
const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const makeRounds = n => Array.from({ length: n }, () => {
  const prog = PROGRESSIONS[Math.floor(Math.random() * PROGRESSIONS.length)];
  let key;
  do { key = Math.floor(Math.random() * 12); } while (key === 0);
  return { prog, key };
});

// ---------- Shell voicings (pairs) ----------
const SHELL_PAIRS = ['3-7', '7-3', '9-5', '5-9'];
const BLACK_KEYS = [1, 3, 6, 8, 10];
const displayName = m => NAMES[m % 12] + (Math.floor(m / 12) - 1);
const audioName = m => SHARP_NAMES[m % 12] + (Math.floor(m / 12) - 1);
// Pitch classes of a pair for a chord, e.g. Dm7 and "5-9" -> A then E.
function pairPitchClasses(root, q, pair) {
  const Q = SHELL_QUALITIES[q];
  const deg = { '3': Q.third, '5': 7, '7': Q.seventh, '9': 2 };
  const [x, y] = pair.split('-');
  return { first: (root + deg[x]) % 12, second: (root + deg[y]) % 12 };
}
// Keyboard for one round: starts a few keys below the expected lower note (a random
// offset each round so the board isn't memorised), and always shows at least 18 keys like
// the other piano games, widening if the pair needs more.
function buildBoard(lo, hi, offset) {
  const start = lo - offset;
  const end = Math.max(hi + 2, start + 17);
  const keys = [];
  // If the board starts or ends on a black key, pad with a grey half-key so the edge looks finished.
  if (BLACK_KEYS.includes(start % 12)) keys.push({ note: 'ghost-L', midi: null, isBlack: false, ghost: true });
  for (let m = start; m <= end; m++) keys.push({ note: audioName(m), midi: m, isBlack: BLACK_KEYS.includes(m % 12) });
  if (BLACK_KEYS.includes(end % 12)) keys.push({ note: 'ghost-R', midi: null, isBlack: false, ghost: true });
  return keys;
}
function makeShellRounds(quality, n) {
  const qualities = ['m7', '7', 'maj7'];
  let lastRoot = -1;
  return Array.from({ length: n }, () => {
    let root;
    do { root = Math.floor(Math.random() * 12); } while (root === lastRoot);
    lastRoot = root;
    const q = quality === 'mixed' ? qualities[Math.floor(Math.random() * qualities.length)] : quality;
    const pair = SHELL_PAIRS[Math.floor(Math.random() * SHELL_PAIRS.length)];
    const { first, second } = pairPitchClasses(root, q, pair);
    const interval = (second - first + 12) % 12;
    // Left-hand pairs sit around C3, right-hand pairs around C4.
    const base = pair.startsWith('3') || pair.startsWith('7') ? 48 : 55;
    const lo = base + ((first - base % 12 + 12) % 12);
    const hi = lo + interval;
    const offset = 2 + Math.floor(Math.random() * 4);
    return { root, q, pair, first, interval, lo, hi, chordName: NAMES[root] + SHELL_QUALITIES[q].symbol, keys: buildBoard(lo, hi, offset) };
  });
}

// Running timer, stopped once the drill is complete.
function useTimer(running) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setTime(x => Math.round((x + 0.1) * 10) / 10), 100);
    return () => clearInterval(t);
  }, [running]);
  return [time, setTime];
}

// Brief green/red flash after an answer, like the quiz games.
function useFlash() {
  const [flash, setFlash] = useState(null);
  const flashWith = kind => {
    setFlash(kind);
    setTimeout(() => setFlash(null), kind === 'wrong' ? 500 : 400);
  };
  return [flash, flashWith];
}

// Shared frame, styled like the quiz games: header, progress bar, centred content.
function GameFrame({ flash, shake, time, onBack, onRestart, inReview, onToggleReview, progress, hint, children }) {
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = SHAKE_CSS;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);
  const bg = flash === 'correct' ? GREEN_BG : flash === 'wrong' ? RED_BG : BASE_BG;
  return (
    <div style={{ height: '100dvh', backgroundColor: bg, display: 'flex', flexDirection: 'column', padding: '20px', color: '#fff', overflowY: 'auto', transition: 'background-color 0.2s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button onClick={onBack} style={{ background: 'none', border: '2.5px solid ' + coolBlue, color: coolBlue, padding: '6px 15px', borderRadius: '4px', fontWeight: 900, fontSize: '12px', cursor: 'pointer' }}>QUIT</button>
          <button onClick={onRestart} title="Restart drill" style={{ background: 'none', border: '2.5px solid ' + coolBlue, color: coolBlue, padding: '5px 10px', borderRadius: '4px', fontWeight: 900, fontSize: '14px', lineHeight: 1, cursor: 'pointer' }}>↻</button>
        </div>
        <ReviewToggle checked={inReview} onToggle={onToggleReview} />
        <div style={{ color: flash === 'wrong' ? '#ef4444' : coolBlue, fontWeight: 900, fontSize: '26px', fontVariantNumeric: 'tabular-nums', transition: 'color 0.2s' }}>{time.toFixed(1)}</div>
      </div>
      <div style={{ width: '100%', height: '4px', backgroundColor: '#222', borderRadius: '2px', marginTop: '12px' }}>
        <div style={{ height: '100%', backgroundColor: coolBlue, borderRadius: '2px', width: `${progress * 100}%`, transition: 'width 0.3s' }} />
      </div>
      <div className={shake ? 'shake-anim' : ''} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <span style={{ color: coolBlue, letterSpacing: '3px', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase' }}>{hint}</span>
        {children}
      </div>
    </div>
  );
}

// Quiz-style answer button: grey with a bottom edge, lit up when it's the answer or a wrong pick.
function choiceStyle(state) {
  return {
    padding: '18px 0', borderRadius: '12px', border: 'none', fontWeight: 900, fontSize: '22px', color: '#fff', cursor: state ? 'default' : 'pointer',
    backgroundColor: state === 'right' ? '#10b981' : state === 'wrong' ? '#ef4444' : '#333',
    boxShadow: state ? 'none' : '0 5px 0 #111', transform: state ? 'translateY(2px)' : 'none', transition: 'all 0.15s',
  };
}

// Quiz-style main action button.
const actionStyle = {
  marginTop: '24px', width: '100%', maxWidth: '340px', padding: '20px', borderRadius: '16px', border: 'none',
  backgroundColor: '#58cc02', color: '#fff', fontWeight: 900, fontSize: '20px', boxShadow: '0 6px 0 #46a302', cursor: 'pointer',
};

function FinishScreen({ time, bestRecord, stars, onConfirm, label }) {
  const isNewRecord = !bestRecord || time < bestRecord;
  return (
    <div style={{ height: '100dvh', backgroundColor: BASE_BG, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#fff' }}>
      <h1 style={{ fontSize: '32px' }}>{isNewRecord ? '🏆 NEW RECORD!' : label + ' COMPLETE'}</h1>
      <h2 style={{ fontSize: '64px', color: '#fbbf24' }}>{time.toFixed(1)}s</h2>
      <button onClick={() => onConfirm(stars)} style={{ padding: '15px 40px', backgroundColor: '#fbbf24', border: 'none', borderRadius: '12px', fontWeight: 900, color: '#000', cursor: 'pointer' }}>CONFIRM</button>
    </div>
  );
}

function TranspositionGame({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const [rounds] = useState(() => makeRounds(ROUNDS));
  const [r, setR] = useState(0);
  const [step, setStep] = useState(0);
  const [missed, setMissed] = useState(false);
  const [wrongPc, setWrongPc] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const totalChords = rounds.reduce((n, x) => n + x.prog.chords.length, 0);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [complete, setComplete] = useState(false);
  const [flash, flashWith] = useFlash();
  const [time, setTime] = useTimer(!complete);

  const { prog, key } = rounds[r];
  const keyName = NAMES[key] + (prog.minor ? ' minor' : ' major');
  const progress = (r * 10 + step) / (rounds.length * 10);

  const guess = pc => {
    const c = prog.chords[step];
    if (pc === (key + c.off) % 12) {
      flashWith('correct');
      if (!missed) setScore(s => s + 1);
      setAttempts(a => a + 1);
      setMissed(false);
      setWrongPc(null);
      const nextStep = step + 1;
      if (nextStep < prog.chords.length) { setStep(nextStep); return; }
      if (r + 1 < rounds.length) { setR(r + 1); setStep(0); return; }
      setComplete(true);
    } else {
      flashWith('wrong');
      setMissed(true);
      setWrongPc(pc);
      setMistakes(m => m + 1);
      setTime(t => t + 3);
    }
  };

  if (complete) {
    return <FinishScreen time={time} bestRecord={bestRecord} label="TRANSPOSE"
      stars={computeStars(time, mistakes, totalChords, 4)} onConfirm={s => onWin(level.id, time, s)} />;
  }

  return (
    <GameFrame flash={flash} shake={flash === 'wrong'} time={time} onBack={onBack} onRestart={onRestart}
      inReview={inReview} onToggleReview={onToggleReview} progress={progress}
      hint={`Transpose · ${prog.title} · round ${r + 1}/${rounds.length}`}>
      <h2 style={{ fontSize: '32px', margin: '15px 0 10px', color: '#fbbf24', lineHeight: 1.2 }}>{keyName}</h2>
      <div style={{ color: '#888', fontSize: '13px', marginBottom: '14px' }}>Score {score}/{attempts}</div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', marginBottom: '18px' }}>
        {prog.chords.map((c, i) => {
          const solved = i < step;
          const current = i === step;
          return (
            <div key={i} style={{ padding: '10px 14px', borderRadius: '14px', minWidth: '70px', textAlign: 'center',
              boxShadow: current ? '0 0 16px rgba(56,189,248,0.35)' : 'none',
              backgroundColor: current ? '#1f2937' : '#151515', border: '2px solid ' + (current ? coolBlue : '#222'),
              color: solved ? '#10b981' : '#fff', fontWeight: 900, fontSize: '18px' }}>
              <div style={{ fontSize: '11px', color: '#888' }}>{c.roman}</div>
              {solved ? NAMES[(key + c.off) % 12] + suffix(c.q) : '?'}
            </div>
          );
        })}
      </div>

      <div style={{ fontSize: '16px', color: '#ccc', marginBottom: '14px' }}>
        What is the root of <strong>{prog.chords[step].roman}</strong> in {keyName}?
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', width: '100%', maxWidth: '340px' }}>
        {NAMES.map((n, pc) => (
          <button key={n} onClick={() => guess(pc)} style={choiceStyle(wrongPc === pc ? 'wrong' : null)}>{n}</button>
        ))}
      </div>
      {missed && <div style={{ color: '#ef4444', marginTop: '14px', fontSize: '14px' }}>Not quite. Work out the interval from the tonic and try again. (+3s)</div>}
    </GameFrame>
  );
}

// Concept blurb with audio examples, shown from the substitution question.
function ConceptPanel({ concept, onPlay, isLoaded, loadError, onBack }) {
  return (
    <div style={{ maxWidth: '340px', width: '100%' }}>
      <div style={{ color: coolBlue, fontWeight: 900, letterSpacing: '2px', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px' }}>{concept.title}</div>
      <div style={{ color: '#ddd', fontSize: '16px', lineHeight: 1.5, marginBottom: '18px', textAlign: 'left' }}>{concept.blurb}</div>
      <div style={{ color: loadError ? '#ef4444' : '#888', fontSize: '12px', marginBottom: '8px' }}>{loadError ? "Piano sounds couldn't load. Check your internet connection and reopen the game." : isLoaded ? 'Tap to listen' : 'Loading piano…'}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '22px' }}>
        {concept.examples.map(ex => (
          <button key={ex.label} onClick={() => onPlay(ex.chords)} disabled={!isLoaded}
            style={{ padding: '14px 16px', borderRadius: '12px', border: 'none', boxShadow: '0 5px 0 #111', backgroundColor: '#333', color: '#fff', fontWeight: 900, fontSize: '16px', textAlign: 'left', cursor: isLoaded ? 'pointer' : 'default' }}>
            ▶ {ex.label}
          </button>
        ))}
      </div>
      <button onClick={onBack} style={actionStyle}>BACK TO QUESTION</button>
    </div>
  );
}

function SubstitutionDrill({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const { sampler, isLoaded, loadError } = usePianoAudio();
  const [questions] = useState(() => shuffle(SUBSTITUTIONS).map(q => ({ ...q, options: shuffle(q.options) })));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [complete, setComplete] = useState(false);
  const [learning, setLearning] = useState(false);
  const [flash, flashWith] = useFlash();
  const [time, setTime] = useTimer(!complete && !learning);

  const q = questions[i];
  const answered = picked !== null;

  const choose = opt => {
    if (answered) return;
    setPicked(opt);
    if (opt === q.answer) { setScore(s => s + 1); flashWith('correct'); }
    else { setMistakes(m => m + 1); setTime(t => t + 3); flashWith('wrong'); }
  };

  const next = () => {
    if (i === questions.length - 1) setComplete(true);
    else { setI(i + 1); setPicked(null); setLearning(false); }
  };

  const playExample = async chordNames => {
    await Tone.start();
    sampler.releaseAll();
    const now = Tone.now();
    chordNames.forEach((name, idx) => sampler.triggerAttackRelease(CHORDS[name], '2n', now + idx * 1.4));
  };

  if (complete) {
    return <FinishScreen time={time} bestRecord={bestRecord} label="SUBSTITUTION"
      stars={computeStars(time, mistakes, questions.length, 6)} onConfirm={s => onWin(level.id, time, s)} />;
  }

  return (
    <GameFrame flash={flash} shake={flash === 'wrong'} time={time} onBack={onBack} onRestart={onRestart}
      inReview={inReview} onToggleReview={onToggleReview} progress={(i + (answered ? 1 : 0)) / questions.length}
      hint={`Substitution drill · question ${i + 1}/${questions.length}`}>
      <div style={{ color: '#888', fontSize: '13px', marginTop: '6px', marginBottom: '10px' }}>Score {score}</div>

      {learning ? (
        <ConceptPanel concept={q.concept} onPlay={playExample} isLoaded={isLoaded} loadError={loadError} onBack={() => setLearning(false)} />
      ) : (
        <>
          <h2 style={{ fontSize: '26px', margin: '6px 0 12px', lineHeight: 1.25, maxWidth: '340px' }}>{q.q}</h2>
          <button onClick={() => setLearning(true)} style={{ marginBottom: '18px', padding: '8px 14px', borderRadius: '10px', border: '1.5px solid ' + coolBlue, background: 'none', color: coolBlue, fontWeight: 900, fontSize: '12px', letterSpacing: '1px', cursor: 'pointer' }}>
            📖 LEARN THIS CONCEPT
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', width: '100%', maxWidth: '340px' }}>
            {q.options.map(opt => {
              const state = !answered ? null : opt === q.answer ? 'right' : opt === picked ? 'wrong' : null;
              return <button key={opt} onClick={() => choose(opt)} style={choiceStyle(state)}>{opt}</button>;
            })}
          </div>
          {answered && (
            <div style={{ marginTop: '18px', maxWidth: '340px' }}>
              <div style={{ color: picked === q.answer ? '#10b981' : '#ef4444', fontWeight: 900, marginBottom: '6px' }}>{picked === q.answer ? 'Correct!' : 'Not this time. (+3s)'}</div>
              <div style={{ color: '#ccc', fontSize: '15px', lineHeight: 1.4 }}>{q.why}</div>
              <button onClick={next} style={actionStyle}>{i === questions.length - 1 ? 'SEE RESULT' : 'NEXT'}</button>
            </div>
          )}
        </>
      )}
    </GameFrame>
  );
}

function ShellDrill({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const { sampler, loadError } = usePianoAudio();
  const [rounds] = useState(() => makeShellRounds(level.shellQuality || 'mixed', SHELL_ROUNDS));
  const [r, setR] = useState(0);
  const [picked, setPicked] = useState([]);
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [wrongKey, setWrongKey] = useState(null);
  const [roundMissed, setRoundMissed] = useState(false);
  const [perfect, setPerfect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [complete, setComplete] = useState(false);
  const [flash, flashWith] = useFlash();
  const [time, setTime] = useTimer(!complete);

  const round = rounds[r];
  const qualityLabel = level.shellQuality === 'mixed' ? 'mixed' : SHELL_QUALITIES[level.shellQuality].symbol;
  const progress = (r + (solved ? 1 : 0)) / rounds.length;

  const advance = () => {
    if (r + 1 < rounds.length) {
      setR(r + 1);
      setPicked([]);
      setSolved(false);
      setWrong(false);
      setRoundMissed(false);
    } else {
      setComplete(true);
    }
  };

  const press = midi => {
    if (solved || complete) return;
    Tone.start();
    sampler.triggerAttackRelease(audioName(midi), '8n');
    const next = [...picked, midi];
    if (next.length < 2) { setPicked(next); return; }
    const lo = Math.min(...next);
    const hi = Math.max(...next);
    const d = hi - lo;
    const ok = lo % 12 === round.first && (d === round.interval || d === round.interval + 12);
    if (ok) {
      flashWith('correct');
      setSolved(true);
      setWrong(false);
      setPicked([lo, hi]);
      if (!roundMissed) setPerfect(p => p + 1);
      sampler.releaseAll();
      sampler.triggerAttackRelease([audioName(lo), audioName(hi)], '2n', Tone.now());
      setTimeout(advance, 1000);
    } else {
      flashWith('wrong');
      setWrong(true);
      setWrongKey(midi);
      setTimeout(() => setWrongKey(null), 400);
      setRoundMissed(true);
      setMistakes(x => x + 1);
      setTime(t => t + 3);
      setPicked([]);
    }
  };

  if (complete) {
    return <FinishScreen time={time} bestRecord={bestRecord} label="SHELL"
      stars={computeStars(time, mistakes, rounds.length * 2, 4)} onConfirm={s => onWin(level.id, time, s)} />;
  }

  return (
    <GameFrame flash={flash} shake={flash === 'wrong'} time={time} onBack={onBack} onRestart={onRestart}
      inReview={inReview} onToggleReview={onToggleReview} progress={progress}
      hint={`Shell voicings · ${qualityLabel} · ${r + 1}/${rounds.length}`}>
      <div style={{ color: '#888', fontSize: '13px', margin: '6px 0 4px' }}>Perfect {perfect}/{r + (solved ? 1 : 0)}</div>
      <h2 style={{ fontSize: '48px', fontWeight: 900, margin: '4px 0 6px' }}>{round.chordName}</h2>
      <div data-testid="pair" style={{ color: '#fbbf24', fontSize: '40px', fontWeight: 900, lineHeight: 1 }}>{round.pair}</div>
      <div style={{ color: '#ccc', fontSize: '14px', marginTop: '8px' }}>Play the two notes of this pair on the keyboard.</div>

      {/* Edge-to-edge like the piano games: cancel the frame's 20px padding. */}
      <div style={{ width: 'calc(100% + 40px)', margin: '16px -20px 0' }}>
        <PianoBoard keys={round.keys} pressed={picked} successKeys={solved ? picked : []} wrongKey={wrongKey}
          onKey={press} disabled={solved} />
      </div>

      <div style={{ minHeight: '40px', marginTop: '14px', fontSize: '16px', fontWeight: 900 }}>
        {solved && <span style={{ color: '#10b981' }}>{displayName(picked[0])} · {displayName(picked[1])}</span>}
        {!solved && wrong && <span style={{ color: '#ef4444' }}>Not that one. (+3s)</span>}
      </div>
      {loadError && <div style={{ color: '#ef4444', marginTop: '8px', fontSize: '13px' }}>Piano sounds couldn't load. Check your internet connection and reopen the game.</div>}
    </GameFrame>
  );
}

// Harmony games: transposition, substitution, and shell voicing drills.
export default function TheoryGame(props) {
  if (props.level?.gameKind === 'SUBSTITUTION') return <SubstitutionDrill {...props} />;
  if (props.level?.gameKind === 'SHELL') return <ShellDrill {...props} />;
  return <TranspositionGame {...props} />;
}
