import React, { useState, useEffect, useMemo } from 'react';
import * as Tone from 'tone';

function App() {
  const [activeNotes, setActiveNotes] = useState(new Set());
  const [currentGoal, setCurrentGoal] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [octave, setOctave] = useState(4);

  // Load High-Impact Bold Fonts
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

const sampler = useMemo(() => {
    return new Tone.Sampler({
      urls: {
        "A0": "A0.mp3", "C1": "C1.mp3", "D#1": "Ds1.mp3", "F#1": "Fs1.mp3",
        "A1": "A1.mp3", "C2": "C2.mp3", "D#2": "Ds2.mp3", "F#2": "Fs2.mp3",
        "A2": "A2.mp3", "C3": "C3.mp3", "D#3": "Ds3.mp3", "F#3": "Fs3.mp3",
        "A3": "A3.mp3", "C4": "C4.mp3", "D#4": "Ds4.mp3", "F#4": "Fs4.mp3",
        "A4": "A4.mp3", "C5": "C5.mp3", "D#5": "Ds5.mp3", "F#5": "Fs5.mp3",
      },
      release: 1,
      // Lowering the volume to -10 decibels prevents stacking notes from clipping
      volume: -10, 
      baseUrl: "https://tonejs.github.io/audio/salamander/",
      onload: () => setIsLoaded(true)
    }).toDestination();
  }, []);

  useEffect(() => {
    // A Limiter acts like a safety ceiling so the sound never distorts
    const limiter = new Tone.Limiter(-2).toDestination();
    const reverb = new Tone.Reverb({ decay: 2.5, wet: 0.2 }).connect(limiter);
    sampler.connect(reverb);
  }, [sampler]);

  const lessons = useMemo(() => [
    { name: "Dm7", type: "II MINOR", notes: ["D", "F", "A", "C"] },
    { name: "G7", type: "V DOMINANT", notes: ["G", "B", "D", "F"] },
    { name: "Cmaj7", type: "I MAJOR", notes: ["C", "E", "G", "B"] }
  ], []);

  const pianoKeys = [
    { name: "C", isBlack: false }, { name: "C#", isBlack: true },
    { name: "D", isBlack: false }, { name: "D#", isBlack: true },
    { name: "E", isBlack: false }, { name: "F", isBlack: false },
    { name: "F#", isBlack: true }, { name: "G", isBlack: false },
    { name: "G#", isBlack: true }, { name: "A", isBlack: false },
    { name: "A#", isBlack: true }, { name: "B", isBlack: false },
    { name: "C", isBlack: false, nextOctave: true }
  ].map(k => ({
    note: `${k.name}${k.nextOctave ? octave + 1 : octave}`,
    isBlack: k.isBlack,
    label: k.name
  }));

  const toggleNote = (note) => {
    if (!isLoaded) return;
    Tone.start();
    setActiveNotes((prev) => {
      const next = new Set(prev);
      if (next.has(note)) {
        sampler.triggerRelease(note);
        next.delete(note);
      } else {
        sampler.triggerAttack(note);
        next.add(note);
      }
      return next;
    });
  };

  useEffect(() => {
    const goalLetters = lessons[currentGoal].notes;
    const activeLetters = [...activeNotes].map(n => n.replace(/[0-9]/g, ''));
    const isCorrect = goalLetters.every(letter => activeLetters.includes(letter)) && 
                      activeLetters.length === goalLetters.length;

    if (isCorrect) {
      setTimeout(() => {
        sampler.releaseAll(); 
        setCurrentGoal((prev) => (prev + 1) % lessons.length);
        setActiveNotes(new Set());
      }, 800);
    }
  }, [activeNotes, currentGoal, lessons, sampler]);

  if (!isLoaded) {
    return (
      <div style={{ 
        display: 'flex', alignItems: 'center', justifyContent: 'center', 
        minHeight: '100vh', backgroundColor: '#000', color: '#fbbf24',
        fontFamily: "'Inter', sans-serif", fontWeight: 900, fontSize: '1.2rem', textTransform: 'uppercase'
      }}>
        Tuning Piano...
      </div>
    );
  }

  const controlButtonStyle = {
    background: 'none',
    border: '2px solid #fbbf24',
    color: '#fbbf24',
    padding: '12px 24px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1.2rem',
    fontWeight: 900,
    fontFamily: "'Inter', sans-serif",
    minWidth: '60px',
    transition: 'all 0.1s',
    textTransform: 'uppercase'
  };

  return (
    <div style={{ 
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', backgroundColor: '#050505', color: '#fff', 
      fontFamily: "'Inter', sans-serif", touchAction: 'none', overflow: 'hidden'
    }}>
      
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ 
          fontSize: '4.5rem', margin: '0', fontWeight: 900, lineHeight: '0.9',
          letterSpacing: '-3px', textTransform: 'uppercase', color: '#fbbf24' 
        }}>
          JAZZ<br/>PIANO
        </h1>
        <div style={{ 
          marginTop: '20px', padding: '15px 30px', border: '4px solid #fff', 
          display: 'inline-block', backgroundColor: 'rgba(255,255,255,0.02)'
        }}>
          <span style={{ fontSize: '0.7rem', letterSpacing: '3px', fontWeight: 700, opacity: 0.6 }}>{lessons[currentGoal].type}</span><br/>
          <strong style={{ fontSize: '2.5rem', fontWeight: 900 }}>
            {lessons[currentGoal].name}
          </strong>
        </div>
      </div>

      <div style={{ display: 'flex', position: 'relative', height: '240px', marginBottom: '50px', alignItems: 'flex-start' }}>
        {pianoKeys.map((keyObj) => {
          const isPressed = activeNotes.has(keyObj.note);
          return (
            <button
              key={keyObj.note}
              onPointerDown={(e) => { e.preventDefault(); toggleNote(keyObj.note); }}
              style={{
                width: keyObj.isBlack ? '40px' : '62px',
                height: keyObj.isBlack ? '145px' : '230px',
                zIndex: keyObj.isBlack ? 2 : 1,
                marginLeft: keyObj.isBlack ? '-20px' : '0',
                marginRight: keyObj.isBlack ? '-20px' : '0',
                borderRadius: '0 0 6px 6px',
                border: '1px solid rgba(0,0,0,0.3)',
                cursor: 'pointer',
                transition: 'all 0.08s ease-in-out',
                display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                paddingBottom: '20px', fontSize: '11px', fontWeight: 900,
                position: 'relative',
                top: 0,
                
                // Realistic Shaded Yellow Glow
                background: isPressed 
                  ? 'linear-gradient(to bottom, #fffbeb, #fbbf24, #d97706)' 
                  : keyObj.isBlack 
                    ? 'linear-gradient(to bottom, #334, #111)' 
                    : 'linear-gradient(to bottom, #fff, #f1f5f9)',
                color: isPressed ? '#000' : keyObj.isBlack ? '#64748b' : '#94a3b8',
                
                boxShadow: isPressed 
                  ? '0 0 50px rgba(251, 191, 36, 0.8)' 
                  : '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                
                transform: isPressed ? 'translateY(6px)' : 'none',
                userSelect: 'none',
                WebkitUserSelect: 'none'
              }}
            >
              {keyObj.label}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        <button style={controlButtonStyle} onClick={() => { sampler.releaseAll(); setActiveNotes(new Set()); setOctave(v => Math.max(1, v - 1)); }}>–</button>
        <button 
          style={{ ...controlButtonStyle, flex: 1, fontSize: '0.8rem', letterSpacing: '2px', padding: '12px 40px' }}
          onClick={() => { sampler.releaseAll(); setActiveNotes(new Set()); }}
        >
          RESET SUSTAIN
        </button>
        <button style={controlButtonStyle} onClick={() => { sampler.releaseAll(); setActiveNotes(new Set()); setOctave(v => Math.min(6, v + 1)); }}>+</button>
      </div>

      <p style={{ marginTop: '30px', fontWeight: 900, opacity: 0.3, fontSize: '0.7rem', letterSpacing: '4px' }}>
        OCTAVE {octave} // GRAND PIANO
      </p>
    </div>
  );
}

export default App;