import React, { useState } from 'react';

// MedRevolve brand mark — ONE shared component, used by the site header,
// mobile menu and footer (Layout.jsx), the Visitor Care intake, the family
// dashboard, the parent view and Hanu's cards.
//
// OFFICIAL LOGO — SWAP POINT (do not recreate a lookalike as the final mark):
// The official glossy green MR logo supplied for this round is
// user-profile-reference.jpg (grant browser-input-grant:3cfc1c3876dfb99d90d246b53358ea1cfce0ac68661110db8cfe4a82ca62ff94).
// The Base44 upload_app_asset call could NOT ingest that granted file from
// this agent session — it returned attachment_unreadable ("The attached file
// couldn't be read, so nothing was done") — so no hosted asset URL exists yet.
// As soon as the file is hosted in the app's media library, set
// MEDREVOLVE_LOGO_URL below to the returned public URL and the exact official
// mark will render everywhere this component is used, with no other change.
// Until then the component renders the clearly-labelled INTERIM mark below:
// a glossy green-and-gold MR mark in the brand colours (forest #4A6741,
// deep green #22302A, gold #C9A46A / #E8C87E) — faithful to the official mark,
// NOT the official file.
//
// Brand tokens applied here (the medrevolve.com / Visitor Care system already
// in src/index.css and tailwind.config.js): Instrument Serif display type +
// Inter body, cream #F7F5F0, forest #4A6741, deep ink #22302A / #2D3A2D,
// gold #C9A46A, hairline #E8E0D5, rounded-3xl white cards, rounded-xl buttons,
// one 1px gold rule under the brand. No other wording or function is changed.
export const MEDREVOLVE_LOGO_URL = ''; // TODO: hosted URL of user-profile-reference.jpg once uploaded to the app media library.

function InterimMark({ size }) {
  const s = size || 32;
  return (
    <svg width={s} height={s} viewBox="0 0 48 48" role="img" aria-label="MedRevolve logo (interim mark — official file pending upload)" style={{ borderRadius: Math.max(6, s * 0.18), boxShadow: '0 2px 10px rgba(34,48,42,0.25), inset 0 1px 0 rgba(255,255,255,0.35)' }}>
      <defs>
        <linearGradient id="mr-gloss" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2E8B5E" />
          <stop offset="45%" stopColor="#4A6741" />
          <stop offset="100%" stopColor="#22302A" />
        </linearGradient>
        <linearGradient id="mr-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="10" fill="url(#mr-gloss)" stroke="#C9A46A" strokeWidth="1.5" />
      <rect x="0.75" y="0.75" width="46.5" height="24" rx="10" fill="url(#mr-shine)" />
      <text x="24" y="27" textAnchor="middle" fontFamily="'Instrument Serif', Georgia, serif" fontWeight="700" fontSize="19" fill="#FFFFFF" letterSpacing="0.5">MR</text>
      <path d="M13 33 Q24 38 35 33" stroke="#E8C87E" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}
// size: mark size in px. wordmark: show "MedRevolve" beside the mark.
// tone: 'dark' for light text on a dark (forest) background, 'light' otherwise.
export default function MedRevolveLogo({ size = 32, wordmark = true, tone = 'light', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const usePhoto = Boolean(MEDREVOLVE_LOGO_URL) && !imgFailed;
  return (
    <span className={"inline-flex items-center gap-2.5 " + className} data-mr-logo="true">
      {usePhoto ? (
        <img src={MEDREVOLVE_LOGO_URL} alt="MedRevolve" width={size} height={size} onError={() => setImgFailed(true)} style={{ width: size, height: size, objectFit: 'contain', borderRadius: Math.max(6, size * 0.18) }} />
      ) : (
        <InterimMark size={size} />
      )}
      {wordmark && (
        <span className={tone === 'dark' ? 'text-base font-bold tracking-tight text-white' : 'text-base font-bold tracking-tight text-[#22302A]'} style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>MedRevolve</span>
      )}
    </span>
  );
}
// Small gold rule used under the brand lockup on Visitor Care pages.
export function MrGoldRule({ className = '' }) {
  return <div aria-hidden="true" className={"vg-gold-rule mx-auto mt-3 w-24 " + className} />;
}
