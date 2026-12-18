import React, { useState, useEffect, useRef } from 'react';
import { computeStars } from '../utils/helpers';
import ReviewToggle from './ReviewToggle';

export default function QuizGame({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const questions = level.chords;
  const [current, setCurrent] = useState(0);
  const [time, setTime] = useState(0);
  const [complete, setComplete] = useState(false);
  const [feedback, setFeedback] = useState(null); // 'correct' or 'wrong'
  
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [accidental, setAccidental] = useState("");
  const [builtAnswer, setBuiltAnswer] = useState([]);
  const mistakes = useRef(0);

  const letters = ["A", "B", "C", "D", "E", "F", "G"];
  const coolBlue = "#38bdf8";

  // Animation CSS Injection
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

  const normalize = (note, acc) => {
    let result = note + acc;
    if (acc === "b") {
      const flats = { "Cb":"B", "Db":"C#", "Eb":"D#", "Fb":"E", "Gb":"F#", "Ab":"G#", "Bb":"A#" };
      return flats[result] || result;
    }
    return result;
  };

  const handleAddNote = () => {
    if (!selectedLetter) return;
    const formattedNote = normalize(selectedLetter, accidental);
    setBuiltAnswer([...builtAnswer, formattedNote]);
    setSelectedLetter(null);
    setAccidental("");
  };

  const removeNote = (index) => {
    setBuiltAnswer(builtAnswer.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    const currentQuestion = questions[current];
    const targetNotes = currentQuestion.answer.map(n => n.replace(/[0-9]/g, ''));
    
    let userAnswer = [...builtAnswer];
    if (userAnswer.length === 0 && selectedLetter) {
      userAnswer = [normalize(selectedLetter, accidental)];
    }

    // Inversion quizzes are order-sensitive (spell bottom-to-top);
    // everything else accepts the notes in any order.
    const isCorrect = userAnswer.length === targetNotes.length && (
      level.isInversion
        ? userAnswer.every((note, i) => note === targetNotes[i])
        : [...userAnswer].sort().every((note, i) => note === [...targetNotes].sort()[i])
    );

    if (isCorrect) {
      setFeedback('correct');
      setTimeout(() => {
        if (current === questions.length - 1) setComplete(true);
        else {
          setCurrent(c => c + 1);
          setFeedback(null);
          setSelectedLetter(null);
          setAccidental("");
          setBuiltAnswer([]);
        }
      }, 400);
    } else {
      setFeedback('wrong');
      setTime(t => t + 3);
      mistakes.current++;
      setTimeout(() => {
        setFeedback(null);
        setBuiltAnswer([]);
        setSelectedLetter(null);
        setAccidental("");
      }, 500);
    }
  };

  if (complete) {
    const isNewRecord = !bestRecord || time < bestRecord;
    return (
      <div style={{ height: '100dvh', backgroundColor: '#0d0d0d', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#fff' }}>
        <h1 style={{fontSize: '32px'}}>{isNewRecord ? "🏆 NEW RECORD!" : "QUIZ COMPLETE"}</h1>
        <h2 style={{fontSize: '64px', color: '#fbbf24'}}>{time.toFixed(1)}s</h2>
        <button onClick={() => onWin(level.id, time, computeStars(time, mistakes.current, questions.length, 5))} style={{ padding: '15px 40px', backgroundColor: '#fbbf24', border: 'none', borderRadius: '12px', fontWeight: 900, color: '#000', cursor: 'pointer' }}>CONFIRM</button>
      </div>
    );
  }

  // Dynamic Background Logic
  const getBgColor = () => {
    if (feedback === 'correct') return '#064e3b'; // Dark Green
    if (feedback === 'wrong') return '#450a0a';   // Dark Red
    return '#0d0d0d';
  };

  return (
    <div className="feedback-flash" style={{ height: '100dvh', backgroundColor: getBgColor(), display: 'flex', flexDirection: 'column', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button onClick={onBack} style={{ background: 'none', border: '2.5px solid '+coolBlue, color: coolBlue, padding: '6px 15px', borderRadius: '4px', fontWeight: 900, fontSize: '12px' }}>QUIT</button>
          <button onClick={onRestart} title="Restart drill" style={{ background: 'none', border: '2.5px solid '+coolBlue, color: coolBlue, padding: '5px 10px', borderRadius: '4px', fontWeight: 900, fontSize: '14px', lineHeight: 1, cursor: 'pointer' }}>↻</button>
        </div>
        <ReviewToggle checked={inReview} onToggle={onToggleReview} />
        <div style={{ color: feedback === 'wrong' ? '#ef4444' : coolBlue, fontWeight: 900, fontSize: '26px', fontVariantNumeric: 'tabular-nums', transition: 'color 0.2s' }}>{time.toFixed(1)}</div>
      </div>

      {/* PROGRESS BAR */}
      <div style={{ width: '100%', height: '4px', backgroundColor: '#222', borderRadius: '2px', marginTop: '12px' }}>
        <div style={{ height: '100%', backgroundColor: coolBlue, borderRadius: '2px', width: `${(current / questions.length) * 100}%`, transition: 'width 0.3s' }} />
      </div>

      <div className={feedback === 'wrong' ? 'shake-anim' : ''} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <span style={{ color: feedback === 'correct' ? '#10b981' : coolBlue, letterSpacing: '3px', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase' }}>
          {questions[current].hint}{level.isInversion ? ' · LOW → HIGH' : ''}
        </span>
        <h2 style={{ fontSize: '32px', color: '#fff', textAlign: 'center', margin: '15px 0', lineHeight: 1.2 }}>{questions[current].name}</h2>
        
        {/* Answer/Build Display */}
        <div style={{ display: 'flex', gap: '10px', minHeight: '60px', marginBottom: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {builtAnswer.map((n, i) => (
            <div key={i} onClick={() => removeNote(i)} style={{ backgroundColor: feedback === 'wrong' ? '#ef4444' : '#fbbf24', color: '#000', padding: '5px 15px', borderRadius: '8px', fontWeight: 900, fontSize: '24px', cursor: 'pointer', transition: 'background-color 0.2s' }}>
              {n.replace('#', '♯')}
            </div>
          ))}
          {selectedLetter && (
            <div style={{ border: '2px dashed #666', color: '#666', padding: '5px 15px', borderRadius: '8px', fontWeight: 900, fontSize: '24px', opacity: 0.8 }}>
              {selectedLetter}{accidental.replace('#', '♯').replace('b', '♭')}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
           <button onClick={handleAddNote} disabled={!selectedLetter} style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: selectedLetter ? coolBlue : '#222', color: '#000', fontWeight: 900, opacity: selectedLetter ? 1 : 0.5 }}>
              ADD NOTE +
           </button>
        </div>

        {/* Letter Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', width: '100%', maxWidth: '340px' }}>
          {letters.map(l => (
            <button key={l} onClick={() => setSelectedLetter(l)} style={{ padding: '18px 0', borderRadius: '12px', border: 'none', backgroundColor: selectedLetter === l ? '#fff' : '#333', color: selectedLetter === l ? '#000' : '#fff', fontWeight: 900, fontSize: '22px', boxShadow: selectedLetter === l ? 'none' : '0 5px 0 #111', transform: selectedLetter === l ? 'translateY(2px)' : 'none' }}>{l}</button>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button onClick={() => setAccidental(accidental === "#" ? "" : "#")} style={{ flex: 1, borderRadius: '12px', border: 'none', backgroundColor: accidental === "#" ? '#38bdf8' : '#333', color: '#fff', fontWeight: 900, fontSize: '18px', boxShadow: accidental === "#" ? 'none' : '0 4px 0 #111' }}>♯</button>
            <button onClick={() => setAccidental(accidental === "b" ? "" : "b")} style={{ flex: 1, borderRadius: '12px', border: 'none', backgroundColor: accidental === "b" ? '#38bdf8' : '#333', color: '#fff', fontWeight: 900, fontSize: '18px', boxShadow: accidental === "b" ? 'none' : '0 4px 0 #111' }}>♭</button>
          </div>
        </div>

        <button onClick={handleSubmit} style={{ marginTop: '30px', width: '100%', maxWidth: '340px', padding: '22px', borderRadius: '16px', border: 'none', backgroundColor: feedback === 'correct' ? '#10b981' : (builtAnswer.length > 0 || selectedLetter) ? '#58cc02' : '#222', color: '#fff', fontWeight: 900, fontSize: '20px', boxShadow: feedback === 'correct' ? 'none' : (builtAnswer.length > 0 || selectedLetter) ? '0 6px 0 #46a302' : 'none', cursor: 'pointer', transition: 'all 0.2s' }}>
          {feedback === 'correct' ? 'EXCELLENT!' : feedback === 'wrong' ? 'TRY AGAIN' : 'SUBMIT ANSWER'}
        </button>
      </div>
    </div>
  );
}