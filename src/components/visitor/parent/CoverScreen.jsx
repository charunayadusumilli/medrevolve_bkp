import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { CARD, H, SUB, LABEL, pretty } from './parentUi';
import CoverageBenefits from '../CoverageBenefits';

export default function CoverScreen({ cover }) {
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
          <p className="mt-4 text-2xl font-bold leading-snug text-[#2D3A2D]">Covered {cover.cover_from ? pretty(cover.cover_from) : '—'}{cover.cover_to ? ' to ' + pretty(cover.cover_to) : ''}</p>
        )}
        {cover.card_url && (
          <figure className="mt-5">
            <img src={cover.card_url} alt="Your insurance card" className="w-full rounded-2xl border border-[#E8E0D5]" />
            <figcaption className="mt-3 text-center text-xl font-bold leading-snug text-[#2D3A2D]">Show this card at the hospital or clinic</figcaption>
          </figure>
        )}
        <CoverageBenefits coverage={cover.coverage} planName={cover.plan_name} certificateNumber={cover.policy_number} coverFrom={cover.cover_from} coverTo={cover.cover_to} large />
      </div>
    </div>
  );
}