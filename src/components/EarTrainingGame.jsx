import React, { useState, useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { usePianoAudio } from '../hooks/usePianoAudio';
import { generateEarInterval, generateEarChord, generateEarProgression, generateEarMode, generateEarScale } from '../logic/theoryEngine';
import { computeStars } from '../utils/helpers';
import ReviewToggle from './ReviewToggle';

const GENERATORS = {
  INTERVAL: generateEarInterval,
  CHORD: generateEarChord,
  PROGRESSION: generateEarProgression,
  MODE: generateEarMode,
  SCALE: generateEarScale
};

export default function EarTrainingGame({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const gen = GENERATORS[level.earType] || generateEarInterval;

  const [question, setQuestion] = useState(null);
  const [time, setTime] = useState(0);
  const [count, setCount] = useState(0);
  const [complete, setComplete] = useState(false);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong'
  const [picked, setPicked] = useState(null);
  const timeoutRef = useRef([]);
  const mistakes = useRef(0);

  const { sampler, isLoaded } = usePianoAudio();
  const totalQuestions = 10;
  const coolBlue = '#38bdf8';

  const clearScheduled = () => { timeoutRef.current.forEach(clearTimeout); timeoutRef.current = []; };

  const playQuestion = async (q) => {
    if (!q || !isLoaded) return;
    await Tone.start();
    clearScheduled();
    q.sequence.forEach((group, i) => {
      const isFinalBlock = i === q.sequence.length - 1 && group.length > 1;
      timeoutRef.current.push(setTimeout(() => {
        sampler.triggerAttackRelease(group, isFinalBlock ? '1n' : '4n');
      }, i * q.gap));
    });
  };

  const nextQuestion = () => {
    const q = gen();
    setQuestion(q);
    setPicked(null);
    setFeedback(null);
    return q;
  };

  // First question once audio is ready
  useEffect(() => {
    if (isLoaded && !question) {
      const q = nextQuestion();
      setTimeout(() => playQuestion(q), 300);
    }
  }, [isLoaded]);

  // Timer
  useEffect(() => {
    if (complete || !isLoaded) return;
    const t = setInterval(() => setTime(v => Math.round((v + 0.1) * 10) / 10), 100);
    return () => clearInterval(t);
  }, [complete, isLoaded]);

  useEffect(() => () => clearScheduled(), []);

  const handleAnswer = (opt) => {
    if (feedback === 'correct') return;
    setPicked(opt);
    if (opt === question.answer) {
      setFeedback('correct');
      timeoutRef.current.push(setTimeout(() => {
        if (count === totalQuestions - 1) { setComplete(true); return; }
        setCount(c => c + 1);
        const q = nextQuestion();
        setTimeout(() => playQuestion(q), 250);
      }, 650));
    } else {
      setFeedback('wrong');
      setTime(t => t + 3);
      mistakes.current++;
      timeoutRef.current.push(setTimeout(() => setFeedback(null), 500));
    }
  };

  if (!isLoaded) {
    return (
      <div style={styles.center}>
        <div style={{ color: coolBlue, fontWeight: 900, letterSpacing: '2px' }}>LOADING PIANO…</div>
      </div>
    );
  }

  if (complete) {
    const isNewRecord = !bestRecord || time < bestRecord;
    return (
      <div style={styles.center}>
        <h1 style={{ fontSize: '32px', margin: 0 }}>{isNewRecord ? '🏆 NEW RECORD!' : 'GREAT EARS!'}</h1>
        <h2 style={{ fontSize: '64px', color: '#fbbf24', margin: '10px 0' }}>{time.toFixed(1)}s</h2>
        <button onClick={() => onWin(level.id, time, computeStars(time, mistakes.current, totalQuestions, 5))} style={styles.confirmBtn}>CONFIRM</button>
      </div>
    );
  }

  if (!question) return null;

  const bg = feedback === 'correct' ? '#064e3b' : feedback === 'wrong' ? '#450a0a' : '#0d0d0d';

  return (
    <div style={{ ...styles.container, backgroundColor: bg }}>
      <div style={styles.header}>
        <button onClick={onBack} style={styles.quitBtn}>QUIT</button>
        <button onClick={onRestart} title="Restart drill" style={{ ...styles.quitBtn, fontSize: '14px', lineHeight: 1, padding: '5px 10px' }}>↻</button>
        <ReviewToggle checked={inReview} onToggle={onToggleReview} />
        <div style={styles.timer}>{time.toFixed(1)}</div>
      </div>

      <div style={styles.progressOuter}>
        <div style={{ ...styles.progressInner, width: `${(count / totalQuestions) * 100}%` }} />
      </div>

      <div style={styles.middle}>
        <span style={{ color: coolBlue, letterSpacing: '3px', fontSize: '11px', fontWeight: 900 }}>{question.prompt}</span>
        <button onClick={() => playQuestion(question)} style={styles.playBtn}>🔊 PLAY AGAIN</button>
      </div>

      <div style={styles.options}>
        {question.options.map(opt => {
          const isAnswer = feedback && opt === question.answer;
          const isWrongPick = feedback === 'wrong' && opt === picked;
          return (
            <button
              key={opt}
              onClick={() => handleAnswer(opt)}
              disabled={feedback === 'correct'}
              style={{
                ...styles.optBtn,
                backgroundColor: isAnswer ? '#10b981' : isWrongPick ? '#ef4444' : '#1a1a1a',
                color: isAnswer || isWrongPick ? '#000' : '#fff',
                boxShadow: isAnswer || isWrongPick ? 'none' : '0 5px 0 #111'
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: { height: '100dvh', display: 'flex', flexDirection: 'column', padding: '15px', transition: 'background-color 0.2s' },
  center: { height: '100dvh', background: 'radial-gradient(120% 60% at 50% -10%, rgba(124,58,237,0.22) 0%, rgba(56,189,248,0.08) 34%, #07070c 66%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', textAlign: 'center' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' },
  quitBtn: { background: 'none', border: '2.5px solid #38bdf8', color: '#38bdf8', padding: '5px 12px', borderRadius: '4px', fontWeight: 900, fontSize: '11px', cursor: 'pointer' },
  timer: { color: '#38bdf8', fontWeight: 900, fontSize: '26px', fontVariantNumeric: 'tabular-nums' },
  progressOuter: { width: '100%', height: '4px', backgroundColor: '#222', margin: '15px 0', borderRadius: '2px' },
  progressInner: { height: '100%', backgroundColor: '#38bdf8', transition: 'width 0.3s' },
  middle: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '28px' },
  playBtn: { padding: '22px 40px', borderRadius: '20px', border: 'none', backgroundColor: '#fbbf24', color: '#000', fontWeight: 900, fontSize: '18px', letterSpacing: '1px', cursor: 'pointer', boxShadow: '0 6px 0 #b45309' },
  options: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', paddingBottom: '10px' },
  optBtn: { padding: '20px 10px', borderRadius: '14px', border: 'none', fontWeight: 900, fontSize: '15px', cursor: 'pointer', transition: 'all 0.1s' },
  confirmBtn: { padding: '15px 40px', backgroundColor: '#fbbf24', border: 'none', borderRadius: '12px', fontWeight: 900, color: '#000', marginTop: '20px', cursor: 'pointer' }
};
