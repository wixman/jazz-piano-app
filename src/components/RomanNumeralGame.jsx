import React, { useState, useEffect, useRef } from 'react';
import { computeStars } from '../utils/helpers';
import {
  CIRCLE_OF_FIFTHS,
  generateRomanDirectQuiz,
  generateRomanReverseQuiz,
  spellNote // Ensure this is exported from theoryEngine
} from '../logic/theoryEngine';
import ReviewToggle from './ReviewToggle';

export default function RomanNumeralGame({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const [current, setCurrent] = useState(0);
  const [time, setTime] = useState(0);
  const [complete, setComplete] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [question, setQuestion] = useState(null);
  const [options, setOptions] = useState([]);
  const mistakes = useRef(0);

  const totalQuestions = 10;
  const coolBlue = "#38bdf8";

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
      }
      .shake-anim { animation: shake 0.2s ease-in-out 0s 2; }
      .feedback-flash { transition: background-color 0.2s ease; }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  useEffect(() => {
    if (complete) return;
    const timer = setInterval(() => setTime(t => Math.round((t + 0.1) * 10) / 10), 100);
    return () => clearInterval(timer);
  }, [complete]);

  const nextQuestion = (newCount) => {
    if (newCount >= totalQuestions) {
      setComplete(true);
      return;
    }
    
    const isReverse = level.id.includes('reverse');
    const quizData = isReverse ? generateRomanReverseQuiz() : generateRomanDirectQuiz();
    const randomQ = quizData[Math.floor(Math.random() * quizData.length)];
    
    const correct = randomQ.answer;
    let finalOptions = [];

    if (randomQ.type === 'ROMAN_DIRECT') {
      // 1. Identify the quality of the correct answer (e.g., "m7" or "maj7").
      // NOTE: half-diminished is spelled "ø7" by getQualitySuffix, not "m7b5"
      const quality = correct.includes('maj7') ? 'maj7' :
                      correct.includes('ø7') ? 'ø7' :
                      correct.includes('m7') ? 'm7' : '7';

      // 2. Build distractors with the SAME quality, excluding enharmonic
      // duplicates of the correct answer (e.g. F#m7 vs Gbm7)
      const toSharpName = (n) => ({ "Db": "C#", "Eb": "D#", "Gb": "F#", "Ab": "G#", "Bb": "A#" }[n] || n);
      const correctRoot = toSharpName(correct.replace(quality, ''));
      const sameQualityPool = CIRCLE_OF_FIFTHS
        .filter(root => toSharpName(root) !== correctRoot)
        .map(root => `${root}${quality}`);

      const distractors = sameQualityPool.sort(() => 0.5 - Math.random()).slice(0, 3);
      finalOptions = [...distractors, correct].sort(() => 0.5 - Math.random());
    } else {
      // For REVERSE (Identify Key), the options are just the 12 keys
      const distractors = CIRCLE_OF_FIFTHS.filter(k => k !== correct).sort(() => 0.5 - Math.random()).slice(0, 3);
      finalOptions = [...distractors, correct].sort(() => 0.5 - Math.random());
    }

    setOptions(finalOptions);
    setQuestion(randomQ);
    setFeedback(null);
  };

  const handleAnswer = (choice) => {
    if (choice === question.answer) {
      setFeedback('correct');
      setTimeout(() => {
        const nextCount = current + 1;
        setCurrent(nextCount);
        nextQuestion(nextCount);
      }, 400);
    } else {
      setFeedback('wrong');
      setTime(t => t + 3);
      mistakes.current++;
      setTimeout(() => setFeedback(null), 500);
    }
  };

  useEffect(() => { nextQuestion(0); }, []);

  if (complete) {
    const isNewRecord = !bestRecord || time < bestRecord;
    return (
      <div style={{ height: '100dvh', backgroundColor: '#0d0d0d', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#fff' }}>
        <h1 style={{fontSize: '32px'}}>{isNewRecord ? "🏆 NEW RECORD!" : "DRILL COMPLETE"}</h1>
        <h2 style={{fontSize: '64px', color: '#fbbf24'}}>{time.toFixed(1)}s</h2>
        <button onClick={() => onWin(level.id, time, computeStars(time, mistakes.current, totalQuestions, 5))} style={{ padding: '15px 40px', backgroundColor: '#fbbf24', border: 'none', borderRadius: '12px', fontWeight: 900, color: '#000', cursor: 'pointer' }}>CONFIRM</button>
      </div>
    );
  }

  const getBgColor = () => {
    if (feedback === 'correct') return '#064e3b';
    if (feedback === 'wrong') return '#450a0a';
    return '#0d0d0d';
  };

  if (!question) return null;

  return (
    <div className="feedback-flash" style={{ height: '100dvh', backgroundColor: getBgColor(), display: 'flex', flexDirection: 'column', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={onBack} style={{ background: 'none', border: '2.5px solid '+coolBlue, color: coolBlue, padding: '6px 15px', borderRadius: '4px', fontWeight: 900, fontSize: '12px' }}>QUIT</button>
        <button onClick={onRestart} title="Restart drill" style={{ background: 'none', border: '2.5px solid '+coolBlue, color: coolBlue, padding: '5px 10px', borderRadius: '4px', fontWeight: 900, fontSize: '14px', lineHeight: 1, cursor: 'pointer' }}>↻</button>
        <ReviewToggle checked={inReview} onToggle={onToggleReview} />
        <div style={{ color: feedback === 'wrong' ? '#ef4444' : coolBlue, fontWeight: 900, fontSize: '26px', fontVariantNumeric: 'tabular-nums', transition: 'color 0.2s' }}>{time.toFixed(1)}</div>
      </div>

      <div className={feedback === 'wrong' ? 'shake-anim' : ''} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '100%', maxWidth: '340px', height: '4px', backgroundColor: '#222', borderRadius: '2px', marginBottom: '30px' }}>
          <div style={{ height: '100%', backgroundColor: coolBlue, width: `${(current / totalQuestions) * 100}%`, transition: 'width 0.3s' }} />
        </div>

        <span style={{ color: feedback === 'correct' ? '#10b981' : coolBlue, letterSpacing: '3px', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase' }}>
          {question.type === 'ROMAN_DIRECT' ? 'IDENTIFY CHORD' : 'IDENTIFY PARENT KEY'}
        </span>
        
        <h2 style={{ fontSize: '32px', color: '#fff', textAlign: 'center', margin: '15px 0', lineHeight: 1.2, whiteSpace: 'pre-wrap' }}>
          {question.question}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', width: '100%', maxWidth: '340px', marginTop: '20px' }}>
          {options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleAnswer(option)}
              disabled={feedback === 'correct'}
              style={{
                padding: '25px 10px',
                borderRadius: '16px',
                border: 'none',
                backgroundColor: '#333',
                color: '#fff',
                fontWeight: 900,
                fontSize: '18px',
                boxShadow: '0 6px 0 #111',
                cursor: 'pointer',
                transition: 'all 0.1s'
              }}
            >
              {option.replace('#', '♯').replace('b', '♭')}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}