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
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
        <div className="grid gap-8 border-b border-site-line pb-8 md:grid-cols-[1.3fr_1fr] md:items-end">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Options</p>
            <h2 className="mt-3 max-w-xl font-display text-[32px] font-light leading-[1.04] tracking-tight text-site-moss sm:text-[48px]">
              What is available, and how pricing works
            </h2>
          </div>
          <div>
            <p className="text-[13px] leading-relaxed text-site-greige">
              Your clinician decides what, if anything, is prescribed. Your cash price is confirmed before you start and is charged only after
              a clinician approves treatment.
            </p>
            <p className="mt-3 border-t border-site-line pt-3 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-site-moss">
              Gated checkout · no approval, no charge
            </p>
          </div>
        </div>

        <div className="mt-8">
          <CareProducts care={care} />
        </div>

        <p className="mt-8 max-w-3xl border-t border-site-line pt-4 text-[11px] leading-relaxed text-site-greige">
          Compounded medications are not FDA-approved. The FDA does not review them for safety, effectiveness or
          quality. A clinician may prescribe one only when it is appropriate for you and permitted by law. Your cash price is confirmed before you start. It
          shown apply only where listed and exclude taxes.
        </p>
      </div>
    </section>
  );
}