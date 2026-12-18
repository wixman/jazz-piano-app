import React, { useState, useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { usePianoAudio } from '../hooks/usePianoAudio';
import { FORMULAS, buildScale } from '../logic/theoryEngine';
import { computeStars } from '../utils/helpers';
import ReviewToggle from './ReviewToggle';

const ProgressionGame = ({ level, onWin, onBack, onRestart, inReview, onToggleReview }) => {
  const { sampler, isLoaded } = usePianoAudio();
  const [startTime] = useState(Date.now()); // TIMER FIX: Track when level started
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [activeSlot, setActiveSlot] = useState(0); 
  const [builtProgression, setBuiltProgression] = useState([null, null, null]);
  const [playbackIdx, setPlaybackIdx] = useState(null); 
  const [feedback, setFeedback] = useState(null);
  const [options, setOptions] = useState([]); // NEW: State for Multiple Choice
  const mistakes = useRef(0);

  const currentChallenge = level.chords[currentIdx];
  const allRoots = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  
  const qualities = [
    { id: "maj7", label: "MAJ 7", formula: "MAJ_7" },
    { id: "min7", label: "MIN 7", formula: "MIN_7" },
    { id: "dom7", label: "DOM 7", formula: "DOM_7" },
    { id: "m7b5", label: "m7b5", formula: "MIN_7B5" }
  ];

  // MULTIPLE CHOICE GENERATOR
  useEffect(() => {
    if (!currentChallenge || activeSlot > 2) return;
    
    const correctChord = currentChallenge.sequence[activeSlot];
    const newOptions = [correctChord];
    
    // Generate 3 tricky wrong answers
    while (newOptions.length < 4) {
      // 50/50 chance: either keep the root and change quality, or change root and keep quality
      const keepRoot = Math.random() > 0.5;
      const r = keepRoot ? correctChord.root : allRoots[Math.floor(Math.random() * allRoots.length)];
      const q = keepRoot 
        ? qualities[Math.floor(Math.random() * qualities.length)].id 
        : correctChord.quality;

      // Ensure it's not a duplicate option
      if (!newOptions.some(o => o.root === r && o.quality === q)) {
        newOptions.push({ root: r, quality: q });
      }
    }
    
    // Shuffle the options array so the correct answer isn't always first
    setOptions(newOptions.sort(() => Math.random() - 0.5));
  }, [activeSlot, currentIdx, currentChallenge]);

  const playChordAudio = async (root, formulaKey) => {
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }
    if (!isLoaded || !sampler || !formulaKey) return;

    const notes = buildScale(root, FORMULAS[formulaKey]);
    const octave = ["G", "Ab", "A", "Bb", "B"].includes(root) ? '2' : '3';
    const voicedNotes = notes.map(n => `${n}${octave}`);

    sampler.triggerAttackRelease(voicedNotes, "2n");
  };

  const handleSelectChord = (chord) => {
    const newProg = [...builtProgression];
    newProg[activeSlot] = chord;
    setBuiltProgression(newProg);

    // Audio feedback
    const qData = qualities.find(q => q.id === chord.quality);
    playChordAudio(chord.root, qData?.formula);
    
    // Auto-advance slot
    if (activeSlot < 2) {
      setTimeout(() => setActiveSlot(activeSlot + 1), 250);
    }
  };

  const handleSubmit = async () => {
    if (builtProgression.some(c => !c)) return;

    const correctAnswers = currentChallenge.sequence;
    const isCorrect = builtProgression.every((chord, i) => 
      chord.root === correctAnswers[i].root && 
      chord.quality === correctAnswers[i].quality
    );

    // Playback sequence
    for (let i = 0; i < 3; i++) {
      setPlaybackIdx(i);
      const qData = qualities.find(q => q.id === builtProgression[i].quality);
      playChordAudio(builtProgression[i].root, qData?.formula);
      await new Promise(r => setTimeout(r, 800)); // slightly faster playback
    }
    setPlaybackIdx(null);

    if (isCorrect) {
      setFeedback('correct');
      setTimeout(() => {
        setFeedback(null);
        if (currentIdx < level.chords.length - 1) {
          setCurrentIdx(prev => prev + 1);
          setBuiltProgression([null, null, null]);
          setActiveSlot(0);
        } else {
          // TIMER FIX: Calculate actual seconds elapsed
          const finalTime = (Date.now() - startTime) / 1000;
          onWin(level.id, finalTime, computeStars(finalTime, mistakes.current, level.chords.length, 15));
        }
      }, 1000);
    } else {
      setFeedback('wrong');
      mistakes.current++;
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  return (
    <div style={{ 
      padding: '20px', color: 'white', textAlign: 'center', minHeight: '100vh',
      backgroundColor: feedback === 'correct' ? '#064e3b' : feedback === 'wrong' ? '#450a0a' : 'transparent',
      transition: 'background-color 0.5s'
    }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button onClick={onBack} style={{ color: '#38bdf8', fontWeight: 900, background: 'none', border: 'none', cursor: 'pointer' }}>BACK</button>
          <button onClick={onRestart} title="Restart drill" style={{ color: '#38bdf8', fontWeight: 900, fontSize: '18px', lineHeight: 1, background: 'none', border: 'none', cursor: 'pointer' }}>↻</button>
        </div>
        <ReviewToggle checked={inReview} onToggle={onToggleReview} />
      </header>
      {/* PROGRESS BAR */}
      <div style={{ width: '100%', height: '4px', backgroundColor: '#222', borderRadius: '2px', marginBottom: '16px' }}>
        <div style={{ height: '100%', backgroundColor: '#38bdf8', borderRadius: '2px', width: `${(currentIdx / level.chords.length) * 100}%`, transition: 'width 0.3s' }} />
      </div>
      <h2 style={{ fontSize: '14px', color: '#38bdf8', fontWeight: 900, marginTop: 0, marginBottom: '20px' }}>{currentChallenge.name}</h2>

      {/* Selectable Slots */}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '40px' }}>
        {builtProgression.map((chord, i) => (
          <div 
            key={i} 
            onClick={() => setActiveSlot(i)}
            style={{ 
              width: '95px', height: '120px', 
              borderRadius: '16px', display: 'flex', flexDirection: 'column', 
              alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              border: playbackIdx === i ? '4px solid #fff' : activeSlot === i ? '2px solid #38bdf8' : '2px solid #333',
              backgroundColor: playbackIdx === i ? '#38bdf8' : activeSlot === i ? '#1e293b' : '#111',
              transform: playbackIdx === i ? 'scale(1.05)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            {chord ? (
              <>
                <span style={{ fontSize: '28px', fontWeight: 900, color: playbackIdx === i ? '#000' : '#fff' }}>{chord.root}</span>
                <span style={{ fontSize: '12px', fontWeight: 900, color: playbackIdx === i ? '#000' : '#38bdf8' }}>
                  {qualities.find(q => q.id === chord.quality)?.label}
                </span>
              </>
            ) : (
              <span style={{ color: '#444', fontSize: '10px', fontWeight: 900 }}>
                {activeSlot === i ? "CHOOSING..." : "EMPTY"}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Multiple Choice Inputs */}
      <div style={{ opacity: playbackIdx !== null ? 0.3 : 1, pointerEvents: playbackIdx !== null ? 'none' : 'auto' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '30px' }}>
          {options.map((opt, idx) => {
            const qData = qualities.find(q => q.id === opt.quality);
            const isSelected = builtProgression[activeSlot]?.root === opt.root && builtProgression[activeSlot]?.quality === opt.quality;
            
            return (
              <button 
                key={idx} 
                onClick={() => handleSelectChord(opt)} 
                style={{ 
                  padding: '25px 10px', borderRadius: '16px', border: 'none', 
                  backgroundColor: isSelected ? '#38bdf8' : '#1a1a1a', 
                  color: isSelected ? '#000' : '#fff', 
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                  cursor: 'pointer', transition: 'all 0.1s'
                }}
              >
                <span style={{ fontSize: '24px', fontWeight: 900 }}>{opt.root}</span>
                <span style={{ fontSize: '12px', fontWeight: 900, color: isSelected ? '#000' : '#38bdf8' }}>{qData?.label}</span>
              </button>
            );
          })}
        </div>

        <button 
          onClick={handleSubmit}
          disabled={!isLoaded || builtProgression.some(c => !c) || feedback}
          style={{ 
            width: '100%', padding: '20px', borderRadius: '20px', 
            backgroundColor: builtProgression.every(c => c) ? '#38bdf8' : '#222', 
            color: '#000', fontWeight: 900, border: 'none', fontSize: '18px',
            boxShadow: builtProgression.every(c => c) ? '0 6px 0 #1d4ed8' : 'none',
            cursor: builtProgression.every(c => c) ? 'pointer' : 'default'
          }}
        >
          {!isLoaded ? "LOADING PIANO..." : feedback === 'wrong' ? 'TRY AGAIN' : 'SUBMIT PROGRESSION'}
        </button>
      </div>
    </div>
  );
};

export default ProgressionGame;