import React, { useEffect } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { INTENT_TO_LANE } from '@/lib/consumer/lanes';
import AudienceTabs from '@/components/consumer/film/AudienceTabs';
import TrustFramework from '@/components/consumer/film/TrustFramework'; import ConsumerCapture from '@/components/consumer/ConsumerCapture';
import CircleArrow from '@/components/consumer/film/CircleArrow';
import { applyStoreSeo } from '@/lib/storefront/seo';

export default function CareIndex() {
  const [params] = useSearchParams();
  const target = INTENT_TO_LANE[params.get('goal') || ''];

  useEffect(() => {
    applyStoreSeo({
      title: 'Care lanes | MedRevolve',
      description:
        'Men’s health, women’s health, weight care, longevity, sexual health, hair and skin. A licensed clinician decides what is appropriate in your state.',
      path: '/care',
    });
  }, []);

  // Ad and social traffic arrives with an intent. Send it into the right lane.
  if (target) return <Navigate to={`/care/${target}`} replace />;

  return (
    <>
      <section className="relative overflow-hidden bg-site-moss text-site-cream">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 h-[560px] w-[560px] rounded-full bg-site-rust/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-20 sm:px-8 md:pb-20 md:pt-28">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-site-cream/55">MedRevolve care</p>
          <h1 className="mt-6 max-w-3xl font-display text-[44px] font-light leading-[0.97] tracking-tight sm:text-[76px] lg:text-[92px]">
            Every door leads to the same first step.
          </h1>
          <div className="mt-10 grid gap-6 border-t border-site-cream/20 pt-7 sm:grid-cols-[1.5fr_auto] sm:items-end">
            <p className="max-w-xl text-[15px] font-light leading-relaxed text-site-cream/70">
              Come in through the door that sounds like your life. Each lane has its own questions, its own review
              path and its own follow-up. Nothing is charged until a clinician approves treatment.
            </p>
            <div className="flex items-center gap-5">
              <a href="#lanes" className="text-[13px] font-semibold text-site-cream underline decoration-site-cream/40 underline-offset-4">
                Choose a lane
              </a>
              <CircleArrow href="#lanes" label="Choose a lane" tone="cream" size={60} />
            </div>
          </div>
        </div>
      </section>

      <div id="lanes">
        <AudienceTabs />
      </div>

      <TrustFramework /> <ConsumerCapture source="care-page" />

      <section className="border-b border-site-line bg-site-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-12 sm:px-8">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-rust">Clinic &amp; B2B</p>
            <h2 className="mt-3 max-w-lg font-display text-[28px] font-light leading-tight tracking-tight text-site-moss sm:text-[38px]">
              Run your own platform on the same system.
            </h2>
            <p className="mt-2 max-w-md text-[13px] leading-relaxed text-site-greige">
              White-label launches, patients, orders and payouts live on the operator site. Accounts come first;
              checkout comes after.
            </p>
          </div>
          <a
            href="https://medrevolveb2b.com/services"
            className="inline-flex items-center gap-2 border-b border-site-moss pb-1 text-[13px] font-semibold text-site-moss"
          >
            Go to the operator site <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      <p className="mx-auto max-w-7xl px-5 py-8 text-[11px] leading-relaxed text-site-greige sm:px-8">
        Eligibility and prescribing are clinical decisions. Not every patient is approved and no outcome is
        guaranteed. Compounded medications are not FDA-approved. Cash price confirmed first apply only where listed.
      </p>
    </>
  );
}