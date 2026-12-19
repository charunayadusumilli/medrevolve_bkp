import React from 'react';
import { HeartPulse, Store, Stethoscope, Pill, Megaphone, ShieldCheck, LifeBuoy } from 'lucide-react';

const GLYPHS = {
  heart: HeartPulse,
  store: Store,
  stethoscope: Stethoscope,
  pill: Pill,
  megaphone: Megaphone,
  shield: ShieldCheck,
  life: LifeBuoy,
};

/**
 * One consistent Nova face per segment: a gradient disc with the segment glyph.
 * Same avatar in the floating widget, the chat header and portal cards.
 */
export default function NovaAvatar({ segment, size = 44, className = '' }) {
  const Glyph = GLYPHS[segment?.glyph] || LifeBuoy;
  const id = `nova-${segment?.id || 'support'}`;
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(140deg, ${segment?.accent || '#2D3A2D'} 0%, ${segment?.accentSoft || '#4A6741'} 100%)`,
        boxShadow: `0 6px 18px ${segment?.accent || '#2D3A2D'}40`,
      }}
      aria-hidden="true"
    >
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.7" />
          </linearGradient>
        </defs>
      </svg>
      <Glyph
        className="relative"
        style={{ width: size * 0.46, height: size * 0.46, color: '#fff' }}
        strokeWidth={1.8}
      />
      <span
        className="absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full border-2 border-white bg-white font-mono font-bold text-site-moss"
        style={{ width: size * 0.42, height: size * 0.42, fontSize: size * 0.17 }}
      >
        {segment?.initials || 'NV'}
      </span>
    </span>
  );
}