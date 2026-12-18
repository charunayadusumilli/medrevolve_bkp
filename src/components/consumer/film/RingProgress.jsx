import React from 'react';

/**
 * Ring progress indicator. Hairline track, one accent arc.
 * Used for chapter position and for the intake progress.
 */
export default function RingProgress({ value = 0, size = 48, label = '', tone = 'rust' }) {
  const clamped = Math.min(1, Math.max(0, Number(value) || 0));
  const stroke = 1.25;
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped);
  const accent = tone === 'cream' ? 'text-site-cream' : 'text-site-rust';

  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="absolute inset-0">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="text-site-line" stroke="currentColor" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="currentColor"
          className={accent}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      {label && <span className="relative font-mono text-[10px] font-semibold tracking-[0.08em]">{label}</span>}
    </span>
  );
}