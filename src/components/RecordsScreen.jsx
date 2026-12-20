import React, { useState } from 'react';
import { roadmap } from '../data/roadmap';

const coolBlue = '#38bdf8';

export default function RecordsScreen({ records, onClose }) {
  const [sortBy, setSortBy] = useState('time'); // 'time' | 'stars' | 'recent'

  // Gather every attempted exercise
  const rows = [];
  roadmap.forEach(unit => {
    unit.levels.forEach(level => {
      if (level.break || level.type === 'THEORY') return;
      const r = records[level.id];
      if (!r) return;
      rows.push({ label: level.label, unit: unit.title, time: r.time, stars: r.stars || 0, lastPlayed: r.lastPlayed || 0 });
    });
  });

  rows.sort((a, b) => {
    if (sortBy === 'stars') return a.stars - b.stars || b.time - a.time;
    if (sortBy === 'recent') return b.lastPlayed - a.lastPlayed;
    return b.time - a.time; // longest first — surfaces outliers
  });

  const [now] = useState(() => Date.now());
  const maxTime = Math.max(1, ...rows.map(r => r.time));
  const daysAgo = (t) => {
    if (!t) return '—';
    const d = Math.floor((now - t) / 86400000);
    return d === 0 ? 'today' : d === 1 ? '1d' : `${d}d`;
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.header}>
        <button onClick={onClose} style={styles.iconBtn}>✕</button>
        <span style={{ color: coolBlue, fontWeight: 900, letterSpacing: '2px', fontSize: '13px' }}>RECORDS</span>
        <div style={{ width: '34px' }} />
      </div>

      <div style={styles.sortRow}>
        {[['time', 'LONGEST'], ['stars', 'FEWEST ★'], ['recent', 'RECENT']].map(([k, lbl]) => (
          <button key={k} onClick={() => setSortBy(k)}
            style={{ ...styles.sortBtn, background: sortBy === k ? coolBlue : 'transparent', color: sortBy === k ? '#000' : coolBlue }}>
            {lbl}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <p style={{ color: '#666', textAlign: 'center', padding: '40px 20px', fontSize: '13px' }}>
          No records yet — play some drills and they'll show up here.
        </p>
      ) : (
        <div style={styles.table}>
          <div style={{ ...styles.tr, borderBottom: '1px solid #333', position: 'sticky', top: 0, background: '#0d0d0d' }}>
            <span style={{ ...styles.th, flex: 1 }}>EXERCISE</span>
            <span style={{ ...styles.th, width: '64px', textAlign: 'right' }}>BEST</span>
            <span style={{ ...styles.th, width: '70px', textAlign: 'right' }}>★</span>
            <span style={{ ...styles.th, width: '44px', textAlign: 'right' }}>SEEN</span>
          </div>
          {rows.map((r, i) => (
            <div key={i} style={styles.tr}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: '#fff', fontWeight: 900, fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.label}</div>
                {/* time bar to eyeball outliers */}
                <div style={{ height: '3px', marginTop: '4px', borderRadius: '2px', background: '#1a1a1a' }}>
                  <div style={{ height: '100%', width: `${(r.time / maxTime) * 100}%`, background: r.time > maxTime * 0.66 ? '#ef4444' : coolBlue, borderRadius: '2px' }} />
                </div>
              </div>
              <span style={{ width: '64px', textAlign: 'right', color: r.time > maxTime * 0.66 ? '#ef4444' : '#ddd', fontWeight: 900, fontSize: '13px', fontVariantNumeric: 'tabular-nums' }}>{r.time.toFixed(1)}s</span>
              <span style={{ width: '70px', textAlign: 'right', color: '#fbbf24', fontSize: '11px' }}>{'★'.repeat(r.stars)}<span style={{ color: '#333' }}>{'★'.repeat(5 - r.stars)}</span></span>
              <span style={{ width: '44px', textAlign: 'right', color: '#666', fontSize: '10px', fontWeight: 900 }}>{daysAgo(r.lastPlayed)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  // Solid base colour under the gradient: the gradient is see-through at the top, which let the app show through.
  overlay: { position: 'fixed', inset: 0, width: '100vw', height: '100dvh', backgroundColor: '#07070c', background: 'radial-gradient(120% 60% at 50% -10%, rgba(124,58,237,0.22) 0%, rgba(56,189,248,0.08) 34%, #07070c 66%)', zIndex: 9998, display: 'flex', flexDirection: 'column' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #1a1a1a' },
  iconBtn: { background: 'none', border: '2px solid #444', color: '#ccc', width: '34px', height: '34px', borderRadius: '8px', fontWeight: 900, cursor: 'pointer', fontSize: '14px' },
  sortRow: { display: 'flex', gap: '8px', padding: '12px 16px' },
  sortBtn: { border: `1.5px solid ${coolBlue}`, borderRadius: '10px', padding: '7px 12px', fontWeight: 900, fontSize: '10px', letterSpacing: '0.5px', cursor: 'pointer' },
  table: { flex: 1, overflowY: 'auto', padding: '0 16px 24px' },
  tr: { display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 0', borderBottom: '1px solid #161616' },
  th: { color: '#666', fontSize: '9px', fontWeight: 900, letterSpacing: '1px' }
};
