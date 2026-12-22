import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';

export const CONTINUATION_COPY =
  'Send us your current protocol details so a licensed clinician can review your history and map your continuation plan seamlessly at MedRevolve.';

/**
 * Callout for patients already on a GLP-1 or longevity protocol elsewhere.
 * Continuation is always subject to clinician review, and no prescription is promised.
 */
export default function StartOrContinue() {
  return (
    <section className="border-b border-site-line bg-site-moss text-site-cream">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1.15fr_0.85fr] md:items-center md:py-16">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">
            Start or Continue Your Journey
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-[30px] font-light leading-[1.06] tracking-tight sm:text-[42px]">
            Already taking a GLP-1 or another protocol?
          </h2>
          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-site-cream/75">{CONTINUATION_COPY}</p>
          <p className="mt-4 max-w-xl text-[11.5px] leading-relaxed text-site-cream/55">
            Continuation is subject to licensed clinician review. A prescription is never guaranteed, and nothing is
            charged before a clinician approves treatment.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <a
            href="#start"
            className="inline-flex min-h-[56px] items-center justify-between gap-3 rounded-full bg-site-cream px-6 text-[14px] font-semibold text-site-moss transition-opacity hover:opacity-90"
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Send your current protocol
            </span>
            <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            to="/assessment/weight-loss"
            className="inline-flex min-h-[52px] items-center justify-between gap-3 rounded-full border border-site-cream/35 px-6 text-[13.5px] font-semibold text-site-cream transition-colors hover:border-site-cream"
          >
            New to treatment? Start the eligibility check
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}