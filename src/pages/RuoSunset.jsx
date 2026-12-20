import React from 'react';
import { ArrowUpRight } from 'lucide-react';

/** Shown on medrevolveruo.com. Research-use supply is no longer offered on any domain. */
export default function RuoSunset() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-site-cream px-5">
      <div className="w-full max-w-lg rounded-2xl border border-site-line bg-site-surface p-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-site-rust">
          MedRevolve Corporation
        </p>
        <h1 className="mt-3 font-display text-[30px] leading-tight text-site-moss">
          Research-use supply is no longer available
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-site-greige">
          MedRevolve Corporation has discontinued its research-use-only catalog. Nothing on this
          domain is for sale, and no research materials are sold through our patient or clinic sites.
        </p>
        <p className="mt-4 text-[14px] leading-relaxed text-site-greige">
          Patients can find care at{' '}
          <a href="https://medrevolve.com" className="font-semibold text-site-moss underline underline-offset-4">
            medrevolve.com
          </a>
          . Clinics and operators can find the platform at{' '}
          <a href="https://medrevolveb2b.com" className="font-semibold text-site-moss underline underline-offset-4">
            medrevolveb2b.com
          </a>
          .
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="https://medrevolve.com"
            className="inline-flex items-center gap-2 rounded-full bg-site-moss px-5 py-2.5 text-[13px] font-semibold text-site-cream"
          >
            Patient site <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href="https://medrevolveb2b.com"
            className="inline-flex items-center gap-2 rounded-full border border-site-moss px-5 py-2.5 text-[13px] font-semibold text-site-moss"
          >
            Clinic site <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href="tel:+18336337385"
            className="inline-flex items-center gap-2 rounded-full border border-site-moss px-5 py-2.5 text-[13px] font-semibold text-site-moss"
          >
            Call 833-MED-REV5
          </a>
        </div>
      </div>
    </div>
  );
}