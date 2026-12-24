import React, { useState } from 'react';
import { Phone, X } from 'lucide-react';

// Hanu, MedRevolve's guide — the friendly robot from the video ads, now a
// persistent widget for Visitor Care, her home product. Hanu moves WITH the
// user, screen by screen: she stays present across every step and the
// dashboard, animates as the screen changes, talks (her line per step,
// with the talk/voice entry in Telugu / Hindi / English), points the way
// and celebrates progress. She never blocks content or buttons — she sits
// in a corner, is minimisable for quiet, and can be hidden. Hanu guides
// first, then connects them to the right specialist or person when needed.
export const BOT_LINES = {
  0: 'One tap with Google and you are in.',
  1: 'Your name comes from Google. Nothing to type.',
  2: 'One photo of the passport — I will read it for you.',
  3: 'Just the dates and the city. That is all.',
  4: 'Three quick taps. There are no wrong answers.',
  5: 'We found the best cover for their exact dates.',
  6: 'All done. Your family file is open.',
};

const TALK_LANGS = [
  { key: 'telugu', label: 'Telugu', script: 'తెలుగు' },
  { key: 'hindi', label: 'Hindi', script: 'हिन्दी' },
  { key: 'english', label: 'English', script: 'English' },
];

function BotFace({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={className || 'vg-bob h-14 w-14 shrink-0 sm:h-16 sm:w-16'} aria-hidden="true">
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

export default function BotGuide({ step = 0, line, totalSteps = 7 }) {
  const [mode, setMode] = useState('open');
  const [lang, setLang] = useState('telugu');
  const text = line || BOT_LINES[step] || BOT_LINES[0];
  const done = step >= totalSteps - 1;

  if (mode === 'hidden') {
    return (
      <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
        <button type="button" onClick={() => setMode('open')} className="rounded-full border border-[#E8E0D5] bg-white/95 px-4 py-2 text-sm font-semibold text-[#4A6741] shadow-md">Hanu</button>
      </div>
    );
  }

  if (mode === 'minimised') {
    return (
      <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
        <button type="button" onClick={() => setMode('open')} aria-label="Open Hanu, your guide" className="relative flex items-center gap-2 rounded-full border border-[#E8E0D5] bg-white/95 py-2 pl-2 pr-4 shadow-lg backdrop-blur-sm">
          <span className="absolute inset-0 rounded-full bg-[#C9A46A]/30 vg-halo" aria-hidden="true" />
          <BotFace className="relative h-11 w-11" />
          <span className="relative text-sm font-bold text-[#2D3A2D]">Hanu</span>
        </button>
      </div>
    );
  }

  return (
    <div key={step} className="vg-cinema fixed bottom-4 right-4 z-50 w-[min(92vw,340px)] sm:bottom-6 sm:right-6">
      <div className="rounded-3xl border border-[#E8E0D5] bg-white/95 shadow-xl backdrop-blur-md">
        <div className="vg-gold-rule rounded-t-3xl" />
        <div className="p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="relative shrink-0">
              <div className="vg-halo absolute -inset-3 rounded-full" aria-hidden="true" />
              <BotFace />
            </div>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4A6741]">Hanu · Your guide</p>
              <p key={text} className="vg-rise mt-1 text-lg leading-snug text-[#2D3A2D]" aria-live="polite">{text}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-1">
              <button type="button" onClick={() => setMode('minimised')} aria-label="Minimise Hanu" className="rounded-full p-2 text-gray-400 transition-colors hover:bg-[#F7F5F0] hover:text-[#4A6741]"><svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg></button>
              <button type="button" onClick={() => setMode('hidden')} aria-label="Hide Hanu for now" className="rounded-full p-2 text-gray-400 transition-colors hover:bg-[#F7F5F0] hover:text-[#4A6741]"><X className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E8E0D5]"><div className="h-full rounded-full bg-[#4A6741] transition-all duration-700 ease-out" style={{ width: ((Math.min(step + 1, totalSteps) / totalSteps) * 100) + '%' }} /></div>
            <span className="text-xs font-semibold text-[#5A6B5A]">{done ? 'All done — well done!' : 'Step ' + (step + 1) + ' of ' + totalSteps}</span>
          </div>
          <div className="mt-4 border-t border-[#E8E0D5] pt-3">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#4A6741]">Talk to Hanu</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TALK_LANGS.map((l) => (
                <button key={l.key} type="button" onClick={() => setLang(l.key)} className={'rounded-full border px-3 py-1.5 text-xs font-bold ' + (lang === l.key ? 'border-[#4A6741] bg-[#F7F5F0] text-[#2D3A2D]' : 'border-gray-200 text-[#5A6B5A]')}>{l.label} · {l.script}</button>
              ))}
            </div>
            <a href="tel:+18336337385" className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#4A6741] px-4 py-3 text-base font-bold text-white hover:bg-[#3D5636]"><Phone className="h-5 w-5" /> Call Hanu · (833) 633-7385</a>
            <p className="mt-2 text-xs leading-relaxed text-gray-500">Hanu guides first, then connects you to the right specialist or person when needed — a doctor, wellness, learning, or community. This connects to MedRevolve's hosted line, (833) 633-7385.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
