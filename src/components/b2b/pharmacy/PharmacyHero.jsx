import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import OrderFlow from './OrderFlow';
import { QUOTE_HREF, PHARMACY_HREF } from '@/lib/partner/pharmacyIntegration';

export default function PharmacyHero() {
  return (
    <section className="relative overflow-hidden bg-site-moss text-site-cream">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#22302A] via-[#22302A] to-[#1F2D27]" />
      <div className="pointer-events-none absolute -right-28 -top-24 h-80 w-80 rounded-full bg-site-rust/25 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-site-rust/10 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 md:pb-20 md:pt-20">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          MedRevolve · Platform service 04
        </p>

        <h1 className="mt-4 max-w-3xl font-display text-[36px] leading-[1.05] tracking-tight sm:text-[58px]">
          Pharmacy fulfillment,
          <span className="mt-1 block italic text-site-rust">connected under your brand.</span>
        </h1>

        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-site-cream/70">
          Pharmacy connectivity, catalog and pricing sync, order routing and status callbacks, with lot
          and inventory visibility. One fixed setup fee.
        </p>

        <p className="mt-6 inline-flex border border-site-cream/25 px-4 py-2 font-mono text-[11px] tracking-wide text-site-cream/80">
          Pharmacy integration · $799 one-time
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            to={QUOTE_HREF}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-site-cream px-6 py-3 text-[13px] font-semibold text-site-moss transition-opacity hover:opacity-90"
          >
            Start intake: quote this first <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to={PHARMACY_HREF}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-site-cream/30 px-6 py-3 text-[13px] font-semibold text-site-cream transition-colors hover:border-site-cream/60"
          >
            Are you a pharmacy? Apply to partner
          </Link>
        </div>

        <p className="mt-4 text-[11.5px] text-site-cream/50">
          Intake first. No card required. Nothing is charged to get your quote.
        </p>

        <OrderFlow />
      </div>
    </section>
  );
}