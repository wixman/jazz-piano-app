import React from 'react';

// Small checkbox pill shown at the top of each game.
// Checked = this skill is included in the REVIEW tab's daily drills.
export default function ReviewToggle({ checked, onToggle }) {
  const gold = '#fbbf24';
  return (
    <button
      onClick={onToggle}
      title={checked ? 'Included in review — tap to exclude' : 'Excluded from review — tap to include'}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        background: 'none',
        border: `1.5px solid ${checked ? gold : '#444'}`,
        borderRadius: '4px', padding: '5px 10px', cursor: 'pointer'
      }}
    >
      <div style={{
        width: '12px', height: '12px', borderRadius: '3px',
        border: `1.5px solid ${checked ? gold : '#555'}`,
        backgroundColor: checked ? gold : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#000', fontSize: '9px', fontWeight: 900, lineHeight: 1
      }}>
        {checked ? '✓' : ''}
      </div>
      <span style={{ color: checked ? gold : '#555', fontSize: '9px', fontWeight: 900, letterSpacing: '1px' }}>
        REVIEW
      </span>
    </button>
  );
}
