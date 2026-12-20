import React, { useState, useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { usePianoAudio } from '../hooks/usePianoAudio';
import { generateLickChallenge } from '../logic/theoryEngine';
import { computeStars } from '../utils/helpers';
import ReviewToggle from './ReviewToggle';

const CHROMATIC = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const WHITE = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_AFTER = { 0: 'C#', 1: 'D#', 3: 'F#', 4: 'G#', 5: 'A#' };
const coolBlue = '#38bdf8';
const pcOf = (n) => CHROMATIC.indexOf(n.replace(/\d+/, ''));

export default function CallResponseGame({ level, onBack, onWin, onRestart, bestRecord, inReview, onToggleReview }) {
  const { sampler, isLoaded } = usePianoAudio();
  const transpose = level.lickMode === 'TRANSPOSE';

  const [rounds] = useState(() => generateLickChallenge(level.lickMode));
  const [idx, setIdx] = useState(0);
  const [step, setStep] = useState(0);        // how many notes of the response matched so far
  const [time, setTime] = useState(0);
  const [complete, setComplete] = useState(false);
  const [started, setStarted] = useState(false);
  const [feedback, setFeedback] = useState(null); // 'good' | 'wrong'
  const [flashKey, setFlashKey] = useState(null);
  const [callingIdx, setCallingIdx] = useState(-1);
  const mistakes = useRef(0);
  const timeouts = useRef([]);

  const round = rounds[idx];
  const totalNotes = round.targetNotes.length;

  useEffect(() => () => timeouts.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (complete || !started) return;
    const t = setInterval(() => setTime(v => Math.round((v + 0.1) * 10) / 10), 100);
    return () => clearInterval(t);
  }, [complete, started]);

  const clearScheduled = () => { timeouts.current.forEach(clearTimeout); timeouts.current = []; };

  const playCall = async (r = round) => {
    if (!isLoaded) return;
    await Tone.start();
    clearScheduled();
    setStep(0);
    r.callNotes.forEach((n, i) => {
      timeouts.current.push(setTimeout(() => {
        sampler.triggerAttackRelease(n, '8n');
        setCallingIdx(i);
        setFlashKey(n);
        setTimeout(() => setFlashKey(null), 200);
        if (i === r.callNotes.length - 1) setTimeout(() => setCallingIdx(-1), 250);
      }, i * 300));
    });
  };

  const begin = async () => { setStarted(true); await playCall(rounds[0]); };

  const nextRound = () => {
    if (idx === rounds.length - 1) { setComplete(true); return; }
    const ni = idx + 1;
    setIdx(ni);
    setStep(0);
    setFeedback(null);
    timeouts.current.push(setTimeout(() => playCall(rounds[ni]), 500));
  };

  const tap = async (note) => {
    if (complete || callingIdx >= 0) return;
    await Tone.start();
    sampler.triggerAttackRelease(note, '8n');
    setFlashKey(note); setTimeout(() => setFlashKey(null), 150);

    if (pcOf(note) === pcOf(round.targetNotes[step])) {
      const nextStep = step + 1;
      setStep(nextStep);
      if (nextStep === totalNotes) {
        setFeedback('good');
        setTimeout(nextRound, 550);
      }
    } else {
      mistakes.current++;
      setFeedback('wrong');
      setTime(t => t + 3);
      setStep(0); // replay the whole lick from the top
      setTimeout(() => setFeedback(null), 450);
    }
  };

  // Fixed 2-octave board C3..B4 (covers every transposed lick note)
  const whiteKeys = [];
  const blackKeys = [];
  for (let o = 0; o < 2; o++) {
    const oct = 3 + o;
    WHITE.forEach((letter, p) => {
      const wi = o * 7 + p;
      whiteKeys.push({ note: `${letter}${oct}`, label: letter, wi });
      if (BLACK_AFTER[p]) blackKeys.push({ note: `${BLACK_AFTER[p]}${oct}`, wi });
    });
  }
  const totalWhite = 14;
  const whitePct = 100 / totalWhite;
  const blackWidthPct = whitePct * 0.62;
  const nextTargetPc = round.targetNotes[step] ? pcOf(round.targetNotes[step]) : -1;

  const keyBg = (note, isBlack) => {
    const isFlash = flashKey === note;
    // Hint the next expected note subtly (only in basic mode where it's the same key you heard)
    const isHint = !transpose && pcOf(note) === nextTargetPc;
    if (isBlack) {
      if (isFlash) return 'linear-gradient(to bottom, #fbbf24, #d97706)';
      if (isHint) return 'linear-gradient(to bottom, #0ea5e9, #075985)';
      return 'linear-gradient(to bottom, #333 0%, #111 100%)';
    }
    if (isFlash) return 'radial-gradient(circle, #fffbeb 0%, #fbbf24 100%)';
    if (isHint) return 'linear-gradient(to bottom, #bae6fd, #7dd3fc)';
    return 'linear-gradient(to bottom, #fff 0%, #f4f4f4 85%, #cfcfcf 100%)';
  };

  if (complete) {
    const isNewRecord = !bestRecord || time < bestRecord;
    return (
      <div style={styles.center}>
        <h1 style={{ fontSize: '30px', margin: 0 }}>{isNewRecord ? '🏆 NEW RECORD!' : 'NICE EARS!'}</h1>
        <h2 style={{ fontSize: '60px', color: '#fbbf24', margin: '10px 0' }}>{time.toFixed(1)}s</h2>
        <button onClick={() => onWin(level.id, time, computeStars(time, mistakes.current, rounds.length, 10))} style={styles.confirmBtn}>CONFIRM</button>
      </div>
    );
  }

  const bg = feedback === 'good' ? '#064e3b' : feedback === 'wrong' ? '#450a0a' : '#0d0d0d';

  return (
    <div style={{ ...styles.container, backgroundColor: bg }}>
      <div style={styles.header}>
        <button onClick={onBack} style={styles.quitBtn}>QUIT</button>
        <button onClick={onRestart} title="Restart" style={{ ...styles.quitBtn, fontSize: '14px', lineHeight: 1, padding: '5px 10px' }}>↻</button>
        <ReviewToggle checked={inReview} onToggle={onToggleReview} />
        <div style={styles.timer}>{time.toFixed(1)}</div>
      </div>

      <div style={styles.progressOuter}>
        <div style={{ ...styles.progressInner, width: `${(idx / rounds.length) * 100}%` }} />
      </div>

      {!started ? (
        <div style={styles.middle}>
          <span style={{ color: coolBlue, letterSpacing: '2px', fontSize: '12px', fontWeight: 900, textAlign: 'center' }}>
            {transpose ? 'HEAR A LICK, PLAY IT BACK IN A NEW KEY' : 'HEAR A LICK, PLAY IT BACK BY EAR'}
          </span>
          <button onClick={begin} disabled={!isLoaded} style={{ ...styles.bigBtn, opacity: isLoaded ? 1 : 0.4 }}>▶ START</button>
        </div>
      ) : (
        <>
          <div style={styles.middle}>
            <span style={{ color: '#666', fontSize: '11px', fontWeight: 900, letterSpacing: '1px' }}>{round.lickName.toUpperCase()} · LICK {idx + 1}/{rounds.length}</span>
            {transpose ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#888', fontSize: '13px', fontWeight: 900 }}>HEARD IN <span style={{ color: coolBlue }}>{round.sourceKey}m</span></div>
                <div style={{ color: '#fff', fontSize: '22px', fontWeight: 900, marginTop: '2px' }}>PLAY IN <span style={{ color: '#fbbf24' }}>{round.answerKey}m</span></div>
              </div>
            ) : (
              <div style={{ color: '#fff', fontSize: '22px', fontWeight: 900 }}>PLAY IT BACK IN <span style={{ color: coolBlue }}>{round.answerKey}m</span></div>
            )}
            <div style={{ display: 'flex', gap: '6px' }}>
              {round.targetNotes.map((_, i) => (
                <div key={i} style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: i < step ? '#10b981' : '#333' }} />
              ))}
            </div>
            <button onClick={() => playCall()} disabled={callingIdx >= 0} style={styles.hearBtn}>🔊 HEAR AGAIN</button>
          </div>

          {/* KEYBOARD */}
          <div style={styles.keyboardWrap}>
            <div style={styles.keyboard}>
              {whiteKeys.map(k => (
                <button key={k.note} onPointerDown={(e) => { e.preventDefault(); tap(k.note); }}
                  style={{ ...styles.white, background: keyBg(k.note, false) }} />
              ))}
              {blackKeys.map(k => (
                <button key={k.note} onPointerDown={(e) => { e.preventDefault(); tap(k.note); }}
                  style={{ ...styles.black, background: keyBg(k.note, true), width: `${blackWidthPct}%`, left: `calc(${(k.wi + 1) * whitePct}% - ${blackWidthPct / 2}%)` }} />
              ))}
            </div>
          </div>
        </>
      )}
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
  middle: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '18px' },
  bigBtn: { padding: '22px 44px', borderRadius: '18px', border: 'none', backgroundColor: coolBlue, color: '#000', fontWeight: 900, fontSize: '18px', cursor: 'pointer', boxShadow: '0 6px 0 #1d4ed8' },
  hearBtn: { padding: '12px 24px', background: 'none', border: '1.5px solid #fbbf24', borderRadius: '20px', color: '#fbbf24', fontWeight: 900, fontSize: '12px', letterSpacing: '1px', cursor: 'pointer' },
  keyboardWrap: { display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: '10px' },
  keyboard: { position: 'relative', display: 'flex', width: '100%', height: 'min(42vh, 260px)' },
  white: { flex: 1, height: '100%', border: '1px solid rgba(0,0,0,0.4)', borderRadius: '0 0 7px 7px', position: 'relative', padding: 0, cursor: 'pointer', outline: 'none' },
  black: { position: 'absolute', top: 0, height: '62%', zIndex: 2, border: '1px solid #000', borderRadius: '0 0 5px 5px', cursor: 'pointer', outline: 'none' },
  confirmBtn: { padding: '15px 40px', backgroundColor: '#fbbf24', border: 'none', borderRadius: '12px', fontWeight: 900, color: '#000', marginTop: '20px', cursor: 'pointer' }
};
