import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import CareHero from '@/components/consumer/care/CareHero';
import HowItWorks from '@/components/consumer/care/HowItWorks';
import { CARE, captureAttribution } from '@/lib/consumer/care';
import CareProducts from '@/components/consumer/care/CareProducts';
import { applyStoreSeo } from '@/lib/storefront/seo';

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
        <p className="mb-8 mt-2 text-[13px] text-site-greige">A clinician decides what, if anything, is prescribed. See each program page for safety information.</p>
        <CareProducts care={CARE[0]} />
      </section>
      <HowItWorks />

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