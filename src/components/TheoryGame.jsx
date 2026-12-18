import React, { useState, useEffect } from 'react';
import { computeStars } from '../utils/helpers';
import ReviewToggle from './ReviewToggle';

const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const coolBlue = '#38bdf8';
const ROUNDS = 6;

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
    why: 'Db7 sits a tritone away from G7 and shares its 3rd and 7th (B and F), just swapped.' },
  { q: 'Which chord works as a backdoor dominant resolving to Cmaj7?', options: ['Bb7', 'Ab7', 'Eb7', 'F#7'], answer: 'Bb7',
    why: 'The backdoor approach uses bVII7 (Bb7) moving to I, as in F–Bb7–C.' },
  { q: 'In C, which chord is the V7 of Dm7 (a secondary dominant)?', options: ['A7', 'E7', 'D7', 'B7'], answer: 'A7',
    why: 'Dm7 is the ii chord, so its dominant is A7: the fifth of D is A.' },
  { q: 'Which diminished chord passes chromatically from C up to Dm7?', options: ['C#dim7', 'Bdim7', 'Edim7', 'Gdim7'], answer: 'C#dim7',
    why: 'C#dim7 sits a half step below D, so C → C#dim7 → Dm7 walks up by step.' },
  { q: 'Which chord can substitute for the tonic Cmaj7?', options: ['Am7', 'Fmaj7', 'Gm7', 'Bm7♭5'], answer: 'Am7',
    why: 'Am7 (vi) shares C, E and G with Cmaj7, so it can stand in for the tonic.' },
];

const suffix = q => ({ maj7: 'maj7', m7: 'm7', '7': '7', m7b5: 'm7♭5' }[q]);
const makeRounds = n => Array.from({ length: n }, () => {
  const prog = PROGRESSIONS[Math.floor(Math.random() * PROGRESSIONS.length)];
  let key;
  do { key = Math.floor(Math.random() * 12); } while (key === 0);
  return { prog, key };
});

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

const shell = { height: '100dvh', backgroundColor: '#0d0d0d', display: 'flex', flexDirection: 'column', padding: '20px', color: '#fff', overflowY: 'auto' };

function Header({ title, onBack, onRestart, inReview, onToggleReview, time, wrong }) {
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button onClick={onBack} style={{ background: 'none', border: '2.5px solid ' + coolBlue, color: coolBlue, padding: '6px 15px', borderRadius: '4px', fontWeight: 900, fontSize: '12px', cursor: 'pointer' }}>QUIT</button>
          <button onClick={onRestart} title="Restart drill" style={{ background: 'none', border: '2.5px solid ' + coolBlue, color: coolBlue, padding: '5px 10px', borderRadius: '4px', fontWeight: 900, fontSize: '14px', lineHeight: 1, cursor: 'pointer' }}>↻</button>
        </div>
        <ReviewToggle checked={inReview} onToggle={onToggleReview} />
        <div style={{ color: wrong ? '#ef4444' : coolBlue, fontWeight: 900, fontSize: '26px', fontVariantNumeric: 'tabular-nums' }}>{time.toFixed(1)}</div>
      </div>
      <div style={{ color: '#888', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', marginTop: '10px' }}>{title}</div>
    </>
  );
}

function FinishScreen({ time, bestRecord, stars, onConfirm, label }) {
  const isNewRecord = !bestRecord || time < bestRecord;
  return (
    <div style={{ ...shell, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <h1 style={{ fontSize: '32px' }}>{isNewRecord ? '🏆 NEW RECORD!' : label + ' COMPLETE'}</h1>
      <h2 style={{ fontSize: '64px', color: '#fbbf24' }}>{time.toFixed(1)}s</h2>
      <button onClick={() => onConfirm(stars)} style={{ padding: '15px 40px', backgroundColor: '#fbbf24', border: 'none', borderRadius: '12px', fontWeight: 900, color: '#000', cursor: 'pointer' }}>CONFIRM</button>
    </div>
  );
}

function TranspositionGame({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const [rounds, setRounds] = useState(() => makeRounds(ROUNDS));
  const [r, setR] = useState(0);
  const [step, setStep] = useState(0);
  const [missed, setMissed] = useState(false);
  const [wrongPc, setWrongPc] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [totalChords, setTotalChords] = useState(() => rounds.reduce((n, x) => n + x.prog.chords.length, 0));
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [complete, setComplete] = useState(false);
  const [time, setTime] = useTimer(!complete);

  const { prog, key } = rounds[r];
  const keyName = NAMES[key] + (prog.minor ? ' minor' : ' major');

  const guess = pc => {
    const c = prog.chords[step];
    if (pc === (key + c.off) % 12) {
      if (!missed) setScore(s => s + 1);
      setAttempts(a => a + 1);
      setMissed(false);
      setWrongPc(null);
      const nextStep = step + 1;
      if (nextStep < prog.chords.length) { setStep(nextStep); return; }
      if (r + 1 < rounds.length) { setR(r + 1); setStep(0); return; }
      setComplete(true);
    } else {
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
    <div style={shell}>
      <Header title={`Transpose · ${prog.title} · round ${r + 1}/${rounds.length}`} onBack={onBack} onRestart={onRestart}
        inReview={inReview} onToggleReview={onToggleReview} time={time} wrong={missed} />
      <div style={{ color: '#888', fontSize: '13px', margin: '6px 0' }}>Score {score}/{attempts}</div>
      <div style={{ fontSize: '28px', fontWeight: 900, color: '#fbbf24', marginBottom: '14px' }}>{keyName}</div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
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

      <div style={{ fontSize: '16px', marginBottom: '14px' }}>
        What is the root of <strong>{prog.chords[step].roman}</strong> in {keyName}?
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', maxWidth: '360px' }}>
        {NAMES.map((n, pc) => (
          <button key={n} onClick={() => guess(pc)} style={{ padding: '16px 0', borderRadius: '14px', border: 'none', boxShadow: '0 5px 0 #111', fontWeight: 900, fontSize: '18px', cursor: 'pointer',
            backgroundColor: wrongPc === pc ? '#ef4444' : '#333', color: '#fff' }}>{n}</button>
        ))}
      </div>
      {missed && <div style={{ color: '#ef4444', marginTop: '14px' }}>Not quite. Work out the interval from the tonic and try again. (+3s)</div>}
    </div>
  );
}

function SubstitutionDrill({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [complete, setComplete] = useState(false);
  const [time, setTime] = useTimer(!complete);

  const q = SUBSTITUTIONS[i];
  const answered = picked !== null;

  const choose = opt => {
    if (answered) return;
    setPicked(opt);
    if (opt === q.answer) setScore(s => s + 1);
    else { setMistakes(m => m + 1); setTime(t => t + 3); }
  };

  const next = () => {
    if (i === SUBSTITUTIONS.length - 1) setComplete(true);
    else { setI(i + 1); setPicked(null); }
  };

  if (complete) {
    return <FinishScreen time={time} bestRecord={bestRecord} label="SUBSTITUTION"
      stars={computeStars(time, mistakes, SUBSTITUTIONS.length, 6)} onConfirm={s => onWin(level.id, time, s)} />;
  }

  return (
    <div style={shell}>
      <Header title={`Substitution drill · question ${i + 1}/${SUBSTITUTIONS.length}`} onBack={onBack} onRestart={onRestart}
        inReview={inReview} onToggleReview={onToggleReview} time={time} wrong={answered && picked !== q.answer} />
      <div style={{ color: '#888', fontSize: '13px', margin: '6px 0 14px' }}>Score {score}</div>
      <div style={{ fontSize: '20px', fontWeight: 900, marginBottom: '18px', lineHeight: 1.3 }}>{q.q}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', maxWidth: '420px' }}>
        {q.options.map(opt => {
          const isAnswer = answered && opt === q.answer;
          const isWrongPick = answered && opt === picked && opt !== q.answer;
          return (
            <button key={opt} onClick={() => choose(opt)} style={{ padding: '18px 0', borderRadius: '14px', border: 'none', boxShadow: answered ? 'none' : '0 5px 0 #111',
              transform: answered ? 'translateY(2px)' : 'none', transition: 'all 0.15s',
              fontWeight: 900, fontSize: '18px', cursor: answered ? 'default' : 'pointer',
              backgroundColor: isAnswer ? '#10b981' : isWrongPick ? '#ef4444' : '#333', color: '#fff' }}>{opt}</button>
          );
        })}
      </div>
      {answered && (
        <div style={{ marginTop: '18px', maxWidth: '420px' }}>
          <div style={{ color: picked === q.answer ? '#10b981' : '#ef4444', fontWeight: 900, marginBottom: '6px' }}>{picked === q.answer ? 'Correct!' : 'Not this time. (+3s)'}</div>
          <div style={{ color: '#ccc', fontSize: '15px', lineHeight: 1.4, marginBottom: '16px' }}>{q.why}</div>
          <button onClick={next} style={{ padding: '14px 28px', borderRadius: '12px', border: 'none', backgroundColor: coolBlue, color: '#000', fontWeight: 900, cursor: 'pointer' }}>
            {i === SUBSTITUTIONS.length - 1 ? 'SEE RESULT' : 'NEXT'}
          </button>
        </div>
      )}
    </div>
  );
}

export default function TheoryGame(props) {
  return props.level?.gameKind === 'SUBSTITUTION'
    ? <SubstitutionDrill {...props} />
    : <TranspositionGame {...props} />;
}
