import React, { useState } from 'react';
import { X } from 'lucide-react';

// Hanu, MedRevolve's guide — the friendly robot from the video ads. One warm,
// short guiding line per step. Hanu guides; she never collects anything.
// Talking to a specialist goes through Hanu: she guides first, then
// connects them to the right specialist or person when needed.
export const BOT_LINES = {
  0: 'One tap with Google and you are in.',
  1: 'Your name comes from Google. Nothing to type.',
  2: 'One photo of the passport — I will read it for you.',
  3: 'Just the dates and the city. That is all.',
  4: 'Three quick taps. There are no wrong answers.',
  5: 'We found the best cover for their exact dates.',
  6: 'All done. Your family file is open.',
};

function BotFace() {
  return (
    <svg viewBox="0 0 64 64" className="vg-bob h-14 w-14 shrink-0 sm:h-16 sm:w-16" aria-hidden="true">
      <line x1="32" y1="13" x2="32" y2="7" stroke="#C9A46A" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="5.5" r="3" fill="#C9A46A" className="vg-glow" />
      <rect x="11" y="13" width="42" height="38" rx="15" fill="#4A6741" />
      <rect x="17" y="21" width="30" height="21" rx="10" fill="#F7F5F0" />
      <g className="vg-blink">
        <circle cx="26" cy="30.5" r="2.7" fill="#2D3A2D" />
        <circle cx="38" cy="30.5" r="2.7" fill="#2D3A2D" />
      </g>
      <path d="M28 35.5c1.7 1.7 6.3 1.7 8 0" stroke="#2D3A2D" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <rect x="50" y="26" width="6" height="13" rx="3" fill="#4A6741" className="vg-wave" />
      <rect x="8" y="26" width="6" height="13" rx="3" fill="#4A6741" />
      <rect x="21" y="52" width="22" height="4" rx="2" fill="#E8E0D5" />
    </svg>
  );
}

export default function BotGuide({ step = 0, line }) {
  const [hidden, setHidden] = useState(false);
  const [minimised, setMinimised] = useState(false);
  const text = line || BOT_LINES[step] || BOT_LINES[0];

  if (hidden) return null;

  if (minimised) {
    return (
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => setMinimised(false)}
          aria-label="Show Hanu again"
          className="inline-flex items-center gap-2 rounded-full border border-[#E8E0D5] bg-white/90 px-4 py-2 text-sm font-semibold text-[#4A6741] shadow-sm backdrop-blur-sm"
        >
          <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
            <rect x="11" y="13" width="42" height="38" rx="15" fill="#4A6741" />
            <circle cx="26" cy="30.5" r="2.7" fill="#F7F5F0" />
            <circle cx="38" cy="30.5" r="2.7" fill="#F7F5F0" />
          </svg>
          Show Hanu
        </button>
      </div>
    );
  }

  return (
    <div className="vg-cinema mt-6 rounded-3xl border border-[#E8E0D5] bg-white/90 shadow-sm backdrop-blur-sm">
      <div className="vg-gold-rule rounded-t-3xl" />
      <div className="flex items-start gap-3 p-4 sm:gap-4 sm:p-5">
        <div className="relative shrink-0">
          <div className="vg-halo absolute -inset-3 rounded-full" aria-hidden="true" />
          <BotFace />
        </div>
        <div className="min-w-0 flex-1 pt-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4A6741]">Hanu · Your guide</p>
          <p key={text} className="vg-rise mt-1 text-lg leading-snug text-[#2D3A2D] sm:text-xl" aria-live="polite">
            {text}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            onClick={() => setMinimised(true)}
            aria-label="Minimise Hanu"
            className="rounded-full p-2 text-gray-400 transition-colors hover:bg-[#F7F5F0] hover:text-[#4A6741]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path d="M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setHidden(true)}
            aria-label="Hide the guide for now"
            className="rounded-full p-2 text-gray-400 transition-colors hover:bg-[#F7F5F0] hover:text-[#4A6741]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
