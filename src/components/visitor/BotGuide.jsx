import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Phone, X } from 'lucide-react';
import MedRevolveLogo from '@/components/MedRevolveLogo';

// Hanu — MedRevolve's PERSONAL ASSISTANT for every family member (the sponsor
// and each parent), travelling with them through each screen of the journey,
// not just a help icon. Her voice and the channels underneath her are part of
// her: the Talk to Hanu voice entry (Telugu / Hindi / English), the hosted line
// (877) 999-9062, the help intake and routing — all presented as Hanu's
// channels, configured under her. She guides first, then connects them to the
// right specialist or person when needed (a doctor, wellness, learning, or
// community). Honest label: the talk entry connects to the hosted line; no live
// in-app AI voice conversation is claimed until it is connected.
//
// FIDELITY — the video character (Dec 2026, from the user's own MedRevolve
// video frames): a small TEAL / TURQUOISE round-headed robot, white faceplate,
// big BROWN eyes with lashes, a small ORANGE antenna orb, an ORANGE scarf, a
// glowing round chest light, WHITE hands, arms open in welcome. NOT the old
// green head / gold antenna / gold collar version — that was wrong and is gone.
//
// EXACT IMAGE — SWAP POINT: the actual character crop supplied for this round
// is hanu-character.jpg (grant browser-input-grant:d83b55f6c753d0c0022360e10e239a5ee5996d8c4467aaa86c260acf67cb541e;
// family frame hanu-video-frame-family.jpg, grant browser-input-grant:4f64ff7a241b3a28685a6aee6ea103bd68cfee16314fbae85b879c1e68f9c3c9).
// The Base44 upload_app_asset call could NOT ingest those granted files from
// this agent session — it returned attachment_unreadable — so no hosted asset
// URL exists yet. As soon as hanu-character.jpg is hosted in the app's media
// library, set HANU_IMAGE_URL below to its public URL and her ACTUAL image
// will be used as her portrait in the widget bubble and cards, with no other
// change. Until then BotFace below is a faithful SVG rebuild to the video
// description above — teal, orange scarf, brown lashed eyes, glowing chest light.
//
// Persistence fix: Hanu is rendered with a portal straight onto document.body,
// NOT inside the page's animated (.vg-cinema) containers. A CSS transform on
// an ancestor makes `position: fixed` relative to that ancestor, which is why
// she used to scroll away with the page. Portalled to the body, `fixed` is
// truly viewport-fixed, so she stays in view on every scroll, on every step,
// on the dashboard and on the parent view. Her open / minimised / hidden state
// is remembered in sessionStorage, so changing step never resets her.
// On mobile she starts as a small bubble (never covering the Start or
// Talk-to-a-specialist buttons); the page adds bottom clearance for her.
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

// Exact video character image — set to the hosted asset URL once uploaded.
export const HANU_IMAGE_URL = ''; // TODO: hosted URL of hanu-character.jpg once uploaded to the app media library.

// Hanu's portrait: her actual image when hosted, otherwise the faithful SVG
// rebuild of the video character (teal round head, white faceplate, big brown
// eyes with lashes, orange antenna orb, orange scarf, glowing chest light,
// white hands, arms open in welcome).
export function HanuPortrait({ className }) {
  const [failed, setFailed] = useState(false);
  if (HANU_IMAGE_URL && !failed) {
    return <img src={HANU_IMAGE_URL} alt="Hanu, your personal assistant" onError={() => setFailed(true)} className={className || 'vg-hanu-bob h-14 w-14 shrink-0 rounded-full object-cover sm:h-16 sm:w-16'} />;
  }
  return <BotFace className={className} />;
}
// Faithful SVG rebuild of the video-ad Hanu (see header comment).
export function BotFace({ className }) {
  return (
    <svg viewBox="0 0 64 76" className={className || 'vg-hanu-bob h-14 w-14 shrink-0 sm:h-16 sm:w-16'} aria-hidden="true">
      <defs>
        <radialGradient id="hanu-teal" cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#3EC6BC" />
          <stop offset="55%" stopColor="#1FA8A0" />
          <stop offset="100%" stopColor="#177E78" />
        </radialGradient>
        <radialGradient id="hanu-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#BFF3EE" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#2DD4C8" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* antenna: small orange orb */}
      <line x1="32" y1="12" x2="32" y2="6" stroke="#1FA8A0" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="4.5" r="3.2" fill="#FF8C42" className="vg-glow" />
      <circle cx="32" cy="4.5" r="5" fill="none" stroke="#FF8C42" strokeWidth="1" opacity="0.5" />
      {/* arms open in welcome, white hands */}
      <g className="vg-wave">
        <rect x="50" y="46" width="5.5" height="15" rx="2.75" fill="#1FA8A0" transform="rotate(28 52 52)" />
        <circle cx="58" cy="44" r="3.4" fill="#FFFFFF" stroke="#E8E0D5" strokeWidth="0.8" />
      </g>
      <rect x="8" y="46" width="5.5" height="15" rx="2.75" fill="#1FA8A0" transform="rotate(-28 11 52)" />
      <circle cx="5" cy="44" r="3.4" fill="#FFFFFF" stroke="#E8E0D5" strokeWidth="0.8" />
      {/* body: teal, glowing round chest light */}
      <rect x="18" y="54" width="28" height="18" rx="9" fill="url(#hanu-teal)" />
      <circle cx="32" cy="63" r="7" fill="url(#hanu-glow)" className="vg-glow" />
      <circle cx="32" cy="63" r="3.6" fill="#FFFFFF" />
      <circle cx="32" cy="63" r="3.6" fill="none" stroke="#2DD4C8" strokeWidth="1" />
      {/* orange scarf */}
      <rect x="14" y="46" width="36" height="8" rx="4" fill="#FF8C42" />
      <rect x="14" y="46" width="36" height="8" rx="4" fill="none" stroke="#E86A1C" strokeWidth="0.8" opacity="0.6" />
      <circle cx="40" cy="54" r="3" fill="#FF8C42" />
      {/* round teal head, white faceplate */}
      <circle cx="32" cy="29" r="20" fill="url(#hanu-teal)" />
      <circle cx="32" cy="29" r="20" fill="none" stroke="#C9A46A" strokeWidth="1" opacity="0.55" />
      <rect x="15" y="20" width="34" height="20" rx="10" fill="#FFFFFF" />
      {/* big brown eyes with lashes */}
      <g className="vg-blink">
        <circle cx="25" cy="29" r="3.6" fill="#6B4226" />
        <circle cx="39" cy="29" r="3.6" fill="#6B4226" />
        <circle cx="26" cy="27.8" r="1.2" fill="#FFFFFF" />
        <circle cx="40" cy="27.8" r="1.2" fill="#FFFFFF" />
      </g>
      <path d="M21.5 24.5 l-1.6 -1.8 M25 23.8 l-0.6 -2 M39 23.8 l0.6 -2 M42.5 24.5 l1.6 -1.8" stroke="#6B4226" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="20" cy="35" r="1.7" fill="#F2A0A0" opacity="0.65" />
      <circle cx="44" cy="35" r="1.7" fill="#F2A0A0" opacity="0.65" />
      <path d="M28 35.5c1.6 1.8 6.4 1.8 8 0" stroke="#2D3A2D" strokeWidth="1.7" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function initialMode() {
  try {
    const saved = window.sessionStorage.getItem('hanu-mode');
    if (saved === 'open' || saved === 'minimised' || saved === 'hidden') return saved;
    // Small screens: start as the small bubble so Hanu never covers the
    // Start / Talk-to-a-specialist buttons. Desktop: start open.
    return window.innerWidth < 640 ? 'minimised' : 'open';
  } catch { return 'open'; }
}

export default function BotGuide({ step = 0, line, totalSteps = 7 }) {
  const [mode, setMode] = useState(initialMode);
  const [lang, setLang] = useState('telugu');
  const text = line || BOT_LINES[step] || BOT_LINES[0];
  const done = step >= totalSteps - 1;

  useEffect(() => { try { window.sessionStorage.setItem('hanu-mode', mode); } catch {} }, [mode]);

  if (typeof document === 'undefined') return null;

  const inner = mode === 'hidden' ? (
    <div className="hanu-dock" data-testid="hanu-widget" data-hanu-mode="hidden">
      <button type="button" onClick={() => setMode('open')} className="rounded-full border border-[#E8E0D5] bg-white/95 px-4 py-2 text-sm font-semibold text-[#4A6741] shadow-md">Hanu</button>
    </div>
  ) : mode === 'minimised' ? (
    <div className="hanu-dock" data-testid="hanu-widget" data-hanu-mode="minimised">
      <button type="button" onClick={() => setMode('open')} aria-label="Open Hanu, your guide" className="relative flex items-center gap-2 rounded-full border border-[#E8E0D5] bg-white/95 py-2 pl-2 pr-4 shadow-lg backdrop-blur-sm">
        <span className="absolute inset-0 rounded-full bg-[#C9A46A]/30 vg-halo" aria-hidden="true" />
        <HanuPortrait className="relative h-11 w-11" />
        <span className="relative text-sm font-bold text-[#2D3A2D]">Hanu</span>
      </button>
    </div>
  ) : (
    <div className="hanu-dock hanu-dock-open" data-testid="hanu-widget" data-hanu-mode="open">
      <div className="w-[min(92vw,340px)] rounded-3xl border border-[#E8E0D5] bg-white/95 shadow-xl backdrop-blur-md">
        <div className="vg-gold-rule rounded-t-3xl" />
        <div className="p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="relative shrink-0">
              <div className="vg-halo absolute -inset-3 rounded-full" aria-hidden="true" />
              <HanuPortrait />
            </div>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4A6741]">Hanu · Your personal assistant</p>
              <div className="mt-1"><MedRevolveLogo size={18} wordmark={false} /></div>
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
          <p className="mt-3 text-xs leading-relaxed text-gray-500">Hanu is your personal assistant from the MedRevolve video — she travels with you through every screen, for the sponsor and for each parent. She guides first, then connects you to the right specialist or person when needed: a doctor, wellness, learning, or community. Any problem on the journey? Tell Hanu — she takes a simple help note (what happened, where you are, what you need) and routes it to the right human.</p>
          <div className="mt-4 border-t border-[#E8E0D5] pt-3">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#4A6741]">Talk to Hanu</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TALK_LANGS.map((l) => (
                <button key={l.key} type="button" onClick={() => setLang(l.key)} className={'rounded-full border px-3 py-1.5 text-xs font-bold ' + (lang === l.key ? 'border-[#4A6741] bg-[#F7F5F0] text-[#2D3A2D]' : 'border-gray-200 text-[#5A6B5A]')}>{l.label} · {l.script}</button>
              ))}
            </div>
            <a href="tel:+18779999062" className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#4A6741] px-4 py-3 text-base font-bold text-white hover:bg-[#3D5636]"><Phone className="h-5 w-5" /> Call Hanu · (877) 999-9062</a>
            <p className="mt-2 text-xs leading-relaxed text-gray-500">Hanu guides first, then connects you to the right specialist or person when needed — a doctor, wellness, learning, or community. This connects to MedRevolve's hosted line, (877) 999-9062.</p>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(inner, document.body);
}
