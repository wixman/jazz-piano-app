import React, { useState, useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { usePianoAudio } from '../hooks/usePianoAudio';
import { FORMULAS, identifyChord, SANDBOX_QUALITIES } from '../logic/theoryEngine';

const CHROMATIC = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const WHITE = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_AFTER = { 0: 'C#', 1: 'D#', 3: 'F#', 4: 'G#', 5: 'A#' }; // after C,D,F,G,A

const coolBlue = '#38bdf8';
const noteName = (idx, oct) => `${CHROMATIC[((idx % 12) + 12) % 12]}${oct + Math.floor(idx / 12)}`;

export default function SandboxScreen({ onClose }) {
  const { sampler, isLoaded } = usePianoAudio();

  const [baseOctave, setBaseOctave] = useState(3);
  const [numOctaves, setNumOctaves] = useState(2);
  const [mode, setMode] = useState('play');   // 'play' | 'build'
  const [sustain, setSustain] = useState(false);
  const [labels, setLabels] = useState(true);
  const [selected, setSelected] = useState(new Set());
  const [pressed, setPressed] = useState(new Set());
  const [plotRoot, setPlotRoot] = useState('C');
  const [plotQual, setPlotQual] = useState(SANDBOX_QUALITIES[6]); // Maj7
  const [portrait, setPortrait] = useState(false);

  // LICK RECORDER
  const [recording, setRecording] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(false);
  const [hasTake, setHasTake] = useState(false);
  const [licks, setLicks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jazz_bastard_licks') || '[]'); } catch { return []; }
  });
  const [showLicks, setShowLicks] = useState(false);
  const recordingRef = useRef(false);
  const recStartRef = useRef(0);
  const eventsRef = useRef([]);
  const timeoutsRef = useRef([]);
  const loopRef = useRef(false);

  useEffect(() => () => timeoutsRef.current.forEach(clearTimeout), []);

  const saveLicks = (arr) => {
    setLicks(arr);
    localStorage.setItem('jazz_bastard_licks', JSON.stringify(arr));
  };

  const startRec = async () => {
    await Tone.start();
    stopPlay();
    setMode('play');
    eventsRef.current = [];
    recStartRef.current = performance.now();
    recordingRef.current = true;
    setRecording(true);
    setHasTake(false);
  };

  const stopRec = () => {
    recordingRef.current = false;
    setRecording(false);
    setHasTake(eventsRef.current.length > 0);
  };

  const stopPlay = () => {
    loopRef.current = false;
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setPlaying(false);
    setLoop(false);
  };

  const playEvents = async (events) => {
    if (!events || events.length === 0) return;
    await Tone.start();
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setPlaying(true);
    const duration = events[events.length - 1].t + 700;
    events.forEach(ev => {
      timeoutsRef.current.push(setTimeout(() => {
        sampler.triggerAttackRelease(ev.note, '4n');
        flash(ev.note);
      }, ev.t));
    });
    timeoutsRef.current.push(setTimeout(() => {
      if (loopRef.current) playEvents(events);
      else setPlaying(false);
    }, duration));
  };

  const playTake = () => { loopRef.current = loop; playEvents(eventsRef.current); };

  const toggleLoop = () => {
    const next = !loop;
    setLoop(next);
    loopRef.current = next;
    if (next && !playing) playTake();
  };

  const saveTake = () => {
    if (eventsRef.current.length === 0) return;
    const name = window.prompt('Name this lick:', `Lick ${licks.length + 1}`);
    if (!name) return;
    saveLicks([...licks, { id: Date.now(), name, events: eventsRef.current }]);
  };

  const loadLick = (lick) => {
    eventsRef.current = lick.events;
    setHasTake(true);
    setShowLicks(false);
    loopRef.current = false;
    playEvents(lick.events);
  };

  const deleteLick = (id) => saveLicks(licks.filter(l => l.id !== id));

  useEffect(() => {
    const check = () => setPortrait(window.innerHeight > window.innerWidth);
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => { window.removeEventListener('resize', check); window.removeEventListener('orientationchange', check); };
  }, []);

  // Best-effort real fullscreen (works on Android; iOS ignores — use Add to Home Screen there)
  const fsSupported = typeof document !== 'undefined' &&
    (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  const toggleFullscreen = () => {
    const el = document.documentElement;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) { (document.exitFullscreen || document.webkitExitFullscreen)?.call(document); }
    else { (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el); }
  };

  // When the phone is portrait, rotate the whole sandbox 90° so it's always
  // landscape — this works even if the device's rotation lock is on (iOS).
  const overlayStyle = portrait
    ? { ...styles.overlay, top: 0, left: '100vw', right: 'auto', bottom: 'auto', width: '100vh', height: '100vw', transformOrigin: 'top left', transform: 'rotate(90deg)' }
    : styles.overlay;

  const flash = (note) => {
    setPressed(p => new Set(p).add(note));
    setTimeout(() => setPressed(p => { const n = new Set(p); n.delete(note); return n; }), 220);
  };

  const hit = async (note) => {
    await Tone.start();
    if (recordingRef.current) {
      eventsRef.current.push({ note, t: Math.round(performance.now() - recStartRef.current) });
    }
    if (mode === 'build') {
      setSelected(prev => {
        const n = new Set(prev);
        if (n.has(note)) { n.delete(note); }
        else { n.add(note); sampler.triggerAttackRelease(note, '2n'); }
        return n;
      });
      flash(note);
    } else {
      if (sustain) sampler.triggerAttack(note); else sampler.triggerAttackRelease(note, '2n');
      flash(note);
    }
  };

  const lift = (note) => { if (mode === 'play' && sustain) sampler.triggerRelease(note); };

  const playTogether = async () => {
    if (selected.size === 0) return;
    await Tone.start();
    const notes = [...selected].sort((a, b) =>
      (parseInt(a.match(/\d+/)[0]) * 12 + CHROMATIC.indexOf(a.replace(/\d+/, ''))) -
      (parseInt(b.match(/\d+/)[0]) * 12 + CHROMATIC.indexOf(b.replace(/\d+/, ''))));
    sampler.triggerAttackRelease(notes, '1n');
  };

  const plot = async () => {
    const rootIdx = CHROMATIC.indexOf(plotRoot);
    const notes = FORMULAS[plotQual.formula].map(s => noteName(rootIdx + s, baseOctave));
    setSelected(new Set(notes));
    setMode('build');
    await Tone.start();
    sampler.triggerAttackRelease(notes, '1n');
  };

  const detected = mode === 'build' ? identifyChord([...selected]) : '';

  // Build the visible keys
  const whiteKeys = [];
  const blackKeys = [];
  const totalWhite = numOctaves * 7;
  for (let o = 0; o < numOctaves; o++) {
    const oct = baseOctave + o;
    WHITE.forEach((letter, p) => {
      const wi = o * 7 + p;
      whiteKeys.push({ note: `${letter}${oct}`, label: letter, wi });
      if (BLACK_AFTER[p]) blackKeys.push({ note: `${BLACK_AFTER[p]}${oct}`, label: BLACK_AFTER[p], wi });
    });
  }

  const whitePct = 100 / totalWhite;
  const blackWidthPct = whitePct * 0.62;

  const keyStyle = (note, isBlack) => {
    const isSel = selected.has(note);
    const isDown = pressed.has(note);
    if (isBlack) {
      let bg = 'linear-gradient(to bottom, #333 0%, #111 100%)';
      if (isSel) bg = 'linear-gradient(to bottom, #0ea5e9, #0369a1)';
      else if (isDown) bg = 'linear-gradient(to bottom, #fbbf24, #d97706)';
      return { background: bg, boxShadow: isDown ? 'inset 0 2px 6px rgba(0,0,0,0.6)' : '0 3px 4px rgba(0,0,0,0.7)' };
    }
    let bg = 'linear-gradient(to bottom, #fff 0%, #f4f4f4 85%, #cfcfcf 100%)';
    if (isSel) bg = 'linear-gradient(to bottom, #7dd3fc, #38bdf8)';
    else if (isDown) bg = 'radial-gradient(circle, #fffbeb 0%, #fbbf24 100%)';
    return { background: bg, boxShadow: isDown ? 'inset 0 4px 8px rgba(0,0,0,0.25)' : '0 6px 8px rgba(0,0,0,0.4)' };
  };

  return (
    <div style={overlayStyle}>
      <style>{`@keyframes recPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.45; } }`}</style>
      {/* TOP BAR */}
      <div style={styles.topbar}>
        <button onClick={onClose} style={styles.iconBtn}>✕</button>
        <span style={{ color: coolBlue, fontWeight: 900, letterSpacing: '2px', fontSize: '13px' }}>SANDBOX</span>
        <div style={{ display: 'flex', gap: '6px' }}>
          {fsSupported && <button onClick={toggleFullscreen} title="Fullscreen" style={styles.iconBtn}>⛶</button>}
          <button onClick={() => setMode(m => m === 'play' ? 'build' : 'play')}
            style={{ ...styles.pill, background: mode === 'build' ? coolBlue : 'transparent', color: mode === 'build' ? '#000' : coolBlue }}>
            {mode === 'build' ? 'BUILD' : 'FREE PLAY'}
          </button>
        </div>
      </div>

      {/* CONTROLS */}
      <div style={styles.controls}>
        <div style={styles.group}>
          <span style={styles.lbl}>KEYS</span>
          <button onClick={() => setNumOctaves(n => Math.max(1, n - 1))} style={styles.ctlBtn}>−</button>
          <span style={styles.val}>{numOctaves} oct</span>
          <button onClick={() => setNumOctaves(n => Math.min(4, n + 1))} style={styles.ctlBtn}>+</button>
        </div>
        <div style={styles.group}>
          <span style={styles.lbl}>SHIFT</span>
          <button onClick={() => setBaseOctave(o => Math.max(1, o - 1))} style={styles.ctlBtn}>◀</button>
          <span style={styles.val}>C{baseOctave}</span>
          <button onClick={() => setBaseOctave(o => Math.min(6, o + 1))} style={styles.ctlBtn}>▶</button>
        </div>
        <button onClick={() => setLabels(l => !l)} style={{ ...styles.toggle, color: labels ? coolBlue : '#666' }}>ABC</button>
        <button onClick={() => setSustain(s => !s)} style={{ ...styles.toggle, color: sustain ? coolBlue : '#666' }}>SUS</button>
      </div>

      {/* LICK RECORDER TRANSPORT */}
      <div style={styles.transport}>
        {!recording
          ? <button onClick={startRec} style={{ ...styles.tBtn, color: '#ef4444', borderColor: '#ef4444' }}>● REC</button>
          : <button onClick={stopRec} style={{ ...styles.tBtn, background: '#ef4444', color: '#fff', borderColor: '#ef4444', animation: 'recPulse 1s infinite' }}>■ STOP</button>}
        {!playing
          ? <button onClick={playTake} disabled={!hasTake} style={{ ...styles.tBtn, opacity: hasTake ? 1 : 0.35 }}>▶ PLAY</button>
          : <button onClick={stopPlay} style={{ ...styles.tBtn }}>■ STOP</button>}
        <button onClick={toggleLoop} disabled={!hasTake} style={{ ...styles.tBtn, opacity: hasTake ? 1 : 0.35, color: loop ? '#000' : coolBlue, background: loop ? coolBlue : 'transparent' }}>↻ LOOP</button>
        <button onClick={saveTake} disabled={!hasTake} style={{ ...styles.tBtn, opacity: hasTake ? 1 : 0.35 }}>💾 SAVE</button>
        <button onClick={() => setShowLicks(true)} style={{ ...styles.tBtn }}>📁 LICKS{licks.length ? ` (${licks.length})` : ''}</button>
      </div>

      {/* SAVED LICKS PANEL */}
      {showLicks && (
        <div style={styles.lickPanel} onClick={() => setShowLicks(false)}>
          <div style={styles.lickCard} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ color: '#fff', margin: 0, fontWeight: 900, letterSpacing: '1px', fontSize: '15px' }}>SAVED LICKS</h3>
              <button onClick={() => setShowLicks(false)} style={styles.iconBtn}>✕</button>
            </div>
            {licks.length === 0
              ? <p style={{ color: '#666', fontSize: '12px' }}>Record something, hit SAVE, and your licks show up here.</p>
              : licks.map(l => (
                <div key={l.id} style={styles.lickRow}>
                  <span style={{ color: '#fff', fontWeight: 900, fontSize: '13px', flex: 1 }}>{l.name}</span>
                  <button onClick={() => loadLick(l)} style={styles.plotBtn}>▶</button>
                  <button onClick={() => deleteLick(l.id)} style={styles.clearBtn}>✕</button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* BUILD / CHORD TOOLS */}
      {mode === 'build' && (
        <div style={styles.buildBar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <select value={plotRoot} onChange={e => setPlotRoot(e.target.value)} style={styles.select}>
              {CHROMATIC.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
            <select value={plotQual.label} onChange={e => setPlotQual(SANDBOX_QUALITIES.find(q => q.label === e.target.value))} style={styles.select}>
              {SANDBOX_QUALITIES.map(q => <option key={q.label} value={q.label}>{q.label}</option>)}
            </select>
            <button onClick={plot} style={styles.plotBtn}>PLOT ▶</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: detected ? '#10b981' : '#555', fontWeight: 900, fontSize: '15px', minWidth: '60px' }}>
              {detected || '—'}
            </span>
            <button onClick={playTogether} style={styles.plotBtn}>🔊 PLAY</button>
            <button onClick={() => setSelected(new Set())} style={styles.clearBtn}>CLEAR</button>
          </div>
        </div>
      )}

      {/* KEYBOARD */}
      <div style={styles.keyboardWrap}>
        {!isLoaded && <div style={styles.loading}>loading piano…</div>}
        <div style={styles.keyboard}>
          {whiteKeys.map(k => (
            <button key={k.note}
              onPointerDown={(e) => { e.preventDefault(); hit(k.note); }}
              onPointerUp={() => lift(k.note)}
              onPointerLeave={() => lift(k.note)}
              style={{ ...styles.white, ...keyStyle(k.note, false) }}>
              {labels && <span style={styles.whiteLabel}>{k.label}{k.note.match(/\d+/)[0]}</span>}
            </button>
          ))}
          {blackKeys.map(k => (
            <button key={k.note}
              onPointerDown={(e) => { e.preventDefault(); hit(k.note); }}
              onPointerUp={() => lift(k.note)}
              onPointerLeave={() => lift(k.note)}
              style={{
                ...styles.black, ...keyStyle(k.note, true),
                width: `${blackWidthPct}%`,
                left: `calc(${(k.wi + 1) * whitePct}% - ${blackWidthPct / 2}%)`
              }}>
              {labels && <span style={styles.blackLabel}>{k.label}</span>}
            </button>
          ))}
        </div>
        {portrait && (
          <div style={styles.rotateHint}>↻ Turn your phone sideways — the sandbox is landscape</div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', inset: 0, width: '100vw', height: '100dvh', backgroundColor: '#0d0d0d', zIndex: 9998, display: 'flex', flexDirection: 'column', userSelect: 'none', touchAction: 'none' },
  topbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #1a1a1a' },
  iconBtn: { background: 'none', border: '2px solid #444', color: '#ccc', width: '34px', height: '34px', borderRadius: '8px', fontWeight: 900, cursor: 'pointer', fontSize: '14px' },
  pill: { border: `2px solid ${coolBlue}`, borderRadius: '8px', padding: '6px 12px', fontWeight: 900, fontSize: '11px', letterSpacing: '1px', cursor: 'pointer' },
  controls: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', flexWrap: 'wrap' },
  group: { display: 'flex', alignItems: 'center', gap: '6px', background: '#141414', borderRadius: '10px', padding: '4px 8px' },
  lbl: { color: '#666', fontSize: '9px', fontWeight: 900, letterSpacing: '1px' },
  val: { color: '#fff', fontSize: '11px', fontWeight: 900, minWidth: '38px', textAlign: 'center' },
  ctlBtn: { background: '#222', border: 'none', color: '#fff', width: '28px', height: '28px', borderRadius: '6px', fontWeight: 900, cursor: 'pointer', fontSize: '14px' },
  toggle: { background: '#141414', border: '1px solid #222', borderRadius: '10px', padding: '6px 10px', fontWeight: 900, fontSize: '11px', cursor: 'pointer' },
  buildBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '4px 16px 10px', flexWrap: 'wrap' },
  select: { background: '#1a1a1a', color: '#fff', border: '1px solid #333', borderRadius: '8px', padding: '8px', fontWeight: 900, fontSize: '13px' },
  plotBtn: { background: coolBlue, color: '#000', border: 'none', borderRadius: '8px', padding: '8px 12px', fontWeight: 900, fontSize: '12px', cursor: 'pointer' },
  clearBtn: { background: 'none', color: '#ef4444', border: '1px solid #ef4444', borderRadius: '8px', padding: '8px 12px', fontWeight: 900, fontSize: '12px', cursor: 'pointer' },
  keyboardWrap: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '10px 12px 24px', position: 'relative' },
  keyboard: { position: 'relative', display: 'flex', width: '100%', height: 'min(60vmin, 340px)' },
  white: { flex: 1, height: '100%', border: '1px solid rgba(0,0,0,0.4)', borderRadius: '0 0 7px 7px', position: 'relative', padding: 0, cursor: 'pointer', outline: 'none' },
  whiteLabel: { position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)', color: '#999', fontSize: '9px', fontWeight: 900, pointerEvents: 'none' },
  black: { position: 'absolute', top: 0, height: '62%', zIndex: 2, border: '1px solid #000', borderRadius: '0 0 5px 5px', cursor: 'pointer', outline: 'none' },
  blackLabel: { position: 'absolute', bottom: '6px', left: '50%', transform: 'translateX(-50%)', color: '#aaa', fontSize: '7px', fontWeight: 900, pointerEvents: 'none' },
  loading: { position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)', color: '#555', fontSize: '11px', fontWeight: 900 },
  rotateHint: { textAlign: 'center', color: '#555', fontSize: '11px', fontWeight: 900, marginTop: '10px' },
  transport: { display: 'flex', alignItems: 'center', gap: '8px', padding: '2px 16px 8px', flexWrap: 'wrap' },
  tBtn: { background: 'transparent', border: `1.5px solid ${coolBlue}`, color: coolBlue, borderRadius: '10px', padding: '8px 12px', fontWeight: 900, fontSize: '12px', letterSpacing: '0.5px', cursor: 'pointer' },
  lickPanel: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' },
  lickCard: { background: '#141420', width: '100%', maxWidth: '360px', borderRadius: '20px', padding: '22px', border: '1px solid #2a2a3a' },
  lickRow: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 0', borderBottom: '1px solid #222' }
};
