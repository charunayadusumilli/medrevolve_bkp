import React from 'react';
import { ShieldCheck, CheckCircle2, Download } from 'lucide-react';
import { CARD, H, SUB, LABEL, pretty, prettyLong } from './parentUi';
import CoverageBenefits from '../CoverageBenefits';
import { downloadFile } from '@/lib/downloadFile';

// The file stores the name surname first, in capitals (the card prints "PADAIPETTU, USHA").
// Show it the way the person is addressed: first name first, in title case.
function displayName(v) {
  const words = String(v || '').trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return words.join('');
  const given = words.pop();
  return [given, ...words]
    .join(' ')
    .replace(/\S+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

export default function CoverScreen({ cover, name }) {
  if (cover.status !== 'active') {
    return (
      <div className="vg-rise">
        <h1 className={H}>Your cover</h1>
        <p className={SUB}>Your health cover for the trip is being arranged.</p>
        <div className={`mt-6 ${CARD}`}>
          <ShieldCheck className="h-12 w-12 text-[#4A6741]" />
          <p className="mt-4 text-2xl font-bold leading-snug text-[#2D3A2D]">Your cover is being arranged.</p>
          <p className="mt-3 text-lg leading-relaxed text-[#5A6B5A]">
            Your family is taking care of it now. You do not need to do anything.
          </p>
          <p className="mt-3 text-lg leading-relaxed text-[#5A6B5A]">
            When it is ready, your card will show on this page, so you can show it at a doctor or a hospital.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="vg-rise">
      <h1 className={H}>Your cover</h1>
      <p className={SUB}>Your health cover is in place for your stay.</p>
      <div className={`mt-6 ${CARD}`}>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-6 w-6 text-[#4A6741]" />
          <p className={LABEL}>In place</p>
        </div>
        {cover.plan_name && <p className="mt-3 text-2xl font-bold leading-snug text-[#2D3A2D]">{cover.plan_name}</p>}
        {cover.carrier && <p className="mt-1 text-lg text-[#5A6B5A]">{cover.carrier}</p>}
        {cover.policy_number && (
          <div className="mt-5 rounded-2xl bg-[#F7F5F0] p-5">
            <p className={LABEL}>Policy number</p>
            <p className="mt-1 break-all text-2xl font-bold tracking-wide text-[#2D3A2D]">{cover.policy_number}</p>
          </div>
        )}
        {cover.valid_to && <p className="mt-4 text-lg text-[#5A6B5A]">Covered until {pretty(cover.valid_to)}</p>}
        {(cover.cover_from || cover.cover_to) && (
          <p className="mt-4 text-2xl font-bold leading-snug text-[#2D3A2D]">Covered {cover.cover_from ? prettyLong(cover.cover_from) : '—'}{cover.cover_to ? ' to ' + prettyLong(cover.cover_to) : ''}</p>
        )}
        {name && <p className="mt-6 text-3xl font-bold leading-tight text-[#2D3A2D]">{displayName(name)}</p>}
        {cover.card_url && (
          <figure className="mt-5">
            <button type="button" onClick={() => downloadFile(cover.card_url, 'MedRevolve-insurance-card')} aria-label="Tap the card to download it" className="relative block w-full overflow-hidden rounded-2xl border-2 border-[#4A6741]">
              <img src={cover.card_url} alt="Your insurance card" className="w-full" />
              <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-2 rounded-full bg-[#4A6741] px-4 py-2 text-lg font-bold text-white shadow"><Download className="h-5 w-5" /> Download</span>
            </button>
            <figcaption className="mt-3 text-center text-xl font-bold leading-snug text-[#2D3A2D]">Show this card at the hospital or clinic</figcaption>
            <p className="mt-3 flex items-center justify-center gap-2 text-center text-xl font-bold leading-snug text-[#4A6741]"><Download className="h-6 w-6 shrink-0" /> Tap the card to download it</p>
          </figure>
        )}
        <CoverageBenefits coverage={cover.coverage} planName={cover.plan_name} certificateNumber={cover.policy_number} coverFrom={cover.cover_from} coverTo={cover.cover_to} large />
      </div>
    </div>
  );
}