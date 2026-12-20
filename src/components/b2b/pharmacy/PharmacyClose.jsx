import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { B2B_CONTACT } from '@/lib/partner/offerings';
import { QUOTE_HREF_CLOSE, PHARMACY_HREF_CLOSE } from '@/lib/partner/pharmacyIntegration';

const LEGAL = [
  { label: 'Terms', to: '/Terms' },
  { label: 'Privacy', to: '/Privacy' },
  { label: 'Refund Policy', to: '/RefundPolicy' },
  { label: 'Medical Disclaimer', to: '/MedicalDisclaimer' },
];

export default function PharmacyClose() {
  return (
    <section className="relative overflow-hidden bg-site-moss text-site-cream">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#22302A] to-[#1F2D27]" />
      <div className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-site-rust/20 blur-[90px]" />

      <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <h2 className="max-w-2xl font-display text-[30px] leading-tight tracking-tight sm:text-[42px]">
          Start with intake.
          <span className="mt-1 block italic text-site-rust">We’ll quote pharmacy integration first.</span>
        </h2>
        <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-site-cream/60">
          No card is required for a quote. Nothing is charged until a written scope is agreed.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            to={QUOTE_HREF_CLOSE}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-site-cream px-6 py-3 text-[13px] font-semibold text-site-moss transition-opacity hover:opacity-90"
          >
            Start intake <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to={PHARMACY_HREF_CLOSE}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-site-cream/30 px-6 py-3 text-[13px] font-semibold text-site-cream transition-colors hover:border-site-cream/60"
          >
            Are you a pharmacy? Apply to partner
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-site-cream/10 pt-6">
          <a href={`tel:${B2B_CONTACT.phoneTel}`} className="font-mono text-[15px] font-semibold underline decoration-site-cream/30 underline-offset-4">
            {B2B_CONTACT.phoneDisplay}
          </a>
          <a href={`mailto:${B2B_CONTACT.email}`} className="text-[13px] underline decoration-site-cream/30 underline-offset-4">
            {B2B_CONTACT.email}
          </a>
        </div>

        <p className="mt-6 max-w-4xl text-[11px] leading-relaxed text-site-cream/40">
          MedRevolve Corporation provides platform and business services. MedRevolve is not a pharmacy, does not
          practice medicine and does not dispense medication. Clinical services are delivered by independently
          licensed providers and pharmacy fulfillment by state-licensed partners under written agreements.
          Compounded medications are not FDA-approved. Prices are one-time setup fees in USD, excluding taxes.
          Intake comes first and nothing is charged to get a quote. Merchant account approval is decided by the
          processor. LegitScript approval is not guaranteed.
        </p>

        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
          {LEGAL.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                className="text-[11.5px] text-site-cream/50 underline decoration-transparent underline-offset-4 transition-colors hover:text-site-cream hover:decoration-site-cream/40"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}