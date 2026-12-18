import React, { useState, useEffect, useRef } from 'react';
import { generateChordRecognition } from '../logic/theoryEngine';
import { computeStars } from '../utils/helpers';
import ReviewToggle from './ReviewToggle';

const ROOTS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const INV_LABELS = ["ROOT", "1ST", "2ND", "3RD"];

const PIANO_KEYS = [
  { note: 'C', color: 'white' }, { note: 'C#', color: 'black' },
  { note: 'D', color: 'white' }, { note: 'D#', color: 'black' },
  { note: 'E', color: 'white' }, { note: 'F', color: 'white' },
  { note: 'F#', color: 'black' }, { note: 'G', color: 'white' },
  { note: 'G#', color: 'black' }, { note: 'A', color: 'white' },
  { note: 'A#', color: 'black' }, { note: 'B', color: 'white' }
];

export default function InversionGame({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const recogSet = level.recogSet || 'SEVENTH';
  const askInversion = level.askInversion ?? (level.type === 'INVERSION_RECOGNITION');
  const [question, setQuestion] = useState(null);
  const [time, setTime] = useState(0);
  const [count, setCount] = useState(0);
  const [complete, setComplete] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [selRoot, setSelRoot] = useState(null);
  const [selQual, setSelQual] = useState(null);
  const [selInv, setSelInv] = useState(null);
  const mistakes = useRef(0);

  const totalQuestions = 10;
  const coolBlue = "#38bdf8";

  useEffect(() => { nextQuestion(); }, []);

  useEffect(() => {
    if (complete) return;
    const timer = setInterval(() => setTime(t => Math.round((t + 0.1) * 10) / 10), 100);
    return () => clearInterval(timer);
  }, [complete]);

  const nextQuestion = () => {
    const q = generateChordRecognition(recogSet);
    setQuestion(q);
    setSelRoot(null);
    setSelQual(null);
    setSelInv(null);
    setFeedback(null);
  };

  const isHighlighted = (noteName, octave) => {
    if (!question) return false;
    const toSharp = (n) => {
      const map = { "Db": "C#", "Eb": "D#", "Gb": "F#", "Ab": "G#", "Bb": "A#" };
      return map[n] || n;
    };
    return question.displayNotes.includes(`${toSharp(noteName)}${octave}`);
  };

  const handleSubmit = () => {
    const isCorrect =
      selRoot === question.answer.root &&
      selQual === question.answer.quality &&
      (!askInversion || selInv === question.answer.inversion);

    if (isCorrect) {
      setFeedback('correct');
      setTimeout(() => {
        if (count === totalQuestions - 1) setComplete(true);
        else { setCount(c => c + 1); nextQuestion(); }
      }, 400);
    } else {
      setFeedback('wrong');
      setTime(t => t + 3);
      mistakes.current++;
      setTimeout(() => setFeedback(null), 500);
    }
  };

  if (complete) {
    const isNewRecord = !bestRecord || time < bestRecord;
    return (
      <div style={styles.endScreen}>
        <h1 style={{fontSize: '32px'}}>{isNewRecord ? "🏆 NEW RECORD!" : "SHAPES MASTERED"}</h1>
        <h2 style={{fontSize: '64px', color: '#fbbf24'}}>{time.toFixed(1)}s</h2>
        <button onClick={() => onWin(level.id, time, computeStars(time, mistakes.current, totalQuestions, 6))} style={styles.confirmBtn}>CONFIRM</button>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className={feedback === 'wrong' ? 'shake-anim' : ''} style={{
      ...styles.container, 
      backgroundColor: feedback === 'correct' ? '#064e3b' : feedback === 'wrong' ? '#450a0a' : '#0d0d0d'
    }}>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
        .shake-anim { animation: shake 0.2s ease-in-out 0s 2; }
        .white-key { width: 28px; height: 110px; background: white; border: 1px solid #111; border-radius: 0 0 4px 4px; z-index: 1; }
        .black-key { width: 18px; height: 70px; background: #222; position: absolute; top: 0; z-index: 2; border-radius: 0 0 2px 2px; border: 1px solid #000; }
        .highlighted { background: #38bdf8 !important; box-shadow: 0 0 15px #38bdf8; border: none; }
      `}</style>

      <div style={styles.header}>
        <button onClick={onBack} style={styles.quitBtn}>QUIT</button>
        <button onClick={onRestart} title="Restart drill" style={{ ...styles.quitBtn, fontSize: '14px', lineHeight: 1, padding: '5px 10px' }}>↻</button>
        <ReviewToggle checked={inReview} onToggle={onToggleReview} />
        <div style={styles.timerDisplay}>{time.toFixed(1)}</div>
      </div>

      <div style={styles.progressContainer}>
        <div style={{...styles.progressBar, width: `${(count / totalQuestions) * 100}%`}} />
      </div>

      {/* PIANO DISPLAY */}
      <div style={styles.pianoArea}>
        <div style={{ display: 'flex', position: 'relative' }}>
          {[3, 4].map(octave => (
            PIANO_KEYS.map((k, i) => {
              if (k.color === 'white') {
                const hasBlackKeyNext = PIANO_KEYS[i + 1]?.color === 'black';
                const blackKeyNote = hasBlackKeyNext ? PIANO_KEYS[i + 1].note : null;
                return (
                  <div key={`${k.note}${octave}`} style={{ position: 'relative' }}>
                    <div className={`white-key ${isHighlighted(k.note, octave) ? 'highlighted' : ''}`} />
                    {hasBlackKeyNext && (
                      <div 
                        className={`black-key ${isHighlighted(blackKeyNote, octave) ? 'highlighted' : ''}`} 
                        style={{ left: '19px' }} 
                      />
                    )}
                  </div>
                );
              }
              return null;
            })
          ))}
        </div>
      </div>

      {/* INPUT MATRIX */}
      <div style={styles.matrix}>
        <div style={styles.grid12}>
          {ROOTS.map(r => (
            <button key={r} onClick={() => setSelRoot(r)} style={{...styles.btn, backgroundColor: selRoot === r ? coolBlue : '#222', color: selRoot === r ? '#000' : '#fff'}}>{r}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(question.qualities.length, 5)}, 1fr)`, gap: '5px' }}>
          {question.qualities.map(q => (
            <button key={q} onClick={() => setSelQual(q)} style={{...styles.btn, backgroundColor: selQual === q ? coolBlue : '#222', color: selQual === q ? '#000' : '#fff'}}>{q}</button>
          ))}
        </div>
        {askInversion && (
          <div style={styles.grid4}>
            {INV_LABELS.map((l, i) => (
              <button key={l} onClick={() => setSelInv(i)} style={{...styles.btn, backgroundColor: selInv === i ? coolBlue : '#222', color: selInv === i ? '#000' : '#fff'}}>{l}</button>
            ))}
          </div>
        )}
        {(() => {
          const ready = selRoot && selQual && (!askInversion || selInv !== null);
          return (
            <button
              onClick={handleSubmit}
              disabled={!ready}
              style={{
                ...styles.submitBtn,
                backgroundColor: ready ? '#58cc02' : '#1a1a1a',
                boxShadow: ready ? '0 5px 0 #46a302' : 'none'
              }}
            >
              SUBMIT ANSWER
            </button>
          );
        })()}
      </div>
    </div>
  );
}

const styles = {
  container: { height: '100dvh', display: 'flex', flexDirection: 'column', padding: '15px', overflow: 'hidden' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  quitBtn: { background: 'none', border: '2.5px solid #38bdf8', color: '#38bdf8', padding: '5px 12px', borderRadius: '4px', fontWeight: 900, fontSize: '11px' },
  timerDisplay: { color: '#38bdf8', fontWeight: 900, fontSize: '26px', fontVariantNumeric: 'tabular-nums' },
  progressContainer: { width: '100%', height: '4px', backgroundColor: '#222', margin: '15px 0', borderRadius: '2px' },
  progressBar: { height: '100%', backgroundColor: '#38bdf8', transition: 'width 0.3s' },
  pianoArea: { flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '10px 0' },
  matrix: { display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '10px' },
  grid12: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '5px' },
  grid4: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' },
  btn: { padding: '14px 0', border: 'none', borderRadius: '8px', fontWeight: 900, fontSize: '12px', cursor: 'pointer' },
  submitBtn: { padding: '20px', borderRadius: '16px', border: 'none', color: '#fff', fontWeight: 900, fontSize: '18px', marginTop: '5px', cursor: 'pointer', transition: 'all 0.1s' },
  endScreen: { height: '100dvh', backgroundColor: '#0d0d0d', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff' },
  confirmBtn: { padding: '15px 40px', backgroundColor: '#fbbf24', border: 'none', borderRadius: '12px', fontWeight: 900, color: '#000', marginTop: '20px', cursor: 'pointer' }
};