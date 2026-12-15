import React, { useEffect } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import CareProducts from '@/components/consumer/care/CareProducts';
import HowItWorks from '@/components/consumer/care/HowItWorks';
import MomentCards from '@/components/consumer/care/MomentCards';
import GoalPicker from '@/components/consumer/care/GoalPicker';
import { applyStoreSeo } from '@/lib/storefront/seo';
import { findCare, captureAttribution, IMAGE_NOTE, COMPOUNDED_NOTE, TRADEMARK_NOTE, LABEL_LINKS } from '@/lib/consumer/care';

export default function CareCategory() {
  const { slug } = useParams();
  const { search } = useLocation();
  const care = findCare(slug);

  useEffect(() => {
    captureAttribution(search);
    if (care) applyStoreSeo({ title: `${care.label} care online | MedRevolve`, description: care.sub, path: `/care/${care.slug}` });
  }, [care, search]);

  if (!care) return <Navigate to="/" replace />;

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.1fr_0.9fr] md:py-20">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-site-rust">{care.label}</p>
          <h1 className="mt-4 font-display text-[42px] leading-[1.04] tracking-tight text-site-moss sm:text-[60px]">{care.headline}</h1>
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-site-greige">{care.sub}</p>
          <Link reloadDocument to={`/intake?program=${care.slug}`} className="mt-8 inline-flex rounded-full bg-site-rust px-8 py-4 text-[15px] font-semibold text-site-cream transition-opacity hover:opacity-90">
            Am I eligible?
          </Link>
          <p className="mt-4 text-[12px] text-site-greige">A prescription is not guaranteed · No insurance required · US residents 18+</p>
        </div>
        <figure>
          <img src={care.image} alt="" className="aspect-[4/5] w-full rounded-2xl object-cover" />
          <figcaption className="mt-2 text-[11px] text-site-greige">{IMAGE_NOTE}</figcaption>
        </figure>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <h2 className="font-display text-[32px] tracking-tight text-site-moss sm:text-[40px]">Options and cash prices</h2>
        <p className="mb-8 mt-2 text-[13px] text-site-greige">Your clinician decides what, if anything, is prescribed.</p>
        <CareProducts care={care} />
        <p className="mt-6 max-w-3xl text-[11px] leading-relaxed text-site-greige">
          {[...care.brand, ...care.other].some((s) => /compounded|injection|oral-minoxidil/.test(s)) && COMPOUNDED_NOTE} {care.brand.length > 0 && TRADEMARK_NOTE}
        </p>
      </section>

      <MomentCards />
      <HowItWorks />

      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <h2 className="font-display text-[32px] tracking-tight text-site-moss">Questions people ask</h2>
        <div className="mt-6 divide-y divide-site-line border-y border-site-line">
          {care.faq.map((f) => (
            <details key={f.q} className="py-4">
              <summary className="cursor-pointer text-[15px] font-semibold text-site-moss">{f.q}</summary>
              <p className="mt-2 text-[14px] leading-relaxed text-site-greige">{f.a}</p>
            </details>
          ))}
        </div>
        <h2 className="mt-12 text-[14px] font-semibold text-site-moss">Important safety information</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-site-greige">{care.safety}</p>
        {care.brand.length > 0 && (
          <p className="mt-3 text-[13px] text-site-greige">
            Full prescribing information and Medication Guide:{' '}
            {LABEL_LINKS.map((l) => (
              <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className="mr-3 underline">{l.name}</a>
            ))}
          </p>
        )}
      </section>
      <GoalPicker care={care} title="What would you like help with?" />
    </>
  );
}
