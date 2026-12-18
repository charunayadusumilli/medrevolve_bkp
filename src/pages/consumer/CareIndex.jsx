import React, { useEffect } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { LANES, INTENT_TO_LANE } from '@/lib/consumer/lanes';
import { applyStoreSeo } from '@/lib/storefront/seo';

export default function CareIndex() {
  const [params] = useSearchParams();
  const target = INTENT_TO_LANE[params.get('goal') || ''];

  useEffect(() => {
    applyStoreSeo({
      title: 'Care lanes | MedRevolve',
      description: 'Choose where to start: men’s health, women’s health, weight care, longevity, sexual health, hair or skin. A clinician decides what is appropriate.',
      path: '/care',
    });
  }, []);

  // Ad and social traffic arrives with an intent. Send it into the right lane.
  if (target) return <Navigate to={`/care/${target}`} replace />;

  return (
    <>
      <section className="bg-site-moss text-site-cream">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-site-cream/60">Care lanes</p>
          <h1 className="mt-4 max-w-2xl font-display text-[38px] leading-[1.03] tracking-tight sm:text-[56px]">
            Where would you like to start?
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-site-cream/70">
            Each lane has its own questions, its own review path and its own follow-up. Nothing is charged until a
            clinician approves treatment.
          </p>
        </div>
      </section>

      <section className="border-b border-site-line bg-site-cream">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LANES.map((lane) => (
              <Link
                key={lane.slug}
                to={`/care/${lane.slug}`}
                className="group flex flex-col rounded-2xl border border-site-line bg-site-surface p-6 transition-colors hover:border-site-rust"
              >
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">{lane.kicker}</p>
                <h2 className="mt-3 font-display text-[24px] leading-tight tracking-tight text-site-moss">{lane.label}</h2>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-site-greige">{lane.sub}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-site-moss">
                  Enter this lane <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}

            <a
              href="https://medrevolveb2b.com/services"
              className="flex flex-col rounded-2xl border border-dashed border-site-line p-6 transition-colors hover:border-site-rust"
            >
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-rust">Clinic &amp; B2B</p>
              <h2 className="mt-3 font-display text-[24px] leading-tight tracking-tight text-site-moss">Run your own platform</h2>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-site-greige">
                White-label telehealth for clinics and operators: launches, patients, orders and payouts.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-site-moss">
                Go to the operator site <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>

          <p className="mt-8 max-w-3xl text-[11px] leading-relaxed text-site-greige">
            Eligibility and prescribing are clinical decisions. Not every patient is approved and no outcome is
            guaranteed. Compounded medications are not FDA-approved. Prices shown apply only where listed.
          </p>
        </div>
      </section>
    </>
  );
}