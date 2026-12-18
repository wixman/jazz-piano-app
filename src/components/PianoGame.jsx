import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as Tone from 'tone';
import { usePianoAudio } from '../hooks/usePianoAudio';
import { computeStars } from '../utils/helpers';
import ReviewToggle from './ReviewToggle';

export default function PianoGame({ level, onBack, onWin, onRestart, bestRecord, settings, openSettings, inReview, onToggleReview }) {
  const lessons = level?.chords || [];
  const [activeNotes, setActiveNotes] = useState(new Set());
  const [currentGoal, setCurrentGoal] = useState(0);
  const [sequenceIndex, setSequenceIndex] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [wrongNote, setWrongNote] = useState(null);
  const [time, setTime] = useState(0);
  const [levelComplete, setLevelComplete] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // NEW: State to hold our randomized visual buffer
  const [randomOffset, setRandomOffset] = useState(4);
  const mistakes = useRef(0);

  const { sampler, isLoaded } = usePianoAudio();
  const coolBlue = "#38bdf8";

  const isStaticBoard = level?.isRandomBlitz || level?.isIntervalBlitz;

  // Voice-leading drills (2-5-1s) keep the same board for all 3 chords of a
  // group, so you can SEE the notes move. It only re-anchors between keys.
  const groupSize = level?.groupSize || (level?.voiceLeading ? 3 : 1);
  const groupStart = Math.floor(currentGoal / groupSize) * groupSize;

  // NEW: Generate a fresh random offset every time the board re-anchors.
  // Voice-leading drills use a tight 1-2 key buffer to keep the board minimal;
  // other drills keep the wider 2-5 key anti-memorization shift.
  useEffect(() => {
    setRandomOffset(level?.voiceLeading ? Math.floor(Math.random() * 2) + 1 : Math.floor(Math.random() * 4) + 2);
  }, [groupStart, level?.id]);

  useEffect(() => {
    if (!isLoaded || levelComplete || isAutoPlaying) return;
    const timer = setInterval(() => setTime(t => Math.round((t + 0.1) * 10) / 10), 100);
    return () => clearInterval(timer);
  }, [isLoaded, levelComplete, isAutoPlaying]);

  const normalize = (n) => n.replace("Bb", "A#").replace("Eb", "D#").replace("Ab", "G#").replace("Db", "C#").replace("Gb", "F#").replace("Cb", "B").replace("E#", "F").replace("B#", "C").replace("Fb", "E");

  const handleFailure = (mistakeNote = null) => {
    sampler.releaseAll();
    if (mistakeNote) { setWrongNote(mistakeNote); setTime(t => t + 3); mistakes.current++; }
    setTimeout(() => { setWrongNote(null); setActiveNotes(new Set()); if (level.isSequential) setSequenceIndex(0); }, 400);
  };

  const runShowMe = () => {
    if (isAutoPlaying || isSuccess) return;
    setIsAutoPlaying(true);
    setTime(t => t + 10);
    
    const currentChord = lessons[currentGoal];
    const notesArr = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const startNote = currentChord.startNote || "C3";
    const startLetter = normalize(startNote.replace(/\d+/, ''));
    const startOctave = parseInt(startNote.match(/\d+/)[0]);
    const startIdx = notesArr.indexOf(startLetter);

    if (level.isSequential) {
      const upNotes = currentChord.notes;
      const downNotes = currentChord.descendingNotes || [];
      const fullSequence = [...upNotes, ...downNotes];
      fullSequence.forEach((noteName, i) => {
        setTimeout(() => {
          const targetLetter = normalize(noteName);
          const targetIdx = notesArr.indexOf(targetLetter);
          let curOct = startOctave;
          if (targetIdx < startIdx || (i === upNotes.length - 1 && i > 0)) curOct++;
          if (i >= upNotes.length && targetIdx >= startIdx) curOct = startOctave;
          const fullNote = `${targetLetter}${curOct}`;
          
          sampler.triggerAttackRelease(fullNote, "4n");
          setActiveNotes(new Set([fullNote])); 
          setSequenceIndex(i);

          if (i === fullSequence.length - 1) {
            setTimeout(() => { 
                setActiveNotes(new Set()); 
                setIsAutoPlaying(false); 
                setSequenceIndex(0); 
            }, 800);
          }
        }, i * 450); 
      });
    } else {
      const chordNotes = currentChord.notes.map((noteName) => {
        const targetLetter = normalize(noteName);
        if (level.anyOrder) return `${targetLetter}3`; // single-octave anyOrder board
        const targetIdx = notesArr.indexOf(targetLetter);
        const curOct = targetIdx < startIdx ? startOctave + 1 : startOctave;
        return `${targetLetter}${curOct}`;
      });

      chordNotes.forEach((note, i) => {
        setTimeout(() => {
          sampler.triggerAttackRelease(note, "8n");
          setActiveNotes(prev => new Set([...prev, note]));
        }, i * 350);
      });

      const arpeggioEndTime = chordNotes.length * 350;

      setTimeout(() => {
        setActiveNotes(new Set());
      }, arpeggioEndTime + 100);

      setTimeout(() => {
        sampler.triggerAttack(chordNotes);
        setActiveNotes(new Set(chordNotes));

        setTimeout(() => { 
          sampler.releaseAll(); 
          setActiveNotes(new Set()); 
          setTimeout(() => { setIsAutoPlaying(false); }, 200);
        }, 2500); 
      }, arpeggioEndTime + 250);
    }
  };

  const advance = () => {
    if (currentGoal >= lessons.length - 1) setLevelComplete(true);
    else { setCurrentGoal(prev => prev + 1); setSequenceIndex(0); setActiveNotes(new Set()); }
  };

  const toggleNote = (note) => {
    if (!isLoaded || isSuccess || levelComplete || wrongNote || isAutoPlaying) return;
    Tone.start();
    const inputLetter = normalize(note.replace(/[0-9]/g, ''));
    const currentChord = lessons[currentGoal];
    
    if (level.isSequential) {
      const isDescending = level.isMelodicMinor && sequenceIndex >= currentChord.notes.length;
      let goalLetter = isDescending 
        ? normalize(currentChord.descendingNotes[sequenceIndex - currentChord.notes.length])
        : normalize(currentChord.notes[sequenceIndex]);

      if (inputLetter === goalLetter) {
        sampler.triggerAttackRelease(note, "8n");
        setActiveNotes(new Set([note])); 
        const total = level.isMelodicMinor ? currentChord.notes.length + currentChord.descendingNotes.length : currentChord.notes.length;
        if (sequenceIndex === total - 1) { setIsSuccess(true); setTimeout(() => { setIsSuccess(false); advance(); }, 300); }
        else setSequenceIndex(i => i + 1);
      } else handleFailure(note);
    } else {
      const goalLetters = currentChord.notes.map(n => normalize(n));
      if (!activeNotes.has(note) && !goalLetters.includes(inputLetter)) handleFailure(note);
      else {
        setActiveNotes(prev => {
          const next = new Set(prev);
          if (next.has(note)) { sampler.triggerRelease(note); next.delete(note); }
          else { sampler.triggerAttack(note); next.add(note); }
          return next;
        });
      }
    }
  };

  // "C#4" -> absolute semitone index, for sorting played notes bottom-to-top
  const noteToAbs = (n) => {
    const notesArr = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    return parseInt(n.match(/\d+/)[0], 10) * 12 + notesArr.indexOf(n.replace(/\d+/, ''));
  };

  useEffect(() => {
    if (!level || !lessons.length || level.isSequential || levelComplete || isAutoPlaying) return;

    const goalLetters = lessons[currentGoal].notes.map(n => normalize(n));
    const activeLetters = [...activeNotes].map(n => normalize(n.replace(/[0-9]/g, '')));

    if (goalLetters.every(l => activeLetters.includes(l)) && activeLetters.length === goalLetters.length) {
      // All the right notes are down — now the SHAPE must match too.
      // Played notes sorted low-to-high must follow the voicing order,
      // so inversions/voicings only pass in the correct arrangement.
      const sortedActive = [...activeNotes].sort((a, b) => noteToAbs(a) - noteToAbs(b));
      // anyOrder drills (e.g. guide tones) accept the notes in any arrangement.
      const inOrder = level.anyOrder || goalLetters.length < 2 ||
        sortedActive.every((n, i) => normalize(n.replace(/[0-9]/g, '')) === goalLetters[i]);

      if (inOrder) {
        setIsSuccess(true);
        // Voicing drills: ring the FULL chord (root in the bass under the
        // voicing you just built) so rootless voicings are heard in context.
        if (lessons[currentGoal].bass) {
          const bass = `${normalize(lessons[currentGoal].bass)}2`;
          sampler.releaseAll();
          // Roll the chord bottom-to-top (~55ms apart) so the harmony rings out
          // clearly, then let all notes sustain together.
          const rolled = [bass, ...sortedActive];
          rolled.forEach((n, i) => sampler.triggerAttackRelease(n, "1n", Tone.now() + i * 0.055));
          setTimeout(() => { setIsSuccess(false); advance(); }, 1300);
        } else {
          setTimeout(() => { setIsSuccess(false); advance(); }, 250);
        }
      } else {
        // Right notes, wrong stacking — flash the top note red
        handleFailure(sortedActive[sortedActive.length - 1]);
      }
    }
  }, [activeNotes, isAutoPlaying]);

  const pianoKeys = useMemo(() => {
    const notesArr = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

    if (!lessons.length) return [];
    if (isStaticBoard) return notesArr.map(n => ({ note: `${n}3`, label: n, isBlack: n.includes("#"), ghost: false }));

    // anyOrder drills (guide tones): order doesn't matter, so any octave of each
    // pitch class counts — a single fixed octave (C3..C4) keeps keys big.
    if (level.anyOrder) {
      const res = [];
      let oct = 3;
      for (let i = 0; i <= 12; i++) {
        const index = i % 12;
        if (index === 0 && i !== 0) oct++;
        res.push({ note: `${notesArr[index]}${oct}`, label: notesArr[index], isBlack: notesArr[index].includes("#"), ghost: false });
      }
      return res;
    }

    // Anchor on the group's first chord (= the whole 2-5-1 for voice-leading drills)
    const startNote = lessons[groupStart].startNote || "C3";
    const targetStartLetter = normalize(startNote.replace(/\d+/, ''));
    const targetStartOctave = parseInt(startNote.match(/\d+/)[0]);

    // Pre-compute each group chord's bottom pitch class and compact span
    const groupChords = lessons.slice(groupStart, groupStart + groupSize)
      .map(chord => {
        const pcs = (chord.notes || []).map(n => notesArr.indexOf(normalize(n)));
        if (pcs.length === 0 || pcs.some(p => p < 0)) return null;
        let span = 0;
        for (let i = 1; i < pcs.length; i++) span += ((pcs[i] - pcs[i - 1] + 12) % 12) || 12;
        return { bottom: pcs[0], span };
      })
      .filter(Boolean);

    // NEW: We inject the unpredictable random offset here!
    const shiftDown = randomOffset;
    let startIndex;
    let minKeys;

    if (level.voiceLeading && groupChords.length) {
      // MINIMAL BOARD: anchor just below whichever chord bottom keeps the
      // whole 2-5-1 tightest, so voicing drills stay close to one octave.
      let bestAnchor = groupChords[0].bottom;
      let need = Infinity;
      groupChords.forEach(cand => {
        const maxTop = Math.max(...groupChords.map(c => ((c.bottom - cand.bottom + 12) % 12) + c.span));
        if (maxTop < need) { need = maxTop; bestAnchor = cand.bottom; }
      });
      startIndex = bestAnchor - shiftDown;
      minKeys = Math.max(13, need + shiftDown + 2); // floor: one octave
    } else {
      startIndex = notesArr.indexOf(targetStartLetter) - shiftDown;
      minKeys = 18;
    }

    let drawStartOctave = targetStartOctave;

    if (startIndex < 0) {
        startIndex += 12;
        drawStartOctave -= 1;
    }

    // Safety net: every chord must still STACK bottom-to-top above the anchor —
    // otherwise wide voicings can't be entered in the correct order.
    let numKeys = minKeys;
    groupChords.forEach(c => {
      if (c.span === 0) return;
      const top = ((c.bottom - startIndex + 12) % 12) + c.span;
      numKeys = Math.max(numKeys, top + 2);
    });

    let result = [];
    let curOct = drawStartOctave;

    if (notesArr[startIndex].includes("#")) {
        result.push({ note: `ghost-L`, label: "", isBlack: false, ghost: true });
    }

    for (let i = 0; i < numKeys; i++) {
      let index = (startIndex + i) % 12;
      if (index === 0 && i !== 0) curOct++;
      result.push({ note: `${notesArr[index]}${curOct}`, label: notesArr[index], isBlack: notesArr[index].includes("#"), ghost: false });
    }

    const endIdx = (startIndex + numKeys - 1) % 12;
    if (notesArr[endIdx].includes("#")) {
      result.push({ note: `ghost-R`, label: "", isBlack: false, ghost: true });
    }

    return result;
  }, [groupStart, level, lessons, isStaticBoard, randomOffset]);

  // All hooks are above this line — safe to bail out now (Rules of Hooks)
  if (!level || lessons.length === 0) return null;

  // PROPORTIONAL ASPECT RATIO LOGIC
  let whiteKeyEquivalents = 0;
  pianoKeys.forEach(k => {
    if (k.ghost) whiteKeyEquivalents += 0.5;
    else if (!k.isBlack) whiteKeyEquivalents += 1;
  });
  
  const calculatedWhiteWidth = Math.min(Math.floor(390 / whiteKeyEquivalents), 51);
  const whiteWidth = isStaticBoard ? 58 : calculatedWhiteWidth;
  const blackWidth = whiteWidth * 0.65;
  const whiteHeight = whiteWidth * 5.5;
  const blackHeight = whiteHeight * 0.57;

  if (levelComplete) {
    const isNewRecord = !bestRecord || time < bestRecord;
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, height: '100%', width: '100%', backgroundColor: '#0d0d0d', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', zIndex: 1000, overflow: 'hidden' }}>
        {isNewRecord && (
          <div style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1001 }}>
            <div className="firework-particle" style={{ left: '20%', animationDelay: '0s' }} />
            <div className="firework-particle" style={{ left: '50%', animationDelay: '0.3s' }} />
            <div className="firework-particle" style={{ left: '80%', animationDelay: '0.6s' }} />
          </div>
        )}
        <span style={{fontSize:'80px', position: 'relative', zIndex: 1002}}>{isNewRecord ? '🏆' : '👑'}</span>
        <h1 style={{fontSize:'32px', color:'#fff', fontWeight:900, margin: '20px 0', position: 'relative', zIndex: 1002}}>{isNewRecord ? "NEW RECORD SET!" : "LEVEL COMPLETE"}</h1>
        <h2 style={{fontSize:'74px', color: isNewRecord ? '#fbbf24' : '#fff', fontWeight:900, margin: '0', position: 'relative', zIndex: 1002}}>{time.toFixed(1)}s</h2>
        {bestRecord && <div style={{ color: isNewRecord ? '#58cc02' : '#666', fontWeight: 900, fontSize: '16px', marginTop: '10px', position: 'relative', zIndex: 1002 }}>{isNewRecord ? `BEAT RECORD BY ${(bestRecord - time).toFixed(1)}s!` : `YOUR BEST: ${bestRecord.toFixed(1)}s`}</div>}
        <button onClick={() => onWin(level.id, time, computeStars(time, mistakes.current, lessons.length, 3))} style={{ position: 'relative', zIndex: 1002, marginTop: '40px', border: 'none', padding: '18px 50px', fontWeight: 900, textTransform: 'uppercase', borderRadius: '12px', cursor: 'pointer', fontSize: '18px', backgroundColor: isNewRecord ? '#fbbf24' : '#fff', color: '#000', boxShadow: '0 6px 0 rgba(0,0,0,0.2)' }}>CONTINUE</button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', backgroundColor: '#0d0d0d', padding: '20px 0' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', width: '100%', padding: '10px 20px', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button onClick={onBack} style={{ background: 'none', border: '2.5px solid '+coolBlue, color: coolBlue, padding: '6px 15px', borderRadius: '4px', fontWeight: 900, fontSize: '10px', textTransform: 'uppercase' }}>QUIT</button>
          <button onClick={onRestart} title="Restart drill" style={{ background: 'none', border: '2.5px solid '+coolBlue, color: coolBlue, padding: '4px 10px', borderRadius: '4px', fontWeight: 900, fontSize: '14px', lineHeight: 1, cursor: 'pointer' }}>↻</button>
        </div>
        <div style={{ justifySelf: 'center', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <ReviewToggle checked={inReview} onToggle={onToggleReview} />
          {!isStaticBoard && <button onClick={runShowMe} disabled={isAutoPlaying} style={{ background: isAutoPlaying ? '#333' : '#fff', color: '#000', border: 'none', padding: '6px 14px', borderRadius: '4px', fontWeight: 900, fontSize: '11px', letterSpacing: '1px' }}>{isAutoPlaying ? "WATCHING..." : "SHOW ME"}</button>}
        </div>
        <div style={{ justifySelf: 'end', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ color: wrongNote ? '#ef4444' : coolBlue, fontWeight: 900, fontSize: '26px', fontVariantNumeric: 'tabular-nums' }}>{time.toFixed(1)}</div>
          <button onClick={openSettings} style={{ background: 'none', border: 'none', color: '#666', fontSize: '24px', padding: 0, cursor: 'pointer' }}>⚙️</button>
        </div>
      </div>

      {/* PROGRESS BAR */}
      <div style={{ width: 'calc(100% - 40px)', height: '4px', backgroundColor: '#222', borderRadius: '2px', margin: '4px 20px 0' }}>
        <div style={{ height: '100%', backgroundColor: coolBlue, borderRadius: '2px', width: `${(currentGoal / lessons.length) * 100}%`, transition: 'width 0.3s' }} />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px', width: '100%', padding: '0 20px' }}>
          <span style={{ fontSize: '12px', color: coolBlue, letterSpacing: '4px', fontWeight: 900, textTransform: 'uppercase' }}>
            {level.isMelodicMinor ? (sequenceIndex < lessons[currentGoal].notes.length ? "ASCENDING (1 2 b3 4 5 6 7)" : "DESCENDING (1 b7 b6 5 4 b3 2 1)") : (lessons[currentGoal]?.hint || level.formula || level.label)}
          </span>
          <h2 style={{ fontSize: '50px', color: '#fff', fontWeight: 900, margin: '5px 0 0', lineHeight: 0.85, letterSpacing: '-2px', whiteSpace: 'pre-line' }}>{lessons[currentGoal]?.name}</h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'nowrap', transform: 'scale(1)', alignItems: 'flex-start', width: '100%', justifyContent: 'center', pointerEvents: isAutoPlaying ? 'none' : 'auto' }}>
          {pianoKeys.map((key) => {
            const isPressed = activeNotes.has(key.note);
            const isWrong = wrongNote === key.note;
            let bg, shadow, glow = 'none';

            if (key.ghost) { bg = '#bbb'; shadow = 'none'; } 
            else if (key.isBlack) { bg = 'linear-gradient(to bottom, #444 0%, #222 10%, #000 100%)'; shadow = isPressed || isWrong ? 'inset 0 2px 4px rgba(255,255,255,0.2)' : '0 4px 4px rgba(0,0,0,0.8)'; } 
            else { bg = 'linear-gradient(to bottom, #fff 0%, #f9f9f9 85%, #bbb 100%)'; shadow = isPressed || isWrong ? 'inset 0 4px 8px rgba(0,0,0,0.3)' : '0 8px 12px rgba(0,0,0,0.5)'; }

            if (isSuccess && isPressed) { bg = 'radial-gradient(circle, #fff 0%, #38bdf8 100%)'; glow = '0 0 40px #38bdf8'; }
            else if (isWrong) { bg = 'radial-gradient(circle at center, #ef4444 0%, #7f1d1d 100%)'; glow = '0 0 30px #ef4444'; }
            else if (isPressed) { bg = 'radial-gradient(circle at center, #fffbeb 0%, #fbbf24 40%, #d97706 100%)'; glow = '0 0 30px rgba(251, 191, 36, 0.9)'; }

            const finalWidth = key.isBlack ? blackWidth : key.ghost ? (whiteWidth / 2) : whiteWidth;
            
            return (
              <button 
                key={key.note} 
                onPointerDown={(e) => { e.preventDefault(); if(!key.ghost) toggleNote(key.note); }} 
                style={{ 
                  width: `${finalWidth}px`, 
                  height: key.isBlack ? `${blackHeight}px` : `${whiteHeight}px`, 
                  zIndex: key.isBlack ? 2 : 1, 
                  marginLeft: key.isBlack ? `-${blackWidth/2}px` : '0', marginRight: key.isBlack ? `-${blackWidth/2}px` : '0', 
                  borderRadius: '0 0 6px 6px', border: key.ghost ? '1px solid rgba(0,0,0,0.1)' : '1px solid rgba(0,0,0,0.5)', 
                  background: bg, boxShadow: shadow, filter: glow !== 'none' ? `drop-shadow(${glow})` : 'none', 
                  transform: isPressed || isWrong ? 'translateY(8px)' : 'none', transition: 'all 0.05s ease-out', 
                  outline: 'none', opacity: key.ghost ? 0.4 : 1, position: 'relative', flexShrink: 0
                }}
              >
                   {!key.isBlack && !key.ghost && settings.showKeyLabels && ( 
                     <span style={{ position: 'absolute', bottom: '15px', left: '50%', transform: 'translateX(-50%)', color: isPressed ? '#000' : '#999', fontSize: '10px', fontWeight: 900 }}>{key.label}</span> 
                   )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}