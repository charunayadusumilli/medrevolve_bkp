import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import CareHero from '@/components/consumer/care/CareHero';
import HowItWorks from '@/components/consumer/care/HowItWorks';
import { CARE, captureAttribution } from '@/lib/consumer/care';
import CareProducts from '@/components/consumer/care/CareProducts';
import { applyStoreSeo } from '@/lib/storefront/seo';
import WalkthroughSection from '@/components/consumer/walkthrough/WalkthroughSection';
import ResearchLibrary from '@/components/consumer/ResearchLibrary';
import { SAFETY_SLIDES, EFFICACY_SLIDES, DOSE_SLIDES } from '@/lib/consumer/education';

export default function ConsumerHome() {
  const location = useLocation();

  useEffect(() => {
    captureAttribution(window.location.search);
    applyStoreSeo({
      title: 'MedRevolve — online care for weight, longevity, men and women',
      description:
        'Online visits with licensed providers for weight loss, longevity, men’s and women’s health. Cash prices shown up front.',
      path: '/',
    });
  }, []);

  // Deep links like /#safety or /#research land on the right section.
  useEffect(() => {
    const id = location.hash.replace('#', '');
    if (!id) return;
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash]);

  return (
    <>
      <CareHero />
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <h2 className="font-display text-[32px] tracking-tight text-site-moss sm:text-[40px]">Weight care and cash prices</h2>
        <p className="mb-8 mt-2 text-[13px] text-site-greige">A clinician decides what, if anything, is prescribed. Compounded medicines are not FDA-approved.</p>
        <CareProducts care={CARE[0]} />
      </section>
      <HowItWorks />

      <WalkthroughSection
        id="safety"
        eyebrow="Is it safe?"
        title="Safety, in the order it actually matters."
        intro="Five screens that answer the question people really have. What is in the vial, who should not take it, what to expect, how you are monitored, and what to do if something goes wrong."
        aside={{
          label: 'The short answer',
          body:
            'These are prescription medicines, not supplements. Safety comes from screening, correct titration and follow-up — which is why nothing here ships without a provider review.',
        }}
        slides={SAFETY_SLIDES}
      />

      <WalkthroughSection
        id="effectiveness"
        eyebrow="How effective, and for how long"
        title="What the trials show — and where it plateaus."
        intro="Real numbers from the named trials, the timeline people actually experience, and an honest answer about what happens when you stop."
        aside={{
          label: 'Read the fine print',
          body:
            'Trial results are means across hundreds of people. Yours will differ. What is consistent is that the dose, the adherence and the follow-up are what move the result.',
        }}
        slides={EFFICACY_SLIDES}
      />

      <WalkthroughSection
        id="dosing"
        eyebrow="How dosing works"
        title="Dosage, without the mystery."
        intro="Why you start low, what a dose is doing in your body, what to do about a missed week, and what maximum efficacy actually requires from you."
        aside={{
          label: 'Never guess a dose',
          body:
            'If you are unsure after a missed week, a side effect or a gap in supply, message your provider before the next injection. Guessing is how people get sick.',
        }}
        slides={DOSE_SLIDES}
      />

      <ResearchLibrary />

      <section className="border-t border-site-line bg-site-surface">
        <div className="mx-auto max-w-7xl px-5 py-14 text-center sm:px-8 md:py-24">
          <h2 className="mx-auto max-w-2xl font-display text-[32px] leading-tight tracking-tight text-site-moss sm:text-[44px]">
            Ten minutes now. A clinician's decision next.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-site-greige">
            Answer a short intake, get reviewed by a US-licensed provider, and — only if it's right for you —
            have treatment shipped discreetly.
          </p>
          <Link
            to="/#programs"
            className="mt-8 inline-flex rounded-lg bg-site-rust px-6 py-3.5 text-[14px] font-semibold text-site-cream transition-opacity duration-200 hover:opacity-90"
          >
            Start your intake
          </Link>
          <p className="mt-4 text-[11px] text-site-greige">
            Prescription not guaranteed · Cash-pay pricing · US residents only
          </p>
        </div>
      </section>
    </>
  );
}