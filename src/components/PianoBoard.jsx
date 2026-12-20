import React from 'react';

// The same on-screen keyboard look as the piano games (PianoGame).
// keys: [{ note, midi, isBlack }] in ascending order. Board boundaries should be white keys.
export default function PianoBoard({ keys, pressed = [], successKeys = [], wrongKey = null, onKey, disabled = false }) {
  // Grey half-keys (ghost) count as half a white key, like the piano games.
  const whiteEquivalents = keys.reduce((n, k) => n + (k.ghost ? 0.5 : k.isBlack ? 0 : 1), 0) || 1;
  const whiteWidth = Math.min(Math.floor(360 / whiteEquivalents), 51);
  const blackWidth = whiteWidth * 0.65;
  const whiteHeight = whiteWidth * 5.5;
  const blackHeight = whiteHeight * 0.57;

  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'flex-start', width: '100%', justifyContent: 'center', pointerEvents: disabled ? 'none' : 'auto' }}>
      {keys.map(key => {
        if (key.ghost) {
          return (
            <div key={key.note} style={{ width: `${whiteWidth / 2}px`, height: `${whiteHeight}px`, flexShrink: 0, backgroundColor: '#bbb', opacity: 0.4, border: '1px solid rgba(0,0,0,0.1)', borderRadius: '0 0 6px 6px', boxSizing: 'border-box' }} />
          );
        }
        const isPressed = pressed.includes(key.midi);
        const isSuccess = successKeys.includes(key.midi);
        const isWrong = wrongKey === key.midi;
        let bg, shadow, glow = 'none';

        if (key.isBlack) { bg = 'linear-gradient(to bottom, #444 0%, #222 10%, #000 100%)'; shadow = isPressed || isWrong ? 'inset 0 2px 4px rgba(255,255,255,0.2)' : '0 4px 4px rgba(0,0,0,0.8)'; }
        else { bg = 'linear-gradient(to bottom, #fff 0%, #f9f9f9 85%, #bbb 100%)'; shadow = isPressed || isWrong ? 'inset 0 4px 8px rgba(0,0,0,0.3)' : '0 8px 12px rgba(0,0,0,0.5)'; }

        if (isSuccess) { bg = 'radial-gradient(circle, #fff 0%, #38bdf8 100%)'; glow = '0 0 40px #38bdf8'; }
        else if (isWrong) { bg = 'radial-gradient(circle at center, #ef4444 0%, #7f1d1d 100%)'; glow = '0 0 30px #ef4444'; }
        else if (isPressed) { bg = 'radial-gradient(circle at center, #fffbeb 0%, #fbbf24 40%, #d97706 100%)'; glow = '0 0 30px rgba(251, 191, 36, 0.9)'; }

        const finalWidth = key.isBlack ? blackWidth : whiteWidth;
        return (
          <button
            key={key.midi}
            data-midi={key.midi}
            onPointerDown={e => { e.preventDefault(); onKey(key.midi); }}
            style={{
              width: `${finalWidth}px`,
              height: key.isBlack ? `${blackHeight}px` : `${whiteHeight}px`,
              zIndex: key.isBlack ? 2 : 1,
              marginLeft: key.isBlack ? `-${blackWidth / 2}px` : '0',
              marginRight: key.isBlack ? `-${blackWidth / 2}px` : '0',
              borderRadius: '0 0 6px 6px', border: '1px solid rgba(0,0,0,0.5)',
              background: bg, boxShadow: shadow, filter: glow !== 'none' ? `drop-shadow(${glow})` : 'none',
              transform: isPressed || isWrong ? 'translateY(8px)' : 'none', transition: 'all 0.05s ease-out',
              outline: 'none', position: 'relative', flexShrink: 0, padding: 0,
            }}
          />
        );
      })}
    </div>
  );
}
