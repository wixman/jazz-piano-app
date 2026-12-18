import React, { useState } from 'react';

const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const coolBlue = '#38bdf8';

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

function Header({ title, onBack }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
      <button onClick={onBack} style={{ background: 'none', border: '2.5px solid ' + coolBlue, color: coolBlue, padding: '6px 15px', borderRadius: '4px', fontWeight: 900, fontSize: '12px', cursor: 'pointer' }}>QUIT</button>
      <span style={{ color: coolBlue, fontWeight: 900, letterSpacing: '2px', fontSize: '12px', textTransform: 'uppercase' }}>{title}</span>
    </div>
  );
}

const shell = { height: '100dvh', backgroundColor: '#0d0d0d', display: 'flex', flexDirection: 'column', padding: '20px', color: '#fff', overflowY: 'auto' };

function TranspositionGame({ onBack }) {
  const pick = () => {
    const prog = PROGRESSIONS[Math.floor(Math.random() * PROGRESSIONS.length)];
    let key;
    do { key = Math.floor(Math.random() * 12); } while (key === 0);
    return { prog, key };
  };
  const [round, setRound] = useState(pick);
  const [step, setStep] = useState(0);
  const [missed, setMissed] = useState(false);
  const [wrongPc, setWrongPc] = useState(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const { prog, key } = round;
  const keyName = NAMES[key] + (prog.minor ? ' minor' : ' major');
  const done = step >= prog.chords.length;

  const guess = pc => {
    const c = prog.chords[step];
    if (pc === (key + c.off) % 12) {
      if (!missed) setScore(s => s + 1);
      setAttempts(a => a + 1);
      setMissed(false);
      setWrongPc(null);
      setStep(s => s + 1);
    } else {
      setMissed(true);
      setWrongPc(pc);
    }
  };

  const next = () => { setRound(pick()); setStep(0); setMissed(false); setWrongPc(null); };

  return (
    <div style={shell}>
      <Header title="Transpose the progression" onBack={onBack} />
      <div style={{ color: '#888', fontSize: '13px', marginBottom: '6px' }}>
        {prog.title} · Score {score}/{attempts}
      </div>
      <div style={{ fontSize: '28px', fontWeight: 900, color: '#fbbf24', marginBottom: '14px' }}>{keyName}</div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
        {prog.chords.map((c, i) => {
          const solved = i < step;
          const current = i === step;
          return (
            <div key={i} style={{ padding: '10px 14px', borderRadius: '14px', minWidth: '70px', boxShadow: current ? '0 0 16px rgba(56,189,248,0.35)' : 'none', textAlign: 'center',
              backgroundColor: current ? '#1f2937' : '#151515', border: '2px solid ' + (current ? coolBlue : '#222'),
              color: solved ? '#10b981' : '#fff', fontWeight: 900, fontSize: '18px' }}>
              <div style={{ fontSize: '11px', color: '#888' }}>{c.roman}</div>
              {solved ? NAMES[(key + c.off) % 12] + suffix(c.q) : '?'}
            </div>
          );
        })}
      </div>

      {!done ? (
        <>
          <div style={{ fontSize: '16px', marginBottom: '14px' }}>
            What is the root of <strong>{prog.chords[step].roman}</strong> in {keyName}?
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', maxWidth: '360px' }}>
            {NAMES.map((n, pc) => (
              <button key={n} onClick={() => guess(pc)} style={{ padding: '16px 0', borderRadius: '14px', border: 'none', boxShadow: '0 5px 0 #111', fontWeight: 900, fontSize: '18px', cursor: 'pointer',
                backgroundColor: wrongPc === pc ? '#ef4444' : '#333', color: '#fff' }}>{n}</button>
            ))}
          </div>
          {missed && <div style={{ color: '#ef4444', marginTop: '14px' }}>Not quite. Work out the interval from the tonic and try again.</div>}
        </>
      ) : (
        <div>
          <div style={{ fontSize: '18px', marginBottom: '14px', color: '#10b981', fontWeight: 900 }}>Progression complete.</div>
          <button onClick={next} style={{ padding: '16px 30px', borderRadius: '12px', border: 'none', backgroundColor: '#fbbf24', color: '#000', fontWeight: 900, fontSize: '16px', cursor: 'pointer' }}>NEXT PROGRESSION</button>
        </div>
      )}
    </div>
  );
}

function SubstitutionDrill({ onBack }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const restart = () => { setI(0); setPicked(null); setScore(0); setFinished(false); };

  if (finished) {
    return (
      <div style={{ ...shell, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <h1 style={{ fontSize: '32px' }}>{score} / {SUBSTITUTIONS.length} correct</h1>
        <button onClick={restart} style={{ marginTop: '20px', padding: '16px 30px', borderRadius: '12px', border: 'none', backgroundColor: coolBlue, color: '#000', fontWeight: 900, cursor: 'pointer' }}>TRY AGAIN</button>
      </div>
    );
  }

  const q = SUBSTITUTIONS[i];
  const answered = picked !== null;

  const choose = opt => {
    if (answered) return;
    setPicked(opt);
    if (opt === q.answer) setScore(s => s + 1);
  };

  const next = () => {
    if (i === SUBSTITUTIONS.length - 1) setFinished(true);
    else { setI(i + 1); setPicked(null); }
  };

  return (
    <div style={shell}>
      <Header title="Substitution drill" onBack={onBack} />
      <div style={{ color: '#888', fontSize: '13px', marginBottom: '14px' }}>Question {i + 1} of {SUBSTITUTIONS.length} · Score {score}</div>
      <div style={{ fontSize: '20px', fontWeight: 900, marginBottom: '18px', lineHeight: 1.3 }}>{q.q}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', maxWidth: '420px' }}>
        {q.options.map(opt => {
          const isAnswer = answered && opt === q.answer;
          const isWrongPick = answered && opt === picked && opt !== q.answer;
          return (
            <button key={opt} onClick={() => choose(opt)} style={{ padding: '18px 0', borderRadius: '14px', border: 'none', boxShadow: answered ? 'none' : '0 5px 0 #111', fontWeight: 900, fontSize: '18px', cursor: answered ? 'default' : 'pointer', transform: answered ? 'translateY(2px)' : 'none', transition: 'all 0.15s',
              backgroundColor: isAnswer ? '#10b981' : isWrongPick ? '#ef4444' : '#333', color: '#fff' }}>{opt}</button>
          );
        })}
      </div>
      {answered && (
        <div style={{ marginTop: '18px', maxWidth: '420px' }}>
          <div style={{ color: picked === q.answer ? '#10b981' : '#ef4444', fontWeight: 900, marginBottom: '6px' }}>{picked === q.answer ? 'Correct!' : 'Not this time.'}</div>
          <div style={{ color: '#ccc', fontSize: '15px', lineHeight: 1.4, marginBottom: '16px' }}>{q.why}</div>
          <button onClick={next} style={{ padding: '14px 28px', borderRadius: '12px', border: 'none', backgroundColor: coolBlue, color: '#000', fontWeight: 900, cursor: 'pointer' }}>
            {i === SUBSTITUTIONS.length - 1 ? 'SEE RESULT' : 'NEXT'}
          </button>
        </div>
      )}
    </div>
  );
}

export default function TheoryGame({ level, onBack }) {
  return level?.gameKind === 'SUBSTITUTION'
    ? <SubstitutionDrill onBack={onBack} />
    : <TranspositionGame onBack={onBack} />;
}
