import React, { useMemo } from 'react';
import CareProducts from '@/components/consumer/care/CareProducts';

/**
 * Prices are read from the live catalog only. Payment stays closed until a
 * clinician approves treatment — this section never promises a prescription.
 */
export default function GatedPricing({ lane }) {
  const care = useMemo(() => ({ slug: lane.slug, brand: [], other: lane.products }), [lane]);

  return (
    <section id="options" className="border-t border-site-line bg-site-surface">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Options</p>
            <h2 className="mt-3 font-display text-[28px] leading-tight tracking-tight text-site-moss sm:text-[38px]">
              What is available, and what it costs
            </h2>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-site-greige">
              Your clinician decides what, if anything, is prescribed. Prices are cash-pay and are charged only after
              a clinician approves treatment.
            </p>
          </div>
          <div className="rounded-2xl border border-site-line bg-site-cream px-4 py-3 text-[12px] leading-relaxed text-site-greige">
            <span className="font-semibold text-site-moss">Gated checkout.</span> No approval, no charge.
          </div>
        </div>

        <div className="mt-8">
          <CareProducts care={care} />
        </div>

        <p className="mt-6 max-w-3xl text-[11px] leading-relaxed text-site-greige">
          Compounded medications are not FDA-approved. The FDA does not review them for safety, effectiveness or
          quality. A clinician may prescribe one only when it is appropriate for you and permitted by law. Prices
          shown apply only where listed and exclude taxes.
        </p>
      </div>
    </section>
  );
}