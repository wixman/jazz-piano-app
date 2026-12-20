import React, { useState, useEffect } from 'react';
import * as Tone from 'tone';
import PianoGame from './components/PianoGame';
import QuizGame from './components/QuizGame';
import ProgressionGame from './components/ProgressionGame';
import InversionGame from './components/InversionGame';
import RomanNumeralGame from './components/RomanNumeralGame';
import EarTrainingGame from './components/EarTrainingGame';
import CallResponseGame from './components/CallResponseGame';
import TheoryGame from './components/TheoryGame';
import RecordsScreen from './components/RecordsScreen';

import { roadmap } from './data/roadmap';
import { generateChapter2Drill } from './data/chapter2';

// FIREBASE IMPORTS
import { auth, db, signInWithGoogle, logout } from './firebase';
import { onAuthStateChanged, getRedirectResult } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { 
  CIRCLE_OF_FIFTHS, 
  FORMULAS, 
  HINTS, 
  buildScale, 
  get251Sequence,
  generateInversions, 
  generateRelativeQuiz, 
  generateChordQuiz, 
  generateDeGregShells,
  generateShellBlitz,
  generateShellDrill,
  generateGuideTones,
  generateMinorGuideTones,
  generateGuideToneBlitz,
  generateGuideTones9,
  generateDiatonicGuideTones,
  generateNinthBlitz,
  generateColorBlitz,
  generateDiatonic7ths,
  generateDiatonicChallenge,
  generateRootless251,
  generateTurnaround
} from './logic/theoryEngine';

// Fisher-Yates shuffle, returning a new array.
const shuffleList = (items) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const generateBlitzNotes = () => {
  const pool = [...NOTES, ...NOTES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 15).map(n => ({
    name: n.replace("A#", "Bb").replace("D#", "Eb").replace("G#", "Ab").replace("C#", "Db").replace("F#", "Gb"),
    notes: [n],
    startNote: "C3"
  }));
};

const generateIntervalBlitz = () => {
  const intervals = [
    { label: "m2", s: 1 }, { label: "M2", s: 2 }, { label: "m3", s: 3 }, { label: "M3", s: 4 },
    { label: "P4", s: 5 }, { label: "d5", s: 6 }, { label: "P5", s: 7 }, { label: "m6", s: 8 },
    { label: "M6", s: 9 }, { label: "m7", s: 10 }, { label: "M7", s: 11 }
  ];
  return Array.from({ length: 15 }, () => {
    const rootIdx = Math.floor(Math.random() * NOTES.length);
    const interval = intervals[Math.floor(Math.random() * intervals.length)];
    return {
      name: `${interval.label} OF\n${NOTES[rootIdx].replace("A#", "Bb")}`,
      notes: [NOTES[(rootIdx + interval.s) % 12]],
      startNote: "C3"
    };
  });
};

export default function App() {
  const [settings, setSettings] = useState({ showKeyLabels: false });
  const [showSettings, setShowSettings] = useState(false);
  const [view, setView] = useState('MENU');
  const [activeLevel, setActiveLevel] = useState(null);
  const [fontLoaded, setFontLoaded] = useState(false);
  const [user, setUser] = useState(null);
  const [gameKey, setGameKey] = useState(0);
  const [showRecords, setShowRecords] = useState(false);
  const [copyStatus, setCopyStatus] = useState(null);

  // Copies the saved records as text, so they can be pasted somewhere (handy on a phone).
  const copyRecords = async () => {
    const text = localStorage.getItem('jazz_bastard_records') || '{}';
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('COPIED ✓');
    } catch {
      // Fallback for browsers that block the clipboard API: select text in a temporary box.
      const box = document.createElement('textarea');
      box.value = text;
      document.body.appendChild(box);
      box.select();
      const ok = document.execCommand('copy');
      box.remove();
      setCopyStatus(ok ? 'COPIED ✓' : 'COPY FAILED');
    }
    setTimeout(() => setCopyStatus(null), 2000);
  };

  // GLOBAL MUTE (persists, drives the Tone.js master output)
  const [muted, setMuted] = useState(() => localStorage.getItem('jazz_bastard_muted') === 'true');

  useEffect(() => {
    Tone.Destination.mute = muted;
    localStorage.setItem('jazz_bastard_muted', String(muted));
  }, [muted]);

  // LAYOUT STATE
  const [activeUnit, setActiveUnit] = useState(roadmap[0]?.id); 
  const [mainTab, setMainTab] = useState('REVIEW');
  // Review list ordering: a saved sort mode, plus a one-off shuffle for this session.
  const [reviewSort, setReviewSort] = useState(() => localStorage.getItem('jazz_bastard_review_sort') || 'ROADMAP');
  const [shuffledIds, setShuffledIds] = useState(null);
  const chooseReviewSort = (mode) => {
    setReviewSort(mode);
    setShuffledIds(null);
    localStorage.setItem('jazz_bastard_review_sort', mode);
  };

  // UPGRADED RECORDS STATE (Handles Migration to Timestamps)
  const [records, setRecords] = useState(() => {
    const saved = localStorage.getItem('jazz_bastard_records');
    if (!saved) return {};
    
    const parsed = JSON.parse(saved);
    const migrated = {};
    Object.keys(parsed).forEach(key => {
      if (typeof parsed[key] === 'number') {
        migrated[key] = { time: parsed[key], lastPlayed: Date.now() };
      } else {
        migrated[key] = parsed[key];
      }
    });
    return migrated;
  });

  // REVIEW PREFERENCES — a level is in the daily list ONLY if its checkbox is
  // checked (default OFF). You curate your daily practice by ticking drills.
  const [reviewPrefs, setReviewPrefs] = useState(() => {
    const saved = localStorage.getItem('jazz_bastard_review_prefs');
    return saved ? JSON.parse(saved) : {};
  });

  const isInReview = (levelId) => reviewPrefs[levelId] === true;

  const toggleReview = (levelId) => {
    setReviewPrefs(prev => {
      const next = { ...prev, [levelId]: !(prev[levelId] === true) };
      localStorage.setItem('jazz_bastard_review_prefs', JSON.stringify(next));
      if (user) {
        setDoc(doc(db, "users", user.uid), { reviewPrefs: next }, { merge: true })
          .catch(err => console.error("Review pref cloud save failed:", err));
      }
      return next;
    });
  };

  const coolBlue = "#38bdf8";

  const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const doneToday = (record) => !!record && record.lastPlayed >= startOfToday();

  // Levels that belong in the daily list (checkbox ticked)
  const isReviewEligible = (level) => !level.break && level.type !== 'THEORY' && isInReview(level.id);

  // DAILY STREAK ( + best: all-time highest streak )
  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('jazz_bastard_streak');
    return saved ? JSON.parse(saved) : { count: 0, lastDay: null, best: 0 };
  });

  // Streak only displays if still alive (cleared today or yesterday)
  const displayStreak = () => {
    if (!streak.lastDay) return 0;
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    return (streak.lastDay === today || streak.lastDay === yesterday) ? streak.count : 0;
  };

  const saveStreak = (next) => {
    const withBest = { ...next, best: Math.max(next.count, streak.best || 0) };
    setStreak(withBest);
    localStorage.setItem('jazz_bastard_streak', JSON.stringify(withBest));
    if (user) {
      setDoc(doc(db, "users", user.uid), { streak: withBest }, { merge: true })
        .catch(err => console.error("Streak cloud save failed:", err));
    }
  };

  // A checked drill is "due" until it's been played today.
  const countDueReviews = (recordsMap) => {
    let due = 0;
    roadmap.forEach(unit => unit.levels.forEach(level => {
      if (!isReviewEligible(level)) return;
      if (!doneToday(recordsMap[level.id])) due++;
    }));
    return due;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        loadCloudScores(currentUser.uid);
        setView('MENU');
      } else {
        setUser(null);
      }
    });
    getRedirectResult(auth).catch((error) => {
      console.error("Auth Redirect Error:", error.code, error.message);
    });
    return () => unsubscribe();
  }, []);

  const loadCloudScores = async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        // Merge review preferences (cloud wins on conflicts)
        const cloudPrefs = userDoc.data().reviewPrefs;
        if (cloudPrefs) {
          setReviewPrefs(prev => {
            const merged = { ...prev, ...cloudPrefs };
            localStorage.setItem('jazz_bastard_review_prefs', JSON.stringify(merged));
            return merged;
          });
        }

        // Merge streak (most recent day wins; higher count breaks ties).
        // The all-time best is kept as the max across both devices.
        const cloudStreak = userDoc.data().streak;
        if (cloudStreak && cloudStreak.lastDay) {
          setStreak(prev => {
            const cloudTime = new Date(cloudStreak.lastDay).getTime();
            const localTime = prev.lastDay ? new Date(prev.lastDay).getTime() : 0;
            const base = (cloudTime > localTime || (cloudTime === localTime && cloudStreak.count > prev.count)) ? cloudStreak : prev;
            const winner = { ...base, best: Math.max(cloudStreak.best || 0, prev.best || 0, base.count || 0) };
            localStorage.setItem('jazz_bastard_streak', JSON.stringify(winner));
            return winner;
          });
        }

        const cloudData = userDoc.data().scores || {};
        setRecords(prev => {
          const merged = { ...prev };
          Object.keys(cloudData).forEach(key => {
            const cloudRecord = cloudData[key];
            const localRecord = merged[key];
            
            const cloudTime = typeof cloudRecord === 'number' ? cloudRecord : cloudRecord.time;
            const cloudLastPlayed = typeof cloudRecord === 'number' ? Date.now() : cloudRecord.lastPlayed;
            const cloudStars = typeof cloudRecord === 'number' ? 0 : (cloudRecord.stars || 0);

            if (!localRecord) {
              merged[key] = { time: cloudTime, lastPlayed: cloudLastPlayed, stars: cloudStars };
            } else {
              // Best time, most recent practice, and best stars, taken independently
              merged[key] = {
                time: Math.min(cloudTime, localRecord.time),
                lastPlayed: Math.max(cloudLastPlayed || 0, localRecord.lastPlayed || 0),
                stars: Math.max(cloudStars, localRecord.stars || 0)
              };
            }
          });
          localStorage.setItem('jazz_bastard_records', JSON.stringify(merged));
          return merged;
        });
      }
    } catch (err) {
      console.error("Error loading cloud scores:", err);
    }
  };

  const saveScoreToCloud = async (levelId, recordData) => {
    if (user) {
      try {
        const userRef = doc(db, "users", user.uid);
        await setDoc(userRef, {
          scores: { [levelId]: recordData }
        }, { merge: true });
      } catch (err) {
        console.error("Cloud save failed:", err);
      }
    }
  };

  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    const style = document.createElement('style');
    style.innerHTML = `
      body { margin: 0; background-color: #07070c; display: flex; justify-content: center; min-height: 100vh; user-select: none; touch-action: none; }
      #mobile-viewport { width: 100vw; height: 100dvh; max-width: 412px; background:
        radial-gradient(120% 60% at 50% -10%, rgba(124,58,237,0.28) 0%, rgba(56,189,248,0.10) 32%, rgba(7,7,12,0) 62%),
        radial-gradient(90% 50% at 50% 110%, rgba(56,189,248,0.10) 0%, rgba(7,7,12,0) 60%),
        #07070c;
        background-attachment: fixed; position: relative; overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; opacity: 0; transition: opacity 0.5s ease-in; }
      #mobile-viewport.ready { opacity: 1; }
      * { font-family: 'Inter', sans-serif !important; -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
      .login-chip { padding: 6px 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; color: #888; font-size: 10px; font-weight: 900; cursor: pointer; transition: 0.2s; }
      .login-chip:hover { background: rgba(56, 189, 248, 0.2); color: #38bdf8; }
      @keyframes pop { 0% { transform: scale(0); } 70% { transform: scale(1.25); } 100% { transform: scale(1); } }
      @keyframes fabFloat { 0%,100% { box-shadow: 0 0 18px rgba(56,189,248,0.55); } 50% { box-shadow: 0 0 28px rgba(124,58,237,0.75); } }
      /* Frosted glass bottom nav */
      .nav-glass { background: rgba(12,12,20,0.72); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border-top: 1px solid rgba(255,255,255,0.06); box-shadow: 0 -8px 30px rgba(0,0,0,0.5); }
      /* BRAND: one palette for the whole app */
      :root { --brand-cyan: #38bdf8; --brand-violet: #7c3aed; --brand-pink: #f472b6; --brand-gold: #fbbf24; }
      .wm-header { width: 100%; padding: 46px 20px 22px; text-align: center; }
      .wm-header-compact { padding: 40px 20px 4px; }
      .wm-jazz { font-size: 118px; font-weight: 900; line-height: 0.86; letter-spacing: -0.04em;
        background: linear-gradient(115deg, var(--brand-cyan) 10%, var(--brand-violet) 55%, var(--brand-pink) 95%);
        -webkit-background-clip: text; background-clip: text; color: transparent;
        filter: drop-shadow(0 0 22px rgba(56,189,248,0.35)); }
      .wm-bastard { font-size: 38px; font-weight: 900; letter-spacing: 0.3em; color: #fff; margin-top: 8px; text-indent: 0.3em;
        text-shadow: 0 0 18px rgba(255,255,255,0.18); }
      .wm-tag { display: inline-block; margin-top: 12px; padding: 5px 12px; border-radius: 999px; font-size: 9px; font-weight: 900; letter-spacing: 0.3em;
        color: var(--brand-gold); border: 1px solid rgba(251,191,36,0.35); background: rgba(251,191,36,0.06); }
      .wm-compact { font-size: 22px; font-weight: 900; letter-spacing: 0.3em; color: #fff; text-indent: 0.3em; }
      .wm-jazz-compact { background: linear-gradient(115deg, var(--brand-cyan), var(--brand-violet) 60%, var(--brand-pink)); -webkit-background-clip: text; background-clip: text; color: transparent; }
      /* Glowing centre tab (Review, the home screen) */
      .nav-core { display: flex; align-items: center; justify-content: center; width: 60px; height: 60px; margin-top: -32px; border-radius: 22px; font-size: 26px;
        background: linear-gradient(145deg, #fbbf24, #f472b6 60%, #7c3aed); border: 1px solid rgba(255,255,255,0.2); animation: fabFloat 3s ease-in-out infinite; }
      /* Gradient accent card border on active units */
      .unit-active { background: linear-gradient(180deg, rgba(56,189,248,0.10), rgba(124,58,237,0.06)) !important; border: 1px solid rgba(124,58,237,0.35) !important; box-shadow: 0 0 24px rgba(56,189,248,0.12); }
      .logo-glow { text-shadow: 0 0 24px rgba(56,189,248,0.55), 0 0 48px rgba(124,58,237,0.35); }
    `;
    document.head.appendChild(style);
    document.fonts.ready.then(() => setTimeout(() => setFontLoaded(true), 150));
  }, []);

  const clearRecords = () => {
    if (!window.confirm("Reset ALL progress? This wipes your best times, daily streak, and review list — on every device.")) return;

    // Local
    setRecords({});
    setReviewPrefs({});
    setStreak({ count: 0, lastDay: null, best: 0 });
    localStorage.removeItem('jazz_bastard_records');
    localStorage.removeItem('jazz_bastard_review_prefs');
    localStorage.removeItem('jazz_bastard_streak');

    // Cloud (if signed in)
    if (user) {
      setDoc(doc(db, "users", user.uid), {
        scores: {}, reviewPrefs: {}, streak: { count: 0, lastDay: null, best: 0 }
      }, { merge: true }).catch(err => console.error("Cloud reset failed:", err));
    }

    setShowSettings(false);
  };

  const startLevel = (id, level) => {
    let finalLevel = { ...level };

    if (level.type === 'EAR') {
      setActiveLevel(finalLevel);
      setView('EAR_GAME');
      return;
    }
    if (level.type === 'CALL_RESPONSE') {
      setActiveLevel(finalLevel);
      setView('CALL_GAME');
      return;
    }
    if (level.type === 'INVERSION_RECOGNITION' || level.type === 'CHORD_ID') {
      setActiveLevel(finalLevel);
      setView('INVERSION_GAME');
      return;
    }
    if (level.type === 'THEORY_GAME') {
      setActiveLevel(finalLevel);
      setView('THEORY_GAME');
      return;
    }
    if (level.type === 'ROMAN_QUIZ') {
      setActiveLevel(finalLevel);
      setView('ROMAN_DRILL');
      return;
    }
    if (level.type === "PROGRESSION_QUIZ") {
      const keys = [...CIRCLE_OF_FIFTHS].sort(() => Math.random() - 0.5).slice(0, 6);
      finalLevel.chords = keys.map(key => ({
        key: key,
        name: `${level.isMinor ? 'MINOR' : 'MAJOR'} 2-5-1 IN ${key}`,
        sequence: get251Sequence(key, level.isMinor) 
      }));
      setActiveLevel(finalLevel);
      setView('PROGRESSION_GAME');
      return;
    }
    if (level.isRandomBlitz) finalLevel.chords = generateBlitzNotes();
    else if (level.isIntervalBlitz) finalLevel.chords = generateIntervalBlitz();
    else if (level.type === "QUIZ") {
      if (level.quizType) finalLevel.chords = generateRelativeQuiz(level.quizType);
      else if (level.isInversion) finalLevel.chords = generateInversions(level.invType);
      else if (level.formulaKey) finalLevel.chords = generateChordQuiz(level.formulaKey);
    } else if (level.type === "PIANO") {
      
      // NEW SHELL VOICINGS
      if (level.isShellDrill) finalLevel.chords = generateShellDrill(level.shellQuality);
      else if (level.isShellBlitz) finalLevel.chords = generateShellBlitz();
      else if (level.isDeGregA) finalLevel.chords = generateDeGregShells('A');
      else if (level.isDeGregB) finalLevel.chords = generateDeGregShells('B');

      // VOICING LAB
      else if (level.isGuideTones) finalLevel.chords = generateGuideTones(level.isGuideTones);
      else if (level.isMinorGuideTones) finalLevel.chords = generateMinorGuideTones(level.isMinorGuideTones);
      else if (level.isGuideTones9) finalLevel.chords = generateGuideTones9(level.isGuideTones9);
      else if (level.isDiatonicGuides) finalLevel.chords = generateDiatonicGuideTones(level.isDiatonicGuides);
      else if (level.isGuideToneBlitz) finalLevel.chords = generateGuideToneBlitz();
      else if (level.isNinthBlitz) finalLevel.chords = generateNinthBlitz();
      else if (level.isColorBlitz) finalLevel.chords = generateColorBlitz();
      else if (level.isRootless251) finalLevel.chords = generateRootless251();
      else if (level.isTurnaround) finalLevel.chords = generateTurnaround();
      else if (level.bookDrill != null) finalLevel.chords = generateChapter2Drill(level.bookDrill);
      else if (level.isDiatonic7ths) finalLevel.chords = generateDiatonic7ths();
      else if (level.isDiatonicChallenge) finalLevel.chords = generateDiatonicChallenge();

      // EXISTING PIANO GAMES
      else if (level.isInversion) finalLevel.chords = generateInversions(level.invType);
      else if (level.formulaKey) {
        finalLevel.isSequential = id.includes('scale') || id.includes('minor') || id.includes('mode');
        finalLevel.isMelodicMinor = level.isMelodic;
        finalLevel.formula = HINTS[level.formulaKey];
        finalLevel.chords = [...CIRCLE_OF_FIFTHS].sort(() => Math.random() - 0.5).slice(0, 7).map(key => ({
          name: `${key}\n${level.label.split(' ')[0]}`,
          notes: buildScale(key, FORMULAS[level.formulaKey]),
          descendingNotes: level.isMelodic ? buildScale(key, FORMULAS.MEL_MINOR_DN) : [],
          startNote: `${key}${["G", "A", "B", "F"].includes(key) ? '2' : '3'}`
        }));
      }
    }
    setTimeout(() => { setActiveLevel(finalLevel); setView(level.type === 'QUIZ' ? 'QUIZ' : 'GAME'); }, 150);
  };

  // Restart the current drill from scratch (fresh random content + remount)
  const restartLevel = () => {
    if (!activeLevel) return;
    setGameKey(k => k + 1);
    for (const unit of roadmap) {
      for (const l of unit.levels) {
        if (!l.break && l.id === activeLevel.id) { startLevel(l.id, l); return; }
      }
    }
  };

  const handleWin = (levelId, finalTime, stars = 0) => {
    const currentRecord = records[levelId];
    const isNewBest = !currentRecord || finalTime < currentRecord.time;
    const bestTime = isNewBest ? finalTime : currentRecord.time;
    const bestStars = Math.max(stars, currentRecord?.stars || 0);

    const newRecords = {
      ...records,
      [levelId]: { time: bestTime, lastPlayed: Date.now(), stars: bestStars }
    };

    setRecords(newRecords);
    localStorage.setItem('jazz_bastard_records', JSON.stringify(newRecords));
    saveScoreToCloud(levelId, newRecords[levelId]);

    // Streak: increments the first time the daily review queue is cleared
    if (countDueReviews(newRecords) === 0) {
      const today = new Date().toDateString();
      if (streak.lastDay !== today) {
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        saveStreak({ count: streak.lastDay === yesterday ? streak.count + 1 : 1, lastDay: today });
      }
    }

    setView('MENU');
  };

  // Star rating display (filled gold ★ up to n, dim ★ for the rest)
  const Stars = ({ n }) => (
    <span style={{ fontSize: '12px', letterSpacing: '1px', whiteSpace: 'nowrap' }}>
      <span style={{ color: '#fbbf24' }}>{'★'.repeat(n)}</span>
      <span style={{ color: '#333' }}>{'★'.repeat(Math.max(0, 5 - n))}</span>
    </span>
  );

  const SettingsModal = () => (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.95)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ backgroundColor: '#1a1a1a', width: '100%', maxWidth: '350px', borderRadius: '24px', padding: '30px', border: '1px solid #333' }}>
        <h3 style={{ color: '#fff', margin: '0 0 25px', fontWeight: 900, letterSpacing: '2px' }}>SETTINGS</h3>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <span style={{ color: '#ccc', fontWeight: 600 }}>Show Key Labels</span>
          <button onClick={() => setSettings(s => ({...s, showKeyLabels: !s.showKeyLabels}))} style={{ width: '50px', height: '26px', borderRadius: '13px', backgroundColor: settings.showKeyLabels ? '#58cc02' : '#444', position: 'relative', border: 'none', cursor: 'pointer' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '3px', left: settings.showKeyLabels ? '27px' : '3px', transition: '0.2s' }} />
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
          <span style={{ color: '#ccc', fontWeight: 600 }}>Sound</span>
          <button onClick={() => setMuted(m => !m)} style={{ width: '50px', height: '26px', borderRadius: '13px', backgroundColor: !muted ? '#58cc02' : '#444', position: 'relative', border: 'none', cursor: 'pointer' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '3px', left: !muted ? '27px' : '3px', transition: '0.2s' }} />
          </button>
        </div>
        <button onClick={() => { setShowSettings(false); setShowRecords(true); }} style={{ width: '100%', padding: '14px', background: 'none', border: `1px solid ${coolBlue}`, borderRadius: '12px', color: coolBlue, fontWeight: 900, marginBottom: '12px', cursor: 'pointer', fontSize: '12px' }}>📊 VIEW RECORDS</button>
        <button onClick={copyRecords} style={{ width: '100%', padding: '14px', background: 'none', border: '1px solid #38bdf8', borderRadius: '12px', color: '#38bdf8', fontWeight: 900, marginBottom: '12px', cursor: 'pointer' }}>
          {copyStatus || 'COPY RECORDS'}
        </button>
        <button onClick={clearRecords} style={{ width: '100%', padding: '12px', background: 'none', border: '1px solid #ef4444', borderRadius: '12px', color: '#ef4444', fontWeight: 900, marginBottom: '20px', cursor: 'pointer', fontSize: '12px' }}>RESET ALL PROGRESS</button>
        <button onClick={() => setShowSettings(false)} style={{ width: '100%', padding: '18px', backgroundColor: coolBlue, border: 'none', borderRadius: '15px', color: '#000', fontWeight: 900, cursor: 'pointer' }}>CLOSE</button>
      </div>
    </div>
  );

  return (
    <div id="mobile-viewport" className={fontLoaded ? 'ready' : ''}>
      {showSettings && <SettingsModal />}
      {showRecords && <RecordsScreen records={records} onClose={() => setShowRecords(false)} />}

      {view === 'GAME' ? (
        <PianoGame key={`${activeLevel?.id}-${gameKey}`} settings={settings} openSettings={() => setShowSettings(true)} level={activeLevel} onBack={() => setView('MENU')} onWin={handleWin} onRestart={restartLevel} bestRecord={records[activeLevel?.id]?.time} inReview={isInReview(activeLevel?.id)} onToggleReview={() => toggleReview(activeLevel.id)} />
      ) : view === 'QUIZ' ? (
        <QuizGame key={`${activeLevel?.id}-${gameKey}`} level={activeLevel} onBack={() => setView('MENU')} onWin={handleWin} onRestart={restartLevel} bestRecord={records[activeLevel?.id]?.time} inReview={isInReview(activeLevel?.id)} onToggleReview={() => toggleReview(activeLevel.id)} />
      ) : view === 'PROGRESSION_GAME' ? (
        <ProgressionGame key={`${activeLevel?.id}-${gameKey}`} level={activeLevel} onBack={() => setView('MENU')} onWin={handleWin} onRestart={restartLevel} inReview={isInReview(activeLevel?.id)} onToggleReview={() => toggleReview(activeLevel.id)} />
      ) : view === 'INVERSION_GAME' ? (
        <InversionGame key={`${activeLevel?.id}-${gameKey}`} level={activeLevel} onBack={() => setView('MENU')} onWin={handleWin} onRestart={restartLevel} bestRecord={records[activeLevel?.id]?.time} inReview={isInReview(activeLevel?.id)} onToggleReview={() => toggleReview(activeLevel.id)} />
      ) : view === 'ROMAN_DRILL' ? (
        <RomanNumeralGame key={`${activeLevel?.id}-${gameKey}`} level={activeLevel} onBack={() => setView('MENU')} onWin={handleWin} onRestart={restartLevel} bestRecord={records[activeLevel?.id]?.time} inReview={isInReview(activeLevel?.id)} onToggleReview={() => toggleReview(activeLevel.id)} />
      ) : view === 'EAR_GAME' ? (
        <EarTrainingGame key={`${activeLevel?.id}-${gameKey}`} level={activeLevel} onBack={() => setView('MENU')} onWin={handleWin} onRestart={restartLevel} bestRecord={records[activeLevel?.id]?.time} inReview={isInReview(activeLevel?.id)} onToggleReview={() => toggleReview(activeLevel.id)} />
      ) : view === 'CALL_GAME' ? (
        <CallResponseGame key={`${activeLevel?.id}-${gameKey}`} level={activeLevel} onBack={() => setView('MENU')} onWin={handleWin} onRestart={restartLevel} bestRecord={records[activeLevel?.id]?.time} inReview={isInReview(activeLevel?.id)} onToggleReview={() => toggleReview(activeLevel.id)} />
      ) : view === 'THEORY_GAME' ? (
        <TheoryGame key={`${activeLevel?.id}-${gameKey}`} level={activeLevel} onBack={() => setView('MENU')} onWin={handleWin} onRestart={restartLevel} bestRecord={records[activeLevel?.id]?.time} inReview={isInReview(activeLevel?.id)} onToggleReview={() => toggleReview(activeLevel.id)} />
      ) : view === 'LOGIN_SCREEN' ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', textAlign: 'center' }}>
          <h1 style={{ color: '#38bdf8', fontSize: '32px', fontWeight: 900, marginBottom: '10px' }}>SYNC PROGRESS</h1>
          <p style={{ color: '#888', marginBottom: '40px', fontSize: '14px', lineHeight: 1.5 }}>Save your high scores and 2-5-1 mastery across all devices.</p>
          <button onClick={signInWithGoogle} style={{ width: '100%', padding: '20px', backgroundColor: '#fff', color: '#000', borderRadius: '15px', fontWeight: 900, border: 'none', cursor: 'pointer' }}>SIGN IN WITH GOOGLE</button>
          <button onClick={() => setView('MENU')} style={{ marginTop: '20px', background: 'none', border: 'none', color: '#555', fontWeight: 600 }}>CONTINUE AS GUEST</button>
        </div>
      ) : (
        <div style={{ flex: 1, paddingBottom: '80px', display: 'flex', flexDirection: 'column' }}>
          
          {/* TOP BAR: Login & Settings */}
          <div style={{ position: 'absolute', top: '15px', right: '15px', display: 'flex', gap: '10px', alignItems: 'center', zIndex: 100 }}>
            {user ? (
              <div className="login-chip" onClick={logout}>{user.displayName?.split(' ')[0].toUpperCase()} (LOGOUT)</div>
            ) : (
              <div className="login-chip" onClick={() => setView('LOGIN_SCREEN')}>LOGIN ☁️</div>
            )}
            <button onClick={() => setMuted(m => !m)} title={muted ? 'Unmute' : 'Mute'} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', opacity: muted ? 1 : 0.6 }}>{muted ? '🔇' : '🔊'}</button>
            <button onClick={() => setShowSettings(true)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', opacity: 0.6 }}>⚙️</button>
          </div>

          {/* JAZZ BASTARD LOGO */}
          {/* WORDMARK: big on the Roadmap, a single line on the Review tab */}
          <header className={mainTab === 'REVIEW' ? 'wm-header wm-header-compact' : 'wm-header'}>
            {mainTab === 'REVIEW' ? (
              <div className="wm-compact"><span className="wm-jazz-compact">JAZZ</span> BASTARD</div>
            ) : (
              <>
                <div className="wm-jazz">JAZZ</div>
                <div className="wm-bastard">BASTARD</div>
                <div className="wm-tag">PIANO · HARMONY · EAR</div>
              </>
            )}
          </header>

          {/* MAIN TAB CONTENT */}
          <div style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 15px' }}>
            
            {mainTab === 'ROADMAP' && (
              <div style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {roadmap.map((unit) => {
                  const isExpanded = activeUnit === unit.id;
                  const unitColor = '#888';

                  return (
                    <div key={unit.id} style={{ width: '100%', backgroundColor: isExpanded ? 'transparent' : '#111', borderRadius: '24px', transition: 'all 0.3s ease' }}>
                      
                      {/* ACCORDION HEADER */}
                      <div
                        className={isExpanded ? 'unit-active' : ''}
                        onClick={() => setActiveUnit(isExpanded ? null : unit.id)}
                        style={{ width: '100%', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderRadius: '24px', backgroundColor: isExpanded ? '#1a1a1a' : 'transparent', border: isExpanded ? `1px solid ${unitColor}44` : '1px solid #222' }}
                      >
                        <h2 style={{ fontSize: '12px', color: isExpanded ? '#c4b5fd' : unitColor, letterSpacing: '3px', margin: 0, fontWeight: 900 }}>
                          {unit.title}
                        </h2>
                        <span style={{ color: isExpanded ? '#7c3aed' : unitColor, transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease', fontSize: '12px', fontWeight: 900 }}>
                          ▼
                        </span>
                      </div>

                      {/* COMPACT LIST VIEW */}
                      <div style={{ maxHeight: isExpanded ? '2000px' : '0', overflow: 'hidden', transition: 'max-height 0.4s ease-in-out', opacity: isExpanded ? 1 : 0 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '20px 0' }}>
                          
                          {unit.levels.map((level, idx) => {
                            if (level.break) return <div key={`break-${idx}`} style={{ height: '2px', backgroundColor: '#1a1a1a', margin: '10px 0' }} />;
                            
                            const record = records[level.id];

                            // Dynamic Icons based on type
                            const getIcon = () => {
                              if (level.type === 'THEORY_GAME') return '🎼'; if (level.type === 'EAR') return '👂';
                              if (level.type === 'CALL_RESPONSE') return '🎧';
                              if (level.type === 'CHORD_ID' || level.type === 'INVERSION_RECOGNITION') return '🔎';
                              if (level.type === 'ROMAN_QUIZ') return '🏛️';
                              if (level.type === 'QUIZ') return '❓';
                              if (level.id.includes('scale') || level.id.includes('minor')) return '🪜';
                              return '🎹';
                            };

                            return (
                              <div
                                key={level.id}
                                onClick={() => startLevel(level.id, level)}
                                style={{
                                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                  padding: '14px 16px', background: 'linear-gradient(135deg,#141414,#0b0b0b)',
                                  borderRadius: '16px', border: `1px solid ${record ? '#38bdf844' : '#222'}`,
                                  boxShadow: record ? '0 0 18px #38bdf81a' : 'none',
                                  cursor: 'pointer', transition: 'all 0.1s'
                                }}
                              >
                                {/* Left Side: Icon & Title */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                  <span style={{ fontSize: '22px' }}>
                                    {getIcon()}
                                  </span>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ color: '#fff', fontWeight: 900, fontSize: '12px', letterSpacing: '1px' }}>
                                      {level.label}
                                    </span>
                                    {record && (
                                      <span style={{ color: '#aaa', fontSize: '9px', fontWeight: 900, marginTop: '2px' }}>
                                        BEST: {record.time.toFixed(1)}s
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Right Side: Star rating */}
                                {record && <Stars n={record.stars || 0} />}
                              </div>
                            );
                          })}

                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

            {mainTab === 'REVIEW' && (() => {
              // Everything you've ticked for daily practice — done or not.
              const reviewList = [];
              roadmap.forEach(unit => {
                unit.levels.forEach(level => {
                  if (!isReviewEligible(level)) return;
                  const record = records[level.id];
                  reviewList.push({ ...level, record, done: doneToday(record) });
                });
              });
              const doneCount = reviewList.filter(l => l.done).length;
              const allDone = reviewList.length > 0 && doneCount === reviewList.length;

              // Order: a shuffle (this session) wins, otherwise the chosen sort mode.
              // Array.sort is stable, so ties keep roadmap order.
              const ordered = [...reviewList];
              if (shuffledIds) {
                const rank = (l) => { const i = shuffledIds.indexOf(l.id); return i === -1 ? Infinity : i; };
                ordered.sort((a, b) => rank(a) - rank(b));
              } else if (reviewSort === 'TODO') {
                ordered.sort((a, b) => Number(a.done) - Number(b.done));
              } else if (reviewSort === 'OLDEST') {
                ordered.sort((a, b) => (a.record?.lastPlayed || 0) - (b.record?.lastPlayed || 0));
              }

              if (reviewList.length === 0) {
                return (
                  <div style={{ width: '100%', maxWidth: '400px', textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                    <div style={{ fontSize: '50px' }}>🎯</div>
                    <h2 style={{ color: '#38bdf8', fontSize: '20px', fontWeight: 900, margin: 0, letterSpacing: '1px' }}>
                      BUILD YOUR DAILY LIST
                    </h2>
                    <p style={{ color: '#666', fontSize: '13px', lineHeight: 1.6, margin: 0 }}>
                      Open any drill and tap the ⭐ REVIEW toggle to add it here. Then clear the list each day to build a streak.
                    </p>
                    <button
                      onClick={() => setMainTab('ROADMAP')}
                      style={{ marginTop: '10px', padding: '14px 24px', backgroundColor: '#111', border: '1px solid #222', borderRadius: '16px', color: '#fff', fontSize: '12px', fontWeight: 900, cursor: 'pointer' }}
                    >
                      VIEW ROADMAP
                    </button>
                  </div>
                );
              }

              return (
                <div style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '12px' }}>

                  {/* HEADER SUMMARY */}
                  <div style={{ padding: '10px 5px 10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <h2 style={{ color: '#fbbf24', fontSize: '18px', fontWeight: 900, margin: 0, letterSpacing: '1px' }}>
                        DAILY DRILLS ({doneCount}/{reviewList.length})
                      </h2>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {displayStreak() > 0 && (
                          <span style={{ color: '#fbbf24', fontSize: '13px', fontWeight: 900 }}>
                            🔥 {displayStreak()}
                          </span>
                        )}
                        {(streak.best || 0) > 0 && (
                          <span style={{ color: '#888', fontSize: '11px', fontWeight: 900 }}>
                            BEST 🏆 {streak.best}
                          </span>
                        )}
                      </div>
                    </div>
                    <p style={{ color: '#666', fontSize: '12px', margin: 0, lineHeight: 1.4 }}>
                      Check off every drill each day to build your streak.{(streak.best || 0) > 0 ? ` Your record is ${streak.best} day${streak.best === 1 ? '' : 's'}.` : ''}
                    </p>
                  </div>

                  {/* DAILY PROGRESS */}
                  <div style={{ height: '6px', borderRadius: '3px', backgroundColor: '#1a1a1a', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(doneCount / reviewList.length) * 100}%`, borderRadius: '3px', background: 'linear-gradient(90deg,#fbbf24,#f472b6)', boxShadow: '0 0 12px #f472b6aa', transition: 'width 0.4s ease' }} />
                  </div>

                  {/* ALL DONE BANNER */}
                  {allDone && (
                    <div style={{ padding: '14px 16px', backgroundColor: '#10b98122', border: '1px solid #10b981', borderRadius: '16px', textAlign: 'center' }}>
                      <span style={{ color: '#10b981', fontWeight: 900, fontSize: '13px', letterSpacing: '1px' }}>
                        💯 ALL DONE — STREAK SAFE{displayStreak() > 0 ? ` · 🔥 ${displayStreak()}` : ''}
                      </span>
                    </div>
                  )}

                  {/* ORDER CONTROLS */}
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {[['ROADMAP', 'DEFAULT'], ['TODO', 'TO DO FIRST'], ['OLDEST', 'OLDEST']].map(([mode, label]) => {
                      const active = !shuffledIds && reviewSort === mode;
                      return (
                        <button key={mode} onClick={() => chooseReviewSort(mode)}
                          style={{ padding: '7px 11px', borderRadius: '999px', fontSize: '10px', fontWeight: 900, letterSpacing: '0.5px', cursor: 'pointer',
                            background: active ? 'linear-gradient(90deg,#38bdf8,#7c3aed)' : 'transparent', color: active ? '#fff' : '#888',
                            border: active ? '1px solid transparent' : '1px solid #2a2a2a', boxShadow: active ? '0 0 14px #38bdf866' : 'none' }}>
                          {label}
                        </button>
                      );
                    })}
                    <button onClick={() => setShuffledIds(shuffleList(reviewList.map(l => l.id)))}
                      style={{ marginLeft: 'auto', padding: '7px 11px', borderRadius: '999px', fontSize: '10px', fontWeight: 900, cursor: 'pointer', background: shuffledIds ? 'linear-gradient(90deg,#f472b6,#fbbf24)' : 'transparent', color: shuffledIds ? '#000' : '#fbbf24', border: shuffledIds ? '1px solid transparent' : '1px solid #fbbf2466' }}>
                      🔀 SHUFFLE
                    </button>
                    {shuffledIds && (
                      <button onClick={() => setShuffledIds(null)}
                        style={{ padding: '7px 11px', borderRadius: '999px', fontSize: '10px', fontWeight: 900, cursor: 'pointer', background: 'none', color: '#888', border: '1px solid #2a2a2a' }}>
                        RESET
                      </button>
                    )}
                  </div>

                  {/* DAILY CHECKLIST */}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '10px' }}>
                    {ordered.map((level) => {
                      const getIcon = () => {
                        if (level.type === 'THEORY_GAME') return '🎼'; if (level.type === 'EAR') return '👂';
                        if (level.type === 'CALL_RESPONSE') return '🎧';
                        if (level.type === 'CHORD_ID' || level.type === 'INVERSION_RECOGNITION') return '🔎';
                        if (level.type === 'ROMAN_QUIZ') return '🏛️';
                        if (level.type === 'QUIZ') return '❓';
                        if (level.id.includes('scale') || level.id.includes('minor')) return '🪜';
                        return '🎹';
                      };
                      const accent = level.done ? '#10b981' : '#fbbf24';

                      return (
                        <div
                          key={`review-${level.id}`}
                          onClick={() => startLevel(level.id, level)}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '14px 16px', background: 'linear-gradient(135deg,#141414,#0b0b0b)',
                            borderRadius: '16px', border: `1px solid ${accent}33`,
                            borderLeft: `4px solid ${accent}`,
                            boxShadow: level.done ? 'none' : `0 0 22px ${accent}1f`,
                            cursor: 'pointer', transition: 'opacity 0.3s',
                            opacity: level.done ? 0.6 : 1
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <span style={{ fontSize: '22px' }}>{getIcon()}</span>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ color: '#fff', fontWeight: 900, fontSize: '12px', letterSpacing: '1px' }}>
                                {level.label}
                              </span>
                              {level.record
                                ? <Stars n={level.record.stars || 0} />
                                : <span style={{ color: '#666', fontSize: '9px', fontWeight: 900, marginTop: '2px' }}>NOT YET ATTEMPTED</span>}
                            </div>
                          </div>

                          {/* Satisfying daily checkbox */}
                          <div style={{
                            width: '26px', height: '26px', borderRadius: '50%', flexShrink: 0,
                            border: level.done ? 'none' : '2px solid #444',
                            backgroundColor: level.done ? '#10b981' : 'transparent',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: level.done ? '0 0 12px #10b98188' : 'none',
                            animation: level.done ? 'pop 0.35s ease' : 'none'
                          }}>
                            {level.done && <span style={{ color: '#000', fontWeight: 900, fontSize: '14px' }}>✓</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>
              );
            })()}

          </div>

          {/* BOTTOM NAVIGATION BAR */}
          <div className="nav-glass" style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '412px', height: '74px', display: 'flex', justifyContent: 'space-around', alignItems: 'center', zIndex: 900, paddingBottom: 'env(safe-area-inset-bottom)' }}>

            <button onClick={() => setMainTab('ROADMAP')} style={{ flex: 1, background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
              <span style={{ fontSize: '20px', opacity: mainTab === 'ROADMAP' ? 1 : 0.5 }}>🗺️</span>
              <span style={{ fontSize: '9px', fontWeight: 900, letterSpacing: '0.5px', color: mainTab === 'ROADMAP' ? '#38bdf8' : '#777' }}>ROADMAP</span>
            </button>

            <button onClick={() => setMainTab('REVIEW')} style={{ flex: 1, background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
              <span className="nav-core">🔥</span>
              <span style={{ fontSize: '9px', fontWeight: 900, letterSpacing: '0.5px', color: mainTab === 'REVIEW' ? '#fbbf24' : '#777' }}>REVIEW</span>
            </button>

            <button onClick={() => setShowRecords(true)} style={{ flex: 1, background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
              <span style={{ fontSize: '20px', opacity: 0.6 }}>🏆</span>
              <span style={{ fontSize: '9px', fontWeight: 900, letterSpacing: '0.5px', color: '#777' }}>RECORDS</span>
            </button>

          </div>

        </div>
      )}
    </div>
  );
}